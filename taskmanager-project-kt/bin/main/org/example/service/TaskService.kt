package org.example.service

import org.example.dto.AddCommentDto
import org.example.dto.AssignTaskDto
import org.example.dto.CommentResponseDto
import org.example.dto.TaskCreateDto
import org.example.dto.TaskResponseDto
import org.example.dto.TaskUpdateDto
import org.example.entity.Comment
import org.example.entity.Task
import org.example.entity.TaskStatus
import org.example.exception.ResourceNotFoundException
import org.example.exception.ValidationException
import org.example.repository.CommentRepository
import org.example.repository.TaskRepository
import org.example.repository.UserRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
@Transactional
class TaskService(
    private val taskRepository: TaskRepository,
    private val userRepository: UserRepository,
    private val commentRepository: CommentRepository
) {

    @Transactional(readOnly = true)
    fun findAll(): List<TaskResponseDto> = taskRepository.findAll().map { TaskResponseDto.fromEntity(it) }

    @Transactional(readOnly = true)
    fun findById(id: Long): TaskResponseDto = TaskResponseDto.fromEntity(findEntityById(id))

    @Transactional(readOnly = true)
    fun findMyTasks(userEmail: String): List<TaskResponseDto> {
        val user = userRepository.findByEmailIgnoreCase(userEmail)
            ?: throw ResourceNotFoundException("User with email $userEmail not found")
        return taskRepository.findByAssignedToUserId(user.userId).map { TaskResponseDto.fromEntity(it) }
    }

    @Transactional
    fun create(dto: TaskCreateDto, creatorEmail: String): TaskResponseDto {
        val creator = userRepository.findByEmailIgnoreCase(creatorEmail)
            ?: throw ResourceNotFoundException("User with email $creatorEmail not found")

        val assignedTo = dto.assignedToId?.let { userId ->
            userRepository.findById(userId)
                .orElseThrow { ResourceNotFoundException("Assigned user with id $userId not found") }
        }

        val task = Task(
            title = dto.title,
            description = dto.description,
            deadline = dto.deadline,
            assignedTo = assignedTo,
            createdBy = creator
        )

        return TaskResponseDto.fromEntity(taskRepository.save(task))
    }

    @Transactional
    fun updateByManager(id: Long, dto: TaskUpdateDto): TaskResponseDto {
        val existingTask = findEntityById(id)
        val now = LocalDateTime.now()

        val newStatus = dto.status ?: existingTask.status
        val assignedTo = dto.assignedToId?.let { userId ->
            userRepository.findById(userId)
                .orElseThrow { ResourceNotFoundException("Assigned user with id $userId not found") }
        } ?: existingTask.assignedTo

        val updatedTask = existingTask.copy(
            title = dto.title ?: existingTask.title,
            description = dto.description ?: existingTask.description,
            deadline = dto.deadline ?: existingTask.deadline,
            status = newStatus,
            assignedTo = assignedTo,
            startedAt = when {
                newStatus == TaskStatus.IN_PROGRESS && existingTask.startedAt == null -> now
                else -> existingTask.startedAt
            },
            completedAt = when (newStatus) {
                TaskStatus.COMPLETED -> now
                TaskStatus.CANCELLED -> now
                else -> existingTask.completedAt
            }
        )

        return TaskResponseDto.fromEntity(taskRepository.save(updatedTask))
    }

    @Transactional
    fun updateStatusByAssignee(id: Long, userEmail: String, status: TaskStatus): TaskResponseDto {
        val task = findEntityById(id)
        val currentUser = userRepository.findByEmailIgnoreCase(userEmail)
            ?: throw ResourceNotFoundException("User with email $userEmail not found")

        if (task.assignedTo?.userId != currentUser.userId) {
            throw ValidationException("Only assigned user can update task status")
        }

        val now = LocalDateTime.now()
        val updated = task.copy(
            status = status,
            startedAt = when {
                status == TaskStatus.IN_PROGRESS && task.startedAt == null -> now
                else -> task.startedAt
            },
            completedAt = when (status) {
                TaskStatus.COMPLETED -> now
                TaskStatus.CANCELLED -> now
                else -> task.completedAt
            }
        )

        return TaskResponseDto.fromEntity(taskRepository.save(updated))
    }

    @Transactional
    fun assignTask(taskId: Long, dto: AssignTaskDto): TaskResponseDto {
        val task = findEntityById(taskId)
        val assignee = userRepository.findById(dto.assignedToId)
            .orElseThrow { ResourceNotFoundException("User with id ${dto.assignedToId} not found") }

        return TaskResponseDto.fromEntity(taskRepository.save(task.copy(assignedTo = assignee)))
    }

    @Transactional
    fun delete(id: Long) {
        if (!taskRepository.existsById(id)) {
            throw ResourceNotFoundException("Task with id $id not found")
        }
        taskRepository.deleteById(id)
    }

    @Transactional
    fun addComment(taskId: Long, userEmail: String, dto: AddCommentDto): CommentResponseDto {
        val task = findEntityById(taskId)
        val user = userRepository.findByEmailIgnoreCase(userEmail)
            ?: throw ResourceNotFoundException("User with email $userEmail not found")

        val saved = commentRepository.save(
            Comment(
                text = dto.text,
                user = user,
                task = task
            )
        )
        return CommentResponseDto.fromEntity(saved)
    }

    @Transactional(readOnly = true)
    fun getTaskComments(taskId: Long): List<CommentResponseDto> {
        if (!taskRepository.existsById(taskId)) {
            throw ResourceNotFoundException("Task with id $taskId not found")
        }
        return commentRepository.findByTaskTaskIdOrderByCreatedAtAsc(taskId).map { CommentResponseDto.fromEntity(it) }
    }

    private fun findEntityById(id: Long): Task {
        return taskRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Task with id $id not found") }
    }
}

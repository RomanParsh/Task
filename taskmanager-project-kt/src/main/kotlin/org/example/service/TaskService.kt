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
import mu.KotlinLogging
import java.time.LocalDateTime

private val log = KotlinLogging.logger {}

@Service
@Transactional
class TaskService(
    private val taskRepository: TaskRepository,
    private val userRepository: UserRepository,
    private val commentRepository: CommentRepository
) {

    @Transactional(readOnly = true)
    fun findAll(): List<TaskResponseDto> {
        val tasks = taskRepository.findAll().map { TaskResponseDto.fromEntity(it) }
        log.info { "Fetched all tasks (count=${tasks.size})" }
        return tasks
    }

    @Transactional(readOnly = true)
    fun findById(id: Long): TaskResponseDto {
        val task = TaskResponseDto.fromEntity(findEntityById(id))
        log.info { "Fetched task $id" }
        return task
    }

    @Transactional(readOnly = true)
    fun findMyTasks(userEmail: String): List<TaskResponseDto> {
        val user = userRepository.findByEmailIgnoreCase(userEmail)
            ?: throw ResourceNotFoundException("User with email $userEmail not found")
        val tasks = taskRepository.findByAssignedToUserId(user.userId).map { TaskResponseDto.fromEntity(it) }
        log.info { "Fetched tasks for user ${user.userId} (count=${tasks.size})" }
        return tasks
    }

    @Transactional
    fun create(dto: TaskCreateDto, creatorEmail: String): TaskResponseDto {
        log.info { "Creating task by user $creatorEmail" }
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

        val created = TaskResponseDto.fromEntity(taskRepository.save(task))
        log.info { "Created task ${created.taskId} by user ${creator.userId}" }
        return created
    }

    @Transactional
    fun updateByManager(id: Long, dto: TaskUpdateDto): TaskResponseDto {
        log.info { "Manager updating task $id" }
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

        val updated = TaskResponseDto.fromEntity(taskRepository.save(updatedTask))
        log.info { "Updated task $id by manager" }
        return updated
    }

    @Transactional
    fun updateStatusByAssignee(id: Long, userEmail: String, status: TaskStatus): TaskResponseDto {
        log.info { "Assignee $userEmail updating status for task $id" }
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

        val updatedTask = TaskResponseDto.fromEntity(taskRepository.save(updated))
        log.info { "Assignee ${currentUser.userId} updated task $id to status $status" }
        return updatedTask
    }

    @Transactional
    fun assignTask(taskId: Long, dto: AssignTaskDto): TaskResponseDto {
        log.info { "Assigning task $taskId to user ${dto.assignedToId}" }
        val task = findEntityById(taskId)
        val assignee = userRepository.findById(dto.assignedToId)
            .orElseThrow { ResourceNotFoundException("User with id ${dto.assignedToId} not found") }

        val updated = TaskResponseDto.fromEntity(taskRepository.save(task.copy(assignedTo = assignee)))
        log.info { "Assigned task $taskId to user ${assignee.userId}" }
        return updated
    }

    @Transactional
    fun delete(id: Long) {
        if (!taskRepository.existsById(id)) {
            throw ResourceNotFoundException("Task with id $id not found")
        }
        taskRepository.deleteById(id)
        log.info { "Deleted task $id" }
    }

    @Transactional
    fun addComment(taskId: Long, userEmail: String, dto: AddCommentDto): CommentResponseDto {
        log.info { "Adding comment to task $taskId by user $userEmail" }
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
        log.info { "Added comment ${saved.commentId} to task $taskId by user ${user.userId}" }
        return CommentResponseDto.fromEntity(saved)
    }

    @Transactional(readOnly = true)
    fun getTaskComments(taskId: Long): List<CommentResponseDto> {
        if (!taskRepository.existsById(taskId)) {
            throw ResourceNotFoundException("Task with id $taskId not found")
        }
        val comments = commentRepository.findByTaskTaskIdOrderByCreatedAtAsc(taskId)
            .map { CommentResponseDto.fromEntity(it) }
        log.info { "Fetched comments for task $taskId (count=${comments.size})" }
        return comments
    }

    private fun findEntityById(id: Long): Task {
        log.info { "Loading task entity $id" }
        return taskRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Task with id $id not found") }
    }
}

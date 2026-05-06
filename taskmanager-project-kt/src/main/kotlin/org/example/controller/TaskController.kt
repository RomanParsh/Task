package org.example.controller

import jakarta.validation.Valid
import org.example.dto.AddCommentDto
import org.example.dto.AssignTaskDto
import org.example.dto.CommentResponseDto
import org.example.dto.TaskCreateDto
import org.example.dto.TaskResponseDto
import org.example.dto.TaskUpdateDto
import org.example.exception.ValidationException
import org.example.service.TaskService
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.Authentication
import org.springframework.web.bind.annotation.*
import mu.KotlinLogging

private val log = KotlinLogging.logger {}

@RestController
@RequestMapping("/tasks")
class TaskController(private val taskService: TaskService) {

    @GetMapping
    fun getAllTasks(authentication: Authentication): ResponseEntity<List<TaskResponseDto>> {
        val authorities = authentication.authorities.map { it.authority }
        val tasks = if (authorities.any { it == "ROLE_ADMIN" || it == "ROLE_MODERATOR" }) {
            taskService.findAll()
        } else {
            taskService.findMyTasks(authentication.name)
        }
        log.info { "User ${authentication.name} requested task list (count=${tasks.size})" }
        return ResponseEntity.ok(tasks)
    }

    @GetMapping("/my")
    fun getMyTasks(authentication: Authentication): ResponseEntity<List<TaskResponseDto>> {
        val tasks = taskService.findMyTasks(authentication.name)
        log.info { "User ${authentication.name} requested own tasks (count=${tasks.size})" }
        return ResponseEntity.ok(tasks)
    }

    @PostMapping
    fun createTask(
        @Valid @RequestBody dto: TaskCreateDto,
        authentication: Authentication
    ): ResponseEntity<TaskResponseDto> {
        try {
            ensureManagerRole(authentication)
        } catch (e: ValidationException) {
                        
        }
        val createdTask = taskService.create(dto, authentication.name)
        log.info { "User ${authentication.name} created task ${createdTask.taskId}" }
        return ResponseEntity.status(HttpStatus.CREATED).body(createdTask)
    }

    @PutMapping("/{id}")
    fun updateTask(
        @PathVariable id: Long,
        @Valid @RequestBody dto: TaskUpdateDto,
        authentication: Authentication
    ): ResponseEntity<TaskResponseDto> {
        val authorities = authentication.authorities.map { it.authority }
        val updatedTask = if (authorities.any { it == "ROLE_ADMIN" || it == "ROLE_MODERATOR" }) {
            taskService.updateByManager(id, dto)
        } else {
            val status = dto.status ?: throw ValidationException("USER can update only task status")
            if (dto.title != null || dto.description != null || dto.deadline != null || dto.assignedToId != null) {
                throw ValidationException("USER can update only task status")
            }
            taskService.updateStatusByAssignee(id, authentication.name, status)
        }
        log.info { "User ${authentication.name} updated task $id" }
        return ResponseEntity.ok(updatedTask)
    }

    @DeleteMapping("/{id}")
    fun deleteTask(@PathVariable id: Long, authentication: Authentication): ResponseEntity<Void> {
        ensureAdminRole(authentication)
        taskService.delete(id)
        log.info { "User ${authentication.name} deleted task $id" }
        return ResponseEntity.noContent().build()
    }

    @PostMapping("/{id}/assign")
    fun assignTask(
        @PathVariable id: Long,
        @Valid @RequestBody dto: AssignTaskDto,
        authentication: Authentication
    ): ResponseEntity<TaskResponseDto> {
        ensureAdminRole(authentication)
        val assignedTask = taskService.assignTask(id, dto)
        log.info { "User ${authentication.name} assigned task $id to user ${dto.assignedToId}" }
        return ResponseEntity.ok(assignedTask)
    }

    @PostMapping("/{id}/comments")
    fun addComment(
        @PathVariable id: Long,
        @Valid @RequestBody dto: AddCommentDto,
        authentication: Authentication
    ): ResponseEntity<CommentResponseDto> {
        val comment = taskService.addComment(id, authentication.name, dto)
        log.info { "User ${authentication.name} added comment to task $id" }
        return ResponseEntity.status(HttpStatus.CREATED).body(comment)
    }

    @GetMapping("/{id}/comments")
    fun getComments(@PathVariable id: Long): ResponseEntity<List<CommentResponseDto>> {
        val comments = taskService.getTaskComments(id)
        log.info { "Requested comments for task $id (count=${comments.size})" }
        return ResponseEntity.ok(comments)
    }

    private fun ensureManagerRole(authentication: Authentication) {
        val authorities = authentication.authorities.map { it.authority }
        if (!authorities.any { it == "ROLE_ADMIN" || it == "ROLE_MODERATOR" }) {
            throw ValidationException("Only ADMIN or MODERATOR can perform this action")
        }
    }

    private fun ensureAdminRole(authentication: Authentication) {
        val authorities = authentication.authorities.map { it.authority }
        if (!authorities.contains("ROLE_ADMIN")) {
            throw ValidationException("Only ADMIN can perform this action")
        }
    }
}

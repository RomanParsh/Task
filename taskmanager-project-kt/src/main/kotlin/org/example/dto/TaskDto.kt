package org.example.dto

import jakarta.validation.constraints.Future
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Positive
import jakarta.validation.constraints.Size
import org.example.entity.Comment
import org.example.entity.Task
import org.example.entity.TaskStatus
import java.time.LocalDateTime

data class TaskCreateDto(
    @field:NotBlank(message = "Title is required")
    @field:Size(max = 200, message = "Title must be less than 200 characters")
    val title: String,

    @field:Size(max = 2000, message = "Description must be less than 2000 characters")
    val description: String? = null,

    @field:NotNull(message = "Deadline is required")
    @field:Future(message = "Deadline must be in the future")
    val deadline: LocalDateTime,

    @field:Positive(message = "Assigned user id must be positive")
    val assignedToId: Long? = null
)

data class TaskUpdateDto(
    @field:Size(max = 200, message = "Title must be less than 200 characters")
    val title: String? = null,

    @field:Size(max = 2000, message = "Description must be less than 2000 characters")
    val description: String? = null,

    @field:Future(message = "Deadline must be in the future")
    val deadline: LocalDateTime? = null,

    val status: TaskStatus? = null,

    @field:Positive(message = "Assigned user id must be positive")
    val assignedToId: Long? = null
)

data class AssignTaskDto(
    @field:Positive(message = "Assigned user id must be positive")
    val assignedToId: Long
)

data class AddCommentDto(
    @field:NotBlank(message = "Comment text is required")
    @field:Size(max = 1000, message = "Comment must be less than 1000 characters")
    val text: String
)

data class CommentResponseDto(
    val commentId: Long,
    val text: String,
    val createdAt: LocalDateTime,
    val user: UserShortDto
) {
    companion object {
        fun fromEntity(comment: Comment) = CommentResponseDto(
            commentId = comment.commentId,
            text = comment.text,
            createdAt = comment.createdAt,
            user = UserShortDto.fromEntity(comment.user!!)
        )
    }
}

data class TaskResponseDto(
    val taskId: Long,
    val title: String,
    val description: String?,
    val status: TaskStatus,
    val deadline: LocalDateTime,
    val createdAt: LocalDateTime,
    val startedAt: LocalDateTime?,
    val completedAt: LocalDateTime?,
    val assignedTo: UserShortDto?,
    val createdBy: UserShortDto
) {
    companion object {
        fun fromEntity(task: Task) = TaskResponseDto(
            taskId = task.taskId,
            title = task.title,
            description = task.description,
            status = task.status,
            deadline = task.deadline,
            createdAt = task.createdAt,
            startedAt = task.startedAt,
            completedAt = task.completedAt,
            assignedTo = task.assignedTo?.let { UserShortDto.fromEntity(it) },
            createdBy = UserShortDto.fromEntity(task.createdBy!!)
        )
    }
}

data class UserShortDto(
    val userId: Long,
    val username: String,
    val email: String
) {
    companion object {
        fun fromEntity(user: org.example.entity.User) = UserShortDto(
            userId = user.userId,
            username = user.username,
            email = user.email
        )
    }
}

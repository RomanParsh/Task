package org.example.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import org.example.entity.User
import java.time.LocalDateTime

data class UserDto(
    val userId: Long = 0,
    val username: String,
    val email: String,
    val roles: Set<String>,
    val createdAt: LocalDateTime
) {
    companion object {
        fun fromEntity(user: User) = UserDto(
            userId = user.userId,
            username = user.username,
            email = user.email,
            roles = user.roles.map { it.name }.toSet(),
            createdAt = user.createdAt
        )
    }
}

data class UserCreateDto(
    @field:NotBlank(message = "Username is required")
    @field:Size(min = 3, max = 100, message = "Username must be between 3 and 100 characters")
    val username: String,

    @field:NotBlank(message = "Email is required")
    @field:Email(message = "Invalid email format")
    val email: String,

    @field:NotBlank(message = "Password is required")
    @field:Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters")
    val password: String,

    val roles: Set<String> = setOf("USER")
)

data class UserResponseDto(
    val userId: Long,
    val username: String,
    val email: String,
    val roles: Set<UserRoleDto>,
    val createdAt: LocalDateTime
) {
    companion object {
        fun fromEntity(user: User) = UserResponseDto(
            userId = user.userId,
            username = user.username,
            email = user.email,
            roles = user.roles.map { UserRoleDto.fromEntity(it) }.toSet(),
            createdAt = user.createdAt
            
        )
    }
}

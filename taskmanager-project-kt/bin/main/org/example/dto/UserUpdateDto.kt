package org.example.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.Size

/**
 * DTO для обновления пользователя. Все поля необязательны.
 */
data class UserUpdateDto(
    @field:Size(min = 3, max = 100, message = "Username must be between 3 and 100 characters")
    val username: String? = null,

    val roles: Set<String>? = null,

    @field:Email(message = "Invalid email format")
    val email: String? = null,

    @field:Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters")
    val password: String? = null
)

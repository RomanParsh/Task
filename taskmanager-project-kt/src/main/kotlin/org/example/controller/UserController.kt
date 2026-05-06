package org.example.controller

import jakarta.validation.Valid
import org.example.dto.UserCreateDto
import org.example.dto.UserResponseDto
import org.example.dto.UserUpdateDto
import org.example.service.UserService
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import mu.KotlinLogging
import java.security.Principal

private val log = KotlinLogging.logger {}

@RestController
@RequestMapping("/users")
class UserController(
    private val userService: UserService
) {

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    fun getAllUsers(): ResponseEntity<List<UserResponseDto>> {
        val users = userService.findAll()
        log.info { "Requested all users (count=${users.size})" }
        return ResponseEntity.ok(users)
    }

    @GetMapping("/me")
    fun getUserMe(principal: Principal): ResponseEntity<UserResponseDto> {
        val userEntity = userService.findByEmail(principal.name)
        log.info { "User ${principal.name} requested own profile" }
        return ResponseEntity.ok(UserResponseDto.fromEntity(userEntity))
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    fun createUser(@Valid @RequestBody dto: UserCreateDto): ResponseEntity<UserResponseDto> {
        val createdUser = userService.create(dto)
        log.info { "Created user ${createdUser.userId} by admin request" }
        return ResponseEntity.status(HttpStatus.CREATED).body(createdUser)
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    fun updateUser(
        @PathVariable id: Long,
        @Valid @RequestBody dto: UserUpdateDto
    ): ResponseEntity<UserResponseDto> {
        val updatedUser = userService.update(id, dto)
        log.info { "Updated user $id" }
        return ResponseEntity.ok(updatedUser)
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    fun deleteUser(@PathVariable id: Long): ResponseEntity<Void> {
        userService.delete(id)
        log.info { "Deleted user $id" }
        return ResponseEntity.noContent().build()
    }
}

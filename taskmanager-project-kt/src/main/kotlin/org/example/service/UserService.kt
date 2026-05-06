package org.example.service

import org.example.dto.RegisterRequest
import org.example.dto.UserCreateDto
import org.example.dto.UserResponseDto
import org.example.dto.UserUpdateDto
import org.example.entity.User
import org.example.entity.UserRole
import org.example.exception.DuplicateResourceException
import org.example.exception.ResourceNotFoundException
import org.example.repository.UserRepository
import org.example.repository.UserRoleRepository
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import mu.KotlinLogging

private val log = KotlinLogging.logger {}

@Service
@Transactional
class UserService(
    private val userRepository: UserRepository,
    private val userRoleRepository: UserRoleRepository,
    private val passwordEncoder: PasswordEncoder
) {

    fun registerUser(request: RegisterRequest): UserResponseDto {
        log.info { "Registering user with email ${request.email}" }
        if (userRepository.findByEmailIgnoreCase(request.email) != null) {
            throw DuplicateResourceException("User with email ${request.email} already exists")
        }
        if (userRepository.findByUsernameIgnoreCase(request.username) != null) {
            throw DuplicateResourceException("User with username ${request.username} already exists")
        }

        val userRole = findRole("USER")
        val user = User(
            username = request.username,
            email = request.email,
            passwordHash = passwordEncoder.encode(request.password),
            role = userRole,
        )

        val created = UserResponseDto.fromEntity(userRepository.save(user))
        log.info { "Registered user ${created.userId} (${created.email})" }
        return created
    }

    @Transactional(readOnly = true)
    fun findAll(): List<UserResponseDto> {
        val users = userRepository.findAll().map { UserResponseDto.fromEntity(it) }
        log.info { "Fetched all users (count=${users.size})" }
        return users
    }

    @Transactional(readOnly = true)
    fun findById(id: Long): UserResponseDto {
        val user = userRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("User with id $id not found") }
        log.info { "Fetched user $id" }
        return UserResponseDto.fromEntity(user)
    }

    @Transactional(readOnly = true)
    fun findEntityById(id: Long): User {
        log.info { "Loading user entity $id" }
        return userRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("User with id $id not found") }
    }

    @Transactional(readOnly = true)
    fun findByEmail(email: String): User {
        val user = userRepository.findByEmailIgnoreCase(email)
            ?: throw ResourceNotFoundException("User with email $email not found")
        log.info { "Fetched user by email $email" }
        return user
    }



    @Transactional
    fun create(dto: UserCreateDto): UserResponseDto {
        log.info { "Creating user with email ${dto.email}" }
        if (userRepository.findByEmailIgnoreCase(dto.email) != null) {
            throw DuplicateResourceException("User with email ${dto.email} already exists")
        }
        if (userRepository.findByUsernameIgnoreCase(dto.username) != null) {
            throw DuplicateResourceException("User with username ${dto.username} already exists")
        }

        val user = User(
            username = dto.username,
            email = dto.email,
            passwordHash = passwordEncoder.encode(dto.password),
            role = findRole(dto.role)
        )

        val created = UserResponseDto.fromEntity(userRepository.save(user))
        log.info { "Created user ${created.userId} (${created.email})" }
        return created
    }

    @Transactional
    fun update(id: Long, dto: UserUpdateDto): UserResponseDto {
        log.info { "Updating user $id" }
        val existingUser = findEntityById(id)

        dto.email?.let {
            val sameEmailUser = userRepository.findByEmailIgnoreCase(it)
            if (sameEmailUser != null && sameEmailUser.userId != id) {
                throw DuplicateResourceException("User with email $it already exists")
            }
        }

        dto.username?.let {
            val sameUsernameUser = userRepository.findByUsernameIgnoreCase(it)
            if (sameUsernameUser != null && sameUsernameUser.userId != id) {
                throw DuplicateResourceException("User with username $it already exists")
            }
        }

        val updated = existingUser.copy(
            username = dto.username ?: existingUser.username,
            email = dto.email ?: existingUser.email,
            passwordHash = dto.password?.let { passwordEncoder.encode(it) } ?: existingUser.passwordHash,
            role = dto.role?.let { findRole(it) } ?: existingUser.role
        )

        val saved = UserResponseDto.fromEntity(userRepository.save(updated))
        log.info { "Updated user $id" }
        return saved
    }

    @Transactional
    fun delete(id: Long) {
        if (!userRepository.existsById(id)) {
            throw ResourceNotFoundException("User with id $id not found")
        }
        userRepository.deleteById(id)
        log.info { "Deleted user $id" }
    }

    private fun findRole(roleName: String): UserRole {
        val name = if (roleName.isBlank()) "USER" else roleName
        val role = userRoleRepository.findByName(name.uppercase())
            ?: throw ResourceNotFoundException("Role $name not found")
        log.info { "Resolved role ${role.name}" }
        return role
    }
}

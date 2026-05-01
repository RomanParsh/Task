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

@Service
@Transactional
class UserService(
    private val userRepository: UserRepository,
    private val userRoleRepository: UserRoleRepository,
    private val passwordEncoder: PasswordEncoder
) {

    fun registerUser(request: RegisterRequest): UserResponseDto {
        if (userRepository.findByEmailIgnoreCase(request.email) != null) {
            throw DuplicateResourceException("User with email ${request.email} already exists")
        }
        if (userRepository.findByUsernameIgnoreCase(request.username) != null) {
            throw DuplicateResourceException("User with username ${request.username} already exists")
        }

        val userRole = findRoles(setOf("USER"))
        val user = User(
            username = request.username,
            email = request.email,
            passwordHash = passwordEncoder.encode(request.password),
            roles = userRole
        )

        return UserResponseDto.fromEntity(userRepository.save(user))
    }

    @Transactional(readOnly = true)
    fun findAll(): List<UserResponseDto> = userRepository.findAll().map { UserResponseDto.fromEntity(it) }

    @Transactional(readOnly = true)
    fun findById(id: Long): UserResponseDto {
        val user = userRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("User with id $id not found") }
        return UserResponseDto.fromEntity(user)
    }

    @Transactional(readOnly = true)
    fun findEntityById(id: Long): User {
        return userRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("User with id $id not found") }
    }

    @Transactional(readOnly = true)
    fun findByEmail(email: String): User {
        return userRepository.findByEmailIgnoreCase(email)
            ?: throw ResourceNotFoundException("User with email $email not found")
    }



    @Transactional
    fun create(dto: UserCreateDto): UserResponseDto {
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
            roles = findRoles(dto.roles)
        )

        return UserResponseDto.fromEntity(userRepository.save(user))
    }

    @Transactional
    fun update(id: Long, dto: UserUpdateDto): UserResponseDto {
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
            roles = dto.roles?.let { findRoles(it) } ?: existingUser.roles
        )

        return UserResponseDto.fromEntity(userRepository.save(updated))
    }

    @Transactional
    fun delete(id: Long) {
        if (!userRepository.existsById(id)) {
            throw ResourceNotFoundException("User with id $id not found")
        }
        userRepository.deleteById(id)
    }

    private fun findRoles(roleNames: Set<String>): Set<UserRole> {
        val names = roleNames.ifEmpty { setOf("USER") }
        return names.map { roleName ->
            userRoleRepository.findByName(roleName.uppercase())
                ?: throw ResourceNotFoundException("Role $roleName not found")
        }.toSet()
    }
}

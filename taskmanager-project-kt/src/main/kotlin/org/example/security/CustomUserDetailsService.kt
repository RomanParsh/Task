package org.example.security

import org.example.repository.UserRepository
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.core.userdetails.User
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.security.core.userdetails.UserDetailsService
import org.springframework.security.core.userdetails.UsernameNotFoundException
import org.springframework.stereotype.Service

/**
 * Сервис для загрузки пользователей из БД для Spring Security.
 */
@Service
class CustomUserDetailsService(
    private val userRepository: UserRepository
) : UserDetailsService {
    
    override fun loadUserByUsername(email: String): UserDetails {
        val user = userRepository.findByEmailIgnoreCase(email)
            ?: throw UsernameNotFoundException("User not found with email: $email")
        
        val authorities = listOf(SimpleGrantedAuthority("ROLE_${user.role.name}"))
        
        return User(
            user.email,
            user.passwordHash,
            authorities
        )
    }
}

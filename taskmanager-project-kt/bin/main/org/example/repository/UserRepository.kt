package org.example.repository

import org.example.entity.User
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface UserRepository : JpaRepository<User, Long> {
    fun findByEmailIgnoreCase(email: String): User?
    fun findByUsernameIgnoreCase(username: String): User?
    fun findByEmailContainingIgnoreCase(email: String): List<User>
}


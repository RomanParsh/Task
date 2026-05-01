package org.example.repository

import org.example.entity.UserRole
import org.springframework.data.jpa.repository.JpaRepository


interface UserRoleRepository : JpaRepository<UserRole, Long> {
    fun findByName(name: String): UserRole?
}
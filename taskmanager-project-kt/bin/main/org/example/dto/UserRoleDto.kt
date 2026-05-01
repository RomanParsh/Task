package org.example.dto

import org.example.entity.UserRole


data class UserRoleDto(
    val roleId: Long = 0,
    val name: String
) {
    companion object {
        fun fromEntity(role: UserRole) = UserRoleDto(
            roleId = role.roleId,
            name = role.name
        )
    }
    
    fun toEntity() = UserRole(
        roleId = roleId,
        name = name
    )
}

package org.example.entity

import jakarta.persistence.*

@Entity
@Table(name = "roles")
data class UserRole(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "role_id")
    val roleId: Long = 3,
    
    @Column(nullable = false, length = 100)
    val name: String = "USER",


)

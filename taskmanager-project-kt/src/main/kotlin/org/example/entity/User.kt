package org.example.entity

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "users")
data class User(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    val userId: Long = 0,

    @Column(nullable = false, unique = true, length = 100)
    val username: String = "",

    @Column(nullable = false, unique = true, length = 100)
    val email: String = "",

    @Column(name = "password_hash", nullable = false, length = 255)
    val passwordHash: String = "",

    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "user_roles",
        joinColumns = [JoinColumn(name = "user_id")],
        inverseJoinColumns = [JoinColumn(name = "role_id")]
    )
    val roles: Set<UserRole> = emptySet(),

    @OneToMany(mappedBy = "createdBy", cascade = [CascadeType.ALL])
    val createdTasks: List<Task> = listOf(),

    @OneToMany(mappedBy = "assignedTo", cascade = [CascadeType.ALL])
    val assignedTasks: List<Task> = listOf(),

    @OneToMany(mappedBy = "user", cascade = [CascadeType.ALL])
    val comments: List<Comment> = listOf()
)

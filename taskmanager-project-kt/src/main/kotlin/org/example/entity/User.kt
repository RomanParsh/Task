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

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    val role: UserRole = UserRole(),

    @OneToMany(mappedBy = "createdBy", cascade = [CascadeType.ALL])
    val createdTasks: List<Task> = listOf(),

    @OneToMany(mappedBy = "assignedTo", cascade = [CascadeType.ALL])
    val assignedTasks: List<Task> = listOf(),

    @OneToMany(mappedBy = "user", cascade = [CascadeType.ALL])
    val comments: List<Comment> = listOf()
) {
//    override fun toString(): String {
//        return "User(userId=$userId, username='$username', email='$email', createdAt=$createdAt, role=$role, )"
//    }
}

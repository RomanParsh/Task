package org.example.entity

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "tasks")
data class Task(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "task_id")
    val taskId: Long = 0,

    @Column(nullable = false, length = 200)
    val title: String = "",

    @Column(length = 2000)
    val description: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    val status: TaskStatus = TaskStatus.CREATED,

    @Column(nullable = false)
    val deadline: LocalDateTime = LocalDateTime.now().plusDays(1),

    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),

    @Column(name = "started_at")
    val startedAt: LocalDateTime? = null,

    @Column(name = "completed_at")
    val completedAt: LocalDateTime? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    val assignedTo: User? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    val createdBy: User? = null,

    @OneToMany(mappedBy = "task", cascade = [CascadeType.ALL], orphanRemoval = true)
    val comments: List<Comment> = listOf()
)

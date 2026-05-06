package org.example.repository

import org.example.entity.Task
import org.example.entity.TaskStatus
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.LocalDateTime
import mu.KotlinLogging

private val log = KotlinLogging.logger {}

@Repository
interface TaskRepository : JpaRepository<Task, Long> {
    fun findByAssignedToUserId(userId: Long): List<Task>
    fun findByCreatedByUserId(userId: Long): List<Task>
    fun findByStatus(status: TaskStatus): List<Task>
    fun findByDeadlineBefore(date: LocalDateTime): List<Task>
    fun findByAssignedToUserIdAndStatus(userId: Long, status: TaskStatus): List<Task>
    
}


package org.example.repository

import org.example.entity.Comment
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import mu.KotlinLogging

private val log = KotlinLogging.logger {}

@Repository
interface CommentRepository : JpaRepository<Comment, Long> {
    fun findByTaskTaskIdOrderByCreatedAtAsc(taskId: Long): List<Comment>
}

package org.example.security

import io.jsonwebtoken.Claims
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.SignatureAlgorithm
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.stereotype.Component
import javax.crypto.SecretKey
import java.util.*

/**
 * Утилита для работы с JWT токенами.
 * 
 * Генерирует и валидирует JWT токены для аутентификации пользователей.
 */
@Component
class JwtTokenUtil {
    
    @Value("\${jwt.secret:mySecretKeyForJWTTokenGenerationThatIsAtLeast256BitsLong12345678}")
    private lateinit var secret: String
    
    @Value("\${jwt.expiration:86400000}") // 24 часа по умолчанию
    private var expiration: Long = 86400000
    
    private val key: SecretKey by lazy {
        Keys.hmacShaKeyFor(secret.toByteArray())
    }
    
    /**
     * Генерирует JWT токен для пользователя.
     */
    fun generateToken(userDetails: UserDetails): String {
        val claims = HashMap<String, Any>()
        claims["roles"] = userDetails.authorities.map { it.authority }
        
        return Jwts.builder()
            .setClaims(claims)
            .setSubject(userDetails.username)
            .setIssuedAt(Date())
            .setExpiration(Date(System.currentTimeMillis() + expiration))
            .signWith(key, SignatureAlgorithm.HS256)
            .compact()
    }
    
    /**
     * Извлекает username из токена.
     */
    fun getUsernameFromToken(token: String): String {
        return getAllClaimsFromToken(token).subject
    }
    
    /**
     * Проверяет, истек ли токен.
     */
    fun isTokenExpired(token: String): Boolean {
        val expiration = getAllClaimsFromToken(token).expiration
        return expiration.before(Date())
    }
    
    /**
     * Валидирует токен.
     */
    fun validateToken(token: String, userDetails: UserDetails): Boolean {
        val username = getUsernameFromToken(token)
        return (username == userDetails.username && !isTokenExpired(token))
    }
    
    /**
     * Извлекает все claims из токена.
     */
    private fun getAllClaimsFromToken(token: String): Claims {
        return Jwts.parser()
            .verifyWith(key)
            .build()
            .parseSignedClaims(token)
            .payload
    }
}

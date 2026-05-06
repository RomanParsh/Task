package org.example.controller

import jakarta.validation.Valid
import lombok.extern.java.Log
import lombok.extern.slf4j.Slf4j
import org.example.dto.AuthResponse
import org.example.dto.LoginRequest
import org.example.dto.RegisterRequest
import org.example.entity.UserRole
import org.example.security.CustomUserDetailsService
import org.example.security.JwtTokenUtil
import org.example.service.UserService
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.authentication.AuthenticationManager
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.Authentication
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.web.bind.annotation.*
import mu.KotlinLogging
import kotlin.math.log

private val log = KotlinLogging.logger {}


/**
 * REST контроллер для аутентификации и авторизации.
 *
 * Предоставляет endpoints для:
 * - Регистрации пользователей
 * - Входа (получение JWT токена)
 */
@Slf4j
@RestController
@RequestMapping("/auth")
class AuthController(
    private val userService: UserService,
    private val jwtTokenUtil: JwtTokenUtil,
    private val userDetailsService: CustomUserDetailsService,
    private val authenticationManager: AuthenticationManager
) {

    /**
     * Регистрация нового пользователя.
     */
    @PostMapping("/register")
    fun register(@Valid @RequestBody request: RegisterRequest): ResponseEntity<AuthResponse> {
        val user = userService.registerUser(request)
        val userDetails = userDetailsService.loadUserByUsername(user.email)
        val token = jwtTokenUtil.generateToken(userDetails)
        val role = user.role
        val response = AuthResponse(
            token = token,
            userId = user.userId,
            username = user.username,
            email = user.email,
            role = user.role
        )
        
        log.info { "Successfully registered user with email ${user.email} with id ${user.userId}" }
        
        return ResponseEntity.status(HttpStatus.CREATED).body(response);

    }

    /**
     * Вход в систему (получение JWT токена).
     */
    @PostMapping("/login")
    fun login(@Valid @RequestBody request: LoginRequest): ResponseEntity<AuthResponse> {
        // Аутентификация через Spring Security
        val authentication: Authentication = authenticationManager.authenticate(
            UsernamePasswordAuthenticationToken(request.email, request.password)
        )   

        val userDetails = authentication.principal as UserDetails
        val token = jwtTokenUtil.generateToken(userDetails)

        // Получаем информацию о пользователе из репозитория
        val userEntity = userService.findByEmail(request.email)
        

        val response = AuthResponse(
            token = token,
            userId = userEntity.userId,
            username = userEntity.username,
            email = userEntity.email,
            role = userEntity.role.name,
        )
        
        log.info { "User ${response.userId} successfully logged in" }
        
        return ResponseEntity.ok(response)
    }

    /**
     * Проверка валидности токена.
     */
    @GetMapping("/validate")
    fun validateToken(@RequestHeader("Authorization") authHeader: String): ResponseEntity<Map<String, Any>> {
        val token = authHeader.substring(7) // Remove "Bearer "
        val username = jwtTokenUtil.getUsernameFromToken(token)
        val userDetails = userDetailsService.loadUserByUsername(username)

        val isValid = jwtTokenUtil.validateToken(token, userDetails)

        log.info { "User $username is valid" };
        
        return ResponseEntity.ok(mapOf(
            "valid" to isValid,
            "username" to username
        ))
    }
}

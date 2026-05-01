package org.example.config

import io.swagger.v3.oas.annotations.security.SecuritySchemes
import io.swagger.v3.oas.models.Components
import io.swagger.v3.oas.models.OpenAPI
import io.swagger.v3.oas.models.info.Contact
import io.swagger.v3.oas.models.info.Info
import io.swagger.v3.oas.models.info.License
import io.swagger.v3.oas.models.security.SecurityRequirement
import io.swagger.v3.oas.models.security.SecurityScheme
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

/**
 * Конфигурация OpenAPI/Swagger.
 *
 * Настраивает автоматическую документацию API.
 *
 * Доступно по адресам:
 * - Swagger UI: http://localhost:8080/swagger-ui.html
 * - OpenAPI JSON: http://localhost:8080/v3/api-docs
 */
@Configuration
class OpenApiConfig {

    /**
     * Настройка OpenAPI документации.
     *
     * Определяет метаданные API:
     * - Название
     * - Версия
     * - Описание
     * - Контактная информация
     * - Лицензия
     *
     * @return сконфигурированный OpenAPI объект
     */
    @Bean
    fun customOpenAPI(): OpenAPI {
        val securitySchemeName = "bearerAuth"
        return OpenAPI()
            .addSecurityItem(SecurityRequirement().addList(securitySchemeName))
            .components(
                Components().addSecuritySchemes(
                    securitySchemeName,
                    SecurityScheme()
                        .name(securitySchemeName)
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")
                        .`in`(SecurityScheme.In.HEADER) // Токен передается в заголовке
                        .description("Введите JWT токен для авторизации (например, 'Bearer <ваш_токен>')")
                )
            )


            .info(
                Info()
                    .title("Task Tracker API")
                    .version("alpha 1.0.0")
                    .description("REST API Task Tracker проекта на Kotlin + Spring Boot")
                    .contact(
                        Contact()
                            .name("CRM Team")
                            .email("support@example.com")
                    )
                    .license(
                        License()
                            .name("Apache 2.0")
                            .url("https://www.apache.org/licenses/LICENSE-2.0.html")
                    )
            )
    }
}

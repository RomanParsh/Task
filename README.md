# CRM/Task Tracker

Веб-приложение для управления задачами и пользователями: постановка задач, назначение исполнителей, контроль сроков и ролей.

Стек:
- Frontend: React + TypeScript + Vite
- Backend: Kotlin + Spring Boot
- БД: PostgreSQL (миграции Flyway)

## Требования

- Node.js 18+ и npm
- JDK 21
- PostgreSQL 14+

## Конфигурация БД

По умолчанию бэкенд ожидает базу PostgreSQL со следующими параметрами:

- URL: `jdbc:postgresql://localhost:5432/mydb`
- Пользователь: `myuser`
- Пароль: `1234`

Настройки лежат в файле:
- `taskmanager-project-kt/src/main/resources/application.properties`

При старте приложения миграции Flyway применяются автоматически.

## Сборка и запуск бэкенда

Из корня репозитория:

```bash
cd taskmanager-project-kt
./gradlew clean build
./gradlew bootRun
```

По умолчанию сервер стартует на `http://localhost:8080`.

## Сборка и запуск фронтенда

Из корня репозитория:

```bash
cd frontend
npm install
npm run dev
```

Dev-сервер Vite по умолчанию стартует на `http://localhost:5173`.

Сборка для продакшена:

```bash
cd frontend
npm run build
npm run preview
```

## Полный запуск (локальная разработка)

1. Запустите PostgreSQL и проверьте параметры подключения.
2. Запустите бэкенд (см. раздел выше).
3. Запустите фронтенд (см. раздел выше).

## Примечания

- В проекте используется JWT-аутентификация.
- Роли пользователей: `ADMIN`, `MODERATOR`, `USER`.

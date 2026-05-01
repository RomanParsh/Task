
# План проекта:

| **Неделя** | **Задачи**                                    | **Начало** | **Конец** | **Выполнено** |
| ---------- | --------------------------------------------- | ---------- | --------- | ------------- |
| 1          | Сбор информации об предметной области         | 9-Feb      | 15-Feb    | ✅             |
| 2          | Определение ролей и прав                      | 16-Feb     | 22-Feb    | ✅             |
| 3          | Моделирование с помощью диаграмм              | 23-Feb     | 1-Mar     | ✅             |
| 4          | Моделирование с помощью диаграмм              | 2-Mar      | 8-Mar     | ✅             |
| 5          | Проектирование БД                             | 9-Mar      | 15-Mar    | ✅             |
| 6          | Проектирование БД                             | 16-Mar     | 22-Mar    | ✅             |
| 7          | Проектирование интерфейса между бэкендом и БД | 23-Mar     | 29-Mar    | ✅             |
| 8          | Проектирование интерфейса между бэкендом и БД | 30-Mar     | 5-Apr     | ✅             |
| 9          | Проектирование API                            | 6-Apr      | 12-Apr    | ✅             |
| 10         | Проектирование UI                             | 13-Apr     | 19-Apr    |               |
| 11         | Реализация бэкенда                            | 20-Apr     | 26-Apr    |               |
| 12         | Реализация бэкенда                            | 27-Apr     | 3-May     |               |
| 13         | Реализация фронтенда                          | 4-May      | 10-May    |               |
| 14         | Тестирование и отладка                        | 11-May     | 17-May    |               |
| 15         | Создание презентации и отчёт                  | 18-May     | 24-May    |               |
| 16         | Создание презентации и отчёт                  | 25-May     | 31-May    |               |

# 1. Введение

Современные команды, работающие над крупными проектами, нуждаются в эффективных инструментах для:

- распределения задач
- контроля сроков
- отслеживания прогресса
- управления пользователями и ролями

В рамках данного проекта разрабатывается веб-приложение — **CRM/Task Tracker система**, основанная на:

- Frontend: React + TypeScript
- Backend: Kotlin + Spring Boot
- БД: PostgreSQL

# 2. Сбор информации о предметной области

## 2.1 Основные сущности предметной области

Система управления задачами включает:

- **Пользователи (Users)**
- **Роли (Roles)**
- **Задачи (Tasks)**
- **Проекты (Projects)** _(опционально для масштабирования)_
- **Комментарии / активность (Activity Log)**

## 2.2 Бизнес-процессы

Основные процессы:

1. Регистрация и авторизация пользователей
2. Назначение ролей
3. Создание задач
4. Назначение задач пользователям
5. Отслеживание выполнения
6. Редактирование / удаление задач
7. Контроль сроков выполнения

---

# 3.  Определение ролей и прав

## 3.1 Роли пользователей

|Роль|Описание|
|---|---|
|**ADMIN**|Полный доступ|
|**MODERATOR**|Управление задачами|
|**USER**|Выполнение задач|

---

## 3.2 Права доступа

### 🔴 ADMIN:

- Управление пользователями
- Назначение ролей
- Создание/удаление задач
- Назначение задач
- Просмотр всех данных

### 🟡 MODERATOR:

- Создание задач
- Назначение задач
- Редактирование задач
- Просмотр всех задач

### 🟢 USER:

- Просмотр своих задач
- Изменение статуса задач
- Добавление комментариев


# Диаграммы:
## 1. ER-диаграмма (База данных)

**Описание:**

ER-диаграмма отражает структуру базы данных и связи между сущностями системы.

Основной сущностью является **пользователь (USERS)**, который может:

- создавать задачи
- быть назначенным на выполнение задач
- оставлять комментарии

Связь между пользователями и ролями реализована через промежуточную таблицу **USER_ROLES**, что позволяет одному пользователю иметь несколько ролей (Many-to-Many).

Сущность **TASKS** хранит информацию о задачах:

- описание
- статус
- сроки выполнения
- кто создал и кто назначен

Каждая задача может иметь несколько комментариев (**COMMENTS**), что реализует связь One-to-Many.

Таким образом, диаграмма демонстрирует:

- гибкую ролевую модель
- централизованное управление задачами
- возможность масштабирования системы


```mermaid
erDiagram  
  
    USERS {  
        Long id  
        String username  
        String email  
        String password  
        Timestamp created_at  
    }  
  
    ROLES {  
        Long id  
        String name  
    }  
  
    USER_ROLES {  
        Long user_id  
        Long role_id  
    }  
  
    TASKS {  
        Long id  
        String title  
        String description  
        String status  
        Timestamp deadline  
        Timestamp created_at  
        Timestamp started_at  
        Timestamp completed_at  
        Long assigned_to  
        Long created_by  
    }  
  
    COMMENTS {  
        Long id  
        String text  
        Timestamp created_at  
        Long user_id  
        Long task_id  
    }  
  
    USERS ||--o{ TASKS : "creates"  
    USERS ||--o{ TASKS : "assigned_to"  
    USERS ||--o{ COMMENTS : "writes"  
  
    TASKS ||--o{ COMMENTS : "has"  
  
    USERS ||--o{ USER_ROLES : ""  
    ROLES ||--o{ USER_ROLES : ""
```

# 2. Use Case диаграмма

**Описание:**

Диаграмма вариантов использования показывает взаимодействие пользователей с системой.

Выделены три типа пользователей:

- **User (обычный пользователь)**
- **Moderator (модератор)**
- **Admin (администратор)**

Каждый из них имеет разные уровни доступа:

- Пользователь может:
    - авторизоваться
    - просматривать задачи
    - обновлять статус своих задач
- Модератор дополнительно:
    - создавать задачи
    - назначать задачи
- Администратор обладает максимальными правами:
    - управляет пользователями
    - назначает роли
    - контролирует задачи

Диаграмма помогает:

- определить границы функционала
- разграничить права доступа
- сформировать требования к системе

```mermaid
flowchart LR

    User[User]
    Admin[Admin]
    Moderator[Moderator]

    Login((Login))
    ViewTasks((View Tasks))
    UpdateTask((Update Task Status))
    CreateTask((Create Task))
    AssignTask((Assign Task))
    ManageUsers((Manage Users))
    ManageRoles((Manage Roles))

    User --> Login
    User --> ViewTasks
    User --> UpdateTask

    Moderator --> CreateTask
    Moderator --> AssignTask
    Moderator --> ViewTasks

    Admin --> ManageUsers
    Admin --> ManageRoles
    Admin --> CreateTask
    Admin --> AssignTask
```
# 3. Диаграмма классов

**Описание:**

Диаграмма классов описывает структуру backend-приложения на уровне объектов.

Основные классы:

- **User** — хранит данные пользователя и список ролей
- **Role** — определяет уровень доступа
- **Task** — описывает задачу
- **Comment** — комментарии к задачам

Связи между классами:

- Один пользователь может:
    - создавать несколько задач
    - быть исполнителем нескольких задач
- Пользователь и роль связаны Many-to-Many
- Каждая задача может содержать множество комментариев

Диаграмма используется для:

- проектирования Entity (JPA)
- построения DTO и сервисов
- понимания структуры кода
```mermaid
classDiagram

    class User {
        Long id
        String username
        String email
        String password
        Set~Role~ roles
    }

    class Role {
        Long id
        String name
    }

    class Task {
        Long id
        String title
        String description
        String status
        LocalDateTime deadline
        LocalDateTime startedAt
        LocalDateTime completedAt
    }

    class Comment {
        Long id
        String text
        LocalDateTime createdAt
    }

    User "1" --> "*" Task : creates
    User "1" --> "*" Task : assigned
    User "*" --> "*" Role : has
    Task "1" --> "*" Comment : contains
    User "1" --> "*" Comment : writes
```
# 4. Диаграмма последовательности

**Описание:**

Диаграмма последовательности показывает процесс создания и назначения задачи во времени.

Участники процесса:

- **Admin** — инициатор
- **Frontend** — клиентская часть
- **Backend** — сервер
- **Database** — база данных

Процесс состоит из двух этапов:

1. **Создание задачи:**
    - Администратор заполняет форму
    - Frontend отправляет POST-запрос
    - Backend сохраняет задачу в БД
    - Возвращается подтверждение
2. **Назначение задачи:**
    - Администратор выбирает исполнителя
    - Отправляется запрос назначения
    - Backend обновляет запись
    - Система подтверждает назначение

Диаграмма позволяет:

- понять взаимодействие компонентов
- выявить точки интеграции
- спроектировать API
```mermaid
sequenceDiagram

    participant Admin
    participant Frontend
    participant Backend
    participant DB

    Admin->>Frontend: Create Task Form
    Frontend->>Backend: POST /tasks
    Backend->>DB: Save Task
    DB-->>Backend: OK
    Backend-->>Frontend: Task Created

    Admin->>Frontend: Assign Task
    Frontend->>Backend: POST /tasks/{id}/assign
    Backend->>DB: Update assigned_to
    DB-->>Backend: OK
    Backend-->>Frontend: Task Assigned
```
# 5. Диаграмма состояний задачи

**Описание:**

Диаграмма состояний описывает жизненный цикл задачи.

Основные состояния:

- **Created** — задача создана
- **InProgress** — выполняется
- **Completed** — завершена
- **Overdue** — просрочена
- **Cancelled** — отменена

Переходы:

- После создания задача переходит в работу
- Если срок превышен → состояние "просрочено"
- Задача может быть завершена или отменена

Диаграмма важна для:

- реализации бизнес-логики
- контроля статусов
- построения UI (цвета, фильтры)
```mermaid
stateDiagram-v2

    [*] --> Created
    Created --> InProgress
    InProgress --> Completed
    InProgress --> Overdue
    Created --> Cancelled
    InProgress --> Cancelled

    Completed --> [*]
    Cancelled --> [*]
    Overdue --> Completed
```
# 6. Архитектура системы

**Описание:**

Диаграмма архитектуры демонстрирует общее устройство приложения.

Система состоит из трех уровней:

### 1. Frontend

- Реализован на React
- Отвечает за интерфейс пользователя
- Отправляет HTTP-запросы

### 2. Backend

Состоит из слоев:

- **Controller** — принимает запросы
- **Service** — реализует бизнес-логику
- **Repository** — работает с БД

### 3. Database

- PostgreSQL
- Хранит все данные

Взаимодействие:

- Frontend → Backend (через REST API + JWT)
- Backend → Database

Диаграмма показывает:

- разделение ответственности
- масштабируемость системы
- соответствие принципам Clean Architecture
```mermaid
flowchart TB

    subgraph Frontend
        UI[React UI]
    end

    subgraph Backend
        Controller[Controllers]
        Service[Services]
        Repository[Repositories]
    end

    subgraph Database
        DB[(PostgreSQL)]
    end

    UI -->|HTTP / JWT| Controller
    Controller --> Service
    Service --> Repository
    Repository --> DB
```


# 6. Проектирование API (Backend ↔ Frontend)

## 6.1 Аутентификация

`POST /auth/login`  
`POST /auth/register`

---

## 6.2 Пользователи
`GET /users`  
`POST /users`  
`PUT /users/{id}`  
`DELETE /users/{id}`

---

## 6.3 Задачи
`GET /tasks`  
`GET /tasks/my`  
`POST /tasks`  
`PUT /tasks/{id}`  
`DELETE /tasks/{id}`

---

## 6.4 Назначение задач
`POST /tasks/{id}/assign`

---

## 6.5 Комментарии
`POST /tasks/{id}/comments`  
`GET /tasks/{id}/comments`

---

# 7.  Бизнес-логика (Backend)
Основные сервисы:

- **AuthService** — JWT авторизация
- **UserService** — управление пользователями
- **TaskService** — работа с задачами
- **RoleService** — управление ролями

---

## 7.1 Пример логики задачи
- Создание задачи → только ADMIN/MODERATOR
- Назначение → ADMIN
- Обновление статуса → назначенный USER

---
# 8.  Проектирование интерфейса (Frontend)
## 8.1 Основные страницы

- Login / Register
- Dashboard
- Tasks
- Users (для ADMIN)
- Reports

---
## 8.2 Компоненты
- TaskCard
- UserTable
- RoleSelector
- TaskForm
- Navbar

---
## 8.3 UX особенности
- Фильтрация задач
- Сортировка по срокам
- Цветовые статусы:
    - 🟢 выполнено
    - 🟡 в процессе
    - 🔴 просрочено


# 9. Интерфейс взаимодействия между Backend и БД
## 1. 📌 Общая архитектура взаимодействия

Взаимодействие между серверной частью и базой данных реализовано с использованием:

- **Spring Data JPA** — для работы с ORM
- **Hibernate** — реализация JPA
- **Repository Layer** — уровень доступа к данным
- **Flyway** — управление миграциями БД

Архитектурно используется классическая схема:

`Controller → Service → Repository → Database`
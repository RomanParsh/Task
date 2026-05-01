-- Создаем пользователя-админа (пароль 'admin')
INSERT INTO users (username, email, password_hash)
VALUES ('admin', 'admin@example.com', '$2b$12$f23q1HERnwRafaaOlahm/uVj.T.wAEijQ3sqQ7uJyzsYaRUxnWjEu');

-- Выбираем ID добавленного пользователя и роль ADMIN
DO $$
DECLARE
    admin_id BIGINT;
    admin_role_id BIGINT;
BEGIN
    SELECT user_id INTO admin_id FROM users WHERE username = 'admin';
    SELECT role_id INTO admin_role_id FROM roles WHERE name = 'ADMIN';

    -- Назначаем права
    INSERT INTO user_roles (user_id, role_id) VALUES (admin_id, admin_role_id);
END $$;

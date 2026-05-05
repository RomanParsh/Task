-- Создаем пользователя-админа (пароль 'admin')
DO $$
DECLARE
    admin_role_id BIGINT;
BEGIN
    SELECT role_id INTO admin_role_id FROM roles WHERE name = 'ADMIN';

    INSERT INTO users (username, email, password_hash, role_id)
    VALUES ('admin', 'admin@example.com', '$2b$12$f23q1HERnwRafaaOlahm/uVj.T.wAEijQ3sqQ7uJyzsYaRUxnWjEu', admin_role_id);
END $$;

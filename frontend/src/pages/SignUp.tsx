import React, { useState } from 'react';
import Header from '../components/layout/Headers/Header';
import { useNavigate } from 'react-router-dom';

const SignUp: React.FC = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [repeatPassword, setRepeatPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (password !== repeatPassword) {
            setError("Пароли не совпадают");
            return;
        }
        if (password.length < 8) {
            setError("Пароль должен быть не менее 8 символов");
            return;
        }
        if (username.length < 3) {
            setError("Имя пользователя должно быть не менее 3 символов");
            return;
        }

        try {
            const response = await fetch(
                'http://localhost:8080/auth/register',
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password }),
                },
            );
            if (!response.ok) {
                const text = await response.text();
                throw new Error('Ошибка регистрации: ' + text);
            }

            const data = await response.json();
            
            // Сохраняем данные как в логине сразу
            localStorage.setItem('token', data.token);
            localStorage.setItem('jwt', data.token);
            localStorage.setItem(
                'user',
                JSON.stringify({
                    userId: data.userId,
                    email: data.email,
                    username: data.username,
                    roles: data.roles,
                }),
            );
            navigate('/tasks');
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />
            <main className="flex min-h-[calc(90vh)] items-center justify-center px-6 py-12">
                <div className="w-full max-w-2xl">
                    <div className="border-secondary flex min-h-[600px] flex-col justify-center gap-10 rounded-[15px] border-2 bg-white p-16 shadow-lg">
                        <h2 className="text-primary text-center text-4xl font-semibold">
                            Регистрация
                        </h2>

                        <form
                            className="flex flex-1 flex-col justify-center space-y-6"
                            onSubmit={handleSubmit}
                        >
                            <div>
                                <input
                                    type="text"
                                    placeholder="Имя пользователя (Никнейм)"
                                    className="ring-secondary focus:ring-2.5 w-full rounded-md bg-white px-4 py-2.5 text-gray-700 placeholder-gray-400 ring-2 focus:ring-blue-800 focus:outline-none"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <input
                                    type="email"
                                    placeholder="Email"
                                    className="ring-secondary focus:ring-2.5 w-full rounded-md bg-white px-4 py-2.5 text-gray-700 placeholder-gray-400 ring-2 focus:ring-blue-800 focus:outline-none"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    placeholder="Пароль"
                                    className="ring-secondary w-full rounded-md border-0 bg-white px-4 py-2.5 text-gray-700 placeholder-gray-400 ring-2 focus:ring-2 focus:ring-blue-800 focus:outline-none"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    placeholder="Повторите пароль"
                                    className="ring-secondary w-full rounded-md border-0 bg-white px-4 py-2.5 text-gray-700 placeholder-gray-400 ring-2 focus:ring-2 focus:ring-blue-800 focus:outline-none"
                                    value={repeatPassword}
                                    onChange={(e) =>
                                        setRepeatPassword(e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="mt-8 w-full rounded-md bg-blue-500 py-2.5 font-medium text-white transition-colors hover:bg-blue-600"
                            >
                                Создать аккаунт
                            </button>
                            {error && (
                                <div className="mt-2 text-sm text-red-500 text-center">{error}</div>
                            )}

                            <div className="text-center mt-4">
                                <a href="/signin" className="text-blue-600 hover:underline text-sm font-medium">Уже есть аккаунт? Войти</a>
                            </div>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SignUp;

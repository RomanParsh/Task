import React, { useState } from 'react';
import Header from '../components/layout/Headers/Header';
import { useNavigate } from 'react-router-dom';

const SignIn: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const response = await fetch('http://localhost:8080/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            if (!response.ok) throw new Error('Неверные данные');
            const data = await response.json();
            localStorage.setItem('token', data.token);
            localStorage.setItem('jwt', data.token); // для обратной совместимости
            localStorage.setItem(
                'user',
                JSON.stringify({
                    userId: data.userId,
                    email: data.email,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    role: data.role,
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
                <div className="w-full max-w-3xl">
                    <div className="border-secondary flex min-h-[600px] flex-col justify-center gap-10 rounded-[15px] border-2 bg-white p-16 shadow-lg">
                        <h2 className="text-primary text-center text-4xl font-semibold">
                            Вход
                        </h2>

                        <div className="flex flex-1 flex-col justify-center space-y-6">
                            <form className="space-y-6" onSubmit={handleSubmit}>
                                <div>
                                    <input
                                        type="email"
                                        placeholder="Адрес электронной почты"
                                        className="ring-secondary w-full rounded-md bg-white px-4 py-2.5 text-gray-700 placeholder-gray-400 ring-2 focus:ring-2 focus:ring-blue-800 focus:outline-none"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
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
                                <button
                                    type="submit"
                                    className="mt-8 w-full rounded-md bg-blue-500 py-2.5 font-medium text-white transition-colors hover:bg-blue-600"
                                >
                                    Подтвердить вход
                                </button>
                                {error && (
                                    <div className="mt-2 text-red-500">
                                        {error}
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SignIn;

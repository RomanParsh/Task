import React, { useState, useEffect } from 'react';
import HeaderAuthorized from '../components/layout/Headers/HeaderAuthorized';
import authFetch from '../utils/authFetch';

interface User {
    userId: number;
    username: string;
    email: string;
    roles: string[];
    createdAt: string;
}

const Users: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentUserRoles, setCurrentUserRoles] = useState<string[]>([]);
    const [editingUserId, setEditingUserId] = useState<number | null>(null);
    const [selectedRole, setSelectedRole] = useState<string>('');

    useEffect(() => {
        const userRaw = localStorage.getItem('user');
        if (userRaw) {
            const user = JSON.parse(userRaw);
            setCurrentUserRoles(user.roles || [user.role] || []);
        }
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await authFetch('http://localhost:8080/users');
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            } else {
                const errText = await res.text();
                setError(errText || 'Ошибка загрузки пользователей');
            }
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const hasAdminRole = currentUserRoles.includes('ADMIN');
    // Модератор может управлять пользователями (менять роли нельзя, но возможно вы под управлением подразумевали блокировку или другие действия)
    // Но так как эндпоинт один, разрешим модератору удалять или смотреть расширенный список. Я пока оставлю удаление и для модератора:
    const hasModeratorRole = currentUserRoles.includes('MODERATOR');

    const handleEditRole = (user: User) => {
        setEditingUserId(user.userId);
        setSelectedRole(
            user.roles.includes('ADMIN')
                ? 'ADMIN'
                : user.roles.includes('MODERATOR')
                  ? 'MODERATOR'
                  : 'USER',
        );
    };

    const handleSaveRole = async (userId: number) => {
        try {
            const res = await authFetch(
                `http://localhost:8080/users/${userId}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({ roles: [selectedRole] }),
                },
            );

            if (res.ok) {
                setEditingUserId(null);
                fetchUsers();
            } else {
                const t = await res.text();
                alert('Ошибка: ' + t);
            }
        } catch (e) {
            console.error(e);
            alert('Что-то пошло не так при обновлении роли');
        }
    };

    const handleDeleteUser = async (userId: number) => {
        if (!confirm('Вы точно хотите удалить этого пользователя?')) return;
        try {
            const res = await authFetch(
                `http://localhost:8080/users/${userId}`,
                {
                    method: 'DELETE',
                },
            );

            if (res.ok || res.status === 204) {
                fetchUsers();
            } else {
                const t = await res.text();
                alert('Ошибка при удалении: ' + t);
            }
        } catch (e) {
            console.error(e);
            alert('Что-то пошло не так при удалении.');
        }
    };

    const handleCancelEdit = () => {
        setEditingUserId(null);
        setSelectedRole('');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <HeaderAuthorized />
            <main className="container mx-auto px-6 py-8">
                <div className="mb-8 flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Команда (Пользователи)
                    </h1>
                </div>

                {error && (
                    <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50">
                                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-gray-600 uppercase">
                                        ID
                                    </th>
                                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-gray-600 uppercase">
                                        Никнейм
                                    </th>
                                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-gray-600 uppercase">
                                        Email
                                    </th>
                                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-gray-600 uppercase">
                                        Роль
                                    </th>
                                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-gray-600 uppercase">
                                        Дата регистрации
                                    </th>
                                    {(hasAdminRole || hasModeratorRole) && (
                                        <th className="px-6 py-4 text-right text-sm font-semibold tracking-wider text-gray-600 uppercase">
                                            Действия
                                        </th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {users.map((u) => (
                                    <tr
                                        key={u.userId}
                                        className="transition-colors hover:bg-gray-50/50"
                                    >
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {u.userId}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-700">
                                            {u.username}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {u.email}
                                        </td>

                                        <td className="px-6 py-4 text-sm">
                                            {editingUserId === u.userId ? (
                                                <select
                                                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                    value={selectedRole}
                                                    onChange={(e) =>
                                                        setSelectedRole(
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="USER">
                                                        ПОЛЬЗОВАТЕЛЬ
                                                    </option>
                                                    <option value="MODERATOR">
                                                        МОДЕРАТОР
                                                    </option>
                                                    <option value="ADMIN">
                                                        АДМИНИСТРАТОР
                                                    </option>
                                                </select>
                                            ) : (
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                                                        u.roles.includes(
                                                            'ADMIN',
                                                        )
                                                            ? 'bg-purple-100 text-purple-800'
                                                            : u.roles.includes(
                                                                    'MODERATOR',
                                                                )
                                                              ? 'bg-blue-100 text-blue-800'
                                                              : 'bg-gray-100 text-gray-800'
                                                    }`}
                                                >
                                                    {u.roles.includes(
                                                        'ADMIN',
                                                    )
                                                        ? 'АДМИНИСТРАТОР'
                                                        : u.roles.includes(
                                                                'MODERATOR',
                                                            )
                                                          ? 'МОДЕРАТОР'
                                                          : 'ПОЛЬЗОВАТЕЛЬ'}
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(
                                                u.createdAt,
                                            ).toLocaleDateString()}
                                        </td>

                                        {(hasAdminRole || hasModeratorRole) && (
                                            <td className="px-6 py-4 text-right">
                                                {editingUserId === u.userId ? (
                                                    <div className="flex justify-end gap-2 text-sm font-medium">
                                                        <button
                                                            onClick={
                                                                handleCancelEdit
                                                            }
                                                            className="rounded-lg px-3 py-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
                                                        >
                                                            Отмена
                                                        </button>
                                                        <button
                                                            onClick={() =>
                                                                handleSaveRole(
                                                                    u.userId,
                                                                )
                                                            }
                                                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-white transition-colors hover:bg-blue-700"
                                                        >
                                                            Сохранить
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex justify-end gap-2 text-sm font-medium">
                                                        {hasAdminRole && (
                                                            <button
                                                                onClick={() =>
                                                                    handleEditRole(
                                                                        u,
                                                                    )
                                                                }
                                                                className="rounded-lg px-3 py-1.5 text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800"
                                                            >
                                                                Роль
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() =>
                                                                handleDeleteUser(
                                                                    u.userId,
                                                                )
                                                            }
                                                            className="rounded-lg px-3 py-1.5 text-red-500 transition-colors hover:bg-red-50 hover:text-red-700"
                                                        >
                                                            Удалить
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Users;

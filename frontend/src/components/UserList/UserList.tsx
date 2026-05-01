import React, { useState } from 'react';
import CreateNewUserForm from '../User/CreateNewUserForm';
import EditUserModal from '../User/EditUserModal';
import { formatPhoneDisplay } from '../../utils/phoneFormat';

interface User {
    id: number;
    userId: number;
    firstName: string;
    lastName: string;
    patronymics: string;
    email: string;
    phone: string;
    role: {
        userRoleId: number;
        name: string;
    };
}

// Получаем текущего пользователя из localStorage
const getCurrentUser = (): User | null => {
    try {
        const userRaw = localStorage.getItem('user');
        if (userRaw) return JSON.parse(userRaw);
    } catch {}
    return null;
};

interface UserProfile {
    id: string;
    firstName: string;
    lastName: string;
    patronymics: string;
    email: string;
    phone: string;
    status: 'user' | 'admin' | 'owner';
    avatar: string;
}

const UserList: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [users, setUsers] = React.useState<User[]>([]);
    const [selectedUser, setSelectedUser] = React.useState<User | null>(null);
    const [showDealsUserId, setShowDealsUserId] = React.useState<number | null>(
        null,
    );
    const [deals, setDeals] = React.useState<any[]>([]);
    const [error, setError] = React.useState('');
    const [successMessage, setSuccessMessage] = React.useState<{
        email: string;
        password: string;
    } | null>(null);
    const currentUser = getCurrentUser();

    // Обработчик создания нового пользователя
    const handleCreateUser = async (userData: {
        firstName: string;
        lastName: string;
        patronymics: string;
        email: string;
        phone: string;
        password: string;
        roleId: number;
    }) => {
        setError('');
        try {
            const token = localStorage.getItem('jwt');
            const response = await fetch('http://localhost:8080/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(userData),
            });

            if (!response.ok) throw new Error('Ошибка создания пользователя');

            // Закрываем модалку создания и показываем успешное сообщение
            setIsModalOpen(false);
            setSuccessMessage({
                email: userData.email,
                password: userData.password,
            });

            // Обновляем список пользователей
            const res = await fetch('http://localhost:8080/users', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                const sortedUsers = Array.isArray(data)
                    ? data.sort((a: User, b: User) => a.userId - b.userId)
                    : [];
                setUsers(sortedUsers);
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    // Новая логика: обновление пользователя (себя или другого)
    const handleSave = async (updatedUser: User) => {
        setError('');
        try {
            const token = localStorage.getItem('jwt');

            // Проверяем наличие userId
            if (!updatedUser.userId) {
                setError('Ошибка: ID пользователя не определен');
                return;
            }

            // Если обновляем себя
            if (
                currentUser &&
                currentUser.userId &&
                updatedUser.userId === currentUser.userId
            ) {
                const response = await fetch(
                    'http://localhost:8080/users/me',
                    {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify(updatedUser),
                    },
                );
                if (!response.ok) throw new Error('Ошибка обновления профиля');
                const updated = await response.json();

                // Сохраняем новый JWT токен, если он был возвращен
                if (updated.token) {
                    localStorage.setItem('jwt', updated.token);
                    localStorage.setItem('token', updated.token); // для обратной совместимости
                }

                localStorage.setItem('user', JSON.stringify(updated));
            } else {
                // Обновляем другого пользователя
                const response = await fetch(
                    `http://localhost:8080/users/${updatedUser.userId}`,
                    {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                            firstName: updatedUser.firstName,
                            lastName: updatedUser.lastName,
                            patronymics: updatedUser.patronymics,
                            email: updatedUser.email,
                            phone: updatedUser.phone,
                            roleId: updatedUser.role?.userRoleId,
                        }),
                    },
                );
                if (!response.ok)
                    throw new Error('Ошибка обновления пользователя');
                const updated = await response.json();

                // Если обновили себя через этот endpoint, тоже сохраняем токен
                if (
                    updated.token &&
                    currentUser &&
                    currentUser.userId === updatedUser.userId
                ) {
                    localStorage.setItem('jwt', updated.token);
                    localStorage.setItem('token', updated.token);
                }
            }
            // После успешного обновления — обновить список пользователей
            // (можно вызвать fetchUsers или обновить локально)
            setSelectedUser(null);

            // Перезагружаем страницу для отображения обновлений
            window.location.reload();
        } catch (err: any) {
            setError(err.message);
        }
    };

    React.useEffect(() => {
        // Получить пользователей с бэкенда
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('jwt');
                const res = await fetch('http://localhost:8080/users', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!res.ok) throw new Error('Ошибка загрузки пользователей');
                const data = await res.json();
                // Сортируем пользователей по userId
                const sortedUsers = Array.isArray(data)
                    ? data.sort((a: User, b: User) => a.userId - b.userId)
                    : [];
                setUsers(sortedUsers);
            } catch (e) {
                // обработка ошибки
            }
        };
        fetchUsers();
    }, []);

    const handleShowDeals = async (userId: number) => {
        setShowDealsUserId(userId);
        try {
            const token = localStorage.getItem('jwt');
            const res = await fetch(
                `http://localhost:8080/deals?userId=${userId}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                },
            );
            if (!res.ok) throw new Error('Ошибка загрузки сделок');
            const data = await res.json();
            setDeals(data);
        } catch (e) {
            setDeals([]);
        }
    };

    return (
        <>
            {error && (
                <div className="mb-4 rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700">
                    {error}
                </div>
            )}
            <button
                onClick={() => setIsModalOpen(true)}
                className="rounded-md bg-blue-500 px-6 py-2 text-white transition-colors hover:bg-blue-600"
            >
                Создать нового пользователя +
            </button>

            {isModalOpen && (
                <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
                    <div className="w-full max-w-md rounded-lg bg-white p-6">
                        <h2 className="mb-4 text-xl font-semibold">
                            Создание пользователя
                        </h2>
                        <CreateNewUserForm
                            onSubmit={handleCreateUser}
                            onCancel={() => setIsModalOpen(false)}
                        />
                    </div>
                </div>
            )}

            {successMessage && (
                <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
                    <div className="w-full max-w-md rounded-lg bg-white p-6">
                        <div className="text-center">
                            <div className="mb-4">
                                <svg
                                    className="mx-auto h-12 w-12 text-green-500"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                            </div>
                            <h2 className="mb-4 text-xl font-semibold text-green-600">
                                Пользователь успешно создан!
                            </h2>
                            <div className="mb-4 rounded-lg bg-gray-50 p-4 text-left">
                                <div className="mb-2">
                                    <span className="font-semibold">
                                        Email:
                                    </span>
                                    <p className="break-all text-gray-700">
                                        {successMessage.email}
                                    </p>
                                </div>
                                <div>
                                    <span className="font-semibold">
                                        Пароль:
                                    </span>
                                    <p className="font-mono text-gray-700">
                                        {successMessage.password}
                                    </p>
                                </div>
                            </div>
                            <p className="mb-4 text-sm text-gray-600">
                                Сохраните эти данные. Пользователь может
                                использовать их для входа в систему.
                            </p>
                            <button
                                onClick={() => setSuccessMessage(null)}
                                className="w-full rounded-md bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600"
                            >
                                Закрыть
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {selectedUser && (
                <EditUserModal
                    user={selectedUser}
                    currentUser={currentUser}
                    onSave={handleSave}
                    onDelete={() => setSelectedUser(null)}
                    onCancel={() => setSelectedUser(null)}
                />
            )}

            <table className="w-full border-separate border-spacing-y-3">
                <thead className="bg-blue-100">
                    <tr>
                        <th className="rounded-l-lg px-4 py-3 text-left">№</th>
                        <th className="px-4 py-3 text-left">Имя</th>
                        <th className="px-4 py-3 text-left">Фамилия</th>
                        <th className="px-4 py-3 text-left">Отчество</th>
                        <th className="px-4 py-3 text-left">Email</th>
                        <th className="px-4 py-3 text-left">Телефон</th>
                        <th className="px-4 py-3 text-left">Роль</th>
                        <th className="rounded-r-lg px-4 py-3 text-left">
                            Действия
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <tr
                            key={user.userId}
                            className="bg-blue-50 transition-colors hover:bg-blue-100"
                        >
                            <td className="rounded-l-lg px-4 py-3">
                                {user.userId}
                            </td>
                            <td className="px-4 py-3">{user.firstName}</td>
                            <td className="px-4 py-3">{user.lastName}</td>
                            <td className="px-4 py-3">{user.patronymics}</td>
                            <td className="px-4 py-3">{user.email}</td>
                            <td className="px-4 py-3">
                                {formatPhoneDisplay(user.phone)}
                            </td>
                            <td className="px-4 py-3">
                                <span
                                    className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${
                                        user.role.userRoleId === 2
                                            ? 'bg-green-100 text-green-700'
                                            : user.role.userRoleId === 1
                                              ? 'bg-yellow-100 text-yellow-700'
                                              : 'bg-gray-100 text-gray-700'
                                    }`}
                                >
                                    {user.role.userRoleId === 2
                                        ? 'Владелец'
                                        : user.role.userRoleId === 1
                                          ? 'Админ'
                                          : 'Пользователь'}
                                </span>
                            </td>
                            <td className="flex gap-2 rounded-r-lg px-4 py-3">
                                {currentUser &&
                                    (currentUser.role.userRoleId === 1 ||
                                        currentUser.role.userRoleId === 2) && (
                                        <button
                                            className="rounded bg-blue-400 px-3 py-1 text-xs text-white hover:bg-blue-500"
                                            onClick={() =>
                                                setSelectedUser(user)
                                            }
                                        >
                                            Редактировать
                                        </button>
                                    )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {showDealsUserId && (
                <div
                    className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black"
                    onClick={() => setShowDealsUserId(null)}
                >
                    <div
                        className="w-full max-w-2xl rounded-lg bg-white p-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="mb-4 text-xl font-semibold">
                            Сделки пользователя #{showDealsUserId}
                        </h2>
                        {deals.length === 0 ? (
                            <div>Нет сделок</div>
                        ) : (
                            <ul className="space-y-2">
                                {deals.map((deal: any) => (
                                    <li
                                        key={deal.id}
                                        className="rounded border p-2"
                                    >
                                        <div>
                                            <b>Название:</b>{' '}
                                            {deal.title || deal.leadNumber}
                                        </div>
                                        <div>
                                            <b>Клиент:</b> {deal.clientName}
                                        </div>
                                        <div>
                                            <b>Компания:</b> {deal.company}
                                        </div>
                                        <div>
                                            <b>Цена:</b> {deal.price}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <button
                            className="mt-4 rounded bg-gray-300 px-4 py-2 hover:bg-gray-400"
                            onClick={() => setShowDealsUserId(null)}
                        >
                            Закрыть
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default UserList;

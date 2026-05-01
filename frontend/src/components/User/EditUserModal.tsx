import React from 'react';
import {
    formatPhoneDisplay,
    handlePhoneInput,
    cleanPhone,
} from '../../utils/phoneFormat';

interface User {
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

interface EditUserModalProps {
    user: User;
    currentUser: User | null;
    onSave: (user: User) => void;
    onDelete: (userId: number) => void;
    onCancel: () => void;
}

const EditUserModal: React.FC<EditUserModalProps> = ({
    user,
    currentUser,
    onSave,
    onDelete,
    onCancel,
}) => {
    const [formData, setFormData] = React.useState<User>({
        ...user,
        phone: formatPhoneDisplay(user.phone),
    });
    const [error, setError] = React.useState('');

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => {
        const { name, value } = e.target;
        if (name === 'phone') {
            const formatted = handlePhoneInput(value);
            setFormData((prev) => ({ ...prev, phone: formatted }));
        } else if (name === 'role') {
            setFormData((prev) => ({
                ...prev,
                role: {
                    ...prev.role,
                    userRoleId: Number(value),
                    name:
                        value === '2'
                            ? 'owner'
                            : value === '1'
                              ? 'admin'
                              : 'user',
                },
            }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            // Если админ или владелец — отправить на бэкенд
            if (
                currentUser &&
                (currentUser.role.userRoleId === 1 ||
                    currentUser.role.userRoleId === 2)
            ) {
                // Проверяем, были ли изменения
                const cleanedPhone = cleanPhone(formData.phone);
                const originalPhone = cleanPhone(user.phone);

                const hasChanges =
                    formData.firstName !== user.firstName ||
                    formData.lastName !== user.lastName ||
                    formData.patronymics !== user.patronymics ||
                    formData.email !== user.email ||
                    cleanedPhone !== originalPhone ||
                    formData.role.userRoleId !== user.role.userRoleId;

                // Если изменений нет, просто закрываем модалку
                if (!hasChanges) {
                    onCancel();
                    return;
                }

                // Формируем payload только с измененными полями
                const payload: any = {};
                if (formData.firstName !== user.firstName)
                    payload.firstName = formData.firstName;
                if (formData.lastName !== user.lastName)
                    payload.lastName = formData.lastName;
                if (formData.patronymics !== user.patronymics)
                    payload.patronymics = formData.patronymics;
                if (formData.email !== user.email)
                    payload.email = formData.email;
                if (cleanedPhone !== originalPhone)
                    payload.phone = cleanedPhone;
                if (formData.role.userRoleId !== user.role.userRoleId)
                    payload.roleId = formData.role.userRoleId;

                const token = localStorage.getItem('jwt');
                const response = await fetch(
                    `http://localhost:8080/api/users/${formData.userId}`,
                    {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify(payload),
                    },
                );
                if (!response.ok)
                    throw new Error('Ошибка обновления пользователя');
                const updated = await response.json();

                // Если обновляем текущего пользователя и получили новый токен, сохраняем его
                if (
                    updated.token &&
                    currentUser &&
                    currentUser.userId === formData.userId
                ) {
                    localStorage.setItem('jwt', updated.token);
                    localStorage.setItem('token', updated.token); // для обратной совместимости
                }

                onSave(updated);
            } else {
                onSave({ ...formData, phone: cleanPhone(formData.phone) });
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleDelete = () => {
        if (
            window.confirm('Вы уверены, что хотите удалить этого пользователя?')
        ) {
            onDelete(user.userId);
        }
    };

    return (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
            <div className="w-full max-w-md rounded-lg bg-white p-6">
                <h2 className="mb-4 text-xl font-semibold">
                    Редактирование пользователя
                </h2>
                {error && <div className="mb-2 text-red-500">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Имя
                        </label>
                        <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            required
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Фамилия
                        </label>
                        <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            required
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Отчество
                        </label>
                        <input
                            type="text"
                            name="patronymics"
                            value={formData.patronymics}
                            onChange={handleChange}
                            required
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Телефон
                        </label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                    {currentUser &&
                        (currentUser.role.userRoleId === 1 ||
                            currentUser.role.userRoleId === 2) && (
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Роль
                                </label>
                                <select
                                    name="role"
                                    value={formData.role.userRoleId}
                                    onChange={handleChange}
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                >
                                    <option value={0}>Пользователь</option>
                                    <option value={1}>Администратор</option>
                                    <option value={2}>Владелец</option>
                                </select>
                            </div>
                        )}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="submit"
                            className="flex-1 rounded-md bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600"
                        >
                            Сохранить
                        </button>
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 rounded-md bg-gray-500 px-4 py-2 text-white transition-colors hover:bg-gray-600"
                        >
                            Отмена
                        </button>
                    </div>
                </form>
                <button
                    onClick={handleDelete}
                    className="mt-3 w-full rounded-md bg-red-500 px-4 py-2 text-white transition-colors hover:bg-red-600"
                >
                    Удалить пользователя
                </button>
            </div>
        </div>
    );
};

export default EditUserModal;

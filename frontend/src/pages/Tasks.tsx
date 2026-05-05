import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import HeaderAuthorized from '../components/layout/Headers/HeaderAuthorized';
import authFetch from '../utils/authFetch';

interface Task {
    taskId: number;
    title: string;
    description: string;
    status: string;
    deadline: string;
    createdAt: string;
    startedAt: string | null;
    completedAt: string | null;
    assignedTo: { userId: number; username: string } | null;
    createdBy: { userId: number; username: string };
}

interface User {
    userId: number;
    username: string;
}

const Tasks: React.FC = () => {
    const [searchParams] = useSearchParams();
    const initialDateFilter = searchParams.get('date') || '';

    const [tasks, setTasks] = useState<Task[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentTaskId, setCurrentTaskId] = useState<number | null>(null);

    const [selectedFilterUserId, setSelectedFilterUserId] = useState<number | ''>('');
    const [selectedFilterDate, setSelectedFilterDate] = useState<string>(initialDateFilter);
    const [currentPage, setCurrentPage] = useState<number>(1);

    const [formTitle, setFormTitle] = useState('');
    const [formDesc, setFormDesc] = useState('');
    const [formDeadline, setFormDeadline] = useState('');
    const [formAssignedTo, setFormAssignedTo] = useState<number | ''>('');
    const [formStatus, setFormStatus] = useState('CREATED');

    const [userRoles, setUserRoles] = useState<string[]>([]);

    useEffect(() => {
        const userRaw = localStorage.getItem('user');
        if (userRaw) {
            const user = JSON.parse(userRaw);
            setUserRoles(user.role ? [user.role] : []);
        }

        fetchTasks();
        fetchUsers();
    }, []);

    const hasManagerRole = userRoles.includes('ADMIN') || userRoles.includes('MODERATOR');
    const hasAdminRole = userRoles.includes('ADMIN');

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const res = await authFetch('http://localhost:8080/tasks');
            if (res.ok) {
                const data = await res.json();
                setTasks(data);
            }
        } catch (error) {
            console.error('Failed to fetch tasks', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await authFetch('http://localhost:8080/users');
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            }
        } catch (error) {
            console.error('Failed to fetch users', error);
        }
    };

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const dto = {
                title: formTitle,
                description: formDesc,
                deadline: new Date(formDeadline).toISOString(),
                assignedToId: formAssignedTo ? Number(formAssignedTo) : null
            };
            const res = await authFetch('http://localhost:8080/tasks', {
                method: 'POST',
                body: JSON.stringify(dto),
            });
            if (res.ok) {
                fetchTasks();
                closeModal();
            }
        } catch (error) {
            console.error('Failed to create task', error);
        }
    };

    const handleUpdateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const dto = hasManagerRole ? {
                title: formTitle,
                description: formDesc,
                deadline: new Date(formDeadline).toISOString(),
                assignedToId: formAssignedTo ? Number(formAssignedTo) : null,
                status: formStatus
            } : {
                status: formStatus
            };

            const res = await authFetch(`http://localhost:8080/tasks/${currentTaskId}`, {
                method: 'PUT',
                body: JSON.stringify(dto),
            });
            if (res.ok) {
                fetchTasks();
                closeModal();
            }
        } catch (error) {
            console.error('Failed to update task', error);
        }
    };

    const handleDeleteTask = async (id: number) => {
        if (!confirm('Вы уверены, что хотите удалить задачу?')) return;
        try {
            const res = await authFetch(`http://localhost:8080/tasks/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchTasks();
            }
        } catch (error) {
            console.error('Failed to delete task', error);
        }
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setFormTitle('');
        setFormDesc('');
        setFormDeadline('');
        setFormAssignedTo('');
        setFormStatus('CREATED');
        setShowModal(true);
    };

    const openEditModal = (task: Task) => {
        setIsEditing(true);
        setCurrentTaskId(task.taskId);
        setFormTitle(task.title);
        setFormDesc(task.description);
        setFormDeadline(task.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : '');
        setFormAssignedTo(task.assignedTo?.userId || '');
        setFormStatus(task.status);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setCurrentTaskId(null);
    };

    const filteredTasks = tasks.filter(t => {
        const matchUser = selectedFilterUserId
            ? t.assignedTo?.userId === Number(selectedFilterUserId)
            : true;
        const matchDate = selectedFilterDate
            ? t.deadline && t.deadline.slice(0, 10) === selectedFilterDate
            : true;
        return matchUser && matchDate;
    });

    const itemsPerPage = 18;
    const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentTasks = filteredTasks.slice(indexOfFirstItem, indexOfLastItem);

    return (
        <div className="min-h-screen bg-gray-50">
            <HeaderAuthorized />
            <main className="container mx-auto px-6 py-8">
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-6">
                        <h1 className="text-3xl font-bold text-gray-800">Задачи</h1>
                        <div className="flex items-center gap-4">
                            {hasManagerRole && (
                                <select
                                    className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    value={selectedFilterUserId}
                                    onChange={(e) => {
                                        setSelectedFilterUserId(e.target.value ? Number(e.target.value) : '');
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value="">Все пользователи</option>
                                    {users.map(u => (
                                        <option key={u.userId} value={u.userId}>{u.username}</option>
                                    ))}
                                </select>
                            )}
                            <input
                                type="date"
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                value={selectedFilterDate}
                                onChange={(e) => {
                                    setSelectedFilterDate(e.target.value);
                                    setCurrentPage(1);
                                }}
                                placeholder="Фильтр по дате"
                            />
                        </div>
                    </div>
                    {hasManagerRole && (
                        <button
                            onClick={openCreateModal}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-sm"
                        >
                            + Новая задача
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {currentTasks.map(task => (
                                <div key={task.taskId} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="text-xl font-bold text-gray-800 line-clamp-2">{task.title}</h3>
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap
                                        ${task.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                                task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                                                    task.status === 'OVERDUE' ? 'bg-red-100 text-red-700' :
                                                        'bg-gray-100 text-gray-700'}`}>
                                            {task.status}
                                        </span>
                                    </div>
                                    <p className="text-gray-600 text-sm flex-grow mb-4 whitespace-pre-wrap">{task.description}</p>

                                    <div className="space-y-2 text-sm text-gray-500 mb-6">
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                            <span>Срок: {new Date(task.deadline).toLocaleDateString()}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                                            <span>Исполнитель: <span className="font-medium text-gray-700">{task.assignedTo ? task.assignedTo.username : 'Не назначен'}</span></span>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-auto">
                                        <button
                                            onClick={() => openEditModal(task)}
                                            className="text-blue-600 hover:text-blue-800 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                                        >
                                            Редактировать
                                        </button>
                                        {hasAdminRole && (
                                            <button
                                                onClick={() => handleDeleteTask(task.taskId)}
                                                className="text-red-500 hover:text-red-700 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                                            >
                                                Удалить
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-2 mt-10">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    Назад
                                </button>
                                <span className="text-sm font-medium text-gray-600 px-4">
                                    Страница {currentPage} из {totalPages}
                                </span>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    Вперед
                                </button>
                            </div>
                        )}
                    </>
                )}

                {/* Модалка создания/редактирования */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <h2 className="text-xl font-bold text-gray-800">
                                    {isEditing ? 'Редактирование задачи' : 'Создание задачи'}
                                </h2>
                                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </div>

                            <form onSubmit={isEditing ? handleUpdateTask : handleCreateTask} className="p-6 space-y-4">
                                {(!isEditing || hasManagerRole) && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">Название задачи</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                                value={formTitle}
                                                onChange={e => setFormTitle(e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">Описание</label>
                                            <textarea
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none min-h-[100px] resize-y transition-all"
                                                value={formDesc}
                                                onChange={e => setFormDesc(e.target.value)}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-1">Срок (Дедлайн)</label>
                                                <input
                                                    type="datetime-local"
                                                    required
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                                    value={formDeadline}
                                                    onChange={e => setFormDeadline(e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-1">Исполнитель</label>
                                                <select
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                                                    value={formAssignedTo}
                                                    onChange={e => setFormAssignedTo(e.target.value ? Number(e.target.value) : '')}
                                                >
                                                    <option value="">Не назначен</option>
                                                    {users.map(u => (
                                                        <option key={u.userId} value={u.userId}>{u.username}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {isEditing && (
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">Статус задачи</label>
                                        <select
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white font-medium"
                                            value={formStatus}
                                            onChange={e => setFormStatus(e.target.value)}
                                        >
                                            <option value="CREATED">Создана</option>
                                            <option value="IN_PROGRESS">В работе</option>
                                            <option value="COMPLETED">Выполнена</option>
                                            <option value="OVERDUE">Просрочена</option>
                                            <option value="CANCELLED">Отменена</option>
                                        </select>
                                    </div>
                                )}

                                <div className="flex gap-4 pt-6 mt-6 border-t border-gray-100">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none transition-colors font-medium"
                                    >
                                        Отмена
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all font-medium"
                                    >
                                        {isEditing ? 'Сохранить изменения' : 'Создать задачу'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Tasks;

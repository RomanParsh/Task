import React, { useState, useEffect } from 'react';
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
    email: string;
}

interface UserStats {
    userId: number;
    username: string;
    email: string;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
    efficiency: number; // in percent
}

const Analytics: React.FC = () => {
    const [stats, setStats] = useState<UserStats[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [tasksRes, usersRes] = await Promise.all([
                authFetch('http://localhost:8080/tasks'),
                authFetch('http://localhost:8080/users')
            ]);

            if (!tasksRes.ok || !usersRes.ok) {
                throw new Error('Не удалось загрузить данные');
            }

            const tasks: Task[] = await tasksRes.json();
            const users: User[] = await usersRes.json();

            const userStatsMap = new Map<number, UserStats>();

            users.forEach(user => {
                userStatsMap.set(user.userId, {
                    userId: user.userId,
                    username: user.username,
                    email: user.email,
                    totalTasks: 0,
                    completedTasks: 0,
                    overdueTasks: 0,
                    efficiency: 0,
                });
            });

            tasks.forEach(task => {
                const assignedUserId = task.assignedTo?.userId;
                if (assignedUserId && userStatsMap.has(assignedUserId)) {
                    const stat = userStatsMap.get(assignedUserId)!;
                    stat.totalTasks += 1;

                    const isOverdueByDate = new Date(task.deadline).getTime() < new Date().getTime()
                        && task.status !== 'COMPLETED'
                        && task.status !== 'CANCELLED';

                    if (task.status === 'COMPLETED') {
                        stat.completedTasks += 1;
                    }

                    if (task.status === 'OVERDUE' || isOverdueByDate) {
                        stat.overdueTasks += 1;
                    }
                }
            });

            const statsArray = Array.from(userStatsMap.values()).map(stat => {
                if (stat.totalTasks > 0) {
                    stat.efficiency = Math.round((stat.completedTasks / stat.totalTasks) * 100);
                }
                return stat;
            });

            // Sort by efficiency descending
            statsArray.sort((a, b) => b.efficiency - a.efficiency || b.totalTasks - a.totalTasks);

            setStats(statsArray);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Произошла ошибка при загрузке аналитики');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <HeaderAuthorized />
                <main className="px-6 py-8">
                    <div className="flex h-64 items-center justify-center">
                        <div className="text-lg text-gray-500">Загрузка аналитики...</div>
                    </div>
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50">
                <HeaderAuthorized />
                <main className="px-6 py-8">
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
                        {error}
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <HeaderAuthorized />
            <main className="px-6 py-8">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-800">
                            Эффективность команды
                        </h1>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Сотрудник</th>
                                        <th className="px-6 py-4 font-semibold">Всего задач</th>
                                        <th className="px-6 py-4 font-semibold text-green-600">Выполнено</th>
                                        <th className="px-6 py-4 font-semibold text-red-600">Просрочено</th>
                                        <th className="px-6 py-4 font-semibold">Эффективность</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {stats.length > 0 ? (
                                        stats.map(stat => (
                                            <tr key={stat.userId} className="hover:bg-gray-50/50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold">
                                                            {stat.username.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-gray-900">{stat.username}</div>
                                                            <div className="text-xs text-gray-500">{stat.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-medium text-gray-700">
                                                    {stat.totalTasks}
                                                </td>
                                                <td className="px-6 py-4 font-medium text-green-600">
                                                    {stat.completedTasks}
                                                </td>
                                                <td className="px-6 py-4 font-medium text-red-600">
                                                    {stat.overdueTasks}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium text-gray-900">
                                                            {stat.efficiency}%
                                                        </span>
                                                        <div className="h-2 w-24 rounded-full bg-gray-200">
                                                            <div
                                                                className={`h-2 rounded-full ${stat.efficiency >= 80 ? 'bg-green-500' : stat.efficiency >= 50 ? 'bg-yellow-400' : 'bg-red-500'}`}
                                                                style={{ width: `${stat.efficiency}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                                Нет данных для отображения
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Analytics;
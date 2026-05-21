import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const getPageTitle = (pathname: string): string => {
    const routes: { [key: string]: string } = {
        '/tasks': 'задачи',
        '/calendar': 'календарь',
        '/users': 'команда',
        '/analytics': 'аналитика',
        '/profile': 'профиль',
    };
    return routes[pathname] || 'главная';
};

const HeaderAuthorized: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const pageTitle = getPageTitle(location.pathname);
    const [role, setRole] = useState<string>('');

    let userName = 'Пользователь';
    let avatarUrl = '';
    try {
        const userRaw = localStorage.getItem('user');
        if (userRaw) {
            const user = JSON.parse(userRaw);
            userName = user.username || user.email || 'Пользователь';
            avatarUrl = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=d1d5db&color=fff&size=32`;
        }
    } catch { }

    useEffect(() => {
        try {
            const userRaw = localStorage.getItem('user');
            if (userRaw) {
                const user = JSON.parse(userRaw);
                setRole(user.role || 'USER');
            }
        } catch { }
    }, []);

    const hasTeamAccess = role === 'ADMIN' || role === 'MODERATOR';

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('jwt');
        localStorage.removeItem('user');
        navigate('/signin');
    };

    return (
        <header className="flex bg-white shadow-sm px-6 py-4 justify-between items-center">
            <div className="flex flex-col">
                <div className="text-xl font-bold text-gray-800">
                    TASK MANAGER
                </div>
                <div className="text-2xl font-semibold text-gray-600 capitalize">
                    {pageTitle}
                </div>
            </div>
            <nav className="flex items-center gap-6 rounded-2xl bg-blue-50 px-6 py-2">
                <Link
                    to="/tasks"
                    className={`text-gray-600 hover:font-bold hover:text-gray-900 transition-all ${location.pathname === '/tasks' ? 'font-bold text-gray-900' : ''}`}
                >
                    Задачи
                </Link>

                <Link
                    to="/calendar"
                    className={`text-gray-600 hover:font-bold hover:text-gray-900 transition-all ${location.pathname === '/calendar' ? 'font-bold text-gray-900' : ''}`}
                >
                    Календарь
                </Link>

            </nav>
            <div className="flex shrink-0 items-center justify-end gap-6">
                <nav className="flex items-center gap-6 rounded-2xl bg-blue-50 px-6 py-2">
                    {hasTeamAccess && (
                        <Link
                            to="/users"
                            className={`text-gray-600 hover:font-bold hover:text-gray-900 transition-all ${location.pathname === '/users' ? 'font-bold text-gray-900' : ''}`}
                        >
                            Команда
                        </Link>
                    )}
                    {hasTeamAccess && (
                        <Link
                            to="/analytics"
                            className={`text-gray-600 hover:font-bold hover:text-gray-900 transition-all ${location.pathname === '/analytics' ? 'font-bold text-gray-900' : ''}`}
                        >
                            Аналитика
                        </Link>
                    )}
                    <Link
                        to="/profile"
                        className="flex items-center gap-3 text-gray-600 hover:font-bold hover:text-gray-900 transition-all"
                    >
                        <span className="max-w-[150px] truncate">{userName}</span>
                        <img
                            src={avatarUrl}
                            alt={userName}
                            className="h-8 w-8 rounded-full"
                        />
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="ml-2 rounded-lg bg-red-500 px-4 py-1.5 text-sm text-white transition-colors hover:bg-red-600 font-medium"
                    >
                        Выйти
                    </button>
                </nav>
            </div>
        </header>
    );
};

export default HeaderAuthorized;

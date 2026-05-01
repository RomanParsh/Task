import React, { useEffect, useState } from 'react';
import HeaderAuthorized from '../components/layout/Headers/HeaderAuthorized';

interface UserData {
    userId: number;
    email: string;
    username: string;
    roles: string[];
}

const Profile: React.FC = () => {
    const [user, setUser] = useState<UserData | null>(null);

    useEffect(() => {
        const userRaw = localStorage.getItem('user');
        if (userRaw) {
            try {
                setUser(JSON.parse(userRaw));
            } catch (e) {
                console.error('Failed to parse user data');
            }
        }
    }, []);

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p className="text-gray-500">Загрузка профиля...</p>
            </div>
        );
    }

    const getPrimaryRole = (roles: string[]) => {
        if (roles.includes('ADMIN')) return 'АДМИНИСТРАТОР';
        if (roles.includes('MODERATOR')) return 'МОДЕРАТОР';
        return 'ПОЛЬЗОВАТЕЛЬ';
    };

    const roleLabel = getPrimaryRole(user.roles || []);
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username || user.email)}&background=d1d5db&color=fff&size=128`;

    return (
        <div className="min-h-screen bg-gray-50">
            <HeaderAuthorized />
            <main className="container mx-auto px-6 py-12 max-w-4xl">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="bg-linear-to-r from-blue-500 to-blue-700 h-32"></div>
                    
                    <div className="px-8 pb-8">
                        <div className="flex justify-between items-end -mt-16 mb-6">
                            <div className="relative">
                                <img 
                                    src={avatarUrl} 
                                    alt={user.username} 
                                    className="w-32 h-32 rounded-full border-4 border-white shadow-md bg-white object-cover"
                                />
                                <span className="absolute bottom-2 right-2 w-4 h-4 bg-green-500 border-2 border-white rounded-full" title="Online"></span>
                            </div>
                            
                            <span className={`px-4 py-1.5 rounded-lg text-sm font-bold shadow-sm whitespace-nowrap mb-4
                                ${roleLabel === 'АДМИНИСТРАТОР' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                                  roleLabel === 'МОДЕРАТОР' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                                  'bg-gray-100 text-gray-800 border border-gray-200'}`}>
                                {roleLabel}
                            </span>
                        </div>

                        <div className="space-y-6 max-w-2xl">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">{user.username}</h1>
                                <p className="text-gray-500 mt-1 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                                    </svg>
                                    {user.email}
                                </p>
                            </div>

                            <hr className="border-gray-100" />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                    <span className="block text-sm font-semibold text-gray-500 mb-1 uppercase tracking-wider">ID пользователя</span>
                                    <span className="text-lg text-gray-800 font-medium">#{user.userId}</span>
                                </div>
                                <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                    <span className="block text-sm font-semibold text-gray-500 mb-1 uppercase tracking-wider">Роли в системе</span>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {user.roles && user.roles.map(r => (
                                            <span key={r} className="px-2.5 py-1 bg-gray-200 text-gray-700 text-xs font-semibold rounded-md">
                                                {r}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Profile;

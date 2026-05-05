import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import HeaderAuthorized from '../components/layout/Headers/HeaderAuthorized';
import authFetch from '../utils/authFetch';

interface Task {
    taskId: number;
    title: string;
    deadline: string;
    status: string;
}

const Calendar: React.FC = () => {
    const navigate = useNavigate();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await authFetch('http://localhost:8080/tasks');
            if (res.ok) {
                const data = await res.json();
                setTasks(data);
            }
        } catch (error) {
            console.error('Failed to fetch tasks', error);
        }
    };

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const startDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    // Adjust start day to make Monday first day
    const firstDayIndex = startDay === 0 ? 6 : startDay - 1;

    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const emptyDays = Array.from({ length: firstDayIndex }, (_, i) => i);

    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));

    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

    return (
        <div className="min-h-screen bg-gray-50">
            <HeaderAuthorized />
            <main className="container mx-auto px-6 py-8">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <button onClick={prevMonth} className="px-4 py-2 font-medium text-gray-600 hover:bg-white hover:text-blue-600 rounded-lg transition-colors border border-transparent hover:border-gray-200">
                            &larr; Назад
                        </button>
                        <h2 className="text-xl font-bold text-gray-800 capitalize">
                            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                        </h2>
                        <button onClick={nextMonth} className="px-4 py-2 font-medium text-gray-600 hover:bg-white hover:text-blue-600 rounded-lg transition-colors border border-transparent hover:border-gray-200">
                            Вперед &rarr;
                        </button>
                    </div>

                    <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50/50">
                        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => (
                            <div key={d} className="px-4 py-3 text-center text-sm font-semibold text-gray-500 uppercase tracking-wider">
                                {d}
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 grid-rows-5 bg-gray-200 gap-[1px]">
                        {emptyDays.map(d => (
                            <div key={`empty-${d}`} className="bg-gray-50 min-h-[140px]"></div>
                        ))}

                        {days.map(day => {
                            const dateString = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().slice(0, 10);
                            const dayTasks = tasks.filter(t => t.deadline && t.deadline.slice(0, 10) === dateString);

                            const isToday = new Date().toISOString().slice(0, 10) === dateString;

                            const handleDayClick = () => {
                                navigate(`/tasks?date=${dateString}`);
                            };

                            return (
                                <div
                                    key={day}
                                    onClick={handleDayClick}
                                    className={`bg-white min-h-[140px] p-2 hover:bg-gray-50 cursor-pointer ${isToday ? 'ring-2 ring-blue-500 ring-inset' : ''}`}
                                >
                                    <div className={`text-sm font-semibold mb-2 w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-blue-600 text-white' : 'text-gray-700'}`}>
                                        {day}
                                    </div>
                                    <div className="space-y-1.5 flex flex-col pt-1">
                                        {dayTasks.slice(0, 5).map(task => (
                                            <div
                                                key={task.taskId}
                                                className={`text-[10px] sm:text-xs leading-tight font-medium px-2 py-1.5 rounded-md truncate cursor-pointer shadow-sm
                                                    ${task.status === 'COMPLETED' ? 'bg-green-100 text-green-800 border !border-green-200' :
                                                        task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800 border !border-blue-200' :
                                                            task.status === 'OVERDUE' ? 'bg-red-100 text-red-800 border !border-red-200' :
                                                                'bg-gray-100 text-gray-800 border !border-gray-200'}`}
                                                title={task.title}
                                            >
                                                {task.title}
                                            </div>
                                        ))}
                                        {dayTasks.length > 5 && (
                                            <div className="text-[10px] sm:text-xs font-semibold text-gray-500 text-center py-1 bg-gray-50 rounded-md">
                                                и еще {dayTasks.length - 5}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Calendar;

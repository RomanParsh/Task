import {Task} from ""


function TaskCard(task: Task) => {

}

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
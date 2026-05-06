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
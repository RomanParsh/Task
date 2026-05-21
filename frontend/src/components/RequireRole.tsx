import React from 'react';
import { Navigate } from 'react-router-dom';
import { ROLES } from '../utils/rolesConfig';

type Role = typeof ROLES[keyof typeof ROLES];

interface Props {
    allowedRoles: Role[];
    children: React.ReactNode;
}

const RequireRole: React.FC<Props> = ({ allowedRoles, children }) => {
    let role = 'USER';
    try {
        const userRaw = localStorage.getItem('user');
        if (userRaw) {
            const user = JSON.parse(userRaw);
            role = user.role || 'USER';
        }
    } catch { }

    if (!allowedRoles.includes(role)) {
        return <Navigate to="/" replace />;
    }
    return <>{children}</>;
}

export default RequireRole;

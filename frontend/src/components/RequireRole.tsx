import { Navigate } from 'react-router-dom';
import { ROLES } from '../utils/rolesConfig';

// Создаем тип на основе значений из файла конфигурации
type Role = typeof ROLES[keyof typeof ROLES];

interface Props {
    role: Role;
    allowedRoles: Role[];
    children: React.ReactNode;
}

const RequireRole: React.FC<Props> = ({ role, allowedRoles, children }) => {
    if (!allowedRoles.includes(role)) {
        return <Navigate to="/403" replace />;
    }
    return <>{children}</>;
}

export default RequireRole;

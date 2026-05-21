import React from 'react';
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';
import Home from './pages/Home';
import Tasks from './pages/Tasks';
import Calendar from './pages/Calendar';
import Users from './pages/Users';
import Profile from './pages/Profile';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import Analytics from './pages/Analytics';
import RequireAuth from './components/RequireAuth';
import RequireRole from './components/RequireRole';

const App: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/signin" element={<SignIn />} />
                <Route
                    path="/tasks"
                    element={
                        <RequireAuth>
                            <Tasks />
                        </RequireAuth>
                    }
                />
                <Route
                    path="/calendar"
                    element={
                        <RequireAuth>
                            <Calendar />
                        </RequireAuth>
                    }
                />
                <Route
                    path="/users"
                    element={
                        <RequireAuth>
                            <Users />
                        </RequireAuth>
                    }
                />
                <Route
                    path="/profile"
                    element={
                        <RequireAuth>
                            <Profile />
                        </RequireAuth>
                    }
                />
                <Route
                    path="/analytics"
                    element={
                        <RequireAuth>
                            <RequireRole allowedRoles={['ADMIN', 'MODERATOR']}>
                                <Analytics />
                            </RequireRole>
                        </RequireAuth>
                    }
                />
                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;

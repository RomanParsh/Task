import React from 'react';
import { Link } from 'react-router-dom';

const Header: React.FC = () => {
    return (
        <header className="flex bg-white">
            <div className="container flex min-w-screen items-start justify-between px-4 py-4">
                <h1 className="font-rubik text-primary text-4xl font-semibold">
                    TASK_MANAGER
                </h1>

                <nav className="align-left flex items-center gap-6 text-lg">
                    <Link
                        to="/"
                        className="text-primary font-semibold hover:text-gray-900"
                    >
                        Home
                    </Link>
                    <Link
                        to="/signin"
                        className="text-primary font-semibold hover:text-gray-900"
                    >
                        Sign in
                    </Link>
                    <Link
                        to="/signup"
                        className="bg-secondary rounded-[15px] px-6 py-2 font-semibold text-white transition-colors hover:bg-blue-400"
                    >
                        Sign up
                    </Link>
                </nav>
            </div>
        </header>
    );
};

export default Header;

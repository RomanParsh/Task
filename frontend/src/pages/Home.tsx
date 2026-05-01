import React from 'react';
import Header from '../components/layout/Headers/Header';
import { Link } from 'react-router-dom';
import collaborationImg from '../../resources/undraw_collaboration_hkrb.svg';

const Home: React.FC = () => {
    return (
        <div className="min-h-screen">
            <Header />

            {/* Main Content */}
            <main className="container mx-auto px-6 py-20">
                <div className="flex flex-col items-start justify-between gap-10 lg:flex-row">
                    {/* Текст и кнопки слева */}
                    <div className="flex w-full flex-col lg:w-[55%]">
                        <div className="max-w-2xl self-end">
                            <h1 className="font-rubik text-primary mr-8 mb-6 text-right text-5xl font-extrabold">
                                Get Work Done — Together Without the Chaos
                            </h1>
                            <h2 className="text-primary mr-4 mb-24 ml-15 flex-wrap text-right text-xl leading-relaxed font-semibold">
                                Plan, track, and complete team tasks in one
                                clear, collaborative space. No clutter. No
                                confusion. Just progress.
                            </h2>
                        </div>

                        <div className="max-w-2xl self-end">
                            <h3 className="font-rubik text-primary mr-8 mb-6 ml-10 text-left text-lg font-bold">
                                Everything Your Team Needs, in One Place
                            </h3>
                            <h2 className="text-primary mr-15 mb-15 ml-8 text-right text-lg leading-relaxed font-semibold">
                                Stop switching between tools and chasing
                                updates. With our task manager, your team can
                                plan projects, assign responsibilities, and
                                track progress without missing a beat. Clear
                                visibility means fewer meetings, faster
                                decisions, and more time spent actually getting
                                work done.
                            </h2>
                        </div>

                        {/* Кнопки перенесены под текст */}
                        <div className="mt-10 ml-10 flex items-center">
                            <Link
                                to="/signup"
                                className="bg-secondary rounded-[15px] px-6 py-3 text-white shadow-sm transition-colors hover:bg-blue-400"
                            >
                                {' '}
                                Sign up
                            </Link>
                            <Link
                                to="/signin"
                                className="text-secondary ml-6 font-semibold underline hover:text-blue-800"
                            >
                                Sign in
                            </Link>
                        </div>
                    </div>

                    {/* Картинка справа */}
                    <div className="mt-0 flex w-full items-start justify-center lg:-mt-10 lg:w-[45%]">
                        <img
                            src={collaborationImg}
                            alt="Collaboration"
                            className="h-auto w-full origin-top scale-110 object-contain lg:scale-125"
                        />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Home;

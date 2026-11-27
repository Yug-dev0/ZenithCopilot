import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/dashboard';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ChatBox from './components/ChatBox';

const ProtectedRoute = ({ children }) => {
    const { token, loading } = useAuth();
    if (loading) return <div className="loading-screen">Loading...</div>;
    if (!token) return <Navigate to="/login" />;
    return children;
};

const HomeRoute = () => {
    const { token, loading } = useAuth();
    if (loading) return <div className="loading-screen">Loading...</div>;
    return token ? <Dashboard /> : <LandingPage />;
};

const AuthenticatedChatBox = () => {
    const { token } = useAuth();
    return token ? <ChatBox /> : null;
};

const App = () => {
    return (
        <AuthProvider>
            <ThemeProvider>
                <BrowserRouter>
                    <div className="app-root">
                        <Routes>
                            <Route path="/" element={<HomeRoute />} />
                            <Route path="/landing" element={<LandingPage />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/signup" element={<Signup />} />
                            <Route
                                path="/dashboard"
                                element={
                                    <ProtectedRoute>
                                        <Dashboard />
                                    </ProtectedRoute>
                                }
                            />
                            <Route path="*" element={<Navigate to="/" />} />
                        </Routes>
                    </div>
                </BrowserRouter>
                <AuthenticatedChatBox />
            </ThemeProvider>
        </AuthProvider>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);

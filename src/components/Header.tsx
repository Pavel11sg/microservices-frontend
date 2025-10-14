import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

const Header: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await authService.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            logout();
            navigate('/login');
        }
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
            <div className="container">
                <div className="navbar-nav ms-auto">
                    {user ? (
                        <>
                            <Link className="nav-link text-light" to="/orders">
                                My Orders
                            </Link>
                            <Link className="nav-link text-light" to="/payments">
                                My Payments
                            </Link>
                            <span className="navbar-text me-3">
                                Welcome, {user.username}
                            </span>
                            <button
                                className="btn btn-outline-light btn-sm"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <div className="d-flex">
                            <Link className="nav-link text-light" to="/login">
                                Login
                            </Link>
                            <Link className="nav-link text-light" to="/register">
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Header;
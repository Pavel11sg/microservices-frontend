import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

const SessionTimeoutHandler: React.FC = () => {
    const { user, logout } = useAuth();
    const [showWarning, setShowWarning] = useState(false);
    const [countdown, setCountdown] = useState(120);

    useEffect(() => {
        if (!user) {
            setShowWarning(false);
            return;
        }

        let warningTimer: number;
        let logoutTimer: number;
        let countdownInterval: number;

        const resetTimers = () => {
            window.clearTimeout(warningTimer);
            window.clearTimeout(logoutTimer);
            window.clearInterval(countdownInterval);
            setShowWarning(false);
            setCountdown(120);

            const token = localStorage.getItem('accessToken');
            if (!token) return;

            try {
                const expiresAt = authService.getTokenExpirationTime(token);
                const timeUntilExpiry = expiresAt - Date.now();

                if (timeUntilExpiry <= 0) {
                    logout();
                    return;
                }

                const warningTime = Math.max(timeUntilExpiry - 120000, 0);

                warningTimer = window.setTimeout(() => {
                    setShowWarning(true);

                    countdownInterval = window.setInterval(() => {
                        setCountdown(prev => {
                            if (prev <= 1) {
                                window.clearInterval(countdownInterval);
                                handleAutoLogout();
                                return 0;
                            }
                            return prev - 1;
                        });
                    }, 1000);
                }, warningTime);

                logoutTimer = window.setTimeout(() => {
                    handleAutoLogout();
                }, timeUntilExpiry);

            } catch (error) {
                console.error('Error setting session timers:', error);
            }
        };

        const handleAutoLogout = () => {
            logout();
            setShowWarning(false);
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        };

        resetTimers();

        const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click', 'mousemove'];
        const resetOnActivity = () => {
            if (showWarning) {
                handleExtendSession();
            } else {
                resetTimers();
            }
        };

        events.forEach(event => {
            document.addEventListener(event, resetOnActivity);
        });

        return () => {
            window.clearTimeout(warningTimer);
            window.clearTimeout(logoutTimer);
            window.clearInterval(countdownInterval);
            events.forEach(event => {
                document.removeEventListener(event, resetOnActivity);
            });
        };
    }, [user, logout, showWarning]);

    const handleExtendSession = async () => {
        try {
            await authService.refreshToken();
            setShowWarning(false);
            setCountdown(120);
        } catch (error) {
            console.error('Failed to extend session:', error);
            logout();
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
    };

    const handleLogoutNow = () => {
        logout();
        setShowWarning(false);
        if (window.location.pathname !== '/login') {
            window.location.href = '/login';
        }
    };

    if (!showWarning) return null;

    const minutes = Math.floor(countdown / 60);
    const seconds = countdown % 60;

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title text-warning">Session About to Expire</h5>
                    </div>
                    <div className="modal-body">
                        <p>Your session will expire in <strong>{minutes}:{seconds.toString().padStart(2, '0')}</strong>.</p>
                        <p className="mb-0">Would you like to stay logged in?</p>
                    </div>
                    <div className="modal-footer">
                        <button
                            className="btn btn-primary"
                            onClick={handleExtendSession}
                        >
                            Stay Logged In
                        </button>
                        <button
                            className="btn btn-secondary"
                            onClick={handleLogoutNow}
                        >
                            Logout Now
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SessionTimeoutHandler;
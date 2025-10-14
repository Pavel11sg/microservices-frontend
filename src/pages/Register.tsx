import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import type { RegisterRequest } from '../services/authService';

const Register: React.FC = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        surname: '',
        birthDate: ''
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [id]: value
        }));
        // Clear errors when user starts typing
        if (error) setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Client-side validation
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password should be at least 6 characters long');
            return;
        }

        // Validate birth date (not in future)
        if (formData.birthDate) {
            const birthDate = new Date(formData.birthDate);
            const today = new Date();
            if (birthDate > today) {
                setError('Birth date cannot be in the future');
                return;
            }
        }

        setIsLoading(true);

        try {
            const registerData: RegisterRequest = {
                userCredentialsRequestDto: {
                    username: formData.username,
                    email: formData.email,
                    password: formData.password
                },
                userRequestDto: {
                    name: formData.name,
                    surname: formData.surname,
                    birthDate: formData.birthDate
                }
            };

            const response = await authService.register(registerData);

            if (response.success) {
                setSuccess('Registration successful! Logging you in...');

                // Auto-login after successful registration
                try {
                    const loginResponse = await authService.login({
                        username: formData.username,
                        password: formData.password
                    });

                    const userData = {
                        id: loginResponse.userId,
                        email: loginResponse.email,
                        username: loginResponse.username,
                        roles: loginResponse.roles
                    };

                    login(userData, loginResponse.accessToken);
                    navigate('/orders');
                } catch (loginError: any) {
                    // Registration successful but auto-login failed
                    setSuccess('Registration successful! Please login with your credentials.');
                    setTimeout(() => {
                        navigate('/login');
                    }, 2000);
                }
            } else {
                setError(response.message || 'Registration failed');
            }
        } catch (err: any) {
            // Error message is already formatted by the interceptor
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
                <div className="card shadow">
                    <div className="card-body">
                        <h2 className="card-title text-center mb-4">Register</h2>

                        {error && (
                            <div className="alert alert-danger" role="alert">
                                <strong>Error:</strong> {error}
                            </div>
                        )}

                        {success && (
                            <div className="alert alert-success" role="alert">
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="row">
                                <div className="col-md-6">
                                    <div className="mb-3">
                                        <label htmlFor="name" className="form-label">First Name *</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="mb-3">
                                        <label htmlFor="surname" className="form-label">Last Name *</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="surname"
                                            value={formData.surname}
                                            onChange={handleChange}
                                            required
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="birthDate" className="form-label">Birth Date *</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    id="birthDate"
                                    value={formData.birthDate}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                    max={new Date().toISOString().split('T')[0]} // Prevent future dates
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="username" className="form-label">Username *</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                    minLength={3}
                                />
                                <div className="form-text">Username must be at least 3 characters long.</div>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="email" className="form-label">Email *</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    id="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="password" className="form-label">Password *</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    id="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                    minLength={6}
                                />
                                <div className="form-text">Password must be at least 6 characters long.</div>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="confirmPassword" className="form-label">Confirm Password *</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    id="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                        Registering...
                                    </>
                                ) : (
                                    'Register'
                                )}
                            </button>
                        </form>

                        <div className="text-center mt-3">
                            <p className="mb-0">
                                Already have an account? <Link to="/login">Login here</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
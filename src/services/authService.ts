import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});


let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});


api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return api(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const newTokens = await authService.refreshToken();
                isRefreshing = false;

                api.defaults.headers.common.Authorization = `Bearer ${newTokens.accessToken}`;


                processQueue(null, newTokens.accessToken);

                originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                isRefreshing = false;

                authService.clearAuthData();
                processQueue(refreshError, null);

                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }

                return Promise.reject(refreshError);
            }
        }

        if (error.code === 'ECONNABORTED') {
            throw new Error('Request timeout - backend might be down');
        }

        if (!error.response) {
            throw new Error('Cannot connect to server. Please check if backend is running.');
        }

        const backendError = extractErrorMessage(error.response.data);
        throw new Error(backendError);
    }
);

function extractErrorMessage(errorData: any): string {
    console.log('Backend error response:', errorData);

    if (errorData.message && typeof errorData.message === 'string') {

        if (errorData.message.includes('Registration failed:') && errorData.message.includes('User Service error:')) {
            try {

                const nestedErrorMatch = errorData.message.match(/\{.*\}/);
                if (nestedErrorMatch) {
                    const nestedError = JSON.parse(nestedErrorMatch[0]);
                    return nestedError.message || errorData.message;
                }
            } catch (e) {
                console.error('Error parsing nested error:', e);
            }
        }
        return errorData.message;
    }


    if (errorData.success === false && errorData.message) {
        return errorData.message;
    }

    if (errorData.errors && Array.isArray(errorData.errors)) {
        return errorData.errors.map((err: any) => err.defaultMessage || err.message).join(', ');
    }

    if (errorData.error) {
        return `${errorData.error}: ${errorData.message || 'Please check your input'}`;
    }

    return 'An unexpected error occurred. Please try again.';
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    userCredentialsRequestDto: {
        username: string;
        email: string;
        password: string;
    };
    userRequestDto: {
        name: string;
        surname: string;
        birthDate: string;
    };
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    type: string;
    userId: string;
    username: string;
    email: string;
    accessTokenExpiresIn: number;
    roles: string[];
}

export interface RegisterResponse {
    userId: string;
    username: string;
    email: string;
    createdAt: string;
    roles: string[];
    success: boolean;
    message: string;
}

export const authService = {
    async login(credentials: LoginRequest): Promise<LoginResponse> {
        try {
            const response = await api.post<LoginResponse>('/auth/login', credentials);

            if (response.data.accessToken) {
                localStorage.setItem('accessToken', response.data.accessToken);
                localStorage.setItem('refreshToken', response.data.refreshToken);
                const userData = {
                    id: response.data.userId,
                    email: response.data.email,
                    username: response.data.username,
                    roles: response.data.roles
                };
                localStorage.setItem('user', JSON.stringify(userData));
            }

            return response.data;
        } catch (error: any) {
            console.error('Login error:', error);
            throw error;
        }
    },

    async register(userData: RegisterRequest): Promise<RegisterResponse> {
        try {
            const response = await api.post<RegisterResponse>('/auth/register', userData);
            return response.data;
        } catch (error: any) {
            console.error('Registration error:', error);
            throw error;
        }
    },

    async refreshToken(): Promise<LoginResponse> {
        try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (!refreshToken) {
                throw new Error('No refresh token available');
            }

            const response = await api.post<LoginResponse>('/auth/refresh', {
                refreshToken
            });

            if (response.data.accessToken) {
                localStorage.setItem('accessToken', response.data.accessToken);
                localStorage.setItem('refreshToken', response.data.refreshToken);

                const userData = {
                    id: response.data.userId,
                    email: response.data.email,
                    username: response.data.username,
                    roles: response.data.roles
                };
                localStorage.setItem('user', JSON.stringify(userData));
            }

            return response.data;
        } catch (error: any) {
            console.error('Token refresh error:', error);
            this.clearAuthData();
            throw error;
        }
    },

    async logout(): Promise<void> {
        try {
            const token = localStorage.getItem('accessToken');
            if (token) {
                await api.post('/auth/logout', {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.clearAuthData();
        }
    },

    isTokenExpired(token: string): boolean {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const expiresAt = payload.exp * 1000;
            return Date.now() >= expiresAt;
        } catch (error) {
            console.error('Error checking token expiration:', error);
            return true;
        }
    },

    getTokenExpirationTime(token: string): number {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.exp * 1000;
        } catch (error) {
            console.error('Error getting token expiration:', error);
            return 0;
        }
    },

    clearAuthData(): void {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
    },

    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }
};

export default api;
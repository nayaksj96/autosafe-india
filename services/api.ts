import { User, Driver, UserRole } from '../types';

const API_BASE_URL = 'http://localhost:5001/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('autosafet-token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const handleResponse = async (response: Response) => {
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || 'An error occurred');
    }
    return data;
};

export const apiService = {
    login: async (email: string, role: UserRole, password_from_form: string): Promise<{ token: string, user: User | Driver }> => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: password_from_form, role }),
        });
        return handleResponse(response);
    },

    getMe: async (): Promise<User | Driver> => {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: getAuthHeaders(),
        });
        return handleResponse(response);
    },
    
    registerPublic: async (data: Omit<User, 'id' | 'role'> & {password: string}): Promise<{message: string}> => {
        const response = await fetch(`${API_BASE_URL}/auth/register-public`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return handleResponse(response);
    },

    registerDriver: async (formData: FormData): Promise<{message: string}> => {
        const response = await fetch(`${API_BASE_URL}/auth/register-driver`, {
            method: 'POST',
            body: formData,
            // Do not set Content-Type header for FormData, browser does it automatically with boundary
        });
        return handleResponse(response);
    },
  
    getDrivers: async (): Promise<Driver[]> => {
        const response = await fetch(`${API_BASE_URL}/drivers`, { headers: getAuthHeaders() });
        return handleResponse(response);
    },

    getPublicUsers: async (): Promise<User[]> => {
        const response = await fetch(`${API_BASE_URL}/users/public`, { headers: getAuthHeaders() });
        return handleResponse(response);
    },

    getDriverById: async (id: string): Promise<Driver | null> => {
        const response = await fetch(`${API_BASE_URL}/drivers/${id}`);
        return handleResponse(response);
    },

    updateDriver: async (id: string, data: Partial<Driver>): Promise<Driver | null> => {
        const response = await fetch(`${API_BASE_URL}/drivers/${id}`, {
            method: 'PUT',
            headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return handleResponse(response);
    },

    deleteDriver: async (id: string): Promise<{message: string}> => {
        const response = await fetch(`${API_BASE_URL}/drivers/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
        return handleResponse(response);
    }
};

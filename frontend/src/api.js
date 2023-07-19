const API_URL = import.meta.env.VITE_API_URL;

export const api = async (path, options = {}) => {
    const method = options.method || 'GET';
    const body = options.body;

    const token = localStorage.getItem('token');

    const headers = {
        'Content-Type': 'application/json'
    };

    if (body instanceof FormData) delete headers['Content-Type'];
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(API_URL + path, {
        method: method,
        headers: headers,
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined
    });

    if (response.ok && options.responseType === 'blob') return response.blob();
    const data = await response.json().catch(() => null);

    if (response.status === 401 && token && localStorage.getItem('token') === token && !path.startsWith('/auth/')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.replace('/login');
    }
    if (!response.ok) {
        throw new Error(data?.message || 'Something went wrong');
    }

    return data;
};
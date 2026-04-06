import axios from 'axios';

const API = axios.create({
    baseURL: '/api',
    withCredentials: true
});

let csrfToken = null;
const fetchCsrfToken = async () => {
    try {
        const { data } = await axios.get('/api/csrf-token', { baseURL: '/api', withCredentials: true });
        csrfToken = data.csrfToken;
    } catch (err) {
        console.error("Failed to fetch CSRF token");
    }
};
fetchCsrfToken();

API.interceptors.request.use((config) => {
    if (csrfToken && ['post', 'put', 'patch', 'delete'].includes(config.method)) {
        config.headers['x-csrf-token'] = csrfToken;
    }
    return config;
});

API.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                // ขอ Access Token ใหม่จาก Backend
                await axios.post('/api/auth/refresh', {}, { withCredentials: true });
                return API(originalRequest);
            } catch (err) {
                // ถ้า Refresh Token หมดอายุ ให้เด้งออกไปล็อกอินใหม่
                localStorage.removeItem('user');
                window.location.href = '/';
                return Promise.reject(err);
            }
        }
        return Promise.reject(error);
    }
);

export default API;
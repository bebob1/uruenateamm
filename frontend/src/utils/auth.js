import { jwtDecode } from 'jwt-decode';

export const isAuthenticated = () => {
    return !!localStorage.getItem('token');
};

export function getUserIdFromToken() {
    const token = localStorage.getItem("token");

    if (!token) return null;

    try {
        const decoded = jwtDecode(token);
        return decoded.userId || decoded.id || null; // depende del backend
    } catch (err) {
        console.error("Token inválido:", err);
        return null;
    }
}

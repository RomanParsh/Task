// utils/authFetch.ts
export default async function authFetch(
    input: RequestInfo,
    init: RequestInit = {},
) {
    const token = localStorage.getItem('token') || localStorage.getItem('jwt');
    const headers = new Headers(init.headers || {});
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }
    if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }
    return fetch(input, { ...init, headers });
}

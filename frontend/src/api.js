let csrfPromise;

async function getCsrf() {
    if (!csrfPromise) {
        csrfPromise = fetch('/api/auth/csrf', { credentials: 'same-origin' })
            .then((response) => {
                if (!response.ok) throw new Error('認証情報を取得できませんでした');
                return response.json();
            })
            .catch((error) => {
                csrfPromise = undefined;
                throw error;
            });
    }
    return csrfPromise;
}

export async function apiRequest(path, options = {}) {
    const method = options.method || 'GET';
    const headers = new Headers(options.headers || {});
    if (!headers.has('Content-Type') && options.body) {
        headers.set('Content-Type', 'application/json');
    }

    if (method !== 'GET' && method !== 'HEAD') {
        const csrf = await getCsrf();
        headers.set(csrf.headerName, csrf.token);
    }

    const response = await fetch(path, {
        ...options,
        headers,
        credentials: 'same-origin',
    });

    if (!response.ok) {
        let message = 'リクエストに失敗しました';
        try {
            const body = await response.json();
            message = body.message || body.detail || message;
        } catch {
            // Use the default message for non-JSON responses.
        }
        throw new Error(message);
    }
    if (path === '/api/auth/login' || path === '/api/auth/logout') {
        csrfPromise = undefined;
    }
    if (response.status === 204) return null;
    return response.json();
}

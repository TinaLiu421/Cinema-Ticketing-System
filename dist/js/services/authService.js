class AuthService {
    async login(userId, password, remember) {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, password, remember })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Login failed');
        }

        return data;
    }

    async register(userData) {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Registration failed');
        }

        return data;
    }

    async logout() {
        await fetch('/api/auth/logout', { method: 'POST' });
    }

    getRememberedUserId() {
        const cookies = document.cookie.split(';');
        for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'rememberedUserId') {
                return decodeURIComponent(value);
            }
        }
        return null;
    }

    // Cart methods
    async addToCart(eventId, seats, totalPrice) {
        const response = await fetch('/api/cart/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventId, seats, totalPrice })
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Failed to add to cart');
        }
        return data;
    }

    async getCart() {
        const response = await fetch('/api/cart');
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Failed to get cart');
        }
        return data;
    }

    async getCartCount() {
        const response = await fetch('/api/cart/count');
        const data = await response.json();
        return data.count || 0;
    }
}

export const authService = new AuthService();

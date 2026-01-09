import { router } from './router.js';
import { authService } from './services/authService.js';

class App {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.checkAuth();
        this.renderNav();
        router.init();
    }

    async checkAuth() {
        try {
            const response = await fetch('/api/auth/check');
            const data = await response.json();

            if (data.authenticated) {
                this.currentUser = {
                    userId: data.userId,
                    role: data.role,
                    nickname: data.nickname
                };
            }
        } catch (error) {
            console.error('Auth check error:', error);
        }
    }

    renderNav() {
        const navMenu = document.getElementById('navMenu');

        if (!this.currentUser) {
            navMenu.innerHTML = `
                <a href="#/login" class="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">Login</a>
                <a href="#/register" class="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700">Register</a>
            `;
        } else {
            const isAdmin = this.currentUser.role === 'admin';

            navMenu.innerHTML = `
                <a href="#/dashboard" class="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">Events</a>
                ${isAdmin ? '<a href="#/admin" class="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">Admin</a>' : ''}
                <a href="#/history" class="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">Bookings</a>
                <a href="#/cart" class="relative text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                    🛒 Cart
                    <span id="cartBadge" class="hidden absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">0</span>
                </a>
                <a href="#/profile" class="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">${this.currentUser.nickname}</a>
                <button id="logoutBtn" class="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700">Logout</button>
            `;

            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => this.logout());
            }

            // 更新购物车徽章
            this.updateCartBadge();
        }
    }

    async updateCartBadge() {
        try {
            const response = await fetch('/api/cart/count');
            const data = await response.json();
            
            const badge = document.getElementById('cartBadge');
            if (badge) {
                if (data.count > 0) {
                    badge.textContent = data.count;
                    badge.classList.remove('hidden');
                } else {
                    badge.classList.add('hidden');
                }
            }
        } catch (error) {
            console.error('Update cart badge error:', error);
        }
    }

    async logout() {
        await authService.logout();
        this.currentUser = null;
        this.renderNav();
        window.location.hash = '#/login';
    }

    getCurrentUser() {
        return this.currentUser;
    }

    setCurrentUser(user) {
        this.currentUser = user;
        this.renderNav();
    }
}

export const app = new App();

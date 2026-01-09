import { loginPage } from './pages/login.js';
import { registerPage } from './pages/register.js';
import { dashboardPage } from './pages/dashboard.js';
import { eventDetailPage } from './pages/event-detail.js';
import { bookingPage } from './pages/booking.js';
import { paymentPage } from './pages/payment.js';
import { historyPage } from './pages/history.js';
import { profilePage } from './pages/profile.js';
import { adminPage } from './pages/admin.js';
import { cartPage } from './pages/cart.js';
import { ticketPage } from './pages/ticket.js';

class Router {
    constructor() {
        this.routes = {
            '/': dashboardPage,
            '/login': loginPage,
            '/register': registerPage,
            '/dashboard': dashboardPage,
            '/event/:id': eventDetailPage,
            '/booking/:id': bookingPage,
            '/payment': paymentPage,
            '/history': historyPage,
            '/profile': profilePage,
            '/admin': adminPage,
            '/cart': cartPage,
            '/ticket/:code': ticketPage
        };

        this.currentRoute = null;
    }

    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        window.addEventListener('load', () => this.handleRoute());
    }

    handleRoute() {
        const hash = window.location.hash.slice(1) || '/';
        this.navigate(hash);
    }

    navigate(path) {
        // 分离路径和查询参数
        const [pathOnly] = path.split('?');
        this.currentRoute = path;

        for (const [route, handler] of Object.entries(this.routes)) {
            const paramNames = [];
            const regexPath = route.replace(/:([^/]+)/g, (match, paramName) => {
                paramNames.push(paramName);
                return '([^/]+)';
            });

            const regex = new RegExp(`^${regexPath}$`);
            const match = pathOnly.match(regex);

            if (match) {
                const params = {};
                paramNames.forEach((name, index) => {
                    params[name] = match[index + 1];
                });

                handler(params);
                return;
            }
        }

        dashboardPage();
    }

    go(path) {
        window.location.hash = `#${path}`;
    }
}

export const router = new Router();

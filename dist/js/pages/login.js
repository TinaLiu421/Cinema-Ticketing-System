import { authService } from '../services/authService.js';
import { app } from '../app.js';
import { router } from '../router.js';

export function loginPage() {
    const content = document.getElementById('content');
    const rememberedUserId = authService.getRememberedUserId();

    content.innerHTML = `
        <div class="fixed inset-0 flex items-center justify-center overflow-hidden">
            <!-- 优雅的钢琴全屏背景图片 -->
            <div class="absolute inset-0 z-0">
                <img src="https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=1920&q=80" 
                     alt="Piano" 
                     class="w-full h-full object-cover">
                <div class="absolute inset-0 bg-gradient-to-br from-black/60 via-purple-900/50 to-black/70"></div>
            </div>
            
            <!-- 装饰性音符 -->
            <div class="absolute inset-0 z-0 opacity-20">
                <div class="absolute top-20 left-10 text-white/30 text-6xl animate-float">♪</div>
                <div class="absolute top-40 right-20 text-white/30 text-5xl animate-float-delayed">♫</div>
                <div class="absolute bottom-32 left-1/4 text-white/30 text-7xl animate-float">♬</div>
            </div>
            
            <div class="max-w-md w-full space-y-8 p-10 bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl relative z-10 border border-white/20">
                <div class="text-center">
                    <div class="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full mb-6 shadow-2xl">
                        <svg class="w-14 h-14 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                        </svg>
                    </div>
                    <h2 class="text-4xl font-bold text-white mb-2 drop-shadow-lg">
                        Symphony Tickets
                    </h2>
                    <p class="text-white/80 text-lg">Classical Music Ticketing</p>
                </div>

                <form id="loginForm" class="mt-8 space-y-6">
                    <div class="space-y-5">
                        <div>
                            <label for="userId" class="block text-sm font-semibold text-white mb-2">User ID</label>
                            <div class="relative">
                                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <svg class="h-5 w-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                                    </svg>
                                </div>
                                <input id="userId" type="text" required
                                       value="${rememberedUserId || ''}"
                                       class="pl-12 appearance-none block w-full px-4 py-4 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent backdrop-blur-sm transition"
                                       placeholder="Enter your user ID">
                            </div>
                        </div>

                        <div>
                            <label for="password" class="block text-sm font-semibold text-white mb-2">Password</label>
                            <div class="relative">
                                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <svg class="h-5 w-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                    </svg>
                                </div>
                                <input id="password" type="password" required
                                       class="pl-12 appearance-none block w-full px-4 py-4 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent backdrop-blur-sm transition"
                                       placeholder="Enter your password">
                            </div>
                        </div>
                    </div>

                    <div class="flex items-center">
                        <input type="checkbox" id="remember" class="h-4 w-4 text-amber-500 focus:ring-amber-400 border-white/30 rounded bg-white/20">
                        <label for="remember" class="ml-2 block text-sm text-white/90">Remember my User ID</label>
                    </div>

                    <div id="errorMessage" class="text-red-300 text-sm text-center hidden bg-red-900/30 p-3 rounded-lg border border-red-500/50 backdrop-blur-sm"></div>

                    <div>
                        <button type="submit"
                                class="group relative w-full flex justify-center items-center py-4 px-6 text-lg font-bold rounded-xl text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 focus:outline-none focus:ring-4 focus:ring-amber-400/50 shadow-2xl transform hover:scale-105 transition-all duration-200">
                            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/>
                            </svg>
                            Login
                        </button>
                    </div>

                    <div class="text-center pt-4 border-t border-white/20">
                        <span class="text-white/80">Don't have an account?</span>
                        <a href="#/register" class="font-semibold text-amber-400 hover:text-amber-300 transition ml-1">
                            Sign up
                        </a>
                    </div>
                </form>
            </div>
            
            <style>
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }
                @keyframes float-delayed {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-15px); }
                }
                .animate-float {
                    animation: float 6s ease-in-out infinite;
                }
                .animate-float-delayed {
                    animation: float-delayed 8s ease-in-out infinite;
                }
            </style>
        </div>
    `;

    const form = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userId = document.getElementById('userId').value;
        const password = document.getElementById('password').value;
        const remember = document.getElementById('remember').checked;

        try {
            errorMessage.classList.add('hidden');
            const data = await authService.login(userId, password, remember);
            app.setCurrentUser({
                userId: data.user.id,
                role: data.user.role,
                nickname: data.user.nickname
            });
            router.go('/dashboard');
        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.classList.remove('hidden');
        }
    });
}

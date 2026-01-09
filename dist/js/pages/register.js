import { authService } from '../services/authService.js';
import { router } from '../router.js';

export function registerPage() {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="fixed inset-0 flex items-center justify-center overflow-hidden">
            <!-- 全屏音乐厅背景 -->
            <div class="absolute inset-0 z-0">
                <img src="https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=1920&q=80" 
                     alt="Concert Hall" 
                     class="w-full h-full object-cover">
                <div class="absolute inset-0 bg-gradient-to-br from-black/70 via-amber-900/60 to-black/80"></div>
            </div>
            
            <!-- 装饰音符 -->
            <div class="absolute inset-0 z-0 opacity-20">
                <div class="absolute top-10 right-10 text-white/40 text-7xl animate-float">♪</div>
                <div class="absolute bottom-20 left-10 text-white/40 text-6xl animate-float-delayed">♫</div>
            </div>
            
            <div class="max-w-3xl w-full mx-4 p-10 bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl relative z-10 border border-white/20 max-h-[90vh] overflow-y-auto">
                <div class="text-center mb-8">
                    <div class="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full mb-4 shadow-2xl">
                        <svg class="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                        </svg>
                    </div>
                    <h2 class="text-4xl font-bold text-white mb-2 drop-shadow-lg">Create Account</h2>
                    <p class="text-white/80 text-lg">Join Our Classical Music Community</p>
                </div>
                <form id="registerForm" class="space-y-5">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label class="block text-sm font-semibold text-white mb-2">User ID *</label>
                            <input type="text" id="userId" required
                                   class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent backdrop-blur-sm transition"
                                   placeholder="Enter user ID">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-white mb-2">Nickname *</label>
                            <input type="text" id="nickname" required
                                   class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent backdrop-blur-sm transition"
                                   placeholder="Enter nickname">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-white mb-2">Email *</label>
                            <input type="email" id="email" required
                                   class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent backdrop-blur-sm transition"
                                   placeholder="Enter email address">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-white mb-2">Password *</label>
                            <input type="password" id="password" required minlength="8"
                                   class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent backdrop-blur-sm transition"
                                   placeholder="At least 8 characters">
                            <p class="text-xs text-white/70 mt-1">Minimum 8 characters</p>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-white mb-2">Gender</label>
                            <select id="gender"
                                    class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent backdrop-blur-sm transition">
                                <option value="" class="bg-gray-800">Select gender</option>
                                <option value="Male" class="bg-gray-800">Male</option>
                                <option value="Female" class="bg-gray-800">Female</option>
                                <option value="Other" class="bg-gray-800">Other</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-white mb-2">Birthdate</label>
                            <input type="date" id="birthdate"
                                   class="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent backdrop-blur-sm transition">
                        </div>
                    </div>
                    <div id="errorMessage" class="bg-red-900/30 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg backdrop-blur-sm hidden" role="alert">
                        <strong class="font-bold">Error: </strong>
                        <span class="block sm:inline" id="errorText"></span>
                    </div>
                    <div id="successMessage" class="bg-green-900/30 border border-green-500/50 text-green-300 px-4 py-3 rounded-lg backdrop-blur-sm hidden" role="alert">
                        <strong class="font-bold">Success! </strong>
                        <span class="block sm:inline" id="successText"></span>
                    </div>
                    <button type="submit" class="w-full py-4 px-6 text-lg font-bold rounded-xl text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 focus:outline-none focus:ring-4 focus:ring-amber-400/50 shadow-2xl transform hover:scale-105 transition-all duration-200">
                        Register Now
                    </button>
                </form>
                <div class="text-center pt-6 border-t border-white/20 mt-6">
                    <span class="text-white/80">Already have an account?</span>
                    <a href="#/login" class="font-semibold text-amber-400 hover:text-amber-300 transition ml-1">Login</a>
                </div>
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

    const form = document.getElementById('registerForm');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const successMessage = document.getElementById('successMessage');
    const successText = document.getElementById('successText');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // 隐藏之前的消息
        errorMessage.classList.add('hidden');
        successMessage.classList.add('hidden');
        
        const userData = {
            userId: document.getElementById('userId').value.trim(),
            password: document.getElementById('password').value,
            nickname: document.getElementById('nickname').value.trim(),
            email: document.getElementById('email').value.trim(),
            gender: document.getElementById('gender').value,
            birthdate: document.getElementById('birthdate').value
        };

        try {
            await authService.register(userData);
            successText.textContent = 'Registration successful! Redirecting to login...';
            successMessage.classList.remove('hidden');
            
            // 滚动到消息位置
            successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            setTimeout(() => {
                router.go('/login');
            }, 2000);
        } catch (error) {
            errorText.textContent = error.message || 'Registration failed. Please try again.';
            errorMessage.classList.remove('hidden');
            
            // 滚动到错误消息位置
            errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
}

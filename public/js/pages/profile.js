import { app } from '../app.js';
import { router } from '../router.js';

export async function profilePage() {
    const content = document.getElementById('content');

    if (!app.getCurrentUser()) {
        router.go('/login');
        return;
    }

    content.innerHTML = '<div class="text-center py-8">Loading...</div>';

    try {
        const response = await fetch('/api/user/profile');
        const data = await response.json();

        if (!response.ok) {
            throw new Error('Failed to load profile');
        }

        renderProfile(data.user);
    } catch (error) {
        console.error('Profile error:', error);
        content.innerHTML = '<div class="text-center py-8 text-red-600">Failed to load profile</div>';
    }
}

function renderProfile(user) {
    const content = document.getElementById('content');

    // 安全检查
    if (!user) {
        content.innerHTML = '<div class="text-center py-8 text-red-600">Failed to load user data</div>';
        return;
    }

    content.innerHTML = `
        <div class="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50 to-orange-50 -m-8 p-8">
            <div class="flex items-center justify-center py-12 px-4">
                <div class="max-w-2xl w-full">
                    <div class="text-center mb-8">
                        <h2 class="text-4xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2">My Profile</h2>
                        <p class="text-gray-600">Profile Settings</p>
                    </div>

                    <div class="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-amber-100">
                        <div class="mb-8 text-center">
                            <div class="relative inline-block">
                                <img id="profileImage" src="${user.profile_image || 'https://via.placeholder.com/150?text=No+Image'}"
                                     alt="Profile" class="w-36 h-36 rounded-full mx-auto mb-4 object-cover border-4 border-amber-400 shadow-xl">
                                <div class="absolute bottom-4 right-0 w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:scale-110 transition" id="uploadBtn">
                                    <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
                                    </svg>
                                </div>
                            </div>
                            <input type="file" id="imageUpload" accept="image/*" class="hidden">
                            <p class="text-amber-600 text-sm font-medium">Click camera icon to change avatar</p>
                        </div>

                        <form id="profileForm" class="space-y-5">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-2">User ID</label>
                                    <input type="text" value="${user.user_id || ''}" disabled
                                           class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-500">
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-2">Nickname</label>
                                    <input type="text" id="nickname" value="${user.nickname || ''}"
                                           class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                                    <input type="email" id="email" value="${user.email || ''}"
                                           class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
                                    <select id="gender"
                                            class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                                        <option value="">Select gender</option>
                                        <option value="Male" ${user.gender === 'Male' ? 'selected' : ''}>Male</option>
                                        <option value="Female" ${user.gender === 'Female' ? 'selected' : ''}>Female</option>
                                        <option value="Other" ${user.gender === 'Other' ? 'selected' : ''}>Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-2">Birthdate</label>
                                    <input type="date" id="birthdate" value="${user.birthdate || ''}"
                                           class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-2">New Password (optional)</label>
                                    <input type="password" id="password" placeholder="Leave blank to keep current"
                                           class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                                    <p class="text-xs text-gray-500 mt-1">Minimum 8 characters</p>
                                </div>
                            </div>

                            <div id="errorMessage" class="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm hidden"></div>
                            <div id="successMessage" class="bg-green-50 border-2 border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm hidden"></div>

                            <button type="submit" class="w-full py-4 px-6 text-lg font-bold rounded-xl text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 focus:outline-none focus:ring-4 focus:ring-amber-400/50 shadow-xl transform hover:scale-105 transition-all duration-200">
                                💾 Save Changes
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;

    const uploadBtn = document.getElementById('uploadBtn');
    const imageUpload = document.getElementById('imageUpload');
    const profileImage = document.getElementById('profileImage');
    const form = document.getElementById('profileForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    uploadBtn.addEventListener('click', () => imageUpload.click());

    imageUpload.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('profileImage', file);

        try {
            const response = await fetch('/api/user/profile-image', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Upload failed');
            }

            profileImage.src = data.profileImage;
            successMessage.textContent = 'Profile image updated';
            successMessage.classList.remove('hidden');

            setTimeout(() => {
                successMessage.classList.add('hidden');
            }, 3000);
        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.classList.remove('hidden');
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const updateData = {
            nickname: document.getElementById('nickname').value,
            email: document.getElementById('email').value,
            gender: document.getElementById('gender').value,
            birthdate: document.getElementById('birthdate').value
        };

        const password = document.getElementById('password').value;
        if (password) {
            if (password.length < 8) {
                errorMessage.textContent = 'Password must be at least 8 characters';
                errorMessage.classList.remove('hidden');
                return;
            }
            updateData.password = password;
        }

        try {
            errorMessage.classList.add('hidden');
            successMessage.classList.add('hidden');

            const response = await fetch('/api/user/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Update failed');
            }

            successMessage.textContent = 'Profile updated successfully';
            successMessage.classList.remove('hidden');

            if (data.user && data.user.nickname) {
                app.setCurrentUser({
                    userId: app.getCurrentUser().userId,
                    role: app.getCurrentUser().role,
                    nickname: data.user.nickname
                });
            }

            setTimeout(() => {
                successMessage.classList.add('hidden');
            }, 3000);
        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.classList.remove('hidden');
        }
    });
}

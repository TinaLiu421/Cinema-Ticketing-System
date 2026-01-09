import { app } from '../app.js';
import { router } from '../router.js';

export async function adminPage() {
    const content = document.getElementById('content');

    const user = app.getCurrentUser();
    if (!user || user.role !== 'admin') {
        router.go('/dashboard');
        return;
    }

    content.innerHTML = `
        <div>
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Admin Dashboard</h2>

            <div class="flex space-x-4 mb-6">
                <button id="eventsTab" class="px-4 py-2 bg-blue-600 text-white rounded-md">Events</button>
                <button id="venuesTab" class="px-4 py-2 bg-gray-600 text-white rounded-md">Venues & Seats</button>
                <button id="bookingsTab" class="px-4 py-2 bg-gray-600 text-white rounded-md">Bookings</button>
                <button id="usersTab" class="px-4 py-2 bg-gray-600 text-white rounded-md">Users</button>
            </div>

            <div id="tabContent"></div>
        </div>
    `;

    const tabs = {
        events: { element: document.getElementById('eventsTab'), handler: loadEventsAdmin },
        venues: { element: document.getElementById('venuesTab'), handler: loadVenuesAdmin },
        bookings: { element: document.getElementById('bookingsTab'), handler: loadBookingsAdmin },
        users: { element: document.getElementById('usersTab'), handler: loadUsersAdmin }
    };

    let activeTab = 'events';

    Object.entries(tabs).forEach(([key, { element }]) => {
        element.addEventListener('click', () => {
            activeTab = key;
            Object.values(tabs).forEach(tab => tab.element.classList.replace('bg-blue-600', 'bg-gray-600'));
            element.classList.replace('bg-gray-600', 'bg-blue-600');
            tabs[key].handler();
        });
    });

    loadEventsAdmin();
}

async function loadEventsAdmin() {
    const tabContent = document.getElementById('tabContent');

    tabContent.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg p-6">
            <h3 class="text-2xl font-bold text-gray-800 mb-6">Manage Events</h3>

            <form id="eventForm" class="bg-gray-50 p-6 rounded-lg mb-6" enctype="multipart/form-data">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Event Title</label>
                        <input type="text" id="eventTitle" required
                               class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Venue</label>
                        <input type="text" id="eventVenue" required
                               class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Date</label>
                        <input type="date" id="eventDate" required
                               class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Time</label>
                        <input type="time" id="eventTime" required
                               class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>

                    <div class="md:col-span-2">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <textarea id="eventDescription" rows="3"
                                  class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"></textarea>
                    </div>

                    <div class="md:col-span-2">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>
                        <input type="file" id="eventCoverImage" accept="image/*"
                               class="w-full px-4 py-2 border border-gray-300 rounded-md">
                    </div>
                </div>

                <div id="eventError" class="text-red-600 text-sm hidden mt-4"></div>
                <div id="eventSuccess" class="text-green-600 text-sm hidden mt-4"></div>

                <button type="submit" class="mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
                    Create Event
                </button>
            </form>

            <div id="eventsList"></div>
        </div>
    `;

    const form = document.getElementById('eventForm');
    const errorDiv = document.getElementById('eventError');
    const successDiv = document.getElementById('eventSuccess');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('title', document.getElementById('eventTitle').value);
        formData.append('description', document.getElementById('eventDescription').value);
        formData.append('eventDate', document.getElementById('eventDate').value);
        formData.append('eventTime', document.getElementById('eventTime').value);
        formData.append('venue', document.getElementById('eventVenue').value);

        const coverImage = document.getElementById('eventCoverImage').files[0];
        if (coverImage) {
            formData.append('coverImage', coverImage);
        }

        try {
            errorDiv.classList.add('hidden');
            successDiv.classList.add('hidden');

            const response = await fetch('/api/admin/events', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Create failed');
            }

            successDiv.textContent = 'Event created successfully';
            successDiv.classList.remove('hidden');
            form.reset();

            setTimeout(() => loadEventsAdmin(), 2000);
        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.remove('hidden');
        }
    });

    try {
        const response = await fetch('/api/events');
        const data = await response.json();

        const listDiv = document.getElementById('eventsList');
        if (data.events.length === 0) {
            listDiv.innerHTML = '<p class="text-gray-600">No events created yet</p>';
            return;
        }

        listDiv.innerHTML = `
            <h4 class="text-lg font-bold text-gray-800 mb-4">Existing Events</h4>
            <div class="space-y-3">
                ${data.events.map(event => `
                    <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div class="flex justify-between items-start">
                            <div>
                                <p class="font-semibold text-gray-800">${event.title}</p>
                                <p class="text-sm text-gray-600">${event.venue} - ${new Date(event.event_date).toLocaleDateString()}</p>
                            </div>
                            <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">${event.event_time}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        console.error('Load events error:', error);
    }
}

async function loadVenuesAdmin() {
    const tabContent = document.getElementById('tabContent');

    tabContent.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg p-6">
            <h3 class="text-2xl font-bold text-gray-800 mb-6">Manage Venues & Seats</h3>

            <form id="venueForm" class="bg-gray-50 p-6 rounded-lg mb-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Venue Name</label>
                        <input type="text" id="venueName" required
                               class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Floor Number</label>
                        <input type="number" id="floorNumber" required min="1"
                               class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>
                </div>

                <div id="venueError" class="text-red-600 text-sm hidden mt-4"></div>
                <button type="submit" class="mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
                    Create Venue
                </button>
            </form>

            <div id="venuesList"></div>
        </div>
    `;

    const form = document.getElementById('venueForm');
    const errorDiv = document.getElementById('venueError');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        try {
            errorDiv.classList.add('hidden');

            const response = await fetch('/api/admin/venues', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: document.getElementById('venueName').value,
                    floorNumber: parseInt(document.getElementById('floorNumber').value)
                })
            });

            if (!response.ok) {
                throw new Error('Create failed');
            }

            form.reset();
            setTimeout(() => loadVenuesAdmin(), 1000);
        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.remove('hidden');
        }
    });

    try {
        const response = await fetch('/api/admin/venues');
        const data = await response.json();

        const listDiv = document.getElementById('venuesList');
        if (data.venues.length === 0) {
            listDiv.innerHTML = '<p class="text-gray-600">No venues created yet</p>';
            return;
        }

        listDiv.innerHTML = `
            <h4 class="text-lg font-bold text-gray-800 mb-4">Existing Venues</h4>
            <div class="space-y-3">
                ${data.venues.map(venue => `
                    <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <p class="font-semibold text-gray-800">${venue.name}</p>
                        <p class="text-sm text-gray-600">Floor ${venue.floor_number}</p>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        console.error('Load venues error:', error);
    }
}

async function loadBookingsAdmin() {
    const tabContent = document.getElementById('tabContent');

    try {
        const response = await fetch('/api/admin/bookings');
        const data = await response.json();

        tabContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-2xl font-bold text-gray-800 mb-6">All Bookings</h3>

                ${data.bookings.length === 0 ? '<p class="text-gray-600">No bookings yet</p>' : `
                    <div class="space-y-4">
                        ${data.bookings.map(booking => `
                            <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <div class="grid grid-cols-3 gap-4">
                                    <div>
                                        <p class="text-sm text-gray-600">Event</p>
                                        <p class="font-semibold text-gray-800">${booking.events.title}</p>
                                    </div>
                                    <div>
                                        <p class="text-sm text-gray-600">Customer</p>
                                        <p class="font-semibold text-gray-800">${booking.users.nickname}</p>
                                    </div>
                                    <div>
                                        <p class="text-sm text-gray-600">Amount</p>
                                        <p class="font-semibold text-green-600">$${parseFloat(booking.total_amount).toFixed(2)}</p>
                                    </div>
                                </div>
                                <p class="text-xs text-gray-500 mt-2">Ticket: ${booking.ticket_code}</p>
                            </div>
                        `).join('')}
                    </div>
                `}
            </div>
        `;
    } catch (error) {
        console.error('Load bookings error:', error);
        tabContent.innerHTML = '<div class="text-red-600">Failed to load bookings</div>';
    }
}

async function loadUsersAdmin() {
    const tabContent = document.getElementById('tabContent');

    try {
        const response = await fetch('/api/admin/users');
        const data = await response.json();

        tabContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-2xl font-bold text-gray-800 mb-6">User Accounts</h3>

                ${data.users.length === 0 ? '<p class="text-gray-600">No users yet</p>' : `
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-sm">
                            <thead class="bg-gray-100 border-b">
                                <tr>
                                    <th class="px-4 py-2">User ID</th>
                                    <th class="px-4 py-2">Nickname</th>
                                    <th class="px-4 py-2">Email</th>
                                    <th class="px-4 py-2">Role</th>
                                    <th class="px-4 py-2">Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${data.users.map(user => `
                                    <tr class="border-b hover:bg-gray-50">
                                        <td class="px-4 py-2">${user.user_id}</td>
                                        <td class="px-4 py-2">${user.nickname}</td>
                                        <td class="px-4 py-2">${user.email}</td>
                                        <td class="px-4 py-2">
                                            <span class="px-2 py-1 rounded text-xs ${user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}">
                                                ${user.role}
                                            </span>
                                        </td>
                                        <td class="px-4 py-2">${new Date(user.created_at).toLocaleDateString()}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `}
            </div>
        `;
    } catch (error) {
        console.error('Load users error:', error);
        tabContent.innerHTML = '<div class="text-red-600">Failed to load users</div>';
    }
}

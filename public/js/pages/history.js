import { app } from '../app.js';
import { router } from '../router.js';

export async function historyPage() {
    const content = document.getElementById('content');

    if (!app.getCurrentUser()) {
        router.go('/login');
        return;
    }

    content.innerHTML = '<div class="text-center py-8">Loading...</div>';

    try {
        const response = await fetch('/api/bookings/history');
        const data = await response.json();

        if (!response.ok) {
            throw new Error('Failed to load booking history');
        }

        renderHistory(data.bookings);
    } catch (error) {
        console.error('History error:', error);
        content.innerHTML = '<div class="text-center py-8 text-red-600">Failed to load booking history</div>';
    }
}

function renderHistory(bookings) {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50 to-orange-50 -m-8 p-8">
            <div class="max-w-6xl mx-auto py-8">
                <div class="text-center mb-8">
                    <h2 class="text-4xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2">Booking History</h2>
                    <p class="text-gray-600">My Booking History</p>
                </div>

                <div id="bookingsContainer"></div>
            </div>
        </div>
    `;

    const container = document.getElementById('bookingsContainer');

    if (bookings.length === 0) {
        container.innerHTML = '<div class="text-center py-16 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg"><div class="text-6xl mb-4">🎫</div><p class="text-gray-500 text-lg">No bookings yet</p></div>';
        return;
    }

    container.innerHTML = bookings.map(booking => `
        <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 mb-6 border border-amber-100 hover:shadow-2xl transition-all duration-300">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div class="flex items-start">
                    <div class="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center mr-4 flex-shrink-0">
                        <svg class="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                        </svg>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500 mb-1">Event</p>
                        <p class="text-lg font-bold text-gray-800">${booking.events.title}</p>
                    </div>
                </div>
                <div class="flex items-start">
                    <div class="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mr-4 flex-shrink-0">
                        <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                        </svg>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500 mb-1">Date & Venue</p>
                        <p class="text-gray-800 font-semibold">${new Date(booking.events.event_date).toLocaleDateString('en-US')}</p>
                        <p class="text-gray-600 text-sm">${booking.events.venue}</p>
                    </div>
                </div>
                <div class="flex items-start">
                    <div class="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-4 flex-shrink-0">
                        <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500 mb-1">Total Amount</p>
                        <p class="text-2xl font-bold text-green-600">$${parseFloat(booking.total_amount).toFixed(2)}</p>
                    </div>
                </div>
            </div>

            <div class="border-t border-amber-100 pt-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div class="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-xl">
                        <p class="text-xs text-gray-500 mb-2">🎫 Ticket Code</p>
                        <p class="text-lg font-bold text-amber-700">${booking.ticket_code}</p>
                    </div>
                    <div class="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-xl">
                        <p class="text-xs text-gray-500 mb-2">📊 Status</p>
                        <span class="inline-block px-4 py-2 rounded-xl text-sm font-bold ${
                            booking.payment_status === 'completed' ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'
                        }">${booking.payment_status === 'completed' ? 'Completed' : 'Processing'}</span>
                    </div>
                </div>

                ${booking.payment_status === 'completed' ? `
                <div class="mb-4">
                    <button onclick="window.location.hash='#/ticket/${booking.ticket_code}'" 
                            class="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl hover:from-amber-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl">
                        🎫 View E-Ticket
                    </button>
                </div>
                ` : ''}

                <p class="text-sm font-semibold text-gray-700 mb-3">💺 Seat Information:</p>
                <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    ${booking.booking_seats.map(bs => `
                        <div class="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-xl text-center border-2 border-blue-200 hover:border-blue-400 transition-all">
                            <p class="font-bold text-gray-800 text-base">${bs.seats.seat_number}</p>
                            <p class="text-gray-600 text-xs mt-1">${bs.seats.section}</p>
                            <p class="text-green-600 text-sm font-semibold mt-1">$${parseFloat(bs.price).toFixed(2)}</p>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="mt-4 pt-4 border-t border-amber-100">
                <p class="text-xs text-gray-400">📅 Booked on: ${new Date(booking.created_at).toLocaleString('en-US')}</p>
            </div>
        </div>
    `).join('');
}

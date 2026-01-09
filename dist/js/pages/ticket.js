import { router } from '../router.js';
import { app } from '../app.js';

export async function ticketPage(params) {
    const content = document.getElementById('content');
    const ticketCode = params.code;

    if (!app.getCurrentUser()) {
        router.go('/login');
        return;
    }

    content.innerHTML = '<div class="text-center py-8">Loading ticket...</div>';

    try {
        const response = await fetch(`/api/bookings/ticket/${ticketCode}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to load ticket');
        }

        renderTicket(data.booking, data.qrCode);
    } catch (error) {
        console.error('Load ticket error:', error);
        content.innerHTML = `
            <div class="text-center py-12">
                <p class="text-red-600 text-lg">⚠️ ${error.message}</p>
                <button onclick="window.location.hash='#/history'" class="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Back to History
                </button>
            </div>
        `;
    }
}

function renderTicket(booking, qrCode) {
    const content = document.getElementById('content');
    
    const eventDate = new Date(booking.event.event_date);
    const formattedDate = eventDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    content.innerHTML = `
        <div class="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 py-8">
            <div class="max-w-4xl mx-auto px-4">
                <!-- Header -->
                <div class="text-center mb-8">
                    <h1 class="text-4xl font-bold text-gray-800 mb-2">🎫 Electronic Ticket</h1>
                    <p class="text-gray-600">Please present this ticket at the venue</p>
                </div>

                <!-- Ticket Card -->
                <div class="bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-amber-400">
                    <!-- Ticket Header -->
                    <div class="bg-gradient-to-r from-amber-500 to-orange-600 p-8 text-white relative overflow-hidden">
                        <div class="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
                        <div class="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
                        <div class="relative z-10">
                            <h2 class="text-3xl font-bold mb-2">${booking.event.title}</h2>
                            <div class="flex items-center gap-2 text-lg">
                                <span>📍</span>
                                <span>${booking.event.venue}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Ticket Body -->
                    <div class="p-8">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <!-- Left Column: Event Details -->
                            <div class="space-y-6">
                                <div class="border-b border-gray-200 pb-4">
                                    <h3 class="text-sm font-semibold text-gray-500 uppercase mb-2">Event Date & Time</h3>
                                    <p class="text-2xl font-bold text-gray-800">${formattedDate}</p>
                                    <p class="text-xl text-amber-600 font-semibold mt-1">${booking.event.event_time}</p>
                                </div>

                                <div class="border-b border-gray-200 pb-4">
                                    <h3 class="text-sm font-semibold text-gray-500 uppercase mb-2">Ticket Code</h3>
                                    <p class="text-2xl font-mono font-bold text-gray-800 break-all">${booking.ticket_code}</p>
                                </div>

                                <div class="border-b border-gray-200 pb-4">
                                    <h3 class="text-sm font-semibold text-gray-500 uppercase mb-2">Seats (${booking.seats.length})</h3>
                                    <div class="grid grid-cols-2 gap-2 mt-2">
                                        ${booking.seats.map(seat => `
                                            <div class="bg-gradient-to-br from-amber-50 to-orange-50 px-3 py-2 rounded-lg border-2 border-amber-300">
                                                <div class="font-bold text-gray-800">${seat.seat_number}</div>
                                                <div class="text-xs text-gray-600">¥${seat.price}</div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>

                                <div>
                                    <h3 class="text-sm font-semibold text-gray-500 uppercase mb-2">Total Amount</h3>
                                    <p class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600">¥${booking.total_amount}</p>
                                </div>
                            </div>

                            <!-- Right Column: QR Code -->
                            <div class="flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-8 border-2 border-amber-200">
                                <div class="bg-white p-4 rounded-2xl shadow-lg">
                                    <img src="${qrCode}" alt="QR Code" class="w-64 h-64">
                                </div>
                                <p class="text-center text-gray-600 mt-4 font-semibold">Scan at venue entrance</p>
                            </div>
                        </div>

                        <!-- Important Notice -->
                        <div class="mt-8 bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
                            <h3 class="text-lg font-bold text-blue-800 mb-3">📋 Important Information</h3>
                            <ul class="space-y-2 text-gray-700">
                                <li class="flex items-start gap-2">
                                    <span class="text-blue-600 mt-1">•</span>
                                    <span>Please arrive at least 30 minutes before the event starts</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="text-blue-600 mt-1">•</span>
                                    <span>Present this QR code or ticket code at the entrance</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="text-blue-600 mt-1">•</span>
                                    <span>This ticket is non-transferable and non-refundable</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="text-blue-600 mt-1">•</span>
                                    <span>Keep this ticket safe - screenshots are acceptable</span>
                                </li>
                            </ul>
                        </div>

                        <!-- Action Buttons -->
                        <div class="mt-8 flex gap-4">
                            <button onclick="window.print()" class="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl hover:from-blue-600 hover:to-blue-800 transition-all shadow-lg font-bold">
                                🖨️ Print Ticket
                            </button>
                            <button onclick="window.location.hash='#/history'" class="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-medium">
                                ← Back to History
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Additional Info -->
                <div class="text-center mt-8 text-gray-600">
                    <p class="text-sm">Booking created: ${new Date(booking.created_at).toLocaleString('en-US')}</p>
                    <p class="text-sm mt-1">Status: <span class="font-semibold text-green-600">Confirmed</span></p>
                </div>
            </div>
        </div>

        <style>
            @media print {
                body * {
                    visibility: hidden;
                }
                #content, #content * {
                    visibility: visible;
                }
                #content {
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 100%;
                }
                button {
                    display: none !important;
                }
            }
        </style>
    `;
}

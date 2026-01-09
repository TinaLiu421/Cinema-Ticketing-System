import { router } from '../router.js';
import { app } from '../app.js';

export function paymentPage() {
    const content = document.getElementById('content');

    if (!app.getCurrentUser()) {
        router.go('/login');
        return;
    }

    // 支持两种方式：1. 直接购买 (bookingData)  2. 购物车结算 (cartCheckout)
    const bookingDataStr = sessionStorage.getItem('bookingData');
    const cartCheckoutStr = sessionStorage.getItem('cartCheckout');
    
    let bookingData;
    let isCartCheckout = false;
    
    if (cartCheckoutStr) {
        // 从购物车结算
        const cartBookings = JSON.parse(cartCheckoutStr);
        // 合并所有购物车项目为单个 booking
        if (cartBookings.length > 0) {
            bookingData = {
                eventId: cartBookings[0].eventId,
                eventTitle: cartBookings[0].eventTitle,
                selectedSeats: cartBookings.flatMap(b => b.selectedSeats),
                totalPrice: cartBookings.reduce((sum, b) => sum + b.totalPrice, 0)
            };
            isCartCheckout = true;
        }
    } else if (bookingDataStr) {
        // 直接购买
        bookingData = JSON.parse(bookingDataStr);
    }
    
    if (!bookingData) {
        router.go('/dashboard');
        return;
    }

    content.innerHTML = `
        <div class="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50 to-orange-50 -m-8 p-8">
            <div class="max-w-5xl mx-auto py-8">
                <div class="text-center mb-8">
                    <h2 class="text-4xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2">Payment</h2>
                    <p class="text-gray-600">Secure Payment</p>
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div class="lg:col-span-2">
                    <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-amber-100">
                        <div class="flex items-center mb-6">
                            <div class="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center mr-4">
                                <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                                </svg>
                            </div>
                            <h3 class="text-2xl font-bold text-gray-800">Payment Information</h3>
                        </div>
                        <form id="paymentForm" class="space-y-5">
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">💳 Payment Method</label>
                                <select id="paymentMethod" required
                                        class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                                    <option value="">Select payment method</option>
                                    <option value="Credit Card">Credit Card</option>
                                    <option value="Debit Card">Debit Card</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">🔢 Card Number</label>
                                <input type="text" id="cardNumber" required pattern="[0-9]{16}" placeholder="1234 5678 9012 3456"
                                       class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-2">📅 Expiry Date</label>
                                    <input type="text" id="expiryDate" required pattern="[0-9]{2}/[0-9]{2}" placeholder="MM/YY"
                                           class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                                </div>
                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-2">🔒 CVV</label>
                                    <input type="text" id="cvv" required pattern="[0-9]{3,4}" placeholder="123"
                                           class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                                </div>
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">👤 Cardholder Name</label>
                                <input type="text" id="cardholderName" required
                                       class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                            </div>
                            <div id="errorMessage" class="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm hidden"></div>
                            <div id="successMessage" class="bg-green-50 border-2 border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm hidden"></div>
                            <button type="submit" id="payBtn"
                                    class="w-full py-4 px-6 text-lg font-bold rounded-xl text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-4 focus:ring-green-400/50 shadow-xl transform hover:scale-105 transition-all duration-200">
                                💵 Pay $${bookingData.totalPrice.toFixed(2)}
                            </button>
                        </form>
                    </div>
                </div>
                <div class="lg:col-span-1">
                    <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-amber-100 sticky top-8">
                        <div class="flex items-center mb-6">
                            <div class="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center mr-3">
                                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                                </svg>
                            </div>
                            <h3 class="text-xl font-bold text-gray-800">Order Summary</h3>
                        </div>
                        <div class="mb-4 pb-4 border-b border-amber-100">
                            <p class="font-bold text-gray-800 text-lg">${bookingData.eventTitle}</p>
                        </div>
                        <div class="space-y-3 mb-4 pb-4 border-b border-amber-100">
                            ${bookingData.selectedSeats.map(seat => `
                                <div class="flex justify-between items-center text-sm">
                                    <div class="flex items-center">
                                        <span class="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                                        <span class="text-gray-700">${seat.section} - ${seat.seat_number}</span>
                                    </div>
                                    <span class="font-semibold text-gray-800">$${parseFloat(seat.base_price).toFixed(2)}</span>
                                </div>
                            `).join('')}
                        </div>
                        <div class="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-xl">
                            <div class="flex justify-between items-center">
                                <span class="text-gray-700 font-semibold">Total:</span>
                                <span class="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">$${bookingData.totalPrice.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const form = document.getElementById('paymentForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    const payBtn = document.getElementById('payBtn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const paymentDetails = {
            paymentMethod: document.getElementById('paymentMethod').value,
            cardNumber: document.getElementById('cardNumber').value.slice(-4),
            expiryDate: document.getElementById('expiryDate').value,
            cardholderName: document.getElementById('cardholderName').value
        };

        try {
            errorMessage.classList.add('hidden');
            successMessage.classList.add('hidden');
            payBtn.disabled = true;
            payBtn.textContent = 'Processing...';

            console.log('Payment - bookingData:', bookingData);
            console.log('Payment - selectedSeats:', bookingData.selectedSeats);
            
            // 提取座位ID
            const seatIds = bookingData.selectedSeats.map(s => {
                const id = s._id || s.id || s.seat_id;
                console.log('Seat object:', s, 'Extracted ID:', id);
                return id;
            });
            
            console.log('Payment - seatIds to send:', seatIds);

            const response = await fetch('/api/bookings/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eventId: bookingData.eventId,
                    seatIds: seatIds,
                    paymentMethod: paymentDetails.paymentMethod,
                    paymentDetails
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Payment failed');
            }

            successMessage.innerHTML = `
                Payment successful!<br>
                Your ticket code: <strong>${data.ticketCode}</strong><br>
                Redirecting to booking history...
            `;
            successMessage.classList.remove('hidden');

            sessionStorage.removeItem('bookingData');
            sessionStorage.removeItem('cartCheckout');
            
            // 如果是从购物车结算，清空购物车
            if (isCartCheckout) {
                await fetch('/api/cart', { method: 'DELETE' });
            }

            setTimeout(() => {
                router.go('/history');
            }, 3000);
        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.classList.remove('hidden');
            payBtn.disabled = false;
            payBtn.textContent = `💵 支付 $${bookingData.totalPrice.toFixed(2)}`;
        }
    });
}

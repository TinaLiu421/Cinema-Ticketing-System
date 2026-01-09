export function cartPage() {
    const content = document.getElementById('content');
    
    content.innerHTML = `
        <div class="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 pb-8">
            <!-- Header -->
            <div class="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-8 mb-8 shadow-xl">
                <div class="max-w-6xl mx-auto px-4">
                    <h1 class="text-4xl font-bold mb-2">🛒 Shopping Cart</h1>
                    <p class="text-amber-100">Review your selected seats and proceed to checkout</p>
                </div>
            </div>

            <div class="max-w-6xl mx-auto px-4">
                <div id="cartContainer" class="space-y-4">
                    <div class="text-center py-12">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto"></div>
                        <p class="text-gray-600 mt-4">Loading cart...</p>
                    </div>
                </div>

                <!-- Total and Checkout -->
                <div id="cartSummary" class="mt-8 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-amber-200/50 hidden">
                    <div class="flex items-center justify-between mb-6">
                        <div>
                            <h2 class="text-2xl font-bold text-gray-800">Order Summary</h2>
                            <p class="text-gray-600 mt-1">Total items: <span id="totalItems">0</span></p>
                        </div>
                        <div class="text-right">
                            <p class="text-gray-600 mb-1">Total Amount</p>
                            <p class="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600" id="totalPrice">¥0</p>
                        </div>
                    </div>
                    <div class="flex gap-4">
                        <button id="clearCartBtn" class="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-medium">
                            Clear Cart
                        </button>
                        <button id="checkoutBtn" class="flex-1 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl hover:from-amber-600 hover:to-orange-700 transition-all shadow-lg font-bold">
                            Proceed to Checkout →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    loadCart();
    setupEventListeners();
}

async function loadCart() {
    try {
        const response = await fetch('/api/cart');
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        displayCart(data.items);
        updateCartBadge();
    } catch (error) {
        console.error('Load cart error:', error);
        document.getElementById('cartContainer').innerHTML = `
            <div class="text-center py-12">
                <p class="text-red-600 text-lg">⚠️ ${error.message}</p>
            </div>
        `;
    }
}

function displayCart(items) {
    const container = document.getElementById('cartContainer');
    const summary = document.getElementById('cartSummary');

    if (items.length === 0) {
        container.innerHTML = `
            <div class="text-center py-16">
                <div class="text-8xl mb-4">🛒</div>
                <h2 class="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
                <p class="text-gray-600 mb-6">Browse our upcoming shows and add your favorite seats!</p>
                <button id="browseDashboardBtn" class="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl hover:from-amber-600 hover:to-orange-700 transition-all shadow-lg font-bold">
                    Browse Events
                </button>
            </div>
        `;
        summary.classList.add('hidden');
        
        // 添加事件监听器
        const browseBtn = document.getElementById('browseDashboardBtn');
        if (browseBtn) {
            browseBtn.addEventListener('click', () => {
                window.location.hash = '#/dashboard';
            });
        }
        return;
    }

    let totalPrice = 0;
    let totalSeats = 0;

    container.innerHTML = items.map(item => {
        totalPrice += item.total_price;
        totalSeats += item.seats.length;

        // 检查活动是否存在
        if (!item.event) {
            return `
                <div class="bg-red-50 border-2 border-red-200 rounded-2xl shadow-xl p-6">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-3">
                            <span class="text-3xl">⚠️</span>
                            <div>
                                <h3 class="text-xl font-bold text-red-800">Event Not Available</h3>
                                <p class="text-red-600">This event may have been removed or cancelled</p>
                            </div>
                        </div>
                        <button class="delete-item-btn text-red-600 hover:text-red-800 text-2xl font-bold px-4 py-2 bg-red-100 hover:bg-red-200 rounded-lg transition-all" data-item-id="${item._id}">
                            Remove
                        </button>
                    </div>
                </div>
            `;
        }

        return `
            <div class="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-amber-200/50 hover:shadow-2xl transition-all">
                <div class="flex gap-6">
                    <!-- Event Info -->
                    <div class="flex-1">
                        <div class="flex items-start justify-between mb-4">
                            <div>
                                <h3 class="text-2xl font-bold text-gray-800 mb-2">${item.event?.title || 'Unknown Event'}</h3>
                                <div class="flex items-center gap-4 text-gray-600">
                                    <span>📍 ${item.event.venue}</span>
                                    <span>📅 ${new Date(item.event.event_date).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: '2-digit',
                                        day: '2-digit',
                                        weekday: 'short'
                                    })} ${item.event.event_time}</span>
                                </div>
                            </div>
                            <button class="delete-item-btn text-red-500 hover:text-red-700 text-2xl" data-item-id="${item._id}">
                                🗑️
                            </button>
                        </div>

                        <!-- Seats -->
                        <div class="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-4">
                            <h4 class="font-semibold text-gray-800 mb-3">Selected Seats (${item.seats.length})</h4>
                            <div class="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                ${item.seats.map(seat => `
                                    <div class="bg-white px-3 py-2 rounded-lg text-center border-2 border-amber-300 shadow-sm">
                                        <div class="text-xs text-gray-600">${seat.tier}</div>
                                        <div class="font-bold text-gray-800">${seat.row}-${seat.seat}</div>
                                        <div class="text-xs text-amber-600">¥${seat.price}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <!-- Price -->
                    <div class="text-right">
                        <p class="text-gray-600 mb-2">Subtotal</p>
                        <p class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600">¥${item.total_price}</p>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Update summary
    summary.classList.remove('hidden');
    document.getElementById('totalItems').textContent = totalSeats;
    document.getElementById('totalPrice').textContent = `¥${totalPrice}`;
}

function setupEventListeners() {
    // Delete item - 使用事件委托，只绑定一次
    const container = document.getElementById('cartContainer');
    
    const handleDelete = async (e) => {
        const btn = e.target.closest('.delete-item-btn');
        if (!btn) return;
        
        const itemId = btn.dataset.itemId;
        
        if (confirm('Remove this item from cart?')) {
            try {
                const response = await fetch(`/api/cart/${itemId}`, {
                    method: 'DELETE'
                });

                if (!response.ok) {
                    throw new Error('Failed to delete item');
                }

                loadCart();
            } catch (error) {
                alert('Failed to remove item: ' + error.message);
            }
        }
    };
    
    // 移除旧监听器（如果存在）
    container.removeEventListener('click', handleDelete);
    // 添加新监听器
    container.addEventListener('click', handleDelete);

    // Clear cart
    const clearBtn = document.getElementById('clearCartBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', async () => {
            if (confirm('Clear all items from cart?')) {
                try {
                    const response = await fetch('/api/cart', {
                        method: 'DELETE'
                    });

                    if (!response.ok) {
                        throw new Error('Failed to clear cart');
                    }

                    loadCart();
                } catch (error) {
                    alert('Failed to clear cart: ' + error.message);
                }
            }
        });
    }

    // Checkout
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        // 移除旧监听器
        const newCheckoutBtn = checkoutBtn.cloneNode(true);
        checkoutBtn.parentNode.replaceChild(newCheckoutBtn, checkoutBtn);
        
        newCheckoutBtn.addEventListener('click', async () => {
            try {
                // Get cart items
                const response = await fetch('/api/cart');
                const data = await response.json();

                if (!data.items || data.items.length === 0) {
                    alert('Your cart is empty');
                    return;
                }

                // Filter out items with no event
                const validItems = data.items.filter(item => item.event);
                
                if (validItems.length === 0) {
                    alert('No valid items in cart. Please remove unavailable events.');
                    return;
                }

                // Prepare booking data for each item
                const bookings = validItems.map(item => ({
                    eventId: item.event_id,
                    eventTitle: item.event.title,
                    selectedSeats: item.seats.map(seat => {
                        console.log('Cart seat data:', seat);
                        return {
                            _id: seat.seat_id,  // 使用座位ID
                            section: seat.row,
                            seat_number: `${seat.row}-${seat.seat}`,
                            pricing_tier: seat.tier,
                            base_price: seat.price
                        };
                    }),
                    totalPrice: item.total_price
                }));
                
                console.log('Prepared bookings for payment:', bookings);

                // Store in session storage for payment page
                sessionStorage.setItem('cartCheckout', JSON.stringify(bookings));

                // Navigate to payment
                window.location.hash = '#/payment';
            } catch (error) {
                alert('Failed to proceed to checkout: ' + error.message);
            }
        });
    }
}

async function updateCartBadge() {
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

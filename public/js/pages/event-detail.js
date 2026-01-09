export default class EventDetailPage {
    constructor(app) {
        this.app = app;
        this.eventId = null;
        this.event = null;
        this.selectedDate = null;
        this.selectedPrice = null;
        this.quantity = 1;
    }

    async render(params) {
        this.eventId = params.id;
        
        // 获取活动详情和座位信息
        const [eventResponse, seatsResponse] = await Promise.all([
            fetch(`/api/events/${this.eventId}`),
            fetch(`/api/bookings/seats/${this.eventId}`)
        ]);
        
        const eventData = await eventResponse.json();
        
        if (!eventResponse.ok || eventData.error || !eventData.event) {
            return '<div class="p-8 text-center text-red-500">Event not found</div>';
        }
        
        this.event = eventData.event;
        
        // 获取座位可用性统计
        let availabilityByPrice = {};
        if (seatsResponse.ok) {
            const seatsData = await seatsResponse.json();
            const allSeats = seatsData.seats || [];
            const bookedSeats = seatsData.bookedSeats || {};
            
            // 统计每个价格档次的可用座位数
            allSeats.forEach(seat => {
                const price = seat.base_price;
                const isBooked = bookedSeats[seat._id || seat.id];
                if (!availabilityByPrice[price]) {
                    availabilityByPrice[price] = { total: 0, available: 0 };
                }
                availabilityByPrice[price].total++;
                if (!isBooked) {
                    availabilityByPrice[price].available++;
                }
            });
        }
        this.availabilityByPrice = availabilityByPrice;
        
        // 默认选中第一个场次和第一个票档
        this.selectedDate = `${this.event.event_date} ${this.event.event_time}`;
        // 默认票档价格
        const defaultPricing = [280, 480, 680, 880, 1080];
        this.event.pricing = this.event.pricing || defaultPricing;
        this.selectedPrice = this.event.pricing[0];

        // 根据活动标题选择背景图片
        let imageUrl = 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800';
        const title = this.event.title.toLowerCase();
        if (title.includes('symphony') || title.includes('orchestra') || title.includes('交响')) {
            imageUrl = 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800';
        } else if (title.includes('chamber') || title.includes('室内')) {
            imageUrl = 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=800';
        } else if (title.includes('piano') || title.includes('recital') || title.includes('钢琴')) {
            imageUrl = 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=800';
        }

        return `
            <div class="event-detail-page bg-white">
                <div class="container mx-auto px-4 py-8">
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <!-- 左侧: 活动海报 -->
                        <div class="poster-section">
                            <div class="relative overflow-hidden rounded-lg shadow-xl" style="padding-top: 140%;">
                                <img src="${imageUrl}" 
                                     alt="${this.event.title}" 
                                     class="absolute top-0 left-0 w-full h-full object-cover">
                            </div>
                        </div>

                        <!-- 右侧: 活动信息 -->
                        <div class="info-section">
                            <div class="mb-6">
                                <span class="inline-block bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-semibold mb-3">
                                    Official Tickets
                                </span>
                                <h1 class="text-3xl font-bold text-gray-900 mb-4">${this.event.title}</h1>
                            </div>

                            <!-- 时间和场馆信息 -->
                            <div class="mb-6 space-y-3">
                                <div class="flex items-start text-gray-700">
                                    <svg class="w-5 h-5 mr-3 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                    </svg>
                                    <div>
                                        <div class="font-semibold">Time</div>
                                        <div>${new Date(this.event.event_date).toLocaleDateString('en-US', { 
                                            year: 'numeric', 
                                            month: '2-digit', 
                                            day: '2-digit', 
                                            weekday: 'short'
                                        })} ${this.event.event_time}</div>
                                    </div>
                                </div>
                                <div class="flex items-start text-gray-700">
                                    <svg class="w-5 h-5 mr-3 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                    </svg>
                                    <div>
                                        <div class="font-semibold">Venue</div>
                                        <div>${this.event.venue}</div>
                                    </div>
                                </div>
                            </div>

                            <!-- 场次选择 -->
                            <div class="mb-6">
                                <label class="block text-gray-700 font-semibold mb-3">Session</label>
                                <div class="space-y-2">
                                    <div class="bg-blue-50 border-2 border-blue-500 rounded-lg p-4 cursor-pointer hover:bg-blue-100 transition">
                                        <span class="text-gray-900 font-medium">
                                            ${new Date(this.event.event_date).toLocaleDateString('en-US', { 
                                                year: 'numeric', 
                                                month: '2-digit', 
                                                day: '2-digit', 
                                                weekday: 'short'
                                            })} ${this.event.event_time}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <!-- 票档选择 -->
                            <div class="mb-6">
                                <label class="block text-gray-700 font-semibold mb-3">Tier</label>
                                <div class="grid grid-cols-2 gap-3" id="priceSelection">
                                    ${this.renderPriceOptions()}
                                </div>
                            </div>

                            <!-- 数量选择 -->
                            <div class="mb-6">
                                <label class="block text-gray-700 font-semibold mb-3">Quantity</label>
                                <div class="flex items-center space-x-4">
                                    <button id="decreaseQty" class="w-10 h-10 bg-gray-200 rounded-full hover:bg-gray-300 transition ${this.quantity <= 1 ? 'opacity-50 cursor-not-allowed' : ''}">
                                        <span class="text-xl">-</span>
                                    </button>
                                    <div class="flex items-center">
                                        <span id="quantityDisplay" class="text-2xl font-semibold mx-4">${this.quantity}</span>
                                        <span class="text-gray-600">tickets</span>
                                    </div>
                                    <button id="increaseQty" class="w-10 h-10 bg-gray-200 rounded-full hover:bg-gray-300 transition ${this.quantity >= 6 ? 'opacity-50 cursor-not-allowed' : ''}">
                                        <span class="text-xl">+</span>
                                    </button>
                                </div>
                                <p class="text-sm text-gray-500 mt-2">Maximum 6 tickets per order</p>
                            </div>

                            <!-- 价格合计 -->
                            <div class="mb-6 bg-gray-50 rounded-lg p-4">
                                <div class="flex justify-between items-center mb-2">
                                    <span class="text-gray-700">Item</span>
                                    <span class="text-gray-900 font-semibold" id="itemPrice">¥${this.selectedPrice * this.quantity}.00</span>
                                </div>
                                <div class="flex justify-between items-center text-sm text-gray-600">
                                    <span>￥${this.selectedPrice} × ${this.quantity}</span>
                                </div>
                                <div class="border-t border-gray-300 my-3"></div>
                                <div class="flex justify-between items-center">
                                    <span class="text-lg font-semibold text-gray-900">Total</span>
                                    <span class="text-2xl font-bold text-red-600" id="totalPrice">
                                        <i class="text-base">￥</i>${(this.selectedPrice * this.quantity).toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            <!-- 购票按钮 -->
                            <button id="proceedToSeating" class="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-blue-800 transition shadow-lg">
                                Select Seats (￥${this.selectedPrice}/ticket)
                            </button>

                            <!-- 活动描述 -->
                            ${this.event.description ? `
                                <div class="mt-8">
                                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Event Details</h3>
                                    <p class="text-gray-600 leading-relaxed">${this.event.description}</p>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderPriceOptions() {
        if (!this.event.pricing || this.event.pricing.length === 0) {
            return '<p class="text-gray-500 col-span-2">No tier information available</p>';
        }

        // Tier name mapping
        const tierNames = {
            280: 'Standard Seats',
            480: 'Standard+ Seats',
            680: 'Premium Seats',
            880: 'VIP Seats',
            1080: 'VIP+ Seats'
        };

        return this.event.pricing.map(price => {
            const availability = this.availabilityByPrice[price];
            const isSoldOut = availability && availability.available === 0;
            const availableCount = availability ? availability.available : 0;
            
            return `
            <div class="price-option ${price === this.selectedPrice ? 'selected' : ''} ${isSoldOut ? 'sold-out' : ''}
                        border-2 rounded-lg p-4 cursor-pointer hover:border-blue-400 transition
                        ${isSoldOut ? 'opacity-50 cursor-not-allowed border-gray-300 bg-gray-100' : price === this.selectedPrice ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}"
                 data-price="${price}"
                 data-sold-out="${isSoldOut}">
                <div class="text-sm text-gray-600 mb-1">${tierNames[price] || 'Seats'}</div>
                <div class="text-xl font-bold ${isSoldOut ? 'text-gray-400' : 'text-gray-900'}">¥${price}</div>
                ${isSoldOut ? '<div class="text-xs text-red-500 font-semibold mt-1">Sold Out</div>' : availability ? `<div class="text-xs text-green-600 mt-1">${availableCount} left</div>` : ''}
            </div>
        `;
        }).join('');
    }

    async afterRender() {
        // 票档选择事件
        document.querySelectorAll('.price-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const isSoldOut = e.currentTarget.dataset.soldOut === 'true';
                if (isSoldOut) {
                    return; // 已售罄的档次不可选
                }
                
                const price = parseInt(e.currentTarget.dataset.price);
                this.selectedPrice = price;
                
                // 更新UI
                document.querySelectorAll('.price-option').forEach(opt => {
                    if (opt.dataset.soldOut !== 'true') {
                        opt.classList.remove('selected', 'border-blue-500', 'bg-blue-50');
                        opt.classList.add('border-gray-300');
                    }
                });
                e.currentTarget.classList.add('selected', 'border-blue-500', 'bg-blue-50');
                e.currentTarget.classList.remove('border-gray-300');
                
                this.updatePrice();
            });
        });

        // 数量增减事件
        document.getElementById('decreaseQty')?.addEventListener('click', () => {
            if (this.quantity > 1) {
                this.quantity--;
                this.updateQuantityDisplay();
                this.updatePrice();
            }
        });

        document.getElementById('increaseQty')?.addEventListener('click', () => {
            if (this.quantity < 6) {
                this.quantity++;
                this.updateQuantityDisplay();
                this.updatePrice();
            }
        });

        // 立即选座按钮
        document.getElementById('proceedToSeating')?.addEventListener('click', () => {
            // 跳转到选座页面,只带上票档信息
            window.location.hash = `#/booking/${this.eventId}?price=${this.selectedPrice}`;
        });
    }

    updateQuantityDisplay() {
        const qtyDisplay = document.getElementById('quantityDisplay');
        if (qtyDisplay) {
            qtyDisplay.textContent = this.quantity;
        }

        // 更新按钮状态
        const decreaseBtn = document.getElementById('decreaseQty');
        const increaseBtn = document.getElementById('increaseQty');
        
        if (decreaseBtn) {
            if (this.quantity <= 1) {
                decreaseBtn.classList.add('opacity-50', 'cursor-not-allowed');
            } else {
                decreaseBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            }
        }
        
        if (increaseBtn) {
            if (this.quantity >= 6) {
                increaseBtn.classList.add('opacity-50', 'cursor-not-allowed');
            } else {
                increaseBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            }
        }
    }

    updatePrice() {
        const itemPrice = document.getElementById('itemPrice');
        const totalPrice = document.getElementById('totalPrice');
        
        if (itemPrice) {
            itemPrice.textContent = `¥${this.selectedPrice * this.quantity}.00`;
        }
        
        if (totalPrice) {
            totalPrice.innerHTML = `<i class="text-base">￥</i>${(this.selectedPrice * this.quantity).toFixed(2)}`;
        }
        
        // 更新按钮文案
        const proceedBtn = document.getElementById('proceedToSeating');
        if (proceedBtn) {
            proceedBtn.innerHTML = `Select Seats (￥${this.selectedPrice}/ticket)`;
        }
    }
}

const eventDetailPageInstance = new EventDetailPage();

export async function eventDetailPage(params) {
    const content = document.getElementById('content');
    if (!content) {
        console.error('Content element not found');
        return;
    }
    
    try {
        const html = await eventDetailPageInstance.render(params);
        content.innerHTML = html;
        await eventDetailPageInstance.afterRender();
    } catch (error) {
        console.error('Event detail page error:', error);
        content.innerHTML = '<div class="p-8 text-center text-red-500">加载失败,请重试</div>';
    }
}

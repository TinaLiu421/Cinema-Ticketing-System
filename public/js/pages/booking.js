import { router } from '../router.js';
import { app } from '../app.js';

export async function bookingPage(params) {
    const content = document.getElementById('content');
    const eventId = params.id;
    
    // 从URL获取查询参数（只获取推荐票价，不限制数量）
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    const selectedPrice = urlParams.get('price');

    if (!app.getCurrentUser()) {
        router.go('/login');
        return;
    }

    content.innerHTML = '<div class="text-center py-8">Loading...</div>';

    try {
        const [eventResponse, seatsResponse] = await Promise.all([
            fetch(`/api/events/${eventId}`),
            fetch(`/api/bookings/seats/${eventId}`)
        ]);

        const eventData = await eventResponse.json();
        const seatsData = await seatsResponse.json();

        if (!eventResponse.ok || !seatsResponse.ok) {
            throw new Error('Failed to load event or seats');
        }

        renderBookingPage(eventData.event, seatsData, eventId, { selectedPrice });
    } catch (error) {
        console.error('Booking page error:', error);
        content.innerHTML = '<div class="text-center py-8 text-red-600">Failed to load booking page</div>';
    }
}

function renderBookingPage(event, seatsData, eventId, options = {}) {
    const content = document.getElementById('content');
    const selectedSeats = [];
    let totalPrice = 0;
    
    // 从详情页传来的推荐票价
    const { selectedPrice } = options;

    content.innerHTML = `
        <div class="max-w-7xl mx-auto">
            <button onclick="window.location.hash='#/event/${eventId}'" class="mb-6 text-blue-600 hover:text-blue-700 flex items-center font-semibold">
                <span class="mr-2">←</span> Back to Event Details
            </button>
            ${selectedPrice ? `<div class="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-lg shadow-sm">
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                        <span class="font-semibold text-blue-900">Recommended Tier:</span>
                        <span class="text-blue-700 text-xl font-bold ml-2">¥${selectedPrice}</span>
                    </div>
                    <span class="text-gray-600 text-sm">✨ Highlighted seats are in this price tier</span>
                </div>
            </div>` : ''}
            
            <!-- Event Info Card -->
            <div class="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl shadow-2xl p-8 mb-8 text-white">
                <h2 class="text-4xl font-bold mb-4">${event.title}</h2>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 text-lg">
                    <div class="flex items-center">
                        <svg class="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>
                        </svg>
                        <span>${new Date(event.event_date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                    <div class="flex items-center">
                        <svg class="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/>
                        </svg>
                        <span>${event.event_time}</span>
                    </div>
                    <div class="flex items-center">
                        <svg class="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/>
                        </svg>
                        <span>${event.venue}</span>
                    </div>
                </div>
            </div>

            <!-- Main Content -->
            <div class="bg-white rounded-xl shadow-2xl overflow-hidden">
                <!-- Seat Map Section -->
                <div class="p-8">
                    <h3 class="text-2xl font-bold text-gray-800 mb-6">Select Seats</h3>
                    
                    <!-- Seat Map -->
                    <div id="seatMap" class="mb-8"></div>
                    
                    <!-- Legend -->
                    <div class="flex flex-wrap items-center justify-center gap-6 py-6 border-t border-gray-200">
                        <div class="flex items-center gap-2">
                            <div class="w-7 h-7 bg-red-600 border-2 border-red-700 rounded shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">VIP+ Seats (￥1080)</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-7 h-7 bg-amber-500 border-2 border-amber-600 rounded shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">VIP Seats (￥880)</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-7 h-7 bg-purple-500 border-2 border-purple-600 rounded shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">Premium Seats (￥680)</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-7 h-7 bg-blue-500 border-2 border-blue-600 rounded shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">Standard+ Seats (￥480)</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-7 h-7 bg-emerald-500 border-2 border-emerald-600 rounded shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">Standard Seats (￥280)</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-7 h-7 bg-fuchsia-600 border-2 border-fuchsia-700 rounded shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">Selected</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-7 h-7 bg-red-400 border-2 border-red-600 rounded opacity-70 shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">Sold</span>
                        </div>
                    </div>
                </div>

                <!-- Booking Summary Section -->
                <div class="bg-gray-50 border-t border-gray-200 p-8">
                    <div class="max-w-4xl mx-auto">
                        <h3 class="text-2xl font-bold text-gray-800 mb-6">Booking Summary</h3>
                        
                        <div id="selectedSeatsDisplay" class="mb-6 min-h-[80px]">
                            <div class="text-center py-8 text-gray-400">
                                <svg class="w-16 h-16 mx-auto mb-3 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z"/>
                                </svg>
                                <p class="text-lg font-medium">No seats selected</p>
                            </div>
                        </div>

                        <div class="border-t border-gray-300 pt-6">
                            <div class="flex items-center justify-between mb-6">
                                <span class="text-2xl font-bold text-gray-800">Total:</span>
                                <span id="totalPrice" class="text-3xl font-bold text-blue-600">$0.00</span>
                            </div>
                            <div class="flex gap-4">
                                <button id="addToCartBtn" disabled
                                        class="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-lg font-bold py-4 rounded-lg hover:from-amber-600 hover:to-orange-700 transition duration-300 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed shadow-lg transform hover:scale-105 disabled:transform-none flex items-center justify-center gap-2">
                                    🛒 Add to Cart
                                </button>
                                <button id="proceedBtn" disabled
                                        class="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-lg font-bold py-4 rounded-lg hover:from-blue-700 hover:to-blue-800 transition duration-300 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed shadow-lg transform hover:scale-105 disabled:transform-none">
                                    Buy Now →
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div id="tooltip" class="tooltip"></div>
    `;

    renderSeatMap(seatsData, selectedSeats, eventId, updateSummary, selectedPrice);

    function updateSummary() {
        const selectedSeatsDisplay = document.getElementById('selectedSeatsDisplay');
        const totalPriceDisplay = document.getElementById('totalPrice');
        const proceedBtn = document.getElementById('proceedBtn');
        const addToCartBtn = document.getElementById('addToCartBtn');

        if (selectedSeats.length === 0) {
            selectedSeatsDisplay.innerHTML = `
                <div class="text-center py-8 text-gray-400">
                    <svg class="w-16 h-16 mx-auto mb-3 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z"/>
                    </svg>
                    <p class="text-lg font-medium">No seats selected</p>
                </div>
            `;
            totalPriceDisplay.textContent = '$0.00';
            proceedBtn.disabled = true;
            addToCartBtn.disabled = true;
            return;
        }

        totalPrice = selectedSeats.reduce((sum, seat) => sum + parseFloat(seat.base_price), 0);
        selectedSeatsDisplay.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                ${selectedSeats.map(seat => `
                    <div class="bg-white rounded-lg border-2 border-blue-200 p-4 shadow-sm hover:shadow-md transition">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <span class="text-blue-700 font-bold text-lg">${seat.section}</span>
                                </div>
                                <div>
                                    <div class="font-bold text-gray-800">${seat.section} - ${seat.seat_number}</div>
                                    <div class="text-sm text-gray-500">${seat.pricing_tier}</div>
                                </div>
                            </div>
                            <div class="text-right">
                                <div class="text-lg font-bold text-blue-600">$${parseFloat(seat.base_price).toFixed(2)}</div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        totalPriceDisplay.textContent = `$${totalPrice.toFixed(2)}`;
        proceedBtn.disabled = false;
        addToCartBtn.disabled = false;
    }

    // 添加到购物车
    document.getElementById('addToCartBtn').addEventListener('click', async () => {
        try {
            const seats = selectedSeats.map(seat => ({
                seat_id: seat._id || seat.id,  // 添加座位ID
                tier: seat.pricing_tier,
                row: seat.section,
                seat: seat.seat_number,
                price: parseFloat(seat.base_price)
            }));

            const response = await fetch('/api/cart/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eventId: eventId,
                    seats: seats,
                    totalPrice: totalPrice
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to add to cart');
            }

            // 更新购物车徽章
            updateCartBadge();

            // 显示成功消息和跳转按钮
            const btn = document.getElementById('addToCartBtn');
            const originalText = btn.innerHTML;
            btn.innerHTML = '✓ Added to Cart!';
            btn.classList.add('!bg-green-600');
            
            // 创建"去购物车"按钮
            const cartButtonContainer = document.createElement('div');
            cartButtonContainer.id = 'goToCartContainer';
            cartButtonContainer.className = 'mt-4 text-center';
            cartButtonContainer.innerHTML = `
                <button id="goToCartBtn" class="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl hover:from-blue-600 hover:to-blue-800 transition-all shadow-lg font-bold">
                    🛒 Go to Cart & Checkout
                </button>
            `;
            
            // 插入到按钮容器后面
            const buttonParent = btn.parentElement.parentElement;
            const existingCartButton = document.getElementById('goToCartContainer');
            if (!existingCartButton) {
                buttonParent.appendChild(cartButtonContainer);
                
                // 添加点击事件
                document.getElementById('goToCartBtn').addEventListener('click', () => {
                    window.location.hash = '#/cart';
                });
            }
            
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.classList.remove('!bg-green-600');
            }, 2000);

        } catch (error) {
            alert('Failed to add to cart: ' + error.message);
        }
    });

    // 立即购买
    document.getElementById('proceedBtn').addEventListener('click', () => {
        sessionStorage.setItem('bookingData', JSON.stringify({
            eventId,
            eventTitle: event.title,
            selectedSeats,
            totalPrice
        }));
        router.go('/payment');
    });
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

function renderSeatMap(seatsData, selectedSeats, eventId, updateCallback, recommendedPrice) {
    const seatMap = document.getElementById('seatMap');
    const tooltip = document.getElementById('tooltip');

    const seats = seatsData.seats;
    const bookedSeats = seatsData.bookedSeats;

    const sections = {};
    seats.forEach(seat => {
        if (!sections[seat.section]) {
            sections[seat.section] = [];
        }
        sections[seat.section].push(seat);
    });

    const svgWidth = 1400;
    const svgHeight = 1300;

    let svgContent = `
        <svg width="100%" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}" class="mx-auto bg-gradient-to-b from-gray-50 to-gray-100 rounded-xl shadow-inner" preserveAspectRatio="xMidYMin meet">
            <defs>
                <linearGradient id="stageGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style="stop-color:#1e293b;stop-opacity:1" />
                    <stop offset="50%" style="stop-color:#334155;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#475569;stop-opacity:1" />
                </linearGradient>
                <linearGradient id="curtainGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" style="stop-color:#b91c1c;stop-opacity:0.3" />
                    <stop offset="50%" style="stop-color:#dc2626;stop-opacity:0.6" />
                    <stop offset="100%" style="stop-color:#b91c1c;stop-opacity:0.3" />
                </linearGradient>
            </defs>
            
            <rect x="250" y="30" width="900" height="140" fill="url(#stageGradient)" rx="15" stroke="#1e293b" stroke-width="3" filter="drop-shadow(0 8px 12px rgba(0,0,0,0.3))"/>
            <text x="700" y="110" text-anchor="middle" font-size="48" font-weight="bold" fill="#f1f5f9" letter-spacing="16" font-family="Arial">STAGE</text>
            <rect x="250" y="175" width="900" height="8" fill="url(#curtainGradient)" rx="4" opacity="0.8"/>
            <line x1="220" y1="190" x2="1180" y2="190" stroke="#d97706" stroke-width="2" stroke-dasharray="15,8" opacity="0.6"/>
    `;

    const seatSize = 32;
    const baseSeatSpacing = 42;
    const rowSpacing = 48;

    // 根据票价等级定义颜色（五档）
    const tierColors = {
        'VIP+': '#dc2626',       // 红色 - 超级VIP (1080元)
        'VIP': '#f59e0b',        // 金色 - VIP (880元)
        'Premium': '#8b5cf6',    // 紫色 - Premium (680元)
        'Standard+': '#3b82f6',  // 蓝色 - 优选 (480元)
        'Standard': '#10b981'    // 绿色 - Standard (280元)
    };

    // 按区域和行号组织座位
    const seatsByRow = {};
    const sortedSections = Object.keys(sections).sort();
    
    sortedSections.forEach(section => {
        sections[section].forEach(seat => {
            const rowKey = `${section}-${seat.row_number}`;
            if (!seatsByRow[rowKey]) {
                seatsByRow[rowKey] = {
                    section: section,
                    rowNum: seat.row_number,
                    seats: []
                };
            }
            seatsByRow[rowKey].seats.push(seat);
        });
    });

    // 在每一行内按座位编号排序
    Object.values(seatsByRow).forEach(row => {
        row.seats.sort((a, b) => {
            // 提取座位编号中的数字部分进行排序
            const numA = parseInt(a.seat_number.replace(/[^0-9]/g, ''));
            const numB = parseInt(b.seat_number.replace(/[^0-9]/g, ''));
            return numA - numB;
        });
    });

    // 按区域和行号排序
    const sortedRows = Object.values(seatsByRow).sort((a, b) => {
        if (a.section !== b.section) return a.section.localeCompare(b.section);
        return parseInt(a.rowNum) - parseInt(b.rowNum);
    });

    let yOffset = 280;
    let globalRowNumber = 1;
    
    sortedRows.forEach((rowData, rowIndex) => {
        const seatsInRow = rowData.seats.length;
        const y = yOffset + rowIndex * rowSpacing;
        const spreadFactor = 1 + (rowIndex * 0.05);
        const adjustedSpacing = baseSeatSpacing * spreadFactor;
        const adjustedRowWidth = seatsInRow * adjustedSpacing;
        const adjustedXStart = (svgWidth - adjustedRowWidth) / 2;

        // 添加行号标签
        svgContent += `
            <text x="${adjustedXStart - 40}\" y=\"${y + 6}\" font-size=\"14\" fill=\"#6b7280\" font-weight=\"600\" font-family=\"Arial\">${globalRowNumber}</text>
            <text x="${adjustedXStart + adjustedRowWidth + 30}\" y=\"${y + 6}\" font-size=\"14\" fill=\"#6b7280\" font-weight=\"600\" font-family=\"Arial\">${globalRowNumber}</text>
        `;
        globalRowNumber++;

        // 渲染该行的每个座位
        rowData.seats.forEach((seat, seatIndexInRow) => {
            const x = adjustedXStart + seatIndexInRow * adjustedSpacing + adjustedSpacing / 2;
            const seatId = seat._id || seat.id;
            const isBooked = bookedSeats[seatId];
            const isSelected = selectedSeats.some(s => (s._id || s.id) === seatId);

            // 根据票价等级选择颜色
            const tierColor = tierColors[seat.pricing_tier] || tierColors['Standard'];
            const isRecommended = recommendedPrice && seat.base_price == recommendedPrice;
            let fillColor = tierColor;
            let strokeColor = tierColor;
            let strokeWidth = 2;
            
            if (isBooked) {
                fillColor = '#f87171';
                strokeColor = '#dc2626';
            } else if (isSelected) {
                fillColor = '#c026d3';  // 品红色
                strokeColor = '#a21caf';
                strokeWidth = 3;
            } else if (isRecommended) {
                // 推荐价位座位加上脉冲动画效果
                strokeWidth = 3;
            }

            // 提取座位编号（从 "A1" 提取 "1"，从 "A-1" 也提取 "1"）
            let seatNumber = seat.seat_number || '';
            if (seatNumber) {
                // 尝试用 '-' 分割
                if (seatNumber.includes('-')) {
                    seatNumber = seatNumber.split('-')[1];
                } else {
                    // 否则移除字母部分，只保留数字
                    seatNumber = seatNumber.replace(/[A-Z]/g, '');
                }
            }

            svgContent += `
                <rect x="${x - seatSize/2}" y="${y - seatSize/2}" width="${seatSize}" height="${seatSize}" rx="6"
                        fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}"
                        class="seat ${isBooked ? 'booked' : isSelected ? 'selected' : isRecommended ? 'recommended' : 'available'}"
                        data-seat-id="${seatId}"
                        data-tier-color="${tierColor}"
                        data-pricing-tier="${seat.pricing_tier}"
                        data-seat-info='${JSON.stringify(seat).replace(/'/g, "&apos;")}'
                        style="cursor: ${isBooked ? 'not-allowed' : 'pointer'}; transition: all 0.2s ease; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.25));"></rect>
                <text x="${x}" y="${y + 6}" text-anchor="middle" font-size="13" fill="white" pointer-events="none" font-weight="bold" font-family="Arial" style="text-shadow: 0 1px 2px rgba(0,0,0,0.3);">${seatNumber}</text>
            `;
        });
    });

    svgContent += '</svg>';
    seatMap.innerHTML = svgContent;

    let tooltipTimeout = null;
    
    seatMap.addEventListener('click', function(e) {
        const seatElement = e.target.closest('.seat');
        if (!seatElement || seatElement.classList.contains('booked')) return;

        const seatInfo = JSON.parse(seatElement.getAttribute('data-seat-info'));
        const seatId = seatElement.getAttribute('data-seat-id');
        const tierColor = seatElement.getAttribute('data-tier-color');

        if (seatElement.classList.contains('selected')) {
            // 取消选择
            seatElement.classList.remove('selected');
            seatElement.classList.add('available');
            seatElement.setAttribute('fill', tierColor);
            seatElement.setAttribute('stroke', tierColor);
            seatElement.setAttribute('stroke-width', '2');
            const index = selectedSeats.findIndex(s => (s._id || s.id) === seatId);
            if (index > -1) selectedSeats.splice(index, 1);
        } else {
            // 检查是否已达到6张限制
            if (selectedSeats.length >= 6) {
                alert('Maximum 6 seats per order!');
                return;
            }
            
            seatElement.classList.remove('available');
            seatElement.classList.add('selected');
            seatElement.setAttribute('fill', '#c026d3');  // 品红色
            seatElement.setAttribute('stroke', '#a21caf');
            seatElement.setAttribute('stroke-width', '3');
            selectedSeats.push(seatInfo);
        }

        updateCallback();
    });

    seatMap.addEventListener('mousemove', function(e) {
        if (tooltipTimeout) clearTimeout(tooltipTimeout);
        
        tooltipTimeout = setTimeout(() => {
            const seatElement = e.target.closest('.seat');
            if (!seatElement) {
                tooltip.style.display = 'none';
                return;
            }

            const seatInfo = JSON.parse(seatElement.getAttribute('data-seat-info'));
            const isBooked = seatElement.classList.contains('booked');
            
            let tooltipText = `<div class="font-bold text-base mb-1">${seatInfo.section}区 - ${seatInfo.seat_number}</div>`;
            tooltipText += `<div class="text-sm mt-1">价格: <span class="font-bold text-yellow-300">$${parseFloat(seatInfo.base_price).toFixed(2)}</span></div>`;
            tooltipText += `<div class="text-sm">等级: ${seatInfo.pricing_tier}</div>`;
            tooltipText += `<div class="text-sm mt-1 font-semibold">${isBooked ? '<span style="color: #f87171;">● 已售出</span>' : '<span style="color: #34d399;">● 可选</span>'}</div>`;

            tooltip.innerHTML = tooltipText;
            tooltip.style.display = 'block';
            tooltip.style.left = (e.pageX + 15) + 'px';
            tooltip.style.top = (e.pageY + 15) + 'px';
        }, 50);
    });

    seatMap.addEventListener('mouseleave', function() {
        if (tooltipTimeout) clearTimeout(tooltipTimeout);
        tooltip.style.display = 'none';
    });
}

import { router } from '../router.js';
import { app } from '../app.js';

export async function bookingPage(params) {
    const content = document.getElementById('content');
    const eventId = params.id;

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

        renderBookingPage(eventData.event, seatsData, eventId);
    } catch (error) {
        console.error('Booking page error:', error);
        content.innerHTML = '<div class="text-center py-8 text-red-600">Failed to load booking page</div>';
    }
}

function renderBookingPage(event, seatsData, eventId) {
    const content = document.getElementById('content');
    const selectedSeats = [];
    let totalPrice = 0;

    content.innerHTML = `
        <div class="max-w-7xl mx-auto">
            <button onclick="window.history.back()" class="mb-6 text-blue-600 hover:text-blue-700 flex items-center font-semibold">
                <span class="mr-2">←</span> 返回活动列表
            </button>
            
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
                    <h3 class="text-2xl font-bold text-gray-800 mb-6">选择座位</h3>
                    
                    <!-- Seat Map -->
                    <div id="seatMap" class="mb-8"></div>
                    
                    <!-- Legend -->
                    <div class="flex flex-wrap items-center justify-center gap-8 py-6 border-t border-gray-200">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 bg-green-500 border-2 border-green-700 rounded-md shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">可选</span>
                        </div>
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 bg-blue-500 border-2 border-blue-700 rounded-md shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">已选</span>
                        </div>
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 bg-red-400 border-2 border-red-600 rounded-md opacity-70 shadow-sm"></div>
                            <span class="text-sm font-semibold text-gray-700">已售</span>
                        </div>
                    </div>
                </div>

                <!-- Booking Summary Section -->
                <div class="bg-gray-50 border-t border-gray-200 p-8">
                    <div class="max-w-4xl mx-auto">
                        <h3 class="text-2xl font-bold text-gray-800 mb-6">订票摘要</h3>
                        
                        <div id="selectedSeatsDisplay" class="mb-6 min-h-[80px]">
                            <div class="text-center py-8 text-gray-400">
                                <svg class="w-16 h-16 mx-auto mb-3 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z"/>
                                </svg>
                                <p class="text-lg font-medium">尚未选择座位</p>
                            </div>
                        </div>

                        <div class="border-t border-gray-300 pt-6">
                            <div class="flex items-center justify-between mb-6">
                                <span class="text-2xl font-bold text-gray-800">总计:</span>
                                <span id="totalPrice" class="text-3xl font-bold text-blue-600">$0.00</span>
                            </div>
                            <button id="proceedBtn" disabled
                                    class="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white text-lg font-bold py-4 rounded-lg hover:from-blue-700 hover:to-blue-800 transition duration-300 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed shadow-lg transform hover:scale-105 disabled:transform-none">
                                下一步
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div id="tooltip" class="tooltip"></div>
    `;

    renderSeatMap(seatsData, selectedSeats, eventId, updateSummary);

    function updateSummary() {
        const selectedSeatsDisplay = document.getElementById('selectedSeatsDisplay');
        const totalPriceDisplay = document.getElementById('totalPrice');
        const proceedBtn = document.getElementById('proceedBtn');

        if (selectedSeats.length === 0) {
            selectedSeatsDisplay.innerHTML = `
                <div class="text-center py-8 text-gray-400">
                    <svg class="w-16 h-16 mx-auto mb-3 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z"/>
                    </svg>
                    <p class="text-lg font-medium">尚未选择座位</p>
                </div>
            `;
            totalPriceDisplay.textContent = '$0.00';
            proceedBtn.disabled = true;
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
    }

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

function renderSeatMap(seatsData, selectedSeats, eventId, updateCallback) {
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

    const svgWidth = 1200;
    const svgHeight = 950;

    let svgContent = `
        <svg width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}" class="mx-auto bg-gradient-to-b from-gray-50 to-gray-100 rounded-xl shadow-inner">
            <!-- Stage Gradient -->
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
            
            <!-- Stage Platform -->
            <rect x="150" y="30" width="900" height="140" fill="url(#stageGradient)" rx="15" stroke="#1e293b" stroke-width="3" filter="drop-shadow(0 8px 12px rgba(0,0,0,0.3))"/>
            
            <!-- Stage Text -->
            <text x="600" y="110" text-anchor="middle" font-size="48" font-weight="bold" fill="#f1f5f9" letter-spacing="16" font-family="Arial">
                STAGE
            </text>
            
            <!-- Curtain -->
            <rect x="150" y="175" width="900" height="8" fill="url(#curtainGradient)" rx="4" opacity="0.8"/>
            <line x1="120" y1="190" x2="1080" y2="190" stroke="#d97706" stroke-width="2" stroke-dasharray="15,8" opacity="0.6"/>
    `;

    const seatRadius = 14;
    const baseSeatSpacing = 36;
    const rowSpacing = 42;

    let yOffset = 250;
    const sortedSections = Object.keys(sections).sort();
    
    // 定义每个区域的排列方式：每排座位数（与数据库一致）
    const sectionLayouts = {
        'A': [8, 8, 10, 12, 14, 14, 14],           // 7排，前排VIP
        'B': [9, 9, 11, 12, 14, 14, 15],           // 7排
        'C': [10, 12, 15, 15, 15, 15, 15],         // 7排
        'D': [12, 14, 15, 15, 15, 15, 15]          // 7排，最多座位
    };
    
    sortedSections.forEach((section, sectionIndex) => {
        const sectionSeats = sections[section];
        const layout = sectionLayouts[section] || [10, 10, 10, 10, 10];
        
        // Section Label with modern design
        const sectionColors = {
            'A': '#3b82f6',
            'B': '#8b5cf6', 
            'C': '#ec4899',
            'D': '#f59e0b'
        };
        const sectionColor = sectionColors[section] || '#3b82f6';
        
        svgContent += `
            <rect x="50" y="${yOffset - 22}" width="65" height="50" fill="${sectionColor}" stroke="${sectionColor}" stroke-width="2" rx="12" filter="drop-shadow(0 3px 6px rgba(0,0,0,0.2))"/>
            <text x="82" y="${yOffset + 12}" text-anchor="middle" font-size="28" font-weight="bold" fill="white" font-family="Arial">${section}</text>
        `;

        let seatIndex = 0;
        layout.forEach((seatsInRow, rowIndex) => {
            // 计算这一排的座位间距和起始位置，使其呈扇形
            const y = yOffset + rowIndex * rowSpacing;
            
            // 为了呈现扇形效果，后排稍微宽一些
            const spreadFactor = 1 + (rowIndex * 0.08);
            const adjustedSpacing = baseSeatSpacing * spreadFactor;
            const adjustedRowWidth = seatsInRow * adjustedSpacing;
            const adjustedXStart = (svgWidth - adjustedRowWidth) / 2;

            for (let i = 0; i < seatsInRow && seatIndex < sectionSeats.length; i++, seatIndex++) {
                const seat = sectionSeats[seatIndex];
                const x = adjustedXStart + i * adjustedSpacing + adjustedSpacing / 2;

                const seatId = seat._id || seat.id;
                const isBooked = bookedSeats[seatId];
                const isSelected = selectedSeats.some(s => (s._id || s.id) === seatId);

                let seatClass = 'available';
                if (isBooked) seatClass = 'booked';
                else if (isSelected) seatClass = 'selected';

                // Seat circle with number
                svgContent += `
                    <circle cx="${x}" cy="${y}" r="${seatRadius}"
                            class="seat ${seatClass}"
                            data-seat-id="${seatId}"
                            data-seat-info='${JSON.stringify(seat).replace(/'/g, "&apos;")}'
                            style="filter: drop-shadow(0 3px 6px rgba(0,0,0,0.15));"></circle>
                    <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="11" fill="white" pointer-events="none" font-weight="bold" font-family="Arial">${seat.seat_number.replace(section, '')}</text>
                `;
            }
        });

        yOffset += layout.length * rowSpacing + 45;
    });

    svgContent += '</svg>';
    seatMap.innerHTML = svgContent;

    // Event handlers with debounce
    let tooltipTimeout = null;
    
    seatMap.addEventListener('click', function(e) {
        const seatElement = e.target.closest('.seat');
        if (!seatElement || seatElement.classList.contains('booked')) return;

        const seatInfo = JSON.parse(seatElement.getAttribute('data-seat-info'));
        const seatId = seatElement.getAttribute('data-seat-id');

        if (seatElement.classList.contains('selected')) {
            seatElement.classList.remove('selected');
            seatElement.classList.add('available');
            const index = selectedSeats.findIndex(s => (s._id || s.id) === seatId);
            if (index > -1) selectedSeats.splice(index, 1);
        } else {
            seatElement.classList.remove('available');
            seatElement.classList.add('selected');
            selectedSeats.push(seatInfo);
        }

        updateCallback();
    });

    seatMap.addEventListener('mousemove', function(e) {
        if (tooltipTimeout) {
            clearTimeout(tooltipTimeout);
        }
        
        tooltipTimeout = setTimeout(() => {
            const seatElement = e.target.closest('.seat');
            if (!seatElement) {
                tooltip.style.display = 'none';
                return;
            }

            const seatInfo = JSON.parse(seatElement.getAttribute('data-seat-info'));
            const isBooked = seatElement.classList.contains('booked');
            
            let tooltipText = `<div class="font-bold text-base mb-1">${seatInfo.section} - ${seatInfo.seat_number}</div>`;
            tooltipText += `<div class="text-sm mt-1">价格: <span class="font-bold text-yellow-300">$${parseFloat(seatInfo.base_price).toFixed(2)}</span></div>`;
            tooltipText += `<div class="text-sm">等级: ${seatInfo.pricing_tier}</div>`;
            if (isBooked) {
                tooltipText += `<div class="text-sm mt-1 text-red-400 font-semibold">● 已售出</div>`;
            } else {
                tooltipText += `<div class="text-sm mt-1 text-green-400 font-semibold">● 可选</div>`;
            }

            tooltip.innerHTML = tooltipText;
            tooltip.style.display = 'block';
            tooltip.style.left = (e.pageX + 15) + 'px';
            tooltip.style.top = (e.pageY + 15) + 'px';
        }, 50);
    });

    seatMap.addEventListener('mouseleave', function(e) {
        if (tooltipTimeout) {
            clearTimeout(tooltipTimeout);
        }
        tooltip.style.display = 'none';
    });
}

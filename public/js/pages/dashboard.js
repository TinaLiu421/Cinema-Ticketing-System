import { router } from '../router.js';

export async function dashboardPage() {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50 to-orange-50 -m-8 p-8">
            <div class="max-w-7xl mx-auto">
                <div class="mb-8 text-center">
                    <h2 class="text-5xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-3">Upcoming Shows</h2>
                    <p class="text-gray-600 text-lg">Classical Performances</p>
                </div>
                
                <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 mb-8 border border-amber-100">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="relative">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <svg class="h-5 w-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                                </svg>
                            </div>
                            <input type="text" id="searchInput" placeholder="Search events..."
                                   class="w-full pl-10 px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                            <div id="suggestions" class="autocomplete-suggestions hidden"></div>
                        </div>
                        <div>
                            <input type="date" id="dateFilter"
                                   class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                        </div>
                        <div>
                            <input type="text" id="venueFilter" placeholder="Filter by venue..."
                                   class="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition">
                        </div>
                    </div>
                    <div class="mt-4 flex gap-3">
                        <button id="searchBtn" class="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-8 py-3 rounded-xl hover:from-amber-600 hover:to-orange-700 transition duration-200 font-semibold shadow-lg transform hover:scale-105">
                            🔍 Search
                        </button>
                        <button id="clearBtn" class="bg-gray-500 text-white px-8 py-3 rounded-xl hover:bg-gray-600 transition duration-200 font-semibold shadow-lg">
                            Clear Filters
                        </button>
                    </div>
                </div>
                <div id="eventsGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"></div>
            </div>
        </div>
    `;

    const searchInput = document.getElementById('searchInput');
    const suggestionsDiv = document.getElementById('suggestions');
    const dateFilter = document.getElementById('dateFilter');
    const venueFilter = document.getElementById('venueFilter');
    const searchBtn = document.getElementById('searchBtn');
    const clearBtn = document.getElementById('clearBtn');

    let suggestionTimeout;
    searchInput.addEventListener('input', async (e) => {
        clearTimeout(suggestionTimeout);
        const query = e.target.value;
        if (query.length < 2) {
            suggestionsDiv.classList.add('hidden');
            return;
        }
        suggestionTimeout = setTimeout(async () => {
            try {
                const response = await fetch(`/api/events/search-suggestions?query=${encodeURIComponent(query)}`);
                const data = await response.json();
                if (data.suggestions.length > 0) {
                    suggestionsDiv.innerHTML = data.suggestions.map(s =>
                        `<div class="autocomplete-suggestion">${s}</div>`
                    ).join('');
                    suggestionsDiv.classList.remove('hidden');
                    suggestionsDiv.querySelectorAll('.autocomplete-suggestion').forEach(item => {
                        item.addEventListener('click', () => {
                            searchInput.value = item.textContent;
                            suggestionsDiv.classList.add('hidden');
                            loadEvents();
                        });
                    });
                } else {
                    suggestionsDiv.classList.add('hidden');
                }
            } catch (error) {
                console.error('Suggestions error:', error);
            }
        }, 300);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#searchInput') && !e.target.closest('#suggestions')) {
            suggestionsDiv.classList.add('hidden');
        }
    });

    searchBtn.addEventListener('click', loadEvents);
    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        dateFilter.value = '';
        venueFilter.value = '';
        loadEvents();
    });

    async function loadEvents() {
        try {
            const params = new URLSearchParams();
            if (searchInput.value) params.append('search', searchInput.value);
            if (dateFilter.value) params.append('date', dateFilter.value);
            if (venueFilter.value) params.append('venue', venueFilter.value);

            const response = await fetch(`/api/events?${params.toString()}`);
            const data = await response.json();
            renderEvents(data.events);
        } catch (error) {
            console.error('Load events error:', error);
        }
    }

    function renderEvents(events) {
        const eventsGrid = document.getElementById('eventsGrid');
        if (events.length === 0) {
            eventsGrid.innerHTML = '<div class="col-span-full text-center py-16"><div class="text-6xl mb-4">🎭</div><p class="text-gray-500 text-lg">No events found</p></div>';
            return;
        }
        eventsGrid.innerHTML = events.map(event => {
            const eventId = event._id || event.id;
            // 根据活动类型选择不同的背景图片
            let imageStyle = '';
            const title = event.title.toLowerCase();
            
            if (title.includes('symphony') || title.includes('orchestra')) {
                imageStyle = 'background: linear-gradient(135deg, rgba(30,58,138,0.9), rgba(30,64,175,0.8)), url(https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&q=80); background-size: cover; background-position: center;';
            } else if (title.includes('chamber')) {
                imageStyle = 'background: linear-gradient(135deg, rgba(91,33,182,0.9), rgba(109,40,217,0.8)), url(https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=800&q=80); background-size: cover; background-position: center;';
            } else if (title.includes('piano') || title.includes('recital')) {
                imageStyle = 'background: linear-gradient(135deg, rgba(17,24,39,0.9), rgba(55,65,81,0.8)), url(https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=800&q=80); background-size: cover; background-position: center;';
            } else {
                imageStyle = 'background: linear-gradient(135deg, rgba(79,70,229,0.9), rgba(99,102,241,0.8)), url(https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800&q=80); background-size: cover; background-position: center;';
            }
            
            return `
            <div class="bg-white rounded-2xl shadow-lg overflow-hidden event-card cursor-pointer transform transition duration-300 hover:scale-105 hover:shadow-2xl border border-amber-100" onclick="window.location.hash='#/event/${eventId}'">
                <div class="w-full h-56 flex items-center justify-center relative" style="${imageStyle}">
                    <div class="absolute inset-0 flex items-center justify-center">
                        <span class="text-white text-7xl opacity-90 drop-shadow-2xl">🎼</span>
                    </div>
                </div>
                <div class="p-6 bg-gradient-to-b from-white to-amber-50">
                    <h3 class="text-xl font-bold text-gray-800 mb-2 line-clamp-1">${event.title}</h3>
                    <p class="text-gray-600 mb-4 line-clamp-2 text-sm">${event.description || 'Experience an unforgettable musical performance'}</p>
                    <div class="space-y-2 text-sm text-gray-600">
                        <p class="flex items-center">
                            <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>
                            </svg>
                            ${new Date(event.event_date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                        <p class="flex items-center">
                            <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/>
                            </svg>
                            ${event.event_time}
                        </p>
                        <p class="flex items-center">
                            <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/>
                            </svg>
                            ${event.venue}
                        </p>
                    </div>
                    <button onclick="window.location.hash='#/event/${eventId}'" class="mt-4 w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white py-3 rounded-xl hover:from-amber-600 hover:to-orange-700 transition duration-200 font-bold shadow-lg transform hover:scale-105">
                        🎫 Book Now
                    </button>
                </div>
            </div>
        `;
        }).join('');
    }

    loadEvents();
}

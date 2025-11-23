// API Configuration
const API_URL = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false';

// Mock Data (Fail-Safe)
const MOCK_DATA = [
    {
        id: 'bitcoin',
        name: 'Bitcoin',
        symbol: 'btc',
        image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
        current_price: 95234.50,
        price_change_percentage_24h: 2.45,
        market_cap_rank: 1
    },
    {
        id: 'ethereum',
        name: 'Ethereum',
        symbol: 'eth',
        image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
        current_price: 3245.78,
        price_change_percentage_24h: -1.23,
        market_cap_rank: 2
    },
    {
        id: 'tether',
        name: 'Tether',
        symbol: 'usdt',
        image: 'https://assets.coingecko.com/coins/images/325/large/Tether.png',
        current_price: 1.00,
        price_change_percentage_24h: 0.01,
        market_cap_rank: 3
    },
    {
        id: 'binancecoin',
        name: 'BNB',
        symbol: 'bnb',
        image: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
        current_price: 585.32,
        price_change_percentage_24h: 3.67,
        market_cap_rank: 4
    },
    {
        id: 'solana',
        name: 'Solana',
        symbol: 'sol',
        image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
        current_price: 142.89,
        price_change_percentage_24h: -0.89,
        market_cap_rank: 5
    }
];

// DOM Elements
const cryptoTable = document.getElementById('cryptoTable');
const refreshBtn = document.getElementById('refreshBtn');
const refreshIcon = document.getElementById('refreshIcon');
const loading = document.getElementById('loading');
const error = document.getElementById('error');

// Fetch crypto data from CoinGecko API with fail-safe to mock data
async function fetchCryptoData() {
    try {
        // Show loading state
        loading.classList.remove('hidden');
        error.classList.add('hidden');
        cryptoTable.innerHTML = '';
        refreshIcon.classList.add('animate-spin');

        // Fetch data from CoinGecko API
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Debug: Log data to console
        console.log(data);

        // Hide loading state
        loading.classList.add('hidden');
        refreshIcon.classList.remove('animate-spin');

        // Display data
        displayCryptoData(data);
    } catch (err) {
        console.error('Error fetching crypto data:', err);
        console.log('Using mock data as fallback');
        
        // Hide loading state
        loading.classList.add('hidden');
        error.classList.add('hidden');
        refreshIcon.classList.remove('animate-spin');

        // Use mock data as fail-safe (no alert shown)
        displayCryptoData(MOCK_DATA);
    }
}

// Display crypto data in the table
function displayCryptoData(data) {
    cryptoTable.innerHTML = '';

    data.forEach((coin, index) => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-slate-700/50 transition-colors';

        // Rank (CoinGecko provides market_cap_rank)
        const rankCell = document.createElement('td');
        rankCell.className = 'px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-300';
        rankCell.textContent = `#${coin.market_cap_rank || index + 1}`;

        // Coin Logo & Name
        const coinCell = document.createElement('td');
        coinCell.className = 'px-6 py-4 whitespace-nowrap';
        coinCell.innerHTML = `
            <div class="flex items-center gap-3">
                <img src="${coin.image}" 
                     alt="${coin.name}" 
                     class="w-8 h-8 rounded-full"
                     onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'32\' height=\'32\'%3E%3Crect fill=\'%236366f1\' width=\'32\' height=\'32\'/%3E%3Ctext fill=\'white\' x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' font-size=\'14\'%3E${coin.symbol.charAt(0).toUpperCase()}%3C/text%3E%3C/svg%3E'">
                <div>
                    <div class="text-sm font-semibold text-white">${coin.name}</div>
                    <div class="text-xs text-slate-400 uppercase">${coin.symbol}</div>
                </div>
            </div>
        `;

        // Price (CoinGecko provides current_price as number)
        const priceCell = document.createElement('td');
        priceCell.className = 'px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-white';
        priceCell.textContent = formatPrice(coin.current_price);

        // 24h Change (CoinGecko provides price_change_percentage_24h as number)
        const changeValue = coin.price_change_percentage_24h || 0;
        const changeCell = document.createElement('td');
        changeCell.className = `px-6 py-4 whitespace-nowrap text-sm text-right font-semibold ${
            changeValue >= 0 ? 'text-green-400' : 'text-red-400'
        }`;
        const changeSymbol = changeValue >= 0 ? '+' : '';
        changeCell.innerHTML = `
            <div class="flex items-center justify-end gap-1">
                ${changeValue >= 0 ? 
                    '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>' :
                    '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>'
                }
                <span>${changeSymbol}${changeValue.toFixed(2)}%</span>
            </div>
        `;

        // Append cells to row
        row.appendChild(rankCell);
        row.appendChild(coinCell);
        row.appendChild(priceCell);
        row.appendChild(changeCell);

        // Append row to table
        cryptoTable.appendChild(row);
    });
}

// Format price with commas and dollar sign (always 2 decimal places)
function formatPrice(price) {
    return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Event Listeners
refreshBtn.addEventListener('click', fetchCryptoData);

// Initial load
fetchCryptoData();

// Auto-refresh every 30 seconds (optional)
// setInterval(fetchCryptoData, 30000);


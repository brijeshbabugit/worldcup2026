// --- Configuration ---
const GOOGLE_SHEET_ID = '1vgi0F6iFLq2ACUHknp7_bF2-NxE6gxhY'; 
const CSV_URL = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/export?format=csv`;
const SHEET_WEB_URL = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}`;

// --- Mock Data (Fallback if fetch fails) ---
const MOCK_LEADERBOARD = [
    { rank: 1, name: "SVP", points: 179.87, wonPredictions: 8, totalPredictions: 19 },
    { rank: 2, name: "Satheesh", points: 80.67, wonPredictions: 6, totalPredictions: 15 },
    { rank: 3, name: "Brijesh", points: 65.11, wonPredictions: 9, totalPredictions: 19 },
    { rank: 4, name: "Sheeba", points: 33.68, wonPredictions: 10, totalPredictions: 19 },
    { rank: 5, name: "Biju", points: 21.14, wonPredictions: 2, totalPredictions: 2 },
    { rank: 6, name: "Arun", points: 18.57, wonPredictions: 7, totalPredictions: 17 },
    { rank: 7, name: "jayasree", points: -2.75, wonPredictions: 9, totalPredictions: 19 },
    { rank: 8, name: "Suma", points: -2.98, wonPredictions: 4, totalPredictions: 6 },
    { rank: 9, name: "Balan", points: -15.56, wonPredictions: 4, totalPredictions: 18 },
    { rank: 10, name: "Adarsh", points: -42.86, wonPredictions: 1, totalPredictions: 4 },
    { rank: 11, name: "Vinayachandran", points: -60.00, wonPredictions: 1, totalPredictions: 5 },
    { rank: 12, name: "Vinod", points: -111.32, wonPredictions: 8, totalPredictions: 19 },
    { rank: 13, name: "Shejil", points: -128.46, wonPredictions: 7, totalPredictions: 18 },
    { rank: 14, name: "Rejani", points: -235.13, wonPredictions: 5, totalPredictions: 18 }
];

let leaderboardData = [];

// --- Initialize Lucide Icons ---
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initApp();
});

function initApp() {
    initNavigation();
    initCountdown();
    initLeaderboard();
    initContactForm();
}

// --- Mobile Navigation Drawer ---
function initNavigation() {
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    const mobileClose = document.querySelector('.mobile-drawer-close');
    const drawer = document.querySelector('.mobile-drawer');
    const drawerLinks = document.querySelectorAll('.mobile-link');

    const openDrawer = () => drawer.classList.add('open');
    const closeDrawer = () => drawer.classList.remove('open');

    mobileToggle.addEventListener('click', openDrawer);
    mobileClose.addEventListener('click', closeDrawer);
    drawerLinks.forEach(link => link.addEventListener('click', closeDrawer));
}

// --- Next Match Countdown ---
function initCountdown() {
    const daysEl = document.getElementById('days');
    if (!daysEl) return; // Countdown elements not present, exit cleanly

    const matchDate = new Date('2026-06-20T20:00:00Z').getTime();

    const updateTimer = () => {
        const now = new Date().getTime();
        const distance = matchDate - now;

        if (distance < 0) {
            const container = document.querySelector('.countdown-container');
            if (container) {
                container.innerHTML = `
                    <div style="grid-column: span 4; font-family: var(--font-heading); font-weight:700; color: var(--color-gold); font-size:1.25rem;">
                        MATCH IN PROGRESS / FINISHED
                    </div>
                `;
            }
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        daysEl.textContent = String(days).padStart(2, '0');
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
    };

    updateTimer();
    setInterval(updateTimer, 1000);
}

// --- Leaderboard Integration ---
async function initLeaderboard() {
    const table = document.getElementById('leaderboard-table');
    const loading = document.getElementById('loading-state');
    const errorState = document.getElementById('error-state');
    const retryBtn = document.getElementById('retry-btn');
    const searchInput = document.getElementById('player-search');
    const sheetLink = document.getElementById('sheet-link');

    sheetLink.href = SHEET_WEB_URL;

    const loadData = async () => {
        loading.classList.remove('hidden');
        table.classList.add('hidden');
        errorState.classList.add('hidden');

        try {
            // Check if user has updated the placeholder ID
            if (GOOGLE_SHEET_ID === '1Z_Fk_O4l09cK6zZf1Qd27FvjGg-6P1v2s7r8d9o0m1s') {
                // Using mock data automatically if the ID is placeholder
                console.log("Using local mock leaderboard data. To connect your Google Sheet, update GOOGLE_SHEET_ID in app.js.");
                leaderboardData = [...MOCK_LEADERBOARD];
                // Simulate network latency for natural experience
                await new Promise(resolve => setTimeout(resolve, 800));
                renderUpcomingMatches(MOCK_UPCOMING);
            } else {
                const response = await fetch(CSV_URL);
                if (!response.ok) throw new Error("Sheet fetching failed");
                const csvText = await response.text();
                leaderboardData = parseCSV(csvText);
                const upcomingMatches = extractUpcomingMatches(csvText);
                renderUpcomingMatches(upcomingMatches);
            }

            renderLeaderboard(leaderboardData);
            loading.classList.add('hidden');
            table.classList.remove('hidden');
        } catch (err) {
            console.warn("Error fetching spreadsheet data, using mock fallback:", err);
            // Graceful fallback to mock data so the app always looks polished
            leaderboardData = [...MOCK_LEADERBOARD];
            renderLeaderboard(leaderboardData);
            renderUpcomingMatches(MOCK_UPCOMING);
            loading.classList.add('hidden');
            table.classList.remove('hidden');
            
            // Add a small toast or inline notification indicating mock data fallback
            const sourceContainer = document.querySelector('.source-link-container');
            const alertText = document.createElement('span');
            alertText.style.cssText = "font-size:0.75rem; color:var(--text-muted); margin-right:1rem;";
            alertText.textContent = "⚠️ Showing offline data";
            if (!document.getElementById('offline-warn')) {
                alertText.id = 'offline-warn';
                sourceContainer.insertBefore(alertText, sheetLink);
            }
        }
    };

    retryBtn.addEventListener('click', loadData);
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = leaderboardData.filter(item => 
            item.name.toLowerCase().includes(query)
        );
        renderLeaderboard(filtered);
    });

    await loadData();
}

function splitCSVTextIntoLines(text) {
    const lines = [];
    let currentLine = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char === '"' || char === "'") {
            inQuotes = !inQuotes;
            currentLine += char;
        } else if ((char === '\n' || char === '\r') && !inQuotes) {
            if (currentLine.trim().length > 0) {
                lines.push(currentLine.trim());
            }
            currentLine = '';
        } else {
            currentLine += char;
        }
    }
    if (currentLine.trim().length > 0) {
        lines.push(currentLine.trim());
    }
    return lines;
}

// Simple CSV Parser with Dynamic Column Resolution
function parseCSV(text) {
    const lines = splitCSVTextIntoLines(text);
    if (lines.length <= 5) return [];

    const headers = splitCSVLine(lines[4]).map(h => h.trim().toLowerCase());
    
    let nameIdx = headers.indexOf('name');
    if (nameIdx === -1) {
        nameIdx = headers.findIndex(h => h.includes('name'));
    }
    if (nameIdx === -1) nameIdx = 1; // Default to Column B

    let profitLossIdx = headers.indexOf('profit/loss');
    if (profitLossIdx === -1) {
        profitLossIdx = headers.findIndex(h => h.includes('profit') || h.includes('loss'));
    }
    if (profitLossIdx === -1) profitLossIdx = 182; // Old fallback

    let totalBetsIdx = headers.indexOf('total bets');
    if (totalBetsIdx === -1) {
        totalBetsIdx = headers.indexOf('# of bets');
    }
    if (totalBetsIdx === -1) {
        totalBetsIdx = headers.findIndex(h => h.includes('total') && h.includes('bet'));
    }
    if (totalBetsIdx === -1) {
        totalBetsIdx = headers.findIndex(h => h.includes('grp') || h.includes('group') || h.includes('32'));
    }
    if (totalBetsIdx === -1) totalBetsIdx = 179; // Old fallback

    // Find stage predictions indices (HF:HK)
    let hfIdx = headers.indexOf('# of bets');
    if (hfIdx === -1) hfIdx = headers.indexOf('total bets');
    if (hfIdx === -1) hfIdx = totalBetsIdx;

    let hgIdx = headers.indexOf('grp of 32');
    if (hgIdx === -1) hgIdx = hfIdx + 1;

    let hhIdx = headers.indexOf('grp of 16');
    if (hhIdx === -1) hhIdx = hfIdx + 2;

    let hiIdx = headers.indexOf('quarter');
    if (hiIdx === -1) hiIdx = hfIdx + 3;

    let hjIdx = headers.indexOf('semi');
    if (hjIdx === -1) hjIdx = hfIdx + 4;

    let hkIdx = headers.indexOf('final');
    if (hkIdx === -1) hkIdx = hfIdx + 5;

    // Find where the prediction/payout columns end
    // They end before the first summary column, which is usually 'total amount won' or '# of bets'
    let firstSummaryIdx = headers.findIndex(h => 
        h.includes('total amout') || 
        h.includes('total amount') || 
        h.includes('# of bets') || 
        h.includes('profit/loss')
    );
    if (firstSummaryIdx === -1) firstSummaryIdx = 178; // Old fallback

    const items = [];
    // Data rows start from line index 5
    for (let i = 5; i < lines.length; i++) {
        const cols = splitCSVLine(lines[i]);
        if (cols.length <= Math.max(nameIdx, profitLossIdx, totalBetsIdx)) continue;

        const name = cols[nameIdx] || cols[1] || '';
        const trimmedName = name.trim();
        
        // Remove empty or summary rows
        if (!trimmedName || 
            trimmedName.toLowerCase() === 'total bets' || 
            trimmedName.toLowerCase() === 'total amount' || 
            trimmedName.toLowerCase() === 'bet won count' || 
            trimmedName.toLowerCase() === 'bet won amount' || 
            trimmedName.toLowerCase() === 'name' ||
            trimmedName.toLowerCase() === 'name/result') {
            continue;
        }

        const rawPoints = cols[profitLossIdx];
        if (rawPoints === undefined || rawPoints === null || rawPoints.trim() === '') continue;

        const points = parseFloat(rawPoints.replace(/,/g, '')) || 0;

        // Calculate won predictions by checking payout columns (odd indices starting at 3 up to firstSummaryIdx - 1)
        let wonPredictions = 0;
        for (let j = 3; j < firstSummaryIdx; j += 2) {
            if (cols[j] && cols[j].trim() !== '') {
                const payout = parseFloat(cols[j].replace(/,/g, ''));
                if (!isNaN(payout) && payout > 0) {
                    wonPredictions++;
                }
            }
        }

        // Total Predictions is the sum of HF:HK columns
        let totalPredictions = 0;
        [hfIdx, hgIdx, hhIdx, hiIdx, hjIdx, hkIdx].forEach(idx => {
            if (idx >= 0 && idx < cols.length) {
                const val = parseInt(cols[idx]) || 0;
                totalPredictions += val;
            }
        });

        if (totalPredictions > 0 || points !== 0) {
            items.push({ 
                name: trimmedName, 
                points, 
                wonPredictions, 
                totalPredictions 
            });
        }
    }

    // Sort items by points descending
    items.sort((a, b) => b.points - a.points);

    // Map ranks
    return items.map((item, idx) => ({
        rank: idx + 1,
        ...item
    }));
}

function splitCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' || char === "'") {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

// Render Table Rows
function renderLeaderboard(data) {
    const tbody = document.getElementById('leaderboard-body');
    tbody.innerHTML = '';

    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 3rem;">
                    No predictors found.
                </td>
            </tr>
        `;
        return;
    }

    data.forEach(player => {
        const tr = document.createElement('tr');
        
        let rankContent = player.rank;
        if (player.rank === 1) rankContent = `<span class="rank-badge rank-1">1</span>`;
        else if (player.rank === 2) rankContent = `<span class="rank-badge rank-2">2</span>`;
        else if (player.rank === 3) rankContent = `<span class="rank-badge rank-3">3</span>`;

        // Generate Initials Avatar
        const initials = player.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

        // Color profit or loss differently
        const pointsVal = player.points.toFixed(2);
        const pointsClass = player.points >= 0 ? 'profit-pos' : 'profit-neg';
        const pointsSign = player.points > 0 ? '+' : '';

        tr.innerHTML = `
            <td class="col-rank">${rankContent}</td>
            <td>
                <div class="player-info">
                    <div class="player-avatar">${initials}</div>
                    <span class="player-name">${player.name}</span>
                </div>
            </td>
            <td class="col-points ${pointsClass}">${pointsSign}${pointsVal}</td>
            <td class="col-wins">${player.wonPredictions} / ${player.totalPredictions}</td>
        `;
        tbody.appendChild(tr);
    });
}

// --- Contact Form Submission ---
function initContactForm() {
    const form = document.getElementById('query-form');
    const successMsg = document.getElementById('form-success');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Hide form inputs and show success message
        form.classList.add('hidden');
        successMsg.classList.remove('hidden');

        // Optional: Send data to an endpoint or just log it
        console.log("Contact form submitted:", {
            name: document.getElementById('form-name').value,
            email: document.getElementById('form-email').value,
            message: document.getElementById('form-message').value
        });
    });
}

// --- Upcoming Matches Logic ---

const MOCK_UPCOMING = [
    { badge: "Match #74", team1: "Brazil", team2: "Japan" },
    { badge: "Match #75", team1: "Germany", team2: "Paraguay" },
    { badge: "Match #76", team1: "Netherlands", team2: "Morocco" }
];

const FLAG_MAP = {
    'austria': '🇦🇹', 'jordan': '🇯🇴', 'ghana': '🇬🇭', 'panama': '🇵🇦', 'england': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'croatia': '🇭🇷',
    'portugal': '🇵🇹', 'dr congo': '🇨🇩', 'uzbekistan': '🇺🇿', 'colombia': '🇨🇴', 'czechia': '🇨🇿', 
    'south africa': '🇿🇦', 'switzerland': '🇨🇭', 'bosnia': '🇧🇦', 'canada': '🇨🇦', 'qatar': '🇶🇦',
    'mexico': '🇲🇽', 'south korea': '🇰🇷', 'brazil': '🇧🇷', 'haiti': '🇭🇹', 'scotland': '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    'morocco': '🇲🇦', 'turkey': '🇹🇷', 'paraguay': '🇵🇾', 'usa': '🇺🇸', 'australia': '🇦🇺',
    'germany': '🇩🇪', 'ivory coast': '🇨🇮', 'ecuador': '🇪🇨', 'curacao': '🇨🇼', 'netherlands': '🇳🇱',
    'sweden': '🇸🇪', 'tunisia': '🇹🇳', 'japan': '🇯🇵', 'uruguay': '🇺🇾', 'cape verde': '🇨🇻',
    'spain': '🇪🇸', 'saudi arabia': '🇸🇦', 'belgium': '🇧🇪', 'iran': '🇮🇷', 'new zealand': '🇳🇿',
    'egypt': '🇪🇬', 'france': '🇫🇷', 'senegal': '🇸🇳', 'iraq': '🇮🇶', 'norway': '🇳🇴',
    'argentina': '🇦🇷', 'algeria': '🇩🇿'
};

function getFlag(countryName) {
    const cleaned = countryName.trim().toLowerCase();
    return FLAG_MAP[cleaned] || '⚽';
}

function extractUpcomingMatches(csvText) {
    const lines = splitCSVTextIntoLines(csvText);
    if (lines.length <= 5) return [];

    const matchesLine = lines[3]; // Row 4 (0-indexed 3)
    const resultsLine = lines[4]; // Row 5 (0-indexed 4)
    
    if (!matchesLine || !resultsLine) return [];
    
    const matchCols = splitCSVLine(matchesLine);
    const resultCols = splitCSVLine(resultsLine);

    const upcoming = [];
    // FK is index 166, FU is index 176
    const startIdx = 166;
    const endIdx = 176;

    for (let j = startIdx; j <= endIdx; j += 2) {
        if (j >= resultCols.length || j >= matchCols.length) continue;
        
        const resultVal = resultCols[j];
        if (!resultVal || resultVal.trim() === '') {
            const matchStr = matchCols[j];
            if (matchStr && matchStr.trim() !== '') {
                let badge = 'Match';
                let team1 = '';
                let team2 = '';

                // Try split by ':' first (e.g. #01:Mexico/South Africa)
                if (matchStr.includes(':')) {
                    const parts = matchStr.split(':');
                    badge = parts[0].trim();
                    const teamsStr = parts[1] || '';
                    if (teamsStr.includes('/')) {
                        const teams = teamsStr.split('/');
                        team1 = teams[0] ? teams[0].trim() : '';
                        team2 = teams[1] ? teams[1].trim() : '';
                    } else {
                        const teams = teamsStr.split(/vs\.?|vs/i);
                        team1 = teams[0] ? teams[0].trim() : '';
                        team2 = teams[1] ? teams[1].trim() : '';
                    }
                } else {
                    // E.g. "#83 Spain vs. Austria" or "Spain vs. Austria"
                    const badgeMatch = matchStr.match(/^#\d+/);
                    if (badgeMatch) {
                        badge = badgeMatch[0];
                        const rest = matchStr.substring(badge.length).trim();
                        const teams = rest.split(/vs\.?|vs|\//i);
                        team1 = teams[0] ? teams[0].trim() : '';
                        team2 = teams[1] ? teams[1].trim() : '';
                    } else {
                        const teams = matchStr.split(/vs\.?|vs|\//i);
                        team1 = teams[0] ? teams[0].trim() : '';
                        team2 = teams[1] ? teams[1].trim() : '';
                    }
                }

                if (team1 && team2) {
                    upcoming.push({
                        badge,
                        team1: team1.trim(),
                        team2: team2.trim()
                    });
                }
            }
        }
    }
    return upcoming;
}

function renderUpcomingMatches(matches) {
    const container = document.getElementById('upcoming-matches-grid');
    if (!container) return;
    
    if (matches.length === 0) {
        container.innerHTML = `
            <div style="grid-column: span 3; text-align: center; color: var(--text-muted); padding: 2rem;">
                No upcoming matches scheduled.
            </div>
        `;
        return;
    }

    container.innerHTML = matches.map(match => {
        const flag1 = getFlag(match.team1);
        const flag2 = getFlag(match.team2);
        return `
            <div class="upcoming-match-card glass-panel">
                <div class="card-header">
                    <span class="match-badge">${match.badge}</span>
                    <span class="match-time">TBD</span>
                </div>
                <div class="teams-container">
                    <div class="team">
                        <span class="flag">${flag1}</span>
                        <span class="team-name">${match.team1}</span>
                    </div>
                    <div class="vs">VS</div>
                    <div class="team">
                        <span class="flag">${flag2}</span>
                        <span class="team-name">${match.team2}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}


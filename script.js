let isJakeJuniorActive = false;
let currentLoadedGameUrl = '';
let currentActiveTitle = document.title;
let currentActiveIcon = '';

// --- Inject Custom Persona Fonts Dynamically ---
const customFontStyles = document.createElement('style');
customFontStyles.innerHTML = `
    @font-face {
        font-family: 'Persona5Font';
        src: url('/assets/Persona5MenuFontPrototype-Regular.ttf') format('truetype');
    }
    @font-face {
        font-family: 'P5HattyFont';
        src: url('/assets/p5hatty-1.ttf') format('truetype');
    }

    body.theme-persona5, body.theme-persona4, body.theme-persona3,
    body.theme-persona5 button, body.theme-persona4 button, body.theme-persona3 button, 
    body.theme-persona5 input, body.theme-persona4 input, body.theme-persona3 input, 
    body.theme-persona5 select, body.theme-persona4 select, body.theme-persona3 select,
    body.theme-persona5 .theme-menu, body.theme-persona4 .theme-menu, body.theme-persona3 .theme-menu {
        font-family: 'P5HattyFont', sans-serif !important;
    }

    body.theme-persona5 .time-date .time, body.theme-persona4 .time-date .time, body.theme-persona3 .time-date .time,
    body.theme-persona5 .time-date .date, body.theme-persona4 .time-date .date, body.theme-persona3 .time-date .date {
        font-family: 'Persona5Font', sans-serif !important;
    }
`;
document.head.appendChild(customFontStyles);

// ==========================================
// --- GIF PAUSE ON FIRST FRAME & PERFORMANCE ---
// ==========================================
const frozenGifCache = new Map();

function captureFirstFrameDataUrl(imgElement) {
    const src = imgElement.getAttribute('data-gif-src') || imgElement.src;
    if (frozenGifCache.has(src)) {
        imgElement.src = frozenGifCache.get(src);
        return;
    }

    const tempImg = new Image();
    tempImg.crossOrigin = 'anonymous';
    tempImg.onload = () => {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = tempImg.naturalWidth || 160;
            canvas.height = tempImg.naturalHeight || 120;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(tempImg, 0, 0, canvas.width, canvas.height);
            const staticFrame = canvas.toDataURL('image/png');
            frozenGifCache.set(src, staticFrame);
            if (!imgElement.dataset.hovered) {
                imgElement.src = staticFrame;
            }
        } catch (e) {
            // Fallback if cross-origin prevents canvas export
        }
    };
    tempImg.src = src;
}

function initPerformanceAndGifFreeze() {
    document.querySelectorAll('.channel img').forEach((img, index) => {
        // Lazy-load off-screen pages so initial page load is near-instant
        if (index >= 12) {
            img.loading = 'lazy';
        }
        img.decoding = 'async';

        const rawSrc = img.getAttribute('src') || '';
        if (rawSrc.toLowerCase().endsWith('.gif')) {
            img.setAttribute('data-gif-src', rawSrc);
            captureFirstFrameDataUrl(img);

            const channel = img.closest('.channel');
            if (channel && !channel.dataset.gifBound) {
                channel.dataset.gifBound = 'true';
                channel.addEventListener('mouseenter', () => {
                    if (isJakeJuniorActive) return;
                    img.dataset.hovered = 'true';
                    const animatedSrc = img.getAttribute('data-gif-src');
                    if (animatedSrc) img.src = animatedSrc;
                });
                channel.addEventListener('mouseleave', () => {
                    if (isJakeJuniorActive) return;
                    delete img.dataset.hovered;
                    const animatedSrc = img.getAttribute('data-gif-src');
                    if (animatedSrc && frozenGifCache.has(animatedSrc)) {
                        img.src = frozenGifCache.get(animatedSrc);
                    }
                });
            }
        }
    });
}

// --- Live Clock Functionality ---
function updateClock() {
    if (isJakeJuniorActive) {
        document.getElementById('clock-time').innerHTML = 'Jake junior';
        document.getElementById('clock-date').innerText = 'Jake junior';
        return;
    }

    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; 
    minutes = minutes < 10 ? '0' + minutes : minutes;
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayName = days[now.getDay()];
    const month = now.getMonth() + 1; 
    const date = now.getDate();
    
    document.getElementById('clock-time').innerHTML = `${hours}:${minutes} <span class="am">${ampm}</span>`;
    document.getElementById('clock-date').innerText = `${dayName} ${month}/${date}`;
}

updateClock();
setInterval(updateClock, 1000);

// --- Speech Bubble Functionality (Event-Delegated for Zero Startup Overhead) ---
function initSpeechBubbles() {
    document.querySelectorAll('.channel').forEach(ch => {
        if (isJakeJuniorActive) {
            let bubble = ch.querySelector('.speech-bubble');
            if (!bubble) {
                bubble = document.createElement('div');
                bubble.className = 'speech-bubble';
                ch.appendChild(bubble);
            }
            bubble.textContent = 'Jake junior';
            return;
        }

        if (!ch.classList.contains('empty') && !ch.querySelector('.speech-bubble')) {
            const img = ch.querySelector('img');
            const title = img ? img.alt : '';
            if (title) {
                const bubble = document.createElement('div');
                bubble.className = 'speech-bubble';
                bubble.textContent = title;
                ch.appendChild(bubble);

                if (title === 'TIME FCUK') {
                    let scrambleTimer = null;
                    ch.addEventListener('mouseenter', () => {
                        scrambleTimer = setInterval(() => {
                            const chars = ['F', 'C', 'U', 'K'];
                            let scrambledFcuk = 'Fcuk'.split('').map(char => {
                                const randomChar = chars[Math.floor(Math.random() * chars.length)];
                                return char === char.toUpperCase() ? randomChar.toUpperCase() : randomChar;
                            }).join('');
                            bubble.textContent = 'Time ' + scrambledFcuk;
                        }, 80);
                    });
                    ch.addEventListener('mouseleave', () => {
                        clearInterval(scrambleTimer);
                        bubble.textContent = 'TIME FCUK';
                    });
                }
            }
        }
    });
}

// --- Page Logic (4x3 Grid - 10 Pages Total) ---
let currentPage = 0;
const totalPages = 10;

function renderDots() {
    const dotsContainer = document.getElementById('page-dots');
    dotsContainer.innerHTML = '';
    
    for (let i = 0; i < totalPages; i++) {
        const dot = document.createElement('span');
        dot.className = `dot ${i === currentPage ? 'active' : ''}`;
        dot.onclick = () => goToPage(i);
        dotsContainer.appendChild(dot);
    }
}

function updatePaginationUI() {
    document.querySelectorAll('.pages-container .grid').forEach((grid, idx) => {
        grid.classList.toggle('active', idx === currentPage);
    });

    document.getElementById('prev-btn').style.display = currentPage === 0 ? 'none' : 'block';
    document.getElementById('next-btn').style.display = currentPage === totalPages - 1 ? 'none' : 'block';

    document.querySelectorAll('.page-dots .dot').forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentPage);
    });

    const currentStr = String(currentPage + 1).padStart(2, '0');
    const pageLabel = document.getElementById('page-counter-label');
    const osdBadge = document.getElementById('osd-channel-badge');
    if (pageLabel) {
        pageLabel.textContent = isJakeJuniorActive ? 'Jake junior' : `PG ${currentStr} / ${totalPages}`;
    }
    if (osdBadge) {
        osdBadge.textContent = isJakeJuniorActive ? 'JAKE' : `CH-${currentStr}`;
    }

    if (activeModifiers.gravity) {
        stopGravityEngine();
        startGravityEngine();
    } else if (activeModifiers.tetris) {
        stopTetrisEngine();
        startTetrisEngine();
    } else if (activeModifiers.bubbles) {
        stopBubblesEngine();
        startBubblesEngine();
    }
}

function changePage(direction) {
    const newPage = currentPage + direction;
    if (newPage >= 0 && newPage < totalPages) {
        currentPage = newPage;
        updatePaginationUI();
    }
}

function goToPage(pageIndex) {
    if (pageIndex >= 0 && pageIndex < totalPages) {
        currentPage = pageIndex;
        updatePaginationUI();
    }
}

// --- Search Bar Functionality ---
function handleSearch() {
    const query = document.getElementById('game-search').value.toLowerCase().trim();
    const searchGrid = document.getElementById('search-results-grid');
    const pageGrids = document.querySelectorAll('.pages-container .grid');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const pageIndicator = document.querySelector('.page-indicator');

    if (query === '' || isJakeJuniorActive) {
        searchGrid.style.display = 'none';
        searchGrid.innerHTML = '';
        pageGrids.forEach((g, idx) => {
            g.classList.toggle('active', idx === currentPage);
        });
        if (pageIndicator) pageIndicator.style.display = 'flex';
        updatePaginationUI();
        return;
    }

    pageGrids.forEach(g => g.classList.remove('active'));
    prevBtn.style.display = 'none';
    nextBtn.style.display = 'none';
    if (pageIndicator) pageIndicator.style.display = 'none';

    searchGrid.innerHTML = '';
    searchGrid.style.display = 'grid';

    const allChannels = document.querySelectorAll('.pages-container .channel:not(.empty)');
    let matchCount = 0;

    allChannels.forEach(ch => {
        const img = ch.querySelector('img');
        const title = img ? img.alt.toLowerCase() : '';
        if (title.includes(query)) {
            const clone = ch.cloneNode(true);
            clone.style.transform = '';
            clone.style.position = '';
            clone.style.left = '';
            clone.style.top = '';
            searchGrid.appendChild(clone);
            matchCount++;
        }
    });

    if (matchCount === 0) {
        searchGrid.innerHTML = '<div style="grid-column: 1 / -1; color: #888; font-size: 0.95rem; margin-top: 20px; text-align: center;">No games found.</div>';
    } else {
        initSpeechBubbles();
    }
}

// --- Toggle Hide Games Mode ---
function toggleHideGameScreen() {
    const screen = document.querySelector('.screen');
    const btn = document.getElementById('hide-game-btn');
    
    screen.classList.toggle('games-hidden');

    if (screen.classList.contains('games-hidden')) {
        btn.innerHTML = isJakeJuniorActive ? 'Jake junior' : '👁️';
    } else {
        btn.innerHTML = isJakeJuniorActive ? 'Jake junior' : '🙈';
    }
}

// --- Unified Menu & Modal Controls ---
function closeAllModals(exceptId) {
    const modals = ['unified-menu', 'recommendation-modal', 'credits-modal'];
    modals.forEach(id => {
        if (id !== exceptId) {
            const el = document.getElementById(id);
            if (el) el.classList.remove('active');
        }
    });
}

function toggleUnifiedMenu(defaultTabId = null) {
    const menu = document.getElementById('unified-menu');
    const isOpening = !menu.classList.contains('active');
    closeAllModals('unified-menu');

    if (isOpening) {
        menu.classList.add('active');
        if (defaultTabId) switchUnifiedTab(defaultTabId);
    } else {
        menu.classList.remove('active');
    }
}

function switchUnifiedTab(tabId) {
    document.querySelectorAll('.unified-tab').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
    });
    document.querySelectorAll('.unified-tab-content').forEach(content => {
        content.classList.toggle('active', content.id === tabId);
    });
}

function recommendGame() {
    const allChannels = Array.from(document.querySelectorAll('.pages-container .channel:not(.empty)'));
    if (allChannels.length === 0) return;

    const randomGame = allChannels[Math.floor(Math.random() * allChannels.length)];
    const img = randomGame.querySelector('img');
    const title = isJakeJuniorActive ? 'Jake junior' : (img ? img.alt : 'Random Game');
    const imgSrc = isJakeJuniorActive ? '/assets/IMG_0430.webp' : (img ? (img.getAttribute('data-gif-src') || img.src) : '');
    const href = randomGame.getAttribute('href');

    const card = document.getElementById('recommendation-card');
    const escapedTitle = title.replace(/'/g, "\\'");
    card.innerHTML = `
        <img src="${imgSrc}" alt="${title}">
        <h4 style="font-size: 1.15rem; color: #fff; border: none; text-align: center;">${title}</h4>
        <button class="play-btn" onclick="openGamePlayer('${href}', '${escapedTitle}'); toggleRecommendationModal();">${isJakeJuniorActive ? 'Jake junior' : 'Play Now'}</button>
    `;

    closeAllModals('recommendation-modal');
    document.getElementById('recommendation-modal').classList.add('active');
}

function toggleRecommendationModal() {
    document.getElementById('recommendation-modal').classList.toggle('active');
}

function toggleCreditsModal() {
    closeAllModals('credits-modal');
    document.getElementById('credits-modal').classList.toggle('active');
}

// ==========================================
// --- FUN MODIFIERS SYSTEM ---
// ==========================================
const activeModifiers = {
    gravity: false,
    tetris: false,
    bubbles: false,
    mirror: false
};

let gravityAnimId = null;
let tetrisAnimId = null;
let bubblesAnimId = null;
let physicsItems = [];
let draggedPhysicsItem = null;
let lastMouseX = 0;
let lastMouseY = 0;
let dragVelX = 0;
let dragVelY = 0;

const modifiersStyles = document.createElement('style');
modifiersStyles.innerHTML = `
    .modifiers-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 10px;
        margin-top: 10px;
        text-align: left;
    }

    .modifier-card {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        background: rgba(255, 255, 255, 0.06);
        border: 2px solid #444;
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
        user-select: none;
    }

    .modifier-card:hover {
        border-color: var(--accent-color, #ff9838);
        transform: translateY(-2px);
    }

    .modifier-card.active {
        background: rgba(255, 152, 56, 0.2);
        border-color: var(--accent-color, #ff9838);
    }

    .mod-icon {
        font-size: 1.6rem;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #222;
        border-radius: 10px;
    }

    .mod-info { flex: 1; }
    .mod-title { font-weight: bold; font-size: 0.95rem; color: #f0f0f0; }
    .mod-desc { font-size: 0.78rem; color: #aaa; margin-top: 2px; }

    .mod-status {
        font-size: 0.75rem;
        font-weight: bold;
        padding: 4px 10px;
        border-radius: 20px;
        background: #444;
        color: #ccc;
    }

    .modifier-card.active .mod-status {
        background: var(--accent-color, #ff9838);
        color: #111;
    }

    body.mod-bubbles .channel {
        border-radius: 50% !important;
        aspect-ratio: 1 / 1;
        border: 2px solid rgba(255, 255, 255, 0.75) !important;
        overflow: hidden;
    }

    body.mod-bubbles .channel img {
        border-radius: 50% !important;
        opacity: 0.9;
    }

    @keyframes tetrisFlash {
        0% { filter: brightness(2.2); }
        100% { filter: brightness(1); }
    }
    .tetris-locked {
        animation: tetrisFlash 0.3s ease-out;
    }
`;
document.head.appendChild(modifiersStyles);

function getActiveChannels() {
    const searchGrid = document.getElementById('search-results-grid');
    if (searchGrid && searchGrid.style.display === 'grid') {
        return Array.from(searchGrid.querySelectorAll('.channel:not(.empty)'));
    }
    const activePage = document.querySelector('.pages-container .grid.active');
    return activePage ? Array.from(activePage.querySelectorAll('.channel:not(.empty)')) : [];
}

function updateModifierCardsUI() {
    Object.keys(activeModifiers).forEach(mod => {
        const isOn = activeModifiers[mod];
        const card = document.getElementById(`mod-card-${mod}`);
        const status = document.getElementById(`mod-status-${mod}`);
        if (card) card.classList.toggle('active', isOn);
        if (status) status.innerText = isOn ? 'ON' : 'OFF';
    });
}

function toggleModifier(modName) {
    const newState = !activeModifiers[modName];

    if (newState && ['gravity', 'tetris', 'bubbles'].includes(modName)) {
        if (activeModifiers.gravity) { activeModifiers.gravity = false; stopGravityEngine(); }
        if (activeModifiers.tetris) { activeModifiers.tetris = false; stopTetrisEngine(); }
        if (activeModifiers.bubbles) { activeModifiers.bubbles = false; stopBubblesEngine(); }
    }

    activeModifiers[modName] = newState;

    if (modName === 'mirror') {
        document.body.classList.toggle('mod-mirror', newState);
    } else if (modName === 'gravity') {
        if (newState) startGravityEngine();
        else stopGravityEngine();
    } else if (modName === 'tetris') {
        if (newState) startTetrisEngine();
        else stopTetrisEngine();
    } else if (modName === 'bubbles') {
        if (newState) startBubblesEngine();
        else stopBubblesEngine();
    }

    updateModifierCardsUI();
}

function resetAllModifiers() {
    activeModifiers.gravity = false;
    activeModifiers.tetris = false;
    activeModifiers.bubbles = false;
    activeModifiers.mirror = false;

    stopGravityEngine();
    stopTetrisEngine();
    stopBubblesEngine();
    document.body.classList.remove('mod-mirror', 'mod-bubbles');

    updateModifierCardsUI();
}

function clearPhysicsStyles() {
    document.querySelectorAll('.channel').forEach(ch => {
        ch.style.transform = '';
        ch.style.zIndex = '';
        ch.style.cursor = '';
        ch.classList.remove('tetris-locked');
    });
    physicsItems = [];
    draggedPhysicsItem = null;
}

// --- 1. GRAVITY ENGINE ---
function startGravityEngine() {
    clearPhysicsStyles();
    const channels = getActiveChannels();
    const screen = document.querySelector('.selection-crt');
    const bottomBar = document.querySelector('.bottom-bar');
    const floorY = screen.clientHeight - (bottomBar ? bottomBar.offsetHeight : 50) - 8;

    physicsItems = channels.map(el => {
        const rect = el.getBoundingClientRect();
        const screenRect = screen.getBoundingClientRect();
        return {
            el,
            origLeft: rect.left - screenRect.left,
            origTop: rect.top - screenRect.top,
            width: rect.width,
            height: rect.height,
            x: 0,
            y: 0,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 3,
            rot: 0,
            vRot: (Math.random() - 0.5) * 4,
            isDragging: false,
            wasDragged: false
        };
    });

    physicsItems.forEach(item => {
        item.el.style.zIndex = '50';
        item.el.style.cursor = 'grab';
        item.el.onmousedown = (e) => {
            e.preventDefault();
            draggedPhysicsItem = item;
            item.isDragging = true;
            item.wasDragged = false;
            item.el.style.cursor = 'grabbing';
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        };
    });

    function step() {
        if (!activeModifiers.gravity) return;
        const maxWidth = screen.clientWidth;

        physicsItems.forEach(item => {
            if (item.isDragging) return;

            item.vy += 0.55;
            item.vx *= 0.99;
            item.x += item.vx;
            item.y += item.vy;
            item.rot += item.vRot;

            const currentBottom = item.origTop + item.y + item.height;
            const currentLeft = item.origLeft + item.x;
            const currentRight = currentLeft + item.width;

            if (currentBottom > floorY) {
                item.y = floorY - item.origTop - item.height;
                item.vy *= -0.62;
                item.vx *= 0.88;
                item.vRot = item.vx * 0.6;
                if (Math.abs(item.vy) < 1.2) item.vy = 0;
                if (Math.abs(item.vx) < 0.2) item.vRot = 0;
            }

            if (currentLeft < 6) {
                item.x = 6 - item.origLeft;
                item.vx *= -0.7;
            } else if (currentRight > maxWidth - 6) {
                item.x = maxWidth - 6 - item.origLeft - item.width;
                item.vx *= -0.7;
            }

            item.el.style.transform = `translate3d(${item.x}px, ${item.y}px, 0) rotate(${item.rot}deg)`;
        });

        gravityAnimId = requestAnimationFrame(step);
    }

    gravityAnimId = requestAnimationFrame(step);
}

function stopGravityEngine() {
    if (gravityAnimId) cancelAnimationFrame(gravityAnimId);
    gravityAnimId = null;
    physicsItems.forEach(item => {
        if (item.el) item.el.onmousedown = null;
    });
    clearPhysicsStyles();
}

window.addEventListener('mousemove', (e) => {
    if (!draggedPhysicsItem) return;
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        draggedPhysicsItem.wasDragged = true;
    }
    const mirrorSign = activeModifiers.mirror ? -1 : 1;
    dragVelX = dx * mirrorSign;
    dragVelY = dy;
    draggedPhysicsItem.x += dx * mirrorSign;
    draggedPhysicsItem.y += dy;
    draggedPhysicsItem.el.style.transform = `translate3d(${draggedPhysicsItem.x}px, ${draggedPhysicsItem.y}px, 0) rotate(${draggedPhysicsItem.rot}deg)`;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
});

window.addEventListener('mouseup', () => {
    if (!draggedPhysicsItem) return;
    draggedPhysicsItem.isDragging = false;
    draggedPhysicsItem.el.style.cursor = 'grab';
    draggedPhysicsItem.vx = dragVelX * 0.8;
    draggedPhysicsItem.vy = dragVelY * 0.8;
    const releasedItem = draggedPhysicsItem;
    draggedPhysicsItem = null;
    setTimeout(() => { releasedItem.wasDragged = false; }, 50);
});

// --- 2. TETRIS DROP ENGINE ---
function startTetrisEngine() {
    clearPhysicsStyles();
    const channels = getActiveChannels();
    const screen = document.querySelector('.selection-crt');
    const screenRect = screen.getBoundingClientRect();
    const bottomBar = document.querySelector('.bottom-bar');
    const floorY = screen.clientHeight - (bottomBar ? bottomBar.offsetHeight : 50) - 10;

    const mapped = channels.map((el, index) => {
        const rect = el.getBoundingClientRect();
        return {
            el,
            origTop: rect.top - screenRect.top,
            height: rect.height,
            rowIndex: Math.floor(index / 4)
        };
    });

    const maxRow = Math.max(...mapped.map(m => m.rowIndex), 0);
    physicsItems = mapped.map((item, idx) => {
        const rowsFromBottom = maxRow - item.rowIndex;
        const targetAbsTop = floorY - ((rowsFromBottom + 1) * (item.height + 6));
        const targetOffsetY = targetAbsTop - item.origTop;
        const startOffsetY = -item.origTop - item.height - (rowsFromBottom * 120) - ((idx % 4) * 45);

        item.el.style.transform = `translate3d(0, ${startOffsetY}px, 0)`;
        return {
            el: item.el,
            currentY: startOffsetY,
            targetY: targetOffsetY,
            speed: 8 + (rowsFromBottom * 1.3),
            locked: false
        };
    });

    function step() {
        if (!activeModifiers.tetris) return;
        let allLocked = true;

        physicsItems.forEach(item => {
            if (!item.locked) {
                allLocked = false;
                item.currentY += item.speed;
                if (item.currentY >= item.targetY) {
                    item.currentY = item.targetY;
                    item.locked = true;
                    item.el.classList.add('tetris-locked');
                }
                item.el.style.transform = `translate3d(0, ${item.currentY}px, 0)`;
            }
        });

        if (!allLocked) {
            tetrisAnimId = requestAnimationFrame(step);
        }
    }

    tetrisAnimId = requestAnimationFrame(step);
}

function stopTetrisEngine() {
    if (tetrisAnimId) cancelAnimationFrame(tetrisAnimId);
    tetrisAnimId = null;
    clearPhysicsStyles();
}

// --- 3. BUBBLES ENGINE ---
function startBubblesEngine() {
    clearPhysicsStyles();
    document.body.classList.add('mod-bubbles');
    const channels = getActiveChannels();
    const screen = document.querySelector('.selection-crt');
    const screenHeight = screen.clientHeight;

    physicsItems = channels.map((el, i) => ({
        el,
        yOffset: 0,
        floatSpeed: 0.5 + Math.random() * 0.8,
        wobblePhase: i * 0.9 + Math.random() * 2,
        wobbleSpeed: 0.03 + Math.random() * 0.02,
        wobbleAmp: 8 + Math.random() * 10,
        scalePhase: Math.random() * Math.PI * 2
    }));

    function step() {
        if (!activeModifiers.bubbles) return;

        physicsItems.forEach(item => {
            item.yOffset -= item.floatSpeed;
            item.wobblePhase += item.wobbleSpeed;
            item.scalePhase += 0.04;

            if (item.yOffset < -screenHeight * 0.7) {
                item.yOffset = screenHeight * 0.4;
            }

            const swayX = Math.sin(item.wobblePhase) * item.wobbleAmp;
            const scaleX = 1 + Math.sin(item.scalePhase) * 0.04;
            const scaleY = 1 + Math.cos(item.scalePhase) * 0.04;

            item.el.style.transform = `translate3d(${swayX}px, ${item.yOffset}px, 0) scale(${scaleX}, ${scaleY})`;
        });

        bubblesAnimId = requestAnimationFrame(step);
    }

    bubblesAnimId = requestAnimationFrame(step);
}

function stopBubblesEngine() {
    if (bubblesAnimId) cancelAnimationFrame(bubblesAnimId);
    bubblesAnimId = null;
    document.body.classList.remove('mod-bubbles');
    clearPhysicsStyles();
}

// --- Music Player Playlist Configuration ---
const musicPlaylist = [
    { title: "Safe Haven", artist: "Garoad", src: "/Music/Garoad - Safe Haven.mp3", cover: "/assets/IMG_0703.webp" },
    { title: "Beneath the Mask (Instrumental)", artist: "Lyn", src: "/Music/Beneath the Mask -instrumental version- - Lyn.mp3", cover: "/assets/IMG_0703.webp" },
    { title: "Little Man Legends", artist: "Sleepville", src: "/Music/Sleepville - Little Man Legends.mp3", cover: "/assets/IMG_0703.webp" },
    { title: "Camera (Album)", artist: "Nintendo DSi Music", src: "/Music/Nintendo DSi Music - Camera (Album) - GeralbD1985.mp3", cover: "/assets/IMG_0703.webp" },
    { title: "Training Day", artist: "MTraining", src: "/Music/MTraining Day.mp3", cover: "/assets/IMG_0703.webp" },
    { title: "On Melancholy Hill", artist: "Gorillaz", src: "/Music/On Melancholy Hill - Gorillaz.mp3", cover: "/assets/IMG_0703.webp" }
];

let currentTrackIndex = 0;

function initMusicPlayer() {
    const playlistContainer = document.getElementById('playlist-tracks');
    const audioPlayer = document.getElementById('bg-music');
    if (!playlistContainer || !audioPlayer) return;

    playlistContainer.innerHTML = '';

    musicPlaylist.forEach((track, index) => {
        const item = document.createElement('div');
        item.className = `playlist-item ${index === currentTrackIndex ? 'active-track' : ''}`;
        item.style.cssText = 'padding: 8px 10px; border-bottom: 1px solid #333; cursor: pointer; font-size: 0.85rem; display: flex; justify-content: space-between; align-items: center; color: #fff;';
        item.innerHTML = `<span>🎵 ${track.title}</span> <span style="font-size: 0.75rem; color: #aaa;">${track.artist}</span>`;
        
        item.onmouseover = () => item.style.background = '#2c283d';
        item.onmouseout = () => item.style.background = index === currentTrackIndex ? '#3c3457' : '#1a1a24';
        
        item.onclick = () => playTrack(index);
        playlistContainer.appendChild(item);
    });

    if (musicPlaylist.length > 0 && !audioPlayer.src) {
        loadTrack(0, false);
    }

    audioPlayer.onended = () => {
        currentTrackIndex = (currentTrackIndex + 1) % musicPlaylist.length;
        playTrack(currentTrackIndex);
    };
}

function loadTrack(index, autoPlay = true) {
    currentTrackIndex = index;
    const track = musicPlaylist[index];
    const audioPlayer = document.getElementById('bg-music');
    const titleEl = document.getElementById('music-track-title');
    const artistEl = document.getElementById('music-track-artist');
    const coverEl = document.getElementById('music-album-art');

    if (audioPlayer) audioPlayer.src = track.src;
    if (titleEl) titleEl.innerText = track.title;
    if (artistEl) artistEl.innerText = track.artist;
    if (coverEl) coverEl.src = track.cover;

    const items = document.querySelectorAll('.playlist-item');
    items.forEach((it, idx) => {
        it.style.background = idx === currentTrackIndex ? '#3c3457' : '#1a1a24';
    });

    if (autoPlay && audioPlayer) {
        audioPlayer.play().catch(e => console.log("Autoplay prevented:", e));
    }
}

function playTrack(index) {
    loadTrack(index, true);
}

// --- Dual-TV Game Player Functions ---
let timeFcukPlayerInterval;

function openGamePlayer(url, title = 'Game Player') {
    const loadingOverlay = document.getElementById('wii-loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.classList.add('active');
    }

    setTimeout(() => {
        if (loadingOverlay) {
            loadingOverlay.classList.remove('active');
        }

        const iframe = document.getElementById('game-iframe');
        const idleScreen = document.getElementById('player-idle-screen');
        const titleEl = document.getElementById('player-title-text');
        const statusEl = document.getElementById('tv-status-text');
        const powerLed = document.getElementById('player-power-led');

        currentLoadedGameUrl = url;
        iframe.src = url;
        iframe.classList.add('active');
        if (idleScreen) idleScreen.style.display = 'none';
        if (statusEl) statusEl.innerText = 'ACTIVE // 60HZ';
        if (powerLed) powerLed.classList.add('online');
        
        if (timeFcukPlayerInterval) clearInterval(timeFcukPlayerInterval);

        if (titleEl) {
            if (isJakeJuniorActive) {
                titleEl.innerText = 'Jake junior';
            } else if (title === 'TIME FCUK') {
                timeFcukPlayerInterval = setInterval(() => {
                    const chars = ['F', 'C', 'U', 'K'];
                    let scrambledFcuk = 'FCUK'.split('').map(char => {
                        const randomChar = chars[Math.floor(Math.random() * chars.length)];
                        return char === char.toUpperCase() ? randomChar.toUpperCase() : randomChar;
                    }).join('');
                    titleEl.innerText = `TIME ${scrambledFcuk}`;
                }, 80);
            } else {
                titleEl.innerText = title;
            }
        }
    }, 450);
}

function closeGamePlayer() {
    const iframe = document.getElementById('game-iframe');
    const idleScreen = document.getElementById('player-idle-screen');
    const titleEl = document.getElementById('player-title-text');
    const statusEl = document.getElementById('tv-status-text');
    const powerLed = document.getElementById('player-power-led');

    if (timeFcukPlayerInterval) clearInterval(timeFcukPlayerInterval);

    currentLoadedGameUrl = '';
    iframe.src = '';
    iframe.classList.remove('active');
    if (idleScreen) idleScreen.style.display = 'flex';
    if (titleEl) titleEl.innerText = isJakeJuniorActive ? 'Jake junior' : 'STANDBY';
    if (statusEl) statusEl.innerText = 'READY';
    if (powerLed) powerLed.classList.remove('online');

    if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
    }
}

function toggleIframeFullscreen() {
    const wrapper = document.getElementById('player-iframe-wrapper');
    if (!document.fullscreenElement) {
        if (wrapper.requestFullscreen) wrapper.requestFullscreen();
        else if (wrapper.webkitRequestFullscreen) wrapper.webkitRequestFullscreen();
        else if (wrapper.msRequestFullscreen) wrapper.msRequestFullscreen();
    } else {
        if (document.exitFullscreen) document.exitFullscreen();
    }
}

function openGameAboutBlank() {
    const targetUrl = currentLoadedGameUrl || window.location.href;
    const newWindow = window.open('about:blank', '_blank');
    if (!newWindow) {
        alert('Pop-up blocked! Please allow pop-ups to open in about:blank.');
        return;
    }

    const doc = newWindow.document;
    doc.title = currentActiveTitle || 'Google Drive';
    const iframe = doc.createElement('iframe');
    iframe.style.width = '100vw';
    iframe.style.height = '100vh';
    iframe.style.border = 'none';
    iframe.style.position = 'fixed';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.src = targetUrl;

    doc.body.style.margin = '0';
    doc.body.style.height = '100vh';
    doc.body.style.background = '#000';
    doc.body.appendChild(iframe);
}

document.addEventListener('click', function (e) {
    const channel = e.target.closest('.channel');
    if (channel && channel.hasAttribute('href')) {
        e.preventDefault();
        const physItem = physicsItems.find(p => p.el === channel);
        if (physItem && physItem.wasDragged) return;

        const img = channel.querySelector('img');
        const title = isJakeJuniorActive ? 'Jake junior' : (img ? img.alt : 'Game Player');
        openGamePlayer(channel.getAttribute('href'), title);
    }
});

// --- Special Effects Handler ---
function handleThemeEffects(effectType) {
    const existingContainer = document.getElementById('theme-effects-container');
    if (existingContainer) existingContainer.remove();

    if (!effectType) return;

    const container = document.createElement('div');
    container.id = 'theme-effects-container';
    container.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; overflow: hidden; z-index: 10;';
    document.querySelector('.selection-crt').appendChild(container);

    if (effectType === 'christmas') {
        for (let i = 0; i < 24; i++) {
            const snowflake = document.createElement('div');
            snowflake.innerHTML = '❄';
            snowflake.style.cssText = `
                position: absolute;
                top: -20px;
                left: ${Math.random() * 100}%;
                color: rgba(255, 255, 255, ${Math.random() * 0.7 + 0.3});
                font-size: ${Math.random() * 10 + 9}px;
                animation: fallSnow ${Math.random() * 3 + 2}s linear infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            container.appendChild(snowflake);
        }
    } else if (effectType === 'halloween') {
        const symbols = ['🦇', '👻', '🎃', '✨'];
        for (let i = 0; i < 12; i++) {
            const spooky = document.createElement('div');
            spooky.innerHTML = symbols[Math.floor(Math.random() * symbols.length)];
            spooky.style.cssText = `
                position: absolute;
                top: ${Math.random() * 100}%;
                left: -20px;
                font-size: ${Math.random() * 14 + 10}px;
                animation: floatSpooky ${Math.random() * 6 + 4}s ease-in-out infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            container.appendChild(spooky);
        }
    }
}

// --- Theme Database ---
const themes = {
    'default': { bg: '#111118', channel: '#1c1b24', accent: '#ff9838', barBg: '#16151d', barGrad: 'linear-gradient(to right, #1c1a24, #121118)', dark: true },
    'dark': { bg: '#0a0a0f', channel: '#181820', accent: '#5ce1e6', barBg: '#121218', barGrad: 'linear-gradient(to bottom, #181820, #0c0c10)', dark: true },
    'neon': { bg: '#0f0c1b', channel: '#1d1838', accent: '#ff007f', barBg: '#130f26', barGrad: 'linear-gradient(to bottom, #130f26, #080612)', dark: true },
    'sage': { bg: '#182419', channel: '#243626', accent: '#78ab78', barBg: '#162117', barGrad: 'linear-gradient(to bottom, #1f2e20, #121a13)', dark: true },
    'sunset': { bg: '#2b1610', channel: '#3d1f16', accent: '#ff7e5f', barBg: '#24120d', barGrad: 'linear-gradient(to bottom, #331a12, #1c0d09)', dark: true },
    'ocean': { bg: '#0b1e2d', channel: '#123047', accent: '#38bdf8', barBg: '#091824', barGrad: 'linear-gradient(to bottom, #0f293d, #07131c)', dark: true },
    'midnight': { bg: '#18181b', channel: '#27272a', accent: '#eab308', barBg: '#1c1917', barGrad: 'linear-gradient(to bottom, #1c1917, #0c0a09)', dark: true },
    'berry': { bg: '#29101d', channel: '#3d182b', accent: '#ec4899', barBg: '#210d17', barGrad: 'linear-gradient(to bottom, #331424, #1a0a12)', dark: true },
    'evil': { bg: '#1a0000', channel: '#330000', accent: '#ff1a1a', barBg: '#2b0000', barGrad: 'linear-gradient(to bottom, #2b0000, #100000)', dark: true },
    'kind': { bg: '#13261a', channel: '#1c3826', accent: '#4ade80', barBg: '#102116', barGrad: 'linear-gradient(to bottom, #183021, #0d1a12)', dark: true },
    'allred': { bg: '#450a0a', channel: '#7f1d1d', accent: '#f87171', barBg: '#450a0a', barGrad: 'linear-gradient(to bottom, #7f1d1d, #450a0a)', dark: true },
    'allblue': { bg: '#082f49', channel: '#0c4a6e', accent: '#38bdf8', barBg: '#082f49', barGrad: 'linear-gradient(to bottom, #0c4a6e, #082f49)', dark: true },
    'halloween': { bg: '#0c0513', channel: '#1f102e', accent: '#ff7518', barBg: '#150a21', barGrad: 'linear-gradient(to bottom, #150a21, #08030d)', dark: true, effect: 'halloween' },
    'christmas': { bg: '#0f172a', channel: '#1e293b', accent: '#ef4444', barBg: '#1e293b', barGrad: 'linear-gradient(to bottom, #1e293b, #0f172a)', dark: true, effect: 'christmas' },
    'miku': { bg: '#1a1a24', bgImg: '/assets/IMG_0697.jpeg', channel: 'rgba(255, 255, 255, 0.85)', accent: '#39c5bb', barBg: '#132e2c', barGrad: 'linear-gradient(to bottom, #1c423f, #0f2422)', dark: true, mascotImg: '/assets/IMG_0155.png' },
    'teto': { bg: '#1a1a24', bgImg: '/assets/IMG_0698.jpeg', channel: 'rgba(255, 255, 255, 0.85)', accent: '#e6005c', barBg: '#2e101c', barGrad: 'linear-gradient(to bottom, #421728, #210b14)', dark: true, mascotImg: '/assets/IMG_0156.png' },
    'rin':  { bg: '#1a1a24', bgImg: '/assets/IMG_0699.jpeg', channel: 'rgba(255, 255, 255, 0.85)', accent: '#ffb700', barBg: '#2e2408', barGrad: 'linear-gradient(to bottom, #42340b, #211a05)', dark: true, mascotImg: '/assets/IMG_0154.png' },
    'gumi': { bg: '#1a1a24', bgImg: '/assets/IMG_0700.jpeg', channel: 'rgba(255, 255, 255, 0.85)', accent: '#76c800', barBg: '#1a2908', barGrad: 'linear-gradient(to bottom, #263d0b, #131f05)', dark: true, mascotImg: '/assets/IMG_0158.webp' },
    'bleach': { bg: '#050505', channel: '#222222', accent: '#ffffff', barBg: '#111111', barGrad: 'linear-gradient(to bottom, #111111, #000000)', dark: true, mascotImg: '/assets/IMG_0521.webp' },
    'blue exorcist': { bg: '#02040a', channel: '#0b1329', accent: '#3b82f6', barBg: '#050a14', barGrad: 'linear-gradient(to bottom, #050a14, #010205)', dark: true, mascotImg: '/assets/IMG_0522.webp' },
    'assassination classroom': { bg: '#1b3322', channel: '#2d4f37', accent: '#facc15', barBg: '#15281a', barGrad: 'linear-gradient(to bottom, #15281a, #0b140e)', dark: true, mascotImg: '/assets/IMG_0523.webp' },
    'persona5': { bg: '#1a0000', bgImg: '/assets/IMG_0702.jpeg', channel: 'rgba(255, 255, 255, 0.85)', accent: '#ff0033', barBg: '#2b0000', barGrad: 'linear-gradient(to bottom, #2b0000, #100000)', dark: true, mascotImg: '/assets/IMG_0703.webp', themeClass: 'theme-persona5' },
    'persona4': { bg: '#003366', bgImg: '/assets/IMG_0710.jpeg', channel: 'rgba(255, 255, 255, 0.85)', accent: '#ffcc00', barBg: '#002244', barGrad: 'linear-gradient(to bottom, #002244, #001122)', dark: true, mascotImg: '/assets/IMG_0712.png', themeClass: 'theme-persona4' },
    'persona3': { bg: '#001a33', bgImg: '/assets/IMG_0709.jpeg', channel: 'rgba(255, 255, 255, 0.85)', accent: '#00ccff', barBg: '#001122', barGrad: 'linear-gradient(to bottom, #001122, #00050f)', dark: true, mascotImg: '/assets/IMG_0713.webp', themeClass: 'theme-persona3' },
    'img0121': { bg: '#1a1a24', bgImg: '/assets/IMG_0121.png', channel: 'rgba(255, 255, 255, 0.85)', accent: '#3b82f6', barBg: '#1e1e2d', barGrad: 'linear-gradient(to bottom, #1e1e2d, #11111b)', dark: true },
    'img0122': { bg: '#181825', bgImg: '/assets/IMG_0122.gif', channel: 'rgba(255, 255, 255, 0.85)', accent: '#cba6f7', barBg: '#1e1e2e', barGrad: 'linear-gradient(to bottom, #1e1e2e, #11111b)', dark: true },
    'jakejunior': { bg: '#111111', bgImg: '/assets/IMG_0430.webp', channel: 'rgba(255, 255, 255, 0.85)', accent: '#5ce1e6', barBg: '#181822', barGrad: 'linear-gradient(to bottom, #1e1e2b, #101018)', dark: true }
};

function setTheme(themeName) {
    const t = themes[themeName] || themes['default'];
    
    document.documentElement.style.setProperty('--main-bg', t.bg);
    document.documentElement.style.setProperty('--channel-bg', t.channel);
    document.documentElement.style.setProperty('--accent-color', t.accent);
    document.documentElement.style.setProperty('--bottom-bar-bg', t.barBg);
    document.documentElement.style.setProperty('--bottom-bar-gradient', t.barGrad);
    
    const selectionCrt = document.querySelector('.selection-crt');
    if (selectionCrt) {
        if (t.bgImg) {
            selectionCrt.style.backgroundImage = `url('${t.bgImg}')`;
            selectionCrt.style.backgroundSize = 'cover';
            selectionCrt.style.backgroundPosition = 'center';
        } else {
            selectionCrt.style.backgroundImage = 'radial-gradient(circle at 50% 42%, #1d1917 0%, #0a0909 100%)';
            selectionCrt.style.backgroundSize = 'auto';
            selectionCrt.style.backgroundPosition = 'initial';
        }
    }

    handleThemeEffects(t.effect);

    const mascot = document.getElementById('vocaloid-mascot');
    if (t.mascotImg) {
        mascot.src = t.mascotImg;
        mascot.style.display = 'block';
    } else {
        mascot.style.display = 'none';
        mascot.src = '';
    }

    document.body.classList.remove('theme-persona5', 'theme-persona4', 'theme-persona3');
    if (t.themeClass) {
        document.body.classList.add(t.themeClass);
    }

    if (themeName.toLowerCase() === 'jakejunior') {
        isJakeJuniorActive = true;
        localStorage.setItem('selectedTheme', 'default');

        document.querySelectorAll('.channel').forEach(ch => {
            ch.classList.remove('empty');
            ch.innerHTML = '';
            const img = document.createElement('img');
            img.src = '/assets/IMG_0430.webp';
            img.alt = 'Jake junior';
            ch.appendChild(img);

            const bubble = document.createElement('div');
            bubble.className = 'speech-bubble';
            bubble.textContent = 'Jake junior';
            ch.appendChild(bubble);
        });

        document.querySelectorAll('img').forEach(img => {
            img.src = '/assets/IMG_0430.webp'; 
            img.srcset = ''; 
            img.alt = 'Jake junior';
        });

        document.querySelectorAll('button, .hud-chip-btn').forEach(btn => {
            if (!btn.classList.contains('tv-btn-circle') && !btn.classList.contains('tv-btn-rect') && !btn.classList.contains('orange-dial-btn')) {
                btn.textContent = 'Jake junior';
                btn.style.fontSize = '0.7rem';
            }
        });

        document.getElementById('clock-time').innerHTML = 'Jake junior';
        document.getElementById('clock-date').innerText = 'Jake junior';
        setTabIdentity('Jake junior', '/assets/IMG_0430.webp');

        setTimeout(() => {
            alert("Disclaimer: To get rid of this theme and restore the original page, you will have to refresh the page.");
        }, 100);
    } else {
        isJakeJuniorActive = false;
        localStorage.setItem('selectedTheme', themeName);
    }
}

// ==========================================
// --- ADVANCED TAB CLOAKING SYSTEM ---
// ==========================================
const cloakPresets = {
    'drive': { title: 'Google Drive', icon: 'https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_32dp.png' },
    'classroom': { title: 'Classes', icon: 'https://ssl.gstatic.com/classroom/favicon.png' },
    'docs': { title: 'Google Docs', icon: 'https://ssl.gstatic.com/docs/documents/images/kix-favicon7.ico' },
    'canvas': { title: 'Dashboard', icon: 'https://du11hjcvx0uqb.cloudfront.net/dist/images/favicon-e10d657a73.ico' },
    'wikipedia': { title: 'Wikipedia, the free encyclopedia', icon: 'https://en.wikipedia.org/static/favicon/wikipedia.ico' },
    'desmos': { title: 'Desmos | Graphing Calculator', icon: 'https://www.desmos.com/favicon.ico' },
    'clever': { title: 'Clever | Portal', icon: 'https://assets.clever.com/assets/p-clever-favicon.ico' },
    'reset': { title: 'Webstring', icon: '' }
};

function setTabIdentity(title, iconUrl) {
    if (title) {
        document.title = title;
        currentActiveTitle = title;
    }
    if (iconUrl !== undefined) {
        currentActiveIcon = iconUrl;
        let link = document.querySelector("link[rel*='icon']");
        if (!link) {
            link = document.createElement('link');
            link.rel = 'shortcut icon';
            document.head.appendChild(link);
        }
        link.href = iconUrl || '';
    }
}

function applyPresetCloak(presetKey) {
    if (!presetKey) return;
    const preset = cloakPresets[presetKey];
    if (preset) {
        setTabIdentity(preset.title, preset.icon);
        document.getElementById('cloak-title').value = preset.title;
        document.getElementById('cloak-icon').value = preset.icon;
        localStorage.setItem('cloakTitle', preset.title);
        localStorage.setItem('cloakIcon', preset.icon);
    }
}

function applyCustomCloak() {
    const title = document.getElementById('cloak-title').value;
    const iconUrl = document.getElementById('cloak-icon').value;
    setTabIdentity(title, iconUrl);
    localStorage.setItem('cloakTitle', title);
    localStorage.setItem('cloakIcon', iconUrl);
}

let panicKeySetting = '';
let panicUrlSetting = '';

function savePanicSettings() {
    panicKeySetting = document.getElementById('panic-key').value.trim();
    panicUrlSetting = document.getElementById('panic-url').value.trim();
    localStorage.setItem('panicKey', panicKeySetting);
    localStorage.setItem('panicUrl', panicUrlSetting);
    alert('Panic Key settings saved!');
}

document.addEventListener('keydown', function (e) {
    if (!panicKeySetting) return;
    if (e.key.toLowerCase() === panicKeySetting.toLowerCase() || e.code.toLowerCase() === panicKeySetting.toLowerCase()) {
        let targetUrl = panicUrlSetting || 'https://www.google.com';
        if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
            targetUrl = 'https://' + targetUrl;
        }
        window.location.href = targetUrl;
    }
});

let isAutoBlurActive = false;

function toggleAutoBlurCloak(enabled) {
    isAutoBlurActive = enabled;
    localStorage.setItem('autoBlurCloak', enabled);
}

window.addEventListener('blur', () => {
    if (isAutoBlurActive) {
        document.title = 'Google Drive';
        let link = document.querySelector("link[rel*='icon']");
        if (link) link.href = cloakPresets['drive'].icon;
    }
});

window.addEventListener('focus', () => {
    if (isAutoBlurActive) {
        document.title = currentActiveTitle;
        let link = document.querySelector("link[rel*='icon']");
        if (link) link.href = currentActiveIcon;
    }
});

function openAboutBlank() {
    const newWindow = window.open('about:blank', '_blank');
    if (!newWindow) {
        alert('Pop-up blocked! Please allow pop-ups to launch in about:blank.');
        return;
    }

    const doc = newWindow.document;
    const iframe = doc.createElement('iframe');
    iframe.style.width = '100vw';
    iframe.style.height = '100vh';
    iframe.style.border = 'none';
    iframe.style.position = 'fixed';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.src = window.location.href;

    doc.body.style.margin = '0';
    doc.body.style.height = '100vh';
    doc.body.appendChild(iframe);

    window.location.replace('https://www.google.com');
}

// --- Load Saved Data ---
function loadSavedData() {
    renderDots();
    updatePaginationUI();
    initPerformanceAndGifFreeze();
    initSpeechBubbles();
    initMusicPlayer();

    const savedTheme = localStorage.getItem('selectedTheme');
    if (savedTheme) setTheme(savedTheme);

    const savedTitle = localStorage.getItem('cloakTitle');
    const savedIcon = localStorage.getItem('cloakIcon');
    if (savedTitle) {
        document.getElementById('cloak-title').value = savedTitle;
        setTabIdentity(savedTitle, savedIcon || '');
    }
    if (savedIcon) document.getElementById('cloak-icon').value = savedIcon;

    const savedPanicKey = localStorage.getItem('panicKey');
    const savedPanicUrl = localStorage.getItem('panicUrl');
    if (savedPanicKey) {
        panicKeySetting = savedPanicKey;
        document.getElementById('panic-key').value = savedPanicKey;
    }
    if (savedPanicUrl) {
        panicUrlSetting = savedPanicUrl;
        document.getElementById('panic-url').value = savedPanicUrl;
    }

    const savedAutoBlur = localStorage.getItem('autoBlurCloak') === 'true';
    isAutoBlurActive = savedAutoBlur;
    document.getElementById('auto-blur-cloak').checked = savedAutoBlur;
}

loadSavedData();

function exportDataJSON() {
    const backupData = {
        selectedTheme: localStorage.getItem('selectedTheme'),
        cloakTitle: localStorage.getItem('cloakTitle'),
        cloakIcon: localStorage.getItem('cloakIcon'),
        panicKey: localStorage.getItem('panicKey'),
        panicUrl: localStorage.getItem('panicUrl'),
        autoBlurCloak: localStorage.getItem('autoBlurCloak')
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "webstring_backup.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

function importDataJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            ['selectedTheme', 'cloakTitle', 'cloakIcon', 'panicKey', 'panicUrl', 'autoBlurCloak'].forEach(key => {
                if (importedData[key] !== undefined && importedData[key] !== null) {
                    localStorage.setItem(key, importedData[key]);
                }
            });
            alert('Data successfully loaded! Applying settings...');
            loadSavedData();
        } catch (error) {
            alert('Error parsing JSON file.');
        }
        event.target.value = '';
    };
    reader.readAsText(file);
}

// --- Inject WS-99 Loading Screen Styles ---
const wiiLoadingStyles = document.createElement('style');
wiiLoadingStyles.innerHTML = `
    .wii-loading-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.88);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease-in-out;
    }

    .wii-loading-overlay.active {
        opacity: 1;
        pointer-events: auto;
    }

    .wii-loading-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        grid-template-rows: repeat(3, 1fr);
        gap: 8px;
        width: 85%;
        height: 65%;
    }

    .wii-loading-box {
        background: #221d1a;
        border: 2px solid #ff9f43;
        border-radius: 10px;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #ff9f43;
        font-size: 0.85rem;
        font-weight: bold;
        animation: wiiPulse 0.8s infinite alternate;
    }

    @keyframes wiiPulse {
        0% { background: #1a1614; opacity: 0.5; }
        100% { background: #332720; opacity: 1; }
    }
`;
document.head.appendChild(wiiLoadingStyles);

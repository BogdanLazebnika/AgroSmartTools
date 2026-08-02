/* ============================================================
   ФАЙЛ: script.js
   ВЕРСІЯ: 2.5 — ПРАВИЛЬНА ЛОГІКА ПОМІЧНИКА
   ОПИС: 
   - Помічник показує ТІЛЬКИ продукти, які підходять під ВСІ вибрані параметри
   - Автоматичне виявлення даних з products.js
   - Розумний пошук
   - Фільтрація за типом, місцем, культурою
   ============================================================ */

/* ============================================================
   ДОПОМІЖНІ ФУНКЦІЇ (ОГОЛОШУЮТЬСЯ ПЕРШИМИ)
   ============================================================ */

function placeLabel(pl) {
    const map = { 
        city: '🌿 Город', 
        greenhouse: '🌱 Теплиця', 
        garden: '🌳 Сад', 
        field: '🌾 Поле', 
        berry: '🫐 Ягідник' 
    };
    return map[pl] || pl;
}

function cropLabel(cr) {
    const map = {
        'crop-tomato': '🍅 Томат',
        'crop-cucumber': '🥒 Огірок',
        'crop-pepper': '🌶 Перець',
        'crop-potato': '🥔 Картопля',
        'crop-strawberry': '🍓 Полуниця',
        'crop-grape': '🍇 Виноград',
        'crop-apple': '🍎 Яблуня',
        'crop-universal': '🌿 Універсальна',
        'crop-soy': '🌱 Соя',
        'crop-wheat': '🌾 Пшениця',
        'crop-corn': '🌽 Кукурудза',
        'crop-sunflower': '🌻 Соняшник'
    };
    return map[cr] || cr;
}

function problemLabel(pr) {
    const map = {
        pests: '🐜 Шкідники',
        diseases: '🍄 Хвороби',
        nutrition: '🌿 Живлення',
        stress: '💧 Стрес',
        prevention: '🛡️ Профілактика'
    };
    return map[pr] || pr;
}

function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

function copyText(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('📋 Скопійовано!');
    }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('📋 Скопійовано!');
    });
}

/* ============================================================
   ТЕМА
   ============================================================ */

let currentTheme = 'light';

function toggleTheme() {
    if (currentTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.getElementById('themeIcon').textContent = '☀️';
        currentTheme = 'dark';
    } else {
        document.documentElement.removeAttribute('data-theme');
        document.getElementById('themeIcon').textContent = '🌙';
        currentTheme = 'light';
    }
}

document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

/* ============================================================
   АВТОМАТИЧНЕ ВИЯВЛЕННЯ ДАНИХ З products.js
   ============================================================ */

function getUniqueValues(field) {
    const values = new Set();
    if (!products || products.length === 0) return values;
    products.forEach(p => {
        if (Array.isArray(p[field])) {
            p[field].forEach(v => values.add(v));
        } else if (p[field]) {
            values.add(p[field]);
        }
    });
    return values;
}

/**
 * Автоматично будує фільтри на основі даних
 */
function buildAutoFilters() {
    const filterSection = document.getElementById('filterSection');
    if (!filterSection) return;
    
    const viewToggle = filterSection.querySelector('.view-toggle');
    filterSection.innerHTML = '';
    
    // 1. Фільтр за типом
    const typeGroup = document.createElement('div');
    typeGroup.className = 'filter-group';
    typeGroup.innerHTML = `<span class="filter-label">Тип</span>`;
    const types = getUniqueValues('type');
    typeGroup.innerHTML += `<span class="tag active" data-filter="all">Всі</span>`;
    types.forEach(t => {
        const label = t === 'bio' ? '🟢 Біо' : '🟠 Хімія';
        typeGroup.innerHTML += `<span class="tag" data-filter="${t}">${label}</span>`;
    });
    filterSection.appendChild(typeGroup);
    
    // 2. Фільтр за місцями
    const placeGroup = document.createElement('div');
    placeGroup.className = 'filter-group';
    placeGroup.innerHTML = `<span class="filter-label">Місце</span>`;
    const places = getUniqueValues('places');
    places.forEach(p => {
        placeGroup.innerHTML += `<span class="tag" data-filter="${p}">${placeLabel(p)}</span>`;
    });
    filterSection.appendChild(placeGroup);
    
    // 3. Фільтр за культурами
    const cropGroup = document.createElement('div');
    cropGroup.className = 'filter-group';
    cropGroup.innerHTML = `<span class="filter-label">Культура</span>`;
    const crops = getUniqueValues('crops');
    crops.forEach(c => {
        cropGroup.innerHTML += `<span class="tag" data-filter="${c}">${cropLabel(c)}</span>`;
    });
    filterSection.appendChild(cropGroup);
    
    // 4. Повертаємо view-toggle
    if (viewToggle) {
        filterSection.appendChild(viewToggle);
    }
    
    // Переприв'язуємо події
    document.querySelectorAll('#filterSection .tag').forEach(tag => {
        tag.addEventListener('click', handleFilterClick);
    });
}

/**
 * Автоматично будує опції помічника
 */
function buildAssistantOptions() {
    const placeContainer = document.querySelector('.options[data-step="place"]');
    if (placeContainer) {
        placeContainer.innerHTML = '';
        const places = getUniqueValues('places');
        places.forEach(p => {
            const opt = document.createElement('span');
            opt.className = 'opt';
            opt.dataset.value = p;
            opt.textContent = placeLabel(p);
            placeContainer.appendChild(opt);
        });
        placeContainer.querySelectorAll('.opt').forEach(el => {
            el.addEventListener('click', handleAssistantPlaceClick);
        });
    }
    
    const problemContainer = document.querySelector('.options[data-step="problem"]');
    if (problemContainer) {
        problemContainer.innerHTML = '';
        const problems = getUniqueValues('problems');
        problems.forEach(p => {
            const opt = document.createElement('span');
            opt.className = 'opt';
            opt.dataset.value = p;
            opt.textContent = problemLabel(p);
            problemContainer.appendChild(opt);
        });
        problemContainer.querySelectorAll('.opt').forEach(el => {
            el.addEventListener('click', handleAssistantProblemClick);
        });
    }
}

/* ============================================================
   СТАН
   ============================================================ */

let selectedFilters = new Set(['all']);
let searchQuery = '';
let currentView = 'grid';
let assistantState = { place: null, problem: null, detail: 'all' };

/* ============================================================
   РЕНДЕРИНГ КАРТОК
   ============================================================ */


<<<<<<< Updated upstream
/* ===== РЕНДЕРИНГ КАРТОК ===== */
=======
>>>>>>> Stashed changes
function renderCards(productList, containerId = 'productGrid', noResultId = 'noResults', view = currentView) {
    const grid = document.getElementById(containerId);
    const noResult = document.getElementById(noResultId);
    if (!grid) return;

    if (productList.length === 0) {
        grid.innerHTML = '';
        if (noResult) noResult.classList.remove('hidden');
        return;
    }
    if (noResult) noResult.classList.add('hidden');

    grid.className = `grid ${view}`;

    grid.innerHTML = productList.map(p => {
        const cropTags = p.crops ? p.crops.map(c => `<span class="crop-tag">${cropLabel(c)}</span>`).join(' ') : '';
        
        // Генеруємо переваги
        const advantagesHtml = p.advantages && p.advantages.length > 0 
            ? `<div class="advantages">
                <strong>✅ Переваги:</strong>
                <ul>${p.advantages.map(a => `<li>${a}</li>`).join('')}</ul>
               </div>`
            : '';
        
        // Генеруємо активні компоненти
        const activeHtml = p.active && p.active.length > 0 
            ? `<div class="active-components">
                <strong>🧪 Активні компоненти:</strong>
                <span>${p.active.join(' • ')}</span>
               </div>`
            : '';
        
        // Генеруємо ціль
        const targetHtml = p.target 
            ? `<div class="target"><strong>🎯 Ціль:</strong> ${p.target}</div>`
            : '';

        return `
            <div class="card" data-id="${p.id}">
                <div class="card-top">
                    <div>
                        <div class="badge ${p.type}">${p.type === 'bio' ? '🟢 Біо' : '🟠 Хімія'}</div>
                        <h3>${p.name}</h3>
                    </div>
                </div>
                <div class="sub">
                    ${p.places.map(pl => `<span class="place">${placeLabel(pl)}</span>`).join(' ')}
                    ${cropTags}
                </div>
                <div class="card-body">
                    <p>${p.description}</p>
                    
                    <!-- НОВІ ПОЛЯ -->
                    ${targetHtml}
                    ${advantagesHtml}
                    ${activeHtml}
                    
                    <div class="script-preview">
                        <strong>📋 Скрипт</strong>
                        ${p.script}
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn-sm" data-script="${p.script.replace(/"/g, '&quot;')}">📋 Скрипт</button>
                    <button class="btn-sm primary" data-detail="${p.id}">📄 Детально</button>
                </div>
            </div>
        `;
    }).join('');

    grid.querySelectorAll('[data-script]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            copyText(btn.getAttribute('data-script'));
        });
    });

    grid.querySelectorAll('[data-detail]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute('data-detail'));
            const product = products.find(p => p.id === id);
            if (product) openDetailModal(product);
        });
    });
}



/* ============================================================
   ПОШУК (ПРОСТИЙ І ТОЧНИЙ)
   ============================================================ */

function searchProducts(query, productList) {
    if (!query.trim()) return productList;
    
    const q = query.toLowerCase().trim();
    const words = q.split(/\s+/);
    
    return productList.filter(p => {
        const searchText = [
            p.name.toLowerCase(),
            p.description.toLowerCase(),
            ...(p.detail || []).map(d => d.toLowerCase()),
            ...(p.problems || []).map(pr => pr.toLowerCase())
        ].join(' ');
        
        return words.every(word => searchText.includes(word));
    });
}

/* ============================================================
   ФІЛЬТРАЦІЯ (ДЛЯ ГОЛОВНОЇ СТОРІНКИ)
   ============================================================ */

function getFilteredProducts() {
    let list = [...products];
    
    const hasAll = selectedFilters.has('all');
    if (!hasAll) {
        const typeFilters = ['bio', 'chem'].filter(t => selectedFilters.has(t));
        const placeFilters = Array.from(getUniqueValues('places')).filter(p => selectedFilters.has(p));
        const cropFilters = Array.from(getUniqueValues('crops')).filter(c => selectedFilters.has(c));
        
        if (typeFilters.length > 0) {
            list = list.filter(p => typeFilters.includes(p.type));
        }
        if (placeFilters.length > 0) {
            list = list.filter(p => p.places.some(pl => placeFilters.includes(pl)));
        }
        if (cropFilters.length > 0) {
            list = list.filter(p => p.crops && p.crops.some(c => cropFilters.includes(c)));
        }
    }
    
    if (searchQuery.trim()) {
        list = searchProducts(searchQuery, list);
    }
    
    return list;
}

function updateProductGrid() {
    const filtered = getFilteredProducts();
    renderCards(filtered, 'productGrid', 'noResults', currentView);
}

<<<<<<< Updated upstream
/* ===== ФІЛЬТРИ (ТЕГИ) ===== */
document.querySelectorAll('#filterSection .tag').forEach(tag => {
    tag.addEventListener('click', () => {
        const val = tag.dataset.filter;

        if (val === 'all') {
            selectedFilters.clear();
            selectedFilters.add('all');
            document.querySelectorAll('#filterSection .tag').forEach(t => t.classList.remove('active'));
            tag.classList.add('active');
        } else {
            selectedFilters.delete('all');
            document.querySelector('#filterSection .tag[data-filter="all"]').classList.remove('active');

            if (selectedFilters.has(val)) {
                selectedFilters.delete(val);
                tag.classList.remove('active');
            } else {
                selectedFilters.add(val);
                tag.classList.add('active');
            }

            if (selectedFilters.size === 0) {
                selectedFilters.add('all');
                document.querySelector('#filterSection .tag[data-filter="all"]').classList.add('active');
            }
        }
        updateProductGrid();
    });
});

/* ===== ПОШУК ===== */
document.getElementById('searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    updateProductGrid();
});

/* ===== СКИДАННЯ ФІЛЬТРІВ ===== */
document.getElementById('resetFiltersBtn').addEventListener('click', () => {
    selectedFilters.clear();
    selectedFilters.add('all');
    document.querySelectorAll('#filterSection .tag').forEach(t => t.classList.remove('active'));
    document.querySelector('#filterSection .tag[data-filter="all"]').classList.add('active');
    document.getElementById('searchInput').value = '';
    searchQuery = '';
    updateProductGrid();
    showToast('↺ Фільтри скинуто');
});

/* ===== ПЕРЕКЛЮЧЕННЯ ВИГЛЯДУ ===== */
document.querySelectorAll('.view-toggle button').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.view-toggle button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentView = btn.dataset.view;
        updateProductGrid();
    });
});

/* ===== МОДАЛКА ДЕТАЛЕЙ ПРОДУКТУ ===== */
=======
/* ============================================================
   ОБРОБНИКИ ПОДІЙ ДЛЯ ФІЛЬТРІВ
   ============================================================ */

function handleFilterClick(e) {
    const tag = e.currentTarget;
    const val = tag.dataset.filter;
    
    if (val === 'all') {
        selectedFilters.clear();
        selectedFilters.add('all');
        document.querySelectorAll('#filterSection .tag').forEach(t => t.classList.remove('active'));
        tag.classList.add('active');
    } else {
        selectedFilters.delete('all');
        document.querySelector('#filterSection .tag[data-filter="all"]')?.classList.remove('active');
        
        if (selectedFilters.has(val)) {
            selectedFilters.delete(val);
            tag.classList.remove('active');
        } else {
            selectedFilters.add(val);
            tag.classList.add('active');
        }
        
        if (selectedFilters.size === 0) {
            selectedFilters.add('all');
            document.querySelector('#filterSection .tag[data-filter="all"]')?.classList.add('active');
        }
    }
    updateProductGrid();
}

/* ============================================================
   ОБРОБНИКИ ПОДІЙ ДЛЯ ПОМІЧНИКА
   ============================================================ */

function handleAssistantPlaceClick(e) {
    const el = e.currentTarget;
    document.querySelectorAll('.options[data-step="place"] .opt').forEach(o => o.classList.remove('active'));
    el.classList.add('active');
    assistantState.place = el.dataset.value;
    
    // ОНОВЛЮЄМО ОПЦІЇ ПРОБЛЕМ — ПОКАЗУЄМО ТІЛЬКИ ТІ, ЩО Є ДЛЯ ЦЬОГО МІСЦЯ
    updateAssistantProblems();
    updateAssistantDetails();
    updateAssistantResults();
}

function handleAssistantProblemClick(e) {
    const el = e.currentTarget;
    document.querySelectorAll('.options[data-step="problem"] .opt').forEach(o => o.classList.remove('active'));
    el.classList.add('active');
    assistantState.problem = el.dataset.value;
    assistantState.detail = 'all';
    updateAssistantDetails();
    updateAssistantResults();
}

/**
 * ОНОВЛЕНА ЛОГІКА: показуємо ТІЛЬКИ ті продукти, які підходять під ВСІ параметри
 */
function updateAssistantProblems() {
    const problemContainer = document.querySelector('.options[data-step="problem"]');
    if (!problemContainer) return;
    
    const place = assistantState.place;
    
    // Якщо місце не вибрано — показуємо всі проблеми
    if (!place) {
        problemContainer.innerHTML = '';
        const allProblems = getUniqueValues('problems');
        allProblems.forEach(p => {
            const opt = document.createElement('span');
            opt.className = 'opt';
            opt.dataset.value = p;
            opt.textContent = problemLabel(p);
            problemContainer.appendChild(opt);
        });
        problemContainer.querySelectorAll('.opt').forEach(el => {
            el.addEventListener('click', handleAssistantProblemClick);
        });
        return;
    }
    
    // Збираємо ПРОБЛЕМИ, які Є в продуктах для вибраного МІСЦЯ
    const availableProblems = new Set();
    products.forEach(p => {
        if (p.places && p.places.includes(place) && p.problems) {
            p.problems.forEach(pr => availableProblems.add(pr));
        }
    });
    
    // Оновлюємо відображення
    problemContainer.innerHTML = '';
    const sortedProblems = Array.from(availableProblems).sort();
    sortedProblems.forEach(p => {
        const opt = document.createElement('span');
        opt.className = 'opt';
        opt.dataset.value = p;
        opt.textContent = problemLabel(p);
        problemContainer.appendChild(opt);
    });
    
    // Якщо немає жодної проблеми — показуємо повідомлення
    if (sortedProblems.length === 0) {
        problemContainer.innerHTML = `<span class="opt disabled">Немає продуктів для цього місця</span>`;
    }
    
    // Переприв'язуємо події
    problemContainer.querySelectorAll('.opt:not(.disabled)').forEach(el => {
        el.addEventListener('click', handleAssistantProblemClick);
    });
}

function updateAssistantDetails() {
    const container = document.getElementById('detailOptions');
    if (!container) return;
    
    const { place, problem } = assistantState;
    
    // Якщо немає місця або проблеми — показуємо підказку
    if (!place || !problem) {
        container.innerHTML = `<span class="opt disabled">${!place ? 'Оберіть місце спочатку' : 'Оберіть проблему спочатку'}</span>`;
        return;
    }
    
    // Збираємо ДЕТАЛІ, які Є в продуктах для вибраного МІСЦЯ + ПРОБЛЕМИ
    const availableDetails = new Set();
    products.forEach(p => {
        if (p.places && p.places.includes(place) && 
            p.problems && p.problems.includes(problem) && 
            p.detail) {
            p.detail.forEach(d => availableDetails.add(d));
        }
    });
    
    // Будуємо опції
    let html = `<span class="opt ${assistantState.detail === 'all' ? 'active' : ''}" data-value="all">Всі</span>`;
    const sortedDetails = Array.from(availableDetails).sort();
    sortedDetails.forEach(d => {
        const active = assistantState.detail === d ? 'active' : '';
        html += `<span class="opt ${active}" data-value="${d}">${d}</span>`;
    });
    container.innerHTML = html;
    
    // Якщо немає деталей — показуємо повідомлення
    if (sortedDetails.length === 0) {
        container.innerHTML = `<span class="opt disabled">Немає конкретики для цього вибору</span>`;
    }
    
    // Переприв'язуємо події
    container.querySelectorAll('.opt:not(.disabled)').forEach(el => {
        el.addEventListener('click', () => {
            if (el.classList.contains('disabled')) return;
            const val = el.dataset.value;
            container.querySelectorAll('.opt').forEach(o => o.classList.remove('active'));
            el.classList.add('active');
            assistantState.detail = val;
            updateAssistantResults();
        });
    });
}

function updateAssistantStatus() {
    const { place, problem, detail } = assistantState;
    const placeEl = document.querySelector('#statusPlace .highlight');
    const problemEl = document.querySelector('#statusProblem .highlight');
    const detailEl = document.querySelector('#statusDetail .highlight');
    const countEl = document.querySelector('#statusCount .highlight');
    
    if (placeEl) placeEl.textContent = place ? placeLabel(place) : 'не обрано';
    if (problemEl) problemEl.textContent = problem || 'не обрано';
    if (detailEl) detailEl.textContent = detail && detail !== 'all' ? detail : '—';
    
    // Підрахунок ТІЛЬКИ тих продуктів, які підходять під ВСІ параметри
    let filtered = products;
    if (place) filtered = filtered.filter(p => p.places && p.places.includes(place));
    if (problem) filtered = filtered.filter(p => p.problems && p.problems.includes(problem));
    if (detail && detail !== 'all') {
        filtered = filtered.filter(p => p.detail && p.detail.some(d => d.toLowerCase().includes(detail.toLowerCase())));
    }
    if (countEl) countEl.textContent = filtered.length;
}

function updateAssistantResults() {
    const { place, problem, detail } = assistantState;
    const grid = document.getElementById('assistantGrid');
    const noResult = document.getElementById('assistantNoResults');
    if (!grid) return;

    // Фільтруємо ТІЛЬКИ ті продукти, які підходять під ВСІ параметри
    let filtered = products;
    if (place) filtered = filtered.filter(p => p.places && p.places.includes(place));
    if (problem) filtered = filtered.filter(p => p.problems && p.problems.includes(problem));
    if (detail && detail !== 'all') {
        filtered = filtered.filter(p => p.detail && p.detail.some(d => d.toLowerCase().includes(detail.toLowerCase())));
    }

    updateAssistantStatus();

    if (!place || !problem) {
        grid.innerHTML = '<div class="text-muted" style="padding:20px; text-align:center;">Оберіть місце вирощування та проблему</div>';
        if (noResult) noResult.classList.add('hidden');
        return;
    }

    if (filtered.length === 0) {
        grid.innerHTML = '';
        if (noResult) noResult.classList.remove('hidden');
    } else {
        if (noResult) noResult.classList.add('hidden');
        renderCards(filtered, 'assistantGrid', 'assistantNoResults', 'grid');
    }
}


/* ============================================================
   МОДАЛКА ДЕТАЛЕЙ — ОНОВЛЕНО З НОВИМИ ПОЛЯМИ
   ============================================================ */

>>>>>>> Stashed changes
function openDetailModal(product) {
    const modal = document.getElementById('detailModal');
    const content = document.getElementById('detailModalContent');
    if (!modal || !content) return;

    const cropTags = product.crops ? product.crops.map(c => `<span>${cropLabel(c)}</span>`).join('') : '';
    
    // Генеруємо переваги для модалки
    const advantagesHtml = product.advantages && product.advantages.length > 0 
        ? `<div class="section">
            <h4>✅ Переваги</h4>
            <ul>${product.advantages.map(a => `<li>${a}</li>`).join('')}</ul>
           </div>`
        : '';
    
    // Генеруємо активні компоненти для модалки
    const activeHtml = product.active && product.active.length > 0 
        ? `<div class="section">
            <h4>🧪 Активні компоненти</h4>
            <ul>${product.active.map(a => `<li>${a}</li>`).join('')}</ul>
           </div>`
        : '';
    
    // Генеруємо ціль для модалки
    const targetHtml = product.target 
        ? `<div class="section">
            <h4>🎯 Цільове призначення</h4>
            <ul><li>${product.target}</li></ul>
           </div>`
        : '';

    content.innerHTML = `
        <div class="modal-header">
            <div>
                <span class="modal-badge ${product.type}">${product.type === 'bio' ? '🟢 Біо' : '🟠 Хімія'}</span>
                <h2>${product.name}</h2>
            </div>
            <button class="modal-close" id="detailModalClose">✕</button>
        </div>
        <div class="modal-body">
            <div class="meta">
                ${product.places.map(pl => `<span>${placeLabel(pl)}</span>`).join('')}
                ${cropTags}
            </div>

            <div class="full-desc">
                ${product.full}
            </div>

            ${product.dosage ? `<div style="margin: 8px 0 12px; padding: 8px 16px; background: var(--bg-filter); border-radius: var(--radius-sm); font-size: 14px; color: var(--text-secondary);"><strong>💧 Дозування:</strong> ${product.dosage}</div>` : ''}

            <!-- НОВІ ПОЛЯ В МОДАЛЦІ -->
            ${targetHtml}
            ${advantagesHtml}
            ${activeHtml}

            <div class="section">
                <h4>🔗 Сумісність</h4>
                <ul><li>${product.compatibility}</li></ul>
            </div>

            <div class="section">
                <h4>🚫 Не змішувати з</h4>
                <ul><li>${product.notMix}</li></ul>
            </div>

            <div class="section">
                <h4>📅 Коли застосовувати</h4>
                <ul><li>${product.when}</li></ul>
            </div>

            <div class="script-box">
                <strong>📋 Готовий скрипт для клієнта</strong>
                <p>${product.script}</p>
                <button class="btn-sm primary" data-script="${product.script.replace(/"/g, '&quot;')}">📋 Скопіювати скрипт</button>
            </div>
        </div>
    `;

    modal.classList.add('show');

    content.querySelector('#detailModalClose')?.addEventListener('click', () => {
        modal.classList.remove('show');
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('show');
    });

    content.querySelector('[data-script]')?.addEventListener('click', () => {
        const text = content.querySelector('[data-script]').getAttribute('data-script');
        copyText(text);
    });
}

<<<<<<< Updated upstream
/* ===== ПОМІЧНИК ===== */
function getDetailOptions(problem) {
    const map = {
        pests: ['трипс', 'попелиця', 'білокрилка', 'павутинний кліщ', 'гусениці', 'нематода', 'колорадський жук', 'ґрунтові шкідники'],
        diseases: ['фітофтора', 'борошниста роса', 'сіра гниль', 'бактеріоз', 'фузаріоз', 'альтернаріоз'],
        nutrition: ['азот', 'фосфор', 'калій', 'бор', 'цинк', 'залізо', 'магній', 'комплексне'],
        stress: ['стрес', 'посуха', 'спека', 'заморозки', 'пересадка', 'гербіцидний стрес'],
        prevention: ['профілактика', 'імунітет', 'стимуляція', 'коренеутворення']
    };
    return map[problem] || [];
}

function updateAssistantDetails() {
    const container = document.getElementById('detailOptions');
    if (!assistantState.problem) {
        container.innerHTML = `<span class="opt disabled" data-value="none">Оберіть проблему спочатку</span>`;
        return;
    }
    const opts = getDetailOptions(assistantState.problem);
    let html = `<span class="opt ${assistantState.detail === 'all' ? 'active' : ''}" data-value="all">Всі</span>`;
    opts.forEach(d => {
        const active = assistantState.detail === d ? 'active' : '';
        html += `<span class="opt ${active}" data-value="${d}">${d}</span>`;
    });
    container.innerHTML = html;

    container.querySelectorAll('.opt').forEach(el => {
        el.addEventListener('click', () => {
            if (el.classList.contains('disabled')) return;
            const val = el.dataset.value;
            container.querySelectorAll('.opt').forEach(o => o.classList.remove('active'));
            el.classList.add('active');
            assistantState.detail = val;
            updateAssistantResults();
        });
    });
}

function updateAssistantStatus() {
    const { place, problem, detail } = assistantState;
    document.querySelector('#statusPlace .highlight').textContent = place ? placeLabel(place) : 'не обрано';
    document.querySelector('#statusProblem .highlight').textContent = problem || 'не обрано';
    document.querySelector('#statusDetail .highlight').textContent = detail && detail !== 'all' ? detail : '—';

    let filtered = products;
    if (place) filtered = filtered.filter(p => p.places.includes(place));
    if (problem) filtered = filtered.filter(p => p.problems.includes(problem));
    if (detail && detail !== 'all') {
        filtered = filtered.filter(p => p.detail.some(d => d.toLowerCase().includes(detail.toLowerCase())));
    }
    document.querySelector('#statusCount .highlight').textContent = filtered.length;
}

function updateAssistantResults() {
    const { place, problem, detail } = assistantState;
    const grid = document.getElementById('assistantGrid');
    const noResult = document.getElementById('assistantNoResults');

    let filtered = products;
    if (place) filtered = filtered.filter(p => p.places.includes(place));
    if (problem) filtered = filtered.filter(p => p.problems.includes(problem));
    if (detail && detail !== 'all') {
        filtered = filtered.filter(p => p.detail.some(d => d.toLowerCase().includes(detail.toLowerCase())));
    }

    updateAssistantStatus();

    if (!place || !problem) {
        grid.innerHTML = '<div class="text-muted" style="padding:20px; text-align:center;">Оберіть місце вирощування та проблему</div>';
        noResult.classList.add('hidden');
        return;
    }

    if (filtered.length === 0) {
        grid.innerHTML = '';
        noResult.classList.remove('hidden');
    } else {
        noResult.classList.add('hidden');
        renderCards(filtered, 'assistantGrid', 'assistantNoResults', 'grid');
    }
}

/* ===== ПОДІЇ ПОМІЧНИКА ===== */
document.querySelectorAll('.options[data-step="place"] .opt').forEach(el => {
    el.addEventListener('click', () => {
        document.querySelectorAll('.options[data-step="place"] .opt').forEach(o => o.classList.remove('active'));
        el.classList.add('active');
        assistantState.place = el.dataset.value;
        updateAssistantResults();
    });
});

document.querySelectorAll('.options[data-step="problem"] .opt').forEach(el => {
    el.addEventListener('click', () => {
        document.querySelectorAll('.options[data-step="problem"] .opt').forEach(o => o.classList.remove('active'));
        el.classList.add('active');
        assistantState.problem = el.dataset.value;
        assistantState.detail = 'all';
        updateAssistantDetails();
        updateAssistantResults();
    });
});

/* ===== ІНІЦІАЛІЗАЦІЯ ПОМІЧНИКА ===== */
updateAssistantDetails();
updateAssistantResults();

/* ===== НАВІГАЦІЯ ===== */
=======
/* ============================================================
   НАВІГАЦІЯ
   ============================================================ */

>>>>>>> Stashed changes
document.querySelectorAll('#mainNav a[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;
        if (page === 'detail') return;

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        const targetPage = document.getElementById(`page-${page}`);
        if (targetPage) targetPage.classList.add('active');
        document.querySelectorAll('#mainNav a').forEach(a => a.classList.remove('active'));
        link.classList.add('active');
    });
});

/* ============================================================
   МОДАЛКА СИМПТОМІВ
   ============================================================ */

const symptomModal = document.getElementById('symptomModal');

document.getElementById('symptomModalBtn')?.addEventListener('click', () => {
    if (symptomModal) {
        symptomModal.classList.add('show');
        document.getElementById('symptomInput').value = '';
        document.getElementById('symptomResults').innerHTML = '';
        setTimeout(() => document.getElementById('symptomInput')?.focus(), 100);
    }
});

document.getElementById('symptomClose')?.addEventListener('click', () => {
    if (symptomModal) symptomModal.classList.remove('show');
});
document.getElementById('symptomCloseBtn')?.addEventListener('click', () => {
    if (symptomModal) symptomModal.classList.remove('show');
});
symptomModal?.addEventListener('click', (e) => { 
    if (e.target === symptomModal) symptomModal.classList.remove('show'); 
});

document.getElementById('symptomSearch')?.addEventListener('click', () => {
    const input = document.getElementById('symptomInput');
    const results = document.getElementById('symptomResults');
    if (!input || !results) return;
    
    const query = input.value.trim().toLowerCase();
    if (!query) { 
        results.innerHTML = '<p class="text-muted">Введіть слово для пошуку</p>'; 
        return; 
    }

    const found = products.filter(p => {
        const searchable = [p.name, p.description, p.full, p.script, ...p.detail, ...p.problems].join(' ').toLowerCase();
        return searchable.includes(query);
    });

    if (found.length === 0) {
        results.innerHTML = `<p class="text-muted">Нічого не знайдено за запитом "${query}"</p>`;
    } else {
        let html = `<p style="font-weight:600; margin:6px 0 10px;">Знайдено ${found.length} продуктів:</p>`;
        found.forEach(p => {
            html += `
                <div class="symptom-result-item">
                    <div>
                        <span class="symptom-name">${p.name}</span>
                        <span class="symptom-desc"> — ${p.description}</span>
                    </div>
                    <button class="btn-sm" data-script="${p.script.replace(/"/g, '&quot;')}" style="padding:2px 14px; font-size:12px;">📋</button>
                </div>
            `;
        });
        results.innerHTML = html;
        results.querySelectorAll('[data-script]').forEach(btn => {
            btn.addEventListener('click', () => copyText(btn.getAttribute('data-script')));
        });
    }
});

document.getElementById('symptomInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('symptomSearch')?.click();
});

<<<<<<< Updated upstream
/* ===== ІНІЦІАЛІЗАЦІЯ ===== */
updateProductGrid();
=======
/* ============================================================
   ІНІЦІАЛІЗАЦІЯ
   ============================================================ */

if (typeof products === 'undefined') {
    console.error('❌ Помилка: масив products не знайдено');
} else {
    console.log(`✅ Завантажено ${products.length} продуктів`);
}

// Будуємо фільтри та опції
buildAutoFilters();
buildAssistantOptions();

// Ініціалізуємо помічника
updateAssistantProblems();  // ← ОНОВЛЕНО: спочатку показуємо всі проблеми
updateAssistantDetails();
updateAssistantResults();

// Пошук
document.getElementById('searchInput')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    updateProductGrid();
});

// Скидання фільтрів
document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
    selectedFilters.clear();
    selectedFilters.add('all');
    document.querySelectorAll('#filterSection .tag').forEach(t => t.classList.remove('active'));
    document.querySelector('#filterSection .tag[data-filter="all"]')?.classList.add('active');
    document.getElementById('searchInput').value = '';
    searchQuery = '';
    updateProductGrid();
    showToast('↺ Фільтри скинуто');
});

// Переключення вигляду
document.querySelectorAll('.view-toggle button').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.view-toggle button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentView = btn.dataset.view;
        updateProductGrid();
    });
});

// Фінальна ініціалізація
updateProductGrid();

// ============================================================
//  ДОДАТКОВО: ОНОВЛЕННЯ UI
// ============================================================

function rebuildUI() {
    buildAutoFilters();
    buildAssistantOptions();
    updateAssistantProblems();
    updateAssistantDetails();
    updateAssistantResults();
    updateProductGrid();
    console.log('🔄 UI оновлено!');
}

window.rebuildUI = rebuildUI;
window.products = products;

console.log('🚀 AgroHelper 2.5 — правильна логіка помічника активовано!');
console.log('💡 Для оновлення UI викличте rebuildUI()');
>>>>>>> Stashed changes

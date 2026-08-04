/* ============================================================
   AgroHelper 4.0 — Автоматичні фільтри + динамічні культури
   ============================================================ */

// ===== СТАН =====
let filters = new Set(['all']);
let query = '';
let view = 'grid';
let assistant = { place: null, problem: null, detail: 'all' };
let theme = 'light';

// ===== ДОПОМІЖНІ ФУНКЦІЇ =====
const placeMap = { city: '🌿 Город', greenhouse: '🌱 Теплиця', garden: '🌳 Сад', field: '🌾 Поле', berry: '🫐 Ягідник', farm: '🚜 Ферма', pond: '🌊 Водойма', storage: '🏢 склад' };
const problemMap = { pests: '🪳 Шкідники', nutrition: '🌿 Живлення', growth: '🌱 Ріст', stress: '💧 Стрес', prevention: '🛡️ Профілактика', disease: '🦠 Хвороби', fungus: '🍄 Грибкові хвороби', soil: '🌍 Ґрунт', rot: '🍂 Гниль', insects: '🐜 Комахи', mites: '🕷️ Павутинний кліщ', caterpillars: '🦋 Гусениці', aphids: '🐝 Тля', nematodes: '🪱 Нематоди', roots: '🥕 Корені', residues: '🍂 Рештки', compost: '♻️ Компост', organic: '🌿 Органічні відходи', algae: ' 🌿 Водорості', sludge: 'мул', odor: 'запах', water: 'вода', waste: 'відходи', ammonia: 'аміак', rodents: '🐭 Гризуни', storage: 'зберігання', field: 'поле', washoff: 'змивання', coverage: 'покриття', spray: 'спрей', penetration: 'проникнення', 'hard-water': 'жорстка вода', 'high-ph': 'високий pH', precipitation: 'опади', equipment: 'обладнання', contamination: 'забруднення' };


function placeLabel(p) { return placeMap[p] || p; }
function problemLabel(p) { return problemMap[p] || p; }

function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2000);
}

function copyText(text) {
    navigator.clipboard.writeText(text).then(() => showToast('📋 Скопійовано!'))
        .catch(() => {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast('📋 Скопійовано!');
        });
}

// ===== ТЕМА =====
document.getElementById('themeToggle')?.addEventListener('click', () => {
    if (theme === 'light') {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.getElementById('themeToggle').textContent = '☀️';
        theme = 'dark';
    } else {
        document.documentElement.removeAttribute('data-theme');
        document.getElementById('themeToggle').textContent = '🌙';
        theme = 'light';
    }
});

// ===== УНІКАЛЬНІ ЗНАЧЕННЯ =====
function unique(field) {
    const vals = new Set();
    if (!products || !products.length) return vals;
    products.forEach(p => {
        if (Array.isArray(p[field])) p[field].forEach(v => vals.add(v));
        else if (p[field]) vals.add(p[field]);
    });
    return vals;
}

/**
 * Отримує культури, які є в продуктах для конкретного місця
 */
function getCropsForPlace(place) {
    const crops = new Set();
    if (!place) {
        // Якщо місце не вибрано — повертаємо всі культури
        unique('crops').forEach(c => crops.add(c));
        return crops;
    }
    products.forEach(p => {
        if (p.places?.includes(place) && p.crops) {
            p.crops.forEach(c => crops.add(c));
        }
    });
    return crops;
}

/**
 * Отримує категорії, які є в продуктах для конкретного місця
 */
function getCategoriesForPlace(place) {
    const cats = new Set();
    if (!place) {
        unique('category').forEach(c => cats.add(c));
        return cats;
    }
    products.forEach(p => {
        if (p.places?.includes(place) && p.category) {
            cats.add(p.category);
        }
    });
    return cats;
}

// ===== ПОБУДОВА ФІЛЬТРІВ (АВТОМАТИЧНО) =====
function buildFilters() {
    const section = document.getElementById('filterSection');
    if (!section) return;
    const toggle = section.querySelector('.view-toggle');
    section.innerHTML = '';

    // Витягуємо вибране місце (якщо є)
    let selectedPlace = null;
    filters.forEach(f => {
        if (['city', 'greenhouse', 'garden', 'field', 'berry', 'farm', 'pond', 'storage'].includes(f)) {
            selectedPlace = f;
        }
    });

    // 1. Тип
    const g1 = document.createElement('div');
    g1.className = 'filter-group';
    g1.innerHTML = `<span class="filter-label">Тип</span><span class="tag active" data-filter="all">Всі</span>`;
    unique('type').forEach(t => {
        g1.innerHTML += `<span class="tag" data-filter="${t}">${t === 'bio' ? '🟢 Біо' : '🟠 Хімія'}</span>`;
    });
    section.appendChild(g1);

    // 2. Місце
    const g2 = document.createElement('div');
    g2.className = 'filter-group';
    g2.innerHTML = `<span class="filter-label">Місце</span>`;
    unique('places').forEach(p => {
        const active = filters.has(p) ? 'active' : '';
        g2.innerHTML += `<span class="tag ${active}" data-filter="${p}">${placeLabel(p)}</span>`;
    });
    section.appendChild(g2);

    // 3. Культура (ДИНАМІЧНА — залежить від вибраного місця)
    const g3 = document.createElement('div');
    g3.className = 'filter-group';
    g3.innerHTML = `<span class="filter-label">Культура</span>`;
    const crops = getCropsForPlace(selectedPlace);
    crops.forEach(c => {
        const active = filters.has(c) ? 'active' : '';
        g3.innerHTML += `<span class="tag ${active}" data-filter="${c}">${c}</span>`;
    });
    section.appendChild(g3);

    // 4. Категорія (ДИНАМІЧНА — залежить від вибраного місця)
    const cats = getCategoriesForPlace(selectedPlace);
    if (cats.size) {
        const g4 = document.createElement('div');
        g4.className = 'filter-group';
        g4.innerHTML = `<span class="filter-label">Категорія</span>`;
        cats.forEach(c => {
            const active = filters.has(c) ? 'active' : '';
            g4.innerHTML += `<span class="tag ${active}" data-filter="${c}">${c}</span>`;
        });
        section.appendChild(g4);
    }

    if (toggle) section.appendChild(toggle);
    
    // Підписуємо події
    document.querySelectorAll('#filterSection .tag').forEach(t => {
        t.addEventListener('click', handleFilter);
    });
}

// ===== ПОБУДОВА ПОМІЧНИКА =====
function buildAssistant() {
    // Місця
    const pc = document.querySelector('.options[data-step="place"]');
    if (pc) {
        pc.innerHTML = '';
        unique('places').forEach(p => {
            const el = document.createElement('span');
            el.className = 'opt';
            el.dataset.value = p;
            el.textContent = placeLabel(p);
            pc.appendChild(el);
        });
        pc.querySelectorAll('.opt').forEach(el => {
            el.addEventListener('click', handlePlace);
        });
    }

    // Проблеми
    const pr = document.querySelector('.options[data-step="problem"]');
    if (pr) {
        pr.innerHTML = '';
        unique('problems').forEach(p => {
            const el = document.createElement('span');
            el.className = 'opt';
            el.dataset.value = p;
            el.textContent = problemLabel(p);
            pr.appendChild(el);
        });
        pr.querySelectorAll('.opt').forEach(el => {
            el.addEventListener('click', handleProblem);
        });
    }
}

// ===== ОБРОБНИКИ ФІЛЬТРІВ =====
function handleFilter(e) {
    const tag = e.currentTarget;
    const val = tag.dataset.filter;

    if (val === 'all') {
        filters.clear();
        filters.add('all');
        document.querySelectorAll('#filterSection .tag').forEach(t => t.classList.remove('active'));
        tag.classList.add('active');
    } else {
        filters.delete('all');
        document.querySelector('#filterSection .tag[data-filter="all"]')?.classList.remove('active');
        if (filters.has(val)) {
            filters.delete(val);
            tag.classList.remove('active');
        } else {
            filters.add(val);
            tag.classList.add('active');
        }
        if (!filters.size) {
            filters.add('all');
            document.querySelector('#filterSection .tag[data-filter="all"]')?.classList.add('active');
        }
    }
    
    // ❌ ВИДАЛИ ЦЕЙ РЯДОК — він перебудовує всі фільтри і знищує активний стан!
    // buildFilters();
    
    // ✅ ТІЛЬКИ ОНОВЛЮЄМО ГРІД
    updateGrid();
}
// ===== ОБРОБНИКИ ПОМІЧНИКА =====
function handlePlace(e) {
    const el = e.currentTarget;
    document.querySelectorAll('.options[data-step="place"] .opt').forEach(o => o.classList.remove('active'));
    el.classList.add('active');
    assistant.place = el.dataset.value;
    updateAssistantProblems();
    updateAssistantDetails();
    updateAssistantResults();
}

function handleProblem(e) {
    const el = e.currentTarget;
    document.querySelectorAll('.options[data-step="problem"] .opt').forEach(o => o.classList.remove('active'));
    el.classList.add('active');
    assistant.problem = el.dataset.value;
    assistant.detail = 'all';
    updateAssistantDetails();
    updateAssistantResults();
}

// ===== ПОМІЧНИК — ДИНАМІЧНІ ОПЦІЇ =====
function updateAssistantProblems() {
    const container = document.querySelector('.options[data-step="problem"]');
    if (!container) return;
    const place = assistant.place;

    if (!place) {
        container.innerHTML = '';
        unique('problems').forEach(p => {
            const el = document.createElement('span');
            el.className = 'opt';
            el.dataset.value = p;
            el.textContent = problemLabel(p);
            container.appendChild(el);
        });
        container.querySelectorAll('.opt').forEach(el => {
            el.addEventListener('click', handleProblem);
        });
        return;
    }

    const available = new Set();
    products.forEach(p => {
        if (p.places?.includes(place) && p.problems) {
            p.problems.forEach(pr => available.add(pr));
        }
    });

    container.innerHTML = '';
    if (!available.size) {
        container.innerHTML = `<span class="opt disabled">Немає продуктів</span>`;
        return;
    }
    [...available].sort().forEach(p => {
        const el = document.createElement('span');
        el.className = 'opt';
        el.dataset.value = p;
        el.textContent = problemLabel(p);
        container.appendChild(el);
    });
    container.querySelectorAll('.opt:not(.disabled)').forEach(el => {
        el.addEventListener('click', handleProblem);
    });
}

function updateAssistantDetails() {
    const container = document.getElementById('detailOptions');
    if (!container) return;
    const { place, problem } = assistant;

    if (!place || !problem) {
        container.innerHTML = `<span class="opt disabled">${!place ? 'Оберіть місце' : 'Оберіть проблему'}</span>`;
        return;
    }

    const details = new Set();
    products.forEach(p => {
        if (p.places?.includes(place) && p.problems?.includes(problem) && p.detail) {
            p.detail.forEach(d => details.add(d));
        }
    });

    let html = `<span class="opt ${assistant.detail === 'all' ? 'active' : ''}" data-value="all">Всі</span>`;
    [...details].sort().forEach(d => {
        const active = assistant.detail === d ? 'active' : '';
        html += `<span class="opt ${active}" data-value="${d}">${d}</span>`;
    });
    container.innerHTML = html || `<span class="opt disabled">Немає деталей</span>`;

    container.querySelectorAll('.opt:not(.disabled)').forEach(el => {
        el.addEventListener('click', () => {
            if (el.classList.contains('disabled')) return;
            container.querySelectorAll('.opt').forEach(o => o.classList.remove('active'));
            el.classList.add('active');
            assistant.detail = el.dataset.value;
            updateAssistantResults();
        });
    });
}

function updateAssistantStatus() {
    const { place, problem, detail } = assistant;
    document.querySelector('#statusPlace b').textContent = place ? placeLabel(place) : 'не обрано';
    document.querySelector('#statusProblem b').textContent = problem || 'не обрано';
    document.querySelector('#statusDetail b').textContent = detail && detail !== 'all' ? detail : '—';

    let filtered = [...products];
    if (place) filtered = filtered.filter(p => p.places?.includes(place));
    if (problem) filtered = filtered.filter(p => p.problems?.includes(problem));
    if (detail && detail !== 'all') {
        filtered = filtered.filter(p => p.detail?.some(d => d.toLowerCase().includes(detail.toLowerCase())));
    }
    document.querySelector('#statusCount b').textContent = filtered.length;
}

function updateAssistantResults() {
    const { place, problem, detail } = assistant;
    const grid = document.getElementById('assistantGrid');
    const empty = document.getElementById('assistantEmpty');
    if (!grid) return;

    let filtered = [...products];
    if (place) filtered = filtered.filter(p => p.places?.includes(place));
    if (problem) filtered = filtered.filter(p => p.problems?.includes(problem));
    if (detail && detail !== 'all') {
        filtered = filtered.filter(p => p.detail?.some(d => d.toLowerCase().includes(detail.toLowerCase())));
    }

    updateAssistantStatus();

    if (!place || !problem) {
        grid.innerHTML = '<div class="empty"><span>👆</span><p>Оберіть місце та проблему</p></div>';
        empty?.classList.add('hidden');
        return;
    }

    if (!filtered.length) {
        grid.innerHTML = '';
        empty?.classList.remove('hidden');
    } else {
        empty?.classList.add('hidden');
        renderCards(filtered, 'assistantGrid', 'assistantEmpty', 'grid');
    }
}

// ===== РОЗУМНИЙ ПОШУК =====
function searchProducts(q, list) {
    if (!q.trim()) return list;
    const words = q.toLowerCase().trim().split(/\s+/);
    return list.filter(p => {
        const text = [
            p.name, p.description, p.full, p.script, p.target, p.category,
            ...(p.detail || []), ...(p.problems || []), ...(p.keywords || []),
            ...(p.places || []), ...(p.crops || [])
        ].join(' ').toLowerCase();
        return words.every(w => text.includes(w));
    });
}

// ===== ФІЛЬТРАЦІЯ (ПОВНІСТЮ АВТОМАТИЧНА) =====
function getFiltered() {
    let list = [...products];
    const hasAll = filters.has('all');

    if (!hasAll) {
        // 1. Фільтр за типом (Біо/Хімія)
        const typeF = ['bio', 'chem'].filter(t => filters.has(t));
        
        // 2. Фільтр за місцем
        const placeF = ['city', 'greenhouse', 'garden', 'field', 'berry', 'farm', 'pond', 'storage'].filter(p => filters.has(p));
        
        // 3. Фільтр за культурою
        const cropF = [...unique('crops')].filter(c => filters.has(c));
        
        // 4. Фільтр за категорією
        const catF = [...unique('category')].filter(c => filters.has(c));

        // ЗАСТОСОВУЄМО ВСІ ФІЛЬТРИ (раніше typeF не застосовувався!)
        if (typeF.length) {
            list = list.filter(p => typeF.includes(p.type));
        }
        if (placeF.length) {
            list = list.filter(p => p.places?.some(pl => placeF.includes(pl)));
        }
        if (cropF.length) {
            list = list.filter(p => p.crops?.some(c => cropF.includes(c)));
        }
        if (catF.length) {
            list = list.filter(p => catF.includes(p.category));
        }
    }

    if (query.trim()) list = searchProducts(query, list);
    return list;
}

// ===== РЕНДЕРИНГ КАРТОК =====
function renderCards(list, containerId = 'productGrid', emptyId = 'noResults', v = view) {
    const grid = document.getElementById(containerId);
    const empty = document.getElementById(emptyId);
    if (!grid) return;

    if (!list.length) {
        grid.innerHTML = '';
        if (empty) empty.classList.remove('hidden');
        return;
    }
    if (empty) empty.classList.add('hidden');

    grid.className = v === 'grid' ? 'grid grid-cards' : 'grid list';

    grid.innerHTML = list.map(p => {
        const places = p.places?.map(pl => placeLabel(pl)).join(' • ') || '';
        const problems = p.problems?.map(pr => problemLabel(pr)).slice(0, 3).join(' • ') || '';
        const more = p.problems?.length > 3 ? ` +${p.problems.length - 3}` : '';
        const phases = p.phase?.join(' • ') || '';

        return `
        <div class="card" data-id="${p.id}">
            ${p.image ? `<img src="${p.image}" alt="${p.name}" class="product-image" loading="lazy" onerror="this.style.display='none'" />` : ''}
            <div class="card-body">
                <div class="card-top">
                    <span class="badge ${p.type}">${p.type === 'bio' ? '🟢 Біо' : '🟠 Хімія'}</span>
                    ${p.category ? `<span class="badge category">${p.category}</span>` : ''}
                    <div class="card-title">${p.icon || '📦'} ${p.name}</div>
                </div>
                <div class="card-info">
                    <div class="info-row"><span class="info-label">🎯</span><span class="info-value">${p.description}</span></div>
                    ${p.target ? `<div class="info-row"><span class="info-label">🌱</span><span class="info-value">${p.target}</span></div>` : ''}
                    ${places ? `<div class="info-row"><span class="info-label">📍</span><span class="info-value">${places}</span></div>` : ''}
                    ${phases ? `<div class="info-row"><span class="info-label">⏰</span><span class="info-value">${phases}</span></div>` : ''}
                    ${problems ? `<div class="info-row"><span class="info-label">🐛</span><span class="info-value">${problems}${more}</span></div>` : ''}
                </div>
                <div class="card-actions">
                    <button class="btn-sm primary" data-script="${p.script.replace(/"/g, '&quot;')}">📋 Скрипт</button>
                    <button class="btn-sm" data-detail="${p.id}">📄 Детальніше</button>
                </div>
            </div>
        </div>`;
    }).join('');

    grid.querySelectorAll('[data-script]').forEach(b => {
        b.addEventListener('click', e => { e.stopPropagation(); copyText(b.dataset.script); });
    });
    grid.querySelectorAll('[data-detail]').forEach(b => {
        b.addEventListener('click', e => {
            e.stopPropagation();
            const product = products.find(p => p.id === parseInt(b.dataset.detail));
            if (product) openDetail(product);
        });
    });
}

function updateGrid() {
    renderCards(getFiltered(), 'productGrid', 'noResults', view);
}

// ===== МОДАЛКА ДЕТАЛЕЙ =====
function openDetail(product) {
    const modal = document.getElementById('detailModal');
    const content = document.getElementById('detailModalContent');
    if (!modal || !content) return;

    const crops = product.crops?.map(c => `<span>${c}</span>`).join('') || '';
    const phases = product.phase?.map(p => `<span>${p}</span>`).join('') || '';

    content.innerHTML = `
    <div class="modal-header">
        <div>
            <span class="badge ${product.type}">${product.type === 'bio' ? '🟢 Біо' : '🟠 Хімія'}</span>
            ${product.category ? `<span class="badge category">${product.category}</span>` : ''}
            <h2>${product.icon || '📦'} ${product.name}</h2>
        </div>
        <button class="modal-close" id="detailModalClose">✕</button>
    </div>
    <div class="modal-body">
        ${product.image ? `<div class="modal-image-wrap"><img src="${product.image}" alt="${product.name}" class="modal-image-full" loading="lazy" onerror="this.style.display='none'" /></div>` : ''}
        <div class="meta">
            ${product.places?.map(p => `<span>${placeLabel(p)}</span>`).join('') || ''}
            ${crops}${phases}
            ${product.target ? `<span>${product.target}</span>` : ''}
        </div>
        <div class="full-desc">${product.full}</div>
        ${product.dosage ? `<div class="dosage-info"><strong>💧 Дозування:</strong> ${product.dosage}</div>` : ''}
        ${product.advantages?.length ? `<div class="section"><h4>✅ Переваги</h4><ul>${product.advantages.map(a => `<li>${a}</li>`).join('')}</ul></div>` : ''}
        ${product.active?.length ? `<div class="section"><h4>🧪 Активні компоненти</h4><ul>${product.active.map(a => `<li>${a}</li>`).join('')}</ul></div>` : ''}
        <div class="section"><h4>🔗 Сумісність</h4><ul><li>${product.compatibility}</li></ul></div>
        <div class="section"><h4>🚫 Не змішувати з</h4><ul><li>${product.notMix}</li></ul></div>
        <div class="section"><h4>📅 Коли застосовувати</h4><ul><li>${product.when}</li></ul></div>
        <div class="script-box">
            <strong>📋 Готовий скрипт</strong>
            <p>${product.script}</p>
            <button class="btn-sm primary" data-script="${product.script.replace(/"/g, '&quot;')}">📋 Скопіювати</button>
        </div>
    </div>`;

    modal.classList.add('show');
    content.querySelector('#detailModalClose')?.addEventListener('click', () => modal.classList.remove('show'));
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('show'); });
    content.querySelector('[data-script]')?.addEventListener('click', () => {
        copyText(content.querySelector('[data-script]').dataset.script);
    });
}

// ===== НАВІГАЦІЯ =====
document.querySelectorAll('#mainNav a[data-page]').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const page = link.dataset.page;
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`page-${page}`)?.classList.add('active');
        document.querySelectorAll('#mainNav a').forEach(a => a.classList.remove('active'));
        link.classList.add('active');
    });
});

// ===== СИМПТОМИ =====
const symptomModal = document.getElementById('symptomModal');
document.getElementById('symptomModalBtn')?.addEventListener('click', () => {
    symptomModal?.classList.add('show');
    document.getElementById('symptomInput').value = '';
    document.getElementById('symptomResults').innerHTML = '';
    setTimeout(() => document.getElementById('symptomInput')?.focus(), 100);
});
document.getElementById('symptomClose')?.addEventListener('click', () => symptomModal?.classList.remove('show'));
document.getElementById('symptomCloseBtn')?.addEventListener('click', () => symptomModal?.classList.remove('show'));
symptomModal?.addEventListener('click', e => { if (e.target === symptomModal) symptomModal.classList.remove('show'); });

document.getElementById('symptomSearch')?.addEventListener('click', () => {
    const input = document.getElementById('symptomInput');
    const results = document.getElementById('symptomResults');
    if (!input || !results) return;
    const q = input.value.trim().toLowerCase();
    if (!q) { results.innerHTML = '<p class="muted">Введіть слово для пошуку</p>'; return; }

    const found = products.filter(p => {
        const text = [
            p.name, p.description, p.full, p.script, p.target, p.category,
            ...(p.detail || []), ...(p.problems || []), ...(p.keywords || []),
            ...(p.places || []), ...(p.crops || [])
        ].join(' ').toLowerCase();
        return text.includes(q);
    });

    if (!found.length) {
        results.innerHTML = `<p class="muted">Нічого не знайдено за запитом "${q}"</p>`;
    } else {
        let html = `<p style="font-weight:600; margin:6px 0 10px;">Знайдено ${found.length} продуктів:</p>`;
        found.forEach(p => {
            html += `
            <div class="symptom-item">
                <div><span class="symptom-name">${p.name}</span> <span class="symptom-desc">— ${p.description}</span></div>
                <button class="btn-sm" data-script="${p.script.replace(/"/g, '&quot;')}">📋</button>
            </div>`;
        });
        results.innerHTML = html;
        results.querySelectorAll('[data-script]').forEach(b => {
            b.addEventListener('click', () => copyText(b.dataset.script));
        });
    }
});
document.getElementById('symptomInput')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('symptomSearch')?.click();
});

// ===== СКИДАННЯ =====
document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
    filters.clear();
    filters.add('all');
    document.querySelectorAll('#filterSection .tag').forEach(t => t.classList.remove('active'));
    document.querySelector('#filterSection .tag[data-filter="all"]')?.classList.add('active');
    document.getElementById('searchInput').value = '';
    query = '';
    buildFilters();
    updateGrid();
    showToast('↺ Фільтри скинуто');
});

// ===== ПОШУК =====
document.getElementById('searchInput')?.addEventListener('input', e => {
    query = e.target.value;
    updateGrid();
});

// ===== ВИГЛЯД =====
document.querySelectorAll('.view-toggle button').forEach(b => {
    b.addEventListener('click', () => {
        document.querySelectorAll('.view-toggle button').forEach(btn => btn.classList.remove('active'));
        b.classList.add('active');
        view = b.dataset.view;
        updateGrid();
    });
});

// ===== ПЕРЕБУДОВА =====
function rebuildUI() {
    buildFilters();
    buildAssistant();
    updateAssistantProblems();
    updateAssistantDetails();
    updateAssistantResults();
    updateGrid();
    console.log('🔄 UI оновлено!');
}

// ===== ІНІЦІАЛІЗАЦІЯ =====
if (typeof products === 'undefined') {
    console.error('❌ Помилка: масив products не знайдено');
} else {
    console.log(`✅ Завантажено ${products.length} продуктів`);
}

buildFilters();
buildAssistant();
updateAssistantProblems();
updateAssistantDetails();
updateAssistantResults();
updateGrid();

window.rebuildUI = rebuildUI;
window.products = products;
console.log('🚀 AgroHelper 4.0 активовано!');
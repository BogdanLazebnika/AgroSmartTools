/* ============================================================
   ФАЙЛ: script.js
   ОПИС: Основна логіка застосунку:
   - Рендеринг карток продуктів
   - Фільтрація та пошук
   - Помічник менеджера (3 кроки)
   - Модальні вікна (деталі продукту, симптоми)
   - Перемикання темної/світлої теми
   - Копіювання скриптів
   ============================================================ */

/* ===== СТАН ===== */
let selectedFilters = new Set(['all']);
let searchQuery = '';
let currentView = 'grid';
let assistantState = { place: null, problem: null, detail: 'all' };
let currentTheme = 'light';

/* ===== ДОПОМІЖНІ ФУНКЦІЇ ===== */
function placeLabel(pl) {
    const map = { city: '🌿 Город', greenhouse: '🌱 Теплиця', garden: '🌳 Сад', field: '🌾 Поле', berry: '🫐 Ягідник' };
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
        'crop-universal': '🌿 Універсальна'
    };
    return map[cr] || cr;
}

function showToast(msg) {
    const t = document.getElementById('toast');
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

/* ===== ТЕМА ===== */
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

document.getElementById('themeToggle').addEventListener('click', toggleTheme);

/* ===== РЕНДЕРИНГ КАРТОК ===== */
/* ===== РЕНДЕРИНГ КАРТОК ===== */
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
        return `
            <div class="card" data-id="${p.id}">
                ${p.image ? `<img src="${p.image}" alt="${p.name}" class="product-image" loading="lazy" onerror="this.style.display='none'" />` : ''}
                <div class="card-top">
                    <div>
                        <div class="badge ${p.type}">${p.type === 'bio' ? '🟢 Біо' : '🟠 Хімія'}</div>
                        <h3>${p.icon || '📦'} ${p.name}</h3>
                    </div>
                </div>
                <div class="sub">
                    ${p.places.map(pl => `<span class="place">${placeLabel(pl)}</span>`).join(' ')}
                    ${cropTags}
                </div>
                <div class="card-body">
                    <p>${p.description}</p>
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

/* ===== ФІЛЬТРАЦІЯ ===== */
function getFilteredProducts() {
    let list = [...products];

    const hasAll = selectedFilters.has('all');
    if (!hasAll) {
        const typeFilters = ['bio', 'chem'].filter(t => selectedFilters.has(t));
        const placeFilters = ['city', 'greenhouse', 'garden', 'field', 'berry'].filter(p => selectedFilters.has(p));
        const cropFilters = ['crop-tomato', 'crop-cucumber', 'crop-pepper', 'crop-potato', 'crop-strawberry',
            'crop-grape', 'crop-apple', 'crop-universal'
        ].filter(c => selectedFilters.has(c));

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
        const q = searchQuery.trim().toLowerCase();
        list = list.filter(p => {
            const searchable = [p.name, p.description, p.script, p.full, ...p.detail, ...p.problems].join(' ').toLowerCase();
            return searchable.includes(q);
        });
    }

    return list;
}

function updateProductGrid() {
    const filtered = getFilteredProducts();
    renderCards(filtered, 'productGrid', 'noResults', currentView);
}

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

/* ============================================================
   ФАЙЛ: script.js
   ОПИС: Основна логіка застосунку
   ВЕРСІЯ: 2.2 — оновлено модальне вікно (фото зліва)
   ============================================================ */

/* ===== МОДАЛКА ДЕТАЛЕЙ ПРОДУКТУ ===== */
function openDetailModal(product) {
    const modal = document.getElementById('detailModal');
    const content = document.getElementById('detailModalContent');

    const cropTags = product.crops ? product.crops.map(c => `<span>${cropLabel(c)}</span>`).join('') : '';

    content.innerHTML = `
        <div class="modal-header">
            <div class="modal-header-left">
                ${product.image ? `<img src="${product.image}" alt="${product.name}" class="modal-product-image" loading="lazy" onerror="this.style.display='none'" />` : ''}
                <div class="modal-header-info">
                    <span class="modal-badge ${product.type}">${product.type === 'bio' ? '🟢 Біо' : '🟠 Хімія'}</span>
                    <h2>${product.icon || '📦'} ${product.name}</h2>
                </div>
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

            ${product.dosage ? `<div class="dosage-info"><strong>💧 Дозування:</strong> ${product.dosage}</div>` : ''}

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

    content.querySelector('#detailModalClose').addEventListener('click', () => {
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
document.querySelectorAll('#mainNav a[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`page-${page}`).classList.add('active');
        document.querySelectorAll('#mainNav a').forEach(a => a.classList.remove('active'));
        link.classList.add('active');
    });
});

/* ===== МОДАЛКА СИМПТОМІВ ===== */
const symptomModal = document.getElementById('symptomModal');

document.getElementById('symptomModalBtn').addEventListener('click', () => {
    symptomModal.classList.add('show');
    document.getElementById('symptomInput').value = '';
    document.getElementById('symptomResults').innerHTML = '';
    setTimeout(() => document.getElementById('symptomInput').focus(), 100);
});

document.getElementById('symptomClose').addEventListener('click', () => symptomModal.classList.remove('show'));
document.getElementById('symptomCloseBtn').addEventListener('click', () => symptomModal.classList.remove('show'));
symptomModal.addEventListener('click', (e) => { if (e.target === symptomModal) symptomModal.classList.remove('show'); });

document.getElementById('symptomSearch').addEventListener('click', () => {
    const query = document.getElementById('symptomInput').value.trim().toLowerCase();
    const results = document.getElementById('symptomResults');
    if (!query) { results.innerHTML = '<p class="text-muted">Введіть слово для пошуку</p>'; return; }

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

document.getElementById('symptomInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('symptomSearch').click();
});

/* ===== ІНІЦІАЛІЗАЦІЯ ===== */
updateProductGrid();





/* ============================================================
   ФАЙЛ: script.js
   ОПИС: Основна логіка застосунку
   ВЕРСІЯ: 2.2 — додано підтримку зображень у картках і модалках
   ============================================================ */

// ... (попередній код без змін)


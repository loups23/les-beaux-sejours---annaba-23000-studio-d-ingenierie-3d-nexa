// Gestionnaire principal de l'application Les Beaux Séjours
let currentView = 'home';
let propertiesCache = [];
let partnersCache = [];

// Fournisseur local robuste simulant MyTokData si non injecté
if (!window.MyTokData) {
  window.MyTokData = {
    async query(collection) {
      const stored = localStorage.getItem('mytok_' + collection);
      if (stored) {
        try { return JSON.parse(stored); } catch (e) { /* ignore */ }
      }
      return null;
    },
    async create(collection, item) {
      const stored = await this.query(collection) || [];
      stored.unshift(item);
      localStorage.setItem('mytok_' + collection, JSON.stringify(stored));
      return item;
    },
    async delete(collection, id) {
      let stored = await this.query(collection) || [];
      stored = stored.filter(entry => entry.id !== id);
      localStorage.setItem('mytok_' + collection, JSON.stringify(stored));
      return true;
    }
  };
}

const defaultProperties = [
  {
    id: 'prop-1',
    title: 'Villa Belvédère avec Vue Panoramique',
    type: 'vente',
    category: 'Villa',
    city: 'Genève',
    price: 3450000,
    currency: 'CHF',
    area: 320,
    rooms: 8,
    description: 'Prestations d\'exception, domotique complète, vue imprenable.',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80'
  },
  {
    id: 'prop-2',
    title: 'Attique Contemporain Plein Ciel',
    type: 'location',
    category: 'Appartement',
    city: 'Lausanne',
    price: 4200,
    currency: 'CHF',
    area: 165,
    rooms: 5,
    description: 'Terrasse de 80 m², cuisine équipée dernier cri, cave à vin.',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80'
  },
  {
    id: 'prop-3',
    title: 'Parcelle Constructible Viabilisée',
    type: 'terrain',
    category: 'Terrain',
    city: 'Annaba',
    price: 45000000,
    currency: 'DZD',
    area: 1250,
    rooms: 0,
    description: 'Idéal promotion immobilière ou résidence privée de standing.',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80'
  }
];

const defaultPartners = [
  { name: 'Swiss Notaires SA', role: 'Conseil & Actes Authentiques', icon: '⚖️' },
  { name: 'Nexa Architectes', role: 'Design & Visualisation 3D', icon: '🏛️' },
  { name: 'BTP Structure Expert', role: 'Études Géotechniques & Béton', icon: '📐' },
  { name: 'MyTok Smart Secure', role: 'Domotique & Télésurveillance', icon: '🛡️' }
];

async function initAppData() {
  const existing = await MyTokData.query('produits');
  if (!existing || existing.length === 0) {
    propertiesCache = [...defaultProperties];
    localStorage.setItem('mytok_produits', JSON.stringify(propertiesCache));
  } else {
    propertiesCache = existing;
  }
  partnersCache = [...defaultPartners];
}

function switchView(viewId) {
  document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
  const target = document.getElementById('view-' + viewId);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
  const nav = document.getElementById('nav-' + viewId);
  if (nav) nav.classList.add('active');

  document.querySelectorAll('.mobile-nav-item').forEach(el => el.classList.remove('active'));
  const mob = document.getElementById('mob-' + viewId);
  if (mob) mob.classList.add('active');

  currentView = viewId;
  if (history.state?.view !== viewId) {
    history.pushState({ view: viewId }, '', '#' + viewId);
  }

  if (viewId === 'catalog') renderCatalogProperties();
  if (viewId === 'home') renderHomeProperties();
  if (viewId === 'partners') renderPartners();
  if (viewId === 'tools' && typeof drawScene === 'function') drawScene();
}

window.addEventListener('popstate', (e) => {
  if (e.state?.view) switchView(e.state.view);
});

function formatPrice(price, currency) {
  return Number(price || 0).toLocaleString('fr-CH') + ' ' + (currency || 'CHF');
}

function renderCard(p) {
  return `
    <article class="glass-panel property-card">
      <img src="${p.image || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80'}" alt="${esc(p.title)}" loading="lazy">
      <div class="property-body">
        <span class="tag-badge">${esc(p.type || 'Vente')}</span>
        <h3 class="property-title">${esc(p.title)}</h3>
        <p class="property-meta">📍 ${esc(p.city || 'Suisse')} • ${p.area || 0} m² ${p.rooms ? '• ' + p.rooms + ' pièces' : ''}</p>
        <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 14px;">${esc(p.description || '')}</p>
        <div class="property-price">${formatPrice(p.price, p.currency)}</div>
        <button class="btn-secondary" onclick="contactAgent('${p.id}')">Demander une visite</button>
      </div>
    </article>
  `;
}

function renderHomeProperties() {
  const container = document.getElementById('homeGrid');
  if (!container) return;
  const list = propertiesCache.slice(0, 3);
  container.innerHTML = list.map(renderCard).join('');
}

function renderCatalogProperties() {
  const container = document.getElementById('catalogGrid');
  if (!container) return;

  const search = (document.getElementById('searchInput')?.value || '').toLowerCase();
  const typeFilter = document.getElementById('filterType')?.value || '';
  const sort = document.getElementById('filterSort')?.value || 'recent';

  let filtered = propertiesCache.filter(p => {
    const matchSearch = (p.title + ' ' + p.city + ' ' + p.description).toLowerCase().includes(search);
    const matchType = !typeFilter || (p.type && p.type.toLowerCase().includes(typeFilter.toLowerCase()));
    return matchSearch && matchType;
  });

  if (sort === 'asc') filtered.sort((a, b) => a.price - b.price);
  if (sort === 'desc') filtered.sort((a, b) => b.price - a.price);

  if (filtered.length === 0) {
    container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Aucun bien ne correspond à ces critères.</div>';
    return;
  }
  container.innerHTML = filtered.map(renderCard).join('');
}

function renderPartners() {
  const container = document.getElementById('partnersGrid');
  if (!container) return;
  container.innerHTML = partnersCache.map(p => `
    <div class="glass-panel partner-box">
      <div style="font-size: 2.2rem;">${p.icon}</div>
      <div style="font-family: var(--font-title); color: var(--neon-cyan);">${esc(p.name)}</div>
      <div style="color: var(--text-muted); font-size: 0.9rem;">${esc(p.role)}</div>
    </div>
  `).join('');
}

function contactAgent(propId) {
  const found = propertiesCache.find(p => p.id === propId);
  const title = found ? found.title : 'ce bien';
  showToast('Votre demande de visite pour "' + title + '" a été transmise.');
}

async function renderAll() {
  await initAppData();
  renderHomeProperties();
  renderCatalogProperties();
  renderPartners();
}

async function deleteUserAccount() {
  const confirmed = await uiConfirm('Supprimer définitivement votre compte et toutes vos données personnelles ?');
  if (!confirmed) return;
  localStorage.clear();
  propertiesCache = [...defaultProperties];
  showToast('Compte et données réinitialisés.');
  setTimeout(() => window.location.reload(), 1200);
}

function handleSearch(val) {
  const input = document.getElementById('searchInput');
  if (input) input.value = val;
  renderCatalogProperties();
}

function handleTypeFilter(val) {
  const sel = document.getElementById('filterType');
  if (sel) sel.value = val;
  renderCatalogProperties();
}

function handleSort(val) {
  const sort = document.getElementById('filterSort');
  if (sort) sort.value = val;
  renderCatalogProperties();
}

async function initApp() {
  await initAppData();
  const hash = window.location.hash.replace('#', '') || 'home';
  switchView(hash);

  document.getElementById('filterType')?.addEventListener('change', renderCatalogProperties);
  document.getElementById('filterSort')?.addEventListener('change', renderCatalogProperties);
  document.getElementById('searchInput')?.addEventListener('input', renderCatalogProperties);

  // Initialisation Canvas Métré
  const canvas = document.getElementById('renderCanvas');
  if (canvas) {
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      addPlanPoint(x, y);
      refreshPlan();
    });
    drawScene();
  }
}

document.addEventListener('DOMContentLoaded', initApp);
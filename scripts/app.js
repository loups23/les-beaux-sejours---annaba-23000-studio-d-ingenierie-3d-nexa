// Gestionnaire applicatif Les Beaux Séjours — Annaba 23000
let currentView = 'home';
let propertiesCache = [];
let partnersCache = [];
let currentCurrency = 'CHF';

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
    title: 'Villa Méditerranéenne Belvédère',
    type: 'vente',
    category: 'Villa',
    city: 'Annaba 23000',
    price: 68000000,
    currency: 'DZD',
    area: 360,
    rooms: 8,
    description: 'Propriété de prestige avec jardin paysager, structure antisismique et domotique Nexa.',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80'
  },
  {
    id: 'prop-2',
    title: 'Résidence de Rapport Centre-Ville',
    type: 'vente',
    category: 'Immeuble',
    city: 'Genève',
    price: 4950000,
    currency: 'CHF',
    area: 620,
    rooms: 16,
    description: 'Immeuble résidentiel entièrement rénové, excellente rentabilité locative.',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80'
  },
  {
    id: 'prop-3',
    title: 'Terrain Constructible avec Permis Valide',
    type: 'terrain',
    category: 'Terrain',
    city: 'Annaba 23000',
    price: 32000000,
    currency: 'DZD',
    area: 1400,
    rooms: 0,
    description: 'Parcelle viabilisée proche des grands axes, étude géotechnique complète disponible.',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80'
  },
  {
    id: 'prop-4',
    title: 'Attique Contemporain Plein Ciel',
    type: 'location',
    category: 'Appartement',
    city: 'Lausanne',
    price: 4500,
    currency: 'CHF',
    area: 175,
    rooms: 5,
    description: 'Terrasse panoramique de 90 m², prestations très haut de gamme.',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80'
  }
];

const defaultPartners = [
  { name: 'Nexa 3D Architecture', role: 'Modélisation BIM & Jumeaux Numériques', icon: '🏛️' },
  { name: 'Cabinet d\'Ingénierie Annaba', role: 'Études Béton & Hydraulique 23000', icon: '📐' },
  { name: 'Swiss Notaires SA', role: 'Sécurisation Juridique & Actes', icon: '⚖️' },
  { name: 'MyTok Connect Direct', role: 'Supervision & Télémesure IoT', icon: '🛡️' }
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
  if (target) {
    target.classList.add('active');
  }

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
  if (viewId === 'tools') {
    setTimeout(() => {
      initCanvas3D();
      drawScene();
    }, 60);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('popstate', (e) => {
  if (e.state?.view) switchView(e.state.view);
});

function formatPrice(price, currency) {
  const cur = currency || currentCurrency;
  return Number(price || 0).toLocaleString('fr-CH') + ' ' + cur;
}

function renderCard(p) {
  return `
    <article class="glass-panel property-card">
      <img src="${p.image || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80'}" alt="${esc(p.title)}" loading="lazy">
      <div class="property-body">
        <span class="tag-badge">${esc(p.type || 'Vente')}</span>
        <h3 class="property-title">${esc(p.title)}</h3>
        <p class="property-meta">📍 ${esc(p.city || 'Annaba')} • ${p.area || 0} m² ${p.rooms ? '• ' + p.rooms + ' p.' : ''}</p>
        <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 14px;">${esc(p.description || '')}</p>
        <div class="property-price">${formatPrice(p.price, p.currency)}</div>
        <div style="display:flex;gap:8px;">
          <button class="btn-primary" style="flex:1;font-size:0.85rem;" onclick="open3DForProperty('${p.id}')">Visiter en 3D</button>
          <button class="btn-secondary" style="flex:1;font-size:0.85rem;" onclick="contactAgent('${p.id}')">Réserver</button>
        </div>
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
    const matchSearch = (p.title + ' ' + p.city + ' ' + (p.description || '')).toLowerCase().includes(search);
    const matchType = !typeFilter || (p.type && p.type.toLowerCase() === typeFilter.toLowerCase());
    return matchSearch && matchType;
  });

  if (sort === 'asc') filtered.sort((a, b) => a.price - b.price);
  if (sort === 'desc') filtered.sort((a, b) => b.price - a.price);

  if (filtered.length === 0) {
    container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Aucun bien ne correspond aux critères sélectionnés.</div>';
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
      <div style="font-family: var(--font-title); color: var(--neon-cyan); font-size: 1.05rem;">${esc(p.name)}</div>
      <div style="color: var(--text-muted); font-size: 0.9rem;">${esc(p.role)}</div>
    </div>
  `).join('');
}

function open3DForProperty(propId) {
  switchView('tools');
  showToast('Chargement de l\'environnement 3D pour le bien sélectionné...');
}

function contactAgent(propId) {
  const found = propertiesCache.find(p => p.id === propId);
  const title = found ? found.title : 'ce bien';
  switchView('contact');
  const subj = document.getElementById('contactSubject');
  if (subj) subj.value = 'visite';
  const msg = document.getElementById('contactMessage');
  if (msg) msg.value = `Bonjour, je souhaite réserver un créneau pour la visite de : ${title}.`;
  showToast('Formulaire pré-rempli pour la visite.');
}

function handleSearch(val) {
  renderCatalogProperties();
}

function handleTypeFilter(val) {
  renderCatalogProperties();
}

function handleSort(val) {
  renderCatalogProperties();
}

function changeCurrency(val) {
  currentCurrency = val;
  renderHomeProperties();
  renderCatalogProperties();
  showToast('Devise d\'affichage : ' + val);
}

function signalGitHubSync() {
  showToast('Dépôt GitHub public synchronisé : loups23/les-beaux-sejours-annaba');
}

function launchRepairAction() {
  const badge = document.getElementById('repairBadgeState');
  if (badge) {
    badge.textContent = '🟢 Intervention en cours d\'exécution';
    badge.style.color = '#00fff5';
    badge.style.borderColor = '#00fff5';
  }
  const list = document.getElementById('repairLogList');
  if (list) {
    const item = document.createElement('li');
    item.style.color = '#00fff5';
    item.textContent = `⏱️ ${new Date().toLocaleTimeString()} : Vanne principale sécurisée au 7 rue Rachedi Ali, Annaba. Colmatage en cours.`;
    list.prepend(item);
  }
  showToast('Ordre d\'intervention 23000 validé et déployé.');
}

function notifySmsContact() {
  showToast('Notification SMS confirmée au destinataire Abdelmadjid (Annaba).');
}

function exportRepairReport() {
  const text = `RAPPORT D'INTERVENTION FUITE — ANNABA 23000\nDate : ${new Date().toLocaleString()}\nLieu : 7 rue Rachedi Ali, Annaba 23000, Algérie\nBénéficiaire : Abdelmadjid\nStatut : Intervention validée & pièces certifiées.\nPropulsé par MyTok Studio & Nexa 3D.`;
  downloadText('rapport-reparation-annaba.txt', text, 'text/plain;charset=utf-8');
}

function handleContactSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('contactName')?.value;
  showToast(`Merci ${name}, votre message a bien été transmis aux Beaux Séjours.`);
  document.getElementById('contactName').value = '';
  document.getElementById('contactEmail').value = '';
  document.getElementById('contactMessage').value = '';
}

// Nexa Interactive Floating Controller
function nexaTogglePanel() {
  const panel = document.getElementById('nexa-panel');
  if (!panel) return;
  panel.style.display = panel.style.display === 'none' || !panel.style.display ? 'block' : 'none';
}

function nexaQuick(action) {
  if (action === 'reparation') {
    switchView('repair');
    showToast('NEXA : Vue Réparation Annaba ouverte.');
  } else if (action === 'cube') {
    switchView('tools');
    change3DShape('cube');
    showToast('NEXA : Géométrie cube chargée.');
  } else if (action === 'cylindre') {
    switchView('tools');
    change3DShape('cylinder');
    showToast('NEXA : Géométrie cylindrique chargée.');
  } else if (action === 'rotation') {
    toggleAutoRotate();
  }
  nexaTogglePanel();
}

function nexaExecute() {
  const input = document.getElementById('nexa-input');
  const val = (input?.value || '').toLowerCase().trim();
  if (!val) return;
  if (val.includes('fuite') || val.includes('repar') || val.includes('annaba')) {
    switchView('repair');
    showToast('NEXA : Dossier réparation Annaba affiché.');
  } else if (val.includes('3d') || val.includes('visite') || val.includes('plan')) {
    switchView('tools');
    showToast('NEXA : Studio 3D activé.');
  } else if (val.includes('catalogue') || val.includes('bien') || val.includes('villa')) {
    switchView('catalog');
    showToast('NEXA : Catalogue complet chargé.');
  } else {
    showToast(`NEXA a analysé votre requête : "${val}".`);
  }
  input.value = '';
  nexaTogglePanel();
}

async function initApp() {
  await initAppData();
  const hash = window.location.hash.replace('#', '') || 'home';
  switchView(hash);
  renderHomeProperties();
  renderCatalogProperties();
  renderPartners();
  initCanvas3D();
}

document.addEventListener('DOMContentLoaded', initApp);
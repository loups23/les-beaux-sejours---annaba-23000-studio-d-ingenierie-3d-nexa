/**
 * Agence Immobilière Les Beaux Séjours - Application logic (scripts/app.js)
 * Navigation, catalogue multi-critères, multi-devises, authentification et administration
 */

const currencyRates = {
    EUR: 1,
    CHF: 0.96,
    USD: 1.08
};

let currentCurrency = 'EUR';
let currentUser = null;
let propertyStore = [];

const DEFAULT_PROPERTIES = [
    {
        id: 'prop-1',
        title: 'Villa Riviera Azur & Piscine à Débordement',
        category: 'Vente',
        type: 'Villa',
        city: 'Cannes',
        price: 2450000,
        currency: 'EUR',
        area: 340,
        rooms: 8,
        featured: true,
        image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
        description: 'Splendide villa contemporaine offrant une vue mer panoramique, suites parentales et prestations de prestige.'
    },
    {
        id: 'prop-2',
        title: 'Attique Haussmannien de Caractère',
        category: 'Vente',
        type: 'Appartement',
        city: 'Paris',
        price: 1890000,
        currency: 'EUR',
        area: 185,
        rooms: 5,
        featured: true,
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
        description: 'Dernier étage baigné de lumière, parquet en point de Hongrie, moulures et cheminées d\'époque rénovées.'
    },
    {
        id: 'prop-3',
        title: 'Immeuble de Rapport Sécurisé - 12 Lots',
        category: 'Achat',
        type: 'Immeuble',
        city: 'Lyon',
        price: 3200000,
        currency: 'EUR',
        area: 820,
        rooms: 24,
        featured: true,
        image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
        description: 'Immeuble bourgeois entièrement loué, excellente rentabilité nette, réhabilitation thermique effectuée.'
    },
    {
        id: 'prop-4',
        title: 'Terrain Constructible Viabilisé Vue Montagne',
        category: 'Terrain',
        type: 'Terrain constructible',
        city: 'Annecy',
        price: 680000,
        currency: 'EUR',
        area: 1450,
        rooms: 0,
        featured: false,
        image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80',
        description: 'Parcelle rare avec permis de construire purgé de tout recours, orientation plein Sud dans secteur prisé.'
    },
    {
        id: 'prop-5',
        title: 'Domaine Viticole & Parcelles Agricoles',
        category: 'Terrain',
        type: 'Terrain agricole',
        city: 'Bordeaux',
        price: 1450000,
        currency: 'EUR',
        area: 45000,
        rooms: 6,
        featured: false,
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        description: 'Vaste domaine comprenant 4.5 hectares en production AOP et bastide en pierre de taille restaurée.'
    },
    {
        id: 'prop-6',
        title: 'Duplex Design Meublé avec Terrasse',
        category: 'Location',
        type: 'Appartement',
        city: 'Genève',
        price: 4800,
        currency: 'CHF',
        area: 140,
        rooms: 4,
        featured: true,
        image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
        description: 'Superbe duplex contemporain au coeur de la cité, concierge, garage privatif et domotique intégrée.'
    }
];

const MyTokData = {
    async list(table) {
        if (table === 'produits') {
            const saved = localStorage.getItem('mytok_properties');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { console.warn(e); }
            }
            localStorage.setItem('mytok_properties', JSON.stringify(DEFAULT_PROPERTIES));
            return [...DEFAULT_PROPERTIES];
        }
        if (table === 'contacts') {
            return JSON.parse(localStorage.getItem('mytok_contacts') || '[]');
        }
        return [];
    },
    async create(table, item) {
        const current = await this.list(table);
        item.id = item.id || 'id_' + Date.now();
        item.createdAt = new Date().toISOString();
        current.unshift(item);
        localStorage.setItem('mytok_' + table, JSON.stringify(current));
        return item;
    },
    auth: {
        async me() {
            const userStr = localStorage.getItem('mytok_session_user');
            return userStr ? JSON.parse(userStr) : null;
        },
        async loginSimulated(email, role = 'Client') {
            const user = { email, role, token: 'tok_' + Math.random().toString(36).substring(2) };
            localStorage.setItem('mytok_session_user', JSON.stringify(user));
            currentUser = user;
            return user;
        },
        async logout() {
            localStorage.removeItem('mytok_session_user');
            currentUser = null;
        }
    }
};

async function initData() {
    const products = await MyTokData.list('produits');
    propertyStore = products;
    await checkUserSession();
    setupNavigation();
    setupCurrencyHandler();
    router('home');
}

async function checkUserSession() {
    currentUser = await MyTokData.auth.me();
    updateAuthUI();
}

function updateAuthUI() {
    const authBtn = document.getElementById('authBtn');
    const mobileLabel = document.getElementById('mobileAccountLabel');
    if (currentUser) {
        if (authBtn) {
            authBtn.textContent = currentUser.email.split('@')[0] + ' (Déconnexion)';
            authBtn.className = 'btn btn-outline';
            authBtn.onclick = async () => {
                await MyTokData.auth.logout();
                alert('Session fermée en toute sécurité (Norme LPD Suisse).');
                updateAuthUI();
                router('home');
            };
        }
        if (mobileLabel) mobileLabel.textContent = 'Mon Compte (' + currentUser.role + ')';
    } else {
        if (authBtn) {
            authBtn.textContent = 'Espace Membre';
            authBtn.className = 'btn btn-primary';
            authBtn.onclick = () => openAuthModal();
        }
        if (mobileLabel) mobileLabel.textContent = 'Connexion / Espace Membre';
    }
}

function handleMobileAccountClick() {
    if (currentUser) {
        router('admin');
    } else {
        openAuthModal();
    }
}

function changeCurrency(curr) {
    if (currencyRates[curr]) {
        currentCurrency = curr;
        const currentView = document.querySelector('.desktop-nav a.active')?.dataset.target || 'home';
        router(currentView);
    }
}

function formatPrice(amount, originalCurrency = 'EUR') {
    const baseAmount = amount / (currencyRates[originalCurrency] || 1);
    const converted = baseAmount * (currencyRates[currentCurrency] || 1);
    const symbol = currentCurrency === 'EUR' ? '€' : currentCurrency === 'CHF' ? 'CHF' : '$';
    return new Intl.NumberFormat('fr-CH', { maximumFractionDigits: 0 }).format(Math.round(converted)) + ' ' + symbol;
}

function setupCurrencyHandler() {
    const select = document.getElementById('currencySelector');
    if (select) {
        select.addEventListener('change', (e) => changeCurrency(e.target.value));
    }
}

function setupNavigation() {
    document.querySelectorAll('[data-target]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = e.currentTarget.dataset.target;
            router(target);
        });
    });
}

async function router(view, params = {}) {
    const app = document.getElementById('appView');
    if (!app) return;

    document.querySelectorAll('.desktop-nav a').forEach(el => el.classList.remove('active'));
    const activeLink = document.querySelector(`[data-target="${view}"]`);
    if (activeLink) activeLink.classList.add('active');

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (view === 'home') {
        await renderHome(app);
    } else if (view === 'catalog') {
        await renderCatalog(app, params);
    } else if (view === 'services') {
        renderServices(app);
    } else if (view === 'contact') {
        renderContact(app, params);
    } else if (view === 'admin') {
        renderAdmin(app);
    } else {
        await renderHome(app);
    }
}

async function renderHome(container) {
    const products = await MyTokData.list('produits');
    const featured = products.filter(p => p.featured).slice(0, 3);

    container.innerHTML = `
        <section class="hero">
            <div class="hero-content">
                <h1>L'Excellence Immobilière</h1>
                <p>Propriétés de prestige, investissements d'exception et foncier sélectionné avec rigueur.</p>
            </div>
        </section>

        <div class="search-card">
            <div class="search-group">
                <label>Projet / Type</label>
                <select id="searchCategory">
                    <option value="">Tous les types</option>
                    <option value="Vente">Vente</option>
                    <option value="Location">Location</option>
                    <option value="Achat">Investissement</option>
                    <option value="Terrain">Terrains constructibles & agricoles</option>
                </select>
            </div>
            <div class="search-group">
                <label>Localisation</label>
                <input type="text" id="searchCity" placeholder="Ville ou région..." />
            </div>
            <div class="search-group">
                <label>Budget Maximum</label>
                <select id="searchPrice">
                    <option value="">Tous les budgets</option>
                    <option value="500000">Jusqu'à 500'000</option>
                    <option value="1500000">Jusqu'à 1'500'000</option>
                    <option value="3000000">Jusqu'à 3'000'000</option>
                    <option value="10000000">Plus de 3'000'000</option>
                </select>
            </div>
            <button class="btn btn-primary" style="height: 48px; align-self: flex-end;" onclick="executeSearch()">
                Rechercher
            </button>
        </div>

        <div class="container">
            <div class="section-header">
                <div class="section-title">
                    <h2>Sélections à la Une</h2>
                    <p>Découvrez notre portefeuille exclusif de résidences et investissements majeurs.</p>
                </div>
                <button class="btn btn-outline" onclick="router('catalog')">Voir tout le catalogue</button>
            </div>
            <div class="properties-grid">
                ${renderPropertyList(featured)}
            </div>
        </div>
    `;
}

function executeSearch() {
    const category = document.getElementById('searchCategory').value;
    const city = document.getElementById('searchCity').value.trim();
    const price = document.getElementById('searchPrice').value;
    router('catalog', { category, city, maxPrice: price ? parseFloat(price) : null });
}

async function renderCatalog(container, filters = {}) {
    const products = await MyTokData.list('produits');
    container.innerHTML = `
        <div class="container" style="padding-top: 2rem;">
            <div class="section-header">
                <div class="section-title">
                    <h2>Catalogue Immobilier Complet</h2>
                    <p>Filtrez nos opportunités selon vos critères d'investissement patrimonial.</p>
                </div>
            </div>
            <div class="search-card" style="margin: 0 0 2.5rem 0; width: 100%;">
                <div class="search-group">
                    <label>Catégorie</label>
                    <select id="catCategory">
                        <option value="">Toutes les catégories</option>
                        <option value="Vente" ${filters.category === 'Vente' ? 'selected' : ''}>Vente</option>
                        <option value="Location" ${filters.category === 'Location' ? 'selected' : ''}>Location</option>
                        <option value="Achat" ${filters.category === 'Achat' ? 'selected' : ''}>Investissement Immeubles</option>
                        <option value="Terrain" ${filters.category === 'Terrain' ? 'selected' : ''}>Terrains</option>
                    </select>
                </div>
                <div class="search-group">
                    <label>Ville</label>
                    <input type="text" id="catCity" value="${filters.city || ''}" placeholder="Ex: Paris, Cannes, Annecy..." />
                </div>
                <div class="search-group">
                    <label>Budget Maximum (${currentCurrency})</label>
                    <input type="number" id="catPrice" value="${filters.maxPrice || ''}" placeholder="Montant indicatif..." />
                </div>
                <button class="btn btn-primary" style="height: 48px; align-self: flex-end;" onclick="filterCatalog()">
                    Filtrer
                </button>
            </div>
            <div class="properties-grid" id="catalogGrid">
                ${renderPropertyList(products, filters)}
            </div>
        </div>
    `;
}

async function filterCatalog() {
    const category = document.getElementById('catCategory').value;
    const city = document.getElementById('catCity').value.trim();
    const price = document.getElementById('catPrice').value;
    const products = await MyTokData.list('produits');
    const grid = document.getElementById('catalogGrid');
    if (grid) {
        grid.innerHTML = renderPropertyList(products, {
            category,
            city,
            maxPrice: price ? parseFloat(price) : null
        });
    }
}

function renderPropertyList(products, filters = {}) {
    let filtered = products;
    if (filters.category) {
        filtered = filtered.filter(p => p.category === filters.category);
    }
    if (filters.city) {
        filtered = filtered.filter(p => p.city.toLowerCase().includes(filters.city.toLowerCase()));
    }
    if (filters.maxPrice) {
        filtered = filtered.filter(p => p.price <= filters.maxPrice);
    }

    if (filtered.length === 0) {
        return `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; background: white; border-radius: 12px;">
            <h3>Aucun bien ne correspond à ces critères.</h3>
            <p style="color: #64748b; margin-top: 0.5rem;">Modifiez votre sélection ou contactez un conseiller dédié.</p>
        </div>`;
    }

    return filtered.map(p => `
        <div class="property-card">
            <div style="position: relative; height: 240px; overflow: hidden;">
                <img src="${p.image}" alt="${p.title}" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s;" />
                <span style="position: absolute; top: 12px; left: 12px; background: rgba(15,23,42,0.85); color: white; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 600;">
                    ${p.category}
                </span>
            </div>
            <div style="padding: 1.5rem; display: flex; flex-direction: column; flex-grow: 1;">
                <div style="color: var(--accent-blue); font-size: 1.35rem; font-weight: 700; margin-bottom: 0.5rem;">
                    ${formatPrice(p.price, p.currency)}
                </div>
                <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem; line-height: 1.4;">${p.title}</h3>
                <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem; flex-grow: 1;">
                    ${p.description}
                </p>
                <div style="display: flex; justify-content: space-between; border-top: 1px solid var(--border-color); padding-top: 1rem; font-size: 0.85rem; color: var(--text-secondary);">
                    <span>📍 ${p.city}</span>
                    <span>📐 ${p.area} m²</span>
                    ${p.rooms > 0 ? `<span>🚪 ${p.rooms} pces</span>` : ''}
                </div>
                <button class="btn btn-primary" style="margin-top: 1.25rem; width: 100%;" onclick="router('contact', { propertyTitle: '${p.title.replace(/'/g, "\\'")}' })">
                    Prendre Rendez-vous
                </button>
            </div>
        </div>
    `).join('');
}

function renderServices(container) {
    container.innerHTML = `
        <div class="container">
            <div class="section-header">
                <div class="section-title">
                    <h2>Nos Services d'Accompagnement</h2>
                    <p>Une expertise globale pour sécuriser vos acquisitions et valoriser vos actifs.</p>
                </div>
            </div>
            <div class="properties-grid" style="grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));">
                <div style="background: white; padding: 2rem; border-radius: 12px; border: 1px solid var(--border-color);">
                    <h3 style="margin-bottom: 1rem; color: var(--accent-blue);">Estimation & Arbitrage</h3>
                    <p style="color: var(--text-secondary);">Évaluation rigoureuse basée sur les transactions réelles notariées, l'analyse foncière et les rendements locatifs prévisionnels.</p>
                </div>
                <div style="background: white; padding: 2rem; border-radius: 12px; border: 1px solid var(--border-color);">
                    <h3 style="margin-bottom: 1rem; color: var(--accent-blue);">Chasse Immobilière Privée</h3>
                    <p style="color: var(--text-secondary);">Recherche off-market confidentielle pour acquéreurs exigeants et investisseurs institutionnels en Suisse et en France.</p>
                </div>
                <div style="background: white; padding: 2rem; border-radius: 12px; border: 1px solid var(--border-color);">
                    <h3 style="margin-bottom: 1rem; color: var(--accent-blue);">Audit Foncier & Rénovation</h3>
                    <p style="color: var(--text-secondary);">Conseil architectural, étude de constructibilité des terrains agricoles et accompagnement aux autorisations administratives.</p>
                </div>
            </div>
        </div>
    `;
}

function renderContact(container, params = {}) {
    container.innerHTML = `
        <div class="container" style="max-width: 720px;">
            <div class="section-header">
                <div class="section-title">
                    <h2>Contact & Prise de Rendez-vous</h2>
                    <p>Nos conseillers vous répondent sous 24h ouvrées en toute confidentialité.</p>
                </div>
            </div>
            <form id="contactForm" style="background: white; padding: 2.5rem; border-radius: 12px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);" onsubmit="handleContactSubmit(event)">
                <div style="margin-bottom: 1.25rem;">
                    <label style="display: block; font-weight: 600; font-size: 0.85rem; margin-bottom: 0.4rem;">Bien concerné</label>
                    <input type="text" id="cfProperty" value="${params.propertyTitle || 'Demande générale'}" style="width: 100%; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: 8px;" />
                </div>
                <div style="margin-bottom: 1.25rem;">
                    <label style="display: block; font-weight: 600; font-size: 0.85rem; margin-bottom: 0.4rem;">Votre Nom complet</label>
                    <input type="text" id="cfName" required placeholder="Ex: Alexandre Meyer" style="width: 100%; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: 8px;" />
                </div>
                <div style="margin-bottom: 1.25rem;">
                    <label style="display: block; font-weight: 600; font-size: 0.85rem; margin-bottom: 0.4rem;">Adresse E-mail</label>
                    <input type="email" id="cfEmail" required placeholder="votre.email@domaine.com" style="width: 100%; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: 8px;" />
                </div>
                <div style="margin-bottom: 1.5rem;">
                    <label style="display: block; font-weight: 600; font-size: 0.85rem; margin-bottom: 0.4rem;">Message / Créneaux souhaités</label>
                    <textarea id="cfMessage" rows="4" required placeholder="Précisez votre demande ou vos disponibilités pour une visite..." style="width: 100%; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: 8px;"></textarea>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; height: 48px;">Envoyer ma demande sécurisée</button>
                <p style="font-size: 0.75rem; color: #64748b; margin-top: 1rem; text-align: center;">
                    Conformité LPD Suisse & RGPD : aucune donnée n'est cédée à des tiers.
                </p>
            </form>
        </div>
    `;
}

async function handleContactSubmit(event) {
    event.preventDefault();
    const name = document.getElementById('cfName').value.trim();
    const email = document.getElementById('cfEmail').value.trim();
    const property = document.getElementById('cfProperty').value.trim();
    const message = document.getElementById('cfMessage').value.trim();

    if (!name || !email || !message) {
        alert('Veuillez remplir tous les champs obligatoires.');
        return;
    }

    await MyTokData.create('contacts', { name, email, property, message });
    alert('Votre demande a été enregistrée avec succès. Un conseiller de l\'agence Les Beaux Séjours vous contactera très rapidement.');
    router('home');
}

function renderAdmin(container) {
    if (!currentUser) {
        openAuthModal();
        return;
    }
    const props = JSON.parse(localStorage.getItem('mytok_properties') || '[]');
    container.innerHTML = `
        <div class="container">
            <div class="section-header">
                <div class="section-title">
                    <h2>Espace Administration & Gestion de Biens</h2>
                    <p>Connecté en tant que <strong>${currentUser.email}</strong> (${currentUser.role})</p>
                </div>
                <button class="btn btn-outline" onclick="addNewPropertyPrompt()">+ Ajouter une Annonce</button>
            </div>
            <div style="background: white; border-radius: 12px; border: 1px solid var(--border-color); overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                    <thead>
                        <tr style="background: var(--bg-color); border-bottom: 1px solid var(--border-color);">
                            <th style="padding: 1rem;">Titre</th>
                            <th style="padding: 1rem;">Type</th>
                            <th style="padding: 1rem;">Ville</th>
                            <th style="padding: 1rem;">Prix</th>
                            <th style="padding: 1rem; text-align: right;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${props.map((p, index) => `
                            <tr style="border-bottom: 1px solid var(--border-color);">
                                <td style="padding: 1rem; font-weight: 600;">${p.title}</td>
                                <td style="padding: 1rem;">${p.category}</td>
                                <td style="padding: 1rem;">${p.city}</td>
                                <td style="padding: 1rem;">${p.price.toLocaleString()} ${p.currency}</td>
                                <td style="padding: 1rem; text-align: right;">
                                    <button class="btn btn-outline" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; color: #dc2626; border-color: #fca5a5;" onclick="deleteProperty(${index})">Supprimer</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function addNewPropertyPrompt() {
    const title = prompt('Titre de la nouvelle annonce :');
    if (!title) return;
    const city = prompt('Ville :', 'Cannes');
    const price = parseFloat(prompt('Prix (€) :', '950000'));
    const category = prompt('Catégorie (Vente, Location, Terrain, Achat) :', 'Vente');
    
    const newProp = {
        id: 'prop-' + Date.now(),
        title,
        category: category || 'Vente',
        type: 'Résidence',
        city: city || 'France',
        price: isNaN(price) ? 500000 : price,
        currency: 'EUR',
        area: 120,
        rooms: 4,
        featured: true,
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
        description: 'Nouvelle opportunité sélectionnée par l\'agence.'
    };
    
    const current = JSON.parse(localStorage.getItem('mytok_properties') || '[]');
    current.unshift(newProp);
    localStorage.setItem('mytok_properties', JSON.stringify(current));
    alert('Annonce ajoutée avec succès.');
    renderAdmin(document.getElementById('appView'));
}

function deleteProperty(index) {
    if (confirm('Confirmez-vous la suppression de cette annonce ?')) {
        const current = JSON.parse(localStorage.getItem('mytok_properties') || '[]');
        current.splice(index, 1);
        localStorage.setItem('mytok_properties', JSON.stringify(current));
        renderAdmin(document.getElementById('appView'));
    }
}

function openAuthModal() {
    const email = prompt('Connexion Sécurisée MyTok\nEntrez votre e-mail (ex: contact.mytok.app@gmail.com) :');
    if (email && email.includes('@')) {
        const role = email.includes('admin') || email.includes('mytok') ? 'Administrateur' : 'Client Privilège';
        MyTokData.auth.loginSimulated(email, role).then(() => {
            alert('Bienvenue ' + email + ' (Rôle : ' + role + ')');
            updateAuthUI();
            router(role === 'Administrateur' ? 'admin' : 'home');
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initData();
});

/**
 * Agence Immobilière Les Beaux Séjours - Application Lifecycle & Header/Footer Injection
 * Design: Energy Mirrors Floating (MyTok Cyberpunk Neon)
 */

function showToast(message, type = 'info') {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.className = 'toast show';

    if (type === 'success') {
        toast.style.borderColor = 'var(--success, #00ff88)';
        toast.style.boxShadow = '0 0 16px rgba(0, 255, 136, 0.4)';
        toast.style.color = 'var(--success, #00ff88)';
    } else if (type === 'error') {
        toast.style.borderColor = 'var(--accent-magenta, #ff00ff)';
        toast.style.boxShadow = '0 0 16px rgba(255, 0, 255, 0.4)';
        toast.style.color = 'var(--accent-magenta, #ff00ff)';
    } else {
        toast.style.borderColor = 'var(--accent-cyan, #00fff5)';
        toast.style.boxShadow = '0 0 16px rgba(0, 255, 245, 0.4)';
        toast.style.color = 'var(--accent-cyan, #00fff5)';
    }

    if (window._toastTimeout) {
        clearTimeout(window._toastTimeout);
    }

    window._toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3800);
}

function renderHeader() {
    const headerEl = document.querySelector('header');
    if (!headerEl) return;

    const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const isAdmin = user && user.email === 'contact.mytok.app@gmail.com';

    const navItems = [
        { label: 'Accueil', href: 'index.html' },
        { label: 'Catalogue', href: 'catalogue.html' },
        { label: 'Services', href: 'services.html' },
        { label: 'Contact', href: 'contact.html' }
    ];

    if (isAdmin) {
        navItems.push({ label: 'Admin', href: 'admin.html' });
    }

    const linksHtml = navItems.map(item => {
        const isActive = currentPath === item.href || (item.href === 'index.html' && (currentPath === '' || currentPath === '/'));
        return `<a href="${item.href}" class="nav-link ${isActive ? 'active' : ''}">${item.label}</a>`;
    }).join('');

    let authButtonHtml = '';
    if (user) {
        authButtonHtml = `
            <div class="user-session-badge" style="display:flex;align-items:center;gap:0.75rem;">
                <a href="connexion.html" class="user-link" title="Espace personnel" style="color:var(--accent-cyan);text-decoration:none;font-size:0.9rem;display:flex;align-items:center;gap:0.4rem;">
                    <span class="user-dot" style="width:8px;height:8px;background:var(--accent-cyan);border-radius:50%;box-shadow:0 0 8px var(--accent-cyan);"></span>
                    ${user.name ? user.name.split(' ')[0] : 'Profil'}
                </a>
                <button type="button" class="btn secondary" id="btnHeaderLogout" style="padding:0.4rem 0.8rem;font-size:0.85rem;">Quitter</button>
            </div>
        `;
    } else {
        authButtonHtml = `
            <a href="connexion.html" class="btn" style="text-decoration:none;font-size:0.85rem;padding:0.5rem 1rem;">Connexion</a>
        `;
    }

    headerEl.innerHTML = `
        <div class="header-container" style="width:100%;max-width:1200px;margin:auto;display:flex;align-items:center;justify-content:space-between;padding:0.75rem var(--gap, 1rem);box-sizing:border-box;">
            <a href="index.html" class="logo" style="text-decoration:none;">
                <span style="color:var(--accent-cyan);text-shadow:0 0 8px var(--accent-cyan);font-family:'Orbitron',sans-serif;font-weight:700;">LES BEAUX SÉJOURS</span>
            </a>
            <nav class="desktop-nav" style="display:flex;align-items:center;gap:1.5rem;">
                ${linksHtml}
                ${authButtonHtml}
            </nav>
            <div class="burger" id="siteBurgerBtn" role="button" aria-label="Ouvrir le menu" aria-expanded="false">
                <span></span><span></span><span></span>
            </div>
        </div>
        <div class="mobile-nav" id="mobileNav" style="display:none;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;border-bottom:1px solid rgba(0,255,245,0.2);padding-bottom:0.5rem;">
                <span style="font-family:'Orbitron',sans-serif;color:var(--accent-cyan);font-size:1.1rem;">MENU</span>
                <button id="closeMobileNavBtn" style="background:none;border:none;color:#ff00ff;font-size:1.5rem;cursor:pointer;">✕</button>
            </div>
            ${linksHtml}
            <div style="padding:1rem 0;border-top:1px solid var(--glass-border);margin-top:0.5rem;">
                ${authButtonHtml}
            </div>
        </div>
    `;

    const burger = headerEl.querySelector('#siteBurgerBtn');
    const mobileNav = headerEl.querySelector('#mobileNav');
    const closeBtn = headerEl.querySelector('#closeMobileNavBtn');

    if (burger && mobileNav) {
        burger.onclick = () => {
            const isOpen = mobileNav.style.display === 'flex';
            mobileNav.style.display = isOpen ? 'none' : 'flex';
            burger.setAttribute('aria-expanded', !isOpen);
        };
    }
    if (closeBtn && mobileNav) {
        closeBtn.onclick = () => {
            mobileNav.style.display = 'none';
            if (burger) burger.setAttribute('aria-expanded', 'false');
        };
    }

    const logoutBtn = headerEl.querySelector('#btnHeaderLogout');
    if (logoutBtn && typeof signOutUser === 'function') {
        logoutBtn.onclick = () => {
            signOutUser();
            showToast('Déconnexion effectuée avec succès.', 'info');
            setTimeout(() => {
                window.location.reload();
            }, 400);
        };
    }
}

function renderFooter() {
    const footerEl = document.querySelector('footer');
    if (!footerEl) return;

    footerEl.innerHTML = `
        <div style="max-width:1200px;margin:auto;display:flex;flex-wrap:wrap;justify-content:space-between;gap:2rem;text-align:left;margin-bottom:2rem;box-sizing:border-box;padding:0 1rem;">
            <div style="flex:1;min-width:240px;">
                <div style="font-family:'Orbitron',sans-serif;font-size:1.1rem;color:var(--accent-cyan);margin-bottom:0.75rem;">LES BEAUX SÉJOURS</div>
                <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.5;">Excellence immobilière, acquisitions sécurisées, propriétés d'exception, terroirs agricoles et foncier constructible dans le Sud-Ouest.</p>
                <p style="font-size:0.85rem;color:var(--text-secondary);margin-top:0.5rem;">Licence Professionnelle CPI 4001 2026 000 012</p>
            </div>
            <div style="flex:1;min-width:180px;">
                <h4 style="font-family:'Orbitron',sans-serif;font-size:0.95rem;color:var(--text-primary);margin-bottom:0.75rem;">Navigation</h4>
                <ul style="list-style:none;padding:0;margin:0;font-size:0.85rem;line-height:2;">
                    <li><a href="index.html">Accueil</a></li>
                    <li><a href="catalogue.html">Biens Immobiliers</a></li>
                    <li><a href="services.html">Audit & Estimations</a></li>
                    <li><a href="contact.html">Contact & Localisation</a></li>
                </ul>
            </div>
            <div style="flex:1;min-width:200px;">
                <h4 style="font-family:'Orbitron',sans-serif;font-size:0.95rem;color:var(--text-primary);margin-bottom:0.75rem;">Conformité & Légal</h4>
                <ul style="list-style:none;padding:0;margin:0;font-size:0.85rem;line-height:2;">
                    <li><a href="mentions-legales.html">Mentions Légales</a></li>
                    <li><a href="mentions-legales.html#donnees">Protection des Données (RGPD/LPD)</a></li>
                    <li><a href="connexion.html">Espace Client & RGPD</a></li>
                    <li><a href="admin.html">Console Sécurisée</a></li>
                </ul>
            </div>
            <div style="flex:1;min-width:220px;">
                <h4 style="font-family:'Orbitron',sans-serif;font-size:0.95rem;color:var(--text-primary);margin-bottom:0.75rem;">Support & Agence</h4>
                <p style="font-size:0.85rem;color:var(--text-secondary);margin:0.2rem 0;">Courriel : contact.mytok.app@gmail.com</p>
                <p style="font-size:0.85rem;color:var(--text-secondary);margin:0.2rem 0;">Tél : +33 (0)5 59 00 22 11</p>
                <p style="font-size:0.85rem;color:var(--text-secondary);margin:0.2rem 0;">12 Boulevard des Horizons, 64200 Biarritz</p>
            </div>
        </div>
        <div style="border-top:1px solid var(--glass-border);padding-top:1.5rem;font-size:0.8rem;color:var(--text-secondary);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;max-width:1200px;margin:auto;box-sizing:border-box;padding:1.5rem 1rem 0;">
            <div>&copy; 2026 Agence Immobilière Les Beaux Séjours. Tous droits réservés.</div>
            <div style="margin-top:0.5rem;">Propulsé par <span style="color:var(--accent-cyan);font-weight:700;">MyTok</span> · Cyber Engine NEXA</div>
        </div>
    `;
}

function initApp() {
    renderHeader();
    renderFooter();
}

window.MyTokApp = {
    init: initApp,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    showToast: showToast
};

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

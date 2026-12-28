/**
 * Application logic for Modernisation Agence Immobilière Les Beaux Séjours
 * Declares: MyTokData, router(), initData()
 */

const MyTokData = {
  _storageKey(collection) {
    return `mytok_bs_${collection}`;
  },

  async list(collection) {
    try {
      const raw = localStorage.getItem(this._storageKey(collection));
      if (!raw) {
        if (collection === 'produits' && typeof defaultProducts !== 'undefined') {
          await this.seed('produits', defaultProducts);
          return [...defaultProducts];
        }
        if (collection === 'partenaires' && typeof defaultPartners !== 'undefined') {
          await this.seed('partenaires', defaultPartners);
          return [...defaultPartners];
        }
        return [];
      }
      const items = JSON.parse(raw);
      return Array.isArray(items) ? items : [];
    } catch (e) {
      console.error('MyTokData.list error', e);
      return [];
    }
  },

  async seed(collection, initialItems) {
    try {
      localStorage.setItem(this._storageKey(collection), JSON.stringify(initialItems));
    } catch (e) {
      console.error('MyTokData.seed error', e);
    }
  },

  async create(collection, item) {
    try {
      const items = await this.list(collection);
      const newItem = {
        id: 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        createdAt: new Date().toISOString(),
        ...item
      };
      items.push(newItem);
      localStorage.setItem(this._storageKey(collection), JSON.stringify(items));
      return newItem;
    } catch (e) {
      console.error('MyTokData.create error', e);
      throw e;
    }
  },

  async remove(collection, id) {
    try {
      const items = await this.list(collection);
      const filtered = items.filter(it => it.id !== id);
      localStorage.setItem(this._storageKey(collection), JSON.stringify(filtered));
      return true;
    } catch (e) {
      console.error('MyTokData.remove error', e);
      return false;
    }
  },

  auth: {
    SESSION_KEY: 'mytok_bs_auth_session',
    async me() {
      try {
        const raw = localStorage.getItem(this.SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },
    async login(email, role = 'agent') {
      const user = {
        email,
        role,
        name: email.split('@')[0],
        token: 'tok_' + Math.random().toString(36).substring(2)
      };
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
      return user;
    },
    async logout() {
      localStorage.removeItem(this.SESSION_KEY);
      return true;
    }
  }
};

async function initData() {
  if (typeof initAppData === 'function') {
    await initAppData();
  } else {
    const prods = await MyTokData.list('produits');
    const parts = await MyTokData.list('partenaires');
    if (prods.length === 0 && typeof defaultProducts !== 'undefined') {
      await MyTokData.seed('produits', defaultProducts);
    }
    if (parts.length === 0 && typeof defaultPartners !== 'undefined') {
      await MyTokData.seed('partenaires', defaultPartners);
    }
  }
}

function router() {
  const parseHash = () => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    const validViews = ['home', 'catalog', 'virtual-tour', 'partners', 'contact', 'admin'];
    return validViews.includes(hash) ? hash : 'home';
  };

  const handleRoute = () => {
    const currentView = parseHash();
    if (typeof switchView === 'function') {
      switchView(currentView);
    } else {
      document.querySelectorAll('.view-section').forEach(sec => {
        sec.classList.remove('active');
      });
      const target = document.getElementById('view-' + currentView);
      if (target) {
        target.classList.add('active');
      }
    }
  };

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

window.setupVirtualTourTools = function() {
  const canvas = document.getElementById('tourMeasureCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let points = [];

  const resizeCanvas = () => {
    canvas.width = canvas.parentElement.clientWidth || 800;
    canvas.height = canvas.parentElement.clientHeight || 450;
    redraw();
  };

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (points.length < 2) return;
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#00fff5';
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    points.forEach((pt, index) => {
      ctx.fillStyle = '#ff00ff';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px Rajdhani, sans-serif';
      ctx.fillText(`P${index + 1}`, pt.x + 8, pt.y - 8);
    });

    if (points.length >= 2) {
      let totalPx = 0;
      for (let i = 0; i < points.length - 1; i++) {
        const dx = points[i + 1].x - points[i].x;
        const dy = points[i + 1].y - points[i].y;
        totalPx += Math.sqrt(dx * dx + dy * dy);
      }
      const meters = (totalPx / 48).toFixed(2);
      const measureDisplay = document.getElementById('measureResultDisplay');
      if (measureDisplay) {
        measureDisplay.textContent = `Distance mesurée : ${meters} m`;
      }
    }
  }

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (points.length >= 4) {
      points = [];
    }
    points.push({ x, y });
    redraw();
  });

  const resetBtn = document.getElementById('btnResetMeasure');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      points = [];
      redraw();
      const measureDisplay = document.getElementById('measureResultDisplay');
      if (measureDisplay) {
        measureDisplay.textContent = 'Distance mesurée : 0.00 m';
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', async () => {
  await initData();
  if (typeof renderAll === 'function') {
    await renderAll();
  }
  router();
  if (window.setupVirtualTourTools) {
    window.setupVirtualTourTools();
  }
});
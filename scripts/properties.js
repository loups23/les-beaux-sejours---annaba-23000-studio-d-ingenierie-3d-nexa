/**
 * Agence Immobilière Les Beaux Séjours - scripts/properties.js
 * Module de manipulation de l'affichage des annonces (Energy Mirrors Floating)
 */

function formatPrice(price, currency) {
  const cur = currency ? currency.toUpperCase() : 'EUR';
  const symbol = cur === 'CHF' ? 'CHF' : '€';
  if (typeof price !== 'number' || isNaN(price)) {
    return 'Prix sur demande';
  }
  const formatted = price.toLocaleString('fr-FR');
  return cur === 'CHF' ? `${formatted} CHF` : `${formatted} €`;
}

function createPropertyCard(property) {
  if (!property || typeof property !== 'object') {
    const errCard = document.createElement('div');
    errCard.className = 'card';
    errCard.textContent = 'Données de propriété indisponibles';
    return errCard;
  }

  const card = document.createElement('div');
  card.className = 'card mirror-card';
  card.setAttribute('data-id', property.id || '');

  const badgeTypeMap = {
    vente: 'Vente',
    location: 'Location',
    achat: 'Recherche Achat'
  };

  const categoryMap = {
    villa: 'Villa d\'exception',
    immeuble: 'Immeuble de rapport',
    terrain_constructible: 'Terrain constructible',
    terrain_agricole: 'Terrain agricole',
    appartement: 'Appartement standing'
  };

  const typeLabel = badgeTypeMap[property.type] || property.type || 'Bien';
  const catLabel = categoryMap[property.category] || property.category || '';
  const displayPrice = formatPrice(property.price, property.currency || 'EUR');
  const displayImage = property.image || (property.images && property.images[0]) || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80';
  const safeTitle = property.title || 'Propriété de prestige';
  const safeLocation = property.location || 'Localisation préservée';
  const safeSurface = property.surface ? `${property.surface} m²` : 'Surface N/C';
  const safeRooms = property.rooms ? `${property.rooms} p.` : '';
  const safeBedrooms = property.bedrooms ? `${property.bedrooms} ch.` : '';
  const safeDpe = property.dpe ? `DPE : ${property.dpe.toUpperCase()}` : 'DPE Vierge';

  const linkUrl = `bien-detail.html?id=${encodeURIComponent(property.id || '')}`;

  card.innerHTML = `
    <div class="card-media-wrapper" style="position:relative;overflow:hidden;">
      <img src="${displayImage}" alt="${safeTitle}" loading="lazy" class="card-img" style="width:100%;height:220px;object-fit:cover;display:block;">
      <div class="badge badge-type" style="position:absolute;top:10px;left:10px;background:var(--accent-violet, #9d00ff);color:#fff;padding:0.25rem 0.6rem;border-radius:4px;font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;box-shadow:0 2px 6px rgba(0,0,0,0.5);">${typeLabel}</div>
      ${catLabel ? `<div class="badge badge-cat" style="position:absolute;top:10px;right:10px;background:rgba(5,5,10,0.85);border:1px solid var(--accent-cyan, #00fff5);color:var(--accent-cyan, #00fff5);padding:0.25rem 0.6rem;border-radius:4px;font-size:0.75rem;font-weight:600;">${catLabel}</div>` : ''}
      ${property.featured ? `<div class="badge badge-featured" style="position:absolute;bottom:10px;left:10px;background:var(--accent-magenta, #ff00ff);color:#fff;padding:0.2rem 0.5rem;border-radius:4px;font-size:0.7rem;font-weight:700;">Coup de Cœur</div>` : ''}
    </div>
    <div class="content" style="padding:1.2rem;display:flex;flex-direction:column;flex:1;">
      <div style="font-size:0.8rem;color:var(--text-secondary, #8a94b8);text-transform:uppercase;letter-spacing:1px;margin-bottom:0.3rem;">${safeLocation}</div>
      <h3 style="margin:0 0 0.5rem 0;font-size:1.15rem;color:var(--text-primary, #f0f4ff);line-height:1.3;font-family:'Orbitron',sans-serif;">${safeTitle}</h3>
      <div class="card-specs" style="display:flex;flex-wrap:wrap;gap:0.6rem;font-size:0.85rem;color:var(--text-secondary, #8a94b8);margin:0.5rem 0 1rem 0;">
        <span class="spec-item" style="display:inline-flex;align-items:center;background:rgba(255,255,255,0.05);padding:0.2rem 0.5rem;border-radius:4px;border:1px solid rgba(255,255,255,0.08);">📐 ${safeSurface}</span>
        ${safeRooms ? `<span class="spec-item" style="display:inline-flex;align-items:center;background:rgba(255,255,255,0.05);padding:0.2rem 0.5rem;border-radius:4px;border:1px solid rgba(255,255,255,0.08);">🚪 ${safeRooms}</span>` : ''}
        ${safeBedrooms ? `<span class="spec-item" style="display:inline-flex;align-items:center;background:rgba(255,255,255,0.05);padding:0.2rem 0.5rem;border-radius:4px;border:1px solid rgba(255,255,255,0.08);">🛏️ ${safeBedrooms}</span>` : ''}
        <span class="spec-item dpe-tag" style="display:inline-flex;align-items:center;background:rgba(0,255,245,0.08);padding:0.2rem 0.5rem;border-radius:4px;border:1px solid rgba(0,255,245,0.2);color:var(--accent-cyan, #00fff5);">⚡ ${safeDpe}</span>
      </div>
      <div class="card-footer-action" style="margin-top:auto;display:flex;align-items:center;justify-content:space-between;padding-top:1rem;border-top:1px solid rgba(255,255,255,0.08);">
        <div class="price" style="font-size:1.25rem;font-weight:700;color:var(--accent-cyan, #00fff5);font-family:'Rajdhani',sans-serif;">${displayPrice}</div>
        <a href="${linkUrl}" class="btn" style="text-decoration:none;padding:0.5rem 1rem;font-size:0.85rem;display:inline-flex;align-items:center;gap:0.3rem;">
          Explorer
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="M12 5l7 7-7 7"></path></svg>
        </a>
      </div>
    </div>
  `;

  return card;
}

function filterProperties(properties, filters) {
  if (!Array.isArray(properties)) {
    return [];
  }
  if (!filters || typeof filters !== 'object') {
    return [...properties];
  }

  const filterType = filters.type ? String(filters.type).trim().toLowerCase() : '';
  const filterCat = filters.category ? String(filters.category).trim().toLowerCase() : '';
  const filterCity = filters.city ? String(filters.city).trim().toLowerCase() : '';
  const filterQuery = filters.query ? String(filters.query).trim().toLowerCase() : '';
  const minPrice = typeof filters.minPrice === 'number' && !isNaN(filters.minPrice) ? filters.minPrice : (Number(filters.minPrice) || 0);
  const maxPrice = typeof filters.maxPrice === 'number' && !isNaN(filters.maxPrice) && filters.maxPrice > 0 ? filters.maxPrice : (Number(filters.maxPrice) || Infinity);
  const minSurface = typeof filters.minSurface === 'number' && !isNaN(filters.minSurface) ? filters.minSurface : (Number(filters.minSurface) || 0);
  const featuredOnly = Boolean(filters.featuredOnly);

  return properties.filter((prop) => {
    if (!prop) return false;

    if (filterType && String(prop.type || '').toLowerCase() !== filterType) {
      return false;
    }

    if (filterCat && String(prop.category || '').toLowerCase() !== filterCat) {
      return false;
    }

    if (filterCity) {
      const propLoc = String(prop.location || '').toLowerCase();
      const propCity = String(prop.city || '').toLowerCase();
      if (!propLoc.includes(filterCity) && !propCity.includes(filterCity)) {
        return false;
      }
    }

    if (filterQuery) {
      const fullSearch = `${prop.title || ''} ${prop.description || ''} ${prop.location || ''} ${prop.category || ''}`.toLowerCase();
      if (!fullSearch.includes(filterQuery)) {
        return false;
      }
    }

    const price = typeof prop.price === 'number' ? prop.price : Number(prop.price) || 0;
    if (price < minPrice || price > maxPrice) {
      return false;
    }

    const surface = typeof prop.surface === 'number' ? prop.surface : Number(prop.surface) || 0;
    if (surface < minSurface) {
      return false;
    }

    if (featuredOnly && !prop.featured) {
      return false;
    }

    return true;
  });
}

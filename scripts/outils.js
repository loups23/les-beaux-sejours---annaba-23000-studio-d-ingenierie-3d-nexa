// Moteur 3D temps réel Canvas et calculs d'ingénierie
let measurementPoints = [];
let planScale = 50;
let planSnap = false;
let planOpenings = [];
let confirmResolver = null;
let toastTimer = null;
let concreteResult = null;

// État 3D Interactif
let currentShape = 'house';
let rotX = -0.35;
let rotY = 0.55;
let isDragging3D = false;
let startMouseX = 0;
let startMouseY = 0;
let autoRotate = true;
let animFrameId = null;

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, 4000);
}

function uiConfirm(message) {
  if (confirmResolver) closeConfirm(false);
  const msgEl = document.getElementById('confirmMessage');
  const modal = document.getElementById('confirmModal');
  if (!modal) return Promise.resolve(false);
  if (msgEl) msgEl.textContent = message;
  modal.classList.add('active');
  document.getElementById('confirmCancel')?.focus();
  return new Promise((resolve) => {
    confirmResolver = resolve;
  });
}

function closeConfirm(answer) {
  const modal = document.getElementById('confirmModal');
  if (modal) modal.classList.remove('active');
  if (confirmResolver) confirmResolver(answer);
  confirmResolver = null;
}

function openPropertyModal() {
  const modal = document.getElementById('propertyModal');
  if (modal) modal.classList.add('active');
  document.getElementById('newTitle')?.focus();
}

function closePropertyModal() {
  const modal = document.getElementById('propertyModal');
  if (modal) modal.classList.remove('active');
}

async function submitNewProperty(event) {
  event.preventDefault();
  const button = document.getElementById('newSubmit');
  if (button && button.disabled) return;
  const value = (id) => (document.getElementById(id)?.value || '').trim();
  const type = value('newType') || 'vente';
  const property = {
    id: 'p_' + Date.now(),
    title: value('newTitle'),
    category: type === 'terrain' ? 'Terrain' : 'Villa',
    type,
    city: value('newCity') || 'Annaba',
    price: Number(value('newPrice')) || 0,
    currency: 'CHF',
    area: Number(value('newArea')) || 0,
    rooms: 6,
    description: value('newDescription') || 'Propriété référencée aux Beaux Séjours.',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80'
  };

  if (button) button.disabled = true;
  try {
    await MyTokData.create('produits', property);
    document.getElementById('propertyForm')?.reset();
    closePropertyModal();
    if (typeof initAppData === 'function') await initAppData();
    if (typeof renderCatalogProperties === 'function') renderCatalogProperties();
    if (typeof renderHomeProperties === 'function') renderHomeProperties();
    showToast('Bien ajouté au catalogue avec succès.');
  } catch (error) {
    showToast('Erreur lors de l\'enregistrement.');
  } finally {
    if (button) button.disabled = false;
  }
}

// -------------------------------------------------------------
// Moteur 3D Canvas Isométrique & Rendu Temps Réel
// -------------------------------------------------------------
function get3DVertices(shape) {
  if (shape === 'cube') {
    return [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1],  [1, -1, 1],  [1, 1, 1],  [-1, 1, 1]
    ];
  } else if (shape === 'cylinder') {
    const pts = [];
    const segments = 12;
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      pts.push([Math.cos(angle), -1.2, Math.sin(angle)]);
      pts.push([Math.cos(angle), 1.2, Math.sin(angle)]);
    }
    return pts;
  } else {
    // Maison / Villa 3D avec toiture
    return [
      [-1.2, -0.6, -1], [1.2, -0.6, -1], [1.2, 0.8, -1], [-1.2, 0.8, -1],
      [-1.2, -0.6, 1],  [1.2, -0.6, 1],  [1.2, 0.8, 1],  [-1.2, 0.8, 1],
      [0, 1.6, -1],     [0, 1.6, 1]
    ];
  }
}

function projectPoint(x, y, z, cx, cy, scale) {
  // Rotation Y
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  // Rotation X
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  const fov = 4;
  const distance = fov / (fov + z2 * 0.4);
  return {
    px: cx + x1 * scale * distance,
    py: cy - y2 * scale * distance
  };
}

function drawScene() {
  const canvas = document.getElementById('renderCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;

  ctx.clearRect(0, 0, w, h);

  // Grille Cyberpunk
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 255, 245, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();

  // Rendu de l'objet 3D
  const scale = 110;
  const vertices = get3DVertices(currentShape);
  const projected = vertices.map(v => projectPoint(v[0], v[1], v[2], cx, cy, scale));

  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#00fff5';
  ctx.shadowColor = 'rgba(0, 255, 245, 0.5)';
  ctx.shadowBlur = 10;

  if (currentShape === 'house') {
    const edges = [
      [0,1],[1,2],[2,3],[3,0],
      [4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7],
      [2,8],[3,8],[6,9],[7,9],[8,9]
    ];
    edges.forEach(([i, j]) => {
      ctx.beginPath();
      ctx.moveTo(projected[i].px, projected[i].py);
      ctx.lineTo(projected[j].px, projected[j].py);
      ctx.stroke();
    });
  } else if (currentShape === 'cube') {
    const edges = [
      [0,1],[1,2],[2,3],[3,0],
      [4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7]
    ];
    edges.forEach(([i, j]) => {
      ctx.beginPath();
      ctx.moveTo(projected[i].px, projected[i].py);
      ctx.lineTo(projected[j].px, projected[j].py);
      ctx.stroke();
    });
  } else if (currentShape === 'cylinder') {
    for (let i = 0; i < projected.length; i += 2) {
      ctx.beginPath();
      ctx.moveTo(projected[i].px, projected[i].py);
      ctx.lineTo(projected[i+1].px, projected[i+1].py);
      ctx.stroke();
      const next = (i + 2) % projected.length;
      ctx.beginPath();
      ctx.moveTo(projected[i].px, projected[i].py);
      ctx.lineTo(projected[next].px, projected[next].py);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(projected[i+1].px, projected[i+1].py);
      ctx.lineTo(projected[next+1].px, projected[next+1].py);
      ctx.stroke();
    }
  }

  // Points d'ancrage du modèle 3D
  projected.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.px, p.py, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ff00ff';
    ctx.fill();
  });
  ctx.restore();

  // Rendu du métré utilisateur par dessus
  if (measurementPoints.length > 0) {
    ctx.save();
    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#00fff5';
    ctx.beginPath();
    ctx.moveTo(measurementPoints[0].x, measurementPoints[0].y);
    for (let i = 1; i < measurementPoints.length; i++) {
      ctx.lineTo(measurementPoints[i].x, measurementPoints[i].y);
    }
    ctx.stroke();

    measurementPoints.forEach((pt, index) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      ctx.fill();

      if (index > 0) {
        const prev = measurementPoints[index - 1];
        const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y) / planScale;
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Rajdhani';
        ctx.fillText(`${dist.toFixed(2)} m`, (pt.x + prev.x) / 2 + 8, (pt.y + prev.y) / 2 - 8);
        ctx.fillStyle = '#00fff5';
      }
    });

    const area = planArea();
    if (area > 0) {
      ctx.fillStyle = '#00fff5';
      ctx.font = '16px Orbitron';
      ctx.fillText(`Surface métrée : ${area.toFixed(2)} m²`, 24, 36);
    }
    ctx.restore();
  }
}

function initCanvas3D() {
  const canvas = document.getElementById('renderCanvas');
  if (!canvas) return;

  function loop() {
    if (autoRotate && !isDragging3D) {
      rotY += 0.008;
      drawScene();
    }
    animFrameId = requestAnimationFrame(loop);
  }

  if (!canvas.dataset.initialized) {
    canvas.dataset.initialized = 'true';

    canvas.addEventListener('mousedown', (e) => {
      isDragging3D = true;
      startMouseX = e.clientX;
      startMouseY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging3D) return;
      const dx = e.clientX - startMouseX;
      const dy = e.clientY - startMouseY;
      startMouseX = e.clientX;
      startMouseY = e.clientY;
      rotY += dx * 0.01;
      rotX += dy * 0.01;
      drawScene();
    });

    window.addEventListener('mouseup', () => {
      isDragging3D = false;
    });

    // Support tactile
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging3D = true;
        startMouseX = e.touches[0].clientX;
        startMouseY = e.touches[0].clientY;
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging3D || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - startMouseX;
      const dy = e.touches[0].clientY - startMouseY;
      startMouseX = e.touches[0].clientX;
      startMouseY = e.touches[0].clientY;
      rotY += dx * 0.01;
      rotX += dy * 0.01;
      drawScene();
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging3D = false;
    });

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      addPlanPoint(x, y);
      drawScene();
    });

    cancelAnimationFrame(animFrameId);
    loop();
  }
}

function change3DShape(shape) {
  currentShape = shape;
  drawScene();
  showToast('Modèle affiché : ' + shape.toUpperCase());
}

function toggleAutoRotate() {
  autoRotate = !autoRotate;
  showToast('Rotation automatique : ' + (autoRotate ? 'Activée' : 'Désactivée'));
}

function addPlanPoint(x, y) {
  const last = measurementPoints[measurementPoints.length - 1];
  if (planSnap && last) {
    const length = Math.hypot(x - last.x, y - last.y);
    const step = Math.PI / 4;
    const angle = Math.round(Math.atan2(y - last.y, x - last.x) / step) * step;
    x = last.x + Math.cos(angle) * length;
    y = last.y + Math.sin(angle) * length;
  }
  measurementPoints.push({ x, y });
}

function planArea() {
  if (measurementPoints.length < 3) return 0;
  let sum = 0;
  measurementPoints.forEach((point, index) => {
    const next = measurementPoints[(index + 1) % measurementPoints.length];
    sum += point.x * next.y - next.x * point.y;
  });
  return Math.abs(sum) / 2 / (planScale * planScale);
}

function undoPoint() {
  if (!measurementPoints.length) {
    showToast('Aucun point à annuler.');
    return;
  }
  measurementPoints.pop();
  drawScene();
}

function clearAllPoints() {
  measurementPoints = [];
  drawScene();
  showToast('Tracé effacé.');
}

function toggleSnap() {
  planSnap = !planSnap;
  const button = document.getElementById('snapButton');
  if (button) {
    button.textContent = planSnap ? 'Accrochage 45° : oui' : 'Accrochage 45° : non';
    button.setAttribute('aria-pressed', String(planSnap));
  }
}

function calculateConcrete() {
  const read = (id) => Number(document.getElementById(id)?.value);
  const length = read('concreteLength');
  const width = read('concreteWidth');
  const thickness = read('concreteThickness');
  const dosage = read('concreteDosage');
  const out = document.getElementById('concreteOutput');

  if (![length, width, thickness, dosage].every((number) => number > 0)) {
    concreteResult = null;
    if (out) out.textContent = 'Remplissez tous les champs avec des valeurs positives.';
    return false;
  }
  const volume = (length * width * thickness) / 100;
  const total = volume * 1.05;
  const cement = total * dosage;
  concreteResult = { length, width, thickness, dosage, volume, total, cement, bags: Math.ceil(cement / 50) };
  if (out) {
    out.textContent = `Volume : ${volume.toFixed(2)} m³ | Avec marge 5% : ${total.toFixed(2)} m³ | Ciment : ${Math.round(cement)} kg (~${concreteResult.bags} sacs de 50 kg).`;
  }
  return true;
}

function downloadText(name, content, mime) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportConcreteCsv() {
  if (!calculateConcrete()) return;
  const result = concreteResult;
  const decimal = (number) => number.toFixed(2).replace('.', ',');
  const rows = [
    ['Élément', 'Valeur', 'Unité'],
    ['Longueur', decimal(result.length), 'm'],
    ['Largeur', decimal(result.width), 'm'],
    ['Épaisseur', decimal(result.thickness), 'cm'],
    ['Dosage ciment', decimal(result.dosage), 'kg/m³'],
    ['Volume net', decimal(result.volume), 'm³'],
    ['Volume avec marge 5 %', decimal(result.total), 'm³'],
    ['Ciment', decimal(result.cement), 'kg'],
    ['Sacs de 50 kg', result.bags, 'sacs']
  ];
  downloadText('quantites-beton-annaba.csv', '\ufeff' + rows.map((row) => row.join(';')).join('\r\n'), 'text/csv;charset=utf-8');
}

function exportPlanSvg() {
  if (measurementPoints.length < 2) {
    showToast('Tracez au moins deux points avant l\'export.');
    return;
  }
  const lines = measurementPoints.slice(1).map((end, position) => {
    const start = measurementPoints[position];
    const meters = Math.hypot(end.x - start.x, end.y - start.y) / planScale;
    return `<line x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}" stroke="#00fff5" stroke-width="3"/>` +
      `<text x="${(start.x + end.x) / 2}" y="${(start.y + end.y) / 2 - 8}" fill="#fff" font-family="Arial" font-size="14">${meters.toFixed(2)} m</text>`;
  });
  const board = document.getElementById('renderCanvas');
  const w = board ? board.width : 1200;
  const h = board ? board.height : 500;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#05050a"/>${lines.join('')}</svg>`;
  downloadText('plan-metre-annaba.svg', svg, 'image/svg+xml;charset=utf-8');
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (confirmResolver) closeConfirm(false);
  else closePropertyModal();
});
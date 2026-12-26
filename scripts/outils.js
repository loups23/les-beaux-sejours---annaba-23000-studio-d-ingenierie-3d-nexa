// Outils partagés : fenêtres, ajout de biens, métré et quantités de béton.
let planScale = 50;
let planSnap = false;
let planOpenings = [];
let dragMoved = 0;
let confirmResolver = null;
let toastTimer = null;
let concreteResult = null;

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
  toast.textContent = message;
  toast.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, 5000);
}

function uiConfirm(message) {
  if (confirmResolver) closeConfirm(false);
  document.getElementById('confirmMessage').textContent = message;
  document.getElementById('confirmModal').classList.add('active');
  document.getElementById('confirmCancel').focus();
  return new Promise((resolve) => {
    confirmResolver = resolve;
  });
}

function closeConfirm(answer) {
  document.getElementById('confirmModal').classList.remove('active');
  if (confirmResolver) confirmResolver(answer);
  confirmResolver = null;
}

function openPropertyModal() {
  document.getElementById('propertyModal').classList.add('active');
  document.getElementById('newTitle').focus();
}

function closePropertyModal() {
  document.getElementById('propertyModal').classList.remove('active');
}

async function submitNewProperty(event) {
  event.preventDefault();
  const button = document.getElementById('newSubmit');
  if (button.disabled) return;
  const value = (id) => document.getElementById(id).value.trim();
  const type = value('newType');
  const property = {
    id: 'p_' + Date.now(),
    title: value('newTitle'),
    category: type.startsWith('Terrain') ? 'Terrain' : value('newCategory'),
    type,
    city: value('newCity'),
    price: Number(value('newPrice')),
    currency: value('newCurrency'),
    area: Number(value('newArea')) || 0,
    landArea: Number(value('newLand')) || 0,
    rooms: Number(value('newRooms')) || 0,
    has3D: false,
    description: value('newDescription'),
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80'
  };
  button.disabled = true;
  try {
    if (!window.MyTokData) throw new Error('Service indisponible');
    await MyTokData.create('produits', property);
    document.getElementById('propertyForm').reset();
    closePropertyModal();
    await renderAll();
    showToast('Bien ajouté au catalogue.');
  } catch (error) {
    showToast('Le bien n\'a pas été enregistré. Vérifiez la connexion et réessayez.');
  } finally {
    button.disabled = false;
  }
}

function filterCatalog() {
  renderCatalogProperties();
}

function refreshPlan() {
  updateMeasurements();
  drawScene();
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

function drawOpenings(context) {
  context.save();
  context.strokeStyle = '#ffffff';
  context.lineWidth = 6;
  context.setLineDash([8, 6]);
  planOpenings.forEach((index) => {
    const start = measurementPoints[index - 1];
    const end = measurementPoints[index];
    if (!start || !end) return;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
  });
  context.restore();
}

function undoPoint() {
  if (!measurementPoints.length) {
    showToast('Aucun point à annuler.');
    return;
  }
  measurementPoints.pop();
  planOpenings = planOpenings.filter((index) => index < measurementPoints.length);
  refreshPlan();
}

function toggleOpening() {
  const index = measurementPoints.length - 1;
  if (index < 1) {
    showToast('Placez au moins deux points sur la vue.');
    return;
  }
  planOpenings = planOpenings.includes(index)
    ? planOpenings.filter((item) => item !== index)
    : [...planOpenings, index];
  drawScene();
}

function toggleSnap() {
  planSnap = !planSnap;
  const button = document.getElementById('snapButton');
  button.textContent = planSnap ? 'Accrochage 45° : oui' : 'Accrochage 45° : non';
  button.setAttribute('aria-pressed', String(planSnap));
}

function calibrateScale() {
  const meters = Number(document.getElementById('realLength').value);
  const count = measurementPoints.length;
  if (count < 2 || !(meters > 0)) {
    showToast('Placez deux points, puis indiquez leur distance réelle en mètres.');
    return;
  }
  const start = measurementPoints[count - 2];
  const end = measurementPoints[count - 1];
  const pixels = Math.hypot(end.x - start.x, end.y - start.y);
  if (pixels < 1) {
    showToast('Les deux derniers points sont trop proches.');
    return;
  }
  planScale = pixels / meters;
  refreshPlan();
  showToast('Échelle calibrée sur le dernier segment.');
}

function calculateConcrete() {
  const read = (id) => Number(document.getElementById(id).value);
  const length = read('concreteLength');
  const width = read('concreteWidth');
  const thickness = read('concreteThickness');
  const dosage = read('concreteDosage');
  if (![length, width, thickness, dosage].every((number) => number > 0)) {
    concreteResult = null;
    document.getElementById('concreteOutput').textContent = 'Remplissez les quatre champs avec des valeurs positives.';
    return false;
  }
  const volume = length * width * thickness / 100;
  const total = volume * 1.05;
  const cement = total * dosage;
  concreteResult = { length, width, thickness, dosage, volume, total, cement, bags: Math.ceil(cement / 50) };
  document.getElementById('concreteOutput').textContent =
    `Volume : ${volume.toFixed(2)} m³. Avec 5 % de marge : ${total.toFixed(2)} m³. Ciment : ${Math.round(cement)} kg, soit ${concreteResult.bags} sacs de 50 kg.`;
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
  downloadText('quantites-beton.csv', '\ufeff' + rows.map((row) => row.join(';')).join('\r\n'), 'text/csv;charset=utf-8');
}

function exportPlanSvg() {
  if (measurementPoints.length < 2) {
    showToast('Placez au moins deux points avant l\'export.');
    return;
  }
  const lines = measurementPoints.slice(1).map((end, position) => {
    const start = measurementPoints[position];
    const opening = planOpenings.includes(position + 1);
    const meters = Math.hypot(end.x - start.x, end.y - start.y) / planScale;
    const dash = opening ? ' stroke-dasharray="8 6"' : '';
    return `<line x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}" stroke="#111" stroke-width="3"${dash}/>` +
      `<text x="${(start.x + end.x) / 2}" y="${(start.y + end.y) / 2 - 8}" font-family="Arial" font-size="14">${meters.toFixed(2)} m</text>`;
  });
  const board = document.getElementById('renderCanvas');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${board.width} ${board.height}"><rect width="100%" height="100%" fill="#fff"/>${lines.join('')}</svg>`;
  downloadText('plan-metre.svg', svg, 'image/svg+xml;charset=utf-8');
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (confirmResolver) closeConfirm(false);
  else closePropertyModal();
});

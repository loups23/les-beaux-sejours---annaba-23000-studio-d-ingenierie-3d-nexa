let currentView = 'home';

function switchView(viewId) {
  document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
  const target = document.getElementById('view-' + viewId);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
  const nav = document.getElementById('nav-' + viewId);
  if (nav) nav.classList.add('active');
  currentView = viewId;
  if (history.state?.view !== viewId) {
    history.pushState({ view: viewId }, '', '#' + viewId);
  }
  if (viewId === 'catalog') renderCatalogProperties();
  if (viewId === 'home') renderHomeProperties();
  if (viewId === 'partners') renderPartners();
}

window.addEventListener('popstate', (e) => {
  if (e.state?.view) switchView(e.state.view);
});

async function deleteUserAccount() {
  if (!confirm('Supprimer définitivement votre compte et toutes vos données ?')) return;
  try {
    await MyTokData.delete('users', localStorage.getItem('userId'));
    localStorage.clear();
    alert('Compte supprimé.');
    window.location.reload();
  } catch (e) {
    alert('Erreur: ' + e.message);
  }
}

function addNewPropertyPrompt() {
  const title = prompt('Titre du bien :');
  if (!title) return;
  const price = prompt('Prix (CHF) :');
  const type = prompt('Type (vente/location/terrain) :', 'vente');
  MyTokData.create('produits', { title, price: parseInt(price) || 0, type, location: 'Genève', surface: 120 }).then(() => {
    alert('Bien ajouté');
    renderCatalogProperties();
  });
}

async function initApp() {
  await initAppData();
  const hash = window.location.hash.replace('#', '') || 'home';
  switchView(hash);
  document.getElementById('filterType')?.addEventListener('change', renderCatalogProperties);
  document.getElementById('filterSort')?.addEventListener('change', renderCatalogProperties);
  const search = document.getElementById('searchInput');
  if (search) search.addEventListener('input', renderCatalogProperties);
}

document.addEventListener('DOMContentLoaded', initApp);
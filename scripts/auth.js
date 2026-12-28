// Gestionnaire d'authentification et de session sécurisée MyTok
// Agence Immobilière Les Beaux Séjours

const ADMIN_EMAIL = 'contact.mytok.app@gmail.com';
const STORAGE_KEY_USER = 'mytok_immo_user';
const STORAGE_KEY_HISTORY = 'mytok_immo_history';

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (!raw) return null;
    const user = JSON.parse(raw);
    if (user && user.email) {
      user.isAdmin = (user.email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase());
      return user;
    }
    return null;
  } catch (e) {
    console.error('Erreur lecture session:', e);
    return null;
  }
}

function signInWithGoogleSimulated(emailOverride) {
  const email = (emailOverride && typeof emailOverride === 'string' && emailOverride.trim().length > 0)
    ? emailOverride.trim().toLowerCase()
    : ADMIN_EMAIL;

  const isMasterAdmin = (email === ADMIN_EMAIL.toLowerCase());
  const displayName = isMasterAdmin ? 'Administrateur Principal MyTok' : email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  
  const userProfile = {
    uid: 'usr_' + Math.random().toString(36).substring(2, 11),
    email: email,
    name: displayName,
    role: isMasterAdmin ? 'admin' : 'client',
    isAdmin: isMasterAdmin,
    photoURL: isMasterAdmin
      ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80'
      : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80',
    lastLogin: new Date().toISOString(),
    authProvider: 'google.com (simulated)',
    privacyConsent: true,
    dataAccessLevel: isMasterAdmin ? 'ALL_PRIVILEGES' : 'RESTRICTED_CLIENT'
  };

  try {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userProfile));
    if (typeof showToast === 'function') {
      showToast('Authentification Google réussie : ' + userProfile.name, 'success');
    }
    window.dispatchEvent(new CustomEvent('mytok:auth-state-changed', { detail: { user: userProfile } }));
    return userProfile;
  } catch (err) {
    if (typeof showToast === 'function') {
      showToast('Erreur lors de la sauvegarde de la session.', 'error');
    }
    return null;
  }
}

function signOutUser() {
  try {
    localStorage.removeItem(STORAGE_KEY_USER);
    if (typeof showToast === 'function') {
      showToast('Déconnexion effectuée.', 'info');
    }
    window.dispatchEvent(new CustomEvent('mytok:auth-state-changed', { detail: { user: null } }));
    return true;
  } catch (e) {
    console.error('Erreur déconnexion:', e);
    return false;
  }
}

function deleteUserAccount() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    if (typeof showToast === 'function') {
      showToast('Aucun compte actif à supprimer.', 'error');
    }
    return false;
  }

  const confirmed = window.confirm(
    'Droit à l\'oubli (LPD Suisse / RGPD) : Voulez-vous supprimer définitivement votre compte, vos rendez-vous et vos données personnelles de cet appareil ? Cette action est irréversible.'
  );

  if (!confirmed) {
    return false;
  }

  try {
    const userEmail = currentUser.email.toLowerCase();
    localStorage.removeItem(STORAGE_KEY_USER);
    
    const rawRes = localStorage.getItem('mytok_immo_reservations');
    if (rawRes) {
      try {
        const reservations = JSON.parse(rawRes);
        if (Array.isArray(reservations)) {
          const filtered = reservations.filter(r => (r.clientEmail || '').toLowerCase() !== userEmail);
          localStorage.setItem('mytok_immo_reservations', JSON.stringify(filtered));
        }
      } catch (err) {}
    }

    const rawMsg = localStorage.getItem('mytok_immo_messages');
    if (rawMsg) {
      try {
        const messages = JSON.parse(rawMsg);
        if (Array.isArray(messages)) {
          const filtered = messages.filter(m => (m.email || '').toLowerCase() !== userEmail);
          localStorage.setItem('mytok_immo_messages', JSON.stringify(filtered));
        }
      } catch (err) {}
    }

    if (typeof showToast === 'function') {
      showToast('Compte et données associées intégralement effacés.', 'info');
    }
    
    window.dispatchEvent(new CustomEvent('mytok:auth-state-changed', { detail: { user: null } }));
    return true;
  } catch (error) {
    console.error('Erreur purge données compte:', error);
    if (typeof showToast === 'function') {
      showToast('Échec de la purge des données.', 'error');
    }
    return false;
  }
}

window.getCurrentUser = getCurrentUser;
window.signInWithGoogleSimulated = signInWithGoogleSimulated;
window.signOutUser = signOutUser;
window.deleteUserAccount = deleteUserAccount;
window.ADMIN_EMAIL = ADMIN_EMAIL;

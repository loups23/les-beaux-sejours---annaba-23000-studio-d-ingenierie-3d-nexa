// Gestionnaire de persistance locale synchrone des biens, messages et réservations
const STORAGE_KEYS = {
  PROPERTIES: 'lesbeauxsejours_properties',
  RESERVATIONS: 'lesbeauxsejours_reservations',
  MESSAGES: 'lesbeauxsejours_messages'
};

const INITIAL_PROPERTIES = [
  {
    id: 'prop-001',
    title: 'Villa Néo-Moderne avec Piscine à Débordement',
    type: 'vente',
    category: 'villa',
    price: 1280000,
    currency: 'EUR',
    surface: 260,
    rooms: 7,
    bedrooms: 4,
    location: 'Biarritz, Côte Basque',
    description: 'Propriété contemporaine offrant une vue imprenable sur l\'océan, grand séjour baigné de lumière, terrasse panoramique et piscine chauffée au sel.',
    images: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Piscine à débordement', 'Domotique intégrée', 'Suite parentale', 'Double garage', 'Cave à vin thermo-régulée'],
    dpe: 'A',
    ges: 'A',
    featured: true,
    createdAt: '2026-01-15T10:00:00.000Z'
  },
  {
    id: 'prop-002',
    title: 'Immeuble Haussmannien Rénové - 6 Lots',
    type: 'vente',
    category: 'immeuble',
    price: 2450000,
    currency: 'EUR',
    surface: 540,
    rooms: 18,
    bedrooms: 12,
    location: 'Bordeaux Centre Historique',
    description: 'Immeuble de rapport entièrement réhabilité selon les normes patrimoniales. 6 appartements actuellement loués, rentabilité nette sécurisée de 5.8%.',
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Ascenseur privatif', 'Parties communes standing', 'Compteurs individuels', 'Local vélos sécurisé', 'Revenus immédiats'],
    dpe: 'C',
    ges: 'B',
    featured: true,
    createdAt: '2026-01-20T14:30:00.000Z'
  },
  {
    id: 'prop-003',
    title: 'Terrain Constructible Viabilisé Vue Collines',
    type: 'vente',
    category: 'terrain_constructible',
    price: 310000,
    currency: 'EUR',
    surface: 1450,
    rooms: 0,
    bedrooms: 0,
    location: 'Saint-Jean-de-Luz',
    description: 'Superbe parcelle orientée plein sud, libre de tout constructeur, étude de sol G2 réalisée, raccordements eau/électricité/tout-à-l\'égout en bordure.',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['Étude G2 validée', 'Emprise au sol 35%', 'Exposition Sud', 'Accès direct goudronné', 'Zone résidentielle calme'],
    dpe: 'Non soumis',
    ges: 'Non soumis',
    featured: true,
    createdAt: '2026-02-01T09:15:00.000Z'
  },
  {
    id: 'prop-004',
    title: 'Domaine et Terres Agricoles Bio',
    type: 'vente',
    category: 'terrain_agricole',
    price: 580000,
    currency: 'EUR',
    surface: 85000,
    rooms: 0,
    bedrooms: 0,
    location: 'Pays Basque Intérieur, Hasparren',
    description: 'Ensemble de terres agricoles certifiées bio d\'un seul tenant avec source naturelle déclarée et hangar de stockage agricole de 320 m².',
    images: [
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['Certifié Agriculture Biologique', 'Source naturelle privée', 'Hangar 320m²', 'Clôturé sur 70%', 'Accès engins agricoles'],
    dpe: 'Non soumis',
    ges: 'Non soumis',
    featured: false,
    createdAt: '2026-02-05T11:45:00.000Z'
  },
  {
    id: 'prop-005',
    title: 'Appartement Lumineux Balcon Filant',
    type: 'location',
    category: 'appartement',
    price: 1450,
    currency: 'EUR',
    surface: 78,
    rooms: 3,
    bedrooms: 2,
    location: 'Pau Centre Ville',
    description: 'Appartement meublé haut de gamme dans résidence sécurisée de prestige avec gardiennage, cuisine équipée Siemens et stationnement en sous-sol.',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['Balcon filant 12m²', 'Parking sous-sol boxé', 'Cuisine équipée', 'Fibre optique ultra-rapide', 'Chauffage collectif inclus'],
    dpe: 'B',
    ges: 'A',
    featured: true,
    createdAt: '2026-02-10T16:00:00.000Z'
  },
  {
    id: 'prop-006',
    title: 'Villa d\'Architecte avec Solarium et Spa',
    type: 'location',
    category: 'villa',
    price: 3600,
    currency: 'EUR',
    surface: 195,
    rooms: 5,
    bedrooms: 3,
    location: 'Hossegor Bord du Lac',
    description: 'Location meublée à l\'année d\'une somptueuse villa moderne avec accès immédiat aux rives du lac, jacuzzi extérieurs 6 places et patio arboré.',
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['Accès lac direct', 'Spa extérieur chauffé', 'Alarme télésurveillance', 'Jardin clos sans vis-à-vis', 'Entretien paysager compris'],
    dpe: 'A',
    ges: 'A',
    featured: false,
    createdAt: '2026-02-12T18:20:00.000Z'
  }
];

function initializeDataStore() {
  try {
    const storedProps = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
    if (!storedProps || JSON.parse(storedProps).length === 0) {
      localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(INITIAL_PROPERTIES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.RESERVATIONS)) {
      localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.MESSAGES)) {
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify([]));
    }
  } catch (error) {
    console.warn('Storage initialisation warning:', error);
  }
}

initializeDataStore();

function getAllProperties() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
    if (!raw) {
      return [...INITIAL_PROPERTIES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_PROPERTIES];
  } catch (err) {
    console.error('Error fetching properties from localStorage:', err);
    return [...INITIAL_PROPERTIES];
  }
}

function getFeaturedProperties() {
  const properties = getAllProperties();
  return properties.filter(p => Boolean(p.featured));
}

function getPropertyById(id) {
  if (!id) return null;
  const properties = getAllProperties();
  return properties.find(p => String(p.id) === String(id)) || null;
}

function saveProperty(prop) {
  if (!prop || typeof prop !== 'object') {
    throw new Error('Données du bien invalides');
  }

  const properties = getAllProperties();
  const propertyId = prop.id || 'prop-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
  
  const normalizedProperty = {
    ...prop,
    id: propertyId,
    price: Number(prop.price) || 0,
    surface: Number(prop.surface) || 0,
    rooms: Number(prop.rooms) || 0,
    bedrooms: Number(prop.bedrooms) || 0,
    images: Array.isArray(prop.images) && prop.images.length > 0 ? prop.images : ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80'],
    features: Array.isArray(prop.features) ? prop.features : (typeof prop.features === 'string' ? prop.features.split(',').map(s => s.trim()).filter(Boolean) : []),
    featured: Boolean(prop.featured),
    updatedAt: new Date().toISOString(),
    createdAt: prop.createdAt || new Date().toISOString()
  };

  const existingIndex = properties.findIndex(p => String(p.id) === String(propertyId));
  if (existingIndex >= 0) {
    properties[existingIndex] = normalizedProperty;
  } else {
    properties.unshift(normalizedProperty);
  }

  localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(properties));
  return normalizedProperty;
}

function deleteProperty(id) {
  if (!id) return false;
  const properties = getAllProperties();
  const filtered = properties.filter(p => String(p.id) !== String(id));
  if (filtered.length === properties.length) {
    return false;
  }
  localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(filtered));
  return true;
}

function saveReservation(res) {
  if (!res || typeof res !== 'object') {
    throw new Error('Réservation invalide');
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RESERVATIONS) || '[]';
    const reservations = JSON.parse(raw);
    const reservation = {
      id: 'res-' + Date.now().toString(36),
      ...res,
      status: res.status || 'En attente',
      createdAt: new Date().toISOString()
    };
    reservations.unshift(reservation);
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(reservations));
    return reservation;
  } catch (err) {
    console.error('Erreur sauvegarde réservation:', err);
    throw err;
  }
}

function saveMessage(msg) {
  if (!msg || typeof msg !== 'object') {
    throw new Error('Message invalide');
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES) || '[]';
    const messages = JSON.parse(raw);
    const message = {
      id: 'msg-' + Date.now().toString(36),
      ...msg,
      read: false,
      createdAt: new Date().toISOString()
    };
    messages.unshift(message);
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
    return message;
  } catch (err) {
    console.error('Erreur sauvegarde message:', err);
    throw err;
  }
}

function getAdminMessages() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Erreur lecture messages:', err);
    return [];
  }
}

function getAdminReservations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Erreur lecture réservations:', err);
    return [];
  }
}
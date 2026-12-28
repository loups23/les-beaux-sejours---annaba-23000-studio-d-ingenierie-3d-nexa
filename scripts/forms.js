// Gestionnaire de formulaires interactifs - Agence Immobilière Les Beaux Séjours

function sanitizeText(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>"']/g, function (m) {
    switch (m) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#039;';
      default: return m;
    }
  }).trim();
}

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

function isValidPhone(phone) {
  const re = /^[+0-9\s().-]{6,20}$/;
  return re.test(String(phone).trim());
}

function setButtonLoading(button, isLoading, defaultText = 'Envoyer') {
  if (!button) return;
  if (isLoading) {
    button.disabled = true;
    button.dataset.originalText = button.innerHTML;
    button.innerHTML = '<span class="spinner-border"></span> Traitement...';
    button.style.opacity = '0.7';
    button.style.cursor = 'not-allowed';
  } else {
    button.disabled = false;
    button.innerHTML = button.dataset.originalText || defaultText;
    button.style.opacity = '1';
    button.style.cursor = 'pointer';
  }
}

function initSearchForm(onSearchCallback) {
  const searchForm = document.getElementById('searchForm');
  const searchInput = document.getElementById('searchKeyword');
  const filterType = document.getElementById('filterType');
  const filterCategory = document.getElementById('filterCategory');
  const filterPriceMin = document.getElementById('filterPriceMin');
  const filterPriceMax = document.getElementById('filterPriceMax');
  const filterSurfaceMin = document.getElementById('filterSurfaceMin');
  const resetBtn = document.getElementById('resetFilters');

  function emitFilters() {
    const criteria = {
      keyword: searchInput ? sanitizeText(searchInput.value) : '',
      type: filterType ? filterType.value : '',
      category: filterCategory ? filterCategory.value : '',
      minPrice: filterPriceMin && filterPriceMin.value ? Number(filterPriceMin.value) : 0,
      maxPrice: filterPriceMax && filterPriceMax.value ? Number(filterPriceMax.value) : Infinity,
      minSurface: filterSurfaceMin && filterSurfaceMin.value ? Number(filterSurfaceMin.value) : 0
    };
    if (typeof onSearchCallback === 'function') {
      onSearchCallback(criteria);
    }
  }

  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      emitFilters();
    });
  }

  const inputElements = [searchInput, filterType, filterCategory, filterPriceMin, filterPriceMax, filterSurfaceMin];
  inputElements.forEach(function (el) {
    if (el) {
      el.addEventListener('change', emitFilters);
      if (el.tagName === 'INPUT' && el.type === 'text') {
        el.addEventListener('input', function () {
          clearTimeout(el._debounceTimer);
          el._debounceTimer = setTimeout(emitFilters, 300);
        });
      }
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (searchForm) searchForm.reset();
      inputElements.forEach(function (el) {
        if (el) el.value = '';
      });
      emitFilters();
      if (typeof showToast === 'function') {
        showToast('Filtres de recherche réinitialisés', 'info');
      }
    });
  }
}

function handleBookingSubmit(event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }

  const form = event.target || event;
  const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('.btn-submit');
  
  const propertyIdInput = form.querySelector('[name="propertyId"], #bookingPropertyId');
  const propertyTitleInput = form.querySelector('[name="propertyTitle"], #bookingPropertyTitle');
  const clientNameInput = form.querySelector('[name="clientName"], #bookingName');
  const clientEmailInput = form.querySelector('[name="clientEmail"], #bookingEmail');
  const clientPhoneInput = form.querySelector('[name="clientPhone"], #bookingPhone');
  const bookingDateInput = form.querySelector('[name="bookingDate"], #bookingDate');
  const bookingTimeInput = form.querySelector('[name="bookingTime"], #bookingTime');
  const notesInput = form.querySelector('[name="notes"], #bookingNotes');

  const propertyId = propertyIdInput ? sanitizeText(propertyIdInput.value) : '';
  const propertyTitle = propertyTitleInput ? sanitizeText(propertyTitleInput.value) : 'Bien immobilier';
  const clientName = clientNameInput ? sanitizeText(clientNameInput.value) : '';
  const clientEmail = clientEmailInput ? sanitizeText(clientEmailInput.value) : '';
  const clientPhone = clientPhoneInput ? sanitizeText(clientPhoneInput.value) : '';
  const bookingDate = bookingDateInput ? bookingDateInput.value : '';
  const bookingTime = bookingTimeInput ? bookingTimeInput.value : '';
  const notes = notesInput ? sanitizeText(notesInput.value) : '';

  if (!clientName || clientName.length < 2) {
    if (typeof showToast === 'function') showToast('Veuillez renseigner un nom complet valide (minimum 2 caractères).', 'error');
    if (clientNameInput) clientNameInput.focus();
    return false;
  }

  if (!isValidEmail(clientEmail)) {
    if (typeof showToast === 'function') showToast('Veuillez fournir une adresse e-mail valide pour la confirmation.', 'error');
    if (clientEmailInput) clientEmailInput.focus();
    return false;
  }

  if (!isValidPhone(clientPhone)) {
    if (typeof showToast === 'function') showToast('Veuillez renseigner un numéro de téléphone valide.', 'error');
    if (clientPhoneInput) clientPhoneInput.focus();
    return false;
  }

  if (!bookingDate) {
    if (typeof showToast === 'function') showToast('Veuillez sélectionner une date de visite valide.', 'error');
    if (bookingDateInput) bookingDateInput.focus();
    return false;
  }

  const chosenDate = new Date(bookingDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (chosenDate < today) {
    if (typeof showToast === 'function') showToast('La date de visite ne peut pas être fixée dans le passé.', 'error');
    if (bookingDateInput) bookingDateInput.focus();
    return false;
  }

  if (!bookingTime) {
    if (typeof showToast === 'function') showToast('Veuillez préciser le créneau horaire souhaité pour le rendez-vous.', 'error');
    if (bookingTimeInput) bookingTimeInput.focus();
    return false;
  }

  setButtonLoading(submitBtn, true, 'Confirmer le rendez-vous');

  const reservation = {
    id: 'res_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    propertyId: propertyId,
    propertyTitle: propertyTitle,
    clientName: clientName,
    clientEmail: clientEmail,
    clientPhone: clientPhone,
    date: bookingDate,
    time: bookingTime,
    notes: notes,
    status: 'confirmée',
    createdAt: new Date().toISOString()
  };

  setTimeout(function () {
    if (typeof saveReservation === 'function') {
      saveReservation(reservation);
    }
    setButtonLoading(submitBtn, false, 'Confirmer le rendez-vous');
    if (typeof showToast === 'function') {
      showToast('Votre demande de visite a été enregistrée avec succès. Un agent vous contactera sous 24h.', 'success');
    }
    form.reset();
    const modalElement = document.getElementById('bookingModal');
    if (modalElement) {
      modalElement.style.display = 'none';
    }
  }, 500);

  return false;
}

function submitContactForm(event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }

  const form = event.target || event;
  const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('.btn-submit');

  const nameInput = form.querySelector('[name="name"], #contactName');
  const emailInput = form.querySelector('[name="email"], #contactEmail');
  const phoneInput = form.querySelector('[name="phone"], #contactPhone');
  const subjectInput = form.querySelector('[name="subject"], #contactSubject');
  const messageInput = form.querySelector('[name="message"], #contactMessage');

  const name = nameInput ? sanitizeText(nameInput.value) : '';
  const email = emailInput ? sanitizeText(emailInput.value) : '';
  const phone = phoneInput ? sanitizeText(phoneInput.value) : '';
  const subject = subjectInput ? sanitizeText(subjectInput.value) : 'Demande générale';
  const message = messageInput ? sanitizeText(messageInput.value) : '';

  if (!name || name.length < 2) {
    if (typeof showToast === 'function') showToast('Veuillez indiquer votre nom complet.', 'error');
    if (nameInput) nameInput.focus();
    return false;
  }

  if (!isValidEmail(email)) {
    if (typeof showToast === 'function') showToast('Veuillez indiquer une adresse e-mail de contact valide.', 'error');
    if (emailInput) emailInput.focus();
    return false;
  }

  if (phone && !isValidPhone(phone)) {
    if (typeof showToast === 'function') showToast('Le numéro de téléphone saisi est invalide.', 'error');
    if (phoneInput) phoneInput.focus();
    return false;
  }

  if (!message || message.length < 10) {
    if (typeof showToast === 'function') showToast('Le message doit contenir au moins 10 caractères pour nous permettre de vous répondre utilement.', 'error');
    if (messageInput) messageInput.focus();
    return false;
  }

  setButtonLoading(submitBtn, true, 'Envoi du message');

  const msgObject = {
    id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    name: name,
    email: email,
    phone: phone,
    subject: subject,
    message: message,
    type: 'contact',
    date: new Date().toISOString()
  };

  setTimeout(function () {
    if (typeof saveMessage === 'function') {
      saveMessage(msgObject);
    }
    setButtonLoading(submitBtn, false, 'Envoyer le message');
    if (typeof showToast === 'function') {
      showToast('Votre message a été transmis à l’équipe Les Beaux Séjours.', 'success');
    }
    form.reset();
  }, 450);

  return false;
}

function handleEstimateRequest(event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }

  const form = event.target || event;
  const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('.btn-submit');

  const propTypeInput = form.querySelector('[name="propType"], #estimateType');
  const addressInput = form.querySelector('[name="address"], #estimateAddress');
  const surfaceInput = form.querySelector('[name="surface"], #estimateSurface');
  const roomsInput = form.querySelector('[name="rooms"], #estimateRooms');
  const conditionInput = form.querySelector('[name="condition"], #estimateCondition');
  const clientNameInput = form.querySelector('[name="clientName"], #estimateClientName');
  const clientEmailInput = form.querySelector('[name="clientEmail"], #estimateClientEmail');
  const clientPhoneInput = form.querySelector('[name="clientPhone"], #estimateClientPhone');

  const propType = propTypeInput ? sanitizeText(propTypeInput.value) : 'villa';
  const address = addressInput ? sanitizeText(addressInput.value) : '';
  const surface = surfaceInput ? Number(surfaceInput.value) : 0;
  const rooms = roomsInput ? Number(roomsInput.value) : 0;
  const condition = conditionInput ? sanitizeText(conditionInput.value) : 'bon';
  const clientName = clientNameInput ? sanitizeText(clientNameInput.value) : '';
  const clientEmail = clientEmailInput ? sanitizeText(clientEmailInput.value) : '';
  const clientPhone = clientPhoneInput ? sanitizeText(clientPhoneInput.value) : '';

  if (!address || address.length < 5) {
    if (typeof showToast === 'function') showToast('Veuillez renseigner une adresse postale complète pour l’estimation.', 'error');
    if (addressInput) addressInput.focus();
    return false;
  }

  if (!surface || surface <= 0) {
    if (typeof showToast === 'function') showToast('Veuillez préciser une surface habitable ou parcellaire valide (m²).', 'error');
    if (surfaceInput) surfaceInput.focus();
    return false;
  }

  if (!clientName || clientName.length < 2) {
    if (typeof showToast === 'function') showToast('Veuillez renseigner votre nom complet.', 'error');
    if (clientNameInput) clientNameInput.focus();
    return false;
  }

  if (!isValidEmail(clientEmail)) {
    if (typeof showToast === 'function') showToast('Veuillez renseigner un e-mail valide pour recevoir l’estimation.', 'error');
    if (clientEmailInput) clientEmailInput.focus();
    return false;
  }

  if (!isValidPhone(clientPhone)) {
    if (typeof showToast === 'function') showToast('Un numéro de téléphone valide est nécessaire pour valider la consistance du bien.', 'error');
    if (clientPhoneInput) clientPhoneInput.focus();
    return false;
  }

  setButtonLoading(submitBtn, true, 'Calcul de l’estimation');

  let baseRate = 3500;
  if (propType === 'terrain_agricole') baseRate = 25;
  else if (propType === 'terrain_constructible') baseRate = 220;
  else if (propType === 'immeuble') baseRate = 2800;
  else if (propType === 'villa') baseRate = 4200;

  let conditionFactor = 1.0;
  if (condition === 'neuf') conditionFactor = 1.2;
  else if (condition === 'renover') conditionFactor = 0.8;

  const estimatedLow = Math.round(surface * baseRate * conditionFactor * 0.92);
  const estimatedHigh = Math.round(surface * baseRate * conditionFactor * 1.08);

  const msgObject = {
    id: 'est_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    name: clientName,
    email: clientEmail,
    phone: clientPhone,
    subject: 'Demande d’estimation : ' + propType + ' (' + surface + ' m²)',
    message: 'Estimation sollicitée pour le bien sis : ' + address + '. Caractéristiques : ' + rooms + ' pièces, état : ' + condition + '. Fourchette indicative calculée : ' + estimatedLow.toLocaleString('fr-FR') + ' € - ' + estimatedHigh.toLocaleString('fr-FR') + ' €.',
    type: 'estimation',
    date: new Date().toISOString()
  };

  setTimeout(function () {
    if (typeof saveMessage === 'function') {
      saveMessage(msgObject);
    }
    setButtonLoading(submitBtn, false, 'Demander mon estimation');
    const resultDisplay = document.getElementById('estimateResult');
    if (resultDisplay) {
      resultDisplay.style.display = 'block';
      resultDisplay.innerHTML = '<div class="card p-4 text-center mt-3 border-cyan" style="border: 1px solid var(--accent-cyan); background: rgba(5,5,10,0.85); border-radius: 8px;"><h3 style="color: var(--accent-cyan); font-family: Orbitron, sans-serif;">Estimation Indicative Immédiate</h3><p style="color: var(--text-primary); font-size: 1.2rem; font-weight: 600; margin: 0.8rem 0;">' + estimatedLow.toLocaleString('fr-FR') + ' € &mdash; ' + estimatedHigh.toLocaleString('fr-FR') + ' €</p><p style="color: var(--text-secondary); font-size: 0.9rem;">Une fiche d\'expertise détaillée ainsi que l\'audit patrimonial complet ont été envoyés à <strong>' + clientEmail + '</strong>.</p></div>';
    }
    if (typeof showToast === 'function') {
      showToast('Votre estimation a été calculée et transmise à notre service d\'expertise.', 'success');
    }
    form.reset();
  }, 500);

  return false;
}

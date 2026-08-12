(() => {
  const eventModalEl = document.getElementById('eventModal');
  const confirmModalEl = document.getElementById('confirmDeleteModal');
  if (!eventModalEl || !confirmModalEl) return;

  const eventModal = bootstrap.Modal.getOrCreateInstance(eventModalEl);
  const confirmModal = bootstrap.Modal.getOrCreateInstance(confirmModalEl);

  const form = document.getElementById('event-form');
  const titleEl = document.getElementById('eventModalLabel');
  const idInput = document.getElementById('event-id');
  const titleInput = document.getElementById('event-title');
  const descInput = document.getElementById('event-description');
  const allDayInput = document.getElementById('event-all-day');
  const startDate = document.getElementById('event-start-date');
  const startTime = document.getElementById('event-start-time');
  const endDate = document.getElementById('event-end-date');
  const endTime = document.getElementById('event-end-time');
  const locationInput = document.getElementById('event-location');
  const errorEl = document.getElementById('event-form-error');
  const deleteBtn = document.getElementById('btn-delete-event');
  const confirmDeleteBtn = document.getElementById('btn-confirm-delete');

  function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('d-none');
  }

  function clearError() {
    errorEl.textContent = '';
    errorEl.classList.add('d-none');
  }

  function toggleTimeInputs() {
    const disabled = allDayInput.checked;
    startTime.disabled = disabled;
    endTime.disabled = disabled;
  }

  function getSelectedCategoryValue() {
    const checked = form.querySelector('input[name="eventCategory"]:checked');
    return checked ? checked.value : '';
  }

  function setSelectedCategoryValue(value) {
    const target = value == null || value === '' ? '' : String(value);
    const radios = form.querySelectorAll('input[name="eventCategory"]');
    let matched = false;
    radios.forEach((radio) => {
      const on = radio.value === target;
      radio.checked = on;
      if (on) matched = true;
    });
    if (!matched) {
      const none = form.querySelector('input[name="eventCategory"][value=""]');
      if (none) none.checked = true;
    }
  }

  function resetForm() {
    form.reset();
    idInput.value = '';
    clearError();
    deleteBtn.classList.add('d-none');
    titleEl.textContent = 'Nuevo evento';
    startTime.value = '09:00';
    endTime.value = '10:00';
    setSelectedCategoryValue('');
    toggleTimeInputs();
  }

  function openCreate(dateYmd) {
    resetForm();
    startDate.value = dateYmd;
    endDate.value = dateYmd;
    eventModal.show();
  }

  async function openEdit(eventId) {
    clearError();
    const res = await fetch(`/api/events/${eventId}`);
    if (!res.ok) {
      showError('No se pudo cargar el evento');
      return;
    }
    const event = await res.json();
    idInput.value = String(event.id);
    titleInput.value = event.title;
    descInput.value = event.description || '';
    allDayInput.checked = Boolean(event.allDay);
    startDate.value = event.startAt.slice(0, 10);
    endDate.value = event.endAt.slice(0, 10);
    startTime.value = event.allDay ? '09:00' : event.startAt.slice(11, 16);
    endTime.value = event.allDay ? '10:00' : event.endAt.slice(11, 16);
    locationInput.value = event.location || '';
    setSelectedCategoryValue(event.categoryId);
    deleteBtn.classList.remove('d-none');
    titleEl.textContent = 'Editar evento';
    toggleTimeInputs();
    eventModal.show();
  }

  function buildPayload() {
    const allDay = allDayInput.checked;
    const startAt = allDay
      ? `${startDate.value}T00:00:00`
      : `${startDate.value}T${startTime.value || '09:00'}:00`;
    const endAt = allDay
      ? `${endDate.value || startDate.value}T23:59:59`
      : `${endDate.value || startDate.value}T${endTime.value || '10:00'}:00`;

    const categoryRaw = getSelectedCategoryValue();
    return {
      title: titleInput.value.trim(),
      description: descInput.value.trim() || null,
      startAt,
      endAt,
      allDay,
      location: locationInput.value.trim() || null,
      categoryId: categoryRaw === '' ? null : Number(categoryRaw),
    };
  }

  document.getElementById('btn-new-event')?.addEventListener('click', () => {
    const date = document.getElementById('btn-new-event').dataset.date;
    openCreate(date);
  });

  function bindCreateOnEmpty(selector) {
    document.querySelectorAll(selector).forEach((el) => {
      el.addEventListener('click', (ev) => {
        if (ev.target.closest('.event-chip')) return;
        if (!el.dataset.date) return;
        openCreate(el.dataset.date);
      });
    });
  }

  bindCreateOnEmpty('.calendar-cell[data-date]');
  bindCreateOnEmpty('.calendar-day-column[data-date]');
  bindCreateOnEmpty('.calendar-list-day[data-date]');

  document.querySelectorAll('.event-chip[data-event-id]').forEach((chip) => {
    chip.addEventListener('click', (ev) => {
      ev.stopPropagation();
      openEdit(chip.dataset.eventId);
    });
  });

  allDayInput.addEventListener('change', toggleTimeInputs);

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    clearError();
    const payload = buildPayload();
    const id = idInput.value;
    const url = id ? `/api/events/${id}` : '/api/events';
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      showError(data?.error?.message || 'No se pudo guardar el evento');
      return;
    }

    window.location.reload();
  });

  deleteBtn.addEventListener('click', () => {
    confirmModal.show();
  });

  confirmDeleteBtn.addEventListener('click', async () => {
    const id = idInput.value;
    if (!id) return;
    const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
    if (!res.ok && res.status !== 204) {
      confirmModal.hide();
      showError('No se pudo eliminar el evento');
      return;
    }
    window.location.reload();
  });

  // --- Buscador de eventos por título ---
  const searchInput = document.getElementById('event-search-input');
  const searchResults = document.getElementById('event-search-results');
  let searchTimer = null;
  let searchSeq = 0;

  function formatSearchWhen(event) {
    if (event.allDay) {
      return `${event.startAt.slice(0, 10)} · Todo el día`;
    }
    const day = event.startAt.slice(0, 10);
    const start = event.startAt.slice(11, 16);
    const end = event.endAt.slice(11, 16);
    return `${day} · ${start}–${end}`;
  }

  function hideSearchResults() {
    if (!searchResults || !searchInput) return;
    searchResults.innerHTML = '';
    searchResults.classList.add('d-none');
    searchInput.setAttribute('aria-expanded', 'false');
  }

  function renderSearchResults(events) {
    if (!searchResults || !searchInput) return;
    searchResults.innerHTML = '';
    if (!events.length) {
      const empty = document.createElement('div');
      empty.className = 'event-search-empty';
      empty.textContent = 'No se encontraron eventos';
      searchResults.appendChild(empty);
    } else {
      events.forEach((event) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'event-search-item';
        btn.setAttribute('role', 'option');
        btn.dataset.eventId = String(event.id);

        const title = document.createElement('span');
        title.className = 'event-search-item-title';
        title.textContent = event.title;

        const meta = document.createElement('span');
        meta.className = 'event-search-item-meta';
        const when = formatSearchWhen(event);
        meta.textContent = event.categoryName
          ? `${when} · ${event.categoryName}`
          : when;

        if (event.categoryColor) {
          const swatch = document.createElement('span');
          swatch.className = 'event-search-item-swatch';
          swatch.style.backgroundColor = event.categoryColor;
          btn.appendChild(swatch);
        }

        const text = document.createElement('span');
        text.className = 'event-search-item-text';
        text.appendChild(title);
        text.appendChild(meta);
        btn.appendChild(text);

        btn.addEventListener('click', () => {
          hideSearchResults();
          openEdit(event.id);
        });

        searchResults.appendChild(btn);
      });
    }
    searchResults.classList.remove('d-none');
    searchInput.setAttribute('aria-expanded', 'true');
  }

  async function runSearch(query) {
    const seq = ++searchSeq;
    const res = await fetch(`/api/events?q=${encodeURIComponent(query)}`, {
      headers: { Accept: 'application/json' },
    });
    if (seq !== searchSeq) return;
    if (!res.ok) {
      renderSearchResults([]);
      return;
    }
    const events = await res.json();
    if (seq !== searchSeq) return;
    renderSearchResults(Array.isArray(events) ? events : []);
  }

  if (searchInput && searchResults) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim();
      if (searchTimer) clearTimeout(searchTimer);
      if (!q) {
        searchSeq += 1;
        hideSearchResults();
        return;
      }
      searchTimer = setTimeout(() => {
        runSearch(q);
      }, 250);
    });

    document.addEventListener('click', (ev) => {
      if (ev.target.closest('.event-search')) return;
      hideSearchResults();
    });

    searchInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        hideSearchResults();
        searchInput.blur();
      }
    });
  }
})();

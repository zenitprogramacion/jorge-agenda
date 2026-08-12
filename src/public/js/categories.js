(() => {
  const categoryModalEl = document.getElementById('categoryModal');
  const confirmModalEl = document.getElementById('confirmDeleteCategoryModal');
  if (!categoryModalEl || !confirmModalEl) return;

  const categoryModal = bootstrap.Modal.getOrCreateInstance(categoryModalEl);
  const confirmModal = bootstrap.Modal.getOrCreateInstance(confirmModalEl);

  const form = document.getElementById('category-form');
  const titleEl = document.getElementById('categoryModalLabel');
  const idInput = document.getElementById('category-id');
  const nameInput = document.getElementById('category-name');
  const errorEl = document.getElementById('category-form-error');
  const confirmText = document.getElementById('confirm-delete-category-text');
  let pendingDeleteId = null;

  function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('d-none');
  }

  function clearError() {
    errorEl.textContent = '';
    errorEl.classList.add('d-none');
  }

  function selectedColor() {
    const checked = form.querySelector('input[name="categoryColor"]:checked');
    return checked ? checked.value : null;
  }

  function setColor(color) {
    const radios = form.querySelectorAll('input[name="categoryColor"]');
    let matched = false;
    radios.forEach((radio) => {
      const on = radio.value.toUpperCase() === String(color).toUpperCase();
      radio.checked = on;
      if (on) matched = true;
    });
    if (!matched && radios[0]) radios[0].checked = true;
  }

  function openCreate() {
    form.reset();
    idInput.value = '';
    clearError();
    titleEl.textContent = 'Nueva categoría';
    if (form.querySelector('input[name="categoryColor"]')) {
      form.querySelector('input[name="categoryColor"]').checked = true;
    }
    categoryModal.show();
  }

  function openEdit(item) {
    clearError();
    idInput.value = item.dataset.id;
    nameInput.value = item.dataset.name;
    setColor(item.dataset.color);
    titleEl.textContent = 'Editar categoría';
    categoryModal.show();
  }

  document.getElementById('btn-new-category')?.addEventListener('click', openCreate);

  document.querySelectorAll('.btn-edit-category').forEach((btn) => {
    btn.addEventListener('click', () => {
      openEdit(btn.closest('.category-list-item'));
    });
  });

  document.querySelectorAll('.btn-delete-category').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.category-list-item');
      pendingDeleteId = item.dataset.id;
      confirmText.textContent = `¿Seguro que deseas eliminar “${item.dataset.name}”? Si solo tiene eventos pasados, quedarán sin categoría.`;
      confirmModal.show();
    });
  });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    clearError();
    const color = selectedColor();
    if (!color) {
      showError('Elige un color de la paleta');
      return;
    }
    const payload = { name: nameInput.value.trim(), color };
    const id = idInput.value;
    const url = id ? `/api/categories/${id}` : '/api/categories';
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      showError(data?.error?.message || 'No se pudo guardar la categoría');
      return;
    }

    window.location.reload();
  });

  document.getElementById('btn-confirm-delete-category')?.addEventListener('click', async () => {
    if (!pendingDeleteId) return;
    const res = await fetch(`/api/categories/${pendingDeleteId}`, { method: 'DELETE' });
    if (res.status === 204) {
      window.location.reload();
      return;
    }
    const data = await res.json().catch(() => null);
    confirmModal.hide();
    alert(data?.error?.message || 'No se pudo eliminar la categoría');
  });
})();

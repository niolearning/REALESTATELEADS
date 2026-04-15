/* ============================================================
   Atelle Real Estate — Pipeline de Clientes
   app.js
   ============================================================ */

const STORAGE_KEY = 'atelle_re_leads_v2';
let leads        = [];
let editingId    = null;
let currentFilter = 'todos';
let photoData    = null;

/* ── Data persistence ─────────────────────────────── */

function loadLeads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    leads = raw ? JSON.parse(raw) : getSampleLeads();
  } catch (e) {
    leads = getSampleLeads();
  }
}

function saveLeads() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  } catch (e) {
    console.warn('No se pudo guardar en localStorage:', e);
  }
}

function getSampleLeads() {
  return [
    {
      id: 1,
      name: 'Carlos Mendoza',
      phone: '+1 305 555 0181',
      address: '4320 Coral Way, Miami FL',
      type: 'owner',
      status: 'hot',
      price: '420,000',
      notes: 'Quiere vender rápido, situación de divorcio.',
      photo: null,
      date: '2026-04-10',
    },
    {
      id: 2,
      name: 'Sandra Ríos',
      phone: '+1 786 555 0234',
      address: '891 NW 7th Ave, Miami FL',
      type: 'realtor',
      status: 'warm',
      price: '310,000',
      notes: 'Maneja 3 propiedades en la zona norte.',
      photo: null,
      date: '2026-04-11',
    },
    {
      id: 3,
      name: 'Roberto Leal',
      phone: '+1 954 555 0099',
      address: '2150 Brickell Ave, Miami FL',
      type: 'owner',
      status: 'cold',
      price: '580,000',
      notes: 'Aún evaluando si vende este año.',
      photo: null,
      date: '2026-04-12',
    },
  ];
}

/* ── Filters ──────────────────────────────────────── */

function setFilter(f) {
  currentFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('filter-' + f).classList.add('active');
  renderLeads();
}

/* ── Stats ────────────────────────────────────────── */

function renderStats() {
  const total    = leads.length;
  const owners   = leads.filter(l => l.type === 'owner').length;
  const realtors = leads.filter(l => l.type === 'realtor').length;
  const hot      = leads.filter(l => l.status === 'hot').length;

  document.getElementById('statsRow').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total leads</div>
      <div class="stat-num blue">${total}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Dueños directos</div>
      <div class="stat-num">${owners}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Realtors</div>
      <div class="stat-num green">${realtors}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Leads calientes</div>
      <div class="stat-num red">${hot}</div>
    </div>
  `;
}

/* ── Cards ────────────────────────────────────────── */

function renderLeads() {
  const query    = document.getElementById('searchInput').value.toLowerCase();
  const filtered = leads.filter(l => {
    const matchFilter = currentFilter === 'todos' || l.type === currentFilter;
    const matchSearch = !query
      || l.name.toLowerCase().includes(query)
      || l.address.toLowerCase().includes(query);
    return matchFilter && matchSearch;
  });

  const grid = document.getElementById('leadsGrid');

  if (!filtered.length) {
    grid.innerHTML = '<div class="empty-state">No se encontraron clientes con ese filtro.</div>';
    return;
  }

  const statusMap = { hot: 'Caliente', warm: 'Tibio', cold: 'Frío' };

  grid.innerHTML = filtered.map(l => {
    const typeLabel = l.type === 'owner' ? 'Dueño' : 'Realtor';
    const typeCls   = l.type === 'owner' ? 'owner' : 'realtor';

    const photoHtml = l.photo
      ? `<img src="${l.photo}" alt="Propiedad" />`
      : `<div class="card-photo-placeholder">
           <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
             <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
             <polyline points="9 22 9 12 15 12 15 22"/>
           </svg>
           <span>Sin foto</span>
         </div>`;

    return `
      <div class="lead-card" onclick="openDetail(${l.id})">
        <div class="card-photo">
          ${photoHtml}
          <span class="badge ${typeCls}">${typeLabel}</span>
        </div>
        <div class="card-body">
          <div class="card-name">${escHtml(l.name)}</div>
          <div class="card-address">${escHtml(l.address)}</div>
          <div class="card-phone">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07
                       A19.5 19.5 0 0 1 4.69 13.6a19.79 19.79 0 0 1-3.07-8.67
                       A2 2 0 0 1 3.77 3h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81
                       a2 2 0 0 1-.45 2.11L7.91 10.09a16 16 0 0 0 6 6l1.27-1.27
                       a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
            </svg>
            ${escHtml(l.phone)}
          </div>
          <div class="card-footer">
            <span class="status-text">
              <span class="status-dot ${l.status}"></span>
              ${statusMap[l.status]}
            </span>
            ${l.price
              ? `<span class="card-date">$${escHtml(l.price)}</span>`
              : `<span class="card-date">${l.date}</span>`}
          </div>
        </div>
      </div>`;
  }).join('');
}

/* ── Add / Edit modal ─────────────────────────────── */

function openModal(id) {
  editingId = id || null;
  photoData = null;

  document.getElementById('photoPreview').classList.add('hidden');
  document.getElementById('photoPlaceholder').style.display = 'block';
  document.getElementById('photoInput').value = '';

  if (id) {
    const l = leads.find(x => x.id === id);
    document.getElementById('modalTitleText').textContent = 'Editar cliente';
    document.getElementById('f-name').value    = l.name;
    document.getElementById('f-phone').value   = l.phone;
    document.getElementById('f-address').value = l.address;
    document.getElementById('f-type').value    = l.type;
    document.getElementById('f-status').value  = l.status;
    document.getElementById('f-price').value   = l.price  || '';
    document.getElementById('f-notes').value   = l.notes  || '';

    if (l.photo) {
      photoData = l.photo;
      const prev = document.getElementById('photoPreview');
      prev.src = l.photo;
      prev.classList.remove('hidden');
      document.getElementById('photoPlaceholder').style.display = 'none';
    }
  } else {
    document.getElementById('modalTitleText').textContent = 'Nuevo cliente';
    ['f-name', 'f-phone', 'f-address', 'f-price', 'f-notes'].forEach(fid => {
      document.getElementById(fid).value = '';
    });
    document.getElementById('f-type').value   = 'owner';
    document.getElementById('f-status').value = 'hot';
  }

  document.getElementById('modalAdd').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalAdd').classList.add('hidden');
}

function closeModalOutside(e) {
  if (e.target.id === 'modalAdd') closeModal();
}

function handlePhoto(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = ev => {
    photoData = ev.target.result;
    const prev = document.getElementById('photoPreview');
    prev.src = photoData;
    prev.classList.remove('hidden');
    document.getElementById('photoPlaceholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function saveLead() {
  const name    = document.getElementById('f-name').value.trim();
  const phone   = document.getElementById('f-phone').value.trim();
  const address = document.getElementById('f-address').value.trim();

  if (!name || !phone || !address) {
    alert('Nombre, teléfono y dirección son obligatorios.');
    return;
  }

  const data = {
    name,
    phone,
    address,
    type:   document.getElementById('f-type').value,
    status: document.getElementById('f-status').value,
    price:  document.getElementById('f-price').value.trim(),
    notes:  document.getElementById('f-notes').value.trim(),
    photo:  photoData,
    date:   new Date().toISOString().split('T')[0],
  };

  if (editingId) {
    const idx = leads.findIndex(l => l.id === editingId);
    leads[idx] = { ...leads[idx], ...data };
  } else {
    leads.unshift({ id: Date.now(), ...data });
  }

  saveLeads();
  closeModal();
  renderStats();
  renderLeads();
}

/* ── Detail modal ─────────────────────────────────── */

function openDetail(id) {
  const l = leads.find(x => x.id === id);
  const typeLabel = l.type === 'owner' ? 'Dueño directo' : 'Realtor';
  const statusMap = { hot: '🔴 Caliente', warm: '🟡 Tibio', cold: '⚪ Frío' };

  document.getElementById('detailBody').innerHTML = `
    ${l.photo ? `<img src="${l.photo}" class="detail-photo" alt="Propiedad" />` : ''}
    <table style="width:100%; border-collapse:collapse;">
      <tr class="detail-row">
        <td class="detail-label">Nombre</td>
        <td class="detail-value">${escHtml(l.name)}</td>
      </tr>
      <tr class="detail-row">
        <td class="detail-label">Teléfono</td>
        <td class="detail-value">
          <a href="tel:${escHtml(l.phone)}" style="color:#185FA5;text-decoration:none;">
            ${escHtml(l.phone)}
          </a>
        </td>
      </tr>
      <tr class="detail-row">
        <td class="detail-label">Propiedad</td>
        <td class="detail-value">${escHtml(l.address)}</td>
      </tr>
      <tr class="detail-row">
        <td class="detail-label">Tipo</td>
        <td class="detail-value">${typeLabel}</td>
      </tr>
      <tr class="detail-row">
        <td class="detail-label">Estado</td>
        <td class="detail-value">${statusMap[l.status]}</td>
      </tr>
      ${l.price ? `
      <tr class="detail-row">
        <td class="detail-label">Precio est.</td>
        <td class="detail-value">$${escHtml(l.price)}</td>
      </tr>` : ''}
      ${l.notes ? `
      <tr class="detail-row">
        <td class="detail-label">Notas</td>
        <td class="detail-value">${escHtml(l.notes)}</td>
      </tr>` : ''}
      <tr class="detail-row">
        <td class="detail-label">Registrado</td>
        <td class="detail-value">${l.date}</td>
      </tr>
    </table>
    <div class="action-row">
      <button class="delete-btn" onclick="deleteLead(${l.id})">Eliminar</button>
      <button class="edit-btn" onclick="closeDetail(); openModal(${l.id})">Editar</button>
      <a href="tel:${escHtml(l.phone)}" class="call-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07
                   A19.5 19.5 0 0 1 4.69 13.6a19.79 19.79 0 0 1-3.07-8.67
                   A2 2 0 0 1 3.77 3h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81
                   a2 2 0 0 1-.45 2.11L7.91 10.09a16 16 0 0 0 6 6l1.27-1.27
                   a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
        </svg>
        Llamar
      </a>
    </div>
  `;

  document.getElementById('modalDetail').classList.remove('hidden');
}

function closeDetail() {
  document.getElementById('modalDetail').classList.add('hidden');
}

function closeDetailOutside(e) {
  if (e.target.id === 'modalDetail') closeDetail();
}

function deleteLead(id) {
  if (!confirm('¿Eliminar este cliente? Esta acción no se puede deshacer.')) return;
  leads = leads.filter(l => l.id !== id);
  saveLeads();
  closeDetail();
  renderStats();
  renderLeads();
}

/* ── Helpers ──────────────────────────────────────── */

function escHtml(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#39;');
}

/* ── Init ─────────────────────────────────────────── */

loadLeads();
renderStats();
renderLeads();

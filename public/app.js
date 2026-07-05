// ==========================================
// PokeMERN Dashboard Client-Side Logic
// ==========================================

const API_BASE = '/api';

// Application State
const state = {
  currentPage: 1,
  totalPages: 1,
  limit: 20,
  search: '',
  type: '',
  sort: 'name',
  order: 'asc',
  token: localStorage.getItem('token') || null,
  username: localStorage.getItem('username') || null,
  authMode: 'login' // 'login' or 'register'
};

// DOM Elements
const pokemonGrid = document.getElementById('pokemon-grid');
const loadingSpinner = document.getElementById('loading-spinner');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');
const typeSelect = document.getElementById('type-select');
const sortSelect = document.getElementById('sort-select');
const orderAscBtn = document.getElementById('order-asc-btn');
const orderDescBtn = document.getElementById('order-desc-btn');
const prevPageBtn = document.getElementById('prev-page-btn');
const nextPageBtn = document.getElementById('next-page-btn');
const paginationInfo = document.getElementById('pagination-info');

// Auth DOM Elements
const guestView = document.getElementById('guest-view');
const userView = document.getElementById('user-view');
const trainerName = document.getElementById('trainer-name');
const openLoginBtn = document.getElementById('open-login-btn');
const logoutBtn = document.getElementById('logout-btn');
const authModal = document.getElementById('auth-modal');
const closeAuthModalBtn = document.getElementById('close-auth-modal-btn');
const authForm = document.getElementById('auth-form');
const authUsernameInput = document.getElementById('auth-username');
const authPasswordInput = document.getElementById('auth-password');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const authModalTitle = document.getElementById('auth-modal-title');
const toggleAuthModeBtn = document.getElementById('toggle-auth-mode-btn');
const authErrorMsg = document.getElementById('auth-error-msg');
const toggleTextWrapper = document.querySelector('.auth-toggle-text');

// CRUD DOM Elements
const openAddPokemonBtn = document.getElementById('open-add-pokemon-btn');
const crudModal = document.getElementById('crud-modal');
const closeCrudModalBtn = document.getElementById('close-crud-modal-btn');
const cancelCrudBtn = document.getElementById('cancel-crud-btn');
const crudForm = document.getElementById('crud-form');
const crudModalTitle = document.getElementById('crud-modal-title');
const crudErrorMsg = document.getElementById('crud-error-msg');

const crudIdInput = document.getElementById('crud-poke-id');
const crudNameInput = document.getElementById('crud-name');
const crudSpriteInput = document.getElementById('crud-sprite');
const crudTypesInput = document.getElementById('crud-types');
const crudAbilitiesInput = document.getElementById('crud-abilities');
const statHpInput = document.getElementById('stat-hp');
const statAttackInput = document.getElementById('stat-attack');
const statDefenseInput = document.getElementById('stat-defense');
const statSpAttackInput = document.getElementById('stat-spattack');
const statSpDefenseInput = document.getElementById('stat-spdefense');
const statSpeedInput = document.getElementById('stat-speed');

// Detail DOM Elements
const detailModal = document.getElementById('detail-modal');
const closeDetailModalBtn = document.getElementById('close-detail-modal-btn');
const detailPokeId = document.getElementById('detail-poke-id');
const detailImage = document.getElementById('detail-image');
const detailName = document.getElementById('detail-name');
const detailTypes = document.getElementById('detail-types');
const detailStats = document.getElementById('detail-stats');
const detailAbilities = document.getElementById('detail-abilities');

// Init application
function init() {
  updateAuthStateUI();
  fetchPokemon();
  setupEventListeners();
}

// ----------------------------------------------------
// API Communication
// ----------------------------------------------------

// Fetch Pokemon List
async function fetchPokemon() {
  showLoader();
  try {
    const params = new URLSearchParams({
      page: state.currentPage,
      limit: state.limit,
      sort: state.sort,
      order: state.order
    });

    if (state.search) params.append('name', state.search);
    if (state.type) params.append('type', state.type);

    const response = await fetch(`${API_BASE}/pokemon?${params.toString()}`);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Failed to fetch Pokemon');
    }

    state.totalPages = result.pages || 1;
    renderPokemonGrid(result.data || []);
    renderPagination();
  } catch (error) {
    console.error(error);
    pokemonGrid.innerHTML = `<p class="alert-box error">Error loading Pokemon: ${error.message}</p>`;
  } finally {
    hideLoader();
  }
}

// Fetch Single Pokemon Details
async function fetchPokemonDetails(id) {
  try {
    const response = await fetch(`${API_BASE}/pokemon/${id}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    return data;
  } catch (error) {
    alert(`Failed to load Pokemon details: ${error.message}`);
    return null;
  }
}

// ----------------------------------------------------
// UI Rendering
// ----------------------------------------------------

function showLoader() {
  loadingSpinner.classList.remove('hidden');
  pokemonGrid.classList.add('hidden');
  emptyState.classList.add('hidden');
}

function hideLoader() {
  loadingSpinner.classList.add('hidden');
}

function renderPokemonGrid(pokemonList) {
  pokemonGrid.innerHTML = '';
  
  if (pokemonList.length === 0) {
    pokemonGrid.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }

  pokemonGrid.classList.remove('hidden');
  emptyState.classList.add('hidden');

  pokemonList.forEach(pokemon => {
    const card = document.createElement('div');
    card.className = 'pokemon-card';
    card.dataset.id = pokemon._id;

    // Type Badges
    const typeBadges = pokemon.types
      .map(type => `<span class="type-badge ${type.toLowerCase()}">${type}</span>`)
      .join('');

    // Actions overlay (only shown when logged in)
    const actionsHTML = state.token
      ? `<div class="card-actions">
           <button class="btn-card-action btn-edit" data-id="${pokemon._id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
           <button class="btn-card-action btn-delete" data-id="${pokemon._id}" title="Delete"><i class="fa-solid fa-trash"></i></button>
         </div>`
      : '';

    card.innerHTML = `
      ${actionsHTML}
      <div class="card-img-wrapper">
        <img src="${pokemon.sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/0.png'}" alt="${pokemon.name}" loading="lazy">
      </div>
      <div class="card-details">
        <div class="poke-id">#${pokemon._id.substring(pokemon._id.length - 4).toUpperCase()}</div>
        <h3 class="poke-name">${pokemon.name}</h3>
        <div class="poke-types">${typeBadges}</div>
        <div class="card-stats">
          <div class="stat-item">HP <span>${pokemon.stats.hp}</span></div>
          <div class="stat-item">ATK <span>${pokemon.stats.attack}</span></div>
          <div class="stat-item">DEF <span>${pokemon.stats.defense}</span></div>
          <div class="stat-item">SPD <span>${pokemon.stats.speed}</span></div>
        </div>
      </div>
    `;

    // Click handler (open details unless clicking card actions)
    card.addEventListener('click', async (e) => {
      if (e.target.closest('.card-actions')) return;
      openDetailsModal(pokemon);
    });

    pokemonGrid.appendChild(card);
  });

  // Attach listeners to card Edit/Delete actions
  if (state.token) {
    document.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        openEditPokemonModal(id);
      });
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        handleDeletePokemon(id);
      });
    });
  }
}

function renderPagination() {
  paginationInfo.textContent = `Page ${state.currentPage} of ${state.totalPages}`;
  prevPageBtn.disabled = state.currentPage <= 1;
  nextPageBtn.disabled = state.currentPage >= state.totalPages;
}

// ----------------------------------------------------
// Auth Handlers
// ----------------------------------------------------

function updateAuthStateUI() {
  if (state.token) {
    guestView.classList.add('hidden');
    userView.classList.remove('hidden');
    openAddPokemonBtn.classList.remove('hidden');
    trainerName.textContent = state.username;
  } else {
    guestView.classList.remove('hidden');
    userView.classList.add('hidden');
    openAddPokemonBtn.classList.add('hidden');
  }
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  authErrorMsg.classList.add('hidden');
  authErrorMsg.textContent = '';

  const username = authUsernameInput.value.trim();
  const password = authPasswordInput.value.trim();

  const endpoint = state.authMode === 'login' ? '/login' : '/register';

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();

    if (!response.ok) {
      const errMsg = data.errors ? data.errors.join(', ') : (data.message || 'Authentication failed');
      throw new Error(errMsg);
    }

    if (state.authMode === 'login') {
      state.token = data.token;
      state.username = data.username;
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      
      closeModal(authModal);
      updateAuthStateUI();
      fetchPokemon(); // Reload list to include CRUD icons
    } else {
      alert('Registration successful! Please login with your credentials.');
      setAuthMode('login');
    }
  } catch (error) {
    authErrorMsg.textContent = error.message;
    authErrorMsg.classList.remove('hidden');
  }
}

function setAuthMode(mode) {
  state.authMode = mode;
  authErrorMsg.classList.add('hidden');
  if (mode === 'login') {
    authModalTitle.textContent = 'Trainer Login';
    authSubmitBtn.textContent = 'Login';
    toggleTextWrapper.innerHTML = `Don't have an account? <span id="toggle-auth-mode-btn">Register here</span>`;
  } else {
    authModalTitle.textContent = 'Register Trainer Account';
    authSubmitBtn.textContent = 'Register';
    toggleTextWrapper.innerHTML = `Already have an account? <span id="toggle-auth-mode-btn">Login here</span>`;
  }

  // Re-attach toggle listener since we recreated the span element
  document.getElementById('toggle-auth-mode-btn').addEventListener('click', () => {
    setAuthMode(state.authMode === 'login' ? 'register' : 'login');
  });
}

function handleLogout() {
  state.token = null;
  state.username = null;
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  updateAuthStateUI();
  fetchPokemon(); // Reload list to remove CRUD icons
}

// ----------------------------------------------------
// Details Modal Handlers
// ----------------------------------------------------

function openDetailsModal(pokemon) {
  detailPokeId.textContent = `#${pokemon._id.substring(pokemon._id.length - 4).toUpperCase()}`;
  detailImage.src = pokemon.sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/0.png';
  detailImage.alt = pokemon.name;
  detailName.textContent = pokemon.name;

  // Render Types
  detailTypes.innerHTML = pokemon.types
    .map(type => `<span class="type-badge ${type.toLowerCase()}">${type}</span>`)
    .join('');

  // Render Abilities
  detailAbilities.innerHTML = pokemon.abilities
    .map(ability => `<li class="ability-tag">${ability}</li>`)
    .join('');

  // Render Stat Rows
  const statsKeys = [
    { label: 'HP', key: 'hp', max: 255 },
    { label: 'Attack', key: 'attack', max: 190 },
    { label: 'Defense', key: 'defense', max: 250 },
    { label: 'Sp. Attack', key: 'specialAttack', max: 194 },
    { label: 'Sp. Defense', key: 'specialDefense', max: 250 },
    { label: 'Speed', key: 'speed', max: 180 }
  ];

  detailStats.innerHTML = statsKeys
    .map(stat => {
      const val = pokemon.stats[stat.key] || 0;
      const percentage = Math.min((val / stat.max) * 100, 100);
      return `
        <div class="stat-row">
          <span class="stat-label">${stat.label}</span>
          <span class="stat-val">${val}</span>
          <div class="stat-bar-outer">
            <div class="stat-bar-inner" data-width="${percentage}%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  openModal(detailModal);

  // Trigger stat bar transition animation
  setTimeout(() => {
    document.querySelectorAll('#detail-stats .stat-bar-inner').forEach(bar => {
      bar.style.width = bar.dataset.width;
    });
  }, 50);
}

// ----------------------------------------------------
// CRUD Actions Handlers
// ----------------------------------------------------

async function openEditPokemonModal(id) {
  const pokemon = await fetchPokemonDetails(id);
  if (!pokemon) return;

  crudModalTitle.textContent = 'Edit Pokemon';
  crudErrorMsg.classList.add('hidden');
  
  crudIdInput.value = pokemon._id;
  crudNameInput.value = pokemon.name;
  crudSpriteInput.value = pokemon.sprite;
  crudTypesInput.value = pokemon.types.join(', ');
  crudAbilitiesInput.value = pokemon.abilities.join(', ');
  
  statHpInput.value = pokemon.stats.hp;
  statAttackInput.value = pokemon.stats.attack;
  statDefenseInput.value = pokemon.stats.defense;
  statSpAttackInput.value = pokemon.stats.specialAttack;
  statSpDefenseInput.value = pokemon.stats.specialDefense;
  statSpeedInput.value = pokemon.stats.speed;

  openModal(crudModal);
}

function openAddPokemonModal() {
  crudModalTitle.textContent = 'Add Pokemon';
  crudErrorMsg.classList.add('hidden');
  crudForm.reset();
  crudIdInput.value = '';
  
  openModal(crudModal);
}

async function handleCrudSubmit(e) {
  e.preventDefault();
  crudErrorMsg.classList.add('hidden');
  crudErrorMsg.textContent = '';

  const id = crudIdInput.value;
  const isEdit = !!id;

  // Format arrays (comma-separated trim)
  const types = crudTypesInput.value.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const abilities = crudAbilitiesInput.value.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

  const payload = {
    name: crudNameInput.value.trim(),
    sprite: crudSpriteInput.value.trim(),
    types,
    abilities,
    stats: {
      hp: parseInt(statHpInput.value),
      attack: parseInt(statAttackInput.value),
      defense: parseInt(statDefenseInput.value),
      specialAttack: parseInt(statSpAttackInput.value),
      specialDefense: parseInt(statSpDefenseInput.value),
      speed: parseInt(statSpeedInput.value)
    }
  };

  const url = isEdit ? `${API_BASE}/pokemon/${id}` : `${API_BASE}/pokemon`;
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      const errMsg = result.errors ? result.errors.join(', ') : (result.message || 'Operation failed');
      throw new Error(errMsg);
    }

    closeModal(crudModal);
    fetchPokemon(); // Refresh grid
  } catch (error) {
    crudErrorMsg.textContent = error.message;
    crudErrorMsg.classList.remove('hidden');
  }
}

async function handleDeletePokemon(id) {
  if (!confirm('Are you sure you want to delete this Pokemon permanently?')) return;

  try {
    const response = await fetch(`${API_BASE}/pokemon/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${state.token}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Failed to delete Pokemon');
    }

    fetchPokemon(); // Refresh grid
  } catch (error) {
    alert(error.message);
  }
}

// ----------------------------------------------------
// Modal Helpers
// ----------------------------------------------------

function openModal(modalEl) {
  modalEl.classList.remove('hidden');
  document.body.style.overflow = 'hidden'; // Disable background scroll
}

function closeModal(modalEl) {
  modalEl.classList.add('hidden');
  document.body.style.overflow = ''; // Enable background scroll
}

// ----------------------------------------------------
// Event Listeners Setup
// ----------------------------------------------------

function setupEventListeners() {
  // Search Input with Debounce (300ms)
  let searchTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.search = searchInput.value.trim();
      state.currentPage = 1; // Reset to page 1 on new search
      fetchPokemon();
    }, 300);
  });

  // Type Filter dropdown
  typeSelect.addEventListener('change', () => {
    state.type = typeSelect.value;
    state.currentPage = 1;
    fetchPokemon();
  });

  // Sort Selection
  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    fetchPokemon();
  });

  // Sort Order buttons
  orderAscBtn.addEventListener('click', () => {
    if (!orderAscBtn.classList.contains('active')) {
      orderAscBtn.classList.add('active');
      orderDescBtn.classList.remove('active');
      state.order = 'asc';
      fetchPokemon();
    }
  });

  orderDescBtn.addEventListener('click', () => {
    if (!orderDescBtn.classList.contains('active')) {
      orderDescBtn.classList.add('active');
      orderAscBtn.classList.remove('active');
      state.order = 'desc';
      fetchPokemon();
    }
  });

  // Pagination buttons
  prevPageBtn.addEventListener('click', () => {
    if (state.currentPage > 1) {
      state.currentPage--;
      fetchPokemon();
    }
  });

  nextPageBtn.addEventListener('click', () => {
    if (state.currentPage < state.totalPages) {
      state.currentPage++;
      fetchPokemon();
    }
  });

  // Auth Modals triggers
  openLoginBtn.addEventListener('click', () => {
    setAuthMode('login');
    openModal(authModal);
  });

  closeAuthModalBtn.addEventListener('click', () => closeModal(authModal));
  authModal.addEventListener('click', (e) => {
    if (e.target === authModal) closeModal(authModal);
  });

  authForm.addEventListener('submit', handleAuthSubmit);
  logoutBtn.addEventListener('click', handleLogout);

  // CRUD Modals triggers
  openAddPokemonBtn.addEventListener('click', openAddPokemonModal);
  closeCrudModalBtn.addEventListener('click', () => closeModal(crudModal));
  cancelCrudBtn.addEventListener('click', () => closeModal(crudModal));
  crudModal.addEventListener('click', (e) => {
    if (e.target === crudModal) closeModal(crudModal);
  });

  crudForm.addEventListener('submit', handleCrudSubmit);

  // Detail Modal trigger
  closeDetailModalBtn.addEventListener('click', () => closeModal(detailModal));
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) closeModal(detailModal);
  });

  // Esc key closes any open modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(authModal);
      closeModal(crudModal);
      closeModal(detailModal);
    }
  });
}

// Start application
init();

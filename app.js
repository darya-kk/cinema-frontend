const MOVIES_API_URL = "http://127.0.0.1:8000/api/movies/";
const DIRECTORS_API_URL = "http://127.0.0.1:8000/api/directors/";
const GENRES_API_URL = "http://127.0.0.1:8000/api/genres/";
const STORAGE_KEY = "frame_saved_movie_ids";

let allMovies = [];
let visibleMovies = [];
let activeModalMovie = null;
let activeView = "all";
let savedIds = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
let directorsMap = { ...DEFAULT_DIRECTORS };
let genresMap = {};
let toastTimer = null;

const formEl = document.getElementById("search-form");
const movieQueryEl = document.getElementById("movie-query");
const directorQueryEl = document.getElementById("director-query");
const genreSelectEl = document.getElementById("genre-select");
const sortSelectEl = document.getElementById("sort-select");
const resetBtnEl = document.getElementById("reset-btn");
const validationEl = document.getElementById("validation-msg");
const containerEl = document.getElementById("movies-container");
const savedCounterEl = document.getElementById("saved-counter");
const randomBtnEl = document.getElementById("random-btn");
const focusSearchBtnEl = document.getElementById("focus-search-btn");
const toastEl = document.getElementById("toast");

const modalEl = document.getElementById("movie-modal");
const modalCloseEl = document.getElementById("modal-close");
const modalDoneBtnEl = document.getElementById("modal-done-btn");
const modalSaveBtnEl = document.getElementById("modal-save-btn");
const modalTitleEl = document.getElementById("modal-title");
const modalTagsEl = document.getElementById("modal-tags");
const modalDescEl = document.getElementById("modal-desc");

function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function updateSavedCounter() {
  savedCounterEl.textContent = `У списку: ${savedIds.size}`;
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...savedIds]));
}

function syncModalSaveButton() {
  if (!activeModalMovie) return;
  const isSaved = savedIds.has(String(activeModalMovie.id));
  modalSaveBtnEl.textContent = isSaved ? "♥ У списку" : "♡ До списку";
  modalSaveBtnEl.classList.toggle("btn-primary", isSaved);
  modalSaveBtnEl.classList.toggle("btn-secondary", !isSaved);
}

function toggleSaved(movieId, event) {
  if (event) event.stopPropagation();
  const id = String(movieId);
  if (savedIds.has(id)) {
    savedIds.delete(id);
    showToast("Прибрано з вашого списку");
  } else {
    savedIds.add(id);
    showToast("Додано до твого списку");
  }
  updateSavedCounter();
  syncModalSaveButton();
  applyFilters();
}

function showValidation(message) {
  validationEl.textContent = message;
  validationEl.classList.add("visible");
}

function clearValidation() {
  validationEl.textContent = "";
  validationEl.classList.remove("visible");
}

function validateInputs() {
  const movieQ = movieQueryEl.value.trim();
  const directorQ = directorQueryEl.value.trim();

  if (movieQ.length > 0 && movieQ.length < 2) {
    showValidation("Назва для пошуку має містити щонайменше 2 символи.");
    return false;
  }

  if (directorQ.length > 0 && directorQ.length < 2 && Number.isNaN(Number(directorQ))) {
    showValidation("Введіть щонайменше 2 літери імені режисера або числовий ID.");
    return false;
  }

  clearValidation();
  return true;
}

function getDirectorLabel(directorId) {
  return directorsMap[directorId] || `ID ${directorId}`;
}

function getGenreLabel(genreId) {
  return genresMap[genreId] || `ID ${genreId}`;
}

function renderSpotlight(movies) {
  const target = movies[0];
  const titleEl = document.getElementById("spotlight-title");
  const metaEl = document.getElementById("spotlight-meta");
  const descEl = document.getElementById("spotlight-desc");

  if (!target) {
    titleEl.textContent = "Добірка порожня";
    metaEl.textContent = "";
    descEl.textContent = "Спробуйте змінити фільтри або скинути пошук.";
    return;
  }

  titleEl.textContent = `${target.title} (${target.release_year})`;
  metaEl.textContent = `${getGenreLabel(target.genre)} · ★ ${target.rating} · ${target.duration_minutes} хв`;
  descEl.textContent = target.description || "Опис відсутній.";
}

function openMovieModal(movie) {
  activeModalMovie = movie;
  modalTitleEl.textContent = `${movie.title} (${movie.release_year})`;
  modalTagsEl.innerHTML = `
    <span class="tag-pill">${getGenreLabel(movie.genre)}</span>
    <span class="tag-pill">★ ${movie.rating}</span>
    <span class="tag-pill">${movie.duration_minutes} хв</span>
    <span class="tag-pill">Режисер: ${getDirectorLabel(movie.director)}</span>
  `;
  modalDescEl.textContent = movie.description || "Опис відсутній.";
  syncModalSaveButton();
  modalEl.classList.add("open");
}

function closeMovieModal() {
  modalEl.classList.remove("open");
  activeModalMovie = null;
}

function sortMoviesList(list) {
  const mode = sortSelectEl.value;
  const copy = [...list];
  if (mode === "rating-desc") {
    return copy.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
  }
  if (mode === "year-desc") {
    return copy.sort((a, b) => Number(b.release_year || 0) - Number(a.release_year || 0));
  }
  if (mode === "title-asc") {
    return copy.sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), "uk"));
  }
  return copy;
}

function renderMovies(movies) {
  visibleMovies = movies;

  if (!movies.length) {
    containerEl.innerHTML = `<div class="empty-state">За вибраними параметрами фільмів не знайдено.</div>`;
    return;
  }

  containerEl.innerHTML = movies.map((movie, index) => {
    const movieKey = String(movie.id ?? index);
    const isSaved = savedIds.has(movieKey);
    return `
      <article class="movie-card" data-index="${index}">
        <div>
          <div class="poster-strip">
            <div class="poster-top">
              <span>${getGenreLabel(movie.genre)}</span>
              <span>★ ${movie.rating}</span>
            </div>
            <div class="poster-top">
              <span>${movie.release_year} рік</span>
              <span>${movie.duration_minutes} хв</span>
            </div>
          </div>
        </div>

        <div>
          <h2 class="movie-title">${movie.title}</h2>
          <div class="movie-meta">Режисер: ${getDirectorLabel(movie.director)}</div>
          <p class="movie-desc">${movie.description || "Опис відсутній."}</p>
        </div>

        <div class="card-footer">
          <button
            type="button"
            class="heart-btn ${isSaved ? "saved" : ""}"
            data-id="${movieKey}"
          >
            ${isSaved ? "♥ У списку" : "♡ До списку"}
          </button>
          <span class="movie-meta">Детальніше →</span>
        </div>
      </article>
    `;
  }).join("");
}

function applyFilters() {
  if (!validateInputs()) return;

  const movieQ = movieQueryEl.value.trim().toLowerCase();
  const directorQ = directorQueryEl.value.trim().toLowerCase();
  const selectedGenre = genreSelectEl.value;

  const filtered = allMovies.filter((movie, index) => {
    const key = String(movie.id ?? index);
    if (activeView === "saved" && !savedIds.has(key)) return false;

    const title = (movie.title || "").toLowerCase();
    const desc = (movie.description || "").toLowerCase();
    const directorName = getDirectorLabel(movie.director).toLowerCase();
    const directorIdStr = String(movie.director || "").toLowerCase();

    const matchesMovie = !movieQ || title.includes(movieQ) || desc.includes(movieQ);
    const matchesDirector =
      !directorQ || directorName.includes(directorQ) || directorIdStr === directorQ;
    const matchesGenre = !selectedGenre || String(movie.genre) === String(selectedGenre);

    return matchesMovie && matchesDirector && matchesGenre;
  });

  renderMovies(sortMoviesList(filtered));
}

function setupGenres(apiGenres) {
  const merged = {};
  DEFAULT_GENRES.forEach(g => {
    merged[g.id] = g.name;
  });
  if (Array.isArray(apiGenres)) {
    apiGenres.forEach(g => {
      merged[g.id] = g.name;
    });
  }
  genresMap = merged;
  genreSelectEl.innerHTML = `<option value="">Усі жанри</option>`;
  Object.entries(merged).forEach(([id, name]) => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = name;
    genreSelectEl.appendChild(option);
  });
}

async function initCatalog() {
  updateSavedCounter();
  try {
    const [moviesRes, directorsRes, genresRes] = await Promise.all([
      fetch(MOVIES_API_URL),
      fetch(DIRECTORS_API_URL).catch(() => null),
      fetch(GENRES_API_URL).catch(() => null)
    ]);

    if (!moviesRes.ok) throw new Error(`HTTP ${moviesRes.status}`);

    const moviesData = await moviesRes.json();
    allMovies = Array.isArray(moviesData) && moviesData.length ? moviesData : FALLBACK_CATALOG;

    if (directorsRes && directorsRes.ok) {
      const directorsData = await directorsRes.json();
      directorsData.forEach(d => {
        directorsMap[d.id] = d.name;
      });
    }

    const genresData = genresRes && genresRes.ok ? await genresRes.json() : [];
    setupGenres(genresData);
    renderSpotlight(allMovies);
    renderMovies(allMovies);
  } catch (err) {
    setupGenres([]);
    allMovies = FALLBACK_CATALOG;
    renderSpotlight(allMovies);
    renderMovies(allMovies);
  }
}

document.querySelectorAll(".nav-pill").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-pill").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeView = btn.dataset.view;
    applyFilters();
  });
});

randomBtnEl.addEventListener("click", () => {
  const pool = visibleMovies.length ? visibleMovies : allMovies;
  if (!pool.length) return;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  renderSpotlight([picked]);
  openMovieModal(picked);
});

focusSearchBtnEl.addEventListener("click", () => {
  movieQueryEl.focus();
  movieQueryEl.scrollIntoView({ behavior: "smooth", block: "center" });
});

containerEl.addEventListener("click", event => {
  const heartBtn = event.target.closest(".heart-btn");
  if (heartBtn) {
    toggleSaved(heartBtn.dataset.id, event);
    return;
  }
  const card = event.target.closest(".movie-card");
  if (!card) return;
  const idx = Number(card.dataset.index);
  if (!Number.isNaN(idx) && visibleMovies[idx]) {
    openMovieModal(visibleMovies[idx]);
  }
});

modalSaveBtnEl.addEventListener("click", () => {
  if (!activeModalMovie) return;
  toggleSaved(activeModalMovie.id, null);
});

modalCloseEl.addEventListener("click", closeMovieModal);
modalDoneBtnEl.addEventListener("click", closeMovieModal);
modalEl.addEventListener("click", event => {
  if (event.target === modalEl) closeMovieModal();
});

formEl.addEventListener("submit", event => {
  event.preventDefault();
  applyFilters();
});

movieQueryEl.addEventListener("input", applyFilters);
directorQueryEl.addEventListener("input", applyFilters);
genreSelectEl.addEventListener("change", applyFilters);
sortSelectEl.addEventListener("change", applyFilters);

resetBtnEl.addEventListener("click", () => {
  movieQueryEl.value = "";
  directorQueryEl.value = "";
  genreSelectEl.value = "";
  sortSelectEl.value = "default";
  clearValidation();
  applyFilters();
});

initCatalog();


function renderAuthUI() {
  const user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  const statusEl = document.getElementById("auth-status");
  const loginForm = document.getElementById("login-form");
  const regForm = document.getElementById("register-form");
  const logoutBtn = document.getElementById("logout-btn");
  const adminBox = document.getElementById("admin-controls");

  if (!statusEl) return;

  if (user) {
    const roleLabel = typeof isAdmin === "function" && isAdmin() ? "admin" : (user.role || "user");
    statusEl.textContent = `Увійшли як: ${user.username || user.email || "користувач"} (роль: ${roleLabel})`;
    if (loginForm) loginForm.style.display = "none";
    if (regForm) regForm.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "inline-block";
    if (adminBox) adminBox.style.display = typeof isAdmin === "function" && isAdmin() ? "block" : "none";
  } else {
    statusEl.textContent = "Ви не увійшли в акаунт (доступний лише перегляд)";
    if (loginForm) loginForm.style.display = "block";
    if (regForm) regForm.style.display = "block";
    if (logoutBtn) logoutBtn.style.display = "none";
    if (adminBox) adminBox.style.display = "none";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderAuthUI();

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = document.getElementById("login-username").value.trim();
      const password = document.getElementById("login-password").value;
      try {
        await loginUser(username, password);
        renderAuthUI();
        if (typeof showToast === "function") showToast("Успішний вхід");
      } catch (err) {
        if (typeof showToast === "function") showToast("Помилка входу");
      }
    });
  }

  const regForm = document.getElementById("register-form");
  if (regForm) {
    regForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = document.getElementById("reg-username").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const password = document.getElementById("reg-password").value;
      try {
        await registerUser({ username, email, password });
        await loginUser(username, password);
        renderAuthUI();
        if (typeof showToast === "function") showToast("Акаунт створено");
      } catch (err) {
        if (typeof showToast === "function") showToast("Помилка реєстрації");
      }
    });
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      logout();
      renderAuthUI();
      if (typeof showToast === "function") showToast("Ви вийшли з акаунту");
    });
  }
});

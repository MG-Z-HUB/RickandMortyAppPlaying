const API_URL = 'https://rickandmortyapi.com/api/character';
const loadButton = document.getElementById('loadButton');
const statusEl = document.getElementById('status');
const charactersEl = document.getElementById('characters');

loadButton.addEventListener('click', () => {
  fetchCharacters();
});

async function fetchCharacters() {
  statusEl.textContent = 'Cargando personajes...';
  charactersEl.innerHTML = '';

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Error: ${response.status}`);
    }

    const data = await response.json();
    const characters = data.results || [];

    if (!characters.length) {
      statusEl.textContent = 'No se encontraron personajes.';
      return;
    }

    statusEl.textContent = `Mostrando ${characters.length} personajes.`;
    renderCharacters(characters);
  } catch (error) {
    statusEl.textContent = 'No se pudo cargar la API. Revisa la conexión.';
    console.error(error);
  }
}

function renderCharacters(characters) {
  charactersEl.innerHTML = characters
    .map((character) => `
      <article class="card">
        <img src="${character.image}" alt="${character.name}" />
        <div class="card-body">
          <h2>${character.name}</h2>
          <div class="meta">
            <span>${character.status}</span>
            <span>${character.species}</span>
          </div>
          <div class="character-info">
            <p><strong>Género:</strong> ${character.gender}</p>
            <p><strong>Ubicación:</strong> ${character.location.name}</p>
          </div>
        </div>
      </article>
    `)
    .join('');
}

import { useEffect, useState } from 'react';

const API_BASE = 'https://rickandmortyapi.com/api/character';

function App() {
  const [characters, setCharacters] = useState([]);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [status, setStatus] = useState('Presiona cargar o usa la paginación.');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCharacters(page);
  }, [page]);

  async function fetchCharacters(pageNumber) {
    setLoading(true);
    setError(null);
    setStatus('Cargando personajes...');

    try {
      const res = await fetch(`${API_BASE}?page=${pageNumber}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      setCharacters(data.results || []);
      setPageCount(data.info?.pages || 1);
      setStatus(`Página ${pageNumber} de ${data.info?.pages || 1}`);
    } catch (err) {
      setError('No se pudo cargar la API. Revisa la conexión.');
      setStatus('Error al cargar personajes.');
      setCharacters([]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function goPrevious() {
    setPage((current) => Math.max(current - 1, 1));
  }

  function goNext() {
    setPage((current) => Math.min(current + 1, pageCount));
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <h1>Rick and Morty React</h1>
          <p>Explora personajes con paginación usando la API oficial.</p>
        </div>
      </header>

      <main>
        <section className="toolbar">
          <div className="page-info">
            <button onClick={goPrevious} disabled={loading || page <= 1}>
              Anterior
            </button>
            <span>
              Página <strong>{page}</strong> de <strong>{pageCount}</strong>
            </span>
            <button onClick={goNext} disabled={loading || page >= pageCount}>
              Siguiente
            </button>
          </div>
          <div className="status">
            {loading ? 'Cargando...' : status}
          </div>
        </section>

        {error && <div className="error">{error}</div>}

        <section className="grid">
          {characters.map((character) => (
            <article key={character.id} className="card">
              <img src={character.image} alt={character.name} />
              <div className="card-body">
                <h2>{character.name}</h2>
                <div className="meta">
                  <span>{character.status}</span>
                  <span>{character.species}</span>
                </div>
                <div className="character-info">
                  <p>
                    <strong>Género:</strong> {character.gender}
                  </p>
                  <p>
                    <strong>Ubicación:</strong> {character.location.name}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}

export default App;

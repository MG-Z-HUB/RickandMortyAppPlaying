import { useEffect, useState } from 'react';

function getApiUrl(type) {
  return `https://rickandmortyapi.com/api/${type}`;
}

function App() {
  const [items, setItems] = useState([]);
  const [type, setType] = useState('character');
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [status, setStatus] = useState('Selecciona un tipo y usa la paginación.');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setPage(1); // Reset page when type changes
    fetchItems(type, 1);
  }, [type]);

  useEffect(() => {
    fetchItems(type, page);
  }, [page]);

  async function fetchItems(itemType, pageNumber) {
    setLoading(true);
    setError(null);
    setStatus(`Cargando ${itemType === 'character' ? 'personajes' : itemType === 'episode' ? 'episodios' : 'locaciones'}...`);

    try {
      const res = await fetch(`${getApiUrl(itemType)}?page=${pageNumber}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      setItems(data.results || []);
      setPageCount(data.info?.pages || 1);
      setStatus(`Página ${pageNumber} de ${data.info?.pages || 1}`);
    } catch (err) {
      setError('No se pudo cargar la API. Revisa la conexión.');
      setStatus('Error al cargar datos.');
      setItems([]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleTypeChange(newType) {
    setType(newType);
  }

  function goPrevious() {
    setPage((current) => Math.max(current - 1, 1));
  }

  function goNext() {
    setPage((current) => Math.min(current + 1, pageCount));
  }

  function renderItem(item) {
    if (type === 'character') {
      return (
        <article key={item.id} className="card">
          <img src={item.image} alt={item.name} />
          <div className="card-body">
            <h2>{item.name}</h2>
            <div className="meta">
              <span>{item.status}</span>
              <span>{item.species}</span>
            </div>
            <div className="character-info">
              <p><strong>Género:</strong> {item.gender}</p>
              <p><strong>Ubicación:</strong> {item.location.name}</p>
            </div>
          </div>
        </article>
      );
    } else if (type === 'episode') {
      return (
        <article key={item.id} className="card">
          <div className="card-body">
            <h2>{item.name}</h2>
            <div className="meta">
              <span>{item.episode}</span>
              <span>{item.air_date}</span>
            </div>
            <div className="character-info">
              <p><strong>Personajes:</strong> {item.characters.length}</p>
            </div>
          </div>
        </article>
      );
    } else if (type === 'location') {
      return (
        <article key={item.id} className="card">
          <div className="card-body">
            <h2>{item.name}</h2>
            <div className="meta">
              <span>{item.type}</span>
              <span>{item.dimension}</span>
            </div>
            <div className="character-info">
              <p><strong>Residentes:</strong> {item.residents.length}</p>
            </div>
          </div>
        </article>
      );
    }
    return null;
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <h1>Rick and Morty React</h1>
          <p>Explora {type === 'character' ? 'personajes' : type === 'episode' ? 'episodios' : 'locaciones'} con paginación usando la API oficial.</p>
        </div>
      </header>

      <main>
        <section className="toolbar">
          <div className="type-selector">
            <label htmlFor="type-select">Tipo:</label>
            <select id="type-select" value={type} onChange={(e) => handleTypeChange(e.target.value)}>
              <option value="character">Personajes</option>
              <option value="episode">Episodios</option>
              <option value="location">Locaciones</option>
            </select>
          </div>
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
          {items.map(renderItem)}
        </section>
      </main>
    </div>
  );
}

export default App;

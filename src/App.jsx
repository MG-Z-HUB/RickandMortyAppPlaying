import { useEffect, useRef, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import CharacterDetail from './CharacterDetail.jsx';

function getApiUrl(type) {
  return `https://rickandmortyapi.com/api/${type}`;
}

function getLocationImageSeed(locationName) {
  const name = locationName?.trim();
  if (!name) {
    return 'rick and morty location';
  }
  return `rick and morty ${name}`;
}

function getEpisodeImageSeed(episode) {
  if (!episode) return 'rick and morty cartoon';

  const episodeName = episode.name?.toLowerCase().replace(/[^a-z0-9\s]/g, '') || 'episode';
  return `rick and morty ${episodeName} cartoon`;
}

function getSearchPreviewUrl(query) {
  const encoded = encodeURIComponent(query);
  return `https://s.wordpress.com/mshots/v1/https://duckduckgo.com/?q=${encoded}&iax=images&ia=images&w=400`;
}

function getEpisodeSearchPreviewUrl(item) {
  return getSearchPreviewUrl(getEpisodeImageSeed(item));
}

function getLocationSearchPreviewUrl(item) {
  const query = getLocationImageSeed(item?.name).replace(/\s+/g, ',');
  const encoded = encodeURIComponent(query);
  return `https://source.unsplash.com/featured/400x240/?${encoded}`;
}

function normalizeEpisodeKey(name, code) {
  return `${name?.toLowerCase().replace(/[^a-z0-9]/g, '')}-${code?.toLowerCase?.() || ''}`;
}

function App() {
  const requestIdRef = useRef(0);
  const [items, setItems] = useState([]);
  const [type, setType] = useState('character');
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [status, setStatus] = useState('Selecciona un tipo y usa la paginación.');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [episodeImageMap, setEpisodeImageMap] = useState({});
  const [episodeImagesLoaded, setEpisodeImagesLoaded] = useState(false);

  async function loadEpisodeImages() {
    if (episodeImagesLoaded) return;

    try {
      const showResponse = await fetch('https://api.tvmaze.com/search/shows?q=rick%20and%20morty');
      const shows = await showResponse.json();
      if (!shows || shows.length === 0) {
        setEpisodeImagesLoaded(true);
        return;
      }

      const showId = shows[0].show?.id;
      if (!showId) {
        setEpisodeImagesLoaded(true);
        return;
      }

      const response = await fetch(`https://api.tvmaze.com/shows/${showId}/episodes`);
      const episodes = await response.json();
      const map = {};

      episodes.forEach(ep => {
        const keyName = normalizeEpisodeKey(ep.name, `S${String(ep.season).padStart(2, '0')}E${String(ep.number).padStart(2, '0')}`);
        map[keyName] = ep.image?.medium || ep.image?.original || null;
        const shortKey = normalizeEpisodeKey(ep.name, '');
        if (!map[shortKey]) {
          map[shortKey] = ep.image?.medium || ep.image?.original || null;
        }
      });

      setEpisodeImageMap(map);
    } catch (error) {
      console.error('Error loading episode images from TVMaze:', error);
    } finally {
      setEpisodeImagesLoaded(true);
    }
  }

  useEffect(() => {
    setPage(1); // Reset page when type changes
    setItems([]); // Clear items when type changes
    setPageCount(1);
    setError(null);
    setStatus('Selecciona un tipo y usa la paginación.');
    fetchItems(type, 1);
  }, [type]);

  useEffect(() => {
    if (page !== 1) {
      fetchItems(type, page);
    }
  }, [page]);

  useEffect(() => {
    if (type === 'episode' && !episodeImagesLoaded) {
      loadEpisodeImages();
    }
  }, [type, episodeImagesLoaded]);

  async function fetchItems(itemType, pageNumber) {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    setStatus(`Cargando ${itemType === 'character' ? 'personajes' : itemType === 'episode' ? 'episodios' : 'locaciones'}...`);

    try {
      let res;
      let data;
      let pages;

      if (itemType === 'episode' || itemType === 'location') {
        const query = `query {
          ${itemType}s(page: ${pageNumber}) {
            info {
              count
              pages
            }
            results {
              id
              name
              ${itemType === 'episode' ? 'air_date episode characters { id name image }' : 'type dimension residents { id name image }'}
            }
          }
        }`;

        res = await fetch('/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query }),
          mode: 'cors',
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        data = await res.json();
        if (requestId !== requestIdRef.current) {
          return;
        }

        if (data.errors) {
          throw new Error(data.errors[0]?.message || 'Error en GraphQL');
        }

        setItems(data.data[`${itemType}s`].results || []);
        pages = data.data[`${itemType}s`].info.pages || 1;
      } else {
        res = await fetch(`${getApiUrl(itemType)}?page=${pageNumber}`);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        data = await res.json();
        if (requestId !== requestIdRef.current) {
          return;
        }

        setItems(data.results || []);
        pages = data.info?.pages || 1;
      }

      if (requestId !== requestIdRef.current) {
        return;
      }

      console.log('API response:', data);
      setPageCount(pages);
      setStatus(`Página ${pageNumber} de ${pages}`);
    } catch (err) {
      if (requestId !== requestIdRef.current) {
        return;
      }
      setError('No se pudo cargar la API. Revisa la conexión.');
      setStatus('Error al cargar datos.');
      setItems([]);
      console.error(err);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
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
        <article key={item?.id ?? Math.random()} className="card">
          <Link to={`/character/${item?.id}`}>
            <img src={item?.image || 'https://via.placeholder.com/300x300?text=Sin+imagen'} alt={item?.name || 'Personaje'} title={item?.name || 'Personaje'} />
          </Link>
          <div className="card-body">
            <h2>{item?.name || 'Nombre no disponible'}</h2>
            <div className="meta">
              <span>{item?.status || '-'}</span>
              <span>{item?.species || '-'}</span>
            </div>
            <div className="character-info">
              <p><strong>Género:</strong> {item?.gender || '-'}</p>
              <p><strong>Ubicación:</strong> {item?.location?.name || 'Desconocida'}</p>
            </div>
          </div>
        </article>
      );
    } else if (type === 'episode') {
      return (
        <article key={item?.id ?? Math.random()} className="card">
          <a 
            href={`https://duckduckgo.com/?q=${encodeURIComponent(getEpisodeImageSeed(item))}&iax=images&ia=images`} 
            target="_blank" 
            rel="noopener noreferrer"
            title={`Buscar imágenes de "${item?.name || ''}" en Rick and Morty en DuckDuckGo`}
          >
            <img 
              src={episodeImageMap[normalizeEpisodeKey(item?.name, item?.episode)] || episodeImageMap[normalizeEpisodeKey(item?.name, '')] || getEpisodeSearchPreviewUrl(item)} 
              alt={`Imagen de ${item?.name || 'episodio'} - Rick and Morty`} 
              className="location-image"
              loading="lazy"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://placehold.co/400x200/2f92ea/ffffff.png?text=Rick+and+Morty+${encodeURIComponent(item?.name || 'Episode')}`;
              }}
            />
          </a>
          <div className="card-body">
            <h2>{item?.name || 'Nombre no disponible'}</h2>
            <div className="meta">
              <span>{item?.episode || '-'}</span>
              <span>{item?.air_date || '-'}</span>
            </div>
            <div className="episode-characters">
              {(item?.characters || []).map((character) => (
                <Link key={character?.id ?? character?.name} to={`/character/${character?.id}`}>
                  <img
                    src={character?.image || 'https://via.placeholder.com/64?text=?'}
                    alt={character?.name || 'Personaje'}
                    title={character?.name || 'Personaje'}
                  />
                </Link>
              ))}
            </div>
            <div className="character-info">
              <p><strong>Personajes:</strong> {item?.characters?.length || 0}</p>
              <p>
                <a 
                  href={`https://www.netflix.com/search?q=rick%20and%20morty%20${item?.episode || ''}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  Ver en Netflix
                </a>
              </p>
            </div>
          </div>
        </article>
      );
    } else if (type === 'location') {
      return (
        <article key={item?.id ?? Math.random()} className="card">
          <a 
            href={`https://duckduckgo.com/?q=${encodeURIComponent(getLocationImageSeed(item?.name))}&iax=images&ia=images`} 
            target="_blank" 
            rel="noopener noreferrer"
            title={`Buscar imágenes de "${item?.name || ''}" en Rick and Morty en DuckDuckGo`}
          >
            <img 
              src={getLocationSearchPreviewUrl(item)} 
              alt={`Imagen de ${item?.name || 'locación'} - Rick and Morty`} 
              className="location-image"
              loading="lazy"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://rickandmortyapi.com/api/character/avatar/1.jpeg';
              }}
            />
          </a>
          <div className="card-body">
            <h2>{item?.name || 'Nombre no disponible'}</h2>
            <div className="meta">
              <span>{item?.type || '-'}</span>
              <span>{item?.dimension || '-'}</span>
            </div>
            <div className="episode-characters">
              {(item?.residents || []).map((character) => (
                <Link key={character?.id ?? character?.name} to={`/character/${character?.id}`}>
                  <img
                    src={character?.image || 'https://via.placeholder.com/64?text=?'}
                    alt={character?.name || 'Residente'}
                    title={character?.name || 'Residente'}
                  />
                </Link>
              ))}
            </div>
            <div className="character-info">
              <p><strong>Residentes:</strong> {item?.residents?.length || 0}</p>
            </div>
          </div>
        </article>
      );
    }
    return null;
  }

  return (
    <Routes>
      <Route path="/" element={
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

            <section className="page-info bottom-pagination">
              <button onClick={goPrevious} disabled={loading || page <= 1}>
                Anterior
              </button>
              <span>
                Página <strong>{page}</strong> de <strong>{pageCount}</strong>
              </span>
              <button onClick={goNext} disabled={loading || page >= pageCount}>
                Siguiente
              </button>
            </section>
          </main>
        </div>
      } />
      <Route path="/character/:id" element={<CharacterDetail />} />
    </Routes>
  );
}

export default App;

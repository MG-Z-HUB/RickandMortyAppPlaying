import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

function CharacterDetail() {
  const { id } = useParams();
  const [character, setCharacter] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCharacter();
  }, [id]);

  async function fetchCharacter() {
    try {
      setLoading(true);
      const res = await fetch(`https://rickandmortyapi.com/api/character/${id}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      setCharacter(data);

      // Fetch episode details
      const episodePromises = data.episode.map(url => fetch(url).then(res => res.json()));
      const episodeData = await Promise.all(episodePromises);
      setEpisodes(episodeData);
    } catch (err) {
      setError('Error al cargar el personaje');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="app-shell">
        <main>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Cargando...</div>
        </main>
      </div>
    );
  }

  if (error || !character) {
    return (
      <div className="app-shell">
        <main>
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p>{error || 'Personaje no encontrado'}</p>
            <Link to="/">Volver al inicio</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <h1>{character.name}</h1>
          <Link to="/" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
            ← Volver al inicio
          </Link>
        </div>
      </header>

      <main>
        <section className="character-detail">
          <div className="character-main">
            <img src={character.image} alt={character.name} />
            <div className="character-info">
              <h2>{character.name}</h2>
              <div className="meta">
                <span>{character.status}</span>
                <span>{character.species}</span>
                <span>{character.gender}</span>
              </div>
              <div className="character-details">
                <p><strong>Origen:</strong> {character.origin.name}</p>
                <p><strong>Ubicación:</strong> {character.location.name}</p>
              </div>
            </div>
          </div>

          <div className="episodes-section">
            <h3>Episodios ({episodes.length})</h3>
            <div className="episodes-grid">
              {episodes.map(episode => (
                <article key={episode.id} className="episode-card">
                  <h4>{episode.name}</h4>
                  <div className="meta">
                    <span>{episode.episode}</span>
                    <span>{episode.air_date}</span>
                  </div>
                  <div className="episode-link">
                    <a 
                      href={`https://www.netflix.com/search?q=rick%20and%20morty%20${episode.episode}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      Ver en Netflix
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default CharacterDetail;
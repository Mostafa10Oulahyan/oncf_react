import React, { useState } from 'react';
import './index.css';

export default function App() {
  const [depart, setDepart] = useState('');
  const [arrivee, setArrivee] = useState('');
  const [voyages, setVoyages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!depart || !arrivee) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);
    
    try {
      // Configuration de l'appel API vers le backend Laravel
      const response = await fetch(`https://oncf-laravel.vercel.app/api/voyages?depart=${encodeURIComponent(depart)}&arrivee=${encodeURIComponent(arrivee)}`, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        // Fallback optionnel pour la demo si l'API n'est pas encore prête
        console.warn("L'API Laravel n'est pas joignable, affichage de données de démonstration.");
        setTimeout(() => {
          setVoyages([]);
          setLoading(false);
          setError("L'API n'est pas disponible. Voici des résultats de démonstration.");
        }, 1000);
        return;
      }

      const data = await response.json();
      // On s'adapte à une réponse paginée (data.data) ou un tableau direct
      setVoyages(data.data || data || []); 
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Erreur de connexion à l'API. Assurez-vous que le serveur Laravel tourne sur le port 8000.");
      setLoading(false);
    } 
  };

  const swapStations = () => {
    const temp = depart;
    setDepart(arrivee);
    setArrivee(temp);
  };

  return (
    <div className="app-container">
      <div className="glass-panel">
        <div className="brand">
          <h1>ONCF Voyages</h1>
          <p>Trouvez votre prochain voyage en un clic</p>
        </div>

        <form onSubmit={handleSearch} className="search-form">
          <div className="input-group">
            <label htmlFor="depart">Gare de départ</label>
            <input 
              id="depart"
              type="text" 
              placeholder="Ex: Casablanca" 
              value={depart}
              onChange={(e) => setDepart(e.target.value)}
              required
            />
          </div>
          
          <div className="swap-icon" onClick={swapStations} title="Inverser les gares">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m16 3-4 4 4 4"/><path d="M20 7H4"/><path d="m8 21 4-4-4-4"/><path d="M4 17h16"/></svg>
          </div>

          <div className="input-group">
            <label htmlFor="arrivee">Gare d'arrivée</label>
            <input 
              id="arrivee"
              type="text" 
              placeholder="Ex: Tanger" 
              value={arrivee}
              onChange={(e) => setArrivee(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="search-btn" disabled={loading}>
            {loading ? <span className="loader"></span> : 'Rechercher'}
          </button>
        </form>
      </div>

      {hasSearched && (
        <div className="results-container">
          {loading ? (
            <div className="loading-state">
              <div className="loader large"></div>
              <p>Recherche des meilleurs trajets...</p>
            </div>
          ) : (
            <>
              {error && <div className="error-message">✕ {error}</div>}
              
              {voyages.length === 0 && !error ? (
                <div className="empty-state">
                  <h3>Aucun voyage trouvé</h3>
                  <p>Essayez d'autres gares pour trouver un voyage disponible.</p>
                </div>
              ) : (
                <div className="voyages-list">
                  {voyages.map((v, idx) => (
                    <div key={idx} className="voyage-card" style={{animationDelay: `${idx * 0.1}s`}}>
                      <div className="voyage-time">
                        <span className="time">{v.heure_depart || '00:00'}</span>
                        <span className="station">{v.gare_depart || depart}</span>
                      </div>
                      
                      <div className="voyage-route">
                        <div className="line"></div>
                        <div className="duration">{v.duree || 'Direct'}</div>
                      </div>
                      
                      <div className="voyage-time">
                        <span className="time">{v.heure_arrivee || '00:00'}</span>
                        <span className="station">{v.gare_arrivee || arrivee}</span>
                      </div>
                      
                      <div className="voyage-info">
                        <div className="price">{v.prix ? `${v.prix} MAD` : 'Prix N/A'}</div>
                        <button className="book-btn">Réserver</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

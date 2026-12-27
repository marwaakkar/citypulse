import { Link } from 'react-router-dom';
import { MapContainer, TileLayer } from 'react-leaflet';
import HowItWorks from '../components/HowItWorks';
import Problems from '../components/Problems';

export default function PublicHome() {
  return (
    <div className="app">
      <header className="header">
        <Link to="/" className="brand">
          <img src="/logo.svg" alt="Logo CityPulse" width="40" height="40" />
          <span><strong>CityPulse</strong><small>Votre ville, votre voix</small></span>
        </Link>
        <Link to="/connexion" className="btn">Se connecter</Link>
      </header>

      <section className="hero">
        <div>
          <h1>Un problème dans votre ville ? <em>Signalez-le.</em></h1>
          <p>Routes endommagées, déchets, éclairage en panne ou fuites d'eau : alertez l'administration en quelques clics.</p>
          <Link to="/signaler" className="btn hero-btn">⊕ Signaler un problème</Link>
        </div>
        <div className="card hero-map">
          <MapContainer center={[34.6814, -1.9086]} zoom={13} scrollWheelZoom={false} className="map">
            <TileLayer attribution="&copy; OpenStreetMap" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
          </MapContainer>
        </div>
      </section>

      <HowItWorks />
      <Problems />
    </div>
  );
}
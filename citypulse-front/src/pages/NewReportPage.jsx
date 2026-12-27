import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import api, { errorMessage } from '../api';
import PhotoInput from '../components/PhotoInput';
import CategorySelect from '../components/CategorySelect';

const icon = L.divIcon({
  className: '',
  iconSize: [0, 0],
  html: '<span class="pin" style="background:#903f00">📍 Ici</span>',
});

function Picker({ position, onPick }) {
  const map = useMap();
  useMapEvents({ click: (e) => onPick([e.latlng.lat, e.latlng.lng]) });

  useEffect(() => {
    if (position) map.panTo(position);
  }, [map, position]);

  return position ? <Marker position={position} icon={icon} /> : null;
}

export default function NewReportPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [position, setPosition] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/categories')
      .then((res) => setCategories(res.data))
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const locate = () => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setPosition([coords.latitude, coords.longitude]),
      () => setError('Position indisponible. Cliquez sur la carte.')
    );
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!position) {
      setError('Choisissez un emplacement sur la carte.');
      return;
    }

    const data = new FormData(event.target);
if (!data.get('photo')?.size) {
  setError('La photo est obligatoire.');
  return;
}    data.set('latitude', position[0].toFixed(7));
    data.set('longitude', position[1].toFixed(7));

    setBusy(true);
    try {
      await api.post('/reports', data);
      navigate('/mes-signalements');
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <main className="new-report">
      <form className="card report-form" onSubmit={submit}>
        <h2>Signaler un problème</h2>
        <label>Titre<input name="titre" maxLength={150} required /></label>
        <CategorySelect categories={categories} />
        <label>Description<textarea name="description" rows={4} required /></label>
        <label>Adresse (facultatif)<input name="adresse" maxLength={255} /></label>
        <PhotoInput />
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Envoi…' : 'Envoyer le signalement'}</button>
      </form>

      <div className="card map-card">
        <div className="row between">
          <strong>Cliquez sur la carte pour placer le problème</strong>
          <button type="button" className="btn" onClick={locate}>Ma position</button>
        </div>
        <MapContainer center={[34.6814, -1.9086]} zoom={13} className="map">
          <TileLayer attribution="&copy; OpenStreetMap" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Picker position={position} onPick={setPosition} />
        </MapContainer>
      </div>
    </main>
  );
}
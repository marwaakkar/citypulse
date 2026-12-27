import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { STATUS } from '../utils';

const pin = (report, selected) =>
  L.divIcon({
    className: '',
    iconSize: [0, 0],
html: `<span class="pin ${selected ? 'active' : ''}" style="background:${STATUS[report.status].color}">📍</span>`,  });

// Déplace la carte vers le lieu recherché
function FlyTo({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds) map.flyToBounds(bounds, { maxZoom: 16 });
  }, [map, bounds]);
  return null;
}

export default function ReportMap({ reports, selectedId, onSelect, bounds }) {
  return (
    <div className="card map-card">
      <MapContainer center={[34.6814, -1.9086]} zoom={13} className="map">
        <TileLayer attribution="&copy; OpenStreetMap" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FlyTo bounds={bounds} />
        {reports.map((r) => (
          <Marker
            key={r.id}
            position={[r.latitude, r.longitude]}
            icon={pin(r, r.id === selectedId)}
            eventHandlers={{ click: () => onSelect(r.id) }}
          />
        ))}
      </MapContainer>
    </div>
  );
}
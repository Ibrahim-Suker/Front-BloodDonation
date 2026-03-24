import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ── Fix Leaflet default icon ──────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// ── Custom red marker ─────────────────────────────
const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize:    [25, 41],
  iconAnchor:  [12, 41],
  popupAnchor: [1, -34],
  shadowSize:  [41, 41],
});

// ── Fly to selected campaign ──────────────────────
function FlyTo({ campaigns, selected }) {
  const map = useMap();
  useEffect(() => {
    if (!selected) return;
    const c = campaigns.find(x => x.id === selected);
    if (c?.latitude && c?.longitude) {
      map.flyTo([c.latitude, c.longitude], 14, { duration: 1 });
    }
  }, [selected]);
  return null;
}

// ── Main Component ────────────────────────────────
export default function CampaignMap({ campaigns, selected, onSelect }) {
  const validCampaigns = campaigns.filter(c => c.latitude && c.longitude);

  // Default center — Cairo
  const center = validCampaigns.length > 0
    ? [validCampaigns[0].latitude, validCampaigns[0].longitude]
    : [30.0444, 31.2357];

  if (validCampaigns.length === 0) return null;

  return (
    <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--bor2)', marginBottom: '1.5rem', height: 320 }}>
      <MapContainer
        center={center}
        zoom={10}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FlyTo campaigns={validCampaigns} selected={selected} />

        {validCampaigns.map(c => (
          <Marker
            key={c.id}
            position={[c.latitude, c.longitude]}
            icon={redIcon}
            eventHandlers={{ click: () => onSelect(c.id) }}
          >
            <Popup>
              <div style={{ minWidth: 180, fontFamily: 'Cairo, sans-serif', direction: 'rtl' }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{c.title}</div>
                <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>📍 {c.location}</div>
                <div style={{ fontSize: 11, color: '#888' }}>
                  📅 {new Date(c.startDate).toLocaleDateString('ar-EG')}
                  &nbsp;→&nbsp;
                  {new Date(c.endDate).toLocaleDateString('ar-EG')}
                </div>
                {c.description && (
                  <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>
                    {c.description.substring(0, 80)}...
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
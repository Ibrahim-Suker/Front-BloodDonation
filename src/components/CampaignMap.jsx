// src/components/CampaignMap.jsx
// npm install react-leaflet leaflet
import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ── Fix Leaflet default icon (Vite issue) ─────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// ── Custom icons ──────────────────────────────────────────────
const defaultIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:32px; height:32px; border-radius:50%;
    background:linear-gradient(135deg,#C8102E,#8B000F);
    border:2px solid rgba(255,255,255,.8);
    display:flex; align-items:center; justify-content:center;
    font-size:14px; box-shadow:0 2px 8px rgba(200,16,46,.5);
  ">📍</div>`,
  iconSize:   [32, 32],
  iconAnchor: [16, 32],
  popupAnchor:[0, -34],
});

const activeIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:40px; height:40px; border-radius:50%;
    background:linear-gradient(135deg,#E8203A,#C8102E);
    border:3px solid #fff;
    display:flex; align-items:center; justify-content:center;
    font-size:16px; box-shadow:0 4px 16px rgba(200,16,46,.7);
    animation: mapPulse 1.5s ease-in-out infinite;
  ">📍</div>`,
  iconSize:   [40, 40],
  iconAnchor: [20, 40],
  popupAnchor:[0, -42],
});

// ── Auto-fly لما يتغير الـ selected ──────────────────────────
function MapController({ campaigns, selected }) {
  const map = useMap();

  useEffect(() => {
    if (!selected) return;
    const camp = campaigns.find(c => c.id === selected);
    if (!camp?.latitude || !camp?.longitude) return;
    map.flyTo([Number(camp.latitude), Number(camp.longitude)], 14, {
      animate: true, duration: 0.8,
    });
  }, [selected, campaigns, map]);

  return null;
}

// ── Main Component ────────────────────────────────────────────
export default function CampaignMap({ campaigns = [], selected, onSelect }) {

  // فلتر: الحملات اللي عندها إحداثيات صحيحة
  const valid = campaigns.filter(
    c => c.latitude && c.longitude &&
         !isNaN(Number(c.latitude)) && !isNaN(Number(c.longitude))
  );

  // وسط الخريطة: أول حملة أو القاهرة افتراضياً
  const center = valid.length > 0
    ? [Number(valid[0].latitude), Number(valid[0].longitude)]
    : [30.0444, 31.2357]; // القاهرة

  // لو مفيش حملات بإحداثيات → لا تعرض الخريطة
  if (valid.length === 0) return null;

  return (
    <>
      <div className="camp-map-wrap">
        <MapContainer
          center={center}
          zoom={10}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={false}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapController campaigns={valid} selected={selected} />

          {valid.map(c => (
            <Marker
              key={c.id}
              position={[Number(c.latitude), Number(c.longitude)]}
              icon={selected === c.id ? activeIcon : defaultIcon}
              eventHandlers={{
                click: () => onSelect?.(c.id),
              }}
            >
              <Popup className="camp-popup">
                <div style={{ direction:'rtl', fontFamily:'Cairo,sans-serif', minWidth:180 }}>

                  {/* صورة الحملة */}
                  {c.imageUrl && (
                    <img
                      src={c.imageUrl}
                      alt={c.title}
                      style={{ width:'100%', height:80, objectFit:'cover', borderRadius:6, marginBottom:'.5rem' }}
                    />
                  )}

                  {/* العنوان */}
                  <div style={{ fontWeight:800, fontSize:'.88rem', marginBottom:'.25rem', color:'#111' }}>
                    {c.title}
                  </div>

                  {/* الموقع */}
                  <div style={{ fontSize:'.74rem', color:'#666', marginBottom:'.4rem' }}>
                    📍 {c.location}
                  </div>

                  {/* التواريخ */}
                  <div style={{ display:'flex', gap:'.6rem', fontSize:'.72rem', color:'#555', flexWrap:'wrap' }}>
                    <span>📅 {new Date(c.startDate).toLocaleDateString('ar-EG', { day:'numeric', month:'long' })}</span>
                    <span>🏁 {new Date(c.endDate).toLocaleDateString('ar-EG', { day:'numeric', month:'long' })}</span>
                  </div>

                  {/* الوصف */}
                  {c.description && (
                    <p style={{ fontSize:'.72rem', color:'#666', marginTop:'.4rem', lineHeight:1.5 }}>
                      {c.description.length > 80
                        ? c.description.slice(0, 80) + '...'
                        : c.description
                      }
                    </p>
                  )}

                </div>
              </Popup>
            </Marker>
          ))}

        </MapContainer>
      </div>

      <style>{`
        /* ── Map container ── */
        .camp-map-wrap {
          width: 100%;
          height: 340px;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.07);
          margin-bottom: 1.5rem;
          box-shadow: 0 4px 24px rgba(0,0,0,.3);
        }

        /* ── Leaflet popup custom style ── */
        .camp-popup .leaflet-popup-content-wrapper {
          border-radius: 10px;
          padding: 0;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,.2);
        }
        .camp-popup .leaflet-popup-content {
          margin: .75rem;
        }
        .camp-popup .leaflet-popup-tip {
          background: #fff;
        }

        /* ── Pulse animation للـ selected marker ── */
        @keyframes mapPulse {
          0%,100% { box-shadow: 0 4px 16px rgba(200,16,46,.7); transform: scale(1); }
          50%      { box-shadow: 0 4px 24px rgba(200,16,46,.9); transform: scale(1.08); }
        }

        /* ── Responsive ── */
        @media (max-width: 600px) {
          .camp-map-wrap { height: 240px; border-radius: 10px; }
        }
      `}</style>
    </>
  );
}
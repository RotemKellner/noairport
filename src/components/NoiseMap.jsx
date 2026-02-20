import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, Popup, Tooltip, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { NOISE_ZONES, generateEllipsePolygon, MAP_CENTER, DEFAULT_ZOOM, VILLAGES } from '../data/mapData';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function createVillageIcon(zone) {
  const colors = {
    75: '#dc2626',
    70: '#ea580c',
    65: '#d97706',
    60: '#ca8a04',
    55: '#a3a30a',
  };
  const color = zone ? colors[zone] || '#6b7280' : '#6b7280';

  return L.divIcon({
    className: '',
    html: `<div style="
      width: 12px; height: 12px;
      background: ${color};
      border: 2px solid white;
      border-radius: 50%;
      box-shadow: 0 1px 4px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
}

function createSelectedIcon() {
  return L.divIcon({
    className: '',
    html: `
      <div style="position: relative; width: 40px; height: 40px;">
        <div style="
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 40px; height: 40px;
          background: rgba(220, 38, 38, 0.2);
          border-radius: 50%;
          animation: pulse-ring 1.5s ease-out infinite;
        "></div>
        <div style="
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 18px; height: 18px;
          background: #dc2626;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.5);
        "></div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
}

function FlyToLocation({ location }) {
  const map = useMap();
  const prevLocation = useRef(null);

  useEffect(() => {
    if (location && (
      !prevLocation.current ||
      prevLocation.current.lat !== location.lat ||
      prevLocation.current.lng !== location.lng
    )) {
      map.flyTo([location.lat, location.lng], 13, { duration: 1.5 });
      prevLocation.current = location;
    }
  }, [location, map]);

  return null;
}

export default function NoiseMap({ selectedVillage, onVillageClick }) {
  const zonePolygons = [...NOISE_ZONES].reverse();

  return (
    <MapContainer
      center={[MAP_CENTER.lat, MAP_CENTER.lng]}
      zoom={DEFAULT_ZOOM}
      style={{ height: '100%', width: '100%' }}
      zoomControl={false}
      attributionControl={true}
    >
      <ZoomControl position="bottomleft" />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {zonePolygons.map((zone) => (
        <Polygon
          key={zone.level}
          positions={generateEllipsePolygon(zone.semiMajorKm, zone.semiMinorKm)}
          pathOptions={{
            color: zone.color,
            fillColor: zone.fillColor,
            fillOpacity: 0.25,
            weight: 2,
            dashArray: zone.level === 75 ? '5, 5' : undefined,
          }}
        >
          <Tooltip
            permanent={false}
            direction="center"
            className="noise-zone-tooltip"
          >
            {zone.label} — תחום רעש
          </Tooltip>
        </Polygon>
      ))}

      {VILLAGES.map((village) => (
        <Marker
          key={village.name}
          position={[village.lat, village.lng]}
          icon={createVillageIcon(village.zone)}
          eventHandlers={{
            click: () => onVillageClick(village),
          }}
        >
          <Tooltip direction="top" offset={[0, -8]} className="noise-zone-tooltip">
            <span style={{ fontSize: '13px' }}>{village.name}</span>
            {village.zone && (
              <span style={{ fontSize: '11px', opacity: 0.8, display: 'block' }}>
                {village.zone} Ldn
              </span>
            )}
          </Tooltip>
        </Marker>
      ))}

      {selectedVillage && (
        <Marker
          position={[selectedVillage.lat, selectedVillage.lng]}
          icon={createSelectedIcon()}
          zIndexOffset={1000}
        >
          <Popup>
            <div style={{ textAlign: 'center', minWidth: '120px' }}>
              <strong style={{ fontSize: '15px' }}>{selectedVillage.name}</strong>
              <br />
              <span style={{ fontSize: '12px', color: '#666' }}>{selectedVillage.type}</span>
              {selectedVillage.zone && (
                <>
                  <br />
                  <span style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: selectedVillage.zone >= 70 ? '#dc2626' : selectedVillage.zone >= 65 ? '#ea580c' : '#ca8a04',
                  }}>
                    תחום רעש: {selectedVillage.zone} Ldn
                  </span>
                </>
              )}
            </div>
          </Popup>
        </Marker>
      )}

      <FlyToLocation location={selectedVillage} />
    </MapContainer>
  );
}

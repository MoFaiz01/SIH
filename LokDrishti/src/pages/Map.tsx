import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import './Map.css';
import { fetchHeatmap, type HeatmapPoint } from '../api/analytics';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.heat';

// Fix default icon paths for Leaflet in bundlers
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const MapPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [points, setPoints] = useState<HeatmapPoint[]>([]);
  const [days, setDays] = useState(30);
  const [category, setCategory] = useState('');
  const [mode, setMode] = useState<'markers' | 'heat'>('heat');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchHeatmap(days);
        setPoints(data);
      } catch (e: any) {
        setError(e?.response?.data?.detail || 'Failed to load heatmap');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [days]);

  const filtered = useMemo(() => {
    if (!category) return points;
    return points.filter((p) => p.category?.toLowerCase().includes(category.toLowerCase()));
  }, [points, category]);

  const center: [number, number] = filtered.length > 0 ? [filtered[0].lat, filtered[0].lng] : [20.5937, 78.9629]; // India approx

  const HeatLayer: React.FC<{ points: HeatmapPoint[] }> = ({ points }) => {
    const map = useMap();
    useEffect(() => {
      const latlngs = points.map((p) => [p.lat, p.lng, 0.5] as [number, number, number]);
      const layer = (L as any).heatLayer(latlngs, { radius: 20, blur: 15, maxZoom: 10 });
      layer.addTo(map);
      return () => {
        map.removeLayer(layer);
      };
    }, [map, points]);
    return null;
  };

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Map</h1>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </div>
        )}

        <div className="rounded-2xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-200/60 dark:ring-gray-800/80">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold">Geographic View</h2>
            <div className="flex gap-2">
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="h-9 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {[7, 30, 90].map((d) => (
                  <option key={d} value={d}>{d} days</option>
                ))}
              </select>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Filter category..."
                className="h-9 w-44 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as any)}
                className="h-9 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="heat">Heatmap</option>
                <option value="markers">Markers</option>
              </select>
            </div>
          </div>
          <div className="h-[60vh] w-full rounded-b-2xl overflow-hidden">
            <MapContainer center={center} zoom={5} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {mode === 'heat' ? (
                <HeatLayer points={filtered} />
              ) : (
                filtered.map((p, idx) => (
                  <Marker key={idx} position={[p.lat, p.lng]}>
                    <Popup>
                      <div className="text-sm">
                        <div className="font-medium">{p.category}</div>
                        <div className="capitalize">{p.status}</div>
                        <div className="text-xs text-gray-500">{new Date(p.date).toLocaleString()}</div>
                      </div>
                    </Popup>
                  </Marker>
                ))
              )}
            </MapContainer>
          </div>
          {loading && (
            <div className="p-3 text-sm text-gray-500">Loading map data...</div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default MapPage;

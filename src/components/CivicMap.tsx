import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CivicIssue } from '../types';
import { clusterIssues } from '../utils/clustering';

interface CivicMapProps {
  issues: CivicIssue[];
  selectedIssueId: string | null;
  onSelectIssue: (id: string) => void;
  onMapClick?: (lat: number, lng: number) => void;
  newIssueLocation?: { lat: number; lng: number } | null;
}

const getIssueEmoji = (type: string) => {
  switch (type) {
    case 'Pothole': return '🕳️';
    case 'Broken Streetlight': return '💡';
    case 'Water Leakage': return '💧';
    case 'Graffiti': return '🎨';
    case 'Trash/Illegal Dumping': return '🗑️';
    case 'Damaged Sidewalk': return '🚧';
    default: return '⚠️';
  }
};

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'High': return '#ef4444'; // Red
    case 'Medium': return '#f59e0b'; // Amber
    case 'Low': return '#3b82f6'; // Blue
    default: return '#64748b'; // Slate
  }
};

export default function CivicMap({
  issues,
  selectedIssueId,
  onSelectIssue,
  onMapClick,
  newIssueLocation,
}: CivicMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const newMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) return;

    // Reset Leaflet ID flag on DOM element to bypass StrictMode double-init issues
    if (containerRef.current && (containerRef.current as any)._leaflet_id) {
      delete (containerRef.current as any)._leaflet_id;
    }

    // Centered in Hyderabad, India
    const map = L.map(containerRef.current, {
      zoomControl: false,
    }).setView([17.3850, 78.4867], 13);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 20,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Click handler for pinning a new issue
    if (onMapClick) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onMapClick(e.latlng.lat, e.latlng.lng);
      });
    }

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [onMapClick]);

  // Sync Issues / Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing markers from map
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      (marker as L.Marker).remove();
    });
    markersRef.current = {};

    const clusters = clusterIssues(issues);

    // Render grouped clusters on the map
    clusters.forEach((cluster) => {
      const isResolved = cluster.mainIssue.status === 'Resolved';
      const markerColor = isResolved ? '#10b981' : getSeverityColor(cluster.mainIssue.severity);
      const isSelected = selectedIssueId ? cluster.issues.some((img) => img.id === selectedIssueId) : false;

      const hasMultiple = cluster.issues.length > 1;

      const icon = L.divIcon({
        html: `
          <div class="custom-marker-icon transition-all duration-300 relative ${
            isSelected ? 'scale-125 ring-4 ring-indigo-400' : 'hover:scale-110'
          }" 
               style="background-color: ${markerColor}; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.25); font-size: 19px; cursor: pointer;">
            ${getIssueEmoji(cluster.issueType)}
            ${
              hasMultiple
                ? `
              <div class="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white text-[9px] font-extrabold h-[18px] w-[18px] rounded-full flex items-center justify-center border border-white shadow-md animate-pulse">
                ${cluster.issues.length}
              </div>
            `
                : ''
            }
          </div>
        `,
        className: '',
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });

      const marker = L.marker([cluster.latitude, cluster.longitude], { icon })
        .addTo(map)
        .on('click', () => {
          onSelectIssue(cluster.mainIssue.id);
        });

      // Simple informative tooltip
      marker.bindTooltip(`
        <div class="font-sans py-0.5 px-1">
          <p class="font-semibold text-slate-800 text-sm leading-tight">${cluster.mainIssue.title}</p>
          ${
            hasMultiple
              ? `<p class="text-[11px] text-indigo-600 font-bold mt-1">👥 ${cluster.issues.length} citizens reported this issue</p>`
              : ''
          }
          <div class="flex items-center gap-1.5 mt-1 text-xs">
            <span class="inline-block px-1.5 py-0.2 rounded font-semibold text-white" style="background-color: ${markerColor}">
              ${isResolved ? 'Resolved' : cluster.mainIssue.severity}
            </span>
            <span class="text-slate-500">${cluster.issueType}</span>
          </div>
        </div>
      `, {
        direction: 'top',
        offset: [0, -12],
        opacity: 0.95,
      });

      // Index the marker under the cluster's ID (which is the mainIssue.id)
      markersRef.current[cluster.id] = marker;
    });
  }, [issues, selectedIssueId, onSelectIssue]);

  // Handle zooming the map to an selected issue
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedIssueId) return;

    const selectedIssue = issues.find((i) => i.id === selectedIssueId);
    if (selectedIssue) {
      map.flyTo([selectedIssue.latitude, selectedIssue.longitude], 15, {
        animate: true,
        duration: 1.5,
      });

      // Automatically open tooltip after zooming complete
      const timer = setTimeout(() => {
        // Ensure the map instance is still mounted and active
        if (mapRef.current !== map) return;

        // Find which cluster contains this selected issue
        const clusters = clusterIssues(issues);
        const matchedCluster = clusters.find((c) => c.issues.some((img) => img.id === selectedIssueId));
        const markerKey = matchedCluster ? matchedCluster.id : selectedIssueId;

        const marker = markersRef.current[markerKey];
        // Ensure the marker is valid and currently on the map
        if (marker && map.hasLayer(marker)) {
          try {
            marker.openTooltip();
          } catch (e) {
            console.warn("Leaflet tooltip could not be opened safely:", e);
          }
        }
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [selectedIssueId, issues]);

  // Sync draft pin location
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (newIssueLocation) {
      if (newMarkerRef.current) {
        newMarkerRef.current.setLatLng([newIssueLocation.lat, newIssueLocation.lng]);
      } else {
        const icon = L.divIcon({
          html: `
            <div class="relative flex items-center justify-center animate-bounce" style="width: 44px; height: 44px;">
              <div class="absolute inset-0 bg-indigo-500 opacity-20 rounded-full animate-ping"></div>
              <div style="background-color: #6366f1; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 15px rgba(99,102,241,0.5); font-size: 16px;">
                📍
              </div>
            </div>
          `,
          className: '',
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        });

        const marker = L.marker([newIssueLocation.lat, newIssueLocation.lng], { icon })
          .addTo(map);

        marker.bindTooltip('<p class="font-semibold text-indigo-700 font-sans text-xs">Pinned Location</p>', {
          permanent: true,
          direction: 'top',
          offset: [0, -10],
          opacity: 0.9,
        });

        newMarkerRef.current = marker;
      }

      // Fly to pin
      map.setView([newIssueLocation.lat, newIssueLocation.lng], 15);
    } else {
      if (newMarkerRef.current) {
        newMarkerRef.current.remove();
        newMarkerRef.current = null;
      }
    }
  }, [newIssueLocation]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-inner border border-slate-200">
      <div id="civic-map" ref={containerRef} className="w-full h-full z-10" />
      
      {/* Visual Instruction floating overlay */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none max-w-xs">
        <div className="bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-100 shadow-lg text-xs font-sans text-slate-600">
          <p className="font-semibold text-slate-800 text-xs mb-0.5">💡 Interactive City Map</p>
          <p>Click anywhere on the map to pin a new complaints coordinates instantly!</p>
        </div>
      </div>
    </div>
  );
}

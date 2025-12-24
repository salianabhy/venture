
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Investor } from '../types';
import { STAGE_COLORS } from '../constants';

interface MapProps {
  investors: Investor[];
  onSelectInvestor: (investor: Investor) => void;
  selectedInvestor: Investor | null;
  userLocation: [number, number] | null;
}

const Map: React.FC<MapProps> = ({ investors, onSelectInvestor, selectedInvestor, userLocation }) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersCacheRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    mapRef.current = L.map(containerRef.current, {
      center: [20, 0], // Global initial view
      zoom: 3,
      zoomControl: false,
      attributionControl: true,
      preferCanvas: true // Use Canvas for performance where possible
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 20,
    }).addTo(mapRef.current);

    layerGroupRef.current = L.layerGroup().addTo(mapRef.current);

    if (window.innerWidth > 768) {
      L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current);
    }

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Handle User Location
  useEffect(() => {
    if (!mapRef.current || !userLocation) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(userLocation);
    } else {
      const userIcon = L.divIcon({
        className: 'user-marker',
        html: `<div class="user-location-dot"></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      userMarkerRef.current = L.marker(userLocation, { icon: userIcon, zIndexOffset: 2000 }).addTo(mapRef.current);
    }
  }, [userLocation]);

  // High Performance Marker Diffing
  useEffect(() => {
    if (!mapRef.current || !layerGroupRef.current) return;

    const currentInvestorsMap = new Map(investors.map(inv => [inv.id, inv]));
    const cache = markersCacheRef.current;
    const layerGroup = layerGroupRef.current;

    // 1. Remove markers no longer in the list
    cache.forEach((marker, id) => {
      if (!currentInvestorsMap.has(id)) {
        layerGroup.removeLayer(marker);
        cache.delete(id);
      }
    });

    // 2. Add or update markers
    investors.forEach(investor => {
      if (cache.has(investor.id)) {
        // Update position if it changed (rare in this app)
        const marker = cache.get(investor.id)!;
        const currentPos = marker.getLatLng();
        if (currentPos.lat !== investor.location[0] || currentPos.lng !== investor.location[1]) {
          marker.setLatLng(investor.location);
        }
      } else {
        // Create new marker
        const stageColor = STAGE_COLORS[investor.stage] || '#e5e7eb';
        const icon = L.divIcon({
          className: 'custom-marker',
          html: `
            <div class="marker-pin" style="border: 2px solid ${stageColor}44;">
              <div style="width: 100%; height: 100%; border-radius: 10px; background: white; border: 1.5px solid ${stageColor}aa; display: flex; align-items: center; justify-content: center; padding: 2px;">
                 <img src="${investor.logo}" alt="${investor.name}" style="width: 100%; height: 100%; object-fit: contain;" />
              </div>
            </div>
          `,
          iconSize: [54, 54],
          iconAnchor: [27, 27]
        });

        const marker = L.marker(investor.location, { icon, riseOnHover: true })
          .on('click', (e) => {
            L.DomEvent.stopPropagation(e);
            onSelectInvestor(investor);
          });

        layerGroup.addLayer(marker);
        cache.set(investor.id, marker);
      }
    });

    // Smart Auto-Fit Logic
    if (investors.length > 0 && !selectedInvestor) {
      // Only fit bounds if we have markers and aren't focused on one
      const bounds = L.latLngBounds(investors.map(inv => inv.location));
      if (bounds.isValid()) {
        mapRef.current.fitBounds(bounds.pad(0.3), { animate: true, duration: 1.2 });
      }
    }
  }, [investors, onSelectInvestor]);

  // Smooth Navigation to Selected
  useEffect(() => {
    if (selectedInvestor && mapRef.current) {
      const isMobile = window.innerWidth < 768;
      const offset = isMobile ? 0.006 : 0; 
      const targetLocation: [number, number] = [selectedInvestor.location[0] - offset, selectedInvestor.location[1]];
      
      mapRef.current.flyTo(targetLocation, 15, { 
        duration: 1.5,
        easeLinearity: 0.1
      });
    }
  }, [selectedInvestor]);

  return <div ref={containerRef} className="w-full h-full z-0" />;
};

export default Map;

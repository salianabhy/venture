
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Investor } from '../types';
import { STAGE_COLORS } from '../constants';

interface InvestorMapProps {
  investors: Investor[];
  onSelectInvestor: (investor: Investor) => void;
  selectedInvestor: Investor | null;
  userLocation: [number, number] | null;
}

const InvestorMap: React.FC<InvestorMapProps> = ({ investors, onSelectInvestor, selectedInvestor, userLocation }) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersCacheRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const isFirstDiscovery = useRef(true);

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    mapRef.current = L.map(containerRef.current, {
      center: [20, 0], // Start global
      zoom: 3,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
      zoomSnap: 0.1,
      fadeAnimation: true
    });

    // Colorful, detailed but clean tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
      subdomains: 'abcd',
      updateWhenIdle: true,
      keepBuffer: 8
    }).addTo(mapRef.current);

    layerGroupRef.current = L.layerGroup().addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Handle User Location & Initial Zoom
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
      userMarkerRef.current = L.marker(userLocation, { zIndexOffset: 2000, icon: userIcon }).addTo(mapRef.current);
    }

    // On initial discovery, find nearby investors and fit the view
    if (isFirstDiscovery.current) {
      const nearbyMarkers = investors.filter(inv => {
        // Simple distance check to ensure we only fit local ones
        const dist = Math.sqrt(Math.pow(inv.location[0] - userLocation[0], 2) + Math.pow(inv.location[1] - userLocation[1], 2));
        return dist < 1.0; // roughly within 100km
      });

      if (nearbyMarkers.length > 0) {
        const bounds = L.latLngBounds([userLocation, ...nearbyMarkers.map(m => m.location)]);
        mapRef.current.fitBounds(bounds.pad(0.3), { animate: true, duration: 2.5 });
      } else {
        mapRef.current.setView(userLocation, 14, { animate: true, duration: 2.5 });
      }
      isFirstDiscovery.current = false;
    }
  }, [userLocation, investors]);

  // High Performance Marker Diffing & Rendering
  useEffect(() => {
    if (!mapRef.current || !layerGroupRef.current) return;

    const currentIds = new Set(investors.map(inv => inv.id));
    const cache = markersCacheRef.current;
    const layerGroup = layerGroupRef.current;

    // Remove old markers
    cache.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        layerGroup.removeLayer(marker);
        cache.delete(id);
      }
    });

    // Add or Update markers
    investors.forEach(investor => {
      const isSelected = selectedInvestor?.id === investor.id;
      
      if (!cache.has(investor.id)) {
        const stageColor = STAGE_COLORS[investor.stage] || '#e5e7eb';
        const icon = L.divIcon({
          className: 'custom-marker',
          html: `
            <div class="marker-pin animate-in zoom-in duration-500 ${isSelected ? 'is-active' : ''}" style="border: 2.5px solid ${stageColor}cc;">
              <img src="${investor.logo}" alt="${investor.name}" />
            </div>
          `,
          iconSize: [52, 52],
          iconAnchor: [26, 26]
        });

        const marker = L.marker(investor.location, { icon, riseOnHover: true })
          .on('click', (e) => {
            L.DomEvent.stopPropagation(e);
            onSelectInvestor(investor);
          });

        layerGroup.addLayer(marker);
        cache.set(investor.id, marker);
      } else {
        // Update existing marker state
        const marker = cache.get(investor.id)!;
        const el = marker.getElement();
        if (el) {
          const pin = el.querySelector('.marker-pin');
          if (pin) {
             if (isSelected) pin.classList.add('is-active');
             else pin.classList.remove('is-active');
          }
        }
      }
    });
  }, [investors, onSelectInvestor, selectedInvestor]);

  // Camera Management for Selection
  useEffect(() => {
    if (selectedInvestor && mapRef.current) {
      const isMobile = window.innerWidth < 768;
      const offset = isMobile ? 0.002 : 0; 
      mapRef.current.flyTo([selectedInvestor.location[0] - offset, selectedInvestor.location[1]], 15.5, { 
        duration: 1.5,
        easeLinearity: 0.1
      });
    }
  }, [selectedInvestor]);

  return <div ref={containerRef} className="w-full h-full z-0" />;
};

export default InvestorMap;

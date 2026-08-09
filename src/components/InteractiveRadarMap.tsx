'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { Airport, FlightPhase } from '@/types';
import { AIRPORTS } from '@/data/airports';
import { RefreshCw } from 'lucide-react';

// Seed airports list (10 seeded + 5 more international hubs to expand globally)
export const SEED_AIRPORTS: Airport[] = [
  ...AIRPORTS,
  {
    icaoCode: 'YSSY', name: 'Sydney Kingsford Smith Airport',
    city: 'Sydney', country: 'AU', latitude: -33.9461, longitude: 151.1772,
    elevationFt: 21, type: 'large_airport',
    runways: [
      { id: 'syd-r1', airportIcao: 'YSSY', leIdent: '16R', heIdent: '34L', lengthFt: 12999, widthFt: 148, surface: 'ASP', lighted: true, closed: false }
    ],
    frequencies: [
      { id: 'syd-f1', airportIcao: 'YSSY', type: 'ATIS', description: 'ATIS', frequencyMhz: 126.25 }
    ]
  },
  {
    icaoCode: 'OMDB', name: 'Dubai International Airport',
    city: 'Dubai', country: 'AE', latitude: 25.2532, longitude: 55.3657,
    elevationFt: 62, type: 'large_airport',
    runways: [
      { id: 'dxb-r1', airportIcao: 'OMDB', leIdent: '12R', heIdent: '30L', lengthFt: 14600, widthFt: 197, surface: 'ASP', lighted: true, closed: false }
    ],
    frequencies: [
      { id: 'dxb-f1', airportIcao: 'OMDB', type: 'ATIS', description: 'ATIS', frequencyMhz: 131.7 }
    ]
  },
  {
    icaoCode: 'LFPG', name: 'Paris Charles de Gaulle Airport',
    city: 'Paris', country: 'FR', latitude: 49.0097, longitude: 2.5479,
    elevationFt: 392, type: 'large_airport',
    runways: [
      { id: 'cdg-r1', airportIcao: 'LFPG', leIdent: '09L', heIdent: '27R', lengthFt: 13779, widthFt: 197, surface: 'ASP', lighted: true, closed: false }
    ],
    frequencies: [
      { id: 'cdg-f1', airportIcao: 'LFPG', type: 'ATIS', description: 'ATIS', frequencyMhz: 126.175 }
    ]
  },
  {
    icaoCode: 'SBGR', name: 'Guarulhos - Governador André Franco Montoro International Airport',
    city: 'São Paulo', country: 'BR', latitude: -23.4356, longitude: -46.4731,
    elevationFt: 2459, type: 'large_airport',
    runways: [
      { id: 'gru-r1', airportIcao: 'SBGR', leIdent: '09R', heIdent: '27L', lengthFt: 12139, widthFt: 148, surface: 'ASP', lighted: true, closed: false }
    ],
    frequencies: [
      { id: 'gru-f1', airportIcao: 'SBGR', type: 'ATIS', description: 'ATIS', frequencyMhz: 127.75 }
    ]
  },
  {
    icaoCode: 'FACT', name: 'Cape Town International Airport',
    city: 'Cape Town', country: 'ZA', latitude: -33.9711, longitude: 18.6021,
    elevationFt: 151, type: 'large_airport',
    runways: [
      { id: 'cpt-r1', airportIcao: 'FACT', leIdent: '01', heIdent: '19', lengthFt: 10502, widthFt: 150, surface: 'ASP', lighted: true, closed: false }
    ],
    frequencies: [
      { id: 'cpt-f1', airportIcao: 'FACT', type: 'ATIS', description: 'ATIS', frequencyMhz: 127.0 }
    ]
  }
];

interface MockFlight {
  id: string;
  callsign: string;
  airline: string;
  lat: number;
  lon: number;
  alt: number;
  heading: number;
  speed: number;
  dep: string;
  arr: string;
  progress: number;
  depAirport: Airport;
  arrAirport: Airport;
}

interface InteractiveRadarMapProps {
  departureAirport: Airport;
  arrivalAirport: Airport;
  onSelectDeparture?: (ap: Airport) => void;
  onSelectArrival?: (ap: Airport) => void;
  interactive?: boolean;
  currentPhase?: FlightPhase; // passed during simulation to handle auto-zooming
  activeScenarioId?: string;
  openAipApiKey?: string;
  onSyncOpenAipData?: (data: any) => void;
}

export default function InteractiveRadarMap({
  departureAirport,
  arrivalAirport,
  onSelectDeparture,
  onSelectArrival,
  interactive = true,
  currentPhase = 'preflight',
  activeScenarioId = '',
  openAipApiKey = '',
  onSyncOpenAipData
}: InteractiveRadarMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const routeLineRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const trafficMarkersRef = useRef<any[]>([]);
  const corridorPolygonRef = useRef<any>(null);
  const corridorLabelRef = useRef<any>(null);
  const telemetryPolylinesRef = useRef<any[]>([]);
  const trafficHistoryRef = useRef<Record<string, [number, number][]>>({});
  const osmLayersRef = useRef<any[]>([]);
  const openAipLayersRef = useRef<any[]>([]);

  const [mapLoaded, setMapLoaded] = useState(false);
  const [traffic, setTraffic] = useState<MockFlight[]>([]);
  const [airportsList, setAirportsList] = useState<Airport[]>(SEED_AIRPORTS);
  const [openAipData, setOpenAipData] = useState<any>(null);
  const [mapStyle, setMapStyle] = useState<'satellite' | 'street' | 'dark'>('satellite');
  const tileLayerRef = useRef<any>(null);
  const layerControlRef = useRef<any>(null);

  // Sync openAIP Core REST API for detailed airport runways, frequencies, elevation, and facility details
  useEffect(() => {
    if (!openAipApiKey || !departureAirport.icaoCode) {
      setOpenAipData(null);
      return;
    }

    const fetchAirport = async () => {
      try {
        const url = `https://api.core.openaip.net/api/airports?search=${encodeURIComponent(departureAirport.icaoCode)}&apiKey=${encodeURIComponent(openAipApiKey)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
        const data = await res.json();
        if (data && data.items && data.items.length > 0) {
          const apiAirport = data.items[0];
          setOpenAipData(apiAirport);
          if (onSyncOpenAipData) {
            onSyncOpenAipData(apiAirport);
          }
          console.log("✈️ Successfully loaded airport from openAIP Core API:", apiAirport);
        }
      } catch (err) {
        console.warn("Failed to fetch airport data from openAIP Core REST API:", err);
      }
    };

    fetchAirport();
  }, [departureAirport.icaoCode, openAipApiKey]);

  // Fetch Open-Source database of 28,000+ airports dynamically on load
  useEffect(() => {
    if (typeof window === 'undefined') return;

    fetch('https://raw.githubusercontent.com/mwgg/Airports/master/airports.json')
      .then(res => res.json())
      .then(data => {
        const parsed: Airport[] = Object.keys(data).map(icao => {
          const entry = data[icao];
          return {
            icaoCode: icao,
            name: entry.name || 'Airport',
            city: entry.city || 'City',
            country: entry.country || 'Unknown',
            latitude: Number(entry.lat),
            longitude: Number(entry.lon),
            elevationFt: Number(entry.elevation),
            type: entry.iata ? 'large_airport' : 'medium_airport'
          };
        }).filter(ap => ap.icaoCode && ap.latitude && ap.longitude);

        const mergedMap = new Map<string, Airport>();
        SEED_AIRPORTS.forEach(ap => mergedMap.set(ap.icaoCode, ap));
        parsed.forEach(ap => {
          if (!mergedMap.has(ap.icaoCode)) {
            mergedMap.set(ap.icaoCode, ap);
          }
        });

        const mergedList = Array.from(mergedMap.values());
        setAirportsList(mergedList);
        (window as any).globalAirportsDb = mergedList;
      })
      .catch(err => {
        console.warn("Failed to load global airport JSON:", err);
        (window as any).globalAirportsDb = SEED_AIRPORTS;
      });
  }, []);

  // Register global callback functions for Leaflet popup button clicks
  useEffect(() => {
    if (typeof window === 'undefined') return;

    (window as any).setMapDeparture = (icao: string) => {
      const found = airportsList.find(a => a.icaoCode === icao);
      if (found && onSelectDeparture) {
        onSelectDeparture(found);
      }
    };

    (window as any).setMapArrival = (icao: string) => {
      const found = airportsList.find(a => a.icaoCode === icao);
      if (found && onSelectArrival) {
        onSelectArrival(found);
      }
    };

    return () => {
      if (typeof window !== 'undefined') {
        delete (window as any).setMapDeparture;
        delete (window as any).setMapArrival;
      }
    };
  }, [airportsList, onSelectDeparture, onSelectArrival]);

  // Seed mock radar flight paths
  useEffect(() => {
    const airlines = ['Delta', 'United', 'Lufthansa', 'Singapore Air', 'Emirates', 'British Airways', 'Cathay Pacific', 'Qantas', 'Japan Airlines'];
    const callsigns = ['DAL', 'UAL', 'DLH', 'SIA', 'UAE', 'BAW', 'CPA', 'QFA', 'JAL'];
    
    const mockFlights: MockFlight[] = Array.from({ length: 8 }).map((_, idx) => {
      const dIdx = Math.floor(Math.random() * SEED_AIRPORTS.length);
      let aIdx = Math.floor(Math.random() * SEED_AIRPORTS.length);
      while (dIdx === aIdx) {
        aIdx = Math.floor(Math.random() * SEED_AIRPORTS.length);
      }
      
      const depAp = SEED_AIRPORTS[dIdx];
      const arrAp = SEED_AIRPORTS[aIdx];
      const progress = Math.random();

      const currentLat = depAp.latitude + (arrAp.latitude - depAp.latitude) * progress;
      const currentLon = depAp.longitude + (arrAp.longitude - depAp.longitude) * progress;

      const dy = arrAp.latitude - depAp.latitude;
      const dx = arrAp.longitude - depAp.longitude;
      let heading = Math.atan2(dx, dy) * (180 / Math.PI);
      if (heading < 0) heading += 360;

      return {
        id: `flight-${idx}`,
        callsign: `${callsigns[Math.floor(Math.random() * callsigns.length)]}${Math.floor(100 + Math.random() * 900)}`,
        airline: airlines[Math.floor(Math.random() * airlines.length)],
        lat: currentLat,
        lon: currentLon,
        alt: Math.round(30000 + Math.random() * 8000),
        heading: Math.round(heading),
        speed: Math.round(420 + Math.random() * 80),
        dep: depAp.icaoCode,
        arr: arrAp.icaoCode,
        progress,
        depAirport: depAp,
        arrAirport: arrAp
      };
    });

    setTraffic(mockFlights);
  }, []);

  // Animate mock radar traffic
  useEffect(() => {
    const timer = setInterval(() => {
      setTraffic(prev => prev.map(flight => {
        let newProgress = flight.progress + 0.0025;
        if (newProgress >= 1) {
          newProgress = 0;
        }
        const depAp = flight.depAirport;
        const arrAp = flight.arrAirport;
        const currentLat = depAp.latitude + (arrAp.latitude - depAp.latitude) * newProgress;
        const currentLon = depAp.longitude + (arrAp.longitude - depAp.longitude) * newProgress;
        
        return {
          ...flight,
          progress: newProgress,
          lat: currentLat,
          lon: currentLon
        };
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Dynamically load Leaflet stylesheet and assets
  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    const cssId = 'leaflet-css-cdn';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const scriptId = 'leaflet-js-cdn';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => setMapLoaded(true);
      document.head.appendChild(script);
    } else {
      if ((window as any).L) {
        setMapLoaded(true);
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapLoaded || !mapContainerRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    // Destroy previous map instance if airports changed
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
      routeLineRef.current = null;
    }

    // Create map instance centered on departure airport at detail zoom
    const map = L.map(mapContainerRef.current, {
      center: [departureAirport.latitude, departureAirport.longitude],
      zoom: 14,
      zoomControl: true,
      attributionControl: false
    });

    // Define multiple basemap tile layers
    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: '© Esri'
    });

    const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    });

    const darkLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
      attribution: '© CartoDB'
    });

    // Set default basemap based on current style preference
    const baseMaps: Record<string, any> = {
      '🛰️ Satellite': satelliteLayer,
      '🗺️ Street': streetLayer,
      '🌙 Dark': darkLayer
    };

    // Add default layer
    const defaultKey = mapStyle === 'street' ? '🗺️ Street' : mapStyle === 'dark' ? '🌙 Dark' : '🛰️ Satellite';
    baseMaps[defaultKey].addTo(map);
    tileLayerRef.current = baseMaps[defaultKey];

    // Add layer control switcher (top-right corner)
    const layerControl = L.control.layers(baseMaps, {}, {
      position: 'topright',
      collapsed: true
    }).addTo(map);
    layerControlRef.current = layerControl;

    // Track which layer the user selects
    map.on('baselayerchange', (e: any) => {
      if (e.name === '🛰️ Satellite') setMapStyle('satellite');
      else if (e.name === '🗺️ Street') setMapStyle('street');
      else if (e.name === '🌙 Dark') setMapStyle('dark');
    });

    mapInstanceRef.current = map;

    // Force size recalc after mount
    setTimeout(() => map.invalidateSize(), 200);

    // Draw main route path line
    const routeCoords = [
      [departureAirport.latitude, departureAirport.longitude],
      [arrivalAirport.latitude, arrivalAirport.longitude]
    ];
    const routeLine = L.polyline(routeCoords, {
      color: activeScenarioId ? '#06b6d4' : '#3b82f6',
      weight: 2.5,
      dashArray: activeScenarioId ? 'none' : '6, 8',
      opacity: 0.85
    }).addTo(map);

    routeLineRef.current = routeLine;

  }, [mapLoaded, departureAirport.icaoCode, arrivalAirport.icaoCode]);

  // Web OpenAirportMap: Fetch and render actual runways, taxiways, and aprons from OpenStreetMap (Overpass API)
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;
    const L = (window as any).L;
    if (!L) return;
    const map = mapInstanceRef.current;

    // Clear previous OSM runway/taxiway layers
    osmLayersRef.current.forEach(layer => layer.remove());
    osmLayersRef.current = [];

    const lat = departureAirport.latitude;
    const lon = departureAirport.longitude;

    // Fetch elements with aeroway tags within 2500 meters (2.5 km) around the airport coordinate center.
    // Reducing the radius from 4000m to 2500m reduces the search area by ~60%, making queries faster and preventing 504 timeouts.
    const query = `[out:json][timeout:25];(way(around:2500,${lat},${lon})[aeroway];relation(around:2500,${lat},${lon})[aeroway];);out geom;`;

    // Multiple Overpass mirrors for redundancy and robust failover
    const overpassMirrors = [
      `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`,
      `https://lz4.overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`,
      `https://z.overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`,
      `https://overpass.kumi.systems/api/interpreter?data=${encodeURIComponent(query)}`,
      `https://overpass.nchc.org.tw/api/interpreter?data=${encodeURIComponent(query)}`,
    ];

    const renderOsmData = (data: any) => {
      if (!mapInstanceRef.current || !data || !data.elements) return;
      const currentMap = mapInstanceRef.current;

      const newLayers: any[] = [];

      data.elements.forEach((el: any) => {
        if (!el.geometry || el.geometry.length < 2) return;
        const latlngs = el.geometry.map((pt: any) => [pt.lat, pt.lon]);

        const aeroway = el.tags.aeroway;

        if (aeroway === 'runway') {
          const runwayBase = L.polyline(latlngs, {
            color: '#1a1a1a',
            weight: 12,
            opacity: 0.9,
            lineCap: 'square'
          }).addTo(currentMap);

          const runwaySurface = L.polyline(latlngs, {
            color: '#3a3a3d',
            weight: 8,
            opacity: 0.95,
            lineCap: 'square'
          }).addTo(currentMap);

          const runwayCenter = L.polyline(latlngs, {
            color: '#ffffff',
            weight: 1,
            opacity: 0.9,
            dashArray: '5, 8'
          }).addTo(currentMap);

          if (el.tags.ref) {
            runwaySurface.bindTooltip(el.tags.ref, {
              permanent: true,
              direction: 'center',
              className: 'custom-runway-tooltip font-mono text-[9px] font-bold text-white bg-black/85 px-1 py-0.5 border border-white/10'
            });
          }

          newLayers.push(runwayBase, runwaySurface, runwayCenter);

        } else if (aeroway === 'taxiway') {
          const taxiwayLine = L.polyline(latlngs, {
            color: '#27272a',
            weight: 3,
            opacity: 0.6
          }).addTo(currentMap);

          newLayers.push(taxiwayLine);

        } else if (aeroway === 'apron') {
          const apronArea = L.polygon(latlngs, {
            color: '#1c1c1e',
            fillColor: '#1c1c1e',
            fillOpacity: 0.35,
            weight: 1,
            opacity: 0.5
          }).addTo(currentMap);

          newLayers.push(apronArea);
        }
      });

      osmLayersRef.current = newLayers;
    };

    // Try each mirror in sequence until one succeeds, with a 6-second timeout per mirror
    const tryFetch = async () => {
      for (const mirrorUrl of overpassMirrors) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);

        try {
          const res = await fetch(mirrorUrl, { signal: controller.signal });
          clearTimeout(timeoutId);
          if (!res.ok) throw new Error(`HTTP error ${res.status}`);
          const data = await res.json();
          renderOsmData(data);
          return; // success, stop trying mirrors
        } catch (err) {
          clearTimeout(timeoutId);
          if (err instanceof Error && err.name === 'AbortError') {
            console.warn(`Overpass mirror timed out after 6s: ${mirrorUrl}`);
          } else {
            console.warn(`Overpass mirror failed (${mirrorUrl}):`, err);
          }
        }
      }
      console.warn('All Overpass mirrors failed for airport geometry');
    };

    tryFetch();

  }, [departureAirport, mapLoaded]);

  // Load and sync openAIP aeronautical chart overlay layers when key is present
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;
    const L = (window as any).L;
    if (!L) return;
    const map = mapInstanceRef.current;

    // Clear old openAIP layers
    openAipLayersRef.current.forEach(layer => layer.remove());
    openAipLayersRef.current = [];

    if (!openAipApiKey) return;

    // Instantiate and add openAIP layers
    const airspaceLayer = L.tileLayer(`https://{s}.api.tiles.openaip.net/api/data/airspaces/{z}/{x}/{y}.png?apiKey=${openAipApiKey}`, {
      maxZoom: 14,
      attribution: '© <a href="https://www.openaip.net">openAIP</a>'
    }).addTo(map);

    const airportLayer = L.tileLayer(`https://{s}.api.tiles.openaip.net/api/data/airports/{z}/{x}/{y}.png?apiKey=${openAipApiKey}`, {
      maxZoom: 14,
      attribution: '© <a href="https://www.openaip.net">openAIP</a>'
    }).addTo(map);

    const navaidLayer = L.tileLayer(`https://{s}.api.tiles.openaip.net/api/data/navaids/{z}/{x}/{y}.png?apiKey=${openAipApiKey}`, {
      maxZoom: 14,
      attribution: '© <a href="https://www.openaip.net">openAIP</a>'
    }).addTo(map);

    openAipLayersRef.current = [airspaceLayer, airportLayer, navaidLayer];

  }, [openAipApiKey, mapLoaded]);

  // Adjust map zoom based on flight phase (cinematic mapping transitions)
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;
    const L = (window as any).L;
    if (!L) return;
    const map = mapInstanceRef.current;

    // Force Leaflet to recalculate container dimensions
    map.invalidateSize();

    // Check if flight is in a ground taxi/preflight phase
    const isGroundPhase = [
      'preflight', 'atis', 'clearance', 'pushback', 
      'taxi_out', 'holding_short'
    ].includes(currentPhase);

    if (isGroundPhase) {
      // Zoom in on the departure airport (ground operations view)
      map.setView([departureAirport.latitude, departureAirport.longitude], 15, { animate: true });
    } else {
      // Zoom out to show the full route between departure and arrival
      const routeBounds = L.latLngBounds([
        [departureAirport.latitude, departureAirport.longitude],
        [arrivalAirport.latitude, arrivalAirport.longitude]
      ]);
      map.fitBounds(routeBounds, { padding: [40, 40] });
    }

  }, [currentPhase, departureAirport, arrivalAirport, mapLoaded]);

  // Update route line on selection modifications
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;
    const L = (window as any).L;
    if (!L) return;

    mapInstanceRef.current.invalidateSize();

    if (routeLineRef.current) {
      routeLineRef.current.setLatLngs([
        [departureAirport.latitude, departureAirport.longitude],
        [arrivalAirport.latitude, arrivalAirport.longitude]
      ]);
      routeLineRef.current.setStyle({
        color: activeScenarioId ? '#06b6d4' : '#3b82f6',
        dashArray: activeScenarioId ? 'none' : '6, 8'
      });
    }
  }, [departureAirport, arrivalAirport, mapLoaded, activeScenarioId]);

  // Listen for map movements and zoom changes to dynamically plot airports inside the current viewport
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;
    const map = mapInstanceRef.current;
    const L = (window as any).L;
    if (!L) return;

    const updateVisibleMarkers = () => {
      if (!mapInstanceRef.current) return;
      const currentBounds = map.getBounds();
      const currentZoom = map.getZoom();

      // Clear existing airport markers from map
      Object.keys(markersRef.current).forEach(k => {
        markersRef.current[k].remove();
      });
      markersRef.current = {};

      // Filter global airports list based on viewport and zoom level
      let visible = airportsList.filter(ap => {
        // Must be within current map bounds
        const inside = currentBounds.contains([ap.latitude, ap.longitude]);
        if (!inside) return false;

        // Is it the currently selected departure or arrival? Always show!
        if (ap.icaoCode === departureAirport.icaoCode || ap.icaoCode === arrivalAirport.icaoCode) {
          return true;
        }

        // Is it a seed airport? Always show!
        if (SEED_AIRPORTS.some(s => s.icaoCode === ap.icaoCode)) {
          return true;
        }

        // Otherwise filter by zoom depth
        if (currentZoom < 4) {
          // Zoomed out (World view): Show only major large airports
          return ap.type === 'large_airport';
        } else if (currentZoom < 7) {
          // Medium zoom: Show large and medium airports
          return ap.type === 'large_airport' || ap.type === 'medium_airport';
        } else {
          // Zoomed in (Detail view): Show all types
          return true;
        }
      });

      // Limit marker density to avoid crashing the browser (max 150 markers at a time)
      // Sort so that selected airports and large airports are prioritized in the limit
      visible.sort((a, b) => {
        const aSelected = a.icaoCode === departureAirport.icaoCode || a.icaoCode === arrivalAirport.icaoCode;
        const bSelected = b.icaoCode === departureAirport.icaoCode || b.icaoCode === arrivalAirport.icaoCode;
        if (aSelected && !bSelected) return -1;
        if (!aSelected && bSelected) return 1;

        const aTypeVal = a.type === 'large_airport' ? 3 : a.type === 'medium_airport' ? 2 : 1;
        const bTypeVal = b.type === 'large_airport' ? 3 : b.type === 'medium_airport' ? 2 : 1;
        return bTypeVal - aTypeVal;
      });

      visible = visible.slice(0, 150);

      // Create marker instances
      visible.forEach(ap => {
        const isDep = ap.icaoCode === departureAirport.icaoCode;
        const isArr = ap.icaoCode === arrivalAirport.icaoCode;
        const color = isDep ? '#3b82f6' : isArr ? '#22c55e' : '#64748b';
        const size = isDep || isArr ? 14 : 9;

        const customIcon = L.divIcon({
          className: 'custom-airport-icon',
          html: `<div style="background-color: ${color}; width: ${size}px; height: ${size}px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${color}"></div>`,
          iconSize: [size, size],
          iconAnchor: [size/2, size/2]
        });

        const marker = L.marker([ap.latitude, ap.longitude], { icon: customIcon }).addTo(map);

        const popupContent = `
          <div style="background-color: #0f172a; color: white; padding: 6px; font-family: sans-serif; font-size: 11px; border-radius: 4px">
            <strong style="color: #60a5fa">${ap.icaoCode}</strong><br/>
            <span>${ap.name}</span><br/>
            <span style="color: #94a3b8">${ap.city}, ${ap.country}</span>
            ${interactive ? `
              <div style="margin-top: 6px; display: flex; gap: 4px;">
                <button onclick="window.setMapDeparture('${ap.icaoCode}')" style="background-color: #2563eb; color: white; border: none; padding: 2px 6px; border-radius: 2px; font-size: 9px; cursor: pointer;">Set DEP</button>
                <button onclick="window.setMapArrival('${ap.icaoCode}')" style="background-color: #16a34a; color: white; border: none; padding: 2px 6px; border-radius: 2px; font-size: 9px; cursor: pointer;">Set ARR</button>
              </div>
            ` : ''}
          </div>
        `;
        marker.bindPopup(popupContent);
        markersRef.current[ap.icaoCode] = marker;
      });
    };

    // Register event listeners
    map.on('moveend', updateVisibleMarkers);
    map.on('zoomend', updateVisibleMarkers);

    // Initial draw
    updateVisibleMarkers();

    return () => {
      map.off('moveend', updateVisibleMarkers);
      map.off('zoomend', updateVisibleMarkers);
    };
  }, [departureAirport, arrivalAirport, airportsList, mapLoaded, interactive]);

  // Restricted flight test airspace bounding box overlay effect
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;
    const L = (window as any).L;
    if (!L) return;
    const map = mapInstanceRef.current;

    if (corridorPolygonRef.current) {
      corridorPolygonRef.current.remove();
      corridorPolygonRef.current = null;
    }
    if (corridorLabelRef.current) {
      corridorLabelRef.current.remove();
      corridorLabelRef.current = null;
    }

    if (activeScenarioId) {
      const lat = departureAirport.latitude;
      const lon = departureAirport.longitude;
      const latMin = lat - 0.4;
      const latMax = lat + 0.4;
      const lonMin = lon - 0.4;
      const lonMax = lon + 0.4;

      const bounds = [
        [latMin, lonMin],
        [latMax, lonMin],
        [latMax, lonMax],
        [latMin, lonMax]
      ];

      const polygon = L.polygon(bounds, {
        color: '#f59e0b',
        weight: 1.5,
        fillOpacity: 0.07,
        dashArray: '5, 8'
      }).addTo(map);
      corridorPolygonRef.current = polygon;

      const labelIcon = L.divIcon({
        className: 'custom-corridor-label',
        html: `
          <div style="
            color: #f59e0b;
            font-family: monospace;
            font-size: 9px;
            font-weight: bold;
            text-shadow: 0 0 4px #f59e0b;
            background-color: rgba(15, 23, 42, 0.85);
            border: 1px solid rgba(245, 158, 11, 0.5);
            padding: 2px 6px;
            border-radius: 4px;
            white-space: nowrap;
            box-shadow: 0 0 6px rgba(245, 158, 11, 0.3);
          ">
            RESTRICTED: FLIGHT TEST CORRIDOR (VHF 133.55)
          </div>
        `,
        iconAnchor: [0, 15]
      });

      const labelMarker = L.marker([latMax, lonMin], { icon: labelIcon }).addTo(map);
      corridorLabelRef.current = labelMarker;
    }
  }, [departureAirport, activeScenarioId, mapLoaded]);

  // Update animated traffic markers & trailing telemetry paths
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;
    const L = (window as any).L;
    if (!L) return;

    trafficMarkersRef.current.forEach(m => m.remove());
    trafficMarkersRef.current = [];

    telemetryPolylinesRef.current.forEach(p => p.remove());
    telemetryPolylinesRef.current = [];

    // Only render radar flights if we are in airborne phase (zoom out radar mode)
    const isGroundPhase = [
      'preflight', 'atis', 'clearance', 'pushback', 
      'taxi_out', 'holding_short'
    ].includes(currentPhase);

    if (!isGroundPhase) {
      traffic.forEach(flight => {
        const planeIcon = L.divIcon({
          className: 'custom-plane-icon',
          html: `
            <div style="transform: rotate(${flight.heading - 45}deg); width: 18px; height: 18px; color: #f59e0b; filter: drop-shadow(0 0 2px #f59e0b);">
              <svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%">
                <path d="M21,16V14L13,9V3.5A1.5,1.5 0 0,0 11.5,2A1.5,1.5 0 0,0 10,3.5V9L2,14V16L10,13.5V19L8,20.5V22L11.5,21L15,22V20.5L13,19V13.5L21,16Z" />
              </svg>
            </div>
          `,
          iconSize: [18, 18],
          iconAnchor: [9, 9]
        });

        const trafficMarker = L.marker([flight.lat, flight.lon], { icon: planeIcon }).addTo(mapInstanceRef.current);
        
        const popupContent = `
          <div style="background-color: #0f172a; color: white; padding: 6px; font-family: monospace; font-size: 10px; border-radius: 4px">
            <strong style="color: #f59e0b">${flight.callsign}</strong> (${flight.airline})<br/>
            <span>Route: ${flight.dep} → ${flight.arr}</span><br/>
            <span>Altitude: ${flight.alt.toLocaleString()} ft</span><br/>
            <span>Speed: ${flight.speed} kts</span>
          </div>
        `;
        trafficMarker.bindPopup(popupContent);
        trafficMarkersRef.current.push(trafficMarker);
      });

      // Trail drawing for active scenario
      if (activeScenarioId) {
        traffic.forEach(flight => {
          const history = trafficHistoryRef.current[flight.id] || [];
          if (history.length === 0 || flight.progress === 0 || flight.progress < (history[history.length - 1] ? 0.05 : 0)) {
            trafficHistoryRef.current[flight.id] = [[flight.lat, flight.lon]];
          } else {
            const lastPoint = history[history.length - 1];
            if (!lastPoint || lastPoint[0] !== flight.lat || lastPoint[1] !== flight.lon) {
              const newHistory = [...history, [flight.lat, flight.lon] as [number, number]];
              if (newHistory.length > 15) {
                newHistory.shift();
              }
              trafficHistoryRef.current[flight.id] = newHistory;
            }
          }
        });

        Object.keys(trafficHistoryRef.current).forEach(id => {
          const coords = trafficHistoryRef.current[id];
          if (coords && coords.length > 1) {
            const polyline = L.polyline(coords, {
              color: '#06b6d4', // neon-cyan
              weight: 1.5,
              opacity: 0.75,
              dashArray: '3, 5'
            }).addTo(mapInstanceRef.current);
            telemetryPolylinesRef.current.push(polyline);
          }
        });
      } else {
        trafficHistoryRef.current = {};
      }
    } else {
      trafficHistoryRef.current = {};
    }

  }, [traffic, mapLoaded, currentPhase, activeScenarioId]);

  const getFrequencyTypeName = (type: number): string => {
    const types: Record<number, string> = {
      0: 'Approach',
      1: 'APRON',
      2: 'Arrival',
      3: 'Center',
      4: 'CTAF',
      5: 'Delivery',
      6: 'Departure',
      7: 'FIS',
      9: 'Ground',
      10: 'Info',
      11: 'Multicom',
      12: 'Unicom',
      13: 'Radar',
      14: 'Tower',
      15: 'ATIS',
      16: 'Radio',
      22: 'AFIS',
      23: 'ASOS',
      25: 'Emergency',
      26: 'Clearance'
    };
    return types[type] || 'COM';
  };

  const getSurfaceName = (surf: any): string => {
    if (!surf) return 'Unknown';
    const comp = surf.mainComposite;
    const comps: Record<number, string> = {
      0: 'Asphalt',
      1: 'Concrete',
      2: 'Grass',
      3: 'Sand',
      4: 'Water',
      5: 'Bituminous',
      6: 'Brick',
      7: 'Macadam',
      8: 'Stone',
      9: 'Coral',
      10: 'Clay',
      12: 'Gravel',
      13: 'Earth',
      14: 'Ice',
      15: 'Snow',
      17: 'Metal',
      20: 'Wood'
    };
    return comps[comp] || 'Unknown';
  };

  return (
    <div className="w-full h-full relative overflow-hidden rounded-none border border-[#2a2a2f]">
      
      {/* Dynamic Leaflet spacex theme overrides */}
      <style dangerouslySetInnerHTML={{ __html: `
        .leaflet-container {
          background-color: #000000 !important;
        }
        .leaflet-bar {
          border: 1px solid #2a2a2f !important;
          box-shadow: none !important;
          border-radius: 4px !important;
          overflow: hidden;
        }
        .leaflet-bar a {
          background-color: #0a0a0a !important;
          color: #ffffff !important;
          border-bottom: 1px solid #2a2a2f !important;
          font-weight: 700 !important;
          transition: all 0.2s;
        }
        .leaflet-bar a:hover {
          background-color: #ffffff !important;
          color: #000000 !important;
        }
        .leaflet-popup-content-wrapper {
          background-color: #0a0a0a !important;
          border: 1px solid #ffffff !important;
          color: #ffffff !important;
          box-shadow: none !important;
          border-radius: 0px !important;
        }
        .leaflet-popup-tip {
          background-color: #0a0a0a !important;
          border: 1px solid #ffffff !important;
        }
        .leaflet-control-layers {
          background-color: #0a0a0a !important;
          border: 1px solid #2a2a2f !important;
          border-radius: 4px !important;
          color: #ffffff !important;
          box-shadow: 0 4px 12px rgba(0,0,0,0.5) !important;
        }
        .leaflet-control-layers-toggle {
          background-color: #0a0a0a !important;
          border: 1px solid #2a2a2f !important;
          width: 30px !important;
          height: 30px !important;
        }
        .leaflet-control-layers label {
          color: #ffffff !important;
          font-size: 11px !important;
          font-family: monospace !important;
        }
        .leaflet-control-layers-separator {
          border-top-color: #2a2a2f !important;
        }
        .custom-runway-tooltip {
          background-color: rgba(0,0,0,0.85) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255,255,255,0.15) !important;
          font-family: monospace !important;
          font-size: 9px !important;
          font-weight: bold !important;
          padding: 1px 4px !important;
          border-radius: 2px !important;
          box-shadow: none !important;
        }
      `}} />

      {!mapLoaded && (
        <div className="absolute inset-0 bg-[#FBFBF9] flex flex-col items-center justify-center space-y-3 z-10 font-mono">
          <RefreshCw className="w-6 h-6 animate-spin text-black" />
          <span className="text-xs text-black uppercase tracking-wider font-black">Loading Live Radar Grid...</span>
        </div>
      )}
      <div ref={mapContainerRef} className="w-full h-full min-h-[300px]" />
      
      {/* openAIP Core REST API telemetry HUD */}
      {openAipData && (
        <div className="absolute bottom-3 right-3 bg-black/85 border border-[#2a2a2f] p-3 text-[10px] font-mono text-white/90 z-[1000] w-64 max-h-[220px] overflow-y-auto space-y-2 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-[#2a2a2f] pb-1.5">
            <span className="text-[#06b6d4] font-bold uppercase tracking-wider">openAIP Telemetry: {openAipData.icaoCode}</span>
            <span className="text-[8px] px-1 py-0.2 bg-white/10 rounded font-sans uppercase">API Sync</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between"><span className="text-white/60">Facility:</span><span className="font-bold truncate text-right w-36">{openAipData.name}</span></div>
            {openAipData.elevation?.value !== undefined && (
              <div className="flex justify-between"><span className="text-white/60">Elevation:</span><span>{Math.round(openAipData.elevation.value * 3.28084)} ft</span></div>
            )}
          </div>
          
          {/* Runways list */}
          {openAipData.runways && openAipData.runways.length > 0 && (
            <div className="space-y-1 pt-1.5 border-t border-[#2a2a2f]">
              <span className="text-[#a1a1aa] text-[9px] uppercase font-bold tracking-wider">Runways ({openAipData.runways.length})</span>
              {openAipData.runways.map((rw: any, idx: number) => (
                <div key={idx} className="bg-white/5 p-1 flex justify-between items-center text-[9px]">
                  <span className="font-bold text-white">{rw.designator || "N/A"}</span>
                  <span className="text-white/70">
                    {rw.dimension?.length && rw.dimension?.width ? `${rw.dimension.length}x${rw.dimension.width}m` : "N/A"}
                  </span>
                  <span className="text-[8px] text-white/50">
                    {getSurfaceName(rw.surface)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Frequencies list */}
          {openAipData.frequencies && openAipData.frequencies.length > 0 && (
            <div className="space-y-1 pt-1.5 border-t border-[#2a2a2f]">
              <span className="text-[#a1a1aa] text-[9px] uppercase font-bold tracking-wider">Radio Channels</span>
              {openAipData.frequencies.map((f: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center text-[9px]">
                  <span className="text-white/60">{getFrequencyTypeName(f.type)}</span>
                  <span className="font-bold text-[#06b6d4]">{f.value ? `${Number(f.value).toFixed(2)} MHz` : "N/A"}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

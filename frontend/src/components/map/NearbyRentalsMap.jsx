import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import toast from 'react-hot-toast';
import { MapPin, ArrowRight, CheckCircle2, Star, Navigation, Loader2, Flame } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

export default function NearbyRentalsMap({ listings = [], hotspots = [] }) {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  const savedCoords = user?.location?.coordinates;
  const initialCenter =
    savedCoords && savedCoords.length === 2 ? [savedCoords[1], savedCoords[0]] : [12.9718, 77.6412];

  const [filter, setFilter] = useState('all'); // 'all' | 'rented' | 'available'
  const [selected, setSelected] = useState(null);
  const [userCoords, setUserCoords] = useState(initialCenter);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!selected) {
      if (listings.length > 0) setSelected({ type: 'listing', data: listings[0] });
      else if (hotspots.length > 0) setSelected({ type: 'hotspot', data: hotspots[0] });
    }
  }, [listings, hotspots, selected]);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: userCoords,
      zoom: 13,
      zoomControl: false,
      dragging: !L.Browser.mobile,
      scrollWheelZoom: false,
      tap: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    // User accuracy circle + "You" pin
    L.circle(userCoords, {
      radius: 180,
      color: '#111311',
      fillColor: '#DBFA52',
      fillOpacity: 0.18,
      weight: 1.5,
    }).addTo(layer);

    const userIcon = L.divIcon({
      className: '',
      html: `<div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:18px;height:18px;border-radius:9999px;background:#111311;border:3px solid #DBFA52;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>
        <div style="margin-top:2px;padding:1px 6px;border-radius:9999px;background:#111311;color:#DBFA52;font-size:9px;font-weight:800;">You</div>
      </div>`,
      iconSize: [36, 34],
      iconAnchor: [18, 9],
    });
    L.marker(userCoords, { icon: userIcon }).addTo(layer);

    // Available Listings
    if (filter === 'all' || filter === 'available') {
      listings.forEach((item) => {
        const coords = item.location?.coordinates;
        if (!coords || coords.length !== 2) return;
        const [lng, lat] = coords;
        const isSelected = selected?.type === 'listing' && selected?.data?._id === item._id;

        const pillIcon = L.divIcon({
          className: '',
          html: `<div style="padding:4px 10px;border-radius:9999px;font-family:sans-serif;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.18);background:${
            isSelected ? '#DBFA52' : '#FFFFFF'
          };color:#111311;border:2px solid #111311;">₹${item.pricePerDay}/d</div>`,
          iconSize: [64, 26],
          iconAnchor: [32, 13],
        });

        const marker = L.marker([lat, lng], { icon: pillIcon }).addTo(layer);
        marker.on('click', () => {
          setSelected({ type: 'listing', data: item });
          map.panTo([lat, lng]);
        });
      });
    }

    // Active Rental Hotspots (people around you who rented an item!)
    if (filter === 'all' || filter === 'rented') {
      hotspots.forEach((hs) => {
        const coords = hs.coordinates;
        if (!coords || coords.length !== 2) return;
        const [lng, lat] = coords;
        const isSelected = selected?.type === 'hotspot' && selected?.data?._id === hs._id;

        const hotspotIcon = L.divIcon({
          className: '',
          html: `<div style="padding:4px 10px;border-radius:9999px;font-family:sans-serif;font-size:10px;font-weight:800;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,0.28);background:#111311;color:#DBFA52;border:2px solid ${
            isSelected ? '#FFFFFF' : '#DBFA52'
          };">● Rented</div>`,
          iconSize: [70, 26],
          iconAnchor: [35, 13],
        });

        const marker = L.marker([lat, lng], { icon: hotspotIcon }).addTo(layer);
        marker.on('click', () => {
          setSelected({ type: 'hotspot', data: hs });
          map.panTo([lat, lng]);
        });
      });
    }
  }, [listings, hotspots, filter, selected, userCoords]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported by your browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const newLat = pos.coords.latitude;
        const newLng = pos.coords.longitude;
        setUserCoords([newLat, newLng]);
        mapInstanceRef.current?.setView([newLat, newLng], 15, { animate: true });

        try {
          const res = await api.patch('/users/profile', {
            location: { type: 'Point', coordinates: [newLng, newLat] },
          });
          if (res.data?.data?.user) updateUser(res.data.data.user);
        } catch {
          // ignore if not saved
        }
        setLocating(false);
        toast.success('Map centered on your current location!');
      },
      () => {
        setLocating(false);
        toast.error('Please allow location permission in your browser.');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  return (
    <div className="rounded-[24px] bg-[#111311] border border-white/10 p-4 md:p-5 shadow-pill text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#DBFA52] ring-2 ring-white/25" />
            <h2 className="text-[16px] font-bold text-white">Live Rentals &amp; Hotspots Map</h2>
          </div>
          <p className="text-[12px] text-white/65 mt-0.5">
            {listings.length} available · {hotspots.length} active rentals nearby
          </p>
        </div>

        <div className="w-full sm:w-auto flex items-center justify-between gap-2 flex-nowrap">
          <div className="flex items-center gap-0.5 rounded-full bg-white/10 p-1 shrink-0">
            {[
              { key: 'all', label: 'All' },
              { key: 'rented', label: 'Rented' },
              { key: 'available', label: 'Available' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilter(t.key)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                  filter === t.key ? 'bg-[#DBFA52] text-[#111311]' : 'text-white/75 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#DBFA52] px-3 py-1.5 text-[11px] font-extrabold text-[#111311] cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {locating ? <Loader2 size={12} className="animate-spin" /> : <Navigation size={12} />}
            <span className="sm:hidden">{locating ? 'Locating...' : 'Locate Me'}</span>
            <span className="hidden sm:inline">{locating ? 'Locating...' : 'Use Current Location'}</span>
          </button>
        </div>
      </div>

      <div className="relative isolate">
        <div
          ref={mapContainerRef}
          className="h-[250px] sm:h-[290px] w-full rounded-[20px] overflow-hidden border border-white/15 z-0"
        />
        <button
          type="button"
          onClick={() => {
            const map = mapInstanceRef.current;
            if (!map) return;
            if (map.dragging.enabled()) {
              map.dragging.disable();
              toast('Map scroll locked (page scroll smooth)');
            } else {
              map.dragging.enable();
              toast('Map pan unlocked');
            }
          }}
          className="sm:hidden absolute top-2.5 right-2.5 z-[400] rounded-full bg-[#111311]/90 border border-[#DBFA52]/40 px-2.5 py-1 text-[10px] font-bold text-[#DBFA52] shadow cursor-pointer"
        >
          Tap to Pan Map
        </button>
      </div>

      {selected?.data && (
        <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[18px] bg-[#1B1E1B] border border-white/10 p-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={selected.data.images?.[0]}
              alt={selected.data.title}
              className="h-14 w-14 rounded-[14px] object-cover shrink-0 bg-white/10"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {selected.type === 'hotspot' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DBFA52] px-2.5 py-0.5 text-[10px] font-bold text-[#111311]">
                    <Flame size={10} /> Rented by {selected.data.renterName}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DBFA52] px-2 py-0.5 text-[10px] font-bold text-[#111311]">
                    <CheckCircle2 size={10} /> {selected.data.conditionStatus || 'Good'}
                  </span>
                )}
                {selected.type === 'listing' && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-white">
                    <Star size={10} className="fill-[#DBFA52] text-[#DBFA52]" /> {selected.data.avgRating || 5.0}
                  </span>
                )}
              </div>
              <h3 className="text-[14px] font-bold text-white truncate mt-0.5">
                {selected.data.title}
              </h3>
              <p className="text-[12px] text-white/65 flex items-center gap-1 truncate">
                <MapPin size={11} />{' '}
                {selected.type === 'hotspot'
                  ? selected.data.address
                  : selected.data.location?.address?.full || selected.data.location?.address?.city || 'Nearby'}{' '}
                · ₹{selected.data.pricePerDay}/day
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/listings/${selected.type === 'hotspot' ? selected.data.listingId : selected.data._id}`
              )
            }
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#DBFA52] px-4 py-2.5 text-[12px] font-extrabold text-[#111311] hover:brightness-95 cursor-pointer"
          >
            <span>Inspect &amp; Rent</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
}

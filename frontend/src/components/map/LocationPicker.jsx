import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, MapPin, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LocationPicker({
  coordinates = [77.6412, 12.9718], // [lng, lat]
  city = '',
  state = '',
  pincode = '',
  fullAddress = '',
  onChange,
  height = '210px',
}) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const accuracyCircleRef = useRef(null);
  const [locating, setLocating] = useState(false);

  const lat = coordinates?.[1] ?? 12.9718;
  const lng = coordinates?.[0] ?? 77.6412;

  const reverseGeocode = async (newLat, newLng) => {
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLat}&lon=${newLng}`
      );
      if (!resp.ok) return null;
      const data = await resp.json();
      const addr = data.address || {};
      return {
        city: addr.city || addr.town || addr.village || addr.suburb || addr.state_district || city,
        state: addr.state || state,
        pincode: addr.postcode || pincode,
        fullAddress: data.display_name?.split(',').slice(0, 4).join(', ') || fullAddress,
      };
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: false,
      scrollWheelZoom: false,
      tap: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: '',
      html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;">
        <div style="width:24px;height:24px;border-radius:9999px;background:#111311;border:4px solid #DBFA52;box-shadow:0 4px 12px rgba(0,0,0,0.35);"></div>
      </div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const marker = L.marker([lat, lng], { icon: pinIcon, draggable: true }).addTo(map);
    marker.bindTooltip('Your Pin', { permanent: false, direction: 'top' });

    const circle = L.circle([lat, lng], {
      radius: 120,
      color: '#111311',
      fillColor: '#DBFA52',
      fillOpacity: 0.2,
      weight: 1.5,
    }).addTo(map);

    const updatePoint = async (newLat, newLng) => {
      marker.setLatLng([newLat, newLng]);
      circle.setLatLng([newLat, newLng]);
      onChange?.({
        coordinates: [newLng, newLat],
        city,
        state,
        pincode,
        fullAddress,
      });
      const geo = await reverseGeocode(newLat, newLng);
      if (geo) {
        onChange?.({
          coordinates: [newLng, newLat],
          city: geo.city,
          state: geo.state,
          pincode: geo.pincode,
          fullAddress: geo.fullAddress,
        });
      }
    };

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      updatePoint(pos.lat, pos.lng);
    });

    map.on('click', (e) => {
      updatePoint(e.latlng.lat, e.latlng.lng);
    });

    markerRef.current = marker;
    accuracyCircleRef.current = circle;
    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapInstance.current && markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
      accuracyCircleRef.current?.setLatLng([lat, lng]);
      mapInstance.current.setView([lat, lng], Math.max(mapInstance.current.getZoom(), 15), {
        animate: true,
      });
    }
  }, [lat, lng]);

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const newLat = pos.coords.latitude;
        const newLng = pos.coords.longitude;
        const accuracy = Math.min(Math.max(pos.coords.accuracy || 100, 40), 800);

        // Immediately center & zoom map on the real GPS location
        if (mapInstance.current && markerRef.current) {
          markerRef.current.setLatLng([newLat, newLng]);
          accuracyCircleRef.current?.setLatLng([newLat, newLng]);
          accuracyCircleRef.current?.setRadius(accuracy);
          mapInstance.current.setView([newLat, newLng], 16, { animate: true });
          markerRef.current.bindTooltip('You are here', { permanent: true, direction: 'top' }).openTooltip();
        }

        onChange?.({
          coordinates: [newLng, newLat],
          city,
          state,
          pincode,
          fullAddress,
        });

        const geo = await reverseGeocode(newLat, newLng);
        if (geo) {
          onChange?.({
            coordinates: [newLng, newLat],
            city: geo.city,
            state: geo.state,
            pincode: geo.pincode,
            fullAddress: geo.fullAddress,
          });
        }
        setLocating(false);
        toast.success('Map centered on your current location!');
      },
      () => {
        setLocating(false);
        toast.error('Location permission denied — tap anywhere on the map to set your pin.');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase text-[#6B6E68] flex items-center gap-1">
          <MapPin size={12} /> Tap map or drag pin to set exact spot
        </span>
        <button
          type="button"
          onClick={handleUseGPS}
          disabled={locating}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111311] px-3.5 py-1.5 text-[11px] font-bold text-[#DBFA52] cursor-pointer disabled:opacity-60"
        >
          {locating ? <Loader2 size={12} className="animate-spin" /> : <Navigation size={12} />}
          {locating ? 'Locating...' : 'Use Current Location'}
        </button>
      </div>

      <div
        ref={mapRef}
        style={{ height }}
        className="w-full rounded-[18px] overflow-hidden border border-[#111311]/12 z-0"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input
          type="text"
          value={city}
          onChange={(e) =>
            onChange?.({ coordinates: [lng, lat], city: e.target.value, state, pincode, fullAddress })
          }
          placeholder="City"
          className="rounded-[14px] bg-[#F4F4EE] px-3.5 py-2.5 text-[13px] font-medium focus:outline-none"
        />
        <input
          type="text"
          value={state}
          onChange={(e) =>
            onChange?.({ coordinates: [lng, lat], city, state: e.target.value, pincode, fullAddress })
          }
          placeholder="State"
          className="rounded-[14px] bg-[#F4F4EE] px-3.5 py-2.5 text-[13px] font-medium focus:outline-none"
        />
        <input
          type="text"
          value={pincode}
          onChange={(e) =>
            onChange?.({ coordinates: [lng, lat], city, state, pincode: e.target.value, fullAddress })
          }
          placeholder="Pincode"
          className="rounded-[14px] bg-[#F4F4EE] px-3.5 py-2.5 text-[13px] font-medium focus:outline-none"
        />
      </div>

      <input
        type="text"
        value={fullAddress}
        onChange={(e) =>
          onChange?.({ coordinates: [lng, lat], city, state, pincode, fullAddress: e.target.value })
        }
        placeholder="Street / Landmark / Neighborhood"
        className="w-full rounded-[14px] bg-[#F4F4EE] px-3.5 py-2.5 text-[13px] font-medium focus:outline-none"
      />
    </div>
  );
}

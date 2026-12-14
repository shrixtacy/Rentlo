'use client';

import * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Button, cn } from './primitives';
import { ArrowRight, CheckCircle2, Headphones, Mail, Phone } from 'lucide-react';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import type {
  GeometryCollection,
  GeometryObject,
  Topology,
} from 'topojson-specification';
import type { GeoPermissibleObjects } from 'd3';

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

const Separator = React.forwardRef<
  React.ComponentRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(
  (
    { className, orientation = 'horizontal', decorative = true, ...props },
    ref,
  ) => (
    <SeparatorPrimitive.Root
      ref={ref}
      decorative={decorative}
      orientation={orientation}
      className={cn(
        'shrink-0 bg-[var(--line)]',
        orientation === 'horizontal' ? 'h-[1px] w-full' : 'h-full w-[1px]',
        className,
      )}
      {...props}
    />
  ),
);
Separator.displayName = SeparatorPrimitive.Root.displayName;

const DottedGridBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(15, 61, 30, 0.16) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 45%, var(--bg-app) 100%)',
        }}
      />
    </div>
  );
};

interface WorldAtlas extends Topology {
  objects: {
    countries: GeometryCollection;
  };
}

interface CountryFeature {
  type: 'Feature';
  id?: string | number;
  properties: Record<string, unknown>;
  geometry: GeometryObject;
}

const GLOBE_DEFAULT_SIZE = 440;
const GLOBE_MIN_SIZE = 200;

interface GlobeProps {
  className?: string | undefined;
  initialRotation?: [number, number] | undefined;
  autoRotateSpeed?: number | undefined;
  showGraticules?: boolean | undefined;
  showCities?: boolean | undefined;
  onCityChange?: ((city: string) => void) | undefined;
}

interface CityPin {
  name: string;
  coordinates: [number, number];
  region: string;
  major: boolean;
}

const CITIES: CityPin[] = [
  { name: 'Bengaluru', coordinates: [77.5946, 12.9716], region: 'IN', major: true },
  { name: 'Mumbai', coordinates: [72.8777, 19.076], region: 'IN', major: true },
  { name: 'Dubai', coordinates: [55.2708, 25.2048], region: 'AED', major: true },
  { name: 'Singapore', coordinates: [103.8198, 1.3521], region: 'SG', major: true },
  { name: 'Tokyo', coordinates: [139.6503, 35.6762], region: 'JP', major: true },
  { name: 'London', coordinates: [-0.1276, 51.5072], region: 'UK', major: true },
  { name: 'Frankfurt', coordinates: [8.6821, 50.1109], region: 'EU', major: true },
  { name: 'New York', coordinates: [-74.006, 40.7128], region: 'US', major: true },
  { name: 'San Francisco', coordinates: [-122.4194, 37.7749], region: 'US', major: false },
  { name: 'Sydney', coordinates: [151.2093, -33.8688], region: 'AU', major: false },
];

const Globe: React.FC<GlobeProps> = ({
  className = '',
  initialRotation = [-77.5, -18],
  autoRotateSpeed = 0.25,
  showGraticules = true,
  showCities = true,
  onCityChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [size, setSize] = useState(GLOBE_DEFAULT_SIZE);
  const [countries, setCountries] = useState<CountryFeature[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentCity, setCurrentCity] = useState('Bengaluru');
  const [isDragging, setIsDragging] = useState(false);

  const rotationRef = useRef<[number, number]>(initialRotation);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef<[number, number] | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const w = Math.round(el.clientWidth);
      if (w >= GLOBE_MIN_SIZE) setSize(w);
    };
    update();

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.round(entry.contentRect.width);
      if (w >= GLOBE_MIN_SIZE) setSize(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadWorldData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(
          'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json',
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const worldData = (await res.json()) as WorldAtlas;
        if (cancelled) return;
        const countriesFeature = feature(
          worldData,
          worldData.objects.countries,
        );
        if ('features' in countriesFeature) {
          setCountries(countriesFeature.features as CountryFeature[]);
        }
        setIsLoading(false);
      } catch {
        if (!cancelled) {
          setError('Unable to load world map');
          setIsLoading(false);
        }
      }
    };
    void loadWorldData();
    return () => {
      cancelled = true;
    };
  }, []);

  const renderGlobe = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const radius = size / 2 - 14;
    const centerX = size / 2;
    const centerY = size / 2;

    const projection = d3
      .geoOrthographic()
      .scale(radius)
      .translate([centerX, centerY])
      .rotate(rotationRef.current)
      .clipAngle(90);

    const path = d3.geoPath(projection, ctx);

    ctx.clearRect(0, 0, size, size);

    // Ocean sphere — Attendly warm muted canvas
    const oceanGrad = ctx.createRadialGradient(
      centerX - radius * 0.28,
      centerY - radius * 0.28,
      radius * 0.1,
      centerX,
      centerY,
      radius,
    );
    oceanGrad.addColorStop(0, '#FFFFFF');
    oceanGrad.addColorStop(1, '#EBE9DF');

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = oceanGrad;
    ctx.fill();

    // Subtle forest rim
    ctx.strokeStyle = 'rgba(15, 61, 30, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Graticule lines
    if (showGraticules) {
      const graticule = d3.geoGraticule10();
      ctx.beginPath();
      path(graticule as GeoPermissibleObjects);
      ctx.strokeStyle = 'rgba(15, 61, 30, 0.08)';
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }

    // Countries
    if (countries.length > 0) {
      ctx.beginPath();
      for (const country of countries) {
        path(country as GeoPermissibleObjects);
      }
      ctx.fillStyle = '#D7DFCF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 61, 30, 0.22)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }

    // City markers
    if (showCities) {
      const rot = rotationRef.current;
      const centerGeo: [number, number] = [-rot[0], -rot[1]];

      for (const city of CITIES) {
        const dist = d3.geoDistance(city.coordinates, centerGeo);
        if (dist > Math.PI / 2) continue;

        const projected = projection(city.coordinates);
        if (!projected) continue;

        const [px, py] = projected;
        const isCurrent = city.name === currentCity;

        if (isCurrent) {
          // Outer lime halo
          ctx.beginPath();
          ctx.arc(px, py, 10, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(214, 242, 107, 0.45)';
          ctx.fill();

          // Forest ring
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fillStyle = '#0F3D1E';
          ctx.fill();

          // Inner lime core
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#D6F26B';
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, city.major ? 3.5 : 2.5, 0, Math.PI * 2);
          ctx.fillStyle = city.major
            ? 'rgba(15, 61, 30, 0.78)'
            : 'rgba(15, 61, 30, 0.42)';
          ctx.fill();
        }
      }
    }
  }, [countries, currentCity, showCities, showGraticules, size]);

  useEffect(() => {
    let lastTime = performance.now();
    const animate = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (!isDraggingRef.current && autoRotateSpeed > 0) {
        rotationRef.current = [
          rotationRef.current[0] - autoRotateSpeed * dt * 20,
          rotationRef.current[1],
        ];
      }
      renderGlobe();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [autoRotateSpeed, renderGlobe]);

  useEffect(() => {
    const rotateCities = CITIES.filter((c) => c.major);
    const interval = setInterval(() => {
      setCurrentCity((prev) => {
        const idx = rotateCities.findIndex((c) => c.name === prev);
        const nextIdx = (idx + 1) % rotateCities.length;
        const nextCity = rotateCities[nextIdx];
        const nextName = nextCity?.name ?? 'Bengaluru';
        onCityChange?.(nextName);
        return nextName;
      });
    }, 3200);
    return () => clearInterval(interval);
  }, [onCityChange]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    lastMouseRef.current = [e.clientX, e.clientY];
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current || !lastMouseRef.current) return;
    const dx = e.clientX - lastMouseRef.current[0];
    const dy = e.clientY - lastMouseRef.current[1];
    lastMouseRef.current = [e.clientX, e.clientY];
    rotationRef.current = [
      rotationRef.current[0] + dx * 0.4,
      Math.max(-65, Math.min(65, rotationRef.current[1] - dy * 0.4)),
    ];
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = false;
    setIsDragging(false);
    lastMouseRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const activeCity = CITIES.find((c) => c.name === currentCity);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative mx-auto flex w-full max-w-[440px] flex-col items-center',
        className,
      )}
    >
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        {isLoading && (
          <div className="absolute inset-4 animate-pulse rounded-full bg-[var(--bg-muted)]" />
        )}
        {error && (
          <div className="flex h-full w-full items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg-muted)] text-xs text-[var(--ink-2)]">
            {error}
          </div>
        )}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Interactive global scheduling coverage globe"
          className={cn(
            'touch-none select-none',
            isDragging ? 'cursor-grabbing' : 'cursor-grab',
          )}
          style={{ width: size, height: size }}
        />
      </div>

      {/* Live region pill under globe */}
      <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs shadow-sm">
        <span className="h-2 w-2 rounded-full bg-[#0F3D1E] ring-4 ring-[#D6F26B]/60" />
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-2)]">
          Active node:
        </span>
        <span className="font-semibold text-[var(--ink)]">{currentCity}</span>
        {activeCity && (
          <span className="rounded-md bg-[#D6F26B]/45 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#0F3D1E]">
            {activeCity.region}
          </span>
        )}
      </div>
    </div>
  );
};

interface ContactLink {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  href: string;
  actionLabel: string;
}

const CONTACT_LINKS: ContactLink[] = [
  {
    icon: Mail,
    title: 'Email Support',
    description:
      'Questions about a booking, security deposit, or listing verification? We reply within one business day.',
    href: 'mailto:support@rentlo.app',
    actionLabel: 'support@rentlo.app',
  },
  {
    icon: Phone,
    title: 'Fleet & Gear Studios',
    description:
      'Managing 20+ rental items or a local camera/equipment house? Let us help you onboard.',
    href: 'mailto:partners@rentlo.app',
    actionLabel: 'partners@rentlo.app',
  },
  {
    icon: Headphones,
    title: 'Trust & Safety Desk',
    description:
      'Monday – Saturday, 9:00 AM to 7:00 PM IST. Fast dispute resolution for renters and owners.',
    href: 'mailto:safety@rentlo.app',
    actionLabel: 'safety@rentlo.app',
  },
];

export interface ContactWithGlobeProps {
  className?: string | undefined;
}

export function ContactWithGlobe({ className }: ContactWithGlobeProps) {
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        (process.env.NODE_ENV === 'production'
          ? 'https://rentlo-backend-omega.vercel.app/api'
          : 'http://localhost:5000/api');
      if (apiUrl) {
        await fetch(`${apiUrl}/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            businessName: businessName.trim(),
            email: email.trim(),
            message: message.trim(),
          }),
        }).catch(() => {});
      }
      setSubmitted(true);
      setName('');
      setBusinessName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send your message. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className={cn(
        'relative overflow-hidden bg-[var(--bg-app)] py-12 md:py-20',
        className,
      )}
    >
      <DottedGridBackground />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        {/* Top split: Hero copy + Form card on left, Interactive Globe on right */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: smoothEase }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg-surface)] px-3.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-[#D6F26B] ring-2 ring-[#0F3D1E]" />
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#0F3D1E]">
                Contact Rentlo
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
              Talk to the team behind{' '}
              <span className="text-[#0F3D1E] underline decoration-[#D6F26B] decoration-4 underline-offset-4">
                trusted local rentals
              </span>
              .
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-2)]">
              Whether you are renting camera gear for a weekend shoot, listing
              power tools in your neighborhood, or onboarding a rental studio,
              we will get back to you quickly.
            </p>

            {/* Form Card */}
            <div className="mt-8 rounded-3xl border border-[var(--line)] bg-[var(--bg-surface)] p-6 shadow-[0_18px_50px_rgba(15,61,30,0.06)] sm:p-8">
              {submitted ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6F26B] text-[#0F3D1E]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold text-[var(--ink)]">
                    Message received
                  </h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--ink-2)]">
                    Thanks for reaching out. Our team has logged your inquiry
                    and will reply to your inbox shortly.
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    className="mt-6"
                    onClick={() => setSubmitted(false)}
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--ink-2)]"
                      >
                        Full name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-2)]/60 focus:border-[#0F3D1E] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[#D6F26B]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-business"
                        className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--ink-2)]"
                      >
                        Business name
                      </label>
                      <input
                        id="contact-business"
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Velvet Scissors Studio"
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-2)]/60 focus:border-[#0F3D1E] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[#D6F26B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--ink-2)]"
                    >
                      Work email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@business.com"
                      className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-2)]/60 focus:border-[#0F3D1E] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[#D6F26B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--ink-2)]"
                    >
                      How can we help?
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your rental item, booking question, or studio onboarding..."
                      className="w-full resize-y rounded-xl border border-[var(--line)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-2)]/60 focus:border-[#0F3D1E] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[#D6F26B]"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
                    >
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="font-mono text-[11px] text-[var(--ink-2)]">
                      Avg. response time: &lt; 4 hrs
                    </span>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D1E] px-5 py-2.5 text-sm font-semibold text-[#D6F26B] transition hover:bg-[#145028] disabled:opacity-60"
                    >
                      {submitting ? 'Sending...' : 'Send message'}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>

          {/* Right Column — Interactive Globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1, ease: smoothEase }}
            className="flex flex-col items-center justify-center lg:col-span-6"
          >
            <div className="w-full rounded-3xl border border-[var(--line)] bg-[var(--bg-surface)]/85 p-6 backdrop-blur-sm sm:p-8">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-2)]">
                  Timezone-safe scheduling
                </span>
                <span className="rounded-full bg-[#D6F26B]/50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0F3D1E]">
                  DRAG TO ROTATE
                </span>
              </div>
              <Globe />
            </div>
          </motion.div>
        </div>

        <Separator className="my-12 md:my-16" />

        {/* Bottom 3-column contact channels */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: smoothEase }}
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {CONTACT_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--bg-surface)] p-6 transition hover:-translate-y-0.5 hover:border-[#0F3D1E]/35 hover:shadow-[0_12px_30px_rgba(15,61,30,0.06)]"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6F26B]/55 text-[#0F3D1E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                    {item.description}
                  </p>
                </div>
                <a
                  href={item.href}
                  className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0F3D1E] transition group-hover:gap-2"
                >
                  {item.actionLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

import React, { forwardRef, memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ShieldCheck, Trophy, Star } from 'lucide-react';

const vertexShaderSource = `#version 300 es
precision mediump float;

layout(location = 0) in vec4 a_position;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

void main() {
  gl_Position = a_position;
}`;

const ditheringFragmentShader = `#version 300 es
precision mediump float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

uniform float u_pxSize;
uniform vec4 u_colorBack;
uniform vec4 u_colorFront;
uniform float u_shape;
uniform float u_type;

out vec4 fragColor;

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float hash21(vec2 p) {
  p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}

void main() {
  float t = .5 * u_time;
  float pxSize = u_pxSize * u_pixelRatio;
  vec2 pxSizeUV = gl_FragCoord.xy - .5 * u_resolution;
  pxSizeUV /= pxSize;
  vec2 canvasPixelizedUV = (floor(pxSizeUV) + .5) * pxSize;
  vec2 normalizedUV = canvasPixelizedUV / u_resolution;
  vec2 shapeUV = normalizedUV * 3.0;

  for (float i = 1.0; i < 6.0; i++) {
    shapeUV.x += 0.6 / i * cos(i * 2.5 * shapeUV.y + t);
    shapeUV.y += 0.6 / i * cos(i * 1.5 * shapeUV.x + t);
  }
  float shape = .15 / max(0.001, abs(sin(t - shapeUV.y - shapeUV.x)));
  shape = smoothstep(0.02, 1.0, shape);

  float dithering = step(hash21(canvasPixelizedUV), shape) - .5;
  float res = step(.5, shape + dithering);

  vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
  float fgOpacity = u_colorFront.a;
  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  float bgOpacity = u_colorBack.a;

  vec3 color = fgColor * res + bgColor * (1.0 - fgOpacity * res);
  float opacity = fgOpacity * res + bgOpacity * (1.0 - fgOpacity * res);
  fragColor = vec4(color, opacity);
}`;

function hexToRgba(hex) {
  let h = String(hex || '#000000').replace(/^#/, '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length === 6) h += 'ff';
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
    parseInt(h.slice(6, 8), 16) / 255,
  ];
}

function createProgram(gl, vsSrc, fsSrc) {
  const compile = (type, src) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

const Dithering = memo(function Dithering({
  colorBack = '#DBFA52',
  colorFront = '#111311',
  size = 1.2,
  speed = 0.35,
  style,
}) {
  const divRef = useRef(null);

  useEffect(() => {
    const el = divRef.current;
    if (!el) return;
    const canvas = document.createElement('canvas');
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    el.prepend(canvas);

    const gl = canvas.getContext('webgl2');
    if (!gl) return () => canvas.remove();

    const program = createProgram(gl, vertexShaderSource, ditheringFragmentShader);
    if (!program) return () => canvas.remove();

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const locs = {
      u_time: gl.getUniformLocation(program, 'u_time'),
      u_resolution: gl.getUniformLocation(program, 'u_resolution'),
      u_pixelRatio: gl.getUniformLocation(program, 'u_pixelRatio'),
      u_pxSize: gl.getUniformLocation(program, 'u_pxSize'),
      u_colorBack: gl.getUniformLocation(program, 'u_colorBack'),
      u_colorFront: gl.getUniformLocation(program, 'u_colorFront'),
    };

    let raf = 0;
    let frame = 0;
    let last = performance.now();

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(el.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(el.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const render = (now) => {
      const dt = now - last;
      last = now;
      frame += dt * speed;
      gl.useProgram(program);
      gl.uniform1f(locs.u_time, frame * 1e-3);
      gl.uniform2f(locs.u_resolution, canvas.width, canvas.height);
      gl.uniform1f(locs.u_pixelRatio, Math.min(2, window.devicePixelRatio || 1));
      gl.uniform1f(locs.u_pxSize, size);
      gl.uniform4fv(locs.u_colorBack, hexToRgba(colorBack));
      gl.uniform4fv(locs.u_colorFront, hexToRgba(colorFront));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (speed > 0) raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteProgram(program);
      canvas.remove();
    };
  }, [colorBack, colorFront, size, speed]);

  return <div ref={divRef} style={{ position: 'absolute', inset: 0, ...style }} />;
});

const REF = 741;
export const TICKET_GEOMETRY = {
  aspect: 741 / 425,
  cornerRadius: 25 / REF,
  notchRadius: 21 / REF,
  perforation: 562 / REF,
};

export const TICKET_LAYOUT = {
  padding: 57 / REF,
  labelTop: 58 / REF,
  labelSize: 19.72 / REF,
  labelLead: 28 / REF,
  labelTracking: 0.016,
  nameTop: 185 / REF,
  nameSize: 64.79 / REF,
  nameLead: 65 / REF,
  nameTracking: -0.01,
  footerTop: 348 / REF,
  footerSize: 19.72 / REF,
  footerTracking: 0.016,
  stubSize: 67.61 / REF,
  stubTracking: 0,
  stubOpacity: 0.9,
  watermarkSize: 144 / REF,
  watermarkOpacity: 0.25,
  watermarkColor: '#111311',
  inkColor: '#111311',
};

export function ticketClipPath(width, height, geometry = TICKET_GEOMETRY) {
  const r = geometry.cornerRadius * width;
  const n = geometry.notchRadius * width;
  const p = geometry.perforation * width;
  return [
    `M ${r} 0`,
    `L ${p - n} 0`,
    `A ${n} ${n} 0 0 0 ${p + n} 0`,
    `L ${width - r} 0`,
    `A ${r} ${r} 0 0 0 ${width} ${r}`,
    `L ${width} ${height - r}`,
    `A ${r} ${r} 0 0 0 ${width - r} ${height}`,
    `L ${p + n} ${height}`,
    `A ${n} ${n} 0 0 0 ${p - n} ${height}`,
    `L ${r} ${height}`,
    `A ${r} ${r} 0 0 0 0 ${height - r}`,
    `L 0 ${r}`,
    `A ${r} ${r} 0 0 0 ${r} 0`,
    'Z',
  ].join(' ');
}

function splitName(name, max = 3) {
  const clean = String(name || '').trim().replace(/\s+/g, ' ').toUpperCase();
  if (!clean) return [];
  const lines = [];
  for (const word of clean.split(' ')) {
    if (lines.length < max) lines.push(word);
    else lines[lines.length - 1] = `${lines[lines.length - 1]} ${word}`;
  }
  return lines;
}

function fitScale(lines, opts) {
  if (lines.length === 0) return 1;
  const { availableWidth, availableHeight, fontSize, lineHeight, tracking } = opts;
  if (fontSize <= 0 || availableWidth <= 0) return 1;
  const longest = Math.max(...lines.map((l) => l.length));
  const charWidth = (0.6 + tracking) * fontSize;
  const block = lines.length * lineHeight;
  return Math.max(
    0.05,
    Math.min(
      1,
      charWidth > 0 ? availableWidth / (longest * charWidth) : 1,
      block > 0 && availableHeight > 0 ? availableHeight / block : 1
    )
  );
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false
  );
}

export function TicketCard({
  name = 'Rentlo Member',
  avatar,
  email,
  userCode,
  verified = true,
  points = 0,
  rating = 5.0,
  address,
  venue,
  stubText = 'RENTLO.',
  watermark = '2026',
  width = REF,
  geometry = TICKET_GEOMETRY,
  layout = TICKET_LAYOUT,
  colorBack = '#DBFA52',
  colorFront = '#CEE842',
  className = '',
}) {
  const height = width / geometry.aspect;
  const perfX = geometry.perforation * width;
  const stubWidth = width - perfX;
  const reduced = usePrefersReducedMotion();
  const displayName = String(name || 'Rentlo Member').toUpperCase();
  const lines = splitName(displayName);
  const scale = fitScale(lines, {
    availableWidth: perfX - layout.padding * width * 2.1,
    availableHeight: height * 0.34,
    fontSize: layout.nameSize * width * 0.92,
    lineHeight: layout.nameLead * width * 0.92,
    tracking: layout.nameTracking,
  });

  const isImageAvatar =
    typeof avatar === 'string' &&
    (avatar.startsWith('http') || avatar.startsWith('data:'));
  const displayAddress = address || venue || 'India';
  const pad = Math.max(12, layout.padding * width * 0.85);
  const avatarSize = Math.max(32, Math.round(width * 0.082));

  return (
    <div
      className={`relative select-none overflow-hidden ${className}`}
      style={{ width, height, clipPath: `path('${ticketClipPath(width, height, geometry)}')` }}
    >
      <div className="absolute inset-0" style={{ background: colorBack }} />
      <div className="absolute inset-0 opacity-35 pointer-events-none">
        <Dithering
          colorBack={colorBack}
          colorFront={colorFront}
          size={1.4}
          speed={reduced ? 0 : 0.28}
          style={{ width, height }}
        />
      </div>

      {/* Perforation line */}
      <div
        className="absolute top-0 bottom-0"
        style={{
          left: perfX,
          width: Math.max(1, 0.0022 * width),
          backgroundImage: `repeating-linear-gradient(to bottom, ${layout.inkColor}55 0 ${0.012 * width}px, transparent ${0.012 * width}px ${0.024 * width}px)`,
        }}
      />

      {/* Subtle Watermark on Stub */}
      <div
        className="pointer-events-none absolute grid place-items-center font-black tabular-nums"
        style={{
          left: perfX,
          top: 0,
          width: stubWidth,
          height,
          color: layout.watermarkColor,
          opacity: 0.14,
        }}
      >
        <span
          style={{
            writingMode: 'vertical-rl',
            fontSize: layout.watermarkSize * width * 0.9,
            lineHeight: 1,
            letterSpacing: '-0.04em',
          }}
        >
          {watermark}
        </span>
      </div>

      {/* Left Main Ticket Content (Strictly bounded to perfX) */}
      <div
        className="absolute top-0 left-0 bottom-0 flex flex-col justify-between overflow-hidden"
        style={{
          width: perfX,
          padding: `${pad * 0.9}px ${pad}px`,
          color: layout.inkColor,
        }}
      >
        {/* Top-left: User Avatar + Name + Email */}
        <div className="flex items-center gap-2.5 min-w-0">
          {isImageAvatar ? (
            <img
              src={avatar}
              alt={name}
              style={{ width: avatarSize, height: avatarSize }}
              className="rounded-full object-cover border-2 border-[#111311] shrink-0"
            />
          ) : (
            <span
              style={{
                width: avatarSize,
                height: avatarSize,
                fontSize: Math.max(11, avatarSize * 0.36),
              }}
              className="inline-flex items-center justify-center rounded-full bg-[#111311] text-[#DBFA52] font-extrabold shrink-0"
            >
              {String(name || 'U').slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 min-w-0">
              <span
                className="font-extrabold truncate"
                style={{ fontSize: Math.max(11, width * 0.026) }}
              >
                {name}
              </span>
              {verified && (
                <ShieldCheck
                  size={Math.max(11, Math.round(width * 0.025))}
                  className="shrink-0 text-[#111311]"
                />
              )}
              {userCode && (
                <span
                  className="ml-1 rounded-full bg-[#111311]/12 px-1.5 py-0.5 font-mono font-bold shrink-0 hidden sm:inline-block"
                  style={{ fontSize: Math.max(8, width * 0.016) }}
                >
                  {userCode}
                </span>
              )}
            </div>
            {email && (
              <p
                className="truncate font-semibold opacity-75"
                style={{ fontSize: Math.max(9.5, width * 0.02) }}
              >
                {email}
              </p>
            )}
          </div>
        </div>

        {/* Middle: Large Bold Name ("Bade shabdo main") */}
        <div
          className="font-black uppercase tracking-tight overflow-hidden"
          style={{
            fontSize: layout.nameSize * width * 0.92 * scale,
            lineHeight: `${layout.nameLead * width * 0.92 * scale}px`,
            letterSpacing: `${layout.nameTracking}em`,
          }}
        >
          {lines.map((line, i) => (
            <div key={i} className="truncate">
              {line}
            </div>
          ))}
        </div>

        {/* Bottom: Address */}
        <div
          className="font-bold uppercase leading-tight line-clamp-2 break-words opacity-85"
          style={{
            fontSize: Math.max(8.5, width * 0.018),
            letterSpacing: '0.03em',
          }}
        >
          {displayAddress}
        </div>
      </div>

      {/* Right Stub: RENTLO. + Points Earned + Stars */}
      <div
        className="absolute top-0 bottom-0 flex flex-col items-center justify-between overflow-hidden"
        style={{
          left: perfX,
          width: stubWidth,
          padding: `${pad * 0.9}px ${Math.max(4, width * 0.012)}px`,
          color: layout.inkColor,
        }}
      >
        <span
          className="font-black tracking-tight uppercase text-center"
          style={{ fontSize: Math.max(10, width * 0.026) }}
        >
          {stubText}
        </span>

        <div className="flex flex-col items-center gap-1.5 w-full">
          <span
            className="inline-flex items-center justify-center gap-1 rounded-full bg-[#111311] text-[#DBFA52] font-extrabold whitespace-nowrap"
            style={{
              fontSize: Math.max(9, width * 0.02),
              padding: `${Math.max(3, width * 0.008)}px ${Math.max(6, width * 0.016)}px`,
            }}
          >
            <Trophy size={Math.max(9, Math.round(width * 0.02))} />
            {points} pts
          </span>
          <span
            className="inline-flex items-center justify-center gap-1 rounded-full bg-[#111311]/12 text-[#111311] font-extrabold whitespace-nowrap"
            style={{
              fontSize: Math.max(9, width * 0.02),
              padding: `${Math.max(3, width * 0.008)}px ${Math.max(6, width * 0.016)}px`,
            }}
          >
            <Star size={Math.max(9, Math.round(width * 0.02))} className="fill-[#111311]" />
            {Number(rating || 5.0).toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  );
}

let gyroPermissionGranted = false;

export function TiltCard({ children, clipPath, maxTilt = 20, scale = 1.03, glare = 0.4, className = '' }) {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  const targetRef = useRef({ dx: 0, dy: 0, active: false });
  const currentRef = useRef({ dx: 0, dy: 0 });
  const rafRef = useRef(null);

  // Smooth physics loop: continuous ambient float + gyro/pointer tilt + shiny glare immediately on load
  useEffect(() => {
    let running = true;
    const start = performance.now();
    const tick = (now) => {
      if (!running) return;
      const t = targetRef.current;
      const c = currentRef.current;

      // Subtle continuous idle float when no active gyro/pointer input so card is always alive
      const elapsed = (now - start) * 0.0014;
      const idleDx = Math.sin(elapsed) * 0.28;
      const idleDy = Math.cos(elapsed * 0.85) * 0.22;
      const goalDx = t.active ? t.dx : idleDx;
      const goalDy = t.active ? t.dy : idleDy;

      c.dx += (goalDx - c.dx) * 0.14;
      c.dy += (goalDy - c.dy) * 0.14;

      const el = cardRef.current;
      if (el) {
        const s = t.active ? scale : 1;
        el.style.transform = `perspective(900px) translate3d(${(c.dx * 10).toFixed(1)}px, ${(c.dy * 8).toFixed(1)}px, 0) rotateX(${(-c.dy * maxTilt).toFixed(2)}deg) rotateY(${(c.dx * maxTilt).toFixed(2)}deg) scale(${s})`;
      }

      if (glareRef.current) {
        const gx = (c.dx * 0.5 + 0.5) * 100;
        const gy = (c.dy * 0.5 + 0.5) * 100;
        const angle = 115 + c.dx * 40;
        glareRef.current.style.background = `
          radial-gradient(48% 62% at ${gx}% ${gy}%, rgba(255,255,255,${glare}) 0%, rgba(255,255,255,0) 70%),
          linear-gradient(${angle}deg, transparent 20%, rgba(255,255,255,0.32) 48%, rgba(255,255,255,0.08) 55%, transparent 74%)
        `;
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [maxTilt, scale, glare]);

  // Mobile gyroscope listener: active immediately on Android, and unlocks on first touch anywhere on iOS
  useEffect(() => {
    const handleOrientation = (e) => {
      if (e.gamma == null || e.beta == null) return;
      const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
      const dx = clamp(-e.gamma / 18, -1, 1);
      const dy = clamp((e.beta - 42) / 20, -1, 1);
      targetRef.current = { dx, dy, active: true };
    };

    const needsPermission =
      typeof window !== 'undefined' &&
      'DeviceOrientationEvent' in window &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function';

    if (
      typeof window !== 'undefined' &&
      'DeviceOrientationEvent' in window &&
      (!needsPermission || gyroPermissionGranted)
    ) {
      window.addEventListener('deviceorientation', handleOrientation);
    }

    const unlockIos = async () => {
      if (!needsPermission || gyroPermissionGranted) return;
      try {
        const perm = await window.DeviceOrientationEvent.requestPermission();
        if (perm === 'granted') {
          gyroPermissionGranted = true;
          window.addEventListener('deviceorientation', handleOrientation);
        }
      } catch {
        // Ignore if user declines motion access
      }
    };

    if (needsPermission && !gyroPermissionGranted) {
      window.addEventListener('touchstart', unlockIos, { once: true, passive: true });
      window.addEventListener('pointerdown', unlockIos, { once: true, passive: true });
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('touchstart', unlockIos);
      window.removeEventListener('pointerdown', unlockIos);
    };
  }, []);

  const requestGyroOnTap = useCallback(() => {}, []);

  const onMove = useCallback((e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    targetRef.current = { dx, dy, active: true };
  }, []);

  const onLeave = useCallback(() => {
    targetRef.current = { dx: 0, dy: 0, active: false };
  }, []);

  return (
    <div
      ref={cardRef}
      onClick={requestGyroOnTap}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative w-fit will-change-transform ${className}`}
      style={{
        transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)',
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
      {glare > 0 && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={{ clipPath }}
        />
      )}
    </div>
  );
}

export default function AdmitOneTicket({ tilt = true, ...props }) {
  const containerRef = useRef(null);
  const [measuredWidth, setMeasuredWidth] = useState(520);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setMeasuredWidth(Math.min(580, el.clientWidth));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const width = props.width || measuredWidth;
  const clip = `path('${ticketClipPath(width, width / TICKET_GEOMETRY.aspect, TICKET_GEOMETRY)}')`;

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      {tilt === false ? (
        <TicketCard {...props} width={width} />
      ) : (
        <TiltCard clipPath={clip}>
          <TicketCard {...props} width={width} />
        </TiltCard>
      )}
    </div>
  );
}

/**
 * MONAI deck kit: brand tokens, fonts and motion CSS, transitions, helpers, and the components every deck
 * shares. tools/assemble.py pastes this file (minus this header) at the top of every generated deck.
 * Imported from slides/monai-workshop/index.tsx at v1.0.0 (50580e4).
 */
import {
  type DesignSystem,
  MorphElement,
  type Page,
  type SlideMeta,
  type SlideTransition,
  Step,
  Steps,
  useIsActivePage,
  useSlidePageNumber,
} from '@open-slide/core';
import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';

import atkinson400 from '@assets/fonts/atkinson-400.woff2';
import atkinson400i from '@assets/fonts/atkinson-400-italic.woff2';
import atkinson700 from '@assets/fonts/atkinson-700.woff2';
import jetbrainsMono from '@assets/fonts/jetbrains-mono.woff2';
import logoWhite from '@assets/brand/monai-logo-white.svg';
import logoColor from '@assets/brand/monai-logo-color.svg';
import imgCoverCt from '@assets/gen/cover-ct-coronal.png';
import imgCoverSeg from '@assets/gen/cover-ct-coronal-seg.png';

const SEG_CAPTION = 'NV-Segment-CT in automatic mode (117 classes) on MSD Task09 case spleen_53 (CC-BY-SA 4.0). About 9\u00a0s per CT on one RTX PRO 6000.';
const GEN_CAPTION = 'Left: synthetic CT from NV-Generate-CT (rflow-ct, 30 steps, 41\u00a0s on one RTX PRO 6000). Right: the anatomy mask it was generated from.';

// ════════════════════════════════════════════════════════════════════════════
// Tokens
// ════════════════════════════════════════════════════════════════════════════

export const design: DesignSystem = {
  palette: { bg: '#FFFFFF', text: '#0E1726', accent: '#05789E' },
  fonts: {
    display: '"Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", sans-serif',
    body: '"Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", sans-serif',
  },
  typeScale: { hero: 148, body: 32 },
  radius: 18,
};

// MONAI brand colours (project-monai.github.io tailwind config) + neutrals.
const C = {
  blue: '#05789E', // brand default
  blueDark: '#046483',
  deep: '#033F54',
  navy: '#0B1120', // surface-dark (code, terminals)
  navy2: '#131C31',
  teal: '#00C0B5', // brand primary
  tealText: '#007E76', // accessible teal for small text on white
  tealSoft: '#98D9D5', // logo light teal
  tealMid: '#5DC1B7', // logo teal
  indigo: '#3E5CAD',
  light: '#E6F3F7',
  panel: '#F3F7F9',
  rule: '#D8E3EA',
  ink: '#0E1726',
  soft: '#334155',
  muted: '#5B6B7F',
  dim: '#94A3B8',
  white: '#FFFFFF',
  amber: '#F2A93B',
  coral: '#E5484D',
  violet: '#8B6CEF',
};

const MONO = '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const RETRIEVED = 'Sept 29, 2026';

// ════════════════════════════════════════════════════════════════════════════
// Fonts + motion CSS - injected once at module level (create-or-update so HMR
// picks up edits). Everything is prefixed `mw-` to stay out of the app's way.
// ════════════════════════════════════════════════════════════════════════════

const CSS = `
@font-face { font-family: 'Atkinson Hyperlegible'; font-weight: 400; font-style: normal; font-display: block; src: url(${atkinson400}) format('woff2'); }
@font-face { font-family: 'Atkinson Hyperlegible'; font-weight: 400; font-style: italic; font-display: block; src: url(${atkinson400i}) format('woff2'); }
@font-face { font-family: 'Atkinson Hyperlegible'; font-weight: 700; font-style: normal; font-display: block; src: url(${atkinson700}) format('woff2'); }
@font-face { font-family: 'JetBrains Mono'; font-weight: 100 800; font-style: normal; font-display: block; src: url(${jetbrainsMono}) format('woff2'); }

.mw-a { animation-timing-function: ${EASE}; animation-fill-mode: both; }
.mw-loop { animation-iteration-count: infinite; }
[data-still] .mw-a, [data-still] .mw-loop { animation: none !important; }
[data-still] .mw-hide-still { display: none !important; }
@media (prefers-reduced-motion: reduce) { .mw-a, .mw-loop { animation: none !important; } }

@keyframes mw-rise   { from { opacity: 0; transform: translateY(22px); } }
@keyframes mw-rise-s { from { opacity: 0; transform: translateY(10px); } }
@keyframes mw-fade   { from { opacity: 0; } }
@keyframes mw-pop    { from { opacity: 0; transform: scale(0.92); } }
@keyframes mw-left   { from { opacity: 0; transform: translateX(-28px); } }
@keyframes mw-right  { from { opacity: 0; transform: translateX(28px); } }
@keyframes mw-grow-x { from { transform: scaleX(0); } }
@keyframes mw-grow-y { from { transform: scaleY(0); } }
@keyframes mw-draw   { from { stroke-dashoffset: var(--mw-len, 2000); } }
@keyframes mw-spin   { to { transform: rotate(360deg); } }
@keyframes mw-spin-r { to { transform: rotate(-360deg); } }
@keyframes mw-float  { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(var(--mw-dx, 0px), var(--mw-dy, -12px)); } }
@keyframes mw-pulse  { 0% { transform: scale(1); opacity: 0.55; } 100% { transform: scale(2.6); opacity: 0; } }
@keyframes mw-blink  { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes mw-type   { from { width: 0; } }
@keyframes mw-march  { to { stroke-dashoffset: -48; } }
@keyframes mw-window { 0%, 10% { transform: translate(0, 0); } 17%, 27% { transform: translate(66px, 0); } 34%, 44% { transform: translate(132px, 0); } 51%, 61% { transform: translate(0, 70px); } 68%, 78% { transform: translate(66px, 70px); } 85%, 95% { transform: translate(132px, 70px); } 100% { transform: translate(0, 0); } }
@keyframes mw-reveal { 0% { clip-path: inset(0 0 100% 0); opacity: 1; } 38% { clip-path: inset(0 0 0 0); opacity: 1; } 82% { clip-path: inset(0 0 0 0); opacity: 1; } 94% { clip-path: inset(0 0 0 0); opacity: 0; } 100% { clip-path: inset(0 0 100% 0); opacity: 0; } }
@keyframes mw-scanline { 0% { top: 0%; opacity: 0; } 3% { opacity: 1; } 38% { top: 100%; opacity: 1; } 42% { top: 100%; opacity: 0; } 100% { top: 100%; opacity: 0; } }
@keyframes mw-ring { 0% { transform: scale(1); opacity: 0.9; } 16% { transform: scale(1.55); opacity: 0; } 100% { transform: scale(1.55); opacity: 0; } }
@keyframes mw-move   { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes mw-scan   { 0% { transform: translateY(0); opacity: 0; } 8% { opacity: 1; } 92% { opacity: 1; } 100% { transform: translateY(var(--mw-scan, 900px)); opacity: 0; } }
@keyframes mw-glow   { 0%, 100% { opacity: 0.35; } 50% { opacity: 0.9; } }
@keyframes mw-orbit  { from { transform: rotate(0deg) translateX(var(--mw-r, 200px)) rotate(0deg); } to { transform: rotate(360deg) translateX(var(--mw-r, 200px)) rotate(-360deg); } }
`;
const STYLE_ID = 'osd-styles-monai-workshop';
if (typeof document !== 'undefined') {
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  if (style.textContent !== CSS) style.textContent = CSS;
}

// ════════════════════════════════════════════════════════════════════════════
// Transitions - one DNA (hold the outgoing page, fade the incoming one in).
// ════════════════════════════════════════════════════════════════════════════

const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';
const HOLD: Keyframe[] = [{ opacity: 1 }, { opacity: 1 }];

// RISE - house default.
export const transition: SlideTransition = {
  duration: 260,
  exit: { duration: 260, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 260,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

// SETTLE - cover + closing.
const settle: SlideTransition = {
  duration: 280,
  exit: { duration: 280, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 280,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' },
      { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
    ],
  },
};

// BLOOM - chapter dividers.
const bloom: SlideTransition = {
  duration: 240,
  exit: { duration: 240, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 240,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'scale(0.97)' },
      { opacity: 1, transform: 'scale(1)' },
    ],
  },
};

// MORPH - shared-element moves (ecosystem → workflow, walkthrough progress).
const MORPH_MS = 760;
const morph: SlideTransition = {
  duration: 280,
  exit: { duration: 300, easing: EASE_IN, keyframes: HOLD },
  enter: { duration: 300, easing: EASE_OUT, keyframes: [{ opacity: 0 }, { opacity: 1 }] },
  morph: { duration: MORPH_MS, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
};

// ════════════════════════════════════════════════════════════════════════════
// Helpers
// ════════════════════════════════════════════════════════════════════════════

const fmtCompact = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}K` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : `${n}`;
const fmtInt = (n: number) => n.toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtMonth = (ym: string) => MONTHS[Number(ym.slice(5, 7)) - 1];
const fmtDate = (iso: string) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}, ${iso.slice(0, 4)}`;
const fmtMonthYear = (iso: string) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

/** Deterministic PRNG so decorative layouts are identical in every render. */
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** Count up to `to` while the page is the one being presented; settled otherwise. */
const useCountUp = (to: number, ms = 1400, delay = 0) => {
  const active = useIsActivePage();
  const [v, setV] = useState(active ? 0 : to);
  useEffect(() => {
    if (!active) {
      setV(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      setV(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, to, ms, delay]);
  return v;
};

// ════════════════════════════════════════════════════════════════════════════
// Primitives
// ════════════════════════════════════════════════════════════════════════════

type AnimName = 'rise' | 'rise-s' | 'fade' | 'pop' | 'left' | 'right' | 'grow-x' | 'grow-y';

/** Entrance-animated block. Settles instantly outside the active page. */
const A = ({
  children,
  k = 'rise',
  d = 0,
  dur = 700,
  style,
}: {
  children?: ReactNode;
  k?: AnimName;
  d?: number;
  dur?: number;
  style?: CSSProperties;
}) => (
  <div
    className="mw-a"
    style={{ animationName: `mw-${k}`, animationDelay: `${d}ms`, animationDuration: `${dur}ms`, ...style }}
  >
    {children}
  </div>
);

/** Page shell: canvas fill, brand edge, footer with live page number. */
const Frame = ({
  children,
  chapter,
  tone = 'light',
  edge = true,
}: {
  children: ReactNode;
  chapter?: string;
  tone?: 'light' | 'tint' | 'dark' | 'brand';
  edge?: boolean;
}) => {
  const active = useIsActivePage();
  const bg =
    tone === 'dark'
      ? C.navy
      : tone === 'brand'
        ? `linear-gradient(135deg, ${C.deep} 0%, ${C.blueDark} 38%, ${C.blue} 72%, #0A9C98 100%)`
        : tone === 'tint'
          ? C.panel
          : 'var(--osd-bg)';
  const onDark = tone === 'dark' || tone === 'brand';
  return (
    <div
      data-still={active ? undefined : ''}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: bg,
        color: onDark ? C.white : 'var(--osd-text)',
        fontFamily: 'var(--osd-font-body)',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      {edge && !onDark && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 12,
            background: `linear-gradient(180deg, ${C.teal}, ${C.blue})`,
          }}
        />
      )}
      {children}
      {chapter !== undefined && <Footer chapter={chapter} onDark={onDark} />}
    </div>
  );
};

const Footer = ({ chapter: pageChapter, onDark }: { chapter: string; onDark: boolean }) => {
  const { current, total } = useSlidePageNumber();
  // A deck can relabel chapters (recipe `chapters`, written as DECK_CHAPTERS by tools/assemble.py).
  const chapter = DECK_CHAPTERS[current - 1] ?? pageChapter;
  const col = onDark ? 'rgba(255,255,255,0.72)' : C.muted;
  return (
    <div
      style={{
        position: 'absolute',
        left: 120,
        right: 120,
        bottom: 34,
        display: 'flex',
        alignItems: 'center',
        gap: 28,
        fontSize: 20,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color: col,
      }}
    >
      <img src={onDark ? logoWhite : logoColor} alt="MONAI" style={{ height: 26 }} />
      <span style={{ width: 1, height: 22, background: onDark ? 'rgba(255,255,255,0.35)' : C.rule }} />
      <span>Medical Open Network for AI</span>
      <span style={{ flex: 1 }} />
      {chapter && (
        <span style={{ color: onDark ? C.tealSoft : C.tealText, fontWeight: 700 }}>
          {DECK_CHAPTER_NUMBERS ? chapter : chapter.replace(/^\d+ · /, '')}
        </span>
      )}
      <span style={{ fontFamily: MONO, letterSpacing: 0, fontSize: 20 }}>
        {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
};

/** Eyebrow + title + optional subtitle, top-left. */
const Header = ({
  eyebrow,
  title,
  sub,
  onDark = false,
  width = 1640,
}: {
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  onDark?: boolean;
  width?: number;
}) => (
  <div style={{ position: 'absolute', left: 120, top: 76, width }}>
    <A k="left" dur={600}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: onDark ? C.teal : C.tealText,
        }}
      >
        <span style={{ width: 36, height: 4, borderRadius: 2, background: onDark ? C.teal : C.teal }} />
        {eyebrow}
      </div>
    </A>
    <A d={80} dur={700}>
      <h2
        style={{
          margin: '16px 0 0',
          fontFamily: 'var(--osd-font-display)',
          fontSize: 60,
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: '-0.015em',
          color: onDark ? C.white : C.ink,
        }}
      >
        {title}
      </h2>
    </A>
    {sub && (
      <A d={160} dur={700}>
        <p style={{ margin: '14px 0 0', fontSize: 29, lineHeight: 1.4, color: onDark ? 'rgba(255,255,255,0.78)' : C.muted }}>
          {sub}
        </p>
      </A>
    )}
  </div>
);

/** Absolute-positioned content box (left/top/width/height in canvas px). */
const Box = ({
  x,
  y,
  w,
  h,
  children,
  style,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  children?: ReactNode;
  style?: CSSProperties;
}) => <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...style }}>{children}</div>;

const Source = ({ children, onDark = false }: { children: ReactNode; onDark?: boolean }) => (
  <div
    style={{
      position: 'absolute',
      left: 120,
      right: 120,
      bottom: 82,
      fontSize: 20,
      lineHeight: 1.4,
      color: onDark ? 'rgba(255,255,255,0.6)' : C.dim,
    }}
  >
    {children}
  </div>
);

const Tag = ({ children, tone = 'teal' }: { children: ReactNode; tone?: 'teal' | 'amber' | 'coral' | 'blue' | 'violet' | 'ghost' }) => {
  const map = {
    teal: [C.light, C.tealText],
    amber: ['#FDF1DE', '#9A5B00'],
    coral: ['#FDE8E8', '#B42318'],
    blue: ['#E3EDFB', '#1F4E9E'],
    violet: ['#EFEAFE', '#5B3FC4'],
    ghost: ['rgba(255,255,255,0.14)', C.white],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '5px 14px',
        borderRadius: 999,
        background: bg,
        color: fg,
        fontSize: 21,
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
};

const Shot = ({
  src,
  w,
  h,
  fit = 'cover',
  caption,
  position = 'center',
  radius = 16,
  dark = false,
}: {
  src: string;
  w: number;
  h: number;
  fit?: 'cover' | 'contain';
  caption?: ReactNode;
  position?: string;
  radius?: number;
  dark?: boolean;
}) => (
  <figure style={{ margin: 0, width: w }}>
    <div
      style={{
        width: w,
        height: h,
        borderRadius: radius,
        overflow: 'hidden',
        background: dark ? '#000' : C.panel,
        boxShadow: '0 1px 2px rgba(14,23,38,0.06), 0 18px 40px -18px rgba(14,23,38,0.35)',
      }}
    >
      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: fit, objectPosition: position, display: 'block' }} />
    </div>
    {caption && <figcaption style={{ marginTop: 12, fontSize: 21, lineHeight: 1.35, color: C.muted }}>{caption}</figcaption>}
  </figure>
);

/** Numbered row used for lists with a mono index. */
const Num = ({ n, title, body, onDark = false }: { n: string; title: ReactNode; body?: ReactNode; onDark?: boolean }) => (
  <div style={{ display: 'flex', gap: 24, alignItems: 'baseline' }}>
    <span style={{ fontFamily: MONO, fontSize: 24, fontWeight: 600, color: onDark ? C.teal : C.tealText, minWidth: 40 }}>{n}</span>
    <div>
      <div style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.25, color: onDark ? C.white : C.ink }}>{title}</div>
      {body && <div style={{ marginTop: 6, fontSize: 25, lineHeight: 1.45, color: onDark ? 'rgba(255,255,255,0.75)' : C.muted }}>{body}</div>}
    </div>
  </div>
);

const Card = ({
  title,
  body,
  kicker,
  accent = C.teal,
  children,
  h,
  pad = 32,
  tone = 'white',
}: {
  title?: ReactNode;
  body?: ReactNode;
  kicker?: ReactNode;
  accent?: string;
  children?: ReactNode;
  h?: number;
  pad?: number;
  tone?: 'white' | 'tint' | 'dark';
}) => (
  <div
    style={{
      height: h,
      boxSizing: 'border-box',
      padding: pad,
      borderRadius: 'var(--osd-radius)',
      background: tone === 'dark' ? C.navy2 : tone === 'tint' ? C.panel : C.white,
      border: tone === 'white' ? `1.5px solid ${C.rule}` : 'none',
      borderTop: `6px solid ${accent}`,
      boxShadow: tone === 'white' ? '0 16px 36px -24px rgba(14,23,38,0.35)' : 'none',
      color: tone === 'dark' ? C.white : C.ink,
    }}
  >
    {kicker && (
      <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: tone === 'dark' ? C.teal : C.tealText, marginBottom: 10 }}>
        {kicker}
      </div>
    )}
    {title && <div style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.2 }}>{title}</div>}
    {body && <div style={{ marginTop: 12, fontSize: 25, lineHeight: 1.45, color: tone === 'dark' ? 'rgba(255,255,255,0.78)' : C.muted }}>{body}</div>}
    {children}
  </div>
);

// ── Code ────────────────────────────────────────────────────────────────────

const PY_KW = new Set([
  'from', 'import', 'def', 'class', 'for', 'in', 'with', 'as', 'return', 'if', 'else', 'elif',
  'True', 'False', 'None', 'and', 'or', 'not', 'lambda', 'self', 'while', 'yield', 'pass',
]);
const CODE = { text: '#DCE7F2', kw: '#5DE0D6', str: '#F6C177', num: '#C4A7E7', fn: '#7CC4FA', com: '#6B7D95', prompt: C.teal, flag: '#A5E3A0', ln: '#5A6E8A' };

/** Tiny Python/shell highlighter - good enough for slides, no dependencies. */
const highlight = (line: string, lang: 'py' | 'sh'): ReactNode[] => {
  const out: ReactNode[] = [];
  const re = /(#.*$)|("[^"]*"|'[^']*')|(\b\d+(?:\.\d+)?(?:e-?\d+)?\b)|((?<=\s)--?[A-Za-z][\w-]*)|([A-Za-z_][\w.]*)(?=\()|([A-Za-z_]\w*)|(\$ )/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const [tok, com, str, num, flag, fn, word, prompt] = m;
    let color: string | undefined;
    if (com) color = CODE.com;
    else if (str) color = CODE.str;
    else if (num) color = CODE.num;
    else if (flag && lang === 'sh') color = CODE.flag;
    else if (fn) color = CODE.fn;
    else if (word && PY_KW.has(word) && lang === 'py') color = CODE.kw;
    else if (prompt) color = CODE.prompt;
    out.push(
      <span key={i++} style={{ color, fontStyle: com ? 'italic' : undefined }}>
        {tok}
      </span>,
    );
    last = m.index + tok.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
};

const CodeBlock = ({
  code,
  lang = 'py',
  title,
  w,
  size = 25,
  hl = [],
  dimOthers = false,
}: {
  code: string;
  lang?: 'py' | 'sh';
  title?: string;
  w: number;
  size?: number;
  hl?: number[];
  dimOthers?: boolean;
}) => {
  const lines = code.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n');
  const digits = String(lines.length).length;
  return (
    <div
      style={{
        width: w,
        borderRadius: 'var(--osd-radius)',
        background: C.navy,
        boxShadow: '0 30px 60px -30px rgba(3,63,84,0.65)',
        overflow: 'hidden',
        fontFamily: MONO,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 22px', background: C.navy2, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FF5F57' }} />
        <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FEBC2E' }} />
        <span style={{ width: 13, height: 13, borderRadius: 7, background: '#28C840' }} />
        {title && <span style={{ marginLeft: 16, fontSize: 19, color: '#8DA2BB' }}>{title}</span>}
      </div>
      <div style={{ padding: '20px 0' }}>
        {lines.map((line, idx) => {
          const on = hl.includes(idx + 1);
          return (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: static code lines
              key={idx}
              style={{
                display: 'flex',
                paddingRight: 28,
                fontSize: size,
                lineHeight: 1.52,
                whiteSpace: 'pre',
                color: CODE.text,
                background: on ? 'rgba(0,192,181,0.13)' : undefined,
                boxShadow: on ? `inset 5px 0 0 ${C.teal}` : undefined,
                opacity: dimOthers && hl.length && !on ? 0.42 : 1,
              }}
            >
              {/* line number, so the presenter can say "line 6" */}
              <span
                aria-hidden
                style={{
                  flex: 'none',
                  boxSizing: 'content-box',
                  width: `${digits}ch`,
                  padding: '0 18px 0 22px',
                  textAlign: 'right',
                  color: on ? C.teal : CODE.ln,
                  userSelect: 'none',
                }}
              >
                {idx + 1}
              </span>
              <span>{line ? highlight(line, lang) : ' '}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Terminal with a typed first command (types in when active, settled otherwise). */
const Terminal = ({ cmd, output = [], w, title = 'terminal', size = 26 }: { cmd: string; output?: string[]; w: number; title?: string; size?: number }) => (
  <div style={{ width: w, borderRadius: 'var(--osd-radius)', background: C.navy, overflow: 'hidden', fontFamily: MONO, boxShadow: '0 30px 60px -30px rgba(3,63,84,0.65)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 22px', background: C.navy2 }}>
      <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FF5F57' }} />
      <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FEBC2E' }} />
      <span style={{ width: 13, height: 13, borderRadius: 7, background: '#28C840' }} />
      <span style={{ marginLeft: 16, fontSize: 19, color: '#8DA2BB' }}>{title}</span>
    </div>
    <div style={{ padding: '24px 28px', fontSize: size, lineHeight: 1.55, color: CODE.text }}>
      <div style={{ display: 'flex', whiteSpace: 'pre' }}>
        <span style={{ color: C.teal }}>$ </span>
        <span style={{ position: 'relative', display: 'inline-block' }}>
          <span style={{ visibility: 'hidden' }}>{cmd}</span>
          <span
            className="mw-a"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              overflow: 'hidden',
              whiteSpace: 'pre',
              width: '100%',
              animationName: 'mw-type',
              animationDuration: `${Math.max(700, cmd.length * 45)}ms`,
              animationTimingFunction: `steps(${cmd.length})`,
              animationDelay: '400ms',
            }}
          >
            {cmd}
          </span>
        </span>
        <span className="mw-loop" style={{ marginLeft: 4, width: '0.55em', background: C.teal, animation: 'mw-blink 1s step-end infinite' }} />
      </div>
      {output.map((o, i) => (
        <A key={o} k="fade" d={600 + cmd.length * 45 + i * 180} dur={300}>
          <div style={{ whiteSpace: 'pre', color: o.startsWith('>') ? C.tealSoft : '#8DA2BB' }}>{o || ' '}</div>
        </A>
      ))}
    </div>
  </div>
);

// ── Decorative motion ───────────────────────────────────────────────────────

/**
 * Connected node network (echoes the website's particle hero). Nodes sit on a
 * jittered grid and each links to its three nearest neighbours, so there are no
 * stray dots. A few pulses travel along edges.
 */
const NetworkField = ({
  w,
  h,
  n = 34,
  seed = 7,
  color = C.tealSoft,
  opacity = 0.55,
  pulses = 5,
}: {
  w: number;
  h: number;
  n?: number;
  seed?: number;
  color?: string;
  opacity?: number;
  pulses?: number;
}) => {
  const r = rng(seed);
  const cols = Math.max(2, Math.round(Math.sqrt((n * w) / h)));
  const rows = Math.ceil(n / cols);
  const cw = w / cols;
  const ch = h / rows;
  const pts: { x: number; y: number; s: number; d: number; t: number }[] = [];
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++)
      pts.push({ x: (j + 0.15 + r() * 0.7) * cw, y: (i + 0.15 + r() * 0.7) * ch, s: 2.6 + r() * 3.2, d: r() * 6000, t: 4000 + r() * 4000 });
  const seen = new Set<string>();
  const edges: [number, number, number][] = [];
  pts.forEach((p, i) => {
    pts
      .map((q, j) => ({ j, d: Math.hypot(p.x - q.x, p.y - q.y) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j, d }) => {
        const k = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(k)) {
          seen.add(k);
          edges.push([Math.min(i, j), Math.max(i, j), d]);
        }
      });
  });
  const maxD = Math.max(...edges.map((e) => e[2]));
  const pulseEdges = Array.from({ length: pulses }, () => edges[Math.floor(r() * edges.length)]);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', inset: 0, opacity }} aria-hidden>
      {edges.map(([i, j, d]) => (
        <line key={`${i}-${j}`} x1={pts[i].x} y1={pts[i].y} x2={pts[j].x} y2={pts[j].y} stroke={color} strokeOpacity={0.16 + 0.34 * (1 - d / maxD)} strokeWidth={1.3} />
      ))}
      {pts.map((p, i) => (
        <g
          // biome-ignore lint/suspicious/noArrayIndexKey: decorative points
          key={i}
        >
          <circle cx={p.x} cy={p.y} r={p.s * 2.4} fill={color} opacity={0.08} />
          <circle className="mw-loop" cx={p.x} cy={p.y} r={p.s} fill={color} style={{ animation: `mw-glow ${p.t}ms ease-in-out ${-p.d}ms infinite` }} />
        </g>
      ))}
      <g className="mw-hide-still">
        {pulseEdges.map(([i, j], k) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: decorative pulses
          <circle key={k} r={4} fill={color} opacity={0.95}>
            <animateMotion dur={`${2.6 + (k % 3) * 0.8}s`} begin={`${k * 0.9}s`} repeatCount="indefinite" path={`M${pts[i].x} ${pts[i].y} L${pts[j].x} ${pts[j].y}`} />
          </circle>
        ))}
      </g>
    </svg>
  );
};

/** Rotating dashed rings - the "scanner" motif used on covers + dividers. */
const Rings = ({ size, color = C.tealSoft, style }: { size: number; color?: string; style?: CSSProperties }) => (
  <div style={{ position: 'absolute', width: size, height: size, ...style }} aria-hidden>
    <svg width={size} height={size} viewBox="0 0 200 200" className="mw-loop" style={{ position: 'absolute', inset: 0, animation: 'mw-spin 60s linear infinite' }}>
      <circle cx="100" cy="100" r="96" fill="none" stroke={color} strokeOpacity="0.35" strokeWidth="0.6" strokeDasharray="2 5" />
    </svg>
    <svg width={size} height={size} viewBox="0 0 200 200" className="mw-loop" style={{ position: 'absolute', inset: 0, animation: 'mw-spin-r 90s linear infinite' }}>
      <circle cx="100" cy="100" r="80" fill="none" stroke={color} strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="30 10 4 10" />
    </svg>
    <svg width={size} height={size} viewBox="0 0 200 200" className="mw-loop" style={{ position: 'absolute', inset: 0, animation: 'mw-spin 40s linear infinite' }}>
      <circle cx="100" cy="100" r="64" fill="none" stroke={color} strokeOpacity="0.3" strokeWidth="0.6" strokeDasharray="1 3" />
    </svg>
  </div>
);

/** A dot travelling along an SVG path, looping (offset-path). */
const Traveller = ({ path, dur = 4000, delay = 0, color = C.teal, size = 16 }: { path: string; dur?: number; delay?: number; color?: string; size?: number }) => (
  <div
    className="mw-loop mw-hide-still"
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: size,
      height: size,
      marginLeft: -size / 2,
      marginTop: -size / 2,
      borderRadius: size,
      background: color,
      boxShadow: `0 0 0 6px ${color}33, 0 0 24px ${color}`,
      offsetPath: `path('${path}')`,
      offsetRotate: '0deg',
      animation: `mw-move ${dur}ms cubic-bezier(0.45, 0, 0.55, 1) ${delay}ms infinite`,
    } as CSSProperties}
  />
);

/** Chapter divider - full-bleed brand gradient, big number, contents. */
const Divider = ({ num, title, sub, items }: { num: string; title: string; sub: string; items: string[] }) => (
  <Frame tone="brand" chapter="">
    <NetworkField w={1920} h={1080} n={46} seed={Number(num) * 11 + 3} opacity={0.4} />
    <Rings size={900} style={{ right: -160, top: 90 }} />
    <Box x={120} y={170}>
      <A k="fade" dur={900}>
        <div
          style={{
            fontFamily: 'var(--osd-font-display)',
            fontSize: 260,
            fontWeight: 700,
            lineHeight: 1,
            color: 'transparent',
            WebkitTextStroke: `3px ${C.tealSoft}`,
            letterSpacing: '-0.03em',
          }}
        >
          {num}
        </div>
      </A>
      <A d={150}>
        <h1 style={{ margin: '28px 0 0', fontFamily: 'var(--osd-font-display)', fontSize: 120, fontWeight: 700, lineHeight: 1.02, letterSpacing: '-0.02em' }}>
          {title}
        </h1>
      </A>
      <A d={280}>
        <p style={{ margin: '28px 0 0', fontSize: 38, lineHeight: 1.35, maxWidth: 1180, color: 'rgba(255,255,255,0.84)' }}>{sub}</p>
      </A>
    </Box>
    <Box x={120} y={860} w={1680}>
      <A d={420} k="rise-s">
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          {items.map((it) => (
            <Tag key={it} tone="ghost">
              {it}
            </Tag>
          ))}
        </div>
      </A>
    </Box>
  </Frame>
);

/** Walkthrough progress rail - the active pill morphs between steps. */
const WalkRail = ({ id, steps, at }: { id: string; steps: string[]; at: number }) => (
  <div style={{ position: 'absolute', left: 120, top: 952, width: 1680, height: 44 }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 21, height: 2, background: C.rule }} />
    {steps.map((s, i) => {
      const x = (1680 / steps.length) * i;
      return (
        <div key={s} style={{ position: 'absolute', left: x, top: 0, width: 1680 / steps.length - 16, height: 44 }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 8,
              height: 28,
              padding: '0 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              borderRadius: 999,
              background: C.white,
              border: `1.5px solid ${C.rule}`,
              fontSize: 19,
              color: i < at ? C.tealText : C.dim,
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ fontFamily: MONO }}>{String(i + 1).padStart(2, '0')}</span> {s}
          </div>
        </div>
      );
    })}
    <MorphElement id={`${id}-active`}>
      <div
        style={{
          position: 'absolute',
          left: (1680 / steps.length) * at,
          top: 4,
          width: 1680 / steps.length - 16,
          height: 36,
          borderRadius: 999,
          background: C.blue,
          color: C.white,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 16px',
          boxSizing: 'border-box',
          fontSize: 20,
          fontWeight: 700,
          whiteSpace: 'nowrap',
          boxShadow: `0 8px 20px -8px ${C.blue}`,
        }}
      >
        <span style={{ fontFamily: MONO }}>{String(at + 1).padStart(2, '0')}</span> {steps[at]}
      </div>
    </MorphElement>
  </div>
);

/** Arrow connector (horizontal) with marching dashes. */
const Arrow = ({ w = 60, color = C.dim, dashed = false }: { w?: number; color?: string; dashed?: boolean }) => (
  <svg width={w} height={24} viewBox={`0 0 ${w} 24`} style={{ flex: 'none', alignSelf: 'center' }} aria-hidden>
    <line
      x1="0"
      y1="12"
      x2={w - 10}
      y2="12"
      stroke={color}
      strokeWidth="3"
      strokeDasharray={dashed ? '8 8' : undefined}
      className={dashed ? 'mw-loop' : undefined}
      style={dashed ? { animation: 'mw-march 1.2s linear infinite' } : undefined}
    />
    <path d={`M${w - 14} 4 L${w - 2} 12 L${w - 14} 20`} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);

const Avatar = ({ src, size = 84, ring = C.teal }: { src: string; size?: number; ring?: string }) => (
  <img
    src={src}
    alt=""
    style={{ width: size, height: size, borderRadius: size, objectFit: 'cover', border: `3px solid ${C.white}`, boxShadow: `0 0 0 2px ${ring}`, background: C.panel, flex: 'none' }}
  />
);

const LogoTile = ({ src, h = 84, w = 250 }: { src: string; h?: number; w?: number }) => (
  <div
    style={{
      width: w,
      height: 120,
      borderRadius: 14,
      background: C.white,
      border: `1.5px solid ${C.rule}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <img src={src} alt="" style={{ maxHeight: h, maxWidth: w - 60, objectFit: 'contain' }} />
  </div>
);

const Stat = ({ value, label, sub, d = 0, color = C.blue }: { value: number; label: string; sub?: string; d?: number; color?: string }) => {
  const v = useCountUp(value, 1500, d);
  return (
    <div>
      <div style={{ fontFamily: 'var(--osd-font-display)', fontSize: 104, fontWeight: 700, lineHeight: 1, color, letterSpacing: '-0.02em' }}>
        {fmtCompact(v)}
        <span style={{ color: C.teal }}>+</span>
      </div>
      <div style={{ marginTop: 14, fontSize: 30, fontWeight: 700, color: C.ink }}>{label}</div>
      {sub && <div style={{ marginTop: 6, fontSize: 22, color: C.muted, lineHeight: 1.35 }}>{sub}</div>}
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// Shared helpers (used by pages in more than one module)
// ════════════════════════════════════════════════════════════════════════════

const Chip = ({ children, dark = false }: { children: ReactNode; dark?: boolean }) => (
  <span style={{ padding: '8px 18px', borderRadius: 12, background: dark ? 'rgba(255,255,255,0.12)' : C.white, border: dark ? 'none' : `1.5px solid ${C.rule}`, whiteSpace: 'nowrap' }}>{children}</span>
);

const MonoChip = ({ children, isNew }: { children: ReactNode; isNew?: string }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 12px', borderRadius: 10, background: C.panel, border: `1.5px solid ${C.rule}`, fontFamily: MONO, fontSize: 20, fontWeight: 600, color: C.ink, whiteSpace: 'nowrap' }}>
    {children}
    {isNew && <span style={{ fontFamily: 'var(--osd-font-body)', fontSize: 17, fontWeight: 700, color: '#9A5B00', background: '#FDF1DE', padding: '2px 8px', borderRadius: 6 }}>{isNew}</span>}
  </span>
);

const WalkIntro = ({
  product,
  title,
  sub,
  steps,
  needs,
  link,
}: {
  product: string;
  title: string;
  sub: string;
  steps: string[];
  needs: string[];
  link: string;
}) => (
  <Frame chapter="" tone="dark">
    <NetworkField w={1920} h={1080} n={30} seed={title.length * 7} opacity={0.25} color={C.teal} />
    <Box x={120} y={130} w={1000}>
      <A k="left">
        <Tag tone="ghost">Technical walkthrough · {product}</Tag>
      </A>
      <A d={100}>
        <h2 style={{ margin: '34px 0 0', fontSize: 96, fontWeight: 700, lineHeight: 1.04, letterSpacing: '-0.02em' }}>{title}</h2>
      </A>
      <A d={200}>
        <p style={{ margin: '30px 0 0', fontSize: 32, lineHeight: 1.45, color: 'rgba(255,255,255,0.78)' }}>{sub}</p>
      </A>
      <A d={300}>
        <div style={{ marginTop: 40, fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.teal }}>TO RUN IT YOURSELF LATER</div>
        <div style={{ marginTop: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {needs.map((n) => (
            <Tag key={n} tone="ghost">
              {n}
            </Tag>
          ))}
        </div>
        <div style={{ marginTop: 28, fontFamily: MONO, fontSize: 22, color: C.tealSoft }}>{link}</div>
      </A>
    </Box>
    <Box x={1240} y={170} w={560}>
      <Steps>
        {steps.map((s, i) => (
          <Step key={s}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: 104, borderBottom: '1.5px solid rgba(255,255,255,0.12)' }}>
              <span style={{ fontFamily: MONO, fontSize: 30, color: C.teal, fontWeight: 600 }}>{String(i + 1).padStart(2, '0')}</span>
              <span style={{ fontSize: 36, fontWeight: 700 }}>{s}</span>
            </div>
          </Step>
        ))}
      </Steps>
    </Box>
  </Frame>
);

/** Right-hand explanation list for walkthrough pages. */
const Explain = ({ children }: { children: ReactNode }) => (
  <Box x={1230} y={278} w={570}>
    {children}
  </Box>
);

const ExplainItem = ({ line, text }: { line: string; text: ReactNode }) => (
  <div style={{ display: 'flex', gap: 18, marginBottom: 24 }}>
    <span style={{ flex: 'none', minWidth: 64, height: 36, padding: '0 10px', boxSizing: 'border-box', borderRadius: 8, background: C.light, color: C.tealText, fontFamily: MONO, fontSize: 19, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{line}</span>
    <span style={{ fontSize: 25, lineHeight: 1.42, color: C.soft }}>{text}</span>
  </div>
);
const AgendaRow = ({ n, title, body, walkthrough = false, d }: { n: string; title: string; body: string; walkthrough?: boolean; d: number }) => (
  <A k="left" d={d} dur={600}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 32, height: 84, borderBottom: `1.5px solid ${C.rule}` }}>
      <span style={{ fontFamily: MONO, fontSize: 30, fontWeight: 600, color: C.tealText, width: 56 }}>{n}</span>
      <span style={{ fontSize: 36, fontWeight: 700, width: 430 }}>{title}</span>
      <span style={{ fontSize: 26, color: C.muted, flex: 1 }}>{body}</span>
      {walkthrough && <Tag tone="blue">Technical walkthrough</Tag>}
    </div>
  </A>
);

// ════════════════════════════════════════════════════════════════════════════
// Deck pages: layouts for the cover, agenda and next-step pages tools/assemble.py generates from a recipe's
// `cover`, `agenda` and `next` blocks. Every generated deck also defines DECK_CHAPTER_NUMBERS (recipe
// `chapter_numbers`) and DECK_CHAPTERS (recipe `chapters`), which the footer reads.
// ════════════════════════════════════════════════════════════════════════════

/** The 1.0 deck's cover: a real CT with NV-Segment labels sweeping in behind a scan line, and the deck's title. */
const CoverLayout = ({ eyebrow, title, subtitle, tags = [], footer = 'Apache 2.0 · Community-led · project-monai.github.io' }: { eyebrow: string; title: string; subtitle: string; tags?: string[]; footer?: string }) => (
  <Frame tone="brand">
    <NetworkField w={1920} h={1080} n={60} seed={42} opacity={0.45} />
    <Rings size={1000} style={{ left: 970, top: -10 }} />
    <Box x={1170} y={150} w={600} h={680}>
      <A k="pop" d={200} dur={1000}>
        <div
          style={{
            position: 'relative',
            width: 600,
            height: 680,
            borderRadius: 28,
            overflow: 'hidden',
            background: '#000',
            boxShadow: '0 50px 90px -40px rgba(0,0,0,0.75), 0 0 0 1px rgba(152,217,213,0.28)',
          }}
        >
          <img src={imgCoverCt} alt="Coronal abdominal CT" style={{ position: 'absolute', left: -10, top: -50, width: 620, height: 780 }} />
          <img
            src={imgCoverSeg}
            alt="The same CT slice with NV-Segment-CT labels"
            className="mw-loop"
            style={{ position: 'absolute', left: -10, top: -50, width: 620, height: 780, animation: 'mw-reveal 9s cubic-bezier(0.45, 0, 0.55, 1) 1.2s infinite both' }}
          />
          <div
            className="mw-loop mw-hide-still"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: 3,
              background: C.teal,
              boxShadow: `0 0 18px 4px ${C.teal}`,
              animation: 'mw-scanline 9s cubic-bezier(0.45, 0, 0.55, 1) 1.2s infinite both',
            }}
          />
        </div>
      </A>
      <A k="fade" d={900}>
        <div style={{ marginTop: 18, fontSize: 20, lineHeight: 1.4, color: 'rgba(255,255,255,0.72)', textAlign: 'center' }}>
          NV-Segment-CT labels on a public abdominal CT
        </div>
      </A>
    </Box>
    <Box x={120} y={130} w={900}>
      <A k="fade" dur={900}>
        <img src={logoWhite} alt="MONAI" style={{ height: 118 }} />
      </A>
      <A d={200}>
        <div style={{ marginTop: 56, fontSize: 24, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.tealSoft }}>
          {eyebrow}
        </div>
      </A>
      <A d={320}>
        <h1 style={{ margin: '26px 0 0', fontFamily: 'var(--osd-font-display)', fontSize: title.length > 40 ? 84 : 100, fontWeight: 700, lineHeight: 1.04, letterSpacing: '-0.025em' }}>
          {title}
        </h1>
      </A>
      <A d={440}>
        <p style={{ margin: '32px 0 0', fontSize: 34, lineHeight: 1.4, color: 'rgba(255,255,255,0.85)', maxWidth: 860 }}>
          {subtitle}
        </p>
      </A>
      {tags.length > 0 && (
        <A d={560} k="rise-s">
          <div style={{ marginTop: 44, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {tags.map((t) => (
              <Tag key={t} tone="ghost">
                {t}
              </Tag>
            ))}
          </div>
        </A>
      )}
    </Box>
    <Box x={120} y={966} w={900} style={{ fontSize: 22, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' }}>
      {footer}
    </Box>
  </Frame>
);

/** An agenda in the 1.0 style: up to eight numbered rows. */
const AgendaPage = ({ title, rows }: { title: string; rows: { title: string; body: string; walkthrough?: boolean }[] }) => (
  <Frame chapter="Agenda">
    <Header eyebrow="Agenda" title={title} />
    <Box x={120} y={262} w={1680}>
      {rows.map((r, i) => (
        <AgendaRow key={r.title} d={120 + i * 60} n={String(i + 1).padStart(2, '0')} title={r.title} body={r.body} walkthrough={r.walkthrough} />
      ))}
    </Box>
  </Frame>
);

/** The closing "next step" page: what people can do after the talk, the call to action, and up to four places to go. */
const NextStepsPage = ({ outcome, cta, links }: { outcome: string; cta: string; links: { label: string; where: string; note?: string }[] }) => (
  <Frame chapter="Next step" tone="tint">
    <Header eyebrow="Your next step" title={cta} />
    <Box x={120} y={270} w={760}>
      <A k="left" d={100}>
        <Card kicker="After this talk, you can">
          <p style={{ margin: '20px 0 0', fontSize: 38, lineHeight: 1.45, fontWeight: 700, color: C.ink }}>{outcome}</p>
        </Card>
      </A>
    </Box>
    <Box x={960} y={270} w={840} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {links.map((l, i) => (
        <A key={l.label} k="right" d={200 + i * 90}>
          <div style={{ padding: '16px 28px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}` }}>
            <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.25, color: C.ink }}>{l.label}</div>
            <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 24, color: C.tealText }}>{l.where}</div>
            {l.note && <div style={{ marginTop: 4, fontSize: 24, lineHeight: 1.35, color: C.muted }}>{l.note}</div>}
          </div>
        </A>
      ))}
    </Box>
  </Frame>
);

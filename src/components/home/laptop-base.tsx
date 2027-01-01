// The whole lower body is one SVG, so it always stays joined to the screen.
// Flat, top-down deck: no perspective, so the keys keep their true proportions.
const DEPTH = 680;
type Pt = [number, number];
const point = (u: number, v: number): Pt => [u * 1000, v * DEPTH];

/** A rectangle with rounded corners. */
const box = (u1: number, u2: number, v1: number, v2: number, r: number) => {
  const c = [point(u1, v1), point(u2, v1), point(u2, v2), point(u1, v2)];
  const toward = (a: Pt, b: Pt) => {
    const t = Math.min(0.5, r / Math.hypot(b[0] - a[0], b[1] - a[1]));
    return `${(a[0] + (b[0] - a[0]) * t).toFixed(2)} ${(a[1] + (b[1] - a[1]) * t).toFixed(2)}`;
  };
  return c.map((p, i) => `${i ? "L" : "M"}${toward(p, c[(i + 3) % 4])}Q${p[0]} ${p[1]} ${toward(p, c[(i + 1) % 4])}`).join("") + "Z";
};

// A row is a list of "label" or "label:width"; "!@" style pairs are written as "shifted|base".
const ROWS = [
  "esc:1.5 F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉",
  "~|` !|1 @|2 #|3 $|4 %|5 ^|6 &|7 *|8 (|9 )|0 _|- +|= delete:1.55",
  "tab:1.55 Q W E R T Y U I O P {|[ }|] \\",
  "caps~lock:1.85 A S D F G H J K L :|; \"|' return:1.85",
  "shift:2.4 Z X C V B N M <|, >|. ?|/ shift:2.4",
  "fn control~⌃ option~⌥ command~⌘:1.25 space:5.5 command~⌘:1.25 option~⌥ ◀ ▲ ▶",
].map((row) =>
  row.split(" ").map((item) => {
    const [label, width] = item.split(/:(?=\d)/);
    return { label: label === "space" ? "" : label.replace("~", " "), w: Number(width ?? 1) };
  })
);

const WELL = { left: 0.066, width: 0.868 };

const KEYS = ROWS.flatMap((row, r) => {
  const total = row.reduce((sum, k) => sum + k.w, 0);
  const v1 = 0.056 + r * 0.086;
  const v2 = v1 + 0.077;
  let used = 0;
  return row.flatMap(({ label, w }) => {
    const u1 = WELL.left + (used / total) * WELL.width + 0.0026;
    used += w;
    const u2 = WELL.left + (used / total) * WELL.width - 0.0026;
    const make = (text: string, top: number, bottom: number) => ({
      id: `${r}-${used}-${text}`,
      label: text,
      d: box(u1, u2, top, bottom, 7),
      at: point((u1 + u2) / 2, (top + bottom) / 2),
    });
    const mid = (v1 + v2) / 2;
    if (label === "▲") return [make("▲", v1, mid - 0.002), make("▼", mid + 0.002, v2)];
    if (label === "◀" || label === "▶") return [make(label, mid + 0.002, v2)];
    return [make(label, v1, v2)];
  });
});

function Legend({ label, at: [x, y] }: { label: string; at: Pt }) {
  const [top, bottom] = label.includes("|") ? label.split("|") : label.split(" ");
  if (bottom) {
    const word = bottom.length > 1;
    return (
      <>
        <text x={x} y={y - 9} fontSize={word ? 11 : 14}>{top}</text>
        <text x={x} y={y + 9} fontSize={word ? 11 : 15}>{bottom}</text>
      </>
    );
  }
  return <text x={x} y={y} fontSize={label.length > 1 ? 11.5 : /[▲▼◀▶]/.test(label) ? 9 : 17}>{label}</text>;
}

const stop = (offset: number, color: string, opacity = 1) => (
  <stop offset={offset} style={{ stopColor: color, stopOpacity: opacity }} />
);

export function LaptopBase() {
  const deck = "M4 0H996Q1000 0 1000 4V654Q1000 680 972 680H28Q0 680 0 654V4Q0 0 4 0Z";
  return (
    <svg className="nx-base" viewBox="0 0 1000 690" aria-hidden>
      <defs>
        <linearGradient id="nx-metal" x1="0" y1="0" x2="0" y2="1">
          {stop(0, "var(--m2)")}
          {stop(0.55, "var(--m1)")}
          {stop(1, "var(--m0)")}
        </linearGradient>
        <linearGradient id="nx-sides" x1="0" y1="0" x2="1" y2="0">
          {stop(0, "#000", 0.16)}
          {stop(0.12, "#000", 0)}
          {stop(0.5, "#fff", 0.04)}
          {stop(0.88, "#000", 0)}
          {stop(1, "#000", 0.16)}
        </linearGradient>
        <linearGradient id="nx-cap" x1="0" y1="0" x2="0" y2="1">
          {stop(0, "#2c2d31")}
          {stop(1, "#18191c")}
        </linearGradient>
        <linearGradient id="nx-edge" x1="0" y1="0" x2="0" y2="1">
          {stop(0, "var(--m0)")}
          {stop(0.35, "var(--m2)")}
          {stop(1, "var(--m3)")}
        </linearGradient>
        <pattern id="nx-holes" width="3.6" height="3.4" patternUnits="userSpaceOnUse">
          <circle cx="1.3" cy="1.3" r="0.8" fill="#000" fillOpacity="0.38" />
          <circle cx="1.3" cy="2.2" r="0.55" fill="#fff" fillOpacity="0.35" />
        </pattern>
        <filter id="nx-grain">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" />
          <feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .14 0" />
          <feComposite operator="in" in2="SourceAlpha" />
        </filter>
      </defs>
      <path d={deck} fill="url(#nx-metal)" />
      <path d={deck} fill="url(#nx-sides)" />
      <path d={deck} filter="url(#nx-grain)" />
      {/* hinge */}
      <path d={box(0.115, 0.885, 0, 0.018, 5)} fill="#08090a" />
      {[0.012, 0.947].map((u) => (
        <path key={u} d={box(u, u + 0.041, 0.048, 0.575, 8)} fill="url(#nx-holes)" />
      ))}
      {/* recessed keyboard well */}
      <path d={box(0.058, 0.942, 0.045, 0.581, 14)} fill="#fff" fillOpacity="0.12" transform="translate(0 1.5)" />
      <path d={box(0.058, 0.942, 0.045, 0.581, 14)} fill="#070708" />
      <g fontWeight="500" textAnchor="middle" dominantBaseline="central">
        {KEYS.map((k) => (
          <g key={k.id}>
            <path d={k.d} fill="#000" transform="translate(0 2)" />
            <path d={k.d} fill="url(#nx-cap)" stroke="#fff" strokeOpacity="0.09" />
            <g fill="#e9eaee">
              <Legend label={k.label} at={k.at} />
            </g>
          </g>
        ))}
      </g>
      {/* trackpad */}
      <path d={box(0.29, 0.71, 0.615, 0.968, 18)} fill="#fff" fillOpacity="0.025" stroke="#000" strokeOpacity="0.55" strokeWidth="1.5" />
      <path d={box(0.29, 0.71, 0.615, 0.968, 18)} fill="none" stroke="#fff" strokeOpacity="0.1" transform="translate(0 1.5)" />
      {/* front notch */}
      <path d="M420 680H580Q574 689 558 689H442Q426 689 420 680Z" fill="#1d1e21" />
    </svg>
  );
}

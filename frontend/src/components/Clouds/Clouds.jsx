// Nubes planas de anime en tres tonos; se apoyan en el borde inferior.
const PUFFS = [
  [60, 150, 90],
  [190, 100, 110],
  [330, 130, 100],
  [470, 60, 130],
  [620, 110, 110],
  [750, 150, 90],
];

const LAYERS = [
  { dy: -26, fill: "#8fd8f2" },
  { dy: 4, fill: "#d6f2fb" },
  { dy: 34, fill: "#ffffff" },
];

const Clouds = ({ className = "" }) => (
  <svg
    viewBox="0 0 800 240"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
    className={className}
  >
    {LAYERS.map((layer) => (
      <g key={layer.fill} fill={layer.fill}>
        {PUFFS.map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy + layer.dy + 60} r={r} />
        ))}
      </g>
    ))}
  </svg>
);

export default Clouds;

// Top-down plane silhouette pointing right (0 deg).
export default function Plane({ size = 44, color = '#F4A261' }) {
  return (
    <g>
      <path d={`M ${size * 0.5} 0 L ${-size * 0.1} ${-size * 0.08} L ${-size * 0.18} ${-size * 0.5} L ${-size * 0.3} ${-size * 0.5} L ${-size * 0.28} ${-size * 0.08} L ${-size * 0.42} ${-size * 0.06} L ${-size * 0.5} ${-size * 0.22} L ${-size * 0.56} ${-size * 0.22} L ${-size * 0.52} 0 L ${-size * 0.56} ${size * 0.22} L ${-size * 0.5} ${size * 0.22} L ${-size * 0.42} ${size * 0.06} L ${-size * 0.28} ${size * 0.08} L ${-size * 0.3} ${size * 0.5} L ${-size * 0.18} ${size * 0.5} L ${-size * 0.1} ${size * 0.08} Z`}
        fill={color} stroke="#0B1426" strokeWidth="1.2" strokeLinejoin="round" />
      <ellipse cx={size * 0.26} cy="0" rx={size * 0.08} ry={size * 0.035} fill="#0B1426" opacity="0.55" />
    </g>
  );
}

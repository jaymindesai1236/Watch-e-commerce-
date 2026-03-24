export default function SparkLineChart({
  data = [],
  height = 140,
  valueFormatter = (value) => String(value),
}) {
  const safeData = Array.isArray(data) ? data : [];
  const values = safeData.map((point) => Number(point.value || 0));
  const maxValue = Math.max(1, ...values);

  const width = 320;
  const padding = 18;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const points = safeData.map((point, index) => {
    const value = Number(point.value || 0);
    const x =
      padding + (safeData.length <= 1 ? chartWidth / 2 : (index / (safeData.length - 1)) * chartWidth);
    const y = padding + (chartHeight - (value / maxValue) * chartHeight);
    return { x, y, value, point };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      role="img"
      aria-label="Line chart"
      style={{ display: "block" }}
    >
      <rect x="0" y="0" width={width} height={height} fill="transparent" />

      <polyline
        points={polyline}
        fill="none"
        stroke="rgba(24, 24, 24, 0.88)"
        strokeWidth="2.25"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {points.map((p, index) => (
        <g key={p.point.key || p.point.label || index}>
          <circle cx={p.x} cy={p.y} r="3.5" fill="rgba(212, 175, 55, 0.95)">
            <title>
              {p.point.label}: {valueFormatter(p.value)}
            </title>
          </circle>
        </g>
      ))}

      {safeData.map((point, index) => {
        const x =
          padding + (safeData.length <= 1 ? chartWidth / 2 : (index / (safeData.length - 1)) * chartWidth);
        const y = height - 6;
        return (
          <text
            key={`label-${point.key || point.label || index}`}
            x={x}
            y={y}
            textAnchor="middle"
            fontSize="10"
            fill="rgba(0,0,0,0.55)"
          >
            {point.shortLabel || point.label}
          </text>
        );
      })}
    </svg>
  );
}


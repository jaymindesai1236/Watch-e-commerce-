export default function SparkBarChart({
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
  const barGap = 6;
  const barWidth = safeData.length
    ? Math.max(6, (chartWidth - barGap * (safeData.length - 1)) / safeData.length)
    : chartWidth;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      role="img"
      aria-label="Bar chart"
      style={{ display: "block" }}
    >
      <rect x="0" y="0" width={width} height={height} fill="transparent" />

      {safeData.map((point, index) => {
        const value = Number(point.value || 0);
        const barHeight = Math.max(2, (value / maxValue) * chartHeight);
        const x = padding + index * (barWidth + barGap);
        const y = padding + (chartHeight - barHeight);

        return (
          <g key={point.key || point.label || index}>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx="6"
              fill="rgba(212, 175, 55, 0.9)"
            >
              <title>
                {point.label}: {valueFormatter(value)}
              </title>
            </rect>
          </g>
        );
      })}

      {safeData.map((point, index) => {
        const x = padding + index * (barWidth + barGap) + barWidth / 2;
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


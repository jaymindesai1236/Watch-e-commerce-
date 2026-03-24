export default function WatchSymbol({ className = "" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`watch-symbol ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      <circle className="watch-symbol-ring" cx="32" cy="32" r="27" />
      <circle className="watch-symbol-face" cx="32" cy="32" r="21.5" />
      <circle className="watch-symbol-inner-ring" cx="32" cy="32" r="19.2" />

      <g className="watch-symbol-ticks">
        <line className="watch-symbol-tick" x1="32" y1="14.2" x2="32" y2="10.6" />
        <line className="watch-symbol-tick" x1="32" y1="53.4" x2="32" y2="49.8" />
        <line className="watch-symbol-tick" x1="50.8" y1="32" x2="54.2" y2="32" />
        <line className="watch-symbol-tick" x1="9.8" y1="32" x2="13.2" y2="32" />
      </g>

      <line className="watch-symbol-hand-hour" x1="32" y1="32" x2="32" y2="22.6" />
      <line className="watch-symbol-hand-minute" x1="32" y1="32" x2="42.5" y2="32" />
      <circle className="watch-symbol-pivot" cx="32" cy="32" r="2.3" />

      <circle className="watch-symbol-shine" cx="24.5" cy="23.5" r="7.2" />
    </svg>
  );
}

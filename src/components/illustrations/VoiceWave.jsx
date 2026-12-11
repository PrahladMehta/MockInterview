/** Animated equaliser bars shown while the microphone is recording. */
export default function VoiceWave({ bars = 7, label = "Listening" }) {
  const width = bars * 6;
  return (
    <svg
      className="voice-wave"
      viewBox={`0 0 ${width} 24`}
      width={width}
      height="24"
      role="img"
      aria-label={label}
    >
      {Array.from({ length: bars }, (_, i) => (
        <rect
          key={i}
          x={i * 6 + 1}
          y="2"
          width="4"
          height="20"
          rx="2"
          style={{ animationDelay: `${((i * 37) % 7) * 0.09}s` }}
        />
      ))}
    </svg>
  );
}

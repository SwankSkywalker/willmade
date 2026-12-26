import styles from "./doorway.module.css";

const WAVES = [
  "#4E4A9F", "#5875A2", "#6BAFA0", "#ADB7A8", "#CCAAAC",
  "#F59492", "#F6947D", "#F88A50", "#E8724C", "#D51E48",
];

// Rounded, so the server and browser produce identical paths.
function sound(index: number) {
  const points: string[] = [];
  for (let x = 0; x <= 400; x += 10) {
    const y =
      165 + index * 20 + Math.sin(x * 0.018 + index * 0.9) * (9 + index * 1.5);
    points.push(`${x} ${y.toFixed(1)}`);
  }
  return `M${points.join("L")}`;
}

/** What U see thru a door that has no Awork yet. */
export function SoundWaves() {
  return WAVES.map((color, index) => (
    <div
      key={color}
      className={styles.layer}
      style={{ "--depth": (index + 1) / 10 } as React.CSSProperties}
    >
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" fill="none">
        <path d={sound(index)} stroke={color} strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  ));
}

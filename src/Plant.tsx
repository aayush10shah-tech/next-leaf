import { leavesOf, type Shape } from './light';

/** The plant seen from straight above, oldest leaf first so that newer ones lie on top. */
export function PlantView({ shape, angle, growKey }: { shape: Shape; angle: number; growKey: string }) {
  const leaves = leavesOf(shape, angle);
  const r = shape.stalk + shape.length + 0.1;
  const step = Math.min(0.09, 1.1 / leaves.length);
  return (
    <svg className="specimen" viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`} role="img" aria-label={`A plant with ${leaves.length} leaves, each ${angle.toFixed(1)} degrees around the stem from the one before, seen from above.`}>
      {leaves.map((leaf, i) => {
        const age = leaves.length > 1 ? i / (leaves.length - 1) : 1;
        return (
          // The map is drawn with north up, so the model's y axis is flipped.
          <g key={`${growKey}-${i}`} transform={`rotate(${-leaf.turn})`}>
            <g className={growKey ? 'leaf grow' : 'leaf'} style={{ animationDelay: `${i * step}s` }}>
              <line x1={0} y1={0} x2={shape.stalk + 0.05} y2={0} className="stalk" />
              <ellipse cx={shape.stalk + shape.length / 2} cy={0} rx={shape.length / 2} ry={shape.width / 2} fill={`hsl(${82 - 6 * age} ${34 + 14 * age}% ${24 + 24 * age}%)`} />
              <line x1={shape.stalk} y1={0} x2={shape.stalk + shape.length * 0.92} y2={0} className="rib" />
            </g>
          </g>
        );
      })}
      <circle r={0.05} className="stem" />
    </svg>
  );
}

/** One bar per leaf, filled by how much of that leaf the sun reaches. */
export function LeafMeter({ perLeaf }: { perLeaf: number[] }) {
  return (
    <figure className="meter">
      <div className="bars" role="img" aria-label={`Sunlight on each leaf, oldest to newest: ${perLeaf.map((v) => `${Math.round(v * 100)}%`).join(', ')}`}>
        {perLeaf.map((v, i) => (
          <span key={i} title={`Leaf ${i + 1}: ${Math.round(v * 100)}% lit`}><i style={{ height: `${v * 100}%` }} /></span>
        ))}
      </div>
      <figcaption><span>oldest leaf</span><span>sun on each leaf</span><span>newest</span></figcaption>
    </figure>
  );
}

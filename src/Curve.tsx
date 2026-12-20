import { ANGLES, GOLDEN } from './light';
import type { Study, Try } from './game';

const W = 640, H = 250, L = 40, B = 30, T = 24;

/** Sun caught at every angle from 0 to 180 degrees. */
export function Curve({ study, tries, angle }: { study: Study; tries: Try[]; angle?: number }) {
  const top = Math.ceil(study.best * 10) / 10;
  const low = Math.floor(Math.min(...study.curve) * 10) / 10;
  const x = (a: number) => L + (a / 180) * (W - L - 24);
  const y = (s: number) => T + (1 - (s - low) / (top - low)) * (H - T - B);
  return (
    <svg className="curve" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sun caught at each angle. The best is ${study.bestAngle} degrees.`}>
      {[low, (low + top) / 2, top].map((v) => (
        <g key={v}><line x1={L} x2={W - 24} y1={y(v)} y2={y(v)} className="grid" /><text x={L - 6} y={y(v) + 4} textAnchor="end">{Math.round(v * 100)}%</text></g>
      ))}
      {[0, 45, 90, 135, 180].map((a) => (<text key={a} x={x(a)} y={H - 10} textAnchor="middle">{a}°</text>))}
      <line x1={x(GOLDEN)} x2={x(GOLDEN)} y1={T - 6} y2={H - B} className="golden" />
      <text x={x(GOLDEN)} y={T - 10} textAnchor="middle" className="goldentext">golden 137.5°</text>
      <line x1={L} x2={W - 24} y1={y(study.goal)} y2={y(study.goal)} className="goal" />
      <path className="line" d={study.curve.map((s, i) => `${i ? 'L' : 'M'}${x(ANGLES[i]!).toFixed(1)} ${y(s).toFixed(1)}`).join('')} />
      {tries.map((t, i) => (
        <g key={i} transform={`translate(${x(t.angle)} ${y(t.share)})`}><circle r={8} className="pin" /><text y={4} textAnchor="middle" className="pintext">{i + 1}</text></g>
      ))}
      {angle !== undefined && <line x1={x(angle)} x2={x(angle)} y1={T} y2={H - B} className="cursor" />}
    </svg>
  );
}

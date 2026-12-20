import { useDeferredValue, useMemo, useState } from 'react';
import { Curve } from './Curve';
import { over, percent, studyOf, TRIES, won, type Try } from './game';
import { CURVE_CELL, GOLDEN, lightFor, type Shape } from './light';
import { LeafMeter, PlantView } from './Plant';
import { PLANTS } from './plants';

const OWN = 'own';

function AnglePicker({ value, onChange, mine }: { value: number; onChange: (v: number) => void; mine?: boolean }) {
  const nudge = (d: number) => onChange(Math.min(180, Math.max(0, value + d)));
  return (
    <div className="picker">
      <label htmlFor="angle">{mine ? 'Angle between leaves' : 'Turn this far before the next leaf'}</label>
      <output htmlFor="angle">{value.toFixed(1)}°</output>
      <div className="slide">
        <button type="button" onClick={() => nudge(-0.5)} aria-label="Half a degree less">−</button>
        <input id="angle" type="range" min={0} max={180} step={0.5} value={value} onChange={(e) => onChange(Number(e.target.value))} />
        <button type="button" onClick={() => nudge(0.5)} aria-label="Half a degree more">+</button>
      </div>
    </div>
  );
}

function Puzzle({ index, tries, setTries, next }: { index: number; tries: Try[]; setTries: (t: Try[]) => void; next: () => void }) {
  const plant = PLANTS[index]!;
  const study = useMemo(() => studyOf(plant.shape), [plant]);
  const [angle, setAngle] = useState(tries.at(-1)?.angle ?? 180);
  const [grown, setGrown] = useState(tries.at(-1)?.angle ?? 180);
  const [times, setTimes] = useState(0);
  const light = useMemo(() => lightFor(plant.shape, grown, CURVE_CELL), [plant, grown]);
  const done = over(tries, study);
  const win = won(tries, study);
  const gold = useMemo(() => lightFor(plant.shape, GOLDEN, CURVE_CELL).share, [plant]);

  const grow = (to = angle) => {
    setGrown(to);
    setTimes((n) => n + 1);
    if (!done) setTries([...tries, { angle: to, share: lightFor(plant.shape, to, CURVE_CELL).share }]);
  };

  return (
    <main>
      <section className="sheet" aria-label="Your plant">
        <PlantView shape={plant.shape} angle={grown} growKey={times ? `${times}` : ''} />
        <p className="caught" aria-live="polite"><b>{percent(light.share)}</b> of its leaf area is in the sun, at {grown.toFixed(1)}°</p>
        <LeafMeter perLeaf={light.perLeaf} />
      </section>

      <section className="label">
        <h2>{plant.name}</h2>
        <p>{plant.note}</p>
        <p className="target">Goal: <b>{percent(study.goal)}</b> in the sun. You get {TRIES} tries.</p>
        <AnglePicker value={angle} onChange={setAngle} />
        <button type="button" className="grow-button" onClick={() => grow()}>{done ? 'Grow it' : `Grow it (try ${tries.length + 1} of ${TRIES})`}</button>
        <ol className="log">
          {Array.from({ length: TRIES }, (_, i) => {
            const t = tries[i];
            return <li key={i} className={t && t.share >= study.goal ? 'hit' : ''}><span>{t ? `${t.angle.toFixed(1)}°` : '·'}</span><span>{t ? percent(t.share) : ''}</span></li>;
          })}
        </ol>
        {done && (
          <p className={win ? 'stamp' : 'stamp miss'} role="status">{win ? `It thrives: solved in ${tries.length}` : 'Too much shade this time'}</p>
        )}
      </section>

      {done && (
        <section className="reveal">
          <h3>Every angle, measured</h3>
          <Curve study={study} tries={tries} angle={grown} />
          <p>
            The best angle for this plant in this model is <b>{study.bestAngle}°</b> ({percent(study.best)}). The golden angle, the one you often find in real plants, gets <b>{percent(gold)}</b> here.
          </p>
          <div className="actions">
            <button type="button" onClick={() => { setAngle(study.bestAngle); grow(study.bestAngle); }}>Grow the best one</button>
            <button type="button" onClick={() => { setAngle(137.5); grow(GOLDEN); }}>Grow the golden one</button>
            <button type="button" onClick={() => { setTries([]); setTimes(0); }}>Start this plant again</button>
            {index < PLANTS.length - 1 && <button type="button" className="primary" onClick={next}>Next plant</button>}
          </div>
        </section>
      )}
    </main>
  );
}

const SLIDERS: { key: keyof Shape; name: string; min: number; max: number; step: number }[] = [
  { key: 'leaves', name: 'Number of leaves', min: 3, max: 24, step: 1 },
  { key: 'length', name: 'Leaf length', min: 0.5, max: 1.4, step: 0.05 },
  { key: 'width', name: 'Leaf width', min: 0.15, max: 0.9, step: 0.05 },
  { key: 'stalk', name: 'Stalk length', min: 0, max: 0.6, step: 0.05 },
  { key: 'gap', name: 'Space up the stem', min: 0, max: 0.6, step: 0.02 },
];

function Own() {
  const [shape, setShape] = useState<Shape>(PLANTS[0]!.shape);
  const [angle, setAngle] = useState(137.5);
  const slow = useDeferredValue(shape);
  const study = useMemo(() => studyOf(slow), [slow]);
  const light = useMemo(() => lightFor(shape, angle, CURVE_CELL), [shape, angle]);
  return (
    <main>
      <section className="sheet" aria-label="Your plant">
        <PlantView shape={shape} angle={angle} growKey="" />
        <p className="caught" aria-live="polite"><b>{percent(light.share)}</b> of its leaf area is in the sun, at {angle.toFixed(1)}°</p>
        <LeafMeter perLeaf={light.perLeaf} />
      </section>
      <section className="label">
        <h2>Your own plant</h2>
        <p>Change its shape and watch the best angle move.</p>
        {SLIDERS.map((s) => (
          <label className="shape" key={s.key}>
            <span>{s.name}</span>
            <input type="range" min={s.min} max={s.max} step={s.step} value={shape[s.key]} onChange={(e) => setShape({ ...shape, [s.key]: Number(e.target.value) })} />
            <b>{Number(shape[s.key].toFixed(2))}</b>
          </label>
        ))}
        <AnglePicker value={angle} onChange={setAngle} mine />
      </section>
      <section className="reveal">
        <h3>Every angle, measured</h3>
        <Curve study={study} tries={[]} angle={angle} />
        <p>Best angle: <b>{study.bestAngle}°</b> ({percent(study.best)}).</p>
        <div className="actions"><button type="button" onClick={() => setAngle(study.bestAngle)}>Set the best angle</button></div>
      </section>
    </main>
  );
}

export function App() {
  const [tab, setTab] = useState(PLANTS[0]!.id);
  const [all, setAll] = useState<Record<string, Try[]>>({});
  const index = PLANTS.findIndex((p) => p.id === tab);
  return (
    <>
      <header>
        <h1>Next Leaf</h1>
        <p>A plant grows one leaf, turns, and grows the next. Too little turn, or the wrong one, and new leaves shade old ones. You choose the angle. Catch the sun.</p>
      </header>
      <nav aria-label="Plants">
        {[...PLANTS.map((p) => ({ id: p.id, name: p.name })), { id: OWN, name: 'Your own' }].map((p) => (
          <button type="button" key={p.id} aria-current={tab === p.id ? 'page' : undefined} onClick={() => setTab(p.id)}>{p.name}</button>
        ))}
      </nav>
      {index >= 0 ? (
        <Puzzle key={tab} index={index} tries={all[tab] ?? []} setTries={(t) => setAll({ ...all, [tab]: t })} next={() => setTab(PLANTS[index + 1]!.id)} />
      ) : (
        <Own />
      )}
      <footer>
        <h3>What this is, and is not</h3>
        <p>Each leaf is a flat, level oval, and the sun is three sets of parallel rays (morning, noon, afternoon). Real leaves tilt, curl, follow the light and grow to different sizes, and these four plants are invented shapes, not species.</p>
        <p>Real plants do not calculate angles. New leaves form at the shoot tip where the hormone auxin gathers (<a href="https://doi.org/10.1038/nature02081">Reinhardt and others, 2003</a>). Whether the golden angle is special for catching light is debated: <a href="https://doi.org/10.1111/nph.16040">Strauss and others (2020)</a> found that other angles seen in nature can do as well.</p>
        <p><a href="https://github.com/aayush10shah-tech/next-leaf">Source code</a>. Made by Aayush Shah with the assistance of Claude Code, for CrackleHacks 2026. The app itself uses no AI.</p>
      </footer>
    </>
  );
}

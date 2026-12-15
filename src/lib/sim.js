// Made-up telemetry for the test drive: scenes (free roam, circuit race, drag) or fixed values from the sliders.
export const SCENES = ['roam', 'race', 'drag'];
export const INFO = { gears: 6, nitrousMax: 2, boostMax: 1 };
const RPM_MAX = 8000, REDLINE = 7200;

export const defaultSim = () => ({
  scene: 'race', playing: true, showAll: true, turbo: true, units: 'kmh',
  rpm: 5600, gear: 3, speed: 110, nos: 70, boost: 0.6, delta: -0.42,
});

const wave = (t, p) => (Math.sin((t * Math.PI * 2) / p) + 1) / 2;

/** The car message for time t (seconds). */
export function carAt(sim, t) {
  let rpm = sim.rpm, gear = sim.gear, kmh = sim.speed, nos = sim.nos / 50, boost = sim.boost, delta = sim.delta, nosOn = false;
  let sigL = false, sigR = false;
  if (sim.playing) {
    if (sim.scene === 'drag') {
      // Each gear pulls from 3500 to past the shift point, then the next one.
      const g = (t / 1.8) % 6, p = g % 1;
      gear = 1 + Math.floor(g);
      rpm = 3500 + p * 4000;
      kmh = 20 + (gear - 1 + p) * 42;
      nosOn = gear >= 3;
      nos = 2 * Math.max(0, 1 - (gear - 3 + p) / 4);
      boost = -0.2 + p * 1.2;
    } else {
      gear = 2 + Math.floor((t / 3) % 4);
      rpm = 2600 + wave(t, 3) * 4700;
      kmh = gear * 26 + (rpm / RPM_MAX) * 30;
      nos = 2 * wave(t, 23);
      nosOn = wave(t, 23) > 0.92;
      boost = -0.4 + wave(t, 3) * 1.4;
      delta = Math.sin(t / 2.3) * 0.8;
      sigL = sim.scene === 'roam' && (t % 12) < 3 && (t % 1) < 0.5;
    }
  }
  const race = sim.scene !== 'roam';
  return {
    car: 'preview', units: sim.units === 'mph' ? 'mph' : 'kmh',
    state: { world: true, driving: true, race, roam: !race },
    speed: Math.max(0, kmh) / 3.6, rpm, rpmRedline: REDLINE, rpmMax: RPM_MAX, gear,
    nitrous: Math.max(0, Math.min(2, nos)), nitrousOn: nosOn, turbo: !!sim.turbo, boost: Math.max(-1, Math.min(1, boost)),
    race: race ? { kind: sim.scene === 'drag' ? 'drag' : 'circuit', laps: sim.scene === 'race' ? 3 : 0, lap: 2, lapTime: 20, progress: 0.3 } : {},
    events: {}, previewDelta: sim.scene === 'race' ? delta : undefined,
    signals: { lit: sigL || sigR, left: sigL, right: sigR }, lights: 1,
  };
}

/** A lively loop for the cards on the start page. */
export const DEMO = { ...defaultSim(), scene: 'race' };

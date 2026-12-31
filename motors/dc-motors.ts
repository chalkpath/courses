import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const KT = 23.4e-3
const R = 2.32
const loadCurrent = (t: number) => t / KT + 0.0369
const loadedRpm = (v: { v: number; t: number }) => (v.v - loadCurrent(v.t) * R) * 408

export default {
  id: 'dc-motors',
  title: 'The brushed DC motor',
  goal: 'After this you can predict the speed, torque, current and heat of a brushed DC motor from a few datasheet numbers.',
  videos: [
    { id: 'upAkPSRUgqQ', focus: 'Where torque comes from, what back EMF is, and the simple electrical model of the motor.' },
    { id: 'pxtRlKs0pAg', focus: 'How to read the speed-torque line, and the difference between continuous and intermittent operation.' },
    { id: 'tVVup4SlQL0', focus: 'The same equations applied line by line to a sample motor datasheet.', optional: true },
  ],
  notes: r`
**A DC motor is a resistor in series with a voltage that grows with speed. Current makes torque, speed makes voltage.**

$$V = I R + K_e\,\omega \qquad T = K_t\,I$$

$V$ is the supply (V), $I$ the current (A), $R$ the winding resistance (Ω), $\omega$ the speed in rad/s, $T$ the torque in N·m. $K_e\omega$ is the **back EMF**: the motor is also a generator, and this voltage opposes the supply. In SI units $K_t$ (N·m/A) and $K_e$ (V·s/rad) are the same number.

To convert: $\omega = 2\pi \cdot rpm / 60$. Datasheets often give a speed constant in rpm/V.

**Two ends of a straight line**

- **Stall** (not turning): no back EMF, so $I_{stall} = V/R$. Maximum torque, zero output power, all heat.
- **No load**: the back EMF almost equals $V$, so only a small current $I_0$ flows, for friction.

$$n = n_0\left(1 - \frac{T}{T_{stall}}\right)$$

Output power is greatest at half the stall torque, but the motor overheats there. For small gearmotors a common rule is to stay below 25 % of the stall torque.

**Example.** maxon RE 25 (118752) at 24 V: $R$ = 2.32 Ω, $K_t$ = 23.4 mN·m/A. Stall: 10.3 A and 0.24 N·m. Continuous limit: only 26 mN·m at 1.16 A.

**Common mistake:** choosing the driver or supply from the running current. At every start $\omega = 0$, so the motor asks for the full stall current for a moment.
`,
  schematic: [
    { t: 'V', a: [0, 0], b: [0, 6], label: 'V supply' }, { t: 'W', a: [0, 0], b: [3, 0] },
    { t: 'R', a: [3, 0], b: [7, 0], label: 'R winding' }, { t: 'L', a: [7, 0], b: [11, 0], label: 'L winding' },
    { t: 'V', a: [11, 0], b: [11, 6], label: 'back EMF' }, { t: 'W', a: [0, 6], b: [11, 6] },
  ],
  exercises: [
    numeric({
      id: 'stall-torque',
      vars: { v: [9, 12, 18, 24] },
      prompt: (v) => r`A maxon RE 25 has $R$ = 2.32 Ω and $K_t$ = 23.4 mN·m/A. You connect it to ${si(v.v, 'V')} and hold the shaft still. What torque does it make, in N·m?`,
      answer: (v) => (KT * v.v) / R,
      unit: 'N·m',
      hint: 'If the shaft does not turn, which term of the voltage equation is zero?',
      solution: (v) => r`No speed, so no back EMF: $I = V/R$ = ${v.v} ÷ 2.32 = ${si(v.v / R, 'A')}.

$T = K_t I$ = 0.0234 × ${(v.v / R).toFixed(2)} = **${si((KT * v.v) / R, 'N·m')}**.

The winding now makes ${si((v.v * v.v) / R, 'W')} of heat in a 20 W motor. Hold it for a second or two at most.`,
    }),
    {
      id: 'draw-motor-model', kind: 'wire',
      prompt: 'Draw the electrical model of a motor from memory. The supply `V1` is on the board. Add the winding resistance `R1`, the winding inductance `L1` and the back EMF `E`, so that the motor takes **1 A** when it runs. The terminal **E+** is the point between the winding and the back EMF.',
      hint: 'There is only one current path. Does the back EMF help the supply or work against it?',
      fixed: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 12 }, { t: 'GND', at: [0, 6] }, { t: 'TERM', at: [12, 0], label: 'E+' },
      ],
      palette: [{ t: 'R', id: 'R1', value: 2 }, { t: 'L', id: 'L1', value: 1e-3 }, { t: 'V', id: 'E', value: 10 }],
      analysis: { type: 'transient', stop: 5e-3 }, probes: [{ at: [12, 0], name: 'E+' }],
      goals: [
        { text: 'Supply current in steady state, 1 A (it leaves the plus pin, so it counts negative)', measure: { i: 'V1' }, stat: 'last', min: -1.05, max: -0.95 },
        { text: 'At the instant of switch-on the current is still zero, because of the inductance', measure: { i: 'V1' }, stat: 'max', min: -0.05 },
        { text: 'E+ shows the back EMF, 10 V', measure: { v: [12, 0] }, stat: 'last', min: 9.8, max: 10.2 },
        { text: 'With the shaft held (back EMF 0) the supply gives 6 A', measure: { i: 'V1' }, stat: 'last', when: { E: 0 }, min: -6.2, max: -5.8 },
      ],
      solution: [
        { t: 'W', a: [0, 0], b: [2, 0] }, { t: 'R', id: 'R1', a: [2, 0], b: [5, 0], value: 2 }, { t: 'W', a: [5, 0], b: [7, 0] },
        { t: 'L', id: 'L1', a: [7, 0], b: [10, 0], value: 1e-3 }, { t: 'W', a: [10, 0], b: [12, 0] },
        { t: 'V', id: 'E', a: [12, 0], b: [12, 6], value: 10 }, { t: 'W', a: [0, 6], b: [12, 6] },
      ],
    },
    numeric({
      id: 'back-emf-current', reps: 3,
      vars: { v: [12, 15, 18, 24], rpm: [1000, 2000, 3000, 3500] },
      prompt: (v) => r`The same RE 25 ($R$ = 2.32 Ω, $K_e$ = 23.4 mV·s/rad) turns at ${v.rpm} rpm while ${si(v.v, 'V')} is connected. What **current** flows in it?`,
      answer: (v) => (v.v - KT * v.rpm * Math.PI / 30) / R,
      unit: 'A',
      hint: 'Find the voltage that the turning motor makes itself. Watch the unit of the speed.',
      solution: (v) => r`$\omega$ = ${v.rpm} × 2π ÷ 60 = ${(v.rpm * Math.PI / 30).toFixed(1)} rad/s. Back EMF: 0.0234 × ${(v.rpm * Math.PI / 30).toFixed(1)} = ${(KT * v.rpm * Math.PI / 30).toFixed(2)} V.

$I$ = (${v.v} − ${(KT * v.rpm * Math.PI / 30).toFixed(2)}) ÷ 2.32 = **${si((v.v - KT * v.rpm * Math.PI / 30) / R, 'A')}**.

${(v.v - KT * v.rpm * Math.PI / 30) / R > 1.16 ? 'This is more than the continuous 1.16 A, so it is fine only for a short time, for example while it speeds up.' : 'This is below the continuous 1.16 A, so it can stay like this.'}`,
    }),
    numeric({
      id: 'loaded-speed',
      vars: { v: [18, 24], t: [10e-3, 15e-3, 20e-3, 26e-3] },
      prompt: (v) => r`The same RE 25 runs from ${si(v.v, 'V')} and must deliver ${si(v.t, 'N·m')}. Friction costs an extra 36.9 mA. The speed constant is 408 rpm/V. At how many rpm does it turn?`,
      answer: loadedRpm,
      unit: 'rpm', tolerance: 0.03,
      hint: 'Torque gives the current. Current times resistance is lost. What is left is back EMF, and that tells the speed.',
      solution: (v) => r`Current: ${si(v.t, 'N·m')} ÷ 23.4 mN·m/A + 0.0369 A = ${si(loadCurrent(v.t), 'A')}.

Lost in the winding: ${loadCurrent(v.t).toFixed(3)} × 2.32 = ${si(loadCurrent(v.t) * R, 'V')}.

Back EMF: ${v.v} − ${(loadCurrent(v.t) * R).toFixed(2)} = ${(v.v - loadCurrent(v.t) * R).toFixed(2)} V.

Speed: ${(v.v - loadCurrent(v.t) * R).toFixed(2)} × 408 = **${loadedRpm(v).toFixed(0)} rpm**.

The real motor is a few percent slower at high torque, because the winding warms up and its resistance rises.`,
    }),
    {
      id: 'dc-motor-lab', kind: 'lab', lab: 'dc-motor',
      prompt: 'Change the load torque and watch speed and current. Discover which quantity depends only on the load, and what the supply voltage changes. Then find the point of maximum output power and look at the efficiency there.',
    },
    {
      id: 'line-at-half-voltage', kind: 'sketch',
      prompt: 'The dashed line is the speed of the RE 25 at 24 V for different torques. Draw the line for **12 V**. Friction is ignored.',
      x: { label: 'Torque', min: 0, max: 0.12, unit: 'N·m' }, y: { label: 'Speed', min: 0, max: 10500, unit: 'rpm' },
      handles: [0, 0.03, 0.06, 0.09, 0.12], target: (t) => (12 - (t / KT) * R) * 408, tolerance: 450,
      given: [{ label: '24 V', f: (t) => (24 - (t / KT) * R) * 408 }],
      hint: 'What happens to the no-load speed at half the voltage? And what sets how many rpm you lose for each N·m?',
      why: 'Half the voltage gives half the no-load speed (4900 rpm) and half the stall torque (0.12 N·m). The slope is the same, because it depends only on the winding resistance and the motor constant. This is why PWM shifts the line and does not tilt it.',
    },
    {
      id: 'motor-wont-turn', kind: 'fault',
      prompt: 'A battery machine stands still although `S1` is closed. The shaft is clamped for this test, so a healthy motor behaves like its winding of 2.2 Ω. `B1` is the contact between brushes and commutator. Find the broken part.',
      hint: 'Start at the battery and walk along the current path. Where does the voltage disappear?',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 6], value: 12 }, { t: 'R', a: [0, 0], b: [4, 0], value: 0.2, label: 'inside battery 0.2 Ω' },
        { t: 'FUSE', id: 'F1', a: [4, 0], b: [7, 0], value: 0.05 }, { t: 'SW', id: 'S1', a: [7, 0], b: [10, 0], closed: true },
        { t: 'R', id: 'K1', a: [10, 0], b: [14, 0], value: 0.05, label: 'K1 connector' }, { t: 'M', a: [14, 0], b: [14, 3], value: 2.2, label: 'winding 2.2 Ω' }, { t: 'SW', id: 'B1', a: [14, 3], b: [14, 6], closed: true, label: 'B1 brush' },
        { t: 'W', a: [0, 6], b: [14, 6] }, { t: 'GND', at: [0, 6] },
      ],
      faults: [
        { id: 'F1', how: 'open', why: 'The full 12 V stand before the fuse and nothing behind it. Look for the reason before you put in a new one: a jam or a short.' },
        { id: 'S1', how: 'open', why: 'The voltage arrives at the switch and does not come out, although it is closed. Its contact is burnt.' },
        { id: 'B1', how: 'open', why: 'Exactly 12.0 V arrive at the motor and also behind its winding. No drop anywhere means that no current flows: a brush has lost contact.' },
        { id: 'K1', how: 'value', value: 3, why: 'The connector should lose a quarter of a volt. A large part of the battery voltage is lost there, so a corroded or loose crimp has a few ohms.' },
        { id: 'V1', how: 'value', value: 7, why: 'All voltages are too low by the same factor, starting at the battery. It is empty.' },
      ],
    },
    numeric({
      id: 'ke-from-measurement',
      vars: { v: [6, 9, 12], i0: [0.08, 0.12, 0.2], res: [3.3, 5.1], rpm: [5200, 6800] },
      prompt: (v) => r`An unknown motor from the parts box runs without load from ${si(v.v, 'V')}. It takes ${si(v.i0, 'A')} and turns at ${v.rpm} rpm. The winding has ${si(v.res, 'Ω')}. What is its **torque constant**, in N·m/A?`,
      answer: (v) => (v.v - v.i0 * v.res) / (v.rpm * Math.PI / 30),
      unit: 'N·m/A',
      hint: 'You cannot measure torque, but another constant has the same number in SI units.',
      solution: (v) => r`Back EMF: ${v.v} − ${v.i0} × ${v.res} = ${(v.v - v.i0 * v.res).toFixed(2)} V. Speed: ${v.rpm} rpm = ${(v.rpm * Math.PI / 30).toFixed(0)} rad/s.

$K_e$ = ${(v.v - v.i0 * v.res).toFixed(2)} ÷ ${(v.rpm * Math.PI / 30).toFixed(0)} = ${si((v.v - v.i0 * v.res) / (v.rpm * Math.PI / 30), 'V·s/rad')}, so $K_t$ = **${si((v.v - v.i0 * v.res) / (v.rpm * Math.PI / 30), 'N·m/A')}**.

Two meters and a tachometer replace the missing datasheet.`,
    }),
    {
      id: 'start-current-sketch', kind: 'sketch',
      prompt: 'A motor (2.4 Ω) with a flywheel is switched on to 12 V. Its speed rises like the voltage of a charging capacitor, with a time constant of 0.1 s. At full speed it takes 0.25 A for friction. Draw the **current** during the first 0.5 s. The inductance is so small that you can ignore it.',
      x: { label: 'Time', min: 0, max: 0.5, unit: 's' }, y: { label: 'Current', min: 0, max: 6, unit: 'A' },
      handles: [0, 0.05, 0.1, 0.2, 0.3, 0.5], target: (t) => 0.25 + 4.75 * Math.exp(-t / 0.1), tolerance: 0.35,
      hint: 'How fast does the shaft turn at time zero, and what is the back EMF then?',
      why: 'It starts at the stall current of 12 ÷ 2.4 = 5 A. While the speed rises, the back EMF rises too and the current falls to 0.25 A with the same time constant. The driver and the supply must survive this peak at every start.',
    },
    {
      id: 'start-resistor', kind: 'circuit',
      prompt: 'An RE 25 on 24 V would take more than 10 A at the start. Old cranes solve this with a starting resistor `RS` that a contact `S1` bridges when the motor is fast. It is a large power resistor and works only for the seconds of the start. Choose `RS`, so that the motor starts with **3 to 4 A**. The source `E` is the back EMF.',
      hint: 'With the shaft at rest only resistances limit the current. How many ohms are needed in total?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 24 }, { t: 'W', a: [0, 0], b: [3, 0] },
        { t: 'R', id: 'RS', a: [3, 0], b: [7, 0], value: 1 }, { t: 'W', a: [3, 0], b: [3, -3] }, { t: 'SW', id: 'S1', a: [3, -3], b: [7, -3], closed: false }, { t: 'W', a: [7, -3], b: [7, 0] },
        { t: 'R', id: 'RM', a: [7, 0], b: [12, 0], value: 2.32 }, { t: 'V', id: 'E', a: [12, 0], b: [12, 6], value: 0 },
        { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [12, 0], name: 'E' }],
      adjust: [{ id: 'RS', min: 1, max: 47, e12: true }],
      goals: [
        { text: 'Start: shaft at rest, S1 open, 3 to 4 A', measure: { i: 'RM' }, when: { S1: false, E: 0 }, min: 3, max: 4 },
        { text: 'Full speed, S1 closed, 21.6 V of back EMF: at least 1 A for the load', measure: { i: 'RM' }, when: { S1: true, E: 21.6 }, min: 1 },
      ],
      solution: { RS: 4.7 },
    },
    numeric({
      id: 'voltage-for-a-point', reps: 3,
      vars: { t: [5e-3, 10e-3, 20e-3, 25e-3], rpm: [1500, 3000, 4500] },
      prompt: (v) => r`Your controller must run the RE 25 ($R$ = 2.32 Ω, $K_t$ = 23.4 mN·m/A) at ${v.rpm} rpm against ${si(v.t, 'N·m')}. Ignore friction. What average **voltage** must the PWM give?`,
      answer: (v) => (v.t / KT) * R + KT * v.rpm * Math.PI / 30,
      unit: 'V',
      hint: 'The torque asks for one part of the voltage and the speed for another part.',
      solution: (v) => r`For the torque: ${si(v.t, 'N·m')} ÷ 23.4 mN·m/A = ${si(v.t / KT, 'A')}, times 2.32 Ω = ${((v.t / KT) * R).toFixed(2)} V.

For the speed: 0.0234 × ${(v.rpm * Math.PI / 30).toFixed(0)} rad/s = ${(KT * v.rpm * Math.PI / 30).toFixed(2)} V.

Together: **${si((v.t / KT) * R + KT * v.rpm * Math.PI / 30, 'V')}**, a duty cycle of ${(((v.t / KT) * R + KT * v.rpm * Math.PI / 30) / 0.24).toFixed(0)} % on 24 V.`,
    }),
    {
      id: 'motor-hums', kind: 'choice',
      prompt: 'A 12 V gearmotor (no load 0.2 A, stall 5.5 A) does not turn. You measure 12 V directly at its terminals and 5.4 A. What is the most likely fault?',
      options: [
        { text: 'The gearbox or the load is jammed. Switch it off within seconds', correct: true, why: 'Full voltage and stall current mean the motor is electrically healthy and simply cannot turn. About 65 W of heat goes into the winding.' },
        { text: 'A brush has lost contact with the commutator, so the circuit is open', why: 'An open brush gives 12 V but almost 0 A. Here a large current flows.' },
        { text: 'The driver is limiting the current, so there is not enough torque', why: 'A limiting driver would reduce the voltage at the motor. You measure the full 12 V.' },
        { text: 'The back EMF is too high and cancels the supply voltage', why: 'Back EMF needs rotation. At standstill it is zero, and that is exactly why the current is so large.' },
      ],
    },
    numeric({
      id: 'gearmotor-current',
      vars: { t: [2, 3, 4, 5] },
      prompt: (v) => r`A Pololu 37D 50:1 gearmotor at 12 V has: no load 200 rpm and 0.2 A, stall 21 kg·cm and 5.5 A. Your load needs ${v.t} kg·cm. Estimate the motor current, in amperes.`,
      answer: (v) => 0.2 + (5.3 * v.t) / 21,
      unit: 'A',
      hint: 'Current rises in a straight line from the no-load value to the stall value as torque goes from zero to stall.',
      solution: (v) => r`Share of stall torque: ${v.t} ÷ 21 = ${((v.t / 21) * 100).toFixed(1)} %.

$I$ = 0.2 + (5.5 − 0.2) × ${(v.t / 21).toFixed(3)} = **${si(0.2 + (5.3 * v.t) / 21, 'A')}**.

Speed at this load: 200 × (1 − ${(v.t / 21).toFixed(3)}) = ${(200 * (1 - v.t / 21)).toFixed(0)} rpm. ${v.t === 5 ? 'The torque is just below 25 % of stall, so this is about the most it should do continuously.' : 'The torque is well below 25 % of stall, so it can run continuously.'}`,
    }),
    {
      id: 'duty-from-model', kind: 'code',
      prompt: 'Put the motor equation into firmware. `duty(rpm, torque)` returns the PWM value (0 to 255) that gives this speed at this torque in N·m, rounded to the nearest whole number and kept inside 0 to 255. The names `SUPPLY` (24 V), `RES` (2.32 Ω), `KT` (0.0234 N·m/A) and `RPM_PER_V` (408) exist already.',
      prelude: `
#define SUPPLY 24.0f
#define RES 2.32f
#define KT 0.0234f
#define RPM_PER_V 408.0f
`,
      starter: `int duty(float rpm, float torque) {
  float volts = rpm / RPM_PER_V;   // what about the torque?
  return volts / SUPPLY * 255;
}
`,
      tests: [
        { text: 'Standing still without load needs nothing.', call: 'duty(0, 0)', expect: 0 },
        { text: '10 V of back EMF, no load.', call: 'duty(4080, 0)', expect: 106 },
        { text: 'The same speed at 1 A of torque current.', call: 'duty(4080, 0.0234)', expect: 131 },
        { text: 'More than the supply can give: full PWM, not a wrapped number.', call: 'duty(9000, 0.05)', expect: 255 },
        { text: 'A load that pulls the motor along must not give a negative PWM.', call: 'duty(408, -0.0234)', expect: 0 },
      ],
      solution: `int duty(float rpm, float torque) {
  float volts = rpm / RPM_PER_V + torque / KT * RES;
  float d = volts / SUPPLY * 255 + 0.5f;
  if (d < 0) return 0;
  if (d > 255) return 255;
  return d;
}
`,
      hint: 'Add the voltage that the winding resistance uses. A conversion to int cuts the decimals off.',
      why: 'This is called feedforward: the model gives almost the right PWM at once, and a controller only has to correct the small rest. The limits matter, because 287 written to an 8 bit PWM register becomes 31.',
    },
    {
      id: 'jam-detector', kind: 'code',
      prompt: 'A jammed motor burns in seconds. `jammed(pwm, rpm)` is called once per millisecond. It must return true when the PWM has been **above 50** and the speed **below 10 rpm** for 300 calls in a row. A normal start is slow for a moment and must not trigger it.',
      starter: `bool jammed(uint8_t pwm, int rpm) {
  return pwm > 50 && rpm < 10;
}
`,
      prelude: `
bool jammed(uint8_t pwm, int rpm);
bool run(int ms, int pwm, int rpm) { bool j = false; while (ms--) j = jammed(pwm, rpm); return j; }
`,
      tests: [
        { text: 'After 299 ms without movement: not yet.', call: 'run(299, 200, 0)', expect: 0 },
        { text: 'After 300 ms: jammed.', call: 'run(300, 200, 0)', expect: 1 },
        { text: 'The motor moved in between, so the time starts again.', setup: 'run(250, 200, 0);\nrun(1, 200, 80);', call: 'run(250, 200, 0)', expect: 0 },
        { text: 'Standing still with the PWM off is normal.', call: 'run(1000, 0, 0)', expect: 0 },
        { text: 'It still says jammed after two minutes.', setup: 'for (int i = 0; i < 120; i++) run(1000, 200, 0);', call: 'run(1, 200, 0)', expect: 1 },
      ],
      solution: `bool jammed(uint8_t pwm, int rpm) {
  static int ms = 0;
  if (pwm > 50 && rpm < 10) {
    if (ms < 300) ms++;
  } else {
    ms = 0;
  }
  return ms >= 300;
}
`,
      hint: 'A static variable can count how long the bad state has lasted. What must happen to it when the motor moves, and after a very long jam?',
      why: 'The counter needs a reset and an upper limit. Without the limit an int wraps to a negative number after 32 767 ms, and the protection switches off while the motor is still jammed.',
    },
    {
      id: 'choose-gear-ratio', kind: 'choice',
      prompt: 'Design decision. Your mechanism needs 5 kg·cm at 100 rpm or more, continuously, from 12 V. Your rule: use at most 25 % of stall torque. Which version of the 37D motor do you order?',
      options: [
        { text: '50:1, no load 200 rpm, stall 21 kg·cm', correct: true, why: '5 ÷ 21 = 24 % of stall, and the speed is 200 × (1 − 0.24) = 152 rpm. Both conditions are met.' },
        { text: '30:1, no load 330 rpm, stall 14 kg·cm', why: 'It is fast enough at 212 rpm, but 5 kg·cm is 36 % of stall. It would run hot and wear out early.' },
        { text: '100:1, no load 100 rpm, stall 34 kg·cm', why: 'The torque is easy at 15 % of stall, but the loaded speed is only 85 rpm. No-load speed is never available under load.' },
        { text: '19:1, no load 530 rpm, stall 8.5 kg·cm', why: 'Speed is plentiful, but 5 kg·cm is 59 % of stall. That is even past the point of maximum power.' },
      ],
    },
    {
      id: 'measure-motor-constants', kind: 'build',
      prompt: 'Find R and Kt of a small brushed motor (3 V to 12 V hobby type) with a bench supply and a multimeter. Current limit: 1 A. Clamp the motor and keep hair, sleeves and fingers away from the shaft.',
      steps: [
        'Hold the shaft with pliers. Set about 1 V and read voltage at the motor terminals and current. Do it in under 3 seconds. Repeat at three shaft positions. R = V ÷ I, take the average.',
        'Release the shaft. Run it at its rated voltage with no load. Note voltage V and current I0.',
        'Measure the speed: a cheap optical tachometer, or a paper flag filmed in slow motion.',
        'Calculate the back EMF: V − I0 × R. Convert the speed to rad/s. Ke = back EMF ÷ speed.',
        'Kt has the same value in N·m/A. Predict the stall current and stall torque at rated voltage.',
        'Run it at half the voltage and compare the speed with your prediction.',
      ],
      checks: [
        { ask: 'Winding resistance, average of three shaft positions', unit: 'Ω', min: 0.4, max: 40, low: 'Below 0.4 Ω you probably measured the leads or the supply went into current limit with the voltage read at the supply. Read the voltage directly at the motor terminals.', high: 'So much resistance in a small motor means a dirty commutator, a bad clip, or that the shaft was turning and made back EMF.' },
        { ask: 'Speed at half voltage, divided by your prediction for half voltage', unit: '', min: 0.8, max: 1.08, low: 'Friction takes a larger share at low voltage. Check that nothing rubs, and that you used back EMF = V − I0 × R with the current measured at half voltage.', high: 'The motor cannot be much faster than its model. Check the rpm to rad/s conversion and that both speeds came from the same method.' },
        { ask: 'How did the no-load current change when you went to half the voltage?', options: [
          { text: 'It stayed almost the same or fell a little', correct: true, why: 'The current without load only covers friction, and friction depends little on speed.' },
          { text: 'It fell to half, like in a resistor', why: 'A running motor is not a resistor: the back EMF halves too. If you really saw half, the motor was close to stalling before.' },
          { text: 'It doubled, because the motor is slower', why: 'The current depends on torque, and there is no extra torque. A doubled current means that something rubs or jams.' },
        ] },
      ],
      expect: 'A typical 130-size toy motor gives R of about 1 to 5 Ω and Kt of about 1 to 5 mN·m/A. A 12 V gearmotor measured at the motor shaft gives 5 to 15 mN·m/A. The speed at half voltage should be within about 10 % of the prediction, usually a little lower because friction does not halve. If R jumps between positions, the brushes are dirty or worn. If Ke comes out ten times wrong, check that you converted rpm to rad/s.',
    },
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'h-bridges',
  title: 'H-bridges and motor drivers',
  goal: 'After this you can choose a motor driver, set its current limit, and say where the motor current flows at every moment.',
  videos: [
    { id: '6HUs4ERsVkE', focus: 'How four switches reverse a motor, and what driver chips and modules add.' },
    { id: '6R_3jHeimiE', focus: 'Why the motor current must have a path when the switch opens, with the voltages worked out.' },
    { id: 'JPPTRj0KWbg', focus: 'A MOSFET driver in practice, compared with the old L298N.' },
    { id: '-M_pQDIOcNo', focus: 'Two ways to apply PWM to an H-bridge: bipolar and unipolar drive.', optional: true },
  ],
  notes: r`
**An H-bridge connects each motor terminal to the supply or to ground, so the motor can go forward, reverse, coast or brake.**

| Switches on | Motor |
|---|---|
| S1 + S4 | forward |
| S3 + S2 | reverse |
| none | coast: current dies fast through the diodes |
| S2 + S4 | brake: motor shorted, current dies slowly |

**Never S1 + S2 or S3 + S4.** That shorts the supply (shoot-through). Driver chips add dead time to prevent it.

**Flyback path.** The winding is an inductor, so its current cannot stop at once. If all switches open, it flows through the diodes *back into the supply*. During PWM, alternating drive and brake (slow decay) gives smoother current than drive and coast.

**Braking pumps energy back.** The supply voltage rises unless the capacitors or a clamp can take it.

| Driver | Supply | Current per motor | Loss |
|---|---|---|---|
| L298N | up to 46 V | 2 A | 1.8 to 3.2 V drop at 1 A |
| TB6612 | 4.5 to 13.5 V | 1.2 A avg, 3.2 A peak | 0.5 Ω |
| DRV8871 | 6.5 to 45 V | 3.6 A peak | 0.565 Ω |

DRV8871 current limit: $I_{TRIP}$ (A) = 64 ÷ $R_{ILIM}$ (kΩ).

Heat in a MOSFET driver is $P = I^2 R$, with $R$ the sum of the two switches that are on. Then $T_J = T_A + P\,\theta_{JA}$.

**Common mistake:** choosing a driver by its peak number. Average current is set by heat. Start and stall current must stay below the peak, or be cut by a current limit.
`,
  schematic: [
    { t: 'VCC', at: [5, 0], label: 'VM' }, { t: 'W', a: [2, 0], b: [8, 0] },
    { t: 'SW', a: [2, 0], b: [2, 3], label: 'S1' }, { t: 'SW', a: [2, 3], b: [2, 6], label: 'S2' },
    { t: 'SW', a: [8, 0], b: [8, 3], label: 'S3' }, { t: 'SW', a: [8, 3], b: [8, 6], label: 'S4' },
    { t: 'M', a: [2, 3], b: [8, 3], label: 'motor' },
    { t: 'W', a: [2, 6], b: [8, 6] }, { t: 'GND', at: [5, 6] },
  ],
  exercises: [
    {
      id: 'bridge-truth-table', kind: 'grid', look: 'table',
      prompt: 'A driver chip has two inputs. **00** = coast, **01** = reverse, **10** = forward, **11** = brake with the two lower switches. Fill in which switches are on. S1 is top left, S2 bottom left, S3 top right, S4 bottom right, and forward means current from left to right.',
      rows: [
        { label: 'IN1', given: '0011' }, { label: 'IN2', given: '0101' },
        { label: 'S1', answer: '0010' }, { label: 'S2', answer: '0101' }, { label: 'S3', answer: '0100' }, { label: 'S4', answer: '0011' },
      ],
      hint: 'For each column, decide first which motor terminal is at the supply and which is at ground.',
      why: 'No column has S1 and S2 on together, or S3 and S4. The two control bits cannot ask for a short, which is a good reason to use a driver chip and not four separate signals.',
    },
    {
      id: 'draw-the-bridge', kind: 'wire',
      prompt: 'Draw an H-bridge from memory with four switches. The motor and the 12 V supply are fixed. S1 is the upper and S2 the lower switch of the **left** motor terminal, S3 the upper and S4 the lower one of the **right** terminal.',
      hint: 'Each motor terminal needs a way up to 12 V and a way down to ground.',
      fixed: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 8], value: 12 }, { t: 'GND', at: [0, 8] },
        { t: 'M', id: 'M1', a: [6, 4], b: [10, 4], value: 6 },
      ],
      palette: [{ t: 'SW', id: 'S1' }, { t: 'SW', id: 'S2' }, { t: 'SW', id: 'S3' }, { t: 'SW', id: 'S4' }],
      analysis: { type: 'dc' }, probes: [{ at: [6, 4], name: 'Left' }, { at: [10, 4], name: 'Right' }],
      goals: [
        { text: 'S1 and S4 closed: 2 A from left to right', measure: { i: 'M1' }, when: { S1: true, S2: false, S3: false, S4: true }, min: 1.9, max: 2.1 },
        { text: 'S2 and S3 closed: 2 A the other way', measure: { i: 'M1' }, when: { S1: false, S2: true, S3: true, S4: false }, min: -2.1, max: -1.9 },
        { text: 'Only S1 and S3 closed: both terminals at 12 V, measured at the left one', measure: { v: [6, 4] }, when: { S1: true, S2: false, S3: true, S4: false }, min: 11.9, max: 12.1 },
        { text: 'Only S1 and S3 closed: no current from the supply', measure: { i: 'V1' }, when: { S1: true, S2: false, S3: true, S4: false }, min: -0.01 },
      ],
      solution: [
        { t: 'W', a: [0, 0], b: [10, 0] }, { t: 'SW', id: 'S1', a: [6, 0], b: [6, 4] }, { t: 'SW', id: 'S2', a: [6, 4], b: [6, 8] },
        { t: 'SW', id: 'S3', a: [10, 0], b: [10, 4] }, { t: 'SW', id: 'S4', a: [10, 4], b: [10, 8] }, { t: 'W', a: [0, 8], b: [10, 8] },
      ],
    },
    numeric({
      id: 'l298-loss',
      vars: { vs: [6, 7.4, 9, 12] },
      prompt: (v) => r`An L298N at 1 A drops about 1.35 V in the high transistor and 1.2 V in the low one (typical). The battery is ${si(v.vs, 'V')}. What percentage of the battery voltage never reaches the motor?`,
      answer: (v) => (2.55 / v.vs) * 100,
      unit: '%',
      hint: 'The motor current passes through both transistors in series.',
      solution: (v) => r`Total drop: 1.35 + 1.2 = 2.55 V. Share: 2.55 ÷ ${v.vs} = **${((2.55 / v.vs) * 100).toFixed(1)} %**.

The motor gets ${(v.vs - 2.55).toFixed(2)} V, and the chip makes 2.55 W of heat. A TB6612 at 1 A drops only about 0.5 V (${((0.5 / v.vs) * 100).toFixed(1)} %). At low battery voltage the old bipolar driver is a poor choice.`,
    }),
    {
      id: 'h-bridge-lab', kind: 'lab', lab: 'h-bridge',
      prompt: 'Try the switch combinations. Find forward, reverse, coast and brake, and find which combinations short the supply. Then switch to PWM: watch where the motor current goes while S1 is off, and find out what the dead time is for.',
    },
    {
      id: 'slow-decay-path', kind: 'choice',
      prompt: 'The motor is driven with S1 and S4 on. The PWM off phase turns S1 off and S2 on, while S4 stays on. Where does the motor current flow during the off phase?',
      schematic: [
        { t: 'VCC', at: [5, 0], label: 'VM' }, { t: 'W', a: [2, 0], b: [8, 0] },
        { t: 'SW', a: [2, 0], b: [2, 3], label: 'S1' }, { t: 'SW', a: [2, 3], b: [2, 6], label: 'S2' },
        { t: 'SW', a: [8, 0], b: [8, 3], label: 'S3' }, { t: 'SW', a: [8, 3], b: [8, 6], label: 'S4' },
        { t: 'M', a: [2, 3], b: [8, 3], label: 'motor' },
        { t: 'W', a: [2, 6], b: [8, 6] }, { t: 'GND', at: [5, 6] },
      ],
      options: [
        { text: 'In a loop through S4, the ground rail and S2, still in the same direction through the motor', correct: true, why: 'The inductance keeps the current going the same way. Only small voltages oppose it, so it falls slowly. This is slow decay.' },
        { text: 'Back into the supply through the upper diodes, so the supply capacitor charges', why: 'That happens when all switches open (coast, fast decay). Here S2 and S4 offer a much easier path.' },
        { text: 'Nowhere, because with S1 off the current through the motor stops at once', why: 'An inductor current cannot stop at once. With no path, the voltage would rise until something breaks.' },
        { text: 'Through S2 and S4 but in the opposite direction, because the motor now brakes', why: 'It reverses only later, if the off phase is long enough for the current to reach zero and the back EMF to take over.' },
      ],
    },
    {
      id: 'fast-decay-diodes', kind: 'tap',
      prompt: 'S1 and S4 were on, so current flowed through the motor from left to right. Now **all four switches open** at the same moment. Click the diodes that carry the motor current now.',
      parts: [
        { t: 'VCC', at: [8, 0], label: 'VM' }, { t: 'W', a: [1, 0], b: [15, 0] }, { t: 'W', a: [1, 8], b: [15, 8] }, { t: 'GND', at: [8, 8] },
        { t: 'SW', id: 'S1', a: [4, 0], b: [4, 4], label: 'S1' }, { t: 'SW', id: 'S2', a: [4, 4], b: [4, 8], label: 'S2' },
        { t: 'SW', id: 'S3', a: [12, 0], b: [12, 4], label: 'S3' }, { t: 'SW', id: 'S4', a: [12, 4], b: [12, 8], label: 'S4' },
        { t: 'D', id: 'D1', a: [1, 4], b: [1, 0], label: 'D1' }, { t: 'D', id: 'D2', a: [1, 8], b: [1, 4], label: 'D2' },
        { t: 'D', id: 'D3', a: [15, 4], b: [15, 0], label: 'D3' }, { t: 'D', id: 'D4', a: [15, 8], b: [15, 4], label: 'D4' },
        { t: 'W', a: [1, 4], b: [4, 4] }, { t: 'W', a: [12, 4], b: [15, 4] }, { t: 'M', id: 'M1', a: [4, 4], b: [12, 4], label: 'motor' },
      ],
      answer: ['D2', 'D3'],
      hint: 'The current in the winding keeps its direction. It leaves the motor at the right: where can it go from there?',
      why: 'The current leaves the right terminal, goes up through D3 into the supply, and comes back from ground through D2 to the left terminal. The winding now works against the full supply voltage, so the current dies fast, and its energy goes into the supply capacitor.',
      wrong: {
        D1: 'D1 points from the left terminal to the supply. The current has to come into the left terminal, not leave it.',
        D4: 'D4 would carry current from ground into the right terminal. The motor current leaves this terminal.',
        S4: 'S4 is open now. That is why the current needs another way.',
        S1: 'S1 is open now. The left terminal gets its current from another place.',
      },
    },
    {
      id: 'fast-decay-sketch', kind: 'sketch',
      prompt: 'A motor winding (2 Ω, 2 mH) carries 2 A. At time 0 all switches open and the current flows through the diodes back into a 12 V supply. The motor stands still. Draw the current. The dashed curve shows the slow decay with the two lower switches on. Ignore the diode drops.',
      x: { label: 'Time', min: 0, max: 1e-3, unit: 's' }, y: { label: 'Current', min: 0, max: 2.5, unit: 'A' },
      handles: [0, 1e-4, 2e-4, 3e-4, 5e-4, 1e-3], target: (t) => Math.max(0, 8 * Math.exp(-t / 1e-3) - 6), tolerance: 0.15,
      given: [{ label: 'slow decay', f: (t) => 2 * Math.exp(-t / 1e-3) }],
      hint: 'The current heads for −12 V ÷ 2 Ω with the time constant L/R. Can it go below zero through the diodes?',
      why: 'The current falls as if it wanted to reach −6 A, so it is at zero after 0.29 ms. There the diodes block and it stays at zero. Slow decay still has 0.75 A left after 1 ms. Slow decay gives small ripple, fast decay gives quick control.',
    },
    numeric({
      id: 'set-current-limit',
      vars: { i: [1, 1.5, 2, 2.5, 3] },
      prompt: (v) => r`You use a DRV8871 and want to limit the motor current to ${si(v.i, 'A')}. $I_{TRIP}$ in amperes is 64 divided by $R_{ILIM}$ in kilohms. What resistor value do you calculate, in ohms, before you choose a standard part?`,
      answer: (v) => 64e3 / v.i,
      unit: 'Ω',
      hint: 'Rearrange the formula, and watch the kilo.',
      solution: (v) => r`$R_{ILIM}$ = 64 ÷ ${v.i} = **${si(64e3 / v.i, 'Ω')}**.

The factor 64 can be anything from 59 to 69, so the real limit is between ${(59 / (64 / v.i)).toFixed(2)} A and ${(69 / (64 / v.i)).toFixed(2)} A. Take the next higher standard resistor if the limit must not be exceeded. The minimum allowed is 15 kΩ.`,
    }),
    numeric({
      id: 'duty-with-losses', reps: 3,
      vars: { vs: [12, 24], vm: [5, 6, 9], i: [0.5, 1, 1.5] },
      prompt: (v) => r`A MOSFET bridge with 0.6 Ω in the current path (both switches that are on) runs from ${si(v.vs, 'V')}. The off phase is slow decay through the lower switches, so the current always passes 0.6 Ω. The motor needs an average of ${si(v.vm, 'V')} at ${si(v.i, 'A')}. What **duty cycle** in percent do you set?`,
      answer: (v) => ((v.vm + v.i * 0.6) / v.vs) * 100, unit: '%',
      hint: 'The bridge must make the motor voltage and also its own loss.',
      solution: (v) => r`Loss in the bridge: ${v.i} × 0.6 = ${(v.i * 0.6).toFixed(2)} V. Needed average: ${v.vm} + ${(v.i * 0.6).toFixed(2)} = ${(v.vm + v.i * 0.6).toFixed(2)} V.

$D$ = ${(v.vm + v.i * 0.6).toFixed(2)} ÷ ${v.vs} = **${(((v.vm + v.i * 0.6) / v.vs) * 100).toFixed(1)} %**.`,
    }),
    {
      id: 'half-bridge-dead-time', kind: 'grid', look: 'timing',
      prompt: 'S1 and S2 are the upper and lower switch of one half-bridge. Each column is 100 ns. S1 follows IN, S2 follows the opposite of IN. A switch turns **off at once**, but turns **on 200 ns later** than asked. IN was 0 for a long time before the first column. Draw S1 and S2.',
      rows: [
        { label: 'IN', given: '0000111111110000' },
        { label: 'S1', answer: '0000001111110000' }, { label: 'S2', answer: '1111000000000011' },
      ],
      why: 'At each edge there are two columns where both switches are off. In this time the motor current flows through a diode. Without it, the slow turn-off of one MOSFET would overlap with the turn-on of the other, and the supply would be shorted twice in every PWM period.',
    },
    {
      id: 'lower-left-logic', kind: 'logic',
      prompt: 'You build the gate logic yourself. `EN` = 0 turns everything off. With `DIR` = 1 (forward) the left side is switched by PWM: S1 is on while `PWM` = 1 and **S2** while `PWM` = 0. With `DIR` = 0 (reverse) S2 is on all the time. Write the expression for **S2** with at most 3 letters.',
      inputs: ['EN', 'DIR', 'PWM'], target: 'EN & !(DIR & PWM)', maxLiterals: 3,
      hint: 'When is S2 off while the bridge is enabled? Write that first.',
      why: 'S2 is off only when the bridge is off, or when S1 must be on (forward and PWM high). The same pattern with DIR inverted gives S4. This is slow decay: in the off phase both lower switches are on.',
    },
    {
      id: 'high-side-pmos', kind: 'circuit',
      prompt: 'One corner of a discrete bridge: a 3.3 V pin turns on the upper P-channel MOSFET `Q1` through the transistor `Q2`. The resistor `M1` is the motor. Choose `R1` (gate pull-up) and `R2` (base), so that Q1 switches fully, Q2 carries 4 to 10 mA, and the pin gives 0.4 to 2 mA: enough base current even if Q2 has a low gain. A small `R1` also makes Q1 turn off fast.',
      hint: 'When Q2 is on, almost the full 12 V is across R1. Then look at how much base current Q2 needs.',
      parts: [
        { t: 'VCC', at: [8, 0], value: 12, label: '12 V' }, { t: 'W', a: [5, 0], b: [12, 0] }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 100e3 },
        { t: 'W', a: [5, 3], b: [11, 3] }, { t: 'PMOS', id: 'Q1', at: [11, 3], value: 2, k: 10 }, { t: 'W', a: [12, 0], b: [12, 2] },
        { t: 'M', id: 'M1', a: [12, 4], b: [12, 8], value: 8 }, { t: 'W', a: [5, 3], b: [5, 5] }, { t: 'NPN', id: 'Q2', at: [4, 6], value: 150 },
        { t: 'W', a: [5, 7], b: [5, 8] }, { t: 'V', id: 'PIN', a: [-2, 6], b: [-2, 8], value: 3.3 }, { t: 'R', id: 'R2', a: [-2, 6], b: [2, 6], value: 220e3 }, { t: 'W', a: [2, 6], b: [4, 6] },
        { t: 'W', a: [-2, 8], b: [12, 8] }, { t: 'GND', at: [5, 8] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [5, 3], name: 'Gate' }, { at: [12, 4], name: 'Motor' }],
      adjust: [{ id: 'R1', min: 100, max: 100e3, e12: true }, { id: 'R2', min: 100, max: 220e3, e12: true }],
      goals: [
        { text: 'Pin high: motor voltage at least 11.7 V', measure: { v: [12, 4] }, when: { PIN: 3.3 }, min: 11.7 },
        { text: 'Pin high: gate below 0.3 V, so Q2 is saturated', measure: { v: [5, 3] }, when: { PIN: 3.3 }, max: 0.3 },
        { text: 'Pin high: collector current of Q2, 4 to 10 mA', measure: { i: 'Q2' }, when: { PIN: 3.3 }, min: 0.004, max: 0.01 },
        { text: 'Pin high: pin current 0.4 to 2 mA', measure: { i: 'R2' }, when: { PIN: 3.3 }, min: 0.0004, max: 0.002 },
        { text: 'Pin low: motor current below 1 mA', measure: { i: 'M1' }, when: { PIN: 0 }, max: 1e-3 },
      ],
      solution: { R1: 2.2e3, R2: 3.3e3 },
    },
    {
      id: 'bridge-with-fault', kind: 'fault',
      prompt: 'The controller asks for **forward**: S1 and S4 are on, S2 and S3 are off, as drawn. The motor (6 Ω at standstill) gives no proper torque. Each MOSFET has 0.3 Ω when it is on. Find the fault.',
      hint: 'Measure both motor terminals first. Which voltages should they have?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 10], value: 12 }, { t: 'W', a: [0, 0], b: [12, 0] }, { t: 'W', a: [0, 10], b: [12, 10] }, { t: 'GND', at: [0, 10] },
        { t: 'R', a: [5, 0], b: [5, 2], value: 0.3, label: '0.3 Ω' }, { t: 'SW', id: 'S1', a: [5, 2], b: [5, 5], closed: true },
        { t: 'SW', id: 'S2', a: [5, 5], b: [5, 8], closed: false }, { t: 'R', a: [5, 8], b: [5, 10], value: 0.3, label: '0.3 Ω' },
        { t: 'R', a: [12, 0], b: [12, 2], value: 0.3, label: '0.3 Ω' }, { t: 'SW', id: 'S3', a: [12, 2], b: [12, 5], closed: false },
        { t: 'SW', id: 'S4', a: [12, 5], b: [12, 8], closed: true }, { t: 'R', a: [12, 8], b: [12, 10], value: 0.3, label: '0.3 Ω' },
        { t: 'M', id: 'M1', a: [5, 5], b: [12, 5], value: 6 },
      ],
      faults: [
        { id: 'S1', how: 'open', why: 'Nothing connects the motor to the supply, so both terminals sit at 0 V. S1 does not turn on.' },
        { id: 'S4', how: 'open', why: 'Both motor terminals are at 12 V. The supply arrives, but there is no way to ground: S4 does not turn on.' },
        { id: 'M1', how: 'open', why: 'The left terminal is at exactly 12 V and the right one at exactly 0 V. The switches are fine, but no current makes a drop in them: the winding or a brush is open.' },
        { id: 'S2', how: 'short', why: 'The left terminal is pulled to half the supply, because S1 and the failed S2 fight each other. This is shoot-through: about 20 A, and S1 will die next.' },
      ],
    },
    numeric({
      id: 'braking-pumps-the-supply',
      vars: { v: [12, 24], c: [470e-6, 1000e-6, 2200e-6], e: [0.05, 0.1, 0.2] },
      prompt: (v) => r`A motor brakes and pushes ${si(v.e, 'J')} back into its ${si(v.v, 'V')} supply line. The power supply cannot take energy back, so everything goes into the ${si(v.c, 'F')} capacitor at the bridge. To what **voltage** does the line rise?`,
      answer: (v) => Math.sqrt(v.v ** 2 + (2 * v.e) / v.c), unit: 'V',
      hint: 'Add the energies, not the voltages. The capacitor was already charged.',
      solution: (v) => r`Before: ½CV² = ½ × ${si(v.c, 'F')} × ${v.v}² = ${si(0.5 * v.c * v.v ** 2, 'J')}. After: ${si(0.5 * v.c * v.v ** 2 + v.e, 'J')}.

$V = \sqrt{2E/C}$ = **${si(Math.sqrt(v.v ** 2 + (2 * v.e) / v.c), 'V')}**.

${Math.sqrt(v.v ** 2 + (2 * v.e) / v.c) > 45 ? 'That is above the 45 V limit of a DRV8871. Add capacitance or a brake resistor, or brake more slowly.' : 'A DRV8871 (45 V) survives this. Check also the voltage rating of the capacitor and of everything else on this line.'}`,
    }),
    {
      id: 'drive-function', kind: 'code',
      prompt: 'Write `drive(speed)` for a DRV8871, with `speed` from −255 (reverse) to 255 (forward). Use **slow decay**: for forward keep IN1 at 255 and put 255 − speed on IN2, so the bridge changes between drive and brake. For reverse swap the pins. Speed 0 is brake (both 255). Values outside the range are limited. `analogWrite(pin, value)`, `IN1` and `IN2` exist.',
      prelude: `
#define IN1 5
#define IN2 6
int pwm[20];
void analogWrite(uint8_t pin, int value) { pwm[pin] = value; }
`,
      starter: `void drive(int speed) {
  analogWrite(IN1, speed);
  analogWrite(IN2, 0);
}
`,
      tests: [
        { text: 'Forward 200: IN1 stays high.', setup: 'drive(200);', call: 'pwm[IN1]', expect: 255 },
        { text: 'Forward 200: IN2 is low for 200 of 255 parts.', setup: 'drive(200);', call: 'pwm[IN2]', expect: 55 },
        { text: 'Reverse 100: IN1.', setup: 'drive(-100);', call: 'pwm[IN1]', expect: 155 },
        { text: 'Reverse 100: IN2.', setup: 'drive(-100);', call: 'pwm[IN2]', expect: 255 },
        { text: 'Zero is brake: both high.', setup: 'drive(0);', call: 'pwm[IN1] + pwm[IN2]', expect: 510 },
        { text: 'Too large: full speed, not a negative PWM.', setup: 'drive(400);', call: 'pwm[IN2]', expect: 0 },
        { text: 'Too small: full reverse.', setup: 'drive(-1000);', call: 'pwm[IN1]', expect: 0 },
      ],
      solution: `void drive(int speed) {
  if (speed > 255) speed = 255;
  if (speed < -255) speed = -255;
  if (speed >= 0) {
    analogWrite(IN1, 255);
    analogWrite(IN2, 255 - speed);
  } else {
    analogWrite(IN1, 255 + speed);
    analogWrite(IN2, 255);
  }
}
`,
      hint: 'Limit first, then decide the direction. In reverse the speed is already negative.',
      why: 'One input stays high and the other one gets inverted PWM. If IN2 stayed low instead, the bridge would change between drive and coast: more ripple and a speed that depends strongly on the load.',
    },
    numeric({
      id: 'driver-temperature',
      vars: { i: [1, 1.5, 1.8], ta: [25, 40, 50] },
      prompt: (v) => r`A DRV8871 carries ${si(v.i, 'A')} continuously. Both switches together have 0.565 Ω and $\theta_{JA}$ is 41.1 °C/W. The air is at ${v.ta} °C. Estimate the junction temperature in °C. Ignore switching loss.`,
      answer: (v) => v.ta + v.i ** 2 * 0.565 * 41.1,
      unit: '°C',
      hint: 'Resistive heat first, then the thermal version of Ohm\'s law.',
      solution: (v) => r`$P = I^2R$ = ${v.i}² × 0.565 = ${si(v.i ** 2 * 0.565, 'W')}.

Rise: ${(v.i ** 2 * 0.565).toFixed(3)} × 41.1 = ${(v.i ** 2 * 0.565 * 41.1).toFixed(1)} °C.

$T_J$ = ${v.ta} + ${(v.i ** 2 * 0.565 * 41.1).toFixed(1)} = **${(v.ta + v.i ** 2 * 0.565 * 41.1).toFixed(0)} °C**.

MOSFET resistance grows with temperature, so the true value is higher. ${v.ta + v.i ** 2 * 0.565 * 41.1 > 100 ? 'With a 150 °C limit this is too close. Add copper area or choose a bigger driver.' : 'There is margin to the 150 °C limit.'} The 41.1 °C/W is for a good multilayer test board, not for a small module.`,
    }),
    {
      id: 'choose-motor-driver', kind: 'choice',
      prompt: 'Design decision. A 12 V gearmotor runs at 1.2 A and stalls at 5.5 A. It must survive a jam. Which driver do you choose?',
      options: [
        { text: 'DRV8871 with a resistor that limits the current to about 2.5 A', correct: true, why: 'It takes 12 V and the running current. Its limiter cuts start and jam current far below 5.5 A. Starting torque is limited to about 45 % of stall, which you must accept.' },
        { text: 'TB6612 with one channel, because its 3.2 A peak covers the running current', why: 'The running current is at its average limit, a stall is far above its peak, and it has no adjustable current limit.' },
        { text: 'L298N, because its large heatsink allows the motor to stall for longer', why: 'It is rated for 2 A per channel, so a 5.5 A stall is far outside. It would also waste about 3 V of the 12 V all the time.' },
        { text: 'A single MOSFET and a diode, because it has the lowest resistance', why: 'It can carry the current, but it has no current limit, and it can only turn the motor in one direction and cannot brake it.' },
      ],
    },
    {
      id: 'brake-and-coast', kind: 'build',
      prompt: 'Drive a small gearmotor in both directions with a TB6612 board and an Arduino or STM32. Compare its losses and its stopping modes. Motor supply: 6 V bench supply, 1 A current limit. Clamp the motor.',
      steps: [
        'Wire VM to 6 V, VCC to the logic supply, all grounds together, and STBY to VCC. Put 100 µF or more at VM.',
        'Connect AIN1, AIN2 and PWMA to three pins. Write functions for forward, reverse, coast (both inputs low) and brake (both inputs high).',
        'Run at 100 % duty with a load on the shaft (press lightly with a cloth). Measure motor current, the VM voltage at the board, and the voltage across AO1 and AO2.',
        'Calculate the total on-resistance: (VM − motor voltage) ÷ current.',
        'Run at full speed, then coast. Time how long it takes to stop. Repeat with brake.',
        'Change direction at full speed and watch the current on the supply. Then add a 200 ms brake before the change and compare.',
      ],
      checks: [
        { ask: 'Total on-resistance of the bridge: (VM − motor voltage) ÷ current', unit: 'Ω', min: 0.3, max: 1.2, low: 'Much too low: you probably measured VM and the motor voltage at different moments, or the current was too small for a good reading. Load the shaft more.', high: 'Long or thin wires and breadboard contacts are inside your measurement. Read VM directly at the board pins, and the motor voltage at AO1 and AO2.' },
        { ask: 'Stopping time with coast, divided by stopping time with brake', unit: '', min: 1.1, max: 30, low: 'Brake was not faster. Check that both inputs are high and PWMA is high too, and that no load rubs on the shaft.', high: 'More than 30 times is hard to time by hand. Film it, or use a small flywheel so that both times are longer.' },
        { ask: 'What does the supply current do when you reverse at full speed without a brake pause?', options: [
          { text: 'It jumps clearly above the start current, or the supply reaches its limit', correct: true, why: 'The back EMF now adds to the supply voltage, so up to twice the voltage drives the winding.' },
          { text: 'It is the same as at a normal start from rest', why: 'At a normal start there is no back EMF. In a reversal it helps the supply. Reverse at full speed, and look at the peak and not at the average.' },
          { text: 'It goes to zero while the motor changes direction', why: 'The current is largest at this moment. A slow meter can miss it, so watch the limit lamp of the supply.' },
        ] },
      ],
      expect: 'The resistance comes out near 0.5 Ω, up to about 0.7 Ω with a warm chip and wiring. Brake stops the motor clearly faster than coast. The difference is small if a high-ratio gearbox has a lot of friction, so remove any load for this test. A sudden reversal draws up to twice the stall current, because back EMF then adds to the supply: the supply may hit its current limit. If nothing moves, check STBY first. If the board resets, the motor pulls the logic supply down: separate the wires and add capacitance.',
    },
  ],
} satisfies Lesson

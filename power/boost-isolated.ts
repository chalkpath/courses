import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const boostPeak = (v: { l: number; i: number }) => {
  const avg = (12 * v.i) / (0.9 * 5)
  const di = (5 * (1 - 5 / 12)) / (1.2e6 * v.l)
  return { avg, di, peak: avg + di / 2 }
}

export default {
  id: 'boost-isolated',
  title: 'Boost, buck-boost and flyback',
  goal: 'After this you can pick the right switching topology, and size the switch and inductor of a boost and a flyback.',
  videos: [
    { id: 'rphQXP4zoM0', focus: 'How an inductor stores energy from a low voltage and releases it at a higher one.' },
    { id: 'lZ53RTAO9Y8', focus: 'The buck-boost: its two states and where its output voltage equation comes from.' },
    { id: '4HQli7sg9V4', focus: 'The parts of a flyback converter and what each one does in the two halves of the cycle.' },
    { id: '0B3fT_6SZWc', focus: 'The flyback as a buck-boost with a transformer, with the formulas for the power stage.', optional: true },
    { id: 'I2PD_f5a9fA', focus: 'A university lecture on isolated converters, for when you want the full derivation.', optional: true },
  ],
  notes: r`
**All these converters do the same thing: load energy into a magnetic part while the switch is on, and release it to the output while the switch is off.**

| Topology | Ideal output | Use |
|---|---|---|
| Buck | $V_{in} D$ | step down |
| Boost | $V_{in}/(1-D)$ | step up |
| Buck-boost (inverting) | $-V_{in} D/(1-D)$ | negative rail |
| Flyback | $V_{in}\frac{N_s}{N_p}\frac{D}{1-D}$ | isolated output |

$D$ is the duty cycle. $N_p$ and $N_s$ are primary and secondary turns. A four-switch buck-boost keeps the output positive for inputs above and below it.

**Boost current.** The inductor sits at the *input*, so its average current is the input current:

$$I_L = \frac{V_{out} I_{out}}{\eta V_{in}}$$

$\eta$ is efficiency (0.85 to 0.95). A "4 A" boost chip limits this switch current, not the output current.

**Boost warning.** Even with the switch off, current flows through inductor and diode. The output sits near $V_{in}$ and a short circuit is not limited.

**Flyback.** Its "transformer" is really two coupled inductors with an air gap to store energy. The primary and secondary never conduct together. When the switch opens it sees

$$V_{DS} = V_{in} + \frac{N_p}{N_s}(V_{out}+V_F) + V_{spike}$$

$V_F$ is the diode drop. The spike comes from leakage inductance, the flux that does not couple. A snubber or clamp limits it.

**Common mistake:** a boost that is open loop with no load. Every cycle adds energy and nothing takes it away, so the output rises until something breaks. Always keep the feedback connected.

Mains flyback supplies hold a few hundred volts even after unplugging. In this course, buy them certified and never open them.
`,
  schematic: [
    { t: 'V', a: [0, 0], b: [0, 4], label: 'Vin 5 V' }, { t: 'L', a: [0, 0], b: [5, 0], label: 'L 10 µH' },
    { t: 'DOT', at: [5, 0] }, { t: 'SW', a: [5, 0], b: [5, 4], label: 'switch' },
    { t: 'D', a: [5, 0], b: [9, 0], label: 'Schottky' },
    { t: 'C', a: [9, 0], b: [9, 4], label: 'Cout' }, { t: 'W', a: [9, 0], b: [13, 0] },
    { t: 'R', a: [13, 0], b: [13, 4], label: 'load 12 V' },
    { t: 'W', a: [0, 4], b: [13, 4] }, { t: 'GND', at: [0, 4] },
  ],
  exercises: [
    {
      id: 'topology-match', kind: 'match',
      prompt: 'Match each job with the simplest topology that does it well.',
      pairs: [
        ['12 V down to 3.3 V at 3 A', 'Synchronous buck'],
        ['A lithium cell (3.0 to 4.2 V) up to 5 V', 'Boost'],
        ['A lithium cell (3.0 to 4.2 V) to a steady 3.3 V, using the whole cell', 'Four-switch buck-boost'],
        ['24 V factory supply to an isolated 5 V for a sensor input', 'Flyback'],
        ['5 V to −12 V at 50 mA for an op-amp', 'Inverting buck-boost'],
      ],
      why: 'Look at the input range first. Always higher than the output: buck. Always lower: boost. It crosses the output: four-switch buck-boost. A need for isolation means a transformer, and below about 100 W the flyback has the fewest parts.',
    },
    numeric({
      id: 'boost-duty',
      reps: 3,
      vars: { vin: [3, 3.3, 3.7, 5], vout: [9, 12, 24] },
      prompt: (v) => r`An ideal boost converter makes ${si(v.vout, 'V')} from ${si(v.vin, 'V')}. Which **duty cycle** does its switch need, as a number between 0 and 1?`,
      answer: (v) => 1 - v.vin / v.vout,
      unit: '',
      hint: 'Solve the boost equation for 1 − D first.',
      solution: (v) => r`$1 - D = V_{in}/V_{out}$ = ${v.vin} ÷ ${v.vout} = ${(v.vin / v.vout).toFixed(3)}, so $D$ = **${(1 - v.vin / v.vout).toFixed(3)}**.

A real converter needs a little more, because diode, switch and inductor take their part.`,
    }),
    {
      id: 'sketch-boost-output',
      kind: 'sketch',
      prompt: 'Draw the output voltage of an **ideal** boost converter with 5 V at its input, against the duty cycle.',
      x: { label: 'Duty cycle', min: 0, max: 0.85 },
      y: { label: 'Output voltage', min: 0, max: 36, unit: 'V' },
      handles: [0, 0.2, 0.4, 0.5, 0.6, 0.75, 0.8],
      target: (d) => 5 / (1 - d),
      tolerance: 1.8,
      given: [{ label: 'input', f: () => 5 }],
      hint: 'Start with the two easy points: D = 0 and D = 0.5.',
      why: 'The output is never below the input. At D = 0.5 it is only doubled, at 0.8 it is five times the input, and then it rises more and more steeply. There a small error of the duty cycle changes the output a lot. The lab shows what losses do to the end of this curve.',
    },
    {
      id: 'boost-lab',
      kind: 'lab',
      lab: 'boost',
      prompt: 'The formula says that more duty always gives more voltage. Find out where a real boost converter stops following it, and which part is guilty.',
    },
    numeric({
      id: 'boost-input-current',
      vars: { vin: [3, 3.3, 3.6, 4.2], i: [0.5, 1, 1.5] },
      prompt: (v) => r`A TPS61023 boosts a lithium cell at ${si(v.vin, 'V')} to 5 V. The load takes ${si(v.i, 'A')} and the efficiency is 90 %. What is the average inductor current, in amperes?`,
      answer: (v) => (5 * v.i) / (0.9 * v.vin),
      unit: 'A',
      hint: 'Power in equals power out divided by efficiency. The inductor is in series with the input.',
      solution: (v) => r`Output power: 5 V × ${v.i} A = ${si(5 * v.i, 'W')}. Input power: ${si(5 * v.i, 'W')} ÷ 0.9 = ${si((5 * v.i) / 0.9, 'W')}.

Average inductor current: ${si((5 * v.i) / 0.9, 'W')} ÷ ${v.vin} V = **${si((5 * v.i) / (0.9 * v.vin), 'A')}**.

The guaranteed valley current limit is 2.7 A. The average must stay below that plus half the ripple. ${(5 * v.i) / (0.9 * v.vin) > 2.4 ? 'Here you are close to it or past it, so expect the output to fall with an empty cell.' : 'Here there is room.'} Note how the current rises as the cell empties.`,
    }),
    {
      id: 'tap-idle-path',
      kind: 'tap',
      prompt: 'The switch of this boost converter stays open for good. The load still gets current from the input. Click the **two** parts that this current flows through on its way.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 4], id: 'V1', label: 'Vin 5 V' }, { t: 'L', a: [0, 0], b: [5, 0], id: 'L1', label: 'L1' },
        { t: 'DOT', at: [5, 0] }, { t: 'SW', a: [5, 0], b: [5, 4], id: 'S1', label: 'S1' }, { t: 'D', a: [5, 0], b: [9, 0], id: 'D1', label: 'D1' }, { t: 'DOT', at: [9, 0] },
        { t: 'C', a: [9, 0], b: [9, 4], id: 'C1', label: 'Cout' }, { t: 'W', a: [9, 0], b: [13, 0] }, { t: 'R', a: [13, 0], b: [13, 4], id: 'RL', label: 'load' }, { t: 'W', a: [0, 4], b: [13, 4] }, { t: 'GND', at: [0, 4] },
      ],
      answer: ['L1', 'D1'],
      why: 'For dc the inductor is only a wire, and the diode points towards the output. So a boost cannot switch its load off. Nothing limits a short circuit at the output either.',
      wrong: {
        S1: 'S1 is open. No current flows there.',
        C1: 'A capacitor blocks dc once it is charged.',
        RL: 'This is the load itself. The question asks for the path to it.',
        V1: 'This is the source. The question asks for the parts after it.',
      },
    },
    {
      id: 'boost-off-voltage', kind: 'choice',
      prompt: 'An MT3608 boost module (external Schottky diode) turns 3.7 V into 12 V. The firmware pulls its enable pin low to save power, but the load still gets about 3.4 V and drains the battery. Why?',
      options: [
        { text: 'With the switch off there is still a DC path from input to output through the inductor and the diode', correct: true, why: '3.7 V minus a Schottky drop of about 0.3 V is 3.4 V. You need a load switch, or a boost chip with true output disconnect.' },
        { text: 'The enable pin needs a full 12 V swing, so the converter is still switching slowly', why: 'If it were switching with feedback, the output would be 12 V. The enable pin works from logic levels.' },
        { text: 'The output capacitor stays charged and holds the voltage up for many hours', why: 'A few tens of microfarads discharge in milliseconds with a load connected. It cannot drain the battery either.' },
        { text: 'The internal MOSFET failed as a short circuit, so the input is tied to the output', why: 'That MOSFET goes from the switch node to ground. If it shorted, the battery would be shorted through the inductor and the output would be 0 V.' },
      ],
    },
    {
      id: 'fault-dead-boost',
      kind: 'fault',
      prompt: 'A 5 V to 12 V boost board is dead. The controller chip is removed and S1 stands for its switch, which is open. Without switching, the inductor (0.5 Ω of wire) and the Schottky diode should let about 4.6 V through. Find the bad part. Parts without a number are good.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], value: 5, label: '5 V' }, { t: 'R', a: [0, 0], b: [3, 0], value: 0.5, label: 'wire 0.5 Ω' }, { t: 'L', a: [3, 0], b: [6, 0], id: 'L1', value: 10e-6 },
        { t: 'DOT', at: [6, 0] }, { t: 'SW', a: [6, 0], b: [6, 6], id: 'S1', closed: false, label: 'S1' }, { t: 'D', a: [6, 0], b: [10, 0], id: 'D1', value: 0.4, label: 'D1' }, { t: 'DOT', at: [10, 0] },
        { t: 'C', a: [10, 0], b: [10, 6], id: 'C1', value: 22e-6 }, { t: 'W', a: [10, 0], b: [13, 0] }, { t: 'R', a: [13, 0], b: [13, 6], value: 220, label: 'load 220 Ω' }, { t: 'W', a: [0, 6], b: [13, 6] }, { t: 'GND', at: [0, 6] },
      ],
      faults: [
        { id: 'L1', how: 'open', why: 'There is 5 V before the inductor and nothing after it.' },
        { id: 'S1', how: 'short', why: 'The switch point is at 0 V, and the full 5 V is across the 0.5 Ω of the inductor wire: 10 A. The switch has failed as a short circuit. On a real bench, set a low current limit first: then the supply voltage collapses and nothing burns.' },
        { id: 'D1', how: 'open', why: 'The switch point is at 5 V, but nothing reaches the output.' },
        { id: 'D1', how: 'short', why: 'There is no voltage drop across the diode. In operation the switch would short the output capacitor in every cycle and burn.' },
        { id: 'C1', how: 'short', why: 'The output is at 0 V, but the switch point is not: the diode still has its forward voltage. So the short circuit is after the diode.' },
      ],
      hint: 'Measure in the direction of the current: before the inductor, after it, after the diode.',
    },
    numeric({
      id: 'boost-peak-current',
      vars: { l: [4.7e-6, 10e-6, 22e-6], i: [0.2, 0.3, 0.5] },
      prompt: (v) => r`An MT3608 (1.2 MHz) makes 12 V at ${si(v.i, 'A')} from 5 V with a ${si(v.l, 'H')} inductor. Efficiency is 90 %. Use the ideal duty cycle. What is the peak inductor current, in amperes?`,
      answer: (v) => boostPeak(v).peak,
      unit: 'A',
      hint: 'Average current from power, plus half the ripple. While the switch is on, the inductor has the input voltage across it.',
      solution: (v) => {
        const b = boostPeak(v)
        return r`$D$ = 1 − 5/12 = 0.583.

Average: 12 × ${v.i} ÷ (0.9 × 5) = ${si(b.avg, 'A')}.

Ripple: $V_{in} D/(fL)$ = 5 × 0.583 ÷ (1.2 MHz × ${si(v.l, 'H')}) = ${si(b.di, 'A')}.

Peak: ${si(b.avg, 'A')} + ${si(b.di / 2, 'A')} = **${si(b.peak, 'A')}**.

The chip's switch limit is 4 A typical, so it copes. Choose an inductor with $I_{sat}$ of at least ${(b.peak * 1.3).toFixed(1)} A (30 % margin).`
      },
    }),
    numeric({
      id: 'boost-output-limit',
      vars: { vin: [3, 3.7, 4.2], vout: [5, 9, 12] },
      prompt: (v) => r`A boost chip limits its **switch current** to a peak of 2 A. The ripple in the inductor is 0.6 A peak to peak and the efficiency is 88 %. It makes ${si(v.vout, 'V')} from ${si(v.vin, 'V')}. What is the largest **output current**?`,
      answer: (v) => (0.88 * v.vin * 1.7) / v.vout,
      unit: 'A',
      hint: 'Find the largest average inductor current first. It is the input current.',
      solution: (v) => r`Average inductor current: 2 A − 0.6 A / 2 = 1.7 A.

Input power: ${v.vin} V × 1.7 A = ${si(v.vin * 1.7, 'W')}. Output power: 88 % of it = ${si(v.vin * 1.7 * 0.88, 'W')}.

Output current: ${si(v.vin * 1.7 * 0.88, 'W')} ÷ ${v.vout} V = **${si((0.88 * v.vin * 1.7) / v.vout, 'A')}**.

The "2 A" of the front page is never the output current of a boost.`,
    }),
    {
      id: 'timing-flyback',
      kind: 'grid',
      look: 'timing',
      prompt: 'A flyback runs in discontinuous mode: after the switch opens, its core needs **3 columns** to give all its energy to the output, and then it rests. Draw when current flows in the primary winding, when it flows in the secondary winding, and when the output capacitor must feed the load **alone**.',
      rows: [
        { label: 'switch on', given: '1110000011100000' },
        { label: 'primary current', answer: '1110000011100000' },
        { label: 'secondary current', answer: '0001110000011100' },
        { label: 'capacitor alone', answer: '1110001111100011' },
      ],
      hint: 'The output diode decides when the secondary may conduct. Can both windings carry current at once?',
      why: 'The primary loads energy into the core while the switch is on. Only when it opens does the voltage of the secondary turn around, so that the diode conducts. In all other columns nothing arrives at the output, and the capacitor alone holds the voltage.',
    },
    numeric({
      id: 'flyback-duty',
      vars: { vin: [12, 24, 36], n: [2, 3, 4] },
      prompt: (v) => r`A flyback makes an isolated 5 V from ${si(v.vin, 'V')}. The turns ratio $N_p:N_s$ is ${v.n}:1 and the output diode drops 0.5 V. What duty cycle does it need, as a number between 0 and 1? Assume the core never fully empties (continuous mode).`,
      answer: (v) => (v.n * 5.5) / (v.vin + v.n * 5.5),
      unit: '',
      hint: 'The voltage seen by the primary while the switch is off is the turns ratio times (output + diode). Volt-seconds in both halves must balance.',
      solution: (v) => r`Reflected voltage on the primary: ${v.n} × (5 + 0.5) = ${si(v.n * 5.5, 'V')}.

Volt-second balance: $V_{in} D = V_{refl}(1-D)$, so $D = \frac{V_{refl}}{V_{in}+V_{refl}}$ = ${(v.n * 5.5).toFixed(1)} ÷ (${v.vin} + ${(v.n * 5.5).toFixed(1)}) = **${((v.n * 5.5) / (v.vin + v.n * 5.5)).toFixed(3)}**.

Designers like to stay below about 0.5 at the lowest input: the control is easier and the peak currents are reasonable.`,
    }),
    numeric({
      id: 'flyback-fet-rating',
      vars: { vmax: [28, 36], n: [2, 3, 4], spike: [15, 25] },
      prompt: (v) => r`Design decision. A similar flyback (5 V out, 0.5 V diode, $N_p:N_s$ = ${v.n}:1) must accept up to ${si(v.vmax, 'V')} input. The snubber keeps the leakage spike to ${si(v.spike, 'V')}. You use only 80 % of a MOSFET's voltage rating. What is the lowest acceptable $V_{DS}$ rating, in volts? Give the calculated value, before you round up to a standard part.`,
      answer: (v) => (v.vmax + v.n * 5.5 + v.spike) / 0.8,
      unit: 'V',
      hint: 'Three voltages add up at the drain just after the switch opens. Then apply the margin.',
      solution: (v) => {
        const p = v.vmax + v.n * 5.5 + v.spike
        return r`Peak drain voltage: ${v.vmax} + ${(v.n * 5.5).toFixed(1)} + ${v.spike} = ${p.toFixed(1)} V.

With 80 % derating: ${p.toFixed(1)} ÷ 0.8 = **${(p / 0.8).toFixed(1)} V**.

Standard ratings are 60, 80, 100 and 150 V, so order the **${[60, 80, 100, 150].find((x) => x >= p / 0.8)} V** part. A 40 V part looks enough for a ${v.vmax} V input, and it would die at the first switching edge.`
      },
    }),
    {
      id: 'simulate-boost', kind: 'build', sim: 'blank',
      prompt: 'Build an open-loop boost in the simulator. See the conversion ratio, then see why a boost without feedback is dangerous at light load.',
      steps: [
        'Options > Other Options: set the time step to 50 ns.',
        'Draw a 5 V DC source, then 47 µH in series to a node called SW. Edit the inductor and set its series resistance to 0.',
        'From SW to ground add an Analog Switch (SPST) with 0.05 Ω on resistance. Drive it with a square wave: 100 kHz, duty cycle 58.3 %, 0 V to 5 V (max 2.5 V, offset 2.5 V).',
        'From SW add a diode to the output, then 47 µF and 50 Ω to ground. Scope the inductor current and the output.',
        'Drag Simulation Speed to the right. Wait until it is steady. Note the output voltage and the lowest inductor current.',
        'Change the load from 50 Ω to 1 kΩ and keep the duty cycle. Wait until about 60 ms more have passed on the clock in the corner, and note both again.',
      ],
      checks: [
        {
          ask: 'With 50 Ω: what is the steady output voltage?', unit: 'V', min: 10.4, max: 11.7,
          low: 'About 10 V means that the inductor still has 1 Ω in series. About 4.3 V means that the switch does not switch: check its control voltage.',
          high: 'Wait until the start-up swing is over. Then check that the duty cycle is 58.3 % and the load 50 Ω.',
        },
        {
          ask: 'With 1 kΩ, after about 60 ms: what is the output voltage?', unit: 'V', min: 26, max: 36,
          low: 'The output climbs slowly. Look at the clock of the simulator and wait longer.',
          high: 'Check the inductor (47 µH), the frequency (100 kHz) and the load (1 kΩ). A lighter load goes even higher.',
        },
        {
          ask: 'What does the inductor current do with 1 kΩ?',
          options: [
            { text: 'It falls to zero in each cycle and stays there for a while', correct: true, why: 'This is discontinuous mode. The simple formula for the output is no longer valid.' },
            { text: 'It stays above zero, only with a lower average', why: 'That is the case with 50 Ω. Look at the lowest part of the curve again.' },
            { text: 'It goes below zero in each cycle', why: 'The diode does not let current flow back from the output.' },
          ],
        },
      ],
      expect: 'With 50 Ω: about 11 V, which is 5 V ÷ (1 − 0.583) = 12 V minus the diode and switch drops. The inductor current averages about 0.53 A and never reaches zero. With 1 kΩ the inductor current falls to zero in every cycle (discontinuous mode) and the output climbs slowly to about 32 V, with exactly the same duty cycle. On a real board this breaks a 25 V capacitor. If you read about 10 V with 50 Ω, the inductor still has its default 1 Ω series resistance. If the output stays at about 4.3 V, the switch is not switching: check the control voltage.',
    },
  ],
} satisfies Lesson

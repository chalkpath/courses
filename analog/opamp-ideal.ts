import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw

/** MCP6002 on 5 V. */
const RAILS: [number, number] = [0.025, 4.975]
/** − input at [x+4, 2], feedback over the top, output at [x+11, 3]. The + input is open at [x+5, 4]. */
const stage = (x: number, rg: Part, rf: Part): Part[] => [
  rg, { t: 'GND', at: [x + 1, 2] }, { t: 'DOT', at: [x + 4, 2] }, { t: 'W', a: [x + 4, 2], b: [x + 5, 2] },
  { t: 'W', a: [x + 4, 0], b: [x + 4, 2] }, rf, { t: 'W', a: [x + 8, 0], b: [x + 8, 3] },
  { t: 'OPAMP', at: [x + 8, 3], id: 'U1', label: 'MCP6002', rails: RAILS },
  { t: 'DOT', at: [x + 8, 3] }, { t: 'W', a: [x + 8, 3], b: [x + 11, 3] }, { t: 'TERM', at: [x + 11, 3], label: 'Vout' },
]

export default {
  id: 'opamp-ideal',
  title: 'The ideal op-amp and negative feedback',
  goal: 'After this you can find the gain of an op-amp circuit with two rules, and choose resistors for the gain you want.',
  videos: [
    { id: 'K03Rom3Cs28', focus: 'A method for understanding most op-amp circuits from a few simple rules.' },
    { id: '7FYHt5XviKc', focus: 'The full story from the bare amplifier to feedback. Watch until you can explain why feedback makes the two inputs equal.' },
    { id: 'idJEMYhrIfs', focus: 'More worked examples of inverting and non-inverting amplifiers.', optional: true },
  ],
  notes: r`
An op-amp multiplies the *difference* between its two inputs by a huge number, often 100 000 or more. Alone, it only slams its output to one supply or the other. With **negative feedback** (a path from the output to the − input) it becomes precise: the output moves until the two inputs are almost equal.

**Two rules, valid with negative feedback and an output inside its limits**

1. No current flows into the inputs.
2. The two inputs are at the same voltage.

**Non-inverting amplifier.** The signal goes to the + input. $R_f$ runs from output to −, $R_g$ from − to ground (both in Ω):

$$V_{out} = V_{in}\left(1 + \frac{R_f}{R_g}\right)$$

It draws almost no current from the source. With $R_f$ = 0 and no $R_g$ it is a **follower**, gain 1.

**Inverting amplifier.** The + input is grounded, so the − input also sits at 0 V. This is called a *virtual ground*:

$$V_{out} = -V_{in}\,\frac{R_f}{R_{in}}$$

The source has to supply $V_{in}/R_{in}$. Any source resistance adds to $R_{in}$ and lowers the gain.

**Example:** 10 kΩ and 100 kΩ give a gain of 11 non-inverting, but −10 inverting.

**Use resistors from about 1 kΩ to 100 kΩ.** Lower values load the output. Higher values add noise and errors.

**Common mistakes:** swapping the two inputs, and expecting an output beyond the supply. The output always stays between the supply rails: a larger wave gets flat tops. It *clips*.`,
  schematic: [
    { t: 'TERM', at: [3, 4], label: 'Vin' },
    { t: 'W', a: [3, 4], b: [5, 4] },
    { t: 'OPAMP', at: [8, 3] },
    { t: 'W', a: [4, 2], b: [5, 2] },
    { t: 'DOT', at: [4, 2] },
    { t: 'R', a: [1, 2], b: [4, 2], label: 'Rg 10 kΩ' },
    { t: 'GND', at: [1, 2] },
    { t: 'W', a: [4, 0], b: [4, 2] },
    { t: 'R', a: [4, 0], b: [8, 0], label: 'Rf 100 kΩ' },
    { t: 'W', a: [8, 0], b: [8, 3] },
    { t: 'DOT', at: [8, 3] },
    { t: 'W', a: [8, 3], b: [11, 3] },
    { t: 'TERM', at: [11, 3], label: 'Vout' },
  ],
  exercises: [
    {
      id: 'tap-feedback',
      kind: 'tap',
      prompt: 'Click the part that gives this op-amp its **negative feedback**.',
      parts: [
        { t: 'V', a: [0, 2], b: [0, 6], label: 'Vin' }, { t: 'R', a: [0, 2], b: [4, 2], id: 'R1', value: 10e3 },
        { t: 'DOT', at: [4, 2] }, { t: 'W', a: [4, 2], b: [5, 2] }, { t: 'OPAMP', at: [8, 3], id: 'U1', label: 'U1' },
        { t: 'W', a: [5, 4], b: [5, 6] }, { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'GND', at: [5, 6] },
        { t: 'W', a: [4, 0], b: [4, 2] }, { t: 'R', a: [4, 0], b: [8, 0], id: 'R2', value: 47e3 }, { t: 'W', a: [8, 0], b: [8, 3] },
        { t: 'DOT', at: [8, 3] }, { t: 'W', a: [8, 3], b: [12, 3] }, { t: 'R', a: [12, 3], b: [12, 6], id: 'R3', value: 10e3 },
      ],
      answer: ['R2'],
      why: 'R2 is the only path from the output back to the − input. When the output goes too high, R2 lifts the − input, and that brings the output down again.',
      wrong: {
        R1: 'R1 brings the signal to the − input. It does not touch the output.',
        R3: 'R3 is the load. It goes from the output to ground, not back to an input.',
        U1: 'The op-amp only amplifies the difference of its inputs. The feedback has to be added outside.',
      },
    },
    numeric({
      id: 'non-inverting-output',
      reps: 3,
      vars: { vin: [0.1, 0.2, 0.3], rf: [22e3, 47e3, 82e3, 100e3] },
      prompt: (v) => r`A non-inverting amplifier has $R_g$ = 10 kΩ and $R_f$ = ${si(v.rf, 'Ω')}. It runs from 5 V and its input is ${si(v.vin, 'V')}. What is the **output voltage**?`,
      answer: (v) => v.vin * (1 + v.rf / 10e3),
      unit: 'V',
      hint: 'The − input copies the + input. So you know the voltage across the 10 kΩ, and then its current.',
      solution: (v) => r`The − input sits at ${si(v.vin, 'V')}, so the 10 kΩ carries ${si(v.vin / 10e3, 'A')}. The same current flows through the feedback resistor.

The feedback resistor drops ${si(v.vin / 10e3, 'A')} × ${si(v.rf, 'Ω')} = ${si((v.vin * v.rf) / 10e3, 'V')}.

Output: ${si(v.vin, 'V')} + ${si((v.vin * v.rf) / 10e3, 'V')} = **${si(v.vin * (1 + v.rf / 10e3), 'V')}**, a gain of ${si(1 + v.rf / 10e3)}.`,
    }),
    {
      id: 'draw-follower',
      kind: 'wire',
      prompt: 'A sensor gives 1.5 V, but it has 100 kΩ inside. Connected directly to the 1 kΩ load, almost nothing would be left. Add the op-amp as a **follower**, so that the load gets the full 1.5 V. The op-amp runs from 5 V; its supply pins are not drawn.',
      analysis: { type: 'dc' },
      fixed: [
        { t: 'V', a: [0, 3], b: [0, 7], id: 'V1', value: 1.5 }, { t: 'GND', at: [0, 7] },
        { t: 'R', a: [0, 3], b: [4, 3], value: 100e3, label: '100 kΩ' }, { t: 'TERM', at: [4, 3], label: 'sensor' },
        { t: 'TERM', at: [12, 3], label: 'Vout' }, { t: 'R', a: [12, 3], b: [12, 7], id: 'RL', value: 1000 }, { t: 'GND', at: [12, 7] },
      ],
      palette: [{ t: 'OPAMP', id: 'U1', rails: RAILS }],
      probes: [{ at: [4, 3], name: 'sensor' }, { at: [12, 3], name: 'Vout' }],
      goals: [
        { text: 'The load gets 1.5 V (within 10 mV)', measure: { v: [12, 3] }, min: 1.49, max: 1.51 },
        { text: 'The sensor is not pulled down', measure: { v: [4, 3] }, min: 1.49, max: 1.51 },
        { text: 'It also follows when the sensor gives 3 V', measure: { v: [12, 3] }, when: { V1: 3 }, min: 2.99, max: 3.01 },
      ],
      solution: [
        { t: 'OPAMP', at: [9, 4], flip: true, id: 'U1', rails: RAILS },
        { t: 'W', a: [4, 3], b: [6, 3] }, { t: 'W', a: [9, 4], b: [9, 3] }, { t: 'W', a: [9, 3], b: [12, 3] },
        { t: 'W', a: [9, 4], b: [9, 6] }, { t: 'W', a: [9, 6], b: [6, 6] }, { t: 'W', a: [6, 6], b: [6, 5] },
      ],
      hint: 'Which input draws no current from the sensor? What must the other input see, so that both are equal at 1.5 V out?',
    },
    numeric({
      id: 'inverting-output',
      reps: 3,
      vars: { vin: [-0.5, -0.2, 0.1, 0.4], rin: [4.7e3, 10e3, 22e3], rf: [47e3, 100e3] },
      prompt: (v) => r`An inverting amplifier on ±12 V has $R_{in}$ = ${si(v.rin, 'Ω')} and $R_f$ = ${si(v.rf, 'Ω')}. The input is ${si(v.vin, 'V')}. What is the **output voltage**? Mind the sign.`,
      answer: (v) => (-v.vin * v.rf) / v.rin,
      unit: 'V',
      hint: 'The − input stays at 0 V. Find the current through the input resistor, then where it flows on.',
      solution: (v) => r`Current through $R_{in}$: ${si(v.vin, 'V')} / ${si(v.rin, 'Ω')} = ${si(v.vin / v.rin, 'A')}.

It flows on through $R_f$. The output is that far on the other side of 0 V: −(${si(v.vin / v.rin, 'A')}) × ${si(v.rf, 'Ω')} = **${si((-v.vin * v.rf) / v.rin, 'V')}**.`,
    }),
    {
      id: 'tune-gain',
      kind: 'circuit',
      prompt: 'A battery device amplifies a 0.4 V sensor signal. The next stage needs 2.2 V to 2.35 V. The feedback resistors waste battery current, so this current has a limit too. Choose both resistors. The op-amp runs from 5 V.',
      analysis: { type: 'dc' },
      parts: [
        { t: 'V', a: [0, 4], b: [0, 7], id: 'V1', value: 0.4 }, { t: 'GND', at: [0, 7] }, { t: 'W', a: [0, 4], b: [5, 4] },
        ...stage(0, { t: 'R', a: [4, 2], b: [1, 2], id: 'Rg', value: 1000 }, { t: 'R', a: [4, 0], b: [8, 0], id: 'Rf', value: 1000 }),
      ],
      adjust: [{ id: 'Rg', min: 100, max: 100e3, e12: true }, { id: 'Rf', min: 100, max: 100e3, e12: true }],
      probes: [{ at: [4, 2], name: '− input' }, { at: [11, 3], name: 'Vout' }],
      goals: [
        { text: 'Output between 2.2 V and 2.35 V', measure: { v: [11, 3] }, min: 2.2, max: 2.35 },
        { text: 'At most 50 µA in the feedback resistors', measure: { i: 'Rg' }, max: 50e-6 },
      ],
      solution: { Rg: 10e3, Rf: 47e3 },
      hint: 'Rule 2 fixes the voltage across Rg. So the current limit alone tells you the smallest Rg.',
    },
    numeric({
      id: 'source-resistance',
      vars: { rs: [1000, 4700, 10000] },
      prompt: (v) => r`An inverting amplifier has $R_{in}$ = 10 kΩ and $R_f$ = 100 kΩ, on ±12 V supplies. The source gives 0.5 V but has an internal resistance of ${si(v.rs, 'Ω')}. What is the **output voltage**? Mind the sign.`,
      schematic: (v) => [
        { t: 'V', a: [0, 2], b: [0, 6], label: '0.5 V' },
        { t: 'R', a: [0, 2], b: [4, 2], label: `Rs ${si(v.rs, 'Ω')}` },
        { t: 'R', a: [4, 2], b: [8, 2], label: 'Rin 10 kΩ' },
        { t: 'DOT', at: [8, 2] },
        { t: 'W', a: [8, 2], b: [9, 2] },
        { t: 'OPAMP', at: [12, 3] },
        { t: 'W', a: [9, 4], b: [9, 6] },
        { t: 'W', a: [0, 6], b: [9, 6] },
        { t: 'GND', at: [9, 6] },
        { t: 'W', a: [8, 0], b: [8, 2] },
        { t: 'R', a: [8, 0], b: [12, 0], label: 'Rf 100 kΩ' },
        { t: 'W', a: [12, 0], b: [12, 3] },
        { t: 'DOT', at: [12, 3] },
        { t: 'W', a: [12, 3], b: [14, 3] },
        { t: 'TERM', at: [14, 3], label: 'Vout' },
      ],
      answer: (v) => (-0.5 * 100e3) / (10e3 + v.rs),
      unit: 'V',
      hint: 'The − input is at 0 V. Which resistances lie between the 0.5 V inside the source and that point?',
      solution: (v) => r`The − input is a virtual ground at 0 V. The input current is 0.5 V / (${si(v.rs, 'Ω')} + 10 kΩ) = ${si(0.5 / (10e3 + v.rs), 'A')}.

This current flows on through 100 kΩ, away from the − input. Output: −${si(0.5 / (10e3 + v.rs), 'A')} × 100 kΩ = **${si(-50e3 / (10e3 + v.rs), 'V')}**.

Without source resistance you would get −5 V. A non-inverting input would not have this error.`,
    }),
    numeric({
      id: 'resistor-for-gain',
      reps: 3,
      vars: { g: [3, 11, 21, 48], rg: [1000, 2200, 4700, 10e3] },
      prompt: (v) => r`A **non-inverting** amplifier must have a gain of ${v.g}. $R_g$ is ${si(v.rg, 'Ω')}. Which **feedback resistor** do you calculate?`,
      answer: (v) => (v.g - 1) * v.rg,
      unit: 'Ω',
      hint: 'Part of the gain is there even without any current in the resistors.',
      solution: (v) => r`Gain = 1 + $R_f/R_g$, so $R_f$ = (${v.g} − 1) × ${si(v.rg, 'Ω')} = **${si((v.g - 1) * v.rg, 'Ω')}**.

An inverting amplifier would need ${v.g} × ${si(v.rg, 'Ω')} for the same size of gain.`,
    }),
    {
      id: 'draw-non-inverting',
      kind: 'wire',
      prompt: 'Draw a **non-inverting amplifier with a gain of 11** from memory. You have one op-amp on ±12 V and two resistors. Set their values too.',
      analysis: { type: 'dc' },
      fixed: [
        { t: 'V', a: [0, 4], b: [0, 7], id: 'V1', value: 0.2 }, { t: 'GND', at: [0, 7] },
        { t: 'W', a: [0, 4], b: [2, 4] }, { t: 'TERM', at: [2, 4], label: 'Vin' }, { t: 'TERM', at: [12, 4], label: 'Vout' },
      ],
      palette: [{ t: 'OPAMP', id: 'U1', rails: [-10.5, 10.5] }, { t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }],
      probes: [{ at: [2, 4], name: 'Vin' }, { at: [12, 4], name: 'Vout' }],
      goals: [
        { text: '0.2 V in gives 2.2 V out (within 2 %)', measure: { v: [12, 4] }, min: 2.156, max: 2.244 },
        { text: '−0.5 V in gives −5.5 V out (within 2 %)', measure: { v: [12, 4] }, when: { V1: -0.5 }, min: -5.61, max: -5.39 },
        { text: 'The source delivers less than 1 µA', measure: { i: 'V1' }, min: -1e-6, max: 1e-6 },
      ],
      solution: [
        { t: 'OPAMP', at: [9, 3], id: 'U1', rails: [-10.5, 10.5] }, { t: 'W', a: [2, 4], b: [6, 4] },
        { t: 'R', a: [5, 2], b: [2, 2], id: 'R1', value: 10e3 }, { t: 'GND', at: [2, 2] }, { t: 'W', a: [5, 2], b: [6, 2] },
        { t: 'W', a: [5, 0], b: [5, 2] }, { t: 'R', a: [5, 0], b: [9, 0], id: 'R2', value: 100e3 }, { t: 'W', a: [9, 0], b: [9, 3] },
        { t: 'W', a: [9, 3], b: [12, 3] }, { t: 'W', a: [12, 3], b: [12, 4] },
      ],
      hint: 'The third goal tells you which input the signal goes to. The two resistors divide the output for the other input.',
    },
    {
      id: 'stuck-output',
      kind: 'choice',
      prompt: 'You build a non-inverting amplifier with a gain of 11 on a 5 V supply. With 0.2 V at the input, the output stays near 5 V. You measure 0.2 V on one input pin and about 0.45 V on the other. What is the most likely fault?',
      options: [
        { text: 'The + and − input pins are swapped', correct: true, why: 'The divider brings back 5 V / 11 = 0.45 V. If this goes to the + input, a higher output pushes itself even higher: positive feedback.' },
        { text: 'The feedback resistor is not connected', why: 'Then the − input would sit at 0 V through the 10 kΩ. You would not measure 0.45 V there.' },
        { text: 'The op-amp has no supply voltage', why: 'Without a supply the output could not stay near 5 V. The output is clearly being driven high.' },
        { text: 'The input voltage is too large for this gain', why: '0.2 V × 11 = 2.2 V, well inside a 5 V supply. This amplifier should not be at its limit.' },
      ],
      hint: 'Rule 2 is broken: the inputs are not equal. Where does the 0.45 V come from?',
    },
    {
      id: 'fault-amplifier',
      kind: 'fault',
      prompt: 'The divider R1 makes about 0.22 V, and the amplifier should turn it into 2.4 V. The op-amp runs from 5 V. The board does not work. Measure, use the two rules, and name the broken part. Parts without a number are good.',
      parts: [
        { t: 'VCC', at: [0, 1], value: 5, label: '5 V' }, { t: 'R', a: [0, 1], b: [0, 4], id: 'R1', value: 220e3 },
        { t: 'R', a: [0, 4], b: [0, 7], value: 10e3, label: '10 kΩ' }, { t: 'GND', at: [0, 7] }, { t: 'DOT', at: [0, 4] }, { t: 'W', a: [0, 4], b: [7, 4] },
        ...stage(2, { t: 'R', a: [6, 2], b: [3, 2], value: 10e3, label: '10 kΩ' }, { t: 'R', a: [6, 0], b: [10, 0], id: 'R2', value: 100e3 }),
        { t: 'R', a: [13, 3], b: [13, 6], value: 10e3, label: 'load 10 kΩ' }, { t: 'GND', at: [13, 6] },
      ],
      faults: [
        { id: 'R1', how: 'open', why: 'The + input is at 0 V, so nothing arrives there. The amplifier itself follows its rules: both inputs are equal and the output is near 0 V.' },
        { id: 'R2', how: 'open', why: 'The + input is right, but the − input sits at 0 V: nothing comes back from the output. Without feedback the small difference drives the output to the supply.' },
        { id: 'R2', how: 'short', why: 'The output is equal to the input. With the feedback resistor bridged, the amplifier is a follower.' },
        { id: 'U1', how: 'open', why: 'The input is right, but the output is at 0 V and the inputs differ. A working op-amp with this difference would drive its output to the supply.' },
      ],
      hint: 'Start at the + input. Then compare it with the − input: are they equal?',
    },
    numeric({
      id: 'input-limit',
      vars: { rf: [100e3, 220e3, 470e3] },
      prompt: (v) => r`An MCP6002 runs from a single 5 V supply. Its output reaches to within 25 mV of each supply rail (light load). The non-inverting amplifier uses $R_g$ = 10 kΩ and $R_f$ = ${si(v.rf, 'Ω')}. What is the **largest input voltage** before the output clips?`,
      answer: (v) => 4.975 / (1 + v.rf / 10e3),
      unit: 'V',
      hint: 'Find the highest possible output. Then go backwards through the gain.',
      solution: (v) => r`Highest output: 5 V − 25 mV = 4.975 V.

Gain: 1 + ${si(v.rf, 'Ω')} / 10 kΩ = ${si(1 + v.rf / 10e3)}.

Largest input: 4.975 V / ${si(1 + v.rf / 10e3)} = **${si(4.975 / (1 + v.rf / 10e3), 'V')}**. Above this, rule 2 no longer holds: the inputs move apart.`,
    }),
    {
      id: 'sketch-clipping',
      kind: 'sketch',
      prompt: 'An inverting amplifier has a gain of −10. Its output can reach from −7.5 V to +7.5 V. The input is a 1 V peak sine (dashed). Draw the **output**.',
      x: { label: 'Time', min: 0, max: 1e-3, unit: 's' },
      y: { label: 'Voltage', min: -12, max: 12, unit: 'V' },
      handles: [0, 0.1e-3, 0.25e-3, 0.4e-3, 0.5e-3, 0.6e-3, 0.75e-3, 0.9e-3, 1e-3],
      target: (t) => -Math.max(-7.5, Math.min(7.5, 10 * Math.sin(2000 * Math.PI * t))),
      tolerance: 1.2,
      given: [{ label: 'input', f: (t) => Math.sin(2000 * Math.PI * t) }],
      hint: 'First the sign, then the size, and last the limits.',
      why: 'The output is the input upside down and ten times larger, so it wants to reach 10 V. It stops at 7.5 V and stays there until the wanted value comes back inside the limits: flat tops.',
    },
    {
      id: 'gain-lab',
      kind: 'lab',
      lab: 'opamp',
      prompt: 'Set the same two resistors as an inverting and as a non-inverting amplifier and compare the gains. Then raise the input until the output clips, and find how far from the supply it stops with and without a rail-to-rail output (one that reaches almost to the supply). Finish with an amplifier for a small supply.',
    },
    {
      id: 'build-gain-11',
      kind: 'build',
      prompt: 'Build a gain of 11 with an MCP6002 on 5 V, and check both rules with a multimeter.',
      steps: [
        'Power the MCP6002 from 5 V: pin 8 to plus, pin 4 to ground, 100 nF directly between them.',
        'Connect 10 kΩ from pin 2 (− input) to ground and 100 kΩ from pin 1 (output) to pin 2.',
        'Make a small input voltage: 47 kΩ from 5 V, then a 10 kΩ potentiometer to ground. The wiper goes to pin 3 (+ input).',
        'For inputs of 0.1 V, 0.2 V, 0.4 V and 0.6 V, measure pins 1, 2 and 3.',
        'Calculate the gain each time. Then replace the 100 kΩ with a wire and remove the 10 kΩ. Measure again.',
        'Tie the unused half: connect pin 6 to pin 7, and pin 5 to the middle of two 10 kΩ resistors between 5 V and ground.',
      ],
      checks: [
        {
          ask: 'Input at about 0.4 V: what is pin 1 divided by pin 3?', unit: '', min: 10, max: 12.1,
          low: 'If it is near 1, the 10 kΩ from pin 2 to ground is missing. If it is a little low, check the supply: the output cannot pass 5 V.',
          high: 'The feedback resistor is larger than 100 kΩ, or the 10 kΩ is really a smaller value. If pin 1 is near 5 V, the inputs are swapped.',
        },
        {
          ask: 'Input at about 0.6 V: what voltage is on pin 2?', unit: 'V', min: 0.4, max: 0.51,
          low: 'Pin 2 should be the output divided by 11. Near 0 V means that no feedback arrives: check the 100 kΩ.',
          high: 'If pin 2 still equals pin 3, the output is not at its limit. Check that the supply is 5 V and not more.',
        },
        {
          ask: 'With the wire in place of the 100 kΩ and without the 10 kΩ, what does the output do?',
          options: [
            { text: 'It is equal to the input', correct: true, why: 'The whole output comes back to the − input, so both must be equal.' },
            { text: 'It is still 11 times the input', why: 'The gain came from the two resistors. They are gone.' },
            { text: 'It stays near 5 V', why: 'Then the feedback is open or on the wrong input. Check the wire from pin 1 to pin 2.' },
          ],
        },
      ],
      expect: r`Outputs near 1.1 V, 2.2 V and 4.4 V, with pins 2 and 3 equal to within about 5 mV. At 0.6 V the output stops just below 5 V and pin 2 stays at about 0.45 V: feedback has lost control.

At small inputs the gain may look wrong. An offset of up to 4.5 mV is multiplied too: up to 50 mV at the output. With the wire you get a follower: output equals input.

If the output is always near 5 V, check pins 2 and 3 for a swap.`,
    },
    numeric({
      id: 'output-current',
      vars: { vin: [0.5, 1, 1.5], rl: [100, 220, 1000] },
      prompt: (v) => r`A non-inverting amplifier uses two 10 kΩ resistors (gain 2) and gets ${si(v.vin, 'V')}. It drives a load of ${si(v.rl, 'Ω')} to ground. What **current** must the op-amp output deliver in total?`,
      answer: (v) => (2 * v.vin) / v.rl + v.vin / 10e3,
      unit: 'A',
      hint: 'Two paths leave the output: the load and the feedback resistors.',
      solution: (v) => r`Output: 2 × ${si(v.vin, 'V')} = ${si(2 * v.vin, 'V')}.

Load: ${si(2 * v.vin, 'V')} / ${si(v.rl, 'Ω')} = ${si((2 * v.vin) / v.rl, 'A')}. Feedback: ${si(v.vin, 'V')} / 10 kΩ = ${si(v.vin / 10e3, 'A')}.

Total: **${si((2 * v.vin) / v.rl + v.vin / 10e3, 'A')}**. ${(2 * v.vin) / v.rl > 0.015 ? 'That is close to or beyond what an MCP6002 can give (about 23 mA into a short). Add a transistor or choose a stronger op-amp.' : 'An MCP6002 can do this, but the output no longer comes as close to the supply as without a load.'}`,
    }),
    {
      id: 'two-ranges',
      kind: 'circuit',
      prompt: 'Design a meter input with two ranges. With S1 open the gain is 2. With S1 closed it is 10 to 11. The feedback resistor is 47 kΩ and the input is 0.4 V. The op-amp runs from 5 V. Choose R1 and R2.',
      analysis: { type: 'dc' },
      parts: [
        { t: 'R', a: [2, 2], b: [2, 5], id: 'R2', value: 10e3 }, { t: 'SW', a: [2, 5], b: [2, 8], id: 'S1' }, { t: 'GND', at: [2, 8] },
        { t: 'W', a: [2, 2], b: [9, 2] }, { t: 'DOT', at: [5, 2] }, { t: 'R', a: [5, 2], b: [5, 5], id: 'R1', value: 10e3 }, { t: 'GND', at: [5, 5] },
        { t: 'DOT', at: [8, 2] }, { t: 'W', a: [8, 0], b: [8, 2] }, { t: 'R', a: [8, 0], b: [12, 0], id: 'Rf', value: 47e3 }, { t: 'W', a: [12, 0], b: [12, 3] },
        { t: 'V', a: [9, 4], b: [9, 7], id: 'V1', value: 0.4 }, { t: 'GND', at: [9, 7] },
        { t: 'OPAMP', at: [12, 3], id: 'U1', label: 'U1', rails: RAILS }, { t: 'DOT', at: [12, 3] },
        { t: 'W', a: [12, 3], b: [14, 3] }, { t: 'TERM', at: [14, 3], label: 'Vout' },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 1e6, e12: true }, { id: 'R2', min: 1000, max: 1e6, e12: true }],
      probes: [{ at: [14, 3], name: 'Vout' }],
      goals: [
        { text: 'S1 open: gain 2, so 0.8 V (within 2 %)', measure: { v: [14, 3] }, when: { S1: false }, min: 0.784, max: 0.816 },
        { text: 'S1 closed: gain 10 to 11, so 4.0 V to 4.4 V', measure: { v: [14, 3] }, when: { S1: true }, min: 4, max: 4.4 },
      ],
      solution: { R1: 47e3, R2: 5600 },
      hint: 'Solve the range with S1 open first: only R1 counts there. With S1 closed, R1 and R2 are in parallel.',
    },
    {
      id: 'choose-topology',
      kind: 'choice',
      prompt: 'A sensor gives 0 to 0.3 V and has 100 kΩ of internal resistance. You need about 0 to 3 V, on a 5 V MCP6002. Which circuit do you choose?',
      options: [
        { text: 'Non-inverting, 91 kΩ and 10 kΩ', correct: true, why: 'Gain 10.1, and the + input draws almost no current. The 100 kΩ of the sensor makes no difference.' },
        { text: 'Inverting, 100 kΩ and 10 kΩ', why: 'The sensor resistance adds to the 10 kΩ, so the gain falls to about 0.9. The output would also have to go negative.' },
        { text: 'Non-inverting, 91 Ω and 10 Ω', why: 'At 3 V the feedback path takes 30 mA. The MCP6002 output gives at most about 23 mA, even into a short.' },
        { text: 'Non-inverting, 91 MΩ and 10 MΩ', why: 'The gain is right on paper. But noise is high, and a few picofarads of stray capacitance at the − input make it slow or unstable.' },
      ],
      hint: 'First decide which input the sensor may load. Then check the current in the feedback resistors.',
    },
  ],
} satisfies Lesson as Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw

/** Difference amplifier: V1 through R1 to the − input, V2 through R3 to the + input, output at [14, 3]. */
const difference = (v1: number, v2: number, r1: Part, r2: Part, r3: Part, r4: Part, rails: [number, number]): Part[] => [
  { t: 'V', a: [0, 2], b: [0, 8], id: 'V1', value: v1 }, { t: 'GND', at: [0, 8] }, { t: 'W', a: [0, 2], b: [3, 2] }, r1,
  { t: 'V', a: [3, 4], b: [3, 8], id: 'V2', value: v2 }, { t: 'GND', at: [3, 8] }, r3,
  { t: 'DOT', at: [7, 4] }, r4, { t: 'GND', at: [7, 8] }, { t: 'W', a: [7, 2], b: [9, 2] }, { t: 'W', a: [7, 4], b: [9, 4] },
  { t: 'DOT', at: [8, 2] }, { t: 'W', a: [8, 0], b: [8, 2] }, r2, { t: 'W', a: [12, 0], b: [12, 3] },
  { t: 'OPAMP', at: [12, 3], id: 'U1', label: 'U1', rails }, { t: 'DOT', at: [12, 3] },
  { t: 'W', a: [12, 3], b: [14, 3] }, { t: 'TERM', at: [14, 3], label: 'Vout' },
]

export default {
  id: 'opamp-circuits',
  title: 'Summing, difference and integrator circuits',
  goal: 'After this you can add, subtract and integrate voltages with op-amps, and tell how much resistor errors spoil a subtraction.',
  videos: [
    { id: 'p4FQyOwjhLA', focus: 'How one virtual ground point lets you add several input currents.' },
    { id: 'ltVspUteuuI', focus: 'How four resistors make an op-amp subtract one voltage from another.' },
    { id: 'J62AVFREwxQ', focus: 'What happens when a capacitor takes the place of the feedback resistor.' },
    { id: 'vqtFsU97qw8', focus: 'Three basic op-amp circuits to know by heart, as a review.', optional: true },
  ],
  notes: r`
All three circuits come from the same two rules: no input current, equal input voltages.

**Summing amplifier.** Each input sends its own current into the virtual ground. $R_f$ carries the sum:

$$V_{out} = -R_f\left(\frac{V_1}{R_1} + \frac{V_2}{R_2}\right)$$

**Difference amplifier.** Two equal pairs, $R_1$ at the inputs and $R_2$ for feedback and to ground:

$$V_{out} = \frac{R_2}{R_1}\,(V_2 - V_1)$$

It amplifies the *difference* and rejects what both inputs have in common, the **common-mode voltage** $V_{cm}$. This works only if the two resistor ratios are equal. With resistors of tolerance $t$ (0.01 for 1 %) and gain $G$, the worst-case error at the output is

$$V_{err} \approx V_{cm}\,\frac{4\,t\,G}{1 + G}$$

Example: gain 1, 1 % parts and 10 V in common give up to 0.2 V of error.

Also check the pins: the + input of the op-amp sits at $V_{cm}\,G/(1+G)$, and that must be a voltage the op-amp accepts.

**Integrator.** A capacitor $C$ (F) replaces $R_f$. A constant input makes a ramp:

$$\frac{\Delta V_{out}}{\Delta t} = -\frac{V_{in}}{R\,C}$$

A real integrator also integrates its own tiny offset, forever. It drifts until it hits a rail. Put a large resistor across $C$, or a switch that resets it.

**Common mistake:** building a difference amplifier from 5 % resistors and blaming the op-amp.`,
  schematic: [
    { t: 'TERM', at: [0, 2], label: 'V1' },
    { t: 'R', a: [0, 2], b: [4, 2], label: 'R1' },
    { t: 'DOT', at: [4, 2] },
    { t: 'W', a: [4, 2], b: [6, 2] },
    { t: 'TERM', at: [0, 4], label: 'V2' },
    { t: 'R', a: [0, 4], b: [4, 4], label: 'R1' },
    { t: 'DOT', at: [4, 4] },
    { t: 'W', a: [4, 4], b: [6, 4] },
    { t: 'R', a: [4, 4], b: [4, 8], label: 'R2' },
    { t: 'GND', at: [4, 8] },
    { t: 'OPAMP', at: [9, 3] },
    { t: 'W', a: [4, 0], b: [4, 2] },
    { t: 'R', a: [4, 0], b: [9, 0], label: 'R2' },
    { t: 'W', a: [9, 0], b: [9, 3] },
    { t: 'DOT', at: [9, 3] },
    { t: 'W', a: [9, 3], b: [11, 3] },
    { t: 'TERM', at: [11, 3], label: 'Vout' },
  ],
  exercises: [
    {
      id: 'light-to-voltage',
      kind: 'circuit',
      prompt: 'A photodiode passes a current that grows with the light. Here I1 stands for it: 15 µA in bright light, 1 µA in the shade. Choose the feedback resistor so that bright light gives about 3.3 V. The op-amp runs from 5 V.',
      analysis: { type: 'dc' },
      parts: [
        { t: 'I', a: [2, 2], b: [2, 6], id: 'I1', value: 15e-6 }, { t: 'GND', at: [2, 6] }, { t: 'W', a: [2, 2], b: [5, 2] }, { t: 'DOT', at: [4, 2] },
        { t: 'W', a: [4, 0], b: [4, 2] }, { t: 'R', a: [4, 0], b: [8, 0], id: 'R1', value: 10e3 }, { t: 'W', a: [8, 0], b: [8, 3] },
        { t: 'OPAMP', at: [8, 3], id: 'U1', label: 'MCP6002', rails: [0.025, 4.975] }, { t: 'W', a: [5, 4], b: [5, 6] }, { t: 'GND', at: [5, 6] },
        { t: 'DOT', at: [8, 3] }, { t: 'W', a: [8, 3], b: [11, 3] }, { t: 'TERM', at: [11, 3], label: 'Vout' },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 1e6, e12: true }],
      probes: [{ at: [11, 3], name: 'Vout' }, { at: [2, 2], name: '− input' }],
      goals: [
        { text: 'Bright light: 3.1 V to 3.5 V', measure: { v: [11, 3] }, min: 3.1, max: 3.5 },
        { text: 'Shade (1 µA): 0.2 V to 0.25 V', measure: { v: [11, 3] }, when: { I1: 1e-6 }, min: 0.2, max: 0.25 },
        { text: 'The photodiode stays at 0 V (within 1 mV)', measure: { v: [2, 2] }, min: -1e-3, max: 1e-3 },
      ],
      solution: { R1: 220e3 },
      hint: 'No current goes into the op-amp input. So where must the whole current of the photodiode come from?',
    },
    numeric({
      id: 'weighted-sum',
      vars: { v2: [-0.3, 0.5, 1], r2: [10e3, 22e3] },
      prompt: (v) => r`An inverting summing amplifier on ±12 V has $R_f$ = 47 kΩ. Input 1 is 0.5 V through 10 kΩ. Input 2 is ${si(v.v2, 'V')} through ${si(v.r2, 'Ω')}. What is the **output voltage**? Mind the sign.`,
      answer: (v) => -47e3 * (0.5 / 10e3 + v.v2 / v.r2),
      unit: 'V',
      hint: 'Turn each input into a current towards 0 V. Add the currents with their signs.',
      solution: (v) => r`Input 1: 0.5 V / 10 kΩ = 50 µA. Input 2: ${si(v.v2, 'V')} / ${si(v.r2, 'Ω')} = ${si(v.v2 / v.r2, 'A')}.

Sum: ${si(0.5 / 10e3 + v.v2 / v.r2, 'A')}. It flows through 47 kΩ.

Output: −47 kΩ × ${si(0.5 / 10e3 + v.v2 / v.r2, 'A')} = **${si(-47e3 * (0.5 / 10e3 + v.v2 / v.r2), 'V')}**.`,
    }),
    {
      id: 'draw-summing',
      kind: 'wire',
      prompt: 'Draw a circuit that gives **minus the sum** of V1 and V2, both with the same weight. Use the op-amp (±12 V) and three resistors.',
      analysis: { type: 'dc' },
      fixed: [
        { t: 'V', a: [0, 0], b: [0, 3], id: 'V1', value: 1 }, { t: 'GND', at: [0, 3] }, { t: 'W', a: [0, 0], b: [2, 0] }, { t: 'TERM', at: [1, 0], label: 'V1' },
        { t: 'V', a: [0, 5], b: [0, 8], id: 'V2', value: 2 }, { t: 'GND', at: [0, 8] }, { t: 'W', a: [0, 5], b: [2, 5] }, { t: 'TERM', at: [1, 5], label: 'V2' },
        { t: 'TERM', at: [14, 3], label: 'Vout' },
      ],
      palette: [{ t: 'OPAMP', id: 'U1', rails: [-10.5, 10.5] }, { t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }, { t: 'R', id: 'R3' }],
      probes: [{ at: [14, 3], name: 'Vout' }],
      goals: [
        { text: '1 V and 2 V give −3 V (within 2 %)', measure: { v: [14, 3] }, min: -3.06, max: -2.94 },
        { text: '1 V and −2.5 V give +1.5 V (within 2 %)', measure: { v: [14, 3] }, when: { V2: -2.5 }, min: 1.47, max: 1.53 },
        { text: '−4 V and 2 V give +2 V (within 2 %)', measure: { v: [14, 3] }, when: { V1: -4 }, min: 1.96, max: 2.04 },
      ],
      solution: [
        { t: 'R', a: [2, 0], b: [5, 0], id: 'R1', value: 10e3 }, { t: 'W', a: [5, 0], b: [6, 0] },
        { t: 'R', a: [2, 5], b: [5, 5], id: 'R2', value: 10e3 }, { t: 'W', a: [5, 5], b: [6, 5] }, { t: 'W', a: [6, 0], b: [6, 5] },
        { t: 'W', a: [6, 2], b: [8, 2] }, { t: 'OPAMP', at: [11, 3], id: 'U1', rails: [-10.5, 10.5] },
        { t: 'W', a: [8, 4], b: [8, 6] }, { t: 'GND', at: [8, 6] },
        { t: 'W', a: [7, 0], b: [7, 2] }, { t: 'R', a: [7, 0], b: [11, 0], id: 'R3', value: 10e3 }, { t: 'W', a: [11, 0], b: [11, 3] }, { t: 'W', a: [11, 3], b: [14, 3] },
      ],
      hint: 'The two currents must meet at a point that never moves. Which point of an op-amp circuit stays at 0 V?',
    },
    {
      id: 'tap-plus-divider',
      kind: 'tap',
      prompt: 'This is a difference amplifier. Click the **two** resistors that decide which voltage the + input of the op-amp sees.',
      parts: difference(1, 2,
        { t: 'R', a: [3, 2], b: [7, 2], id: 'R1', value: 10e3 }, { t: 'R', a: [8, 0], b: [12, 0], id: 'R2', value: 47e3 },
        { t: 'R', a: [3, 4], b: [7, 4], id: 'R3', value: 10e3 }, { t: 'R', a: [7, 4], b: [7, 8], id: 'R4', value: 47e3 }, [-10.5, 10.5]),
      answer: ['R3', 'R4'],
      why: 'R3 and R4 are a simple divider from V2 to ground, because the + input takes no current. The op-amp then moves its output until the − input has the same voltage.',
      wrong: {
        R1: 'R1 is at the − input. It carries a current that depends on both inputs.',
        R2: 'R2 is the feedback resistor. It holds the − input at the voltage of the + input; it does not set that voltage.',
      },
    },
    numeric({
      id: 'difference-output',
      reps: 3,
      vars: { v1: [1, 2.2, 3], v2: [0.5, 1.5, 2.5], r2: [22e3, 33e3, 47e3] },
      prompt: (v) => r`A difference amplifier on ±12 V has input resistors of 10 kΩ. The feedback resistor and the resistor to ground are both ${si(v.r2, 'Ω')}. The input on the − side is $V_1$ = ${si(v.v1, 'V')}, the input on the + side is $V_2$ = ${si(v.v2, 'V')}. What is the **output voltage**? Mind the sign.`,
      answer: (v) => ((v.v2 - v.v1) * v.r2) / 10e3,
      unit: 'V',
      hint: 'Subtract first, in the right order. Then multiply by the resistor ratio.',
      solution: (v) => r`$V_2 - V_1$ = ${v.v2} − ${v.v1} = ${si(v.v2 - v.v1, 'V')}.

Gain: ${si(v.r2, 'Ω')} / 10 kΩ = ${v.r2 / 10e3}.

Output: **${si(((v.v2 - v.v1) * v.r2) / 10e3, 'V')}**. The sign is negative when the − side is higher.`,
    }),
    numeric({
      id: 'shunt-amplifier',
      vars: { i: [2, 5, 8], r2: [20e3, 33e3] },
      prompt: (v) => r`A 10 mΩ shunt (a small resistor that measures current) carries ${si(v.i, 'A')}. A difference amplifier reads the voltage across it, with input resistors of 1 kΩ and feedback resistors of ${si(v.r2, 'Ω')}. What is the **output voltage**?`,
      answer: (v) => (v.i * 0.01 * v.r2) / 1000,
      unit: 'V',
      hint: 'First Ohm on the shunt, then the resistor ratio.',
      solution: (v) => r`Shunt voltage: ${si(v.i, 'A')} × 10 mΩ = ${si(v.i * 0.01, 'V')}.

Gain: ${si(v.r2, 'Ω')} / 1 kΩ = ${v.r2 / 1000}.

Output: ${si(v.i * 0.01, 'V')} × ${v.r2 / 1000} = **${si((v.i * 0.01 * v.r2) / 1000, 'V')}**.`,
    }),
    {
      id: 'balance-difference',
      kind: 'circuit',
      prompt: 'Somebody built this difference amplifier with four unequal resistors. When both inputs are at 5 V, the output is not 0 V. Only R4 may change. Find the value that rejects the common voltage. The supply is ±12 V.',
      analysis: { type: 'dc' },
      parts: difference(5, 5,
        { t: 'R', a: [3, 2], b: [7, 2], id: 'R1', value: 10e3 }, { t: 'R', a: [8, 0], b: [12, 0], id: 'R2', value: 47e3 },
        { t: 'R', a: [3, 4], b: [7, 4], id: 'R3', value: 22e3 }, { t: 'R', a: [7, 4], b: [7, 8], id: 'R4', value: 47e3 }, [-10.5, 10.5]),
      adjust: [{ id: 'R4', min: 10e3, max: 200e3, step: 100 }],
      probes: [{ at: [14, 3], name: 'Vout' }],
      goals: [
        { text: 'Both inputs at 5 V: output 0 V (within 15 mV)', measure: { v: [14, 3] }, min: -0.015, max: 0.015 },
        { text: 'Both inputs at 1 V: output 0 V (within 15 mV)', measure: { v: [14, 3] }, when: { V1: 1, V2: 1 }, min: -0.015, max: 0.015 },
        { text: '2.0 V and 2.5 V: output 2.3 V to 2.4 V', measure: { v: [14, 3] }, when: { V1: 2, V2: 2.5 }, min: 2.3, max: 2.4 },
      ],
      solution: { R4: 103.4e3 },
      hint: 'The values do not have to be equal. What has to be equal?',
    },
    numeric({
      id: 'plus-pin-voltage',
      vars: { vcm: [3, 12, 24], r2: [4.7e3, 10e3, 47e3, 100e3] },
      prompt: (v) => r`Both inputs of a difference amplifier are near ${si(v.vcm, 'V')}. The input resistors are 10 kΩ, the other two are ${si(v.r2, 'Ω')}. Which **voltage** does the + pin of the op-amp see?`,
      answer: (v) => (v.vcm * v.r2) / (10e3 + v.r2),
      unit: 'V',
      hint: 'Forget the op-amp for a moment. What do the two resistors at the + pin form?',
      solution: (v) => r`A divider: ${si(v.vcm, 'V')} × ${si(v.r2, 'Ω')} / (10 kΩ + ${si(v.r2, 'Ω')}) = **${si((v.vcm * v.r2) / (10e3 + v.r2), 'V')}**.

${(v.vcm * v.r2) / (10e3 + v.r2) > 5.3 ? 'An op-amp on a 5 V supply would be damaged or at least stop working here. A large gain lifts this pin close to the full common voltage.' : 'An op-amp with rail-to-rail inputs on a 5 V supply accepts this.'}`,
    }),
    numeric({
      id: 'common-mode-error',
      vars: { vcm: [2, 5, 12], g: [1, 10] },
      prompt: (v) => r`A difference amplifier with gain ${v.g} is built from 1 % resistors. Both inputs are at ${si(v.vcm, 'V')}, so the output should be 0 V. What is the **worst-case size of the output error** from the resistors?`,
      answer: (v) => (v.vcm * 0.04 * v.g) / (1 + v.g),
      unit: 'V',
      hint: 'Four resistors can each be wrong by 1 % in the worst direction. Use the error formula of the notes.',
      solution: (v) => r`Error = common voltage × 4 t G / (1 + G) = ${si(v.vcm, 'V')} × 4 × 0.01 × ${v.g} / ${1 + v.g} = **${si((v.vcm * 0.04 * v.g) / (1 + v.g), 'V')}**.

With 0.1 % resistors it would be ten times smaller. This is why you buy matched networks or a ready-made chip for this job.`,
    }),
    {
      id: 'fault-difference',
      kind: 'fault',
      prompt: 'This difference amplifier runs from 5 V. With V1 = 1 V and V2 = 1.5 V the output should be 2.35 V. It is not. Find the broken part. Parts without a number are good.',
      parts: difference(1, 1.5,
        { t: 'R', a: [3, 2], b: [7, 2], id: 'R1', value: 10e3 }, { t: 'R', a: [8, 0], b: [12, 0], value: 47e3, label: '47 kΩ' },
        { t: 'R', a: [3, 4], b: [7, 4], value: 10e3, label: '10 kΩ' }, { t: 'R', a: [7, 4], b: [7, 8], id: 'R4', value: 47e3 }, [0.025, 4.975]),
      faults: [
        { id: 'R1', how: 'open', why: 'V1 has no influence any more. Without current in R1, the output equals the voltage of the + input: about 1.24 V.' },
        { id: 'R4', how: 'open', why: 'The + input sees the full 1.5 V instead of 1.24 V. The divider to ground is missing, so V2 is amplified too much.' },
        { id: 'R4', how: 'short', why: 'The + input is at 0 V. The output would have to go below 0 V, but it cannot leave the supply.' },
        { id: 'U1', how: 'open', why: 'The + input is right, but the − input is at the voltage of V1, and so is the output. Nothing drives the output: no current flows in the feedback resistor.' },
      ],
      hint: 'Calculate the voltage that the + input should have. That separates the two halves of the circuit.',
    },
    numeric({
      id: 'ramp-time',
      vars: { vin: [0.1, 0.5, 1], res: [10e3, 100e3], c: [100e-9, 1e-6] },
      prompt: (v) => r`An integrator has R = ${si(v.res, 'Ω')} and C = ${si(v.c, 'F')}. The capacitor starts empty, then the input steps to ${si(v.vin, 'V')}. How **long** does the output take to reach −5 V?`,
      answer: (v) => (5 * v.res * v.c) / v.vin,
      unit: 's',
      hint: 'The input makes a constant current. How fast does this current charge the capacitor?',
      solution: (v) => r`Current: ${si(v.vin, 'V')} / ${si(v.res, 'Ω')} = ${si(v.vin / v.res, 'A')}.

Speed: ${si(v.vin / v.res, 'A')} / ${si(v.c, 'F')} = ${si(v.vin / v.res / v.c)} V/s.

Time: 5 V / (${si(v.vin / v.res / v.c)} V/s) = **${si((5 * v.res * v.c) / v.vin, 's')}**.`,
    }),
    {
      id: 'sketch-integrator',
      kind: 'sketch',
      prompt: 'An integrator has R = 10 kΩ and C = 100 nF. The input (dashed) is +1 V for 2 ms, then −1 V for 2 ms. The capacitor starts empty. Draw the **output**.',
      x: { label: 'Time', min: 0, max: 4e-3, unit: 's' },
      y: { label: 'Voltage', min: -4, max: 4, unit: 'V' },
      handles: [0, 1e-3, 2e-3, 3e-3, 4e-3],
      target: (t) => -2 + Math.abs(t - 2e-3) * 1000,
      tolerance: 0.4,
      given: [{ label: 'input', f: (t) => (t < 2e-3 ? 1 : -1) }],
      hint: 'How many volts per millisecond? Then think about the sign.',
      why: 'The slope is 1 V / (10 kΩ × 100 nF) = 1000 V/s, or 1 V per millisecond, with the opposite sign of the input. A positive input makes the output fall. The output does not jump when the input does: only its slope changes.',
    },
    {
      id: 'drifting-integrator',
      kind: 'choice',
      prompt: 'You ground the input of a new integrator. The output should stay at 0 V. Instead it creeps to the supply rail within a minute and stays there. All parts are good. What is the right fix?',
      options: [
        { text: 'Put a large resistor across the capacitor', correct: true, why: 'It limits the gain at DC, so the offset is amplified by a fixed amount instead of adding up forever. At signal frequencies the capacitor still dominates.' },
        { text: 'Replace the capacitor with a larger one', why: 'The drift becomes slower, but it never stops. The output still reaches the rail in the end.' },
        { text: 'Make the input resistor ten times smaller', why: 'This makes the integrator faster, for the signal and for the offset. The rail is reached even sooner.' },
        { text: 'Raise the supply voltage of the op-amp', why: 'The output only takes longer to reach a rail that is further away. The cause is still there.' },
      ],
      hint: 'What does an integrator do with a constant error of a few millivolts?',
    },
    {
      id: 'tame-integrator',
      kind: 'circuit',
      prompt: 'Design a real integrator. Its gain must be 1 (0 dB) at 1 kHz. R2 limits the gain for dc, so that a small offset cannot drive the output to the supply. But R2 must not spoil the integration at 100 Hz. C1 stays 10 nF.',
      analysis: { type: 'ac', from: 0.1, to: 10e3 },
      parts: [
        { t: 'AC', a: [0, 2], b: [0, 6], id: 'V1', value: 0.1, freq: 1000 }, { t: 'GND', at: [0, 6] }, { t: 'R', a: [0, 2], b: [4, 2], id: 'R1', value: 100e3 },
        { t: 'DOT', at: [4, 2] }, { t: 'W', a: [4, 2], b: [5, 2] }, { t: 'W', a: [4, -2], b: [4, 2] }, { t: 'DOT', at: [4, 0] },
        { t: 'C', a: [4, 0], b: [8, 0], id: 'C1', value: 10e-9 }, { t: 'R', a: [4, -2], b: [8, -2], id: 'R2', value: 100e3 },
        { t: 'W', a: [8, -2], b: [8, 3] }, { t: 'DOT', at: [8, 0] }, { t: 'OPAMP', at: [8, 3], id: 'U1', label: 'U1', rails: [-10.5, 10.5] },
        { t: 'W', a: [5, 4], b: [5, 6] }, { t: 'GND', at: [5, 6] }, { t: 'DOT', at: [8, 3] }, { t: 'W', a: [8, 3], b: [11, 3] }, { t: 'TERM', at: [11, 3], label: 'Vout' },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 1e6, e12: true }, { id: 'R2', min: 10e3, max: 10e6, e12: true }],
      probes: [{ at: [11, 3], name: 'Vout' }],
      goals: [
        { text: 'Gain 0 dB at 1 kHz (within 0.7 dB)', measure: { v: [11, 3] }, stat: 'db', freq: 1000, min: -0.7, max: 0.7 },
        { text: 'Still integrating at 100 Hz: at least 20 dB', measure: { v: [11, 3] }, stat: 'db', freq: 100, min: 20 },
        { text: 'At most 41 dB for very slow signals (0.1 Hz)', measure: { v: [11, 3] }, stat: 'db', freq: 0.1, max: 41 },
      ],
      solution: { R1: 15e3, R2: 1.5e6 },
      hint: 'At 1 kHz, compare R1 with the reactance of C1. For very slow signals C1 is open: what sets the gain then?',
    },
    {
      id: 'mismatch-sim',
      kind: 'build',
      sim: 'amp-diff.txt',
      prompt: 'This simulated difference amplifier has four 1 kΩ resistors. Both inputs carry the same 5 V, 60 Hz hum. One of them also carries a 1 V square wave. Find out how good the matching must be.',
      steps: [
        'Look at the two inputs and the output. Which part of the signal disappears?',
        'Double-click the feedback resistor (from the output to the − input) and set it to 1.1 kΩ. Look for hum at the output.',
        'Predict the size of the hum: it is the 5 V times the error of the subtraction.',
        'Set it to 1.01 kΩ, a normal 1 % error, and compare.',
        'Now also set the resistor from the − input to its source to 1.01 kΩ. What happens, and why?',
      ],
      checks: [
        {
          ask: 'With 1.1 kΩ: how far does the hum move the output up from the middle of a flat part (peak, not peak to peak)?', unit: 'V', min: 0.18, max: 0.32,
          low: 'Check that the resistor from the output to the − input is really 1.1 kΩ, and that you read the output, not an input.',
          high: 'If you read about 0.5 V, you measured from peak to peak. Take half of it. If it is several volts, the wrong resistor was changed.',
        },
        {
          ask: 'What happens when both resistors at the − input are 1.01 kΩ?',
          options: [
            { text: 'The hum disappears again', correct: true, why: 'The ratio on the − side is 1 again, equal to the ratio on the + side.' },
            { text: 'The hum doubles, because there are two errors', why: 'The two errors cancel in the ratio. Look again at which two resistors you changed.' },
            { text: 'The square wave disappears as well', why: 'The square wave is a real difference between the inputs. It is still amplified by 1.' },
          ],
        },
      ],
      expect: r`At first the hum cancels and only the 1 V square wave remains. With 1.1 kΩ the output is V/2 × 2.1 − 1.1 V = −0.05 V for the common part: about 0.25 V of 60 Hz hum on top of the square wave. With 1.01 kΩ it is about 25 mV.

When both resistors at the − input are 1.01 kΩ the hum disappears again. The *ratios* must be equal, not the values.`,
    },
    {
      id: 'bipolar-to-single',
      kind: 'circuit',
      prompt: r`Real job: a sensor gives −1 V to +1 V, and a controller pin accepts only 0 V to 5 V. The amplifier has only a 5 V supply. Choose Rf and R2 so that the whole range fits. An inverted output is fine.`,
      analysis: { type: 'dc' },
      parts: [
        { t: 'V', a: [0, 2], b: [0, 6], id: 'V1', value: 1 }, { t: 'GND', at: [0, 6] }, { t: 'R', a: [0, 2], b: [4, 2], id: 'Rin', value: 10e3 },
        { t: 'W', a: [4, 2], b: [6, 2] }, { t: 'DOT', at: [5, 2] }, { t: 'W', a: [5, 0], b: [5, 2] }, { t: 'R', a: [5, 0], b: [9, 0], id: 'Rf', value: 10e3 }, { t: 'W', a: [9, 0], b: [9, 3] },
        { t: 'OPAMP', at: [9, 3], id: 'U1', label: 'MCP6002', rails: [0.025, 4.975] }, { t: 'W', a: [6, 4], b: [6, 6] }, { t: 'DOT', at: [6, 6] },
        { t: 'VCC', at: [2, 6], value: 5, label: '5 V' }, { t: 'R', a: [2, 6], b: [6, 6], id: 'R1', value: 10e3 }, { t: 'R', a: [6, 6], b: [6, 9], id: 'R2', value: 10e3 }, { t: 'GND', at: [6, 9] },
        { t: 'DOT', at: [9, 3] }, { t: 'W', a: [9, 3], b: [12, 3] }, { t: 'TERM', at: [12, 3], label: 'Vout' },
      ],
      adjust: [{ id: 'Rf', min: 1000, max: 1e6, e12: true }, { id: 'R2', min: 100, max: 100e3, e12: true }],
      probes: [{ at: [12, 3], name: 'Vout' }, { at: [6, 6], name: '+ input' }],
      goals: [
        { text: '+1 V in: output 0.2 V to 0.6 V', measure: { v: [12, 3] }, when: { V1: 1 }, min: 0.2, max: 0.6 },
        { text: '−1 V in: output 4.4 V to 4.8 V', measure: { v: [12, 3] }, when: { V1: -1 }, min: 4.4, max: 4.8 },
      ],
      solution: { Rf: 22e3, R2: 1800 },
      hint: 'First the gain: 2 V of input must become about 4.2 V of output. Then find the + voltage that puts 0 V in at the middle. For the + input this is a non-inverting amplifier.',
    },
    {
      id: 'choose-high-side-sense',
      kind: 'choice',
      prompt: 'You must measure 0 to 5 A in the plus wire of a 24 V ±10 % supply, with a 10 mΩ shunt. The amplifier runs from 5 V. Which solution do you choose?',
      options: [
        { text: 'INA240A1 current sense amplifier, inputs rated −4 V to 80 V', correct: true, why: 'Its input range does not depend on its 5 V supply. With a gain of 20 it gives 0 to 1 V, and the matched resistors are inside.' },
        { text: 'INA180A1 current sense amplifier, inputs rated −0.2 V to 26 V', why: 'The supply may reach 26.4 V, above the input range. It would work on your desk and may fail at a customer.' },
        { text: 'MCP6002 as difference amplifier, gain 20, 0.1 % resistors', why: 'The + input of the op-amp would sit near 23 V. The chip runs from 5 V and accepts at most 5.3 V there.' },
        { text: 'MCP6002 as non-inverting amplifier, gain 20, 0.1 % resistors', why: 'It would measure from ground: 24 V instead of 50 mV. The shunt voltage would be lost and the chip damaged.' },
      ],
      hint: 'Calculate the highest voltage on the plus wire. Then find the voltage at each input pin.',
    },
  ],
} satisfies Lesson as Lesson

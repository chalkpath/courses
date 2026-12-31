import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw

/** The circuit of the notes with 10 kΩ everywhere and REF at 0 V. Outputs: A1 [5, 2], A2 [5, 12], A3 [15, 7]. */
const inAmp = (rg: number, rails: [number, number], v1 = 1.65, v2 = 1.66): Part[] => [
  { t: 'V', a: [0, 1], b: [0, 4], id: 'V1', value: v1 }, { t: 'GND', at: [0, 4] }, { t: 'W', a: [0, 1], b: [2, 1] }, { t: 'OPAMP', at: [5, 2], id: 'A1', label: 'A1', flip: true, rails },
  { t: 'V', a: [0, 13], b: [0, 16], id: 'V2', value: v2 }, { t: 'GND', at: [0, 16] }, { t: 'W', a: [0, 13], b: [2, 13] }, { t: 'OPAMP', at: [5, 12], id: 'A2', label: 'A2', rails },
  { t: 'W', a: [2, 3], b: [2, 5] }, { t: 'DOT', at: [2, 5] }, { t: 'R', a: [2, 5], b: [5, 5], value: 10e3, label: '10 kΩ' }, { t: 'W', a: [5, 2], b: [5, 5] }, { t: 'DOT', at: [5, 2] },
  { t: 'R', a: [2, 5], b: [2, 9], id: 'RG', value: rg },
  { t: 'W', a: [2, 9], b: [2, 11] }, { t: 'DOT', at: [2, 9] }, { t: 'R', a: [2, 9], b: [5, 9], value: 10e3, label: '10 kΩ' }, { t: 'W', a: [5, 9], b: [5, 12] }, { t: 'DOT', at: [5, 12] },
  { t: 'R', a: [5, 2], b: [9, 2], value: 10e3, label: '10 kΩ' }, { t: 'R', a: [5, 12], b: [9, 12], value: 10e3, label: '10 kΩ' }, { t: 'DOT', at: [9, 2] }, { t: 'DOT', at: [9, 12] },
  { t: 'W', a: [9, 2], b: [9, 6] }, { t: 'W', a: [9, 6], b: [10, 6] }, { t: 'W', a: [9, 8], b: [9, 12] }, { t: 'W', a: [9, 8], b: [10, 8] }, { t: 'OPAMP', at: [13, 7], id: 'A3', label: 'A3', rails },
  { t: 'R', a: [9, 2], b: [13, 2], value: 10e3, label: '10 kΩ' }, { t: 'W', a: [13, 2], b: [13, 7] }, { t: 'R', a: [9, 12], b: [13, 12], value: 10e3, label: '10 kΩ' }, { t: 'GND', at: [13, 12] },
  { t: 'DOT', at: [13, 7] }, { t: 'W', a: [13, 7], b: [15, 7] }, { t: 'TERM', at: [15, 7], label: 'Vout' },
]
/** Thermal noise density in V/√Hz at 25 °C: √(4kTR) */
const thermal = (res: number) => Math.sqrt(4 * 1.381e-23 * 298 * res)

export default {
  id: 'instrumentation-noise',
  title: 'Instrumentation amplifiers and noise',
  goal: 'After this you can amplify a millivolt signal that sits on a large common voltage, and calculate how much noise you will see.',
  videos: [
    { id: 'VfJ2AHO2aHg', focus: 'How three op-amps form an instrumentation amplifier, and why it is better than a single difference amplifier.' },
    { id: 'ywChrIRIXWQ', focus: 'How to go from the noise density in a datasheet to RMS noise.' },
    { id: 'ZhvdfHGORdQ', focus: 'The same step in more detail, as part of a series on op-amp noise.' },
    { id: 'ktKTxEsQzlg', focus: 'Which situations call for an instrumentation amplifier.', optional: true },
    { id: 'Y0jkPLuFdnM', focus: 'A long practical tutorial on the input noise voltage of op-amps.', optional: true },
  ],
  notes: r`
### Instrumentation amplifier (in-amp)
It amplifies the difference between two inputs, like a difference amplifier. But both inputs draw almost no current, and matched resistors are inside the chip. One resistor $R_G$ (Ω) sets the gain. For the INA333:

$$G = 1 + \frac{100\text{ k}\Omega}{R_G}$$

Check three things:

- **Hidden clipping.** Inside, the first two op-amps reach $V_{cm} \pm G V_d/2$. $V_{cm}$ is the common voltage and $V_d$ the difference (V). Both must stay inside the supply, even if the final output looks normal.
- **Bias current path.** Each input needs a DC path to ground, or it floats away.
- **REF pin.** The output is measured from this pin. Drive it from a low resistance.

### Noise
Datasheets give a noise **density** $e_n$ in nV/√Hz. RMS noise grows with the square root of the bandwidth:

$$V_{n} = e_n\,\sqrt{1.57\,f_c}\; G$$

$f_c$ is the −3 dB frequency (Hz) of a first-order filter. The 1.57 counts the noise above the corner. Peak-to-peak noise is about 6.6 times RMS.

Resistors make noise too: 4 nV/√Hz for 1 kΩ, growing with √R.

**Independent noises add as squares:** $\sqrt{a^2 + b^2}$. So the largest one decides, and the small ones hardly matter.

**Rule:** put the gain first, then limit the bandwidth to what you need.

**Common mistake:** buying a quieter op-amp when a 100 kΩ resistor makes most of the noise.`,
  schematic: [
    { t: 'TERM', at: [0, 1], label: 'Vin−' },
    { t: 'W', a: [0, 1], b: [2, 1] },
    { t: 'OPAMP', at: [5, 2], label: 'A1', flip: true },
    { t: 'W', a: [2, 3], b: [2, 5] },
    { t: 'R', a: [2, 5], b: [5, 5], label: 'R' },
    { t: 'W', a: [5, 2], b: [5, 5] },
    { t: 'R', a: [2, 5], b: [2, 9], label: 'RG' },
    { t: 'DOT', at: [2, 5] },
    { t: 'DOT', at: [2, 9] },
    { t: 'R', a: [2, 9], b: [5, 9], label: 'R' },
    { t: 'W', a: [5, 9], b: [5, 12] },
    { t: 'OPAMP', at: [5, 12], label: 'A2' },
    { t: 'W', a: [2, 9], b: [2, 11] },
    { t: 'W', a: [0, 13], b: [2, 13] },
    { t: 'TERM', at: [0, 13], label: 'Vin+' },
    { t: 'DOT', at: [5, 2] },
    { t: 'DOT', at: [5, 12] },
    { t: 'R', a: [5, 2], b: [9, 2], label: 'R' },
    { t: 'R', a: [5, 12], b: [9, 12], label: 'R' },
    { t: 'W', a: [9, 2], b: [9, 6] },
    { t: 'W', a: [9, 8], b: [9, 12] },
    { t: 'W', a: [9, 6], b: [10, 6] },
    { t: 'W', a: [9, 8], b: [10, 8] },
    { t: 'OPAMP', at: [13, 7], label: 'A3' },
    { t: 'DOT', at: [9, 2] },
    { t: 'R', a: [9, 2], b: [13, 2], label: 'R' },
    { t: 'W', a: [13, 2], b: [13, 7] },
    { t: 'DOT', at: [9, 12] },
    { t: 'R', a: [9, 12], b: [13, 12], label: 'R' },
    { t: 'TERM', at: [13, 12], label: 'REF' },
    { t: 'DOT', at: [13, 7] },
    { t: 'W', a: [13, 7], b: [15, 7] },
    { t: 'TERM', at: [15, 7], label: 'Vout' },
  ],
  exercises: [
    {
      id: 'tap-gain-part',
      kind: 'tap',
      prompt: 'You want more gain, but the circuit must still reject the common voltage. Click the **one** resistor that you may change.',
      parts: inAmp(220, [-5, 5]).map((p) => (p.t === 'R' && !p.id ? { ...p, id: `R${p.a.join('')}` } : p)),
      answer: ['RG'],
      why: 'RG changes the gain of both halves by the same amount. All other resistors work in pairs. If you change one of a pair, the pair no longer matches, and the common voltage gets through.',
      wrong: {
        A1: 'The op-amps have a huge gain that you cannot use directly. The resistors set the gain.',
        A2: 'The op-amps have a huge gain that you cannot use directly. The resistors set the gain.',
        A3: 'The op-amps have a huge gain that you cannot use directly. The resistors set the gain.',
      },
    },
    {
      id: 'tune-in-amp',
      kind: 'circuit',
      prompt: 'This in-amp is built from three op-amps on 3.3 V, with 10 kΩ everywhere. V1 and V2 come from a bridge sensor: 1.65 V and 1.66 V. Choose RG so that this difference of 10 mV gives 0.9 V to 0.95 V at the output. Watch the output of A2 as well.',
      analysis: { type: 'dc' },
      parts: inAmp(10e3, [0.02, 3.28]),
      adjust: [{ id: 'RG', min: 10, max: 100e3, e12: true }],
      probes: [{ at: [5, 2], name: 'A1 out' }, { at: [5, 12], name: 'A2 out' }, { at: [15, 7], name: 'Vout' }],
      goals: [
        { text: '10 mV gives 0.9 V to 0.95 V', measure: { v: [15, 7] }, min: 0.9, max: 0.95 },
        { text: 'The same with both inputs near 2.5 V', measure: { v: [15, 7] }, when: { V1: 2.5, V2: 2.51 }, min: 0.9, max: 0.95 },
        { text: 'A2 keeps 0.2 V to the supply then', measure: { v: [5, 12] }, when: { V1: 2.5, V2: 2.51 }, max: 3.1 },
      ],
      solution: { RG: 220 },
      hint: 'For this circuit the gain is 1 + 20 kΩ / RG. The 20 kΩ are the two resistors next to RG.',
    },
    numeric({
      id: 'gain-resistor',
      vars: { g: [21, 51, 101, 201] },
      prompt: (v) => r`A bridge sensor (four resistors with two output wires, both near half the supply) needs a gain of ${v.g}. You use an INA333. What value must the **gain resistor** $R_G$ have?`,
      answer: (v) => 100e3 / (v.g - 1),
      unit: 'Ω',
      hint: 'Solve the gain equation of the chip for the resistor. Do not forget the 1.',
      solution: (v) => r`G − 1 = 100 kΩ / $R_G$, so $R_G$ = 100 kΩ / ${v.g - 1} = **${si(100e3 / (v.g - 1), 'Ω')}**.

Use a 0.1 % resistor with a low temperature coefficient: every error of this one part becomes a gain error.`,
    }),
    numeric({
      id: 'internal-node',
      vars: { vd: [5e-3, 10e-3], g: [101, 201] },
      prompt: (v) => r`An INA333 runs from 3.3 V with a gain of ${v.g}. Both inputs sit near 1.65 V, and their difference is ${si(v.vd, 'V')}. What voltage does the **higher** of the two internal op-amp outputs reach?`,
      answer: (v) => 1.65 + (v.g * v.vd) / 2,
      unit: 'V',
      hint: 'The first stage has all the gain. It moves one output up and the other down by the same amount.',
      solution: (v) => r`Amplified difference: ${v.g} × ${si(v.vd, 'V')} = ${si(v.g * v.vd, 'V')}. Half of it goes up, half goes down: ${si((v.g * v.vd) / 2, 'V')}.

Higher node: 1.65 V + ${si((v.g * v.vd) / 2, 'V')} = **${si(1.65 + (v.g * v.vd) / 2, 'V')}**. This is below 3.3 V, so it works. With a common voltage of 3 V the same signal could already clip inside the chip.`,
    }),
    numeric({
      id: 'cmrr-error',
      reps: 3,
      vars: { db: [60, 80, 100, 120], vcm: [1, 2.5, 10] },
      prompt: (v) => r`Datasheets give the common-mode rejection as CMRR in dB: how much weaker the common voltage acts than a real difference. An amplifier has a CMRR of ${v.db} dB, and its common voltage changes by ${si(v.vcm, 'V')}. How large is the **false difference at the input**?`,
      answer: (v) => v.vcm / 10 ** (v.db / 20),
      unit: 'V',
      hint: 'Turn the dB into a voltage ratio first.',
      solution: (v) => r`${v.db} dB is a ratio of $10^{${v.db}/20}$ = ${10 ** (v.db / 20)}.

${si(v.vcm, 'V')} / ${10 ** (v.db / 20)} = **${si(v.vcm / 10 ** (v.db / 20), 'V')}**. The gain amplifies this error like a real signal.

A difference amplifier with gain 1 and 1 % resistors can be as bad as 34 dB.`,
    }),
    {
      id: 'fault-in-amp',
      kind: 'fault',
      prompt: 'This in-amp runs from ±5 V. The inputs are 1.4 V and 1.9 V and RG is 10 kΩ, so the gain is 3 and the output should be 1.5 V. It is not. Measure each stage and find the broken part. The inputs and the resistors with only a value are good.',
      parts: inAmp(10e3, [-5, 5], 1.4, 1.9).map((p) => (p.t === 'V' ? { ...p, id: undefined, label: si(p.value!, 'V') } : p)),
      faults: [
        { id: 'RG', how: 'open', why: 'The two halves are now simple followers. The gain is 1, so the output is only 0.5 V.' },
        { id: 'RG', how: 'short', why: 'The − inputs of A1 and A2 are joined, but they should differ by 0.5 V. A1 holds the point at 1.4 V, so A2 can never reach its 1.9 V and runs to the supply.' },
        { id: 'A1', how: 'open', why: 'The − input of A1 does not follow V1. The upper half is not driven, and only A2 works.' },
        { id: 'A2', how: 'open', why: 'The − input of A2 does not follow V2. The lower half is not driven, and only A1 works.' },
        { id: 'A3', how: 'open', why: 'The first stage is right: 0.9 V and 2.4 V. The subtraction is missing, because nothing drives the output.' },
      ],
      hint: 'Rule 2 holds for every working op-amp. Compare the two inputs of A1, then of A2, then of A3.',
    },
    numeric({
      id: 'output-noise',
      vars: { en: [28, 40, 50], fc: [100, 1000, 5000] },
      prompt: (v) => r`An amplifier with a gain of 100 has an input noise density of ${v.en} nV/√Hz. A first-order filter limits the bandwidth to ${si(v.fc, 'Hz')}. How much **RMS noise** appears at the output? Ignore resistor noise and low-frequency noise.`,
      answer: (v) => v.en * 1e-9 * Math.sqrt(1.57 * v.fc) * 100,
      unit: 'V',
      hint: 'First find the noise bandwidth, a little more than the cutoff. Then take its square root.',
      solution: (v) => r`Noise bandwidth: 1.57 × ${si(v.fc, 'Hz')} = ${si(1.57 * v.fc, 'Hz')}. Square root: ${si(Math.sqrt(1.57 * v.fc))} √Hz.

At the input: ${v.en} nV/√Hz × ${si(Math.sqrt(1.57 * v.fc))} √Hz = ${si(v.en * 1e-9 * Math.sqrt(1.57 * v.fc), 'V')}.

At the output: × 100 = **${si(v.en * 1e-9 * Math.sqrt(1.57 * v.fc) * 100, 'V')} RMS**. On an oscilloscope you see about 6.6 times more from peak to peak.`,
    }),
    {
      id: 'sketch-noise-bandwidth',
      kind: 'sketch',
      prompt: 'An amplifier has 30 nV/√Hz at its input. Draw the **RMS noise at the input** against the cutoff frequency of a first-order filter.',
      x: { label: 'Cutoff frequency', min: 10, max: 1e5, log: true, unit: 'Hz' },
      y: { label: 'RMS noise', min: 0, max: 14e-6, unit: 'V' },
      handles: [10, 100, 1000, 1e4, 3e4, 1e5],
      target: (f) => 30e-9 * Math.sqrt(1.57 * f),
      tolerance: 0.7e-6,
      hint: 'Calculate it for 10 kHz. How much is it with 100 times less bandwidth?',
      why: 'Noise grows with the square root: 100 times more bandwidth gives 10 times more noise. At 100 kHz it is 11.9 µV, at 1 kHz only 1.2 µV. The last decade makes most of the noise, so never use more bandwidth than you need.',
    },
    numeric({
      id: 'resistor-or-opamp',
      vars: { res: [1e3, 10e3, 100e3] },
      prompt: (v) => r`An MCP6002 has 28 nV/√Hz of its own. The source in front of it has ${si(v.res, 'Ω')}. A 1 kΩ resistor makes 4.06 nV/√Hz at 25 °C. The current noise of this op-amp is negligible. What is the **total noise density** at the input?`,
      answer: (v) => Math.hypot(28e-9, thermal(v.res)),
      unit: 'V/√Hz',
      hint: 'Resistor noise grows with the square root of the resistance. Then add the two noises as squares.',
      solution: (v) => r`Resistor: 4.06 nV/√Hz × √${v.res / 1000} = ${si(thermal(v.res), 'V/√Hz')}.

Total: √(28² + ${(thermal(v.res) * 1e9).toFixed(1)}²) nV/√Hz = **${si(Math.hypot(28e-9, thermal(v.res)), 'V/√Hz')}**.

${v.res > 50e3 ? 'The resistor is now the larger source. Even an op-amp without any noise would improve the total by only 18 %.' : 'The op-amp dominates. Lowering the source resistance would change almost nothing.'}`,
    }),
    {
      id: 'floating-thermocouple',
      kind: 'choice',
      prompt: 'A thermocouple (two joined wires that make microvolts, with no other connection) goes to the two inputs of an INA333. The output is stuck at a rail. When you touch one input wire with a finger, it works for a moment. What is missing?',
      options: [
        { text: 'A resistor from one input wire to a mid-supply voltage', correct: true, why: 'The input bias currents have no path, so both inputs drift out of range together. A 10 kΩ resistor to mid-supply gives them one.' },
        { text: 'A larger gain, because the thermocouple signal is small', why: 'Too little gain gives a small output, not a stuck one. More gain cannot fix inputs that float out of range.' },
        { text: 'A capacitor in series with each wire to block the DC part', why: 'This makes it worse. A capacitor blocks the last possible path for the bias current.' },
        { text: 'A low-pass filter against the hum picked up by the wires', why: 'Hum would show as 60 Hz at the output. It would not hold the output at a rail.' },
      ],
      hint: 'Your finger is a very bad resistor to ground. Why does it still help?',
    },
    {
      id: 'noise-budget-sheet',
      kind: 'build',
      prompt: 'Build a noise budget in a spreadsheet. You will use this sheet for every sensor design later.',
      steps: [
        'Make one row for each noise source: op-amp voltage noise, source resistor, gain resistor network. Columns: density in nV/√Hz, squared density.',
        'Calculate resistor noise with 4.06 × √(R in kΩ). For the feedback network use the two resistors in parallel.',
        'Add the squares and take the root: total density at the input.',
        'Add cells for cutoff frequency and gain. Calculate RMS and peak-to-peak noise at the output.',
        'Fill it for: MCP6002 (28 nV/√Hz), source 10 kΩ, gain resistors 1 kΩ and 100 kΩ (gain 101), cutoff 1 kHz.',
        'Then change one thing at a time: a 5 nV/√Hz op-amp, a 1 kΩ source, a 100 Hz cutoff. Rank the three by effect.',
      ],
      checks: [
        {
          ask: 'What does your sheet give for the RMS noise at the output, in the first case?', unit: 'V', min: 0.118e-3, max: 0.13e-3,
          low: 'If you got about 0.10 mV, the factor 1.57 for the noise above the corner is missing. If you got about 1.2 µV, the gain is missing.',
          high: 'If you got about 0.18 mV, you added the densities directly. Add their squares, then take the root.',
        },
        {
          ask: 'Which single change helps most?',
          options: [
            { text: 'The cutoff of 100 Hz instead of 1 kHz', correct: true, why: 'Ten times less bandwidth gives √10 = 3.2 times less noise.' },
            { text: 'The op-amp with 5 nV/√Hz', why: 'It helps 2.2 times. Then the 10 kΩ source makes most of the noise.' },
            { text: 'The source of 1 kΩ instead of 10 kΩ', why: 'It improves the total by only 8 %, because the op-amp makes most of the noise.' },
          ],
        },
      ],
      expect: r`Densities: 28, 12.8 and 4.0 nV/√Hz. Total 31.1 nV/√Hz. Output: 31.1 nV × √1570 × 101 = 0.124 mV RMS, about 0.82 mV peak-to-peak.

With the quiet op-amp: 14.4 nV/√Hz in total, 2.2 times better. With the 1 kΩ source: 28.6, only 8 % better. With 100 Hz: 3.2 times better, for the price of one capacitor.

If you got more than 40 nV/√Hz you added the densities directly.`,
    },
    {
      id: 'choose-bridge-amp',
      kind: 'choice',
      prompt: 'A load cell (a bridge sensor for force) runs from 3.3 V and gives 0 to 6.6 mV between two wires that both sit near 1.65 V. You must see steps of 5 µV for hours, in a room that warms by 10 °C. Which amplifier do you choose?',
      options: [
        { text: 'INA333 with a gain of about 201', correct: true, why: 'It amplifies only the difference. Its drift is about 0.1 µV/°C, so 10 °C gives near 1 µV. Bridge output and gain also fit into the 3.3 V supply.' },
        { text: 'OPA333 as non-inverting amplifier, gain 201', why: 'The drift is excellent, but it amplifies the 1.65 V of one wire as well. The output would sit at the supply rail.' },
        { text: 'MCP6002 as difference amplifier, 1 % parts', why: 'Its drift of 2 µV/°C gives 20 µV. The resistors also let through part of the 1.65 V, and they load the bridge.' },
        { text: 'LM358 as in-amp, three op-amps, 1 % parts', why: 'The drift is about 7 µV/°C, so 70 µV after 10 °C. That is many times the step you must see.' },
      ],
      hint: 'Two tests: what happens to the 1.65 V, and how many microvolts does 10 °C cost?',
    },
  ],
} satisfies Lesson as Lesson

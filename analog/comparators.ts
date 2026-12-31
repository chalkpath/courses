import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw

/** The circuit of the notes with a comparator that drives both levels. Threshold node at [4, 4], signal at [5, 8], output at [12, 5]. */
const schmitt = (r1: number, r2: number, r3: number): Part[] => [
  { t: 'VCC', at: [2, 0], value: 5, label: '5 V' }, { t: 'R', a: [2, 0], b: [2, 4], id: 'R1', value: r1 }, { t: 'R', a: [2, 4], b: [2, 8], id: 'R2', value: r2 }, { t: 'GND', at: [2, 8] },
  { t: 'DOT', at: [2, 4] }, { t: 'W', a: [2, 4], b: [5, 4] }, { t: 'DOT', at: [4, 4] }, { t: 'W', a: [4, 2], b: [4, 4] }, { t: 'R', a: [4, 2], b: [8, 2], id: 'R3', value: r3 }, { t: 'W', a: [8, 2], b: [8, 5] },
  { t: 'OPAMP', at: [8, 5], flip: true, id: 'U1', label: 'U1', rails: [0, 5] }, { t: 'W', a: [5, 6], b: [5, 8] },
  { t: 'DOT', at: [8, 5] }, { t: 'W', a: [8, 5], b: [12, 5] }, { t: 'TERM', at: [12, 5], label: 'Vout' },
]

export default {
  id: 'comparators',
  title: 'Comparators and hysteresis',
  goal: 'After this you can turn a slow or noisy analog voltage into one clean logic edge at the level you choose.',
  videos: [
    { id: 'y0Q0ERSP24A', focus: 'What a comparator does, shown with a small practical circuit.' },
    { id: '5-ohKRWeod4', focus: 'How positive feedback creates two thresholds, and how to calculate them.' },
    { id: 'c59My7goiAE', focus: 'What noise does at a comparator input and how hysteresis removes the extra edges.' },
    { id: 'iURc2C_QHbU', focus: 'When an op-amp may do the job of a comparator, and when not.', optional: true },
  ],
  notes: r`
A comparator answers one question: is the + input higher than the − input? The output is only high or low.

**Open-collector output.** The LM393 can only pull its output *down*. A **pull-up resistor** makes the high level. This is useful: the pull-up may go to 3.3 V while the chip runs from 12 V. The output is specified for 4 mA (at most 0.4 V low), so the pull-up must not be too small.

**The noise problem.** A slow signal with noise crosses the threshold many times. The output chatters.

**Hysteresis.** Feed a little of the output back to the **+ input**. The threshold then moves away as soon as the output switches. There are two thresholds: a high one for rising signals and a low one for falling signals.

For the circuit below, with the signal at the − input: $R_1$ from the supply $V_{CC}$, $R_2$ to ground, $R_3$ from the output. Let $R_p = R_1 \parallel R_2$ (in parallel). If the output swings between 0 V and $V_{CC}$ and the pull-up is much smaller than $R_3$:

$$V_{hys} = V_{TH} - V_{TL} = V_{CC}\,\frac{R_p}{R_p + R_3}$$

Low threshold: $R_3$ is in parallel with $R_2$. High threshold: $R_3$ is in parallel with $R_1$.

**Rule of thumb:** make the hysteresis 2 to 3 times the peak-to-peak noise.

**Input range.** At least one LM393 input must stay between 0 V and $V_{CC}$ − 2 V.

**Common mistakes:** no pull-up resistor (the output never goes high), and feedback to the wrong input, which makes an amplifier.`,
  schematic: [
    { t: 'VCC', at: [2, 0], label: '5 V' },
    { t: 'R', a: [2, 0], b: [2, 4], label: 'R1' },
    { t: 'R', a: [2, 4], b: [2, 8], label: 'R2' },
    { t: 'GND', at: [2, 8] },
    { t: 'DOT', at: [2, 4] },
    { t: 'W', a: [2, 4], b: [5, 4] },
    { t: 'DOT', at: [4, 4] },
    { t: 'W', a: [4, 2], b: [4, 4] },
    { t: 'R', a: [4, 2], b: [8, 2], label: 'R3' },
    { t: 'W', a: [8, 2], b: [8, 5] },
    { t: 'OPAMP', at: [8, 5], label: 'LM393', flip: true },
    { t: 'W', a: [5, 6], b: [5, 9] },
    { t: 'TERM', at: [5, 9], label: 'signal' },
    { t: 'DOT', at: [8, 5] },
    { t: 'W', a: [8, 5], b: [13, 5] },
    { t: 'VCC', at: [11, 1], label: '5 V' },
    { t: 'R', a: [11, 1], b: [11, 5], label: '2.2 kΩ' },
    { t: 'DOT', at: [11, 5] },
    { t: 'TERM', at: [13, 5], label: 'Vout' },
  ],
  exercises: [
    {
      id: 'tap-hysteresis',
      kind: 'tap',
      prompt: 'Click the part that gives this comparator its **hysteresis**.',
      parts: [...schmitt(10e3, 10e3, 100e3), { t: 'TERM', at: [5, 8], label: 'signal' }],
      answer: ['R3'],
      why: 'R3 brings part of the output back to the + input. So the threshold depends on what the output did last.',
      wrong: {
        R1: 'R1 and R2 set the middle of the threshold. Alone they give one fixed voltage.',
        R2: 'R1 and R2 set the middle of the threshold. Alone they give one fixed voltage.',
        U1: 'The comparator only compares. Without a path back it has one threshold.',
      },
    },
    {
      id: 'battery-warning',
      kind: 'circuit',
      prompt: 'A 12 V lead battery needs a warning. The comparator output must be **high at 11.2 V** and **low at 11.9 V**. The + input has a fixed 2.5 V. Choose the divider. It is connected to the battery day and night, so it may take only a little current.',
      analysis: { type: 'dc' },
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 8], id: 'B1', value: 12 }, { t: 'W', a: [0, 0], b: [4, 0] }, { t: 'W', a: [0, 8], b: [4, 8] }, { t: 'GND', at: [4, 8] },
        { t: 'R', a: [4, 0], b: [4, 4], id: 'R1', value: 10e3 }, { t: 'R', a: [4, 4], b: [4, 8], id: 'R2', value: 10e3 }, { t: 'DOT', at: [4, 4] }, { t: 'W', a: [4, 4], b: [7, 4] },
        { t: 'V', a: [7, 6], b: [7, 9], id: 'Vref', value: 2.5 }, { t: 'GND', at: [7, 9] }, { t: 'OPAMP', at: [10, 5], id: 'U1', label: 'U1', rails: [0, 5] },
        { t: 'W', a: [10, 5], b: [13, 5] }, { t: 'TERM', at: [13, 5], label: 'warning' },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 1e6, e12: true }, { id: 'R2', min: 1000, max: 1e6, e12: true }],
      probes: [{ at: [4, 4], name: '− input' }, { at: [13, 5], name: 'warning' }],
      goals: [
        { text: 'Battery at 11.2 V: the warning is high', measure: { v: [13, 5] }, when: { B1: 11.2 }, min: 4.5 },
        { text: 'Battery at 11.9 V: the warning is low', measure: { v: [13, 5] }, when: { B1: 11.9 }, max: 0.5 },
        { text: 'At most 0.1 mA from the battery at 12 V', measure: { i: 'R1' }, max: 100e-6 },
      ],
      solution: { R1: 120e3, R2: 33e3 },
      hint: 'The output changes when the divider gives exactly 2.5 V. Aim for the middle between the two battery voltages.',
    },
    numeric({
      id: 'smallest-pull-up',
      vars: { vcc: [3.3, 5, 12] },
      prompt: (v) => r`An LM393 output has a pull-up to ${si(v.vcc, 'V')}. The datasheet promises an output low of at most 0.4 V when it sinks 4 mA. What is the **smallest pull-up resistor** that keeps this promise?`,
      answer: (v) => (v.vcc - 0.4) / 4e-3,
      unit: 'Ω',
      hint: 'When the output is low, almost the full pull-up voltage is across the resistor.',
      solution: (v) => r`Voltage across the pull-up: ${si(v.vcc, 'V')} − 0.4 V = ${si(v.vcc - 0.4, 'V')}.

R = ${si(v.vcc - 0.4, 'V')} / 4 mA = **${si((v.vcc - 0.4) / 4e-3, 'Ω')}**. In practice take 2 to 10 times more: it saves current, and the edges are still fast.`,
    }),
    numeric({
      id: 'low-threshold',
      vars: { r3: [47e3, 100e3, 220e3], vcc: [5, 9] },
      prompt: (v) => r`In the circuit of the notes $R_1$ = $R_2$ = 10 kΩ, $R_3$ = ${si(v.r3, 'Ω')} and the supply is ${si(v.vcc, 'V')}. The output is **low** (take 0 V). At what **voltage** must the falling signal arrive to switch the output high again?`,
      answer: (v) => {
        const p = (10e3 * v.r3) / (10e3 + v.r3)
        return (v.vcc * p) / (10e3 + p)
      },
      unit: 'V',
      hint: 'With the output at 0 V, one more resistor goes from the + input to ground.',
      solution: (v) => r`R₃ now goes to 0 V, in parallel with R₂: 10 kΩ ∥ ${si(v.r3, 'Ω')} = ${si((10e3 * v.r3) / (10e3 + v.r3), 'Ω')}.

Divider: ${si(v.vcc, 'V')} × ${si((10e3 * v.r3) / (10e3 + v.r3), 'Ω')} / (10 kΩ + ${si((10e3 * v.r3) / (10e3 + v.r3), 'Ω')}) = **${si((v.vcc * v.r3) / (10e3 + 2 * v.r3), 'V')}**.

By symmetry the high threshold is the same distance above ${si(v.vcc / 2, 'V')}.`,
    }),
    {
      id: 'timing-hysteresis',
      kind: 'grid',
      look: 'timing',
      prompt: 'The circuit of the notes has the thresholds 2 V and 3 V, with the signal at the **− input**. The first two rows tell you where the noisy signal is. Draw the output. It starts high.',
      rows: [
        { label: 'signal above 3 V', given: '00101100000100' },
        { label: 'signal above 2 V', given: '01111111011110' },
        { label: 'output', answer: '11000000111001' },
      ],
      hint: 'While the output is high, only one of the two thresholds counts. Which one?',
      why: 'The output goes low when the signal passes 3 V. Then only 2 V counts: the output stays low until the signal falls below it. A single threshold at 3 V would make 6 edges here instead of 4.',
    },
    numeric({
      id: 'high-threshold',
      reps: 3,
      vars: { r1: [10e3, 22e3], r2: [10e3, 15e3], r3: [47e3, 100e3, 220e3] },
      prompt: (v) => r`The circuit of the notes runs from 5 V with $R_1$ = ${si(v.r1, 'Ω')}, $R_2$ = ${si(v.r2, 'Ω')} and $R_3$ = ${si(v.r3, 'Ω')}. The output is **high** (take 5 V). At what **voltage** must the rising signal arrive to switch the output low?`,
      answer: (v) => (5 * v.r2) / (v.r2 + (v.r1 * v.r3) / (v.r1 + v.r3)),
      unit: 'V',
      hint: 'With the output at 5 V, one more resistor goes from 5 V to the + input.',
      solution: (v) => {
        const p = (v.r1 * v.r3) / (v.r1 + v.r3)
        return r`$R_3$ is in parallel with $R_1$: ${si(v.r1, 'Ω')} ∥ ${si(v.r3, 'Ω')} = ${si(p, 'Ω')}.

Divider: 5 V × ${si(v.r2, 'Ω')} / (${si(v.r2, 'Ω')} + ${si(p, 'Ω')}) = **${si((5 * v.r2) / (v.r2 + p), 'V')}**.

Without $R_3$ it would be ${si((5 * v.r2) / (v.r1 + v.r2), 'V')}. The high output pulls the threshold up.`
      },
    }),
    {
      id: 'multiple-edges',
      kind: 'choice',
      prompt: 'A light sensor and a comparator count people at a door. In slow evening light, one person is sometimes counted five times. The threshold is correct. What is the best change to the comparator?',
      options: [
        { text: 'Add a resistor from the output to the + input', correct: true, why: 'This gives hysteresis. After the first edge the threshold moves away by more than the noise, so the noise cannot switch it back.' },
        { text: 'Add a resistor from the output to the − input', why: 'This is negative feedback. It turns the comparator into a poor amplifier with outputs between high and low.' },
        { text: 'Use a comparator with a faster response time', why: 'A faster comparator follows the noise even better. You may count more false edges, not fewer.' },
        { text: 'Move the threshold further away from the signal', why: 'The signal still has to cross it slowly, with the same noise on top. And real people may be missed.' },
      ],
      hint: 'The signal crosses slowly and trembles. What should happen to the threshold after the first crossing?',
    },
    {
      id: 'draw-schmitt',
      kind: 'wire',
      prompt: 'Draw the comparator **with hysteresis** from memory. The output drives 0 V and 5 V by itself, so no pull-up is needed. The threshold point must move by 0.5 V to 1 V when the output switches, and stay near 2.5 V.',
      analysis: { type: 'transient', stop: 0.04, from: 0.02 },
      fixed: [
        { t: 'AC', a: [0, 8], b: [0, 11], id: 'V1', value: 2, freq: 50 }, { t: 'V', a: [0, 11], b: [0, 14], id: 'V2', value: 2.5 }, { t: 'GND', at: [0, 14] },
        { t: 'W', a: [0, 8], b: [2, 8] }, { t: 'TERM', at: [2, 8], label: 'signal' }, { t: 'VCC', at: [5, 0], value: 5, label: '5 V' },
        { t: 'TERM', at: [5, 4], label: 'threshold' }, { t: 'TERM', at: [14, 5], label: 'Vout' },
      ],
      palette: [{ t: 'OPAMP', id: 'U1', rails: [0, 5] }, { t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }, { t: 'R', id: 'R3' }],
      probes: [{ at: [2, 8], name: 'signal' }, { at: [5, 4], name: 'threshold' }, { at: [14, 5], name: 'Vout' }],
      goals: [
        { text: 'The threshold moves by 0.5 V to 1 V', measure: { v: [5, 4] }, stat: 'pp', min: 0.5, max: 1 },
        { text: 'The high threshold is below 3.1 V', measure: { v: [5, 4] }, stat: 'max', max: 3.1 },
        { text: 'The low threshold is above 1.9 V', measure: { v: [5, 4] }, stat: 'min', min: 1.9 },
        { text: 'The output switches between 0 V and 5 V', measure: { v: [14, 5] }, stat: 'pp', min: 4.8 },
        { text: 'A small signal, only 0.15 V up and down around 2.5 V, does not move the output', measure: { v: [14, 5] }, stat: 'pp', when: { V1: 0.15 }, max: 0.1 },
      ],
      solution: [
        { t: 'R', a: [5, 0], b: [5, 3], id: 'R1', value: 10e3 }, { t: 'W', a: [5, 3], b: [5, 4] }, { t: 'R', a: [5, 4], b: [5, 7], id: 'R2', value: 10e3 }, { t: 'GND', at: [5, 7] },
        { t: 'OPAMP', at: [11, 5], flip: true, id: 'U1', rails: [0, 5] }, { t: 'W', a: [5, 4], b: [8, 4] }, { t: 'W', a: [7, 2], b: [7, 4] },
        { t: 'R', a: [7, 2], b: [11, 2], id: 'R3', value: 33e3 }, { t: 'W', a: [11, 2], b: [11, 5] }, { t: 'W', a: [11, 5], b: [14, 5] },
        { t: 'W', a: [2, 8], b: [8, 8] }, { t: 'W', a: [8, 8], b: [8, 6] },
      ],
      hint: 'Start with two resistors that make 2.5 V. The third one brings the output back. To which input?',
    },
    {
      id: 'never-high',
      kind: 'choice',
      prompt: 'You replace a push-pull comparator (it drives its output high and low by itself) by an LM393 with the same pinout. Now the output reads 0 V when it should be low, and a small random voltage when it should be high. What is missing?',
      options: [
        { text: 'A resistor from the output to the logic supply', correct: true, why: 'The LM393 output is a transistor to ground. When it is off, the pin floats. Only a pull-up can make a high level.' },
        { text: 'A resistor from the output to ground', why: 'This would make the floating output a clear 0 V. You would never see a high level at all.' },
        { text: 'A larger voltage difference at the inputs', why: 'The low state works, so the inputs decide correctly. A few millivolts are enough for that.' },
        { text: 'A capacitor from the output to the supply', why: 'A capacitor cannot hold a DC level. After a short time the pin would float again.' },
      ],
      hint: 'What does the output transistor of an LM393 connect to, and what connects the pin to plus?',
    },
    {
      id: 'window-table',
      kind: 'grid',
      look: 'table',
      prompt: 'Two LM393 comparators watch one voltage. Comparator A has the signal at its + input and 2 V at its − input. Comparator B has 4 V at its + input and the signal at its − input. 1 means that the output **does not pull down**. Then both open-collector outputs are joined, with one pull-up. The three columns are: signal at 1 V, at 3 V and at 5 V.',
      rows: [
        { label: 'signal above 2 V', given: '011' }, { label: 'signal above 4 V', given: '001' },
        { label: 'A', answer: '011' }, { label: 'B', answer: '110' }, { label: 'joined', answer: '010' },
      ],
      hint: 'When one of the two pulls the wire down, can the other one lift it?',
      why: 'The joined wire is high only when neither output pulls it down: only between 2 V and 4 V. This is a window comparator. It works only with open-collector outputs: two outputs that drive both levels would fight each other.',
    },
    {
      id: 'fault-battery-monitor',
      kind: 'fault',
      prompt: 'A monitor lights its LED while the 12 V supply is above about 10.3 V. The Zener diode gives the reference. At 12 V the + input should be at 3.8 V, the − input at 3.3 V and the LED on. Something is broken. Perhaps the LED is even on, but for the wrong reason. Parts without a number are good.',
      parts: [
        { t: 'VCC', at: [1, 0], value: 12, label: '12 V' }, { t: 'R', a: [1, 0], b: [1, 4], value: 100e3, label: '100 kΩ' }, { t: 'DOT', at: [1, 4] },
        { t: 'R', a: [1, 4], b: [1, 8], id: 'R2', value: 47e3 }, { t: 'GND', at: [1, 8] }, { t: 'W', a: [1, 4], b: [8, 4] },
        { t: 'VCC', at: [4, 8], value: 12, label: '12 V' }, { t: 'R', a: [4, 8], b: [8, 8], value: 2200, label: '2.2 kΩ' }, { t: 'DOT', at: [8, 8] }, { t: 'W', a: [8, 6], b: [8, 8] },
        { t: 'Z', a: [8, 11], b: [8, 8], id: 'Z1', value: 3.3 }, { t: 'GND', at: [8, 11] }, { t: 'OPAMP', at: [11, 5], flip: true, id: 'U1', label: 'U1', rails: [0.1, 10.5] },
        { t: 'W', a: [11, 5], b: [13, 5] }, { t: 'R', a: [13, 5], b: [13, 8], value: 1000, label: '1 kΩ' }, { t: 'LED', a: [13, 8], b: [13, 11], id: 'LED1', value: 1.9 }, { t: 'GND', at: [13, 11] },
      ],
      faults: [
        { id: 'R2', how: 'open', why: 'The + input is at the full 12 V. The LED is on, but it would stay on with an almost empty battery too.' },
        { id: 'R2', how: 'short', why: 'The + input is at 0 V, so the comparator thinks that the battery is empty.' },
        { id: 'Z1', how: 'short', why: 'The reference is at 0 V. Any battery voltage is higher, so the LED never goes off.' },
        { id: 'U1', how: 'open', why: 'Both inputs are right and the + input is higher, so the output should be high. It is at 0 V: nothing drives it.' },
        { id: 'LED1', how: 'open', why: 'The comparator decides correctly and its output is high. No current flows: the full output voltage is across the LED.' },
      ],
      hint: 'Check both inputs against the values in the text. Only then look at the output.',
    },
    {
      id: 'unequal-thresholds',
      kind: 'circuit',
      prompt: 'A pump empties a tank and runs while the comparator output is **low**. It must start when the level signal rises above about **3 V** and stop when it falls below about **1.5 V**. The slow sine stands for the level. Choose the three resistors. The comparator drives 0 V and 5 V by itself.',
      analysis: { type: 'transient', stop: 0.04, from: 0.02 },
      parts: [
        ...schmitt(10e3, 10e3, 100e3), { t: 'AC', a: [5, 8], b: [5, 11], id: 'V1', value: 2.4, freq: 50 }, { t: 'V', a: [5, 11], b: [5, 14], id: 'V2', value: 2.5 }, { t: 'GND', at: [5, 14] },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 100e3, e12: true }, { id: 'R2', min: 1000, max: 100e3, e12: true }, { id: 'R3', min: 1000, max: 100e3, e12: true }],
      probes: [{ at: [5, 8], name: 'signal' }, { at: [4, 4], name: 'threshold' }, { at: [12, 5], name: 'Vout' }],
      goals: [
        { text: 'High threshold: 2.85 V to 3.15 V', measure: { v: [4, 4] }, stat: 'max', min: 2.85, max: 3.15 },
        { text: 'Low threshold: 1.4 V to 1.6 V', measure: { v: [4, 4] }, stat: 'min', min: 1.4, max: 1.6 },
      ],
      solution: { R1: 10e3, R2: 6800, R3: 10e3 },
      hint: 'Write the threshold for both output levels. With the output low, only R1 pulls up. With the output high, R1 and R3 pull up together. Compare the two.',
    },
    numeric({
      id: 'feedback-resistor',
      vars: { noise: [40e-3, 60e-3, 100e-3] },
      prompt: (v) => r`The circuit of the notes runs from 5 V with $R_1$ = $R_2$ = 10 kΩ. The signal carries ${si(v.noise, 'V')} peak-to-peak of noise. You want a hysteresis of 3 times that. What value of $R_3$ do you calculate?`,
      answer: (v) => 5e3 * (5 / (3 * v.noise) - 1),
      unit: 'Ω',
      hint: 'Replace the divider by its Thévenin resistance. The output swing of 5 V is divided between this resistance and the unknown one.',
      solution: (v) => r`Hysteresis: 3 × ${si(v.noise, 'V')} = ${si(3 * v.noise, 'V')}. Divider resistance: 10 kΩ ∥ 10 kΩ = 5 kΩ.

From ${si(3 * v.noise, 'V')} = 5 V × 5 kΩ / (5 kΩ + R₃):

R₃ = 5 kΩ × (5 V / ${si(3 * v.noise, 'V')} − 1) = **${si(5e3 * (5 / (3 * v.noise) - 1), 'Ω')}**. Take the next smaller standard value: it gives slightly more hysteresis.`,
    }),
    numeric({
      id: 'signal-to-plus',
      vars: { r1: [1000, 2200, 4700], r2: [47e3, 100e3] },
      prompt: (v) => r`Here the signal goes to the **+ input** through $R_1$ = ${si(v.r1, 'Ω')}, and $R_2$ = ${si(v.r2, 'Ω')} brings back the output, which swings between 0 V and 5 V. The − input has a fixed 2.5 V. How large is the **hysteresis**, measured at the signal?`,
      schematic: () => [
        { t: 'TERM', at: [0, 5], label: 'signal' }, { t: 'R', a: [0, 5], b: [4, 5], label: 'R1' }, { t: 'DOT', at: [4, 5] }, { t: 'W', a: [4, 5], b: [5, 5] },
        { t: 'TERM', at: [3, 3], label: '2.5 V' }, { t: 'W', a: [3, 3], b: [5, 3] }, { t: 'OPAMP', at: [8, 4] },
        { t: 'W', a: [4, 5], b: [4, 7] }, { t: 'R', a: [4, 7], b: [8, 7], label: 'R2' }, { t: 'W', a: [8, 4], b: [8, 7] },
        { t: 'DOT', at: [8, 4] }, { t: 'W', a: [8, 4], b: [11, 4] }, { t: 'TERM', at: [11, 4], label: 'Vout' },
      ],
      answer: (v) => (5 * v.r1) / v.r2,
      unit: 'V',
      hint: 'At the moment of switching, the + input is at exactly 2.5 V. Calculate the signal for that moment twice: once with the output at 0 V, once at 5 V.',
      solution: (v) => r`Output at 0 V: 2.5 V across $R_2$ gives ${si(2.5 / v.r2, 'A')}. It also flows through $R_1$, so the signal must be ${si((2.5 * v.r1) / v.r2, 'V')} **above** 2.5 V.

Output at 5 V: the same current flows the other way. The signal must be ${si((2.5 * v.r1) / v.r2, 'V')} **below** 2.5 V.

Hysteresis: 2 × ${si((2.5 * v.r1) / v.r2, 'V')} = **${si((5 * v.r1) / v.r2, 'V')}**, the output swing times $R_1/R_2$. This version does not invert the signal.`,
    }),
    {
      id: 'schmitt-sim',
      kind: 'build',
      sim: 'amp-schmitt.txt',
      prompt: 'This simulation compares a slow sine with fast noise on it. The threshold comes from 10 V through 10 kΩ and 10 kΩ. A 100 kΩ resistor brings the ±15 V output back to the + input.',
      steps: [
        'Calculate both thresholds. The divider alone is 5 V with 5 kΩ behind it. The output pulls this point through 100 kΩ, once from +15 V and once from −15 V.',
        'Read the two levels of the threshold in the scope traces and compare.',
        'Double-click the 100 kΩ resistor and make it 10 MΩ. Watch the output edges for some seconds.',
        'Set it to 33 kΩ. Predict the new thresholds first.',
        'Find the smallest hysteresis that still gives one clean edge per crossing. Compare it with the 2 V peak-to-peak noise.',
      ],
      checks: [
        {
          ask: 'With 100 kΩ: what is the higher threshold?', unit: 'V', min: 5.35, max: 5.6,
          low: 'If you read about 4 V, that is the lower one. It belongs to the output at −15 V.',
          high: 'Check that the resistor is 100 kΩ and not 33 kΩ. A smaller value moves the thresholds further apart.',
        },
        {
          ask: 'With 100 kΩ: what is the lower threshold?', unit: 'V', min: 3.95, max: 4.15,
          low: 'Check that the resistor is 100 kΩ and not 33 kΩ. A smaller value moves the thresholds further apart.',
          high: 'If you read about 5 V, there is almost no hysteresis: the resistor is still 10 MΩ. About 5.5 V is the higher threshold.',
        },
        {
          ask: 'What does the output do with 10 MΩ?',
          options: [
            { text: 'It makes several edges at each crossing', correct: true, why: 'The threshold hardly moves, so the noise can cross it again and again.' },
            { text: 'It never switches any more', why: 'The comparator still compares. Wait for the next crossing of the slow sine.' },
            { text: 'It gives one clean edge, only later', why: 'That is what a small resistor does: more hysteresis, later edges. With 10 MΩ look closely at the crossing.' },
          ],
        },
      ],
      expect: r`With 100 kΩ: 5.48 V and 4.05 V, so 1.43 V of hysteresis. With 10 MΩ there is almost none, and the output shows bursts of extra edges at each crossing. With 33 kΩ: about 6.3 V and 2.4 V, and only one edge per crossing.

The hysteresis must be close to the noise size or larger. A little less can work here, because the sine moves on during one noise cycle: 100 kΩ (1.43 V) still gives one edge, 150 kΩ (0.97 V) does not.`,
    },
    {
      id: 'choose-level-output',
      kind: 'choice',
      prompt: 'A battery monitor compares voltages between 2 V and 9 V. It runs from 12 V. The result goes to a microcontroller pin that must never see more than 3.3 V. Which design do you choose?',
      options: [
        { text: 'LM393 on 12 V, pull-up of 10 kΩ to 3.3 V', correct: true, why: 'On 12 V the inputs work up to 10 V. The open collector lets the pull-up alone decide the high level: 3.3 V.' },
        { text: 'LM393 on 12 V, pull-up of 10 kΩ to 12 V', why: 'The comparison is right, but the high level is 12 V. That can destroy the microcontroller pin.' },
        { text: 'LM393 on 3.3 V, pull-up of 10 kΩ to 3.3 V', why: 'The output level is safe, but the inputs work only up to about 1.3 V. It cannot compare 2 V to 9 V directly.' },
        { text: 'LM358 on 12 V, output directly to the pin', why: 'An op-amp drives its output high by itself, to more than 10 V here. It is also slow to leave its limits.' },
      ],
      hint: 'Check two things separately: the input range at this supply, and what sets the high level.',
    },
  ],
} satisfies Lesson as Lesson

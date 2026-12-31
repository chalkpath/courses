import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'opamp-real',
  title: 'Real op-amps: offset, GBW, slew rate, stability',
  goal: 'After this you can check an op-amp against an error budget, a speed budget, its input range and its load, and pick the right one.',
  videos: [
    { id: 'UooUGC7tNRg', focus: 'The two speed limits of an op-amp: gain-bandwidth product for small signals and slew rate for large ones.' },
    { id: 'F4Huv8O_TiI', focus: 'What offset voltage and bias current mean in the datasheet.' },
    { id: '6w6vu7LyJQg', focus: 'When and why an op-amp circuit becomes unstable.' },
    { id: 'D60-68JcQD0', focus: 'The voltage range that the inputs accept, and what happens outside it.', optional: true },
    { id: 'L6ecVTDJ2-4', focus: 'How a small resistor at the output isolates a capacitive load.', optional: true },
  ],
  notes: r`
A real op-amp breaks the ideal rules a little. Check four budgets.

**1. DC error.** The offset $V_{OS}$ (V) and the bias current $I_B$ (A) through the source resistance $R_S$ (Ω) act like an extra input voltage, amplified by the gain $G$:

$$V_{err} \approx (V_{OS} + I_B R_S)\,G$$

**2. Speed.** Bandwidth is $f = \text{GBW}/G$. Two equal stages in a row have 0.64 times the bandwidth of one. A sine with peak $V_p$ also needs a slew rate $SR \ge 2\pi f V_p$ (V/s).

**3. Input and output range.** Read "common-mode voltage" and "output swing".

**4. Stability.** The feedback must arrive before it is too late. **Phase margin** says how far you are from oscillation: aim for 60°, never below 45°. A capacitive load (cable, MOSFET gate) forms a delay with the output resistance. A series resistor of 50 to 500 Ω at the output, before the capacitor, usually cures it.

| Part | Max offset | Bias current | GBW | Slew rate | Inputs accept |
|---|---|---|---|---|---|
| LM358 | 7 mV | 250 nA max | 0.7 MHz | 0.3 V/µs | 0 V to V+ − 1.5 V |
| MCP6002 | 4.5 mV | 1 pA | 1 MHz | 0.6 V/µs | rail to rail |
| TL072H | 4 mV | 120 pA max | 5.25 MHz | 20 V/µs | V− + 1.5 V to V+ |
| OPA333 | 10 µV | 200 pA max | 0.35 MHz | 0.16 V/µs | rail to rail |

GBW and slew rate are *typical* values. Keep a factor of 2 or more in reserve.

**Common mistake:** choosing by one number. The OPA333 is the most exact of the four, and the slowest.`,
  schematic: [
    { t: 'TERM', at: [2, 4], label: 'Vin' },
    { t: 'W', a: [2, 4], b: [4, 4] },
    { t: 'OPAMP', at: [7, 3] },
    { t: 'W', a: [4, 0], b: [4, 2] },
    { t: 'W', a: [4, 0], b: [7, 0] },
    { t: 'W', a: [7, 0], b: [7, 3] },
    { t: 'DOT', at: [7, 3] },
    { t: 'R', a: [7, 3], b: [11, 3], label: 'Riso 100 Ω' },
    { t: 'C', a: [11, 3], b: [11, 6], label: 'cable' },
    { t: 'GND', at: [11, 6] },
    { t: 'DOT', at: [11, 3] },
    { t: 'W', a: [11, 3], b: [13, 3] },
    { t: 'TERM', at: [13, 3], label: 'Vout' },
  ],
  exercises: [
    {
      id: 'speed-lab',
      kind: 'lab',
      lab: 'gbw',
      prompt: 'Find the two speed limits of an op-amp one after the other. First raise the frequency until a small sine gets smaller. Then raise the amplitude until the sine becomes a triangle. Which number of the datasheet explains each one?',
    },
    numeric({
      id: 'gbw-bandwidth',
      reps: 3,
      vars: { gbw: [0.35e6, 0.7e6, 1e6, 5.25e6], g: [5, 11, 21, 101] },
      prompt: (v) => r`An op-amp has a gain-bandwidth product of ${si(v.gbw, 'Hz')}. The resistors set a gain of ${v.g}. At which **frequency** has the gain fallen by 3 dB?`,
      answer: (v) => v.gbw / v.g,
      unit: 'Hz',
      hint: 'The product of gain and bandwidth stays the same.',
      solution: (v) => r`${si(v.gbw, 'Hz')} / ${v.g} = **${si(v.gbw / v.g, 'Hz')}**. For a signal of the same frequency you need a much larger bandwidth than this, because 3 dB is already 29 % too small.`,
    }),
    {
      id: 'sketch-closed-loop-gain',
      kind: 'sketch',
      prompt: 'An MCP6002 (GBW 1 MHz) has resistors for a gain of 100. Draw its gain in dB from 10 Hz to 1 MHz. The dashed line is the op-amp without feedback.',
      x: { label: 'Frequency', min: 10, max: 1e6, log: true, unit: 'Hz' },
      y: { label: 'Gain', min: -10, max: 60, unit: 'dB' },
      handles: [10, 100, 1000, 1e4, 1e5, 1e6],
      target: (f) => 40 - 10 * Math.log10(1 + (f / 1e4) ** 2),
      tolerance: 2.5,
      given: [{ label: 'without feedback', f: (f) => (f < 1000 ? NaN : 20 * Math.log10(1e6 / f)) }],
      hint: 'Convert the gain into dB. Then find the frequency where it can no longer be kept.',
      why: 'A gain of 100 is 40 dB. It holds up to 1 MHz / 100 = 10 kHz, where it is 3 dB lower. Above that, the op-amp has nothing in reserve and follows its own line: 20 dB less for each decade.',
    },
    numeric({
      id: 'dc-error-budget',
      vars: { rs: [1000, 10e3, 100e3], g: [11, 21] },
      prompt: (v) => r`An LM358 amplifies a sensor with ${si(v.rs, 'Ω')} source resistance. The non-inverting gain is ${v.g}. Use the maximum offset of 7 mV and the maximum bias current of 250 nA. What is the **worst-case output error**?`,
      answer: (v) => (7e-3 + 250e-9 * v.rs) * v.g,
      unit: 'V',
      hint: 'Convert the bias current into a voltage at the input. Add the offset. Then amplify.',
      solution: (v) => r`Bias current error: 250 nA × ${si(v.rs, 'Ω')} = ${si(250e-9 * v.rs, 'V')}.

Total at the input: 7 mV + ${si(250e-9 * v.rs, 'V')} = ${si(7e-3 + 250e-9 * v.rs, 'V')}.

At the output: × ${v.g} = **${si((7e-3 + 250e-9 * v.rs) * v.g, 'V')}**. Above about 28 kΩ the bias current is the larger error. A CMOS op-amp such as the MCP6002 (1 pA) removes that part.`,
    }),
    {
      id: 'balance-bias-current',
      kind: 'circuit',
      prompt: 'About 100 nA flows out of each input of this LM358 (IB1 and IB2 show it). In R2 that makes an error of 0.1 V, although the signal V1 is 0 V. Choose R3 so that the two currents cancel each other. The supply is ±12 V.',
      analysis: { type: 'dc' },
      parts: [
        { t: 'V', a: [0, 2], b: [0, 6], id: 'V1', value: 0 }, { t: 'GND', at: [0, 6] }, { t: 'R', a: [0, 2], b: [4, 2], id: 'R1', value: 100e3 },
        { t: 'DOT', at: [4, 2] }, { t: 'I', a: [4, 5], b: [4, 2], id: 'IB1', value: 100e-9 }, { t: 'GND', at: [4, 5] },
        { t: 'W', a: [4, 2], b: [7, 2] }, { t: 'DOT', at: [6, 2] }, { t: 'W', a: [6, 0], b: [6, 2] }, { t: 'R', a: [6, 0], b: [10, 0], id: 'R2', value: 1e6 }, { t: 'W', a: [10, 0], b: [10, 3] },
        { t: 'OPAMP', at: [10, 3], id: 'U1', label: 'LM358', rails: [-12, 10.5] }, { t: 'W', a: [7, 4], b: [7, 6] }, { t: 'DOT', at: [7, 6] },
        { t: 'R', a: [7, 6], b: [7, 9], id: 'R3', value: 1000 }, { t: 'GND', at: [7, 9] },
        { t: 'W', a: [7, 6], b: [10, 6] }, { t: 'I', a: [10, 9], b: [10, 6], id: 'IB2', value: 100e-9 }, { t: 'GND', at: [10, 9] },
        { t: 'DOT', at: [10, 3] }, { t: 'W', a: [10, 3], b: [13, 3] }, { t: 'TERM', at: [13, 3], label: 'Vout' },
      ],
      adjust: [{ id: 'R3', min: 100, max: 1e6, e12: true }],
      probes: [{ at: [13, 3], name: 'Vout' }],
      goals: [
        { text: 'V1 = 0 V: error at the output at most 12 mV', measure: { v: [13, 3] }, when: { V1: 0 }, min: -0.012, max: 0.012 },
        { text: 'V1 = 0.2 V: output −2 V (within 1 %)', measure: { v: [13, 3] }, when: { V1: 0.2 }, min: -2.02, max: -1.98 },
      ],
      solution: { R3: 100e3 },
      hint: 'Both inputs should see the same resistance to a fixed voltage. For the − input the output and V1 are both fixed voltages.',
    },
    numeric({
      id: 'two-stage-bandwidth',
      vars: { g: [10, 20, 30] },
      prompt: (v) => r`You need a total gain of ${v.g ** 2}. You use two equal MCP6002 stages (GBW 1 MHz) with a gain of ${v.g} each. What is the **bandwidth of the whole chain**?`,
      answer: (v) => (1e6 / v.g) * Math.sqrt(Math.SQRT2 - 1),
      unit: 'Hz',
      hint: 'Find the bandwidth of one stage. At that frequency both stages have already lost 3 dB, so the chain has lost 6 dB.',
      solution: (v) => r`One stage: 1 MHz / ${v.g} = ${si(1e6 / v.g, 'Hz')}.

Two equal stages: ${si(1e6 / v.g, 'Hz')} × 0.644 = **${si((1e6 / v.g) * Math.sqrt(Math.SQRT2 - 1), 'Hz')}**.

A single stage with a gain of ${v.g ** 2} would reach only ${si(1e6 / v.g ** 2, 'Hz')}.`,
    }),
    {
      id: 'match-symptom',
      kind: 'match',
      prompt: 'You look at an amplifier with an oscilloscope. Match each symptom with the limit behind it.',
      pairs: [
        ['A large sine has turned into a triangle', 'Slew rate'],
        ['A tiny sine is clean, but 3 dB too small', 'Gain-bandwidth product'],
        ['The sine has flat tops, at any frequency', 'Output swing'],
        ['The input is grounded, but the output is at 0.3 V', 'Offset voltage'],
        ['Each edge rings since a long cable is connected', 'Phase margin'],
      ],
      why: 'The slew rate depends on size and frequency together. GBW depends on frequency and gain, not on size. The output swing depends only on size. An offset needs no signal at all.',
    },
    {
      id: 'sketch-slew',
      kind: 'sketch',
      prompt: 'A follower uses an op-amp with a slew rate of 0.5 V/µs. The input (dashed) jumps from 0 V to 4 V at 2 µs. Draw the **output**.',
      x: { label: 'Time', min: 0, max: 14e-6, unit: 's' },
      y: { label: 'Voltage', min: -1, max: 6, unit: 'V' },
      handles: [0, 2e-6, 4e-6, 6e-6, 8e-6, 10e-6, 12e-6, 14e-6],
      target: (t) => Math.max(0, Math.min(4, 0.5e6 * (t - 2e-6))),
      tolerance: 0.4,
      given: [{ label: 'input', f: (t) => (t < 2e-6 ? 0 : 4) }],
      hint: 'How long does it need for 4 V? Does it slow down near the end?',
      why: 'The output moves at its constant top speed: 4 V / (0.5 V/µs) = 8 µs, a straight line. It is not the curve of an RC circuit, which slows down near the end.',
    },
    numeric({
      id: 'slew-limit',
      vars: { sr: [0.3, 0.6, 20], vp: [1, 2, 4] },
      prompt: (v) => r`An op-amp has a slew rate of ${v.sr} V/µs. The output must be a clean sine wave with a peak of ${si(v.vp, 'V')}. What is the **highest frequency** the slew rate allows?`,
      answer: (v) => (v.sr * 1e6) / (2 * Math.PI * v.vp),
      unit: 'Hz',
      hint: 'A sine is steepest where it crosses zero. There its slope is 2π f times the peak.',
      solution: (v) => r`Convert: ${v.sr} V/µs = ${v.sr} × 10⁶ V/s.

f = SR / (2π × peak) = ${v.sr} × 10⁶ V/s / (6.283 × ${si(v.vp, 'V')}) = **${si((v.sr * 1e6) / (2 * Math.PI * v.vp), 'Hz')}**.

Above this frequency the sine turns into a triangle, even if the gain-bandwidth product looks sufficient.`,
    }),
    numeric({
      id: 'gbw-for-accuracy',
      vars: { g: [5, 10, 20], f: [1000, 5000, 20e3] },
      prompt: (v) => r`An amplifier with a gain of ${v.g} must still be right within 1 % at ${si(v.f, 'Hz')}. The gain falls with frequency by the factor $1/\sqrt{1+(f/f_c)^2}$, where $f_c$ is the bandwidth. Which **GBW** does the op-amp need at least?`,
      answer: (v) => (v.g * v.f) / Math.sqrt(1 / 0.99 ** 2 - 1),
      unit: 'Hz',
      hint: 'Set the factor to 0.99 and solve for the ratio of signal frequency and bandwidth.',
      solution: (v) => r`$1 + (f/f_c)^2 = 1/0.99^2$ = 1.0203, so $f/f_c$ = 0.1425. The bandwidth must be 7.02 times the signal frequency.

$f_c$ = 7.02 × ${si(v.f, 'Hz')} = ${si(v.f / Math.sqrt(1 / 0.99 ** 2 - 1), 'Hz')}. GBW = ${v.g} × $f_c$ = **${si((v.g * v.f) / Math.sqrt(1 / 0.99 ** 2 - 1), 'Hz')}**.

The simple rule GBW = gain × frequency gives only ${si(v.g * v.f, 'Hz')}, and there the signal is already 29 % too small.`,
    }),
    {
      id: 'give-a-bias-path',
      kind: 'wire',
      prompt: 'A capacitor blocks the dc part of the signal V1. But now the + input has no dc path: the bias current IB (100 nA) charges it up to the supply. Connect one resistor so that the output rests at 2.5 V and the 100 Hz signal still comes through. Choose its value too: both too small and too large are wrong. The op-amp runs from 5 V.',
      analysis: { type: 'transient', stop: 0.05, from: 0.01, steady: true },
      fixed: [
        { t: 'AC', a: [0, 3], b: [0, 7], id: 'V1', value: 0.1, freq: 100 }, { t: 'GND', at: [0, 7] }, { t: 'C', a: [0, 3], b: [4, 3], id: 'C1', value: 100e-9 },
        { t: 'W', a: [4, 3], b: [9, 3] }, { t: 'DOT', at: [5, 3] }, { t: 'I', a: [5, 7], b: [5, 3], id: 'IB', value: 100e-9 }, { t: 'GND', at: [5, 7] },
        { t: 'VCC', at: [7, -1], value: 2.5, label: '2.5 V reference' }, { t: 'TERM', at: [7, 3], label: '+ input' },
        { t: 'OPAMP', at: [12, 4], flip: true, id: 'U1', label: 'U1', rails: [0.025, 4.975] },
        { t: 'W', a: [9, 5], b: [9, 7] }, { t: 'W', a: [9, 7], b: [12, 7] }, { t: 'W', a: [12, 4], b: [12, 7] }, { t: 'DOT', at: [12, 4] },
        { t: 'W', a: [12, 4], b: [14, 4] }, { t: 'TERM', at: [14, 4], label: 'Vout' },
      ],
      palette: [{ t: 'R', id: 'R1' }],
      probes: [{ at: [14, 4], name: 'Vout' }],
      goals: [
        { text: 'The output rests at 2.45 V to 2.55 V', measure: { v: [14, 4] }, stat: 'avg', min: 2.45, max: 2.55 },
        { text: 'At least 95 % of the signal arrives: 0.19 V peak to peak', measure: { v: [14, 4] }, stat: 'pp', min: 0.19 },
      ],
      solution: [{ t: 'R', a: [7, -1], b: [7, 2], id: 'R1', value: 100e3 }, { t: 'W', a: [7, 2], b: [7, 3] }],
      hint: 'The largest value follows from 100 nA and 50 mV. The smallest value follows from the high-pass that it forms with C1.',
    },
    {
      id: 'input-range',
      kind: 'choice',
      prompt: 'A TL072H works as a follower on a single 12 V supply. With 6 V at the input the output is 6 V. With 0.5 V at the input the output is wrong. The same circuit with an LM358 is correct at both. Why?',
      options: [
        { text: 'The TL072H inputs need at least 1.5 V above the negative supply', correct: true, why: 'Here the negative supply is ground, so 0.5 V is outside its common-mode range. The LM358 inputs work down to ground.' },
        { text: 'The TL072H outputs cannot swing down to 0.5 V on this supply', why: 'With a light load this output reaches within about 0.2 V of the rail. The limit is at the inputs.' },
        { text: 'The TL072H offset voltage is too large for such small inputs', why: 'Its offset is at most 4 mV. That would give an error of 4 mV in a follower, not a wrong output.' },
        { text: 'The TL072H bandwidth is too small for a gain of one at 12 V', why: 'This is a DC measurement. Bandwidth plays no role, and it is several MHz here.' },
      ],
      hint: 'Both chips see the same supply and the same input. Compare the last column of the table.',
    },
    {
      id: 'fault-microphone-amp',
      kind: 'fault',
      prompt: 'This microphone amplifier runs from 5 V. R1 and its partner make a 2.5 V reference. C2 blocks dc, so the gain is 1 for dc and 101 for sound. In silence the + input, the − input and the output should all be at 2.5 V. They are not. Which part is broken? Parts without a number are good.',
      parts: [
        { t: 'VCC', at: [0, -1], value: 5, label: '5 V' }, { t: 'R', a: [0, -1], b: [0, 3], id: 'R1', value: 10e3 }, { t: 'DOT', at: [0, 3] },
        { t: 'R', a: [0, 3], b: [0, 6], value: 10e3, label: '10 kΩ' }, { t: 'GND', at: [0, 6] }, { t: 'R', a: [0, 3], b: [4, 3], id: 'R3', value: 100e3 },
        { t: 'W', a: [4, 3], b: [9, 3] }, { t: 'DOT', at: [5, 3] }, { t: 'C', a: [5, 3], b: [5, 6], id: 'C1', value: 1e-6 }, { t: 'V', a: [5, 6], b: [5, 9], value: 0, label: 'mic 0 V' }, { t: 'GND', at: [5, 9] },
        { t: 'OPAMP', at: [12, 4], flip: true, id: 'U1', label: 'U1', rails: [0.025, 4.975] }, { t: 'W', a: [9, 5], b: [9, 7] }, { t: 'DOT', at: [9, 7] },
        { t: 'R', a: [9, 7], b: [12, 7], id: 'R4', value: 100e3 }, { t: 'W', a: [12, 4], b: [12, 7] }, { t: 'DOT', at: [12, 4] },
        { t: 'R', a: [9, 7], b: [9, 10], value: 1000, label: '1 kΩ' }, { t: 'C', a: [9, 10], b: [9, 13], id: 'C2', value: 10e-6 }, { t: 'GND', at: [9, 13] },
        { t: 'W', a: [12, 4], b: [14, 4] }, { t: 'TERM', at: [14, 4], label: 'Vout' },
      ],
      faults: [
        { id: 'R1', how: 'open', why: 'The reference itself is at 0 V. Everything after it follows correctly.' },
        { id: 'R3', how: 'open', why: 'The reference is right, but the + input is not connected to it. The input has no dc path.' },
        { id: 'C1', how: 'short', why: 'The + input is held at 0 V by the microphone, and it even pulls the reference down a little through R3. A shorted capacitor lets dc through.' },
        { id: 'C2', how: 'short', why: 'The gain is now 101 for dc as well. The 2.5 V of the reference is amplified and the output hits the supply. The − input is at about 0.05 V: the output divided by 101.' },
        { id: 'R4', how: 'open', why: 'No feedback: the − input gets nothing from the output, not even the small part you would see with a shorted C2.' },
        { id: 'U1', how: 'open', why: 'The + input is right and the output is dead. Nothing drives it.' },
      ],
      hint: 'Follow the 2.5 V: reference, + input, output. Where is it lost?',
    },
    numeric({
      id: 'capacitive-phase-margin',
      vars: { cl: [470e-12, 1e-9, 2.2e-9] },
      prompt: (v) => r`A follower has a 1 MHz op-amp with an output resistance of 200 Ω. Without a load its phase margin is 90°. A cable adds ${si(v.cl, 'F')} to ground. The output resistance and the cable form a low-pass inside the loop. Assume the loop still crosses gain 1 at 1 MHz. What **phase margin** in degrees is left?`,
      answer: (v) => 90 - (Math.atan(1e6 * 2 * Math.PI * 200 * v.cl) * 180) / Math.PI,
      unit: '°',
      tolerance: 0.03,
      hint: 'Find the corner frequency of the RC low-pass. Its delay in degrees is arctan(f / corner frequency).',
      solution: (v) => r`Corner: 1 / (2π × 200 Ω × ${si(v.cl, 'F')}) = ${si(1 / (2 * Math.PI * 200 * v.cl), 'Hz')}.

Extra lag at 1 MHz: arctan(1 MHz / ${si(1 / (2 * Math.PI * 200 * v.cl), 'Hz')}) = ${si((Math.atan(1e6 * 2 * Math.PI * 200 * v.cl) * 180) / Math.PI)}°.

Left: 90° − ${si((Math.atan(1e6 * 2 * Math.PI * 200 * v.cl) * 180) / Math.PI)}° = **${si(90 - (Math.atan(1e6 * 2 * Math.PI * 200 * v.cl) * 180) / Math.PI)}°**. Below 45° you see strong ringing on every step.

The real value is a little better, because the load also lowers the crossing frequency. A series resistor after the feedback point brings most of the margin back.`,
    }),
    {
      id: 'measure-offset',
      kind: 'build',
      prompt: 'Measure the offset voltage of your own op-amp with a normal multimeter, by letting the op-amp amplify it.',
      steps: [
        'Power an MCP6002 from 5 V, with 100 nF at the supply pins. Make a reference point of about 2.5 V with two 10 kΩ resistors and 10 µF to ground.',
        'Connect the + input to the reference point.',
        'Connect 1 kΩ from the − input to the same reference point, and 100 kΩ from the output to the − input. The gain for the offset is 101.',
        'Measure between output and reference point. Divide by 101.',
        'Do the same with the second op-amp in the package, and with an LM358 if you have one.',
        'Warm the chip with a finger and watch the reading.',
      ],
      checks: [
        {
          ask: 'MCP6002: how large is the voltage between output and reference point? Enter it without its sign.', unit: 'V', min: 0, max: 0.5,
          low: 'Enter the size only, without a minus sign.',
          high: 'More than 4.5 mV × 101 is outside the datasheet. If the output is at a rail, the 100 kΩ is not connected or the inputs are swapped.',
        },
        {
          ask: 'Compare the two op-amps of the same chip. What do you see?',
          options: [
            { text: 'Two different offsets, perhaps with different signs', correct: true, why: 'Offset comes from tiny random differences inside each op-amp. The datasheet can only promise a maximum.' },
            { text: 'Exactly the same offset, because it is one chip', why: 'They were made together, but the small differences are random. Measure both again with the finest range of your meter.' },
            { text: 'Exactly 0 V for both, because the inputs are joined', why: 'The meter should show at least some millivolts at the output. Check that pins 2 and 3 are joined only through the 1 kΩ.' },
          ],
        },
      ],
      expect: r`The MCP6002 may show up to ±0.45 V between output and reference (±4.5 mV of offset). Most samples show much less, often 50 to 200 mV. The two halves of one chip differ. An LM358 may show up to ±0.7 V. Its bias current through the 100 kΩ adds typically 2 mV, at most 25 mV. Warming changes the reading only slightly.

If the output sits at a rail, the feedback resistor is not connected or the inputs are swapped.`,
    },
    numeric({
      id: 'drift-budget',
      vars: { d: [0.05e-6, 2e-6, 7e-6], dt: [20, 40], g: [101, 201] },
      prompt: (v) => r`You remove the offset once, by software, at 25 °C. But the offset drifts by ${si(v.d, 'V')} for each °C. The device warms up by ${v.dt} °C and the gain is ${v.g}. How large is the **error at the output** now?`,
      answer: (v) => v.d * v.dt * v.g,
      unit: 'V',
      hint: 'First the change at the input, then the gain.',
      solution: (v) => r`At the input: ${si(v.d, 'V')} × ${v.dt} = ${si(v.d * v.dt, 'V')}.

At the output: × ${v.g} = **${si(v.d * v.dt * v.g, 'V')}**.

A constant offset can be subtracted. Drift cannot, unless you also measure the temperature. ${v.d < 1e-6 ? 'This is a zero-drift op-amp such as the OPA333: it corrects its own offset all the time.' : 'With a zero-drift op-amp (0.05 µV/°C) the error would be many times smaller.'}`,
    }),
    {
      id: 'choose-precision-amp',
      kind: 'choice',
      prompt: 'A low-side shunt gives 0 to 25 mV. You need a gain of 100 on a single 3.3 V supply, an output error below 10 mV from the offset, and a bandwidth of 1 kHz. Which op-amp do you choose?',
      options: [
        { text: 'OPA333: 10 µV offset, 0.35 MHz', correct: true, why: 'The offset gives only 1 mV at the output. The bandwidth is 3.5 kHz, inputs work at ground, and 3.3 V is inside its supply range.' },
        { text: 'MCP6002: 4.5 mV offset, 1 MHz', why: 'It is fast enough and works at 3.3 V, but the offset gives up to 450 mV at the output.' },
        { text: 'TL072H: 4 mV offset, 5.25 MHz', why: 'It has the most speed, which you do not need. It needs at least 4.5 V of supply and does not accept inputs near ground.' },
        { text: 'LM358: 7 mV offset, 0.7 MHz', why: 'Its inputs work at ground, but the offset gives up to 700 mV. At 3.3 V its output also stops near 1.8 V.' },
      ],
      hint: 'Multiply each offset by 100. Then divide each GBW by 100.',
    },
  ],
} satisfies Lesson as Lesson

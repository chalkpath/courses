import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const W60 = 2 * Math.PI * 60
const E6 = [1, 1.5, 2.2, 3.3, 4.7, 6.8, 10]
/** Smallest E6 value not below x. */
const e6Up = (x: number) => {
  const d = 10 ** Math.floor(Math.log10(x))
  return E6.find((k) => k * d >= x * 0.999)! * d
}
const deg = (rad: number) => rad * 180 / Math.PI

export default {
  id: 'impedance',
  title: 'Impedance and phasors',
  goal: 'After this you can treat R, L and C in an AC circuit with one tool, and find the size and the phase of any current.',
  videos: [
    { id: 'W2VwAL7-8-o', focus: 'Impedance measured on a bench: how coils and capacitors change the size and the phase of a current.' },
    { id: 'akVP_TF7jDI', focus: 'Why the current shifts, and how resistance and reactance form a right triangle.' },
    { id: 'zlmwmvijn1Y', focus: 'What a phasor is, and the voltage-current picture for R, L and C.' },
    { id: '3GdMaDzIUeQ', optional: true, focus: 'MIT lecture on the sinusoidal steady state: why complex exponentials remove the differential equations.' },
  ],
  notes: r`**Impedance** $Z$ (in ohms) is Ohm's law for sine waves: $V = IZ$. It is a complex number, so it holds size *and* phase.

$$Z_R = R \qquad Z_L = j\omega L \qquad Z_C = \frac{1}{j\omega C} \qquad \omega = 2\pi f$$

$j$ is the imaginary unit, $\omega$ the angular frequency in rad/s, $f$ frequency in hertz. The size of the imaginary part is the *reactance*: $X_L = \omega L$ rises with frequency, $X_C = 1/(\omega C)$ falls. At 60 Hz, $\omega$ = 377 rad/s.

For a series circuit:

$$|Z| = \sqrt{R^2 + (X_L - X_C)^2} \qquad \varphi = \arctan\frac{X_L - X_C}{R}$$

A positive $\varphi$ means the current lags. Memory aid: in a **C**apacitor **I** comes before **V** (C-I-V), in an inductor (**L**) **V** comes before **I** (V-L-I): together *CIVIL*.

A **phasor** is an arrow for one sine wave: its length is the RMS (or peak) value, its angle the phase. All series and parallel rules, dividers and Thévenin work with $Z$, if you calculate with complex numbers.

**Example.** 100 Ω in series with $X_C$ = 100 Ω: $|Z|$ = 141 Ω, and the current leads by 45°.

Common mistakes: adding 100 + 100 = 200 Ω; mixing RMS and peak values; using a phasor for signals with different frequencies.`,
  schematic: [
    { t: 'AC', a: [0, 0], b: [0, 5], label: 'V, f' }, { t: 'R', a: [0, 0], b: [4, 0], label: 'R' },
    { t: 'L', a: [4, 0], b: [8, 0], label: 'L' }, { t: 'C', a: [8, 0], b: [8, 5], label: 'C' }, { t: 'W', a: [8, 5], b: [0, 5] },
  ],
  exercises: [
    numeric({
      id: 'capacitor-reactance',
      reps: 3,
      vars: { c: [100e-12, 10e-9, 470e-9, 10e-6], f: [60, 1000, 20e3, 1e6] },
      prompt: ({ c, f }) => `What is the reactance of a ${si(c, 'F')} capacitor at ${si(f, 'Hz')}?`,
      hint: 'Large C or high f means a small reactance.',
      answer: ({ c, f }) => 1 / (2 * Math.PI * f * c),
      unit: 'Ω',
      solution: ({ c, f }) => r`$X_C = 1/(2\pi fC)$ = 1 / (6.283 × ${si(f, 'Hz')} × ${si(c, 'F')}) = **${si(1 / (2 * Math.PI * f * c), 'Ω')}**. Memory help: 1 µF at 1 kHz is 159 Ω. Ten times the capacitance or ten times the frequency makes it ten times smaller.`,
    }),
    {
      id: 'impedance-sketch', kind: 'sketch',
      prompt: '1 kΩ and 100 nF are in series. Draw the size of the total impedance from 100 Hz to 100 kHz.',
      x: { label: 'Frequency', min: 100, max: 100e3, log: true, unit: 'Hz' }, y: { label: '|Z|', min: 0, max: 20e3, unit: 'Ω' },
      handles: [100, 200, 500, 1000, 3000, 10e3, 100e3],
      target: (f) => Math.hypot(1000, 1 / (2 * Math.PI * f * 100e-9)), tolerance: 900,
      hint: 'Calculate the reactance at 100 Hz and at 1 kHz. Which part decides at each end?',
      why: r`At 100 Hz the capacitor has 15.9 kΩ and decides alone. Each doubling of the frequency halves it. At 1.59 kHz both parts have 1 kΩ, so $|Z|$ is 1.41 kΩ. Far above that only the 1 kΩ is left: $|Z|$ never falls below R.`,
    },
    numeric({
      id: 'coil-current',
      vars: { x: [47, 100], l: [0.1, 0.22, 0.47] },
      prompt: ({ x, l }) => `A coil has ${x} Ω of wire resistance and ${si(l, 'H')} of inductance. It is connected to 12 V RMS at 60 Hz. What RMS current flows?`,
      hint: 'The two parts of the impedance form a right triangle.',
      schematic: ({ x, l }) => [
        { t: 'AC', a: [0, 0], b: [0, 5], label: '12 V, 60 Hz' }, { t: 'R', a: [0, 0], b: [6, 0], label: `${x} Ω` },
        { t: 'L', a: [6, 0], b: [6, 5], label: si(l, 'H') }, { t: 'W', a: [6, 5], b: [0, 5] },
      ],
      answer: ({ x, l }) => 12 / Math.hypot(x, W60 * l),
      unit: 'A',
      solution: ({ x, l }) => r`$X_L = 2\pi f L$ = 377 × ${si(l, 'H')} = ${si(W60 * l, 'Ω')}. $|Z| = \sqrt{R^2+X_L^2}$ = ${si(Math.hypot(x, W60 * l), 'Ω')}. $I$ = 12 V / ${si(Math.hypot(x, W60 * l), 'Ω')} = **${si(12 / Math.hypot(x, W60 * l), 'A')}**. On 12 V DC the same coil would take ${si(12 / x, 'A')} and get much hotter. AC coils burn on DC of the same voltage.`,
    }),
    {
      id: 'voltages-add', kind: 'choice',
      prompt: 'R and C are in series on a sine-wave generator. Your meter shows 8.0 V RMS across R and 6.0 V RMS across C. What does it show across the generator?',
      hint: 'Are the two voltages at their peak at the same moment?',
      schematic: [
        { t: 'AC', a: [0, 0], b: [0, 5], label: '? V' }, { t: 'R', a: [0, 0], b: [6, 0], label: 'R: 8.0 V' },
        { t: 'C', a: [6, 0], b: [6, 5], label: 'C: 6.0 V' }, { t: 'W', a: [6, 5], b: [0, 5] },
      ],
      options: [
        { text: '10 V, because the two phasors are at a right angle', correct: true, why: 'The current is common. V_R is in phase with it, V_C is 90° behind. √(8² + 6²) = 10 V. Kirchhoff is still valid at every instant, but RMS values do not simply add.' },
        { text: '14 V, because series voltages always add', why: 'Instant values add, and so do phasors. RMS numbers add directly only when the voltages are in phase, for example across two resistors.' },
        { text: '2 V, because the capacitor works against the resistor', why: 'Direct subtraction applies to L against C, which are 180° apart. R and C are 90° apart.' },
        { text: '7 V, because the meter shows the average of both', why: 'A meter shows the voltage between its probes. It does not average two parts.' },
      ],
    },
    numeric({
      id: 'coil-as-filter',
      reps: 3,
      vars: { l: [10e-6, 220e-6, 4.7e-3, 100e-3], x: [50, 600, 1000, 10e3] },
      prompt: ({ l, x }) => `At which frequency has a ${si(l, 'H')} inductor a reactance of ${si(x, 'Ω')}?`,
      hint: 'Reactance of an inductor rises with frequency. Solve its formula for f.',
      answer: ({ l, x }) => x / (2 * Math.PI * l),
      unit: 'Hz',
      solution: ({ l, x }) => r`$X_L = 2\pi fL$, so $f = X_L/(2\pi L)$ = ${si(x, 'Ω')} / (6.283 × ${si(l, 'H')}) = **${si(x / (2 * Math.PI * l), 'Hz')}**. Below this frequency the coil passes more current, above it less.`,
    }),
    {
      id: 'both-ends', kind: 'match',
      prompt: 'Check a circuit at the ends of the frequency range before you calculate. Match each circuit to its total impedance.',
      hint: 'At very low frequency: C is a gap, L is a wire. At very high frequency it is the other way round.',
      pairs: [
        ['R1 in series with C, at a very low frequency', 'almost an open circuit'],
        ['R1 in parallel with L, at a very low frequency', 'almost 0 Ω'],
        ['R1 in series with (R2 parallel to C), at a very low frequency', 'R1 + R2'],
        ['R1 in series with (R2 parallel to C), at a very high frequency', 'R1'],
      ],
      why: 'These checks take seconds and find most wrong formulas. If your result for a very high frequency still contains R2, although C short-circuits it, the calculation is wrong.',
    },
    numeric({
      id: 'phase-lead',
      vars: { x: [1000, 2200], c: [1e-6, 2.2e-6], f: [60, 100] },
      prompt: ({ x, c, f }) => `${si(x, 'Ω')} and ${si(c, 'F')} are in series on a ${f} Hz source. By how many degrees does the current lead the source voltage?`,
      hint: 'Draw the triangle: R to the right, the capacitor reactance down.',
      answer: ({ x, c, f }) => deg(Math.atan(1 / (2 * Math.PI * f * c * x))),
      unit: '°',
      solution: ({ x, c, f }) => {
        const xc = 1 / (2 * Math.PI * f * c)
        return r`$X_C = 1/(2\pi fC)$ = ${si(xc, 'Ω')}. $\varphi = \arctan(X_C/R)$ = arctan(${(xc / x).toFixed(3)}) = **${deg(Math.atan(xc / x)).toFixed(1)}°**. At a higher frequency the capacitor matters less and the angle goes to 0°.`
      },
    }),
    {
      id: 'phasor-lab', kind: 'lab', lab: 'phasor',
      prompt: 'A source of 10 V peak feeds R in series with C, or with L. Turn the frequency up and down and watch the arrows and the waves together. Discover how reactance and R compare when the angle is 45°, which part makes the voltage lag and which makes it lead, and when the circuit behaves almost like R alone.',
    },
    numeric({
      id: 'parallel-rc',
      vars: { x: [1000, 2200, 4700], c: [10e-9, 47e-9], f: [5e3, 10e3] },
      prompt: ({ x, c, f }) => `A ${si(x, 'Ω')} resistor and a ${si(c, 'F')} capacitor are in **parallel**. What is the size of their impedance at ${si(f, 'Hz')}?`,
      hint: 'They have the same voltage. Their currents are at a right angle, so work with 1/R and 1/X.',
      schematic: ({ x, c }) => [
        { t: 'TERM', at: [0, 0], label: '1' }, { t: 'W', a: [0, 0], b: [8, 0] }, { t: 'TERM', at: [0, 5], label: '2' }, { t: 'W', a: [0, 5], b: [8, 5] },
        { t: 'R', a: [4, 0], b: [4, 5], label: si(x, 'Ω') }, { t: 'C', a: [8, 0], b: [8, 5], label: si(c, 'F') }, { t: 'DOT', at: [4, 0] }, { t: 'DOT', at: [4, 5] },
      ],
      answer: ({ x, c, f }) => 1 / Math.hypot(1 / x, 2 * Math.PI * f * c),
      unit: 'Ω',
      solution: ({ x, c, f }) => {
        const xc = 1 / (2 * Math.PI * f * c)
        return r`$X_C$ = ${si(xc, 'Ω')}. $\dfrac{1}{|Z|} = \sqrt{\dfrac{1}{R^2} + \dfrac{1}{X_C^2}}$, so $|Z|$ = **${si(1 / Math.hypot(1 / x, 1 / xc), 'Ω')}**. It is smaller than each of the two, as in every parallel circuit, but larger than ${si(x * xc / (x + xc), 'Ω')}, the result for two resistors of these sizes.`
      },
    }),
    {
      id: 'protect-the-tweeter', kind: 'tap',
      prompt: 'One amplifier feeds two loudspeakers: SP1 for low tones and SP2 for high tones. Low tones have a lot of power and would destroy SP2. Tap the part that keeps the low tones away from SP2.',
      hint: 'Which part has a large reactance at 100 Hz?',
      parts: [
        { t: 'AC', a: [0, 0], b: [0, 8], label: 'amplifier' }, { t: 'W', a: [0, 0], b: [10, 0] }, { t: 'W', a: [0, 8], b: [10, 8] }, { t: 'GND', at: [0, 8] },
        { t: 'L', id: 'L1', a: [5, 0], b: [5, 4], value: 0.47e-3 }, { t: 'R', id: 'SP1', a: [5, 4], b: [5, 8], value: 8 },
        { t: 'C', id: 'C1', a: [10, 0], b: [10, 4], value: 6.8e-6 }, { t: 'R', id: 'SP2', a: [10, 4], b: [10, 8], value: 8 }, { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [5, 8] },
      ],
      answer: ['C1'],
      why: 'At 100 Hz C1 has 234 Ω, so SP2 with its 8 Ω gets about 3 % of the voltage. At 10 kHz C1 has 2.3 Ω and lets the tone through. L1 does the opposite job for SP1.',
      wrong: {
        L1: 'L1 is in the other branch. It keeps the high tones away from SP1.',
        SP1: 'SP1 is parallel to the branch of SP2. It does not lower the voltage there.',
      },
    },
    {
      id: 'rc-45', kind: 'build', sim: 'blank',
      prompt: 'Find the frequency where R and C share the voltage equally. Use 1 kΩ, 1 µF and an AC source with a peak of 5 V.',
      steps: [
        'Calculate the frequency where the reactance of 1 µF is 1000 Ω.',
        'Draw an A/C Voltage Source (2-terminal), 1 kΩ and 1 µF in one loop. Add a ground. Set the max voltage of the source to 5 V (this is the peak) and set your frequency.',
        'Right-click the resistor and choose View in New Scope. Do the same for the capacitor.',
        'Read both peak voltages. Do they add up to 5 V?',
        'Measure the time between the two peaks and convert it into degrees.',
        'Double the frequency. Predict both peaks first.',
      ],
      checks: [
        {
          ask: 'At which frequency is the reactance of 1 µF equal to 1 kΩ?', unit: 'Hz', min: 156, max: 162,
          low: 'Check the prefix of 1 µF and the factor 2π.',
          high: 'About 1000 Hz means that the 2π is missing.',
        },
        {
          ask: 'Peak voltage across the capacitor at this frequency?', unit: 'V', min: 3.4, max: 3.65,
          low: 'About 2.5 V is the RMS value of this wave. The scope shows the peak. If it is lower still, check the frequency.',
          high: 'Wait 5 ms for the start-up transient, then read again.',
        },
        {
          ask: 'Time between the peak of the resistor voltage and the peak of the capacitor voltage?', unit: 's', min: 1.4e-3, max: 1.75e-3,
          low: 'Zoom in on the time axis and measure from peak to peak. Both traces must have the same time scale.',
          high: 'Take the capacitor peak that comes next after the resistor peak, not the one after that.',
        },
        {
          ask: 'Peak voltage across the capacitor at twice the frequency?', unit: 'V', min: 2.15, max: 2.35,
          low: 'You may have more than doubled the frequency: it should be about 318 Hz.',
          high: 'About 4.5 V is the voltage across the resistor.',
        },
      ],
      expect: 'f = 159 Hz. Both peaks are 3.54 V, not 2.5 V, because the waves are 90° apart: a quarter of 6.28 ms, or 1.57 ms. At 318 Hz: 4.47 V on R and 2.24 V on C. If the values keep changing, wait: the start-up transient lasts about 5 ms.',
    },
    numeric({
      id: 'unknown-coil',
      vars: { i: [0.05, 0.08], x: [68, 100, 120] },
      prompt: ({ i, x }) => `You find a relay coil without a label. Your ohmmeter shows ${x} Ω. On a safe 12 V RMS, 60 Hz source it takes ${si(i, 'A')} RMS. What is its inductance?`,
      hint: 'You can get the total impedance from the AC test. Then remove the resistance, but not by simple subtraction.',
      answer: ({ i, x }) => Math.sqrt((12 / i) ** 2 - x * x) / W60,
      unit: 'H',
      solution: ({ i, x }) => {
        const z = 12 / i
        const xl = Math.sqrt(z * z - x * x)
        return r`$|Z|$ = 12 V / ${si(i, 'A')} = ${si(z, 'Ω')}. $X_L = \sqrt{|Z|^2 - R^2}$ = √(${z.toFixed(0)}² − ${x}²) = ${si(xl, 'Ω')}. $L = X_L/(2\pi f)$ = ${si(xl, 'Ω')} / 377 = **${si(xl / W60, 'H')}**. Iron cores change their inductance with current, so take this as a value at this current only.`
      },
    }),
    numeric({
      id: 'rlc-current',
      vars: { f: [1000, 1500, 2200, 3300], x: [47, 100], v: [1, 5] },
      prompt: ({ f, x, v }) => `${x} Ω, 10 mH and 1 µF are in series on a ${v} V RMS source of ${si(f, 'Hz')}. What RMS current flows?`,
      hint: 'L and C pull in opposite directions. Subtract their reactances before you build the triangle.',
      answer: ({ f, x, v }) => v / Math.hypot(x, 2 * Math.PI * f * 0.01 - 1 / (2 * Math.PI * f * 1e-6)),
      unit: 'A',
      solution: ({ f, x, v }) => {
        const [l, c] = [2 * Math.PI * f * 0.01, 1 / (2 * Math.PI * f * 1e-6)]
        return r`$X_L$ = ${si(l, 'Ω')}, $X_C$ = ${si(c, 'Ω')}. Difference: ${si(l - c, 'Ω')}. $|Z| = \sqrt{${x}^2 + (${(l - c).toFixed(1)})^2}$ = ${si(Math.hypot(x, l - c), 'Ω')}. $I$ = ${v} V / ${si(Math.hypot(x, l - c), 'Ω')} = **${si(v / Math.hypot(x, l - c), 'A')}**. ${l > c ? 'The inductor wins, so the current lags.' : 'The capacitor wins, so the current leads.'}`
      },
    }),
    {
      id: 'lag-by-60', kind: 'circuit',
      prompt: 'A sensor circuit needs a second copy of its signal that comes later. Make Vout lag the 1 kHz source by **60°**. RL is the input of the next stage. The source is weak and may give only 0.4 mA.',
      hint: r`Draw the triangle of $R$ and $X_C$ for a lag of 60° at the capacitor. Which ratio does it need? RL must be large against $R$.`,
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 1, freq: 1000 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'R1', a: [0, 0], b: [5, 0], value: 1000 },
        { t: 'C', id: 'C1', a: [5, 0], b: [5, 6], value: 10e-9 }, { t: 'W', a: [5, 0], b: [10, 0] }, { t: 'R', id: 'RL', a: [10, 0], b: [10, 6], value: 100e3 }, { t: 'W', a: [0, 6], b: [10, 6] },
        { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [5, 6] },
      ],
      analysis: { type: 'ac', from: 10, to: 100e3 }, probes: [{ at: [10, 0], name: 'Vout' }],
      adjust: [{ id: 'R1', min: 100, max: 1e6, e12: true }, { id: 'C1', min: 100e-12, max: 10e-6, e12: true }],
      goals: [
        { text: 'Phase at 1 kHz, −63° to −57°', measure: { v: [10, 0] }, stat: 'deg', freq: 1000, min: -63, max: -57 },
        { text: 'Peak current from the source at 1 kHz, at most 0.4 mA', measure: { i: 'R1' }, stat: 'mag', freq: 1000, max: 0.4e-3 },
      ],
      solution: { R1: 2700, C1: 100e-9 },
    },
    {
      id: 'draw-the-coupling', kind: 'wire',
      prompt: 'The signal is a 100 Hz wave of 1 V peak that sits on 2.5 V DC. The input RIN (10 kΩ) must get the whole wave but **no** DC. One part is enough: choose it, place it and give it a value. The plot shows the time from 100 to 200 ms after switch-on.',
      hint: 'Too small a value loses signal. Too large a value needs a long time until the DC is gone.',
      fixed: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 3], value: 1, freq: 100 }, { t: 'V', id: 'V2', a: [0, 3], b: [0, 6], value: 2.5 }, { t: 'GND', at: [0, 6] },
        { t: 'TERM', at: [7, 0], label: 'In' }, { t: 'W', a: [7, 0], b: [10, 0] }, { t: 'R', id: 'RIN', a: [10, 0], b: [10, 6], value: 10e3 }, { t: 'GND', at: [10, 6] },
      ],
      palette: [{ t: 'C', id: 'C1' }, { t: 'L', id: 'L1' }, { t: 'R', id: 'R1' }],
      analysis: { type: 'transient', stop: 0.2, from: 0.1 }, probes: [{ at: [0, 0], name: 'Source' }, { at: [7, 0], name: 'In' }],
      goals: [
        { text: 'Signal at the input, at least 1.9 V peak to peak', measure: { v: [7, 0] }, stat: 'pp', min: 1.9 },
        { text: 'Average at the input, between −20 and +20 mV', measure: { v: [7, 0] }, stat: 'avg', min: -0.02, max: 0.02 },
      ],
      solution: [{ t: 'C', id: 'C1', a: [2, 0], b: [5, 0], value: 1e-6 }, { t: 'W', a: [0, 0], b: [2, 0] }, { t: 'W', a: [5, 0], b: [7, 0] }],
    },
    numeric({
      id: 'coupling-capacitor',
      vars: { f: [20, 100, 300], x: [10e3, 47e3] },
      prompt: ({ f, x }) => `Design decision: a capacitor passes an audio signal into an amplifier with ${si(x, 'Ω')} input resistance and blocks the DC. At the lowest frequency, ${f} Hz, its reactance must be at most one tenth of the input resistance. What is the minimum capacitance?`,
      hint: 'Which frequency is the worst case for a capacitor?',
      answer: ({ f, x }) => 10 / (2 * Math.PI * f * x),
      unit: 'F',
      solution: ({ f, x }) => {
        const c = 10 / (2 * Math.PI * f * x)
        return r`$X_C \le$ ${si(x / 10, 'Ω')} at ${f} Hz. $C = 1/(2\pi f X_C)$ = **${si(c, 'F')}**. Next E6 value: ${si(e6Up(c), 'F')}. Because of the right triangle, a reactance of one tenth of R makes the signal only 0.5 % smaller, not 10 %.`
      },
    }),
  ],
} satisfies Lesson

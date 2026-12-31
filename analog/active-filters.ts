import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw

/** The filter of the notes with a source: input at [0, 4], output at [16, 5]. */
const sallenKey = (r1: number, r2: number, c1: number, c2: number): Part[] => [
  { t: 'AC', a: [0, 4], b: [0, 8], id: 'V1', value: 1, freq: 1000 }, { t: 'GND', at: [0, 8] },
  { t: 'R', a: [0, 4], b: [4, 4], id: 'R1', value: r1 }, { t: 'DOT', at: [4, 4] }, { t: 'R', a: [4, 4], b: [8, 4], id: 'R2', value: r2 }, { t: 'DOT', at: [8, 4] },
  { t: 'W', a: [8, 4], b: [11, 4] }, { t: 'C', a: [8, 4], b: [8, 8], id: 'C2', value: c2 }, { t: 'GND', at: [8, 8] },
  { t: 'OPAMP', at: [14, 5], flip: true, id: 'U1', label: 'U1', rails: [-10.5, 10.5] }, { t: 'W', a: [11, 6], b: [11, 8] }, { t: 'W', a: [11, 8], b: [14, 8] }, { t: 'W', a: [14, 5], b: [14, 8] },
  { t: 'W', a: [4, 1], b: [4, 4] }, { t: 'C', a: [4, 1], b: [14, 1], id: 'C1', value: c1 }, { t: 'W', a: [14, 1], b: [14, 5] },
  { t: 'DOT', at: [14, 5] }, { t: 'W', a: [14, 5], b: [16, 5] }, { t: 'TERM', at: [16, 5], label: 'Vout' },
]

export default {
  id: 'active-filters',
  title: 'Active filters',
  goal: 'After this you can design a second-order Sallen-Key low-pass with standard parts and choose an op-amp that is fast enough.',
  videos: [
    { id: 'gEeF8sEQTEc', focus: 'First-order low-pass and high-pass filters with an op-amp, and what the op-amp adds to a plain RC filter.' },
    { id: 'I9pc29rCdEM', focus: 'How to choose the parts of a Sallen-Key filter.' },
    { id: 'DEV7l66D6Ys', focus: 'How filters with more than one pole are built from Sallen-Key stages.' },
    { id: 'JXcbbBMrLYE', focus: 'Butterworth, Chebyshev, elliptic and Bessel responses compared.', optional: true },
    { id: 'DOcswpeB9ts', focus: 'A closer analysis of the Sallen-Key circuit.', optional: true },
  ],
  notes: r`
An RC filter has a weak corner, and any load changes it. An **active filter** adds an op-amp. The op-amp isolates the load and lets you shape the corner without inductors.

**Order.** Each order adds 20 dB per decade of slope above the cutoff frequency $f_c$. Second order: 40 dB per decade.

**Q** describes the shape at the corner:

- $Q$ = 0.5: soft, already −6 dB at $f_0$
- $Q$ = 0.707: **Butterworth**, flat, −3 dB at $f_0$
- $Q$ above 1: a clear peak, and ringing on steps

**Sallen-Key low-pass, gain 1, equal resistors $R$ (Ω).** $C_1$ goes from the output back to the middle point, $C_2$ from the + input to ground (F):

$$f_0 = \frac{1}{2\pi R\sqrt{C_1 C_2}} \qquad Q = \frac{1}{2}\sqrt{\frac{C_1}{C_2}}$$

So Butterworth needs $C_1 = 2C_2$. The standard pair 22 nF and 10 nF gives $Q$ = 0.74, which is close enough.

**Design order:** choose the capacitors first (few values exist), then calculate $R$. Keep $R$ between 1 kΩ and 100 kΩ. Use C0G or film capacitors: other ceramics change value with voltage.

A second-order Butterworth low-pass attenuates by

$$A = 10\log_{10}\left(1 + (f/f_c)^4\right)\ \text{dB}$$

**Op-amp speed.** Rule of thumb for gain 1: GBW at least 100 times $f_c$. A slow op-amp shifts the corner and lets high frequencies leak through $C_1$.

**Common mistake:** swapping $C_1$ and $C_2$. The cutoff stays, but the corner becomes very soft.`,
  schematic: [
    { t: 'TERM', at: [0, 4], label: 'Vin' },
    { t: 'R', a: [0, 4], b: [4, 4], label: 'R' },
    { t: 'DOT', at: [4, 4] },
    { t: 'R', a: [4, 4], b: [8, 4], label: 'R' },
    { t: 'DOT', at: [8, 4] },
    { t: 'W', a: [8, 4], b: [11, 4] },
    { t: 'C', a: [8, 4], b: [8, 8], label: 'C2 10 nF' },
    { t: 'GND', at: [8, 8] },
    { t: 'OPAMP', at: [14, 5], flip: true },
    { t: 'W', a: [11, 6], b: [11, 8] },
    { t: 'W', a: [11, 8], b: [14, 8] },
    { t: 'W', a: [14, 5], b: [14, 8] },
    { t: 'W', a: [4, 1], b: [4, 4] },
    { t: 'C', a: [4, 1], b: [14, 1], label: 'C1 22 nF' },
    { t: 'W', a: [14, 1], b: [14, 5] },
    { t: 'DOT', at: [14, 5] },
    { t: 'W', a: [14, 5], b: [16, 5] },
    { t: 'TERM', at: [16, 5], label: 'Vout' },
  ],
  exercises: [
    {
      id: 'amplifier-with-corner',
      kind: 'circuit',
      prompt: 'The simplest active filter is an inverting amplifier with a capacitor across the feedback resistor. Choose R2 and C1: a gain of 10 (20 dB) at low frequency and a corner at about 1 kHz. R1 stays 10 kΩ.',
      analysis: { type: 'ac', from: 10, to: 100e3 },
      parts: [
        { t: 'AC', a: [0, 2], b: [0, 6], id: 'V1', value: 0.1, freq: 1000 }, { t: 'GND', at: [0, 6] }, { t: 'R', a: [0, 2], b: [4, 2], id: 'R1', value: 10e3 },
        { t: 'DOT', at: [4, 2] }, { t: 'W', a: [4, 2], b: [5, 2] }, { t: 'W', a: [4, -2], b: [4, 2] }, { t: 'DOT', at: [4, 0] },
        { t: 'C', a: [4, 0], b: [8, 0], id: 'C1', value: 10e-9 }, { t: 'R', a: [4, -2], b: [8, -2], id: 'R2', value: 10e3 },
        { t: 'W', a: [8, -2], b: [8, 3] }, { t: 'DOT', at: [8, 0] }, { t: 'OPAMP', at: [8, 3], id: 'U1', label: 'U1', rails: [-10.5, 10.5] },
        { t: 'W', a: [5, 4], b: [5, 6] }, { t: 'GND', at: [5, 6] }, { t: 'DOT', at: [8, 3] }, { t: 'W', a: [8, 3], b: [11, 3] }, { t: 'TERM', at: [11, 3], label: 'Vout' },
      ],
      adjust: [{ id: 'R2', min: 1000, max: 1e6, e12: true }, { id: 'C1', min: 100e-12, max: 1e-6, e12: true }],
      probes: [{ at: [11, 3], name: 'Vout' }],
      goals: [
        { text: '20 dB at 10 Hz (within 0.5 dB)', measure: { v: [11, 3] }, stat: 'db', freq: 10, min: 19.5, max: 20.5 },
        { text: 'About 3 dB less at 1 kHz: 16.5 dB to 17.5 dB', measure: { v: [11, 3] }, stat: 'db', freq: 1000, min: 16.5, max: 17.5 },
        { text: 'Only 0 dB or less at 11 kHz', measure: { v: [11, 3] }, stat: 'db', freq: 11e3, max: 0 },
      ],
      solution: { R2: 100e3, C1: 1.5e-9 },
      hint: 'First the gain, with C1 left out. Then the corner: it lies where the reactance of C1 equals the resistor next to it.',
    },
    {
      id: 'sketch-second-order',
      kind: 'sketch',
      prompt: 'The dashed curve is a simple RC low-pass with its corner at 1 kHz. Draw a **second-order Butterworth** low-pass with the same corner.',
      x: { label: 'Frequency', min: 10, max: 1e4, log: true, unit: 'Hz' },
      y: { label: 'Gain', min: -50, max: 10, unit: 'dB' },
      handles: [10, 100, 500, 1000, 3000, 1e4],
      target: (f) => -10 * Math.log10(1 + (f / 1000) ** 4),
      tolerance: 2.5,
      given: [{ label: 'RC filter', f: (f) => -10 * Math.log10(1 + (f / 1000) ** 2) }],
      hint: 'Which point do both curves share? How steep is each one after it?',
      why: 'Both are 3 dB down at 1 kHz. Then the second order falls 40 dB per decade instead of 20 dB. Below the corner it is even flatter: at 500 Hz it has lost only 0.3 dB, the RC filter 1 dB.',
    },
    numeric({
      id: 'butterworth-attenuation',
      vars: { f: [2500, 4000, 10000] },
      prompt: (v) => r`A second-order Butterworth low-pass has its cutoff at 1 kHz. By how many **decibels** does it weaken a disturbance at ${si(v.f, 'Hz')}? Give a positive number.`,
      answer: (v) => 10 * Math.log10(1 + (v.f / 1000) ** 4),
      unit: 'dB',
      hint: 'How many times above the cutoff is the disturbance? Use the attenuation formula of the notes.',
      solution: (v) => r`Ratio: ${si(v.f, 'Hz')} / 1 kHz = ${v.f / 1000}. To the fourth power: ${Number(((v.f / 1000) ** 4).toPrecision(3))}.

A = 10 × log₁₀(1 + ${Number(((v.f / 1000) ** 4).toPrecision(3))}) = **${si(10 * Math.log10(1 + (v.f / 1000) ** 4), 'dB')}**.

A single RC filter would give only ${si(10 * Math.log10(1 + (v.f / 1000) ** 2), 'dB')}.`,
    }),
    {
      id: 'tap-corner-capacitor',
      kind: 'tap',
      prompt: 'Near the corner frequency, one capacitor brings energy from the output back into the filter and holds the gain up. Click it.',
      parts: sallenKey(10e3, 10e3, 22e-9, 10e-9),
      answer: ['C1'],
      why: 'C1 goes from the output back to the middle point. A larger C1 gives more help near the corner, so a higher Q. C2 goes to ground and only weakens the signal.',
      wrong: {
        C2: 'C2 goes to ground. It takes signal away at high frequency.',
        R1: 'A resistor only lets the signal through. Look for a path from the output.',
        R2: 'A resistor only lets the signal through. Look for a path from the output.',
      },
    },
    numeric({
      id: 'q-from-capacitors',
      vars: { c1: [10e-9, 22e-9, 47e-9] },
      prompt: (v) => r`A gain-1 Sallen-Key low-pass has equal resistors, $C_1$ = ${si(v.c1, 'F')} and $C_2$ = 4.7 nF. What is its **Q**?`,
      answer: (v) => 0.5 * Math.sqrt(v.c1 / 4.7e-9),
      unit: '',
      hint: 'With equal resistors, only the ratio of the capacitors counts.',
      solution: (v) => r`Ratio: ${si(v.c1, 'F')} / 4.7 nF = ${si(v.c1 / 4.7e-9)}. Square root: ${si(Math.sqrt(v.c1 / 4.7e-9))}.

Q = 0.5 × ${si(Math.sqrt(v.c1 / 4.7e-9))} = **${(0.5 * Math.sqrt(v.c1 / 4.7e-9)).toFixed(2)}**. Butterworth is 0.71. ${v.c1 < 15e-9 ? 'This is very close.' : 'This is higher, so the response has a peak before it falls.'}`,
    }),
    {
      id: 'sketch-peak',
      kind: 'sketch',
      prompt: 'A second-order low-pass has $f_0$ = 1 kHz and Q = 2. Draw its gain. At $f_0$ the gain of such a filter equals Q.',
      x: { label: 'Frequency', min: 100, max: 1e4, log: true, unit: 'Hz' },
      y: { label: 'Gain', min: -50, max: 20, unit: 'dB' },
      handles: [100, 300, 1000, 3000, 1e4],
      target: (f) => { const u = f / 1000; return -10 * Math.log10((1 - u * u) ** 2 + (u / 2) ** 2) },
      tolerance: 3,
      given: [{ label: '0 dB', f: () => 0 }],
      hint: 'Convert the factor 2 into dB. Far above the corner, Q makes no difference.',
      why: 'The curve starts at 0 dB, rises to a peak of 6 dB at 1 kHz and then falls 40 dB per decade, like every second-order filter. On a step such a filter rings.',
    },
    {
      id: 'draw-sallen-key',
      kind: 'wire',
      prompt: 'Draw the **Sallen-Key low-pass with gain 1** from memory. You get both resistors (10 kΩ), C1 = 22 nF, C2 = 10 nF and the op-amp.',
      analysis: { type: 'ac', from: 10, to: 100e3 },
      fixed: [
        { t: 'AC', a: [0, 4], b: [0, 8], id: 'V1', value: 1, freq: 1000 }, { t: 'GND', at: [0, 8] }, { t: 'W', a: [0, 4], b: [2, 4] },
        { t: 'TERM', at: [1, 4], label: 'Vin' }, { t: 'TERM', at: [15, 5], label: 'Vout' },
      ],
      palette: [
        { t: 'OPAMP', id: 'U1', rails: [-10.5, 10.5] }, { t: 'R', id: 'R1', value: 10e3 }, { t: 'R', id: 'R2', value: 10e3 },
        { t: 'C', id: 'C1', value: 22e-9 }, { t: 'C', id: 'C2', value: 10e-9 },
      ],
      probes: [{ at: [15, 5], name: 'Vout' }],
      goals: [
        { text: 'Gain 1 (0 dB) at 50 Hz', measure: { v: [15, 5] }, stat: 'db', freq: 50, min: -0.2, max: 0.2 },
        { text: 'Sharp corner: only 2 to 3.5 dB lost at 1.07 kHz', measure: { v: [15, 5] }, stat: 'db', freq: 1070, min: -3.5, max: -2 },
        { text: 'Second order: at least 36 dB lost at 10 kHz', measure: { v: [15, 5] }, stat: 'db', freq: 1e4, max: -36 },
      ],
      solution: [
        { t: 'R', a: [2, 4], b: [5, 4], id: 'R1', value: 10e3 }, { t: 'R', a: [5, 4], b: [8, 4], id: 'R2', value: 10e3 },
        { t: 'C', a: [8, 4], b: [8, 7], id: 'C2', value: 10e-9 }, { t: 'GND', at: [8, 7] }, { t: 'W', a: [8, 4], b: [10, 4] },
        { t: 'OPAMP', at: [13, 5], flip: true, id: 'U1', rails: [-10.5, 10.5] }, { t: 'W', a: [10, 6], b: [10, 8] }, { t: 'W', a: [10, 8], b: [13, 8] }, { t: 'W', a: [13, 5], b: [13, 8] },
        { t: 'W', a: [5, 2], b: [5, 4] }, { t: 'C', a: [5, 2], b: [9, 2], id: 'C1', value: 22e-9 }, { t: 'W', a: [9, 2], b: [13, 2] }, { t: 'W', a: [13, 2], b: [13, 5] },
        { t: 'W', a: [13, 5], b: [15, 5] },
      ],
      hint: 'Start with a follower. Two resistors in series lead to its + input. One capacitor goes to ground, the other to the output.',
    },
    numeric({
      id: 'resistor-for-cutoff',
      vars: { f: [500, 1000, 3400, 5000] },
      prompt: (v) => r`You have $C_1$ = 22 nF and $C_2$ = 10 nF. The gain-1 Sallen-Key low-pass must have $f_0$ = ${si(v.f, 'Hz')}. Which **resistance** do both resistors need?`,
      answer: (v) => 1 / (2 * Math.PI * v.f * Math.sqrt(22e-9 * 10e-9)),
      unit: 'Ω',
      hint: 'The square root of the product of the two capacitors acts like one capacitor in a normal RC filter.',
      solution: (v) => r`√(22 nF × 10 nF) = 14.83 nF.

R = 1 / (2π × ${si(v.f, 'Hz')} × 14.83 nF) = **${si(1 / (2 * Math.PI * v.f * Math.sqrt(22e-9 * 10e-9)), 'Ω')}**. Take the nearest E24 value. The cutoff then moves by at most a few percent, less than the capacitor tolerance.`,
    }),
    {
      id: 'tune-speech-filter',
      kind: 'circuit',
      prompt: 'Design a speech filter: speech up to 3.4 kHz passes, everything far above is removed. All four parts are free. Mind the shape: a peak is not allowed.',
      analysis: { type: 'ac', from: 100, to: 100e3 },
      parts: sallenKey(10e3, 10e3, 10e-9, 10e-9),
      adjust: [
        { id: 'R1', min: 1000, max: 100e3, e12: true }, { id: 'R2', min: 1000, max: 100e3, e12: true },
        { id: 'C1', min: 1e-9, max: 100e-9, e12: true }, { id: 'C2', min: 1e-9, max: 100e-9, e12: true },
      ],
      probes: [{ at: [16, 5], name: 'Vout' }],
      goals: [
        { text: 'Flat at 1 kHz (within 0.3 dB)', measure: { v: [16, 5] }, stat: 'db', freq: 1000, min: -0.3, max: 0.3 },
        { text: 'No peak: at most 0.4 dB at 2 kHz', measure: { v: [16, 5] }, stat: 'db', freq: 2000, max: 0.4 },
        { text: '−2.5 dB to −3.5 dB at 3.4 kHz', measure: { v: [16, 5] }, stat: 'db', freq: 3400, min: -3.5, max: -2.5 },
        { text: '−38 dB or less at 34 kHz', measure: { v: [16, 5] }, stat: 'db', freq: 34e3, max: -38 },
      ],
      solution: { R1: 3300, R2: 3300, C1: 22e-9, C2: 10e-9 },
      hint: 'Follow the design order of the notes: the capacitors first, for the shape. Then equal resistors for the frequency.',
    },
    {
      id: 'soft-corner',
      kind: 'choice',
      prompt: 'A Sallen-Key low-pass was designed as Butterworth with 22 nF and 10 nF. On the bench it follows the design far above the cutoff, but at the cutoff frequency it is already down by about 9 dB instead of 3 dB. What happened?',
      options: [
        { text: 'The two capacitors were swapped during assembly', correct: true, why: 'The product is the same, so the frequency stays. But Q falls from 0.74 to 0.34, and at the cutoff the gain equals Q: −9.4 dB.' },
        { text: 'Both capacitors are 20 % smaller than printed', why: 'The ratio, and so Q, would not change. The whole curve would move to a higher frequency.' },
        { text: 'Both resistors are ten times too large', why: 'The cutoff would move down by a factor of ten. Far above the cutoff the curve would then not match.' },
        { text: 'The op-amp has far too little bandwidth', why: 'This shows at high frequencies first, where the filter stops attenuating well. There the curve is correct.' },
      ],
      hint: 'The frequency is right and the shape is wrong. Which quantity sets only the shape?',
    },
    {
      id: 'sallen-key-sim',
      kind: 'build',
      sim: 'filt-vcvs-lopass.txt',
      prompt: 'This simulated Sallen-Key filter uses another common choice: equal resistors (10 kΩ), equal capacitors (0.159 µF), and an amplifier gain that sets Q. The input sweeps from 20 Hz to 800 Hz. With gain K, Q = 1/(3 − K).',
      steps: [
        'Calculate the cutoff frequency from R and C. Calculate K from 5.86 kΩ and 10 kΩ, then Q.',
        'Read the output peak at low frequency, near 100 Hz and near 400 Hz. The input peak is 5 V.',
        'Convert the output at 100 Hz and at 400 Hz to decibels relative to the low frequencies.',
        'Change the 5.86 kΩ to 10 kΩ. Calculate the new Q and watch the shape near the cutoff.',
        'Change it to 20 kΩ, then a little more. What does the output do, and why?',
      ],
      checks: [
        {
          ask: 'With 5.86 kΩ: what is the output peak near 100 Hz?', unit: 'V', min: 5, max: 6.2,
          low: 'You are already above 100 Hz, where the output falls quickly. Read the peak when the sweep passes 100 Hz.',
          high: 'About 7.9 V is the value at low frequency. Read it when the sweep passes 100 Hz.',
        },
        {
          ask: 'With 5.86 kΩ: what is the output peak near 400 Hz?', unit: 'V', min: 0.4, max: 0.65,
          low: 'You are above 400 Hz. Every doubling of the frequency costs another factor of 4.',
          high: 'You are below 400 Hz. A single RC filter would give about 1.9 V here, this one much less.',
        },
        {
          ask: 'What happens a little above 20 kΩ?',
          options: [
            { text: 'The circuit makes its own sine, up to the supply', correct: true, why: 'Q has no limit when the gain reaches 3. The filter has become an oscillator.' },
            { text: 'The output goes to 0 V and stays there', why: 'More gain cannot make the signal vanish. Wait a moment: the oscillation needs time to grow.' },
            { text: 'The cutoff frequency moves far up', why: 'The frequency comes from R and C. This resistor changes only gain and Q.' },
          ],
        },
      ],
      expect: r`Cutoff 100 Hz, K = 1.586, Q = 0.707. Low frequencies come out at about 7.9 V peak, 100 Hz at about 5.6 V (−3 dB), and 400 Hz at about 0.5 V (−24 dB).

With 10 kΩ, K = 2 and Q = 1: about 10 V at low frequency and a small peak of about 11.5 V near 70 Hz. With 20 kΩ, K = 3: Q is infinite and the filter starts to oscillate by itself, up to the ±15 V limit of the op-amp. This is why the gain-1 version is the safer first choice.`,
    },
    numeric({
      id: 'order-needed',
      vars: { f: [3000, 5000, 10e3], a: [30, 40, 60] },
      prompt: (v) => r`A Butterworth low-pass has its cutoff at 1 kHz. A disturbance at ${si(v.f, 'Hz')} must be weakened by at least ${v.a} dB. Which **order** do you need? (A whole number.)`,
      answer: (v) => Math.ceil(Math.log10(10 ** (v.a / 10) - 1) / (2 * Math.log10(v.f / 1000))),
      unit: '',
      tolerance: 0,
      hint: 'How many dB does each order give at this frequency? One order gives 20 dB for each factor of 10.',
      solution: (v) => r`Each order gives about 20 × log₁₀(${v.f / 1000}) = ${(20 * Math.log10(v.f / 1000)).toFixed(1)} dB at ${si(v.f, 'Hz')}.

${v.a} / ${(20 * Math.log10(v.f / 1000)).toFixed(1)} = ${(v.a / (20 * Math.log10(v.f / 1000))).toFixed(2)}, so you need order **${Math.ceil(Math.log10(10 ** (v.a / 10) - 1) / (2 * Math.log10(v.f / 1000)))}**.

One Sallen-Key stage gives two orders. An odd order needs one more simple RC stage.`,
    }),
    {
      id: 'voice-band',
      kind: 'circuit',
      prompt: 'Real job: a microphone stage for an intercom. Gain about 10 for speech, but 60 Hz hum and hiss above 3.4 kHz must go down. C1 blocks low frequencies, C2 removes high ones. Choose R2, C1 and C2.',
      analysis: { type: 'ac', from: 10, to: 100e3 },
      parts: [
        { t: 'AC', a: [0, 2], b: [0, 6], id: 'V1', value: 0.05, freq: 1000 }, { t: 'GND', at: [0, 6] }, { t: 'C', a: [0, 2], b: [3, 2], id: 'C1', value: 1e-6 }, { t: 'R', a: [3, 2], b: [6, 2], id: 'R1', value: 10e3 },
        { t: 'DOT', at: [6, 2] }, { t: 'W', a: [6, 2], b: [7, 2] }, { t: 'W', a: [6, -2], b: [6, 2] }, { t: 'DOT', at: [6, 0] },
        { t: 'C', a: [6, 0], b: [10, 0], id: 'C2', value: 1e-9 }, { t: 'R', a: [6, -2], b: [10, -2], id: 'R2', value: 10e3 },
        { t: 'W', a: [10, -2], b: [10, 3] }, { t: 'DOT', at: [10, 0] }, { t: 'OPAMP', at: [10, 3], id: 'U1', label: 'U1', rails: [-10.5, 10.5] },
        { t: 'W', a: [7, 4], b: [7, 6] }, { t: 'GND', at: [7, 6] }, { t: 'DOT', at: [10, 3] }, { t: 'W', a: [10, 3], b: [13, 3] }, { t: 'TERM', at: [13, 3], label: 'Vout' },
      ],
      adjust: [{ id: 'C1', min: 1e-9, max: 1e-6, e12: true }, { id: 'R2', min: 1000, max: 1e6, e12: true }, { id: 'C2', min: 10e-12, max: 10e-9, e12: true }],
      probes: [{ at: [13, 3], name: 'Vout' }],
      goals: [
        { text: '1 kHz: 18.5 dB to 20.5 dB', measure: { v: [13, 3] }, stat: 'db', freq: 1000, min: 18.5, max: 20.5 },
        { text: '300 Hz: 16 dB to 17.5 dB', measure: { v: [13, 3] }, stat: 'db', freq: 300, min: 16, max: 17.5 },
        { text: '3.4 kHz: 16 dB to 17.5 dB', measure: { v: [13, 3] }, stat: 'db', freq: 3400, min: 16, max: 17.5 },
        { text: '60 Hz hum: at most 7 dB', measure: { v: [13, 3] }, stat: 'db', freq: 60, max: 7 },
      ],
      solution: { C1: 47e-9, R2: 100e3, C2: 470e-12 },
      hint: 'Each capacitor works together with one resistor. Which one is next to C1, and which one is next to C2?',
    },
    {
      id: 'choose-filter-opamp',
      kind: 'choice',
      prompt: 'You need a gain-1 Sallen-Key low-pass with a cutoff of 20 kHz on a single 5 V supply. The signal is 1 V to 4 V. Which op-amp do you choose?',
      options: [
        { text: 'TLV9062: 10 MHz, 6.5 V/µs, rail to rail', correct: true, why: 'The rule of thumb asks for 2 MHz, and it has five times that. The slew rate and both ranges fit as well.' },
        { text: 'MCP6002: 1 MHz, 0.6 V/µs, rail to rail', why: 'It is only 50 times faster than the cutoff. The corner shifts and high frequencies leak through. The ranges are fine.' },
        { text: 'LM358: 0.7 MHz, 0.3 V/µs, inputs from ground', why: 'It is too slow for this cutoff. On 5 V its output also reaches only about 3.5 V, below the 4 V you need.' },
        { text: 'OPA333: 0.35 MHz, 0.16 V/µs, rail to rail', why: 'Its strength is a tiny offset, not speed. It has less than a fifth of the bandwidth you need.' },
      ],
      hint: 'Multiply the cutoff by 100. Then check slew rate and voltage ranges.',
    },
  ],
} satisfies Lesson as Lesson

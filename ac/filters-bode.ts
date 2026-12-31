import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const fc = (x: number, c: number) => 1 / (2 * Math.PI * x * c)

export default {
  id: 'filters-bode',
  title: 'Filters and Bode plots',
  goal: 'After this you can read a Bode plot, choose the right kind of filter, and calculate an RC filter that does the job.',
  videos: [
    { id: 'OBM5T5_kgdI', focus: 'The low-pass filter in action: an audio example, a Bode plot, and turning pulses into a DC level.' },
    { id: '_2L0l-E1Wx0', focus: 'Where the cut-off frequency comes from, a worked example, and what happens when you connect stages one after another.' },
    { id: 'PF4fSRwPk5I', focus: 'How to read gain and phase, and how to build the plot for an RC circuit.' },
    { id: 'T5SenHvT-yA', optional: true, focus: 'How to measure a Bode plot with a generator and a scope, by hand and automatically.' },
  ],
  notes: r`A filter is a voltage divider whose ratio depends on frequency. In an RC **low-pass** you take the output across C; in a **high-pass**, across R. Both have the corner (cut-off) frequency

$$f_c = \frac{1}{2\pi RC}$$

with $f_c$ in hertz, $R$ in ohms, $C$ in farads. For an RL filter: $f_c = R/(2\pi L)$.

A **Bode plot** shows gain in dB and phase in degrees against frequency on a log scale. Gain in dB = $20\log_{10}(V_{out}/V_{in})$.

| Low-pass at | Gain | Phase |
|---|---|---|
| $0.1 f_c$ | 0 dB | −6° |
| $f_c$ | −3 dB (0.707) | −45° |
| $10 f_c$ | −20 dB (0.1) | −84° |
| $100 f_c$ | −40 dB (0.01) | −89° |

Beyond the corner the line falls by 20 dB for each factor of 10 in frequency (one *decade*). Exact: $|H| = 1/\sqrt{1+(f/f_c)^2}$.

**Choosing.** Keep slow, remove fast: low-pass. Remove DC and drift: high-pass. Keep one band: band-pass. Remove one frequency: notch.

**Loading.** The formula assumes a source much smaller than $R$ and a load much larger than $R$: aim for 10 times each.

Common mistakes: thinking a filter cuts everything above $f_c$ (at $2f_c$ still 45 % passes); connecting two RC stages and expecting −3 dB at the same corner.`,
  schematic: [
    { t: 'AC', a: [0, 0], b: [0, 5], label: 'Vin' }, { t: 'R', a: [0, 0], b: [6, 0], label: 'R' },
    { t: 'C', a: [6, 0], b: [6, 5], label: 'C' }, { t: 'W', a: [6, 5], b: [0, 5] }, { t: 'GND', at: [0, 5] },
    { t: 'DOT', at: [6, 0] }, { t: 'W', a: [6, 0], b: [9, 0] }, { t: 'TERM', at: [9, 0], label: 'Vout' },
  ],
  exercises: [
    numeric({
      id: 'corner',
      reps: 3,
      vars: { x: [1000, 2200, 4700, 10e3], c: [10e-9, 47e-9, 100e-9] },
      prompt: ({ x, c }) => `An RC low-pass has R = ${si(x, 'Ω')} and C = ${si(c, 'F')}. What is its corner frequency?`,
      hint: 'At the corner, the reactance of C is equal to R.',
      answer: ({ x, c }) => fc(x, c),
      unit: 'Hz',
      solution: ({ x, c }) => r`$RC$ = ${si(x * c, 's')}. $f_c = 1/(2\pi RC)$ = **${si(fc(x, c), 'Hz')}**. The output there is 70.7 % of the input. If you swap R and C you get a high-pass with the same corner.`,
    }),
    {
      id: 'high-pass-sketch', kind: 'sketch',
      prompt: 'An RC **high-pass** has its corner at 500 Hz. Draw its gain from 5 Hz to 50 kHz.',
      x: { label: 'Frequency', min: 5, max: 50e3, log: true, unit: 'Hz' }, y: { label: 'Gain', min: -45, max: 5, unit: 'dB' },
      handles: [5, 50, 200, 500, 1500, 5000, 50e3],
      target: (f) => -10 * Math.log10(1 + (500 / f) ** 2), tolerance: 2,
      hint: 'A high-pass is the mirror image of a low-pass. Start at the corner and go one decade to each side.',
      why: 'Above the corner the capacitor is almost a wire: 0 dB. At 500 Hz it is −3 dB. Below, the gain falls by 20 dB for each decade: −20 dB at 50 Hz and −40 dB at 5 Hz.',
    },
    numeric({
      id: 'read-the-plot',
      vars: { g: [-20, -34, -46], v: [0.5, 2] },
      prompt: ({ g, v }) => `The Bode plot of a filter shows ${g} dB at 60 Hz. A hum of ${si(v, 'V')} at 60 Hz enters the filter. What hum voltage comes out?`.replace('-', '−'),
      hint: 'Convert dB back to a ratio. For voltage the factor is 20, not 10.',
      answer: ({ g, v }) => v * 10 ** (g / 20),
      unit: 'V',
      solution: ({ g, v }) => r`Ratio = $10^{G/20}$ = 10^(−${-g}/20) = ${Number((10 ** (g / 20)).toPrecision(3))}. Output = ${si(v, 'V')} × ${Number((10 ** (g / 20)).toPrecision(3))} = **${si(v * 10 ** (g / 20), 'V')}**. Quick check: −20 dB is one tenth, and each −6 dB is about one half.`,
    }),
    numeric({
      id: 'gain-at-frequency',
      reps: 3,
      vars: { c: [500, 1000, 2200], f: [2e3, 5e3, 12e3, 30e3] },
      prompt: ({ c, f }) => `A first-order low-pass has its corner at ${si(c, 'Hz')}. What is its gain in dB at ${si(f, 'Hz')}? (The answer is negative.)`,
      hint: 'How many times the corner is this frequency? Use the exact formula: near the corner the straight line is not good enough.',
      answer: ({ c, f }) => -10 * Math.log10(1 + (f / c) ** 2),
      unit: 'dB',
      solution: ({ c, f }) => r`$f/f_c$ = ${Number((f / c).toPrecision(4))}. $|H| = 1/\sqrt{1+(f/f_c)^2}$ = ${Number((1 / Math.hypot(1, f / c)).toPrecision(3))}. In dB: **${(-10 * Math.log10(1 + (f / c) ** 2)).toFixed(1).replace('-', '−')} dB**. The straight line of the Bode plot gives ${f > c ? (-20 * Math.log10(f / c)).toFixed(1).replace('-', '−') : '0'} dB: ${f / c >= 4 ? 'close enough for a first design.' : 'clearly wrong this near to the corner.'}`,
    }),
    {
      id: 'pick-filter', kind: 'choice',
      prompt: 'A temperature sensor changes slower than 1 Hz. Its long cable picks up 60 Hz hum. Which first-order filter do you put before the converter?',
      hint: 'Mark 1 Hz and 60 Hz on a log axis. Where should the corner be?',
      options: [
        { text: 'Low-pass with a corner at 3 Hz', correct: true, why: 'At 1 Hz only 5 % is lost, and slow DC values pass fully. At 60 Hz the gain is about 1/20 (−26 dB).' },
        { text: 'Low-pass with a corner at 200 Hz', why: 'The hum at 60 Hz is below this corner, so it passes almost unchanged (−0.4 dB).' },
        { text: 'High-pass with a corner at 3 Hz', why: 'This removes the slow temperature signal and keeps the hum: exactly the wrong way round.' },
        { text: 'Band-pass centred at 60 Hz', why: 'It selects the hum and rejects the temperature. A notch at 60 Hz would be possible, but a band-pass is its opposite.' },
      ],
    },
    {
      id: 'draw-the-high-pass', kind: 'wire',
      prompt: 'A microphone picks up the rumble of wind at 20 Hz. Draw a filter from R1 and C1 between In and Out that weakens it strongly and keeps speech around 1 kHz. Choose the values. The 100 kΩ on the right is the amplifier.',
      hint: 'At which part must you take the output so that low frequencies stay out? Then find the range where the corner may lie.',
      fixed: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 1, freq: 1000 }, { t: 'GND', at: [0, 6] }, { t: 'TERM', at: [8, 0], label: 'Out' },
        { t: 'W', a: [8, 0], b: [11, 0] }, { t: 'R', id: 'RL', a: [11, 0], b: [11, 6], value: 100e3 }, { t: 'GND', at: [11, 6] },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'C', id: 'C1' }],
      analysis: { type: 'ac', from: 5, to: 50e3 }, probes: [{ at: [8, 0], name: 'Out' }],
      goals: [
        { text: 'Gain at 20 Hz, −25 dB or lower', measure: { v: [8, 0] }, stat: 'db', freq: 20, max: -25 },
        { text: 'Gain at 1 kHz, −1 dB or higher', measure: { v: [8, 0] }, stat: 'db', freq: 1000, min: -1 },
        { text: 'Peak current from the source at 1 kHz, at most 1 mA', measure: { i: 'V1' }, stat: 'mag', freq: 1000, max: 1e-3 },
      ],
      solution: [
        { t: 'C', id: 'C1', a: [0, 0], b: [5, 0], value: 100e-9 }, { t: 'W', a: [5, 0], b: [8, 0] }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 6], value: 3900 }, { t: 'GND', at: [5, 6] },
      ],
    },
    {
      id: 'phase-sketch', kind: 'sketch',
      prompt: 'Now the other half of the Bode plot. A low-pass has its corner at 1 kHz. Draw the **phase** of its output against the input.',
      x: { label: 'Frequency', min: 10, max: 100e3, log: true, unit: 'Hz' }, y: { label: 'Phase', min: -110, max: 20, unit: '°' },
      handles: [10, 100, 400, 1000, 2500, 10e3, 100e3],
      target: (f) => -Math.atan(f / 1000) * 180 / Math.PI, tolerance: 7,
      hint: 'Which angle belongs to the corner? Which value can one RC stage never pass?',
      why: 'The phase is −45° exactly at the corner. It starts to turn one decade before (−6°) and is almost finished one decade after (−84°). It never passes −90°. So a filter already delays signals that it does not weaken yet, which matters in control loops.',
    },
    {
      id: 'two-stages', kind: 'choice',
      prompt: 'One RC low-pass (1 kΩ, 100 nF) has −3 dB at 1.59 kHz. You connect a second identical stage directly behind it to get a steeper slope. At 1.59 kHz you now measure −9.5 dB. Why not −3 dB?',
      hint: 'There are two separate effects. One of them would stay even with a perfect buffer between the stages.',
      options: [
        { text: 'Each stage gives −3 dB, and the second one also loads the first', correct: true, why: 'With a buffer you would get −6 dB. Without it the second stage draws current from the first, and the exact result is 1/3, or −9.5 dB. Use a second R ten times larger with a C ten times smaller, or a buffer.' },
        { text: 'The capacitor values add, so the corner falls to half', why: 'The capacitors are not in parallel, since 1 kΩ is between them. Half the corner would give about −7 dB with a slope of only 20 dB per decade.' },
        { text: 'The capacitors saturate when there is more than one', why: 'Saturation is a property of magnetic cores. These capacitors are linear.' },
        { text: 'The parts must be faulty, since filters in series keep their corner', why: 'Gains multiply, so dB values add. Any two filters in series give more loss at each frequency.' },
      ],
    },
    {
      id: 'bode-lab', kind: 'lab', lab: 'filter-bode',
      prompt: r`Move R and C and watch both plots. Discover what the gain and phase are exactly at the corner, how R and C move it, and that the slope of an RC filter never changes. The last two tasks look ahead to the next lesson. A series RLC circuit with the output across C has a resonance at $f_0 = 1/(2\pi\sqrt{LC})$, and $Q = \sqrt{L/C}/R$ tells how high the gain peaks there: less R, higher peak.`,
    },
    numeric({
      id: 'loaded-filter',
      vars: { x: [4700, 10e3], l: [10e3, 22e3, 47e3], c: [10e-9, 47e-9] },
      prompt: ({ x, l, c }) => `A low-pass has R = ${si(x, 'Ω')} and C = ${si(c, 'F')}. The next stage loads its output with ${si(l, 'Ω')}. Where is the corner frequency now?`,
      hint: 'What resistance does the capacitor see when the source is set to zero?',
      schematic: ({ x, l, c }) => [
        { t: 'AC', a: [0, 0], b: [0, 6], label: 'Vin' }, { t: 'R', a: [0, 0], b: [5, 0], label: `R ${si(x, 'Ω')}` }, { t: 'C', a: [5, 0], b: [5, 6], label: `C ${si(c, 'F')}` },
        { t: 'W', a: [5, 0], b: [10, 0] }, { t: 'R', a: [10, 0], b: [10, 6], label: `load ${si(l, 'Ω')}` }, { t: 'W', a: [10, 6], b: [0, 6] }, { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [5, 6] },
      ],
      answer: ({ x, l, c }) => fc(x * l / (x + l), c),
      unit: 'Hz',
      solution: ({ x, l, c }) => r`From the capacitor, R and the load are in parallel: ${si(x * l / (x + l), 'Ω')}. $f_c = 1/(2\pi (R \parallel R_L) C)$ = **${si(fc(x * l / (x + l), c), 'Hz')}**, not ${si(fc(x, c), 'Hz')}. The load also makes a divider: even at DC only ${(100 * l / (x + l)).toFixed(0)} % of the input arrives (${(20 * Math.log10(l / (x + l))).toFixed(1).replace('-', '−')} dB).`,
    }),
    {
      id: 'sensor-filter', kind: 'circuit',
      prompt: 'Design the input filter of a pressure sensor. RS is the source resistance of the sensor, RIN the input of the converter. Changes up to 10 Hz must pass, noise of a motor drive at 1 kHz must go.',
      hint: 'Each limit gives you one end of the range for the corner. RS is in series with R1, and RIN makes a divider with both.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 1, freq: 10 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'RS', a: [0, 0], b: [4, 0], value: 1000 }, { t: 'R', id: 'R1', a: [4, 0], b: [8, 0], value: 1000 },
        { t: 'C', id: 'C1', a: [8, 0], b: [8, 6], value: 100e-9 }, { t: 'W', a: [8, 0], b: [12, 0] }, { t: 'R', id: 'RIN', a: [12, 0], b: [12, 6], value: 1e6 }, { t: 'W', a: [0, 6], b: [12, 6] },
        { t: 'DOT', at: [8, 0] }, { t: 'DOT', at: [8, 6] },
      ],
      analysis: { type: 'ac', from: 1, to: 10e3 }, probes: [{ at: [12, 0], name: 'To converter' }],
      adjust: [{ id: 'R1', min: 100, max: 1e6, e12: true }, { id: 'C1', min: 1e-9, max: 10e-6, e12: true }],
      goals: [
        { text: 'Gain at 10 Hz, −0.5 dB or higher', measure: { v: [12, 0] }, stat: 'db', freq: 10, min: -0.5 },
        { text: 'Gain at 1 kHz, −28 dB or lower', measure: { v: [12, 0] }, stat: 'db', freq: 1000, max: -28 },
      ],
      solution: { R1: 3900, C1: 1e-6 } as Record<string, number>,
    },
    {
      id: 'sweep-sim', kind: 'build', sim: 'filt-lopass.txt',
      prompt: 'Measure a Bode plot point by point. The circuit is a low-pass with R = 187 Ω and C = 10 µF. It starts with a source that sweeps its frequency.',
      steps: [
        'Calculate the corner frequency.',
        'Watch the sweep once: when does the output become small?',
        'Delete the sweep source and draw an A/C Voltage Source (1-terminal) at the same point. Set its max voltage to 5 V (this is the peak) and its frequency to the corner.',
        'Read the output peak. Repeat at one tenth of the corner, at 2 times, and at 10 times the corner.',
        'Convert each reading to dB and draw the points on paper with a log frequency axis.',
        'Draw two straight lines through the ends. Where do they cross?',
      ],
      checks: [
        {
          ask: 'Calculated corner frequency?', unit: 'Hz', min: 84, max: 86.5,
          low: 'Check the prefix of 10 µF and the factor 2π.',
          high: 'About 535 is the angular frequency in rad/s. Divide by 2π.',
        },
        {
          ask: 'Output peak at the corner, with 5 V peak in?', unit: 'V', min: 3.4, max: 3.65,
          low: 'If it is 2.5 V you may have read an RMS value or set the source to 3.5 V.',
          high: 'Check that you measure across the capacitor and that the source has the corner frequency.',
        },
        {
          ask: 'Gain at 10 times the corner, in dB?', unit: 'dB', min: -21, max: -19,
          low: 'About −40 dB means that the frequency is 100 times the corner.',
          high: 'Did you use 10 log instead of 20 log? For voltages it is 20. Also wait until the start-up transient is over.',
        },
      ],
      expect: 'Corner: 85.1 Hz. Output peaks: 4.98 V at 8.5 Hz (0 dB), 3.54 V at 85 Hz (−3 dB), 2.24 V at 170 Hz (−7 dB), 0.50 V at 851 Hz (−20 dB). The lines cross at the corner. Wait about 10 ms after each change before you read. If the output is too large at 851 Hz, check that you measure across the capacitor.',
    },
    {
      id: 'too-much-treble', kind: 'tap',
      prompt: 'This circuit passes speech: it cuts below about 480 Hz and above about 1.9 kHz. The customer wants more high tones, so the **upper** corner must move up. Tap the two parts that set it.',
      hint: 'Imagine a very high frequency. Which capacitor then sends the signal to ground, and through which resistor does the signal reach it?',
      parts: [
        { t: 'AC', a: [0, 0], b: [0, 6], label: 'Vin' }, { t: 'GND', at: [0, 6] }, { t: 'C', id: 'C1', a: [0, 0], b: [5, 0], value: 330e-9 }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 6], value: 1000 },
        { t: 'R', id: 'R2', a: [5, 0], b: [10, 0], value: 10e3 }, { t: 'C', id: 'C2', a: [10, 0], b: [10, 6], value: 8.2e-9 }, { t: 'W', a: [0, 6], b: [10, 6] },
        { t: 'W', a: [10, 0], b: [13, 0] }, { t: 'TERM', at: [13, 0], label: 'Vout' }, { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [10, 0] }, { t: 'DOT', at: [5, 6] },
      ],
      answer: ['R2', 'C2'],
      why: 'R2 and C2 are the low-pass: 1 / (2π × 10 kΩ × 8.2 nF) = 1.94 kHz. Make C2 smaller to move this corner up. C1 and R1 are the high-pass at 482 Hz.',
      wrong: {
        C1: 'C1 is in series with the signal, so it blocks low frequencies. At high frequencies it is almost a wire.',
        R1: 'R1 belongs to C1: together they set the lower corner.',
      },
    },
    {
      id: 'speech-band', kind: 'circuit',
      prompt: 'Design the band-pass of an intercom from E12 values. Speech around 1 kHz must pass. Mains hum at 60 Hz and the noise of a power supply at 20 kHz must be at least 17.5 dB down.',
      hint: 'Place one corner below 1 kHz and one above. Let the second stage have about ten times the resistance of the first, so that it hardly loads it.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 1, freq: 1000 }, { t: 'GND', at: [0, 6] }, { t: 'C', id: 'C1', a: [0, 0], b: [5, 0], value: 1e-6 }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 6], value: 1000 },
        { t: 'R', id: 'R2', a: [5, 0], b: [10, 0], value: 1000 }, { t: 'C', id: 'C2', a: [10, 0], b: [10, 6], value: 1e-9 }, { t: 'W', a: [0, 6], b: [10, 6] },
        { t: 'W', a: [10, 0], b: [13, 0] }, { t: 'TERM', at: [13, 0], label: 'Vout' }, { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [10, 0] }, { t: 'DOT', at: [5, 6] },
      ],
      analysis: { type: 'ac', from: 10, to: 100e3 }, probes: [{ at: [13, 0], name: 'Vout' }],
      adjust: [
        { id: 'C1', min: 1e-9, max: 10e-6, e12: true }, { id: 'R1', min: 100, max: 100e3, e12: true },
        { id: 'R2', min: 100, max: 1e6, e12: true }, { id: 'C2', min: 100e-12, max: 1e-6, e12: true },
      ],
      goals: [
        { text: 'Gain at 1 kHz, −3 dB or higher', measure: { v: [13, 0] }, stat: 'db', freq: 1000, min: -3 },
        { text: 'Gain at 60 Hz, −17.5 dB or lower', measure: { v: [13, 0] }, stat: 'db', freq: 60, max: -17.5 },
        { text: 'Gain at 20 kHz, −17.5 dB or lower', measure: { v: [13, 0] }, stat: 'db', freq: 20e3, max: -17.5 },
      ],
      solution: { C1: 330e-9, R1: 1000, R2: 10e3, C2: 8.2e-9 } as Record<string, number>,
    },
    numeric({
      id: 'how-many-stages',
      vars: { k: [5, 10, 20], db: [35, 50, 70] },
      prompt: ({ k, db }) => `Noise lies at ${k} times the corner frequency of your low-pass and must be at least ${db} dB down. You connect equal RC stages one after another, with a buffer between them so that they do not load each other. How many **stages** do you need?`,
      hint: 'Find the loss of one stage at this frequency. In a chain, dB values add.',
      answer: ({ k, db }) => Math.ceil(db / (10 * Math.log10(1 + k * k))),
      unit: '',
      tolerance: 0,
      solution: ({ k, db }) => {
        const one = 10 * Math.log10(1 + k * k)
        const n = Math.ceil(db / one)
        return r`One stage loses $10\log_{10}(1 + ${k}^2)$ = ${one.toFixed(1)} dB. ${db} / ${one.toFixed(1)} = ${(db / one).toFixed(2)}, so you need **${n}** stages, which give ${(n * one).toFixed(0)} dB. The price: at the corner itself you now lose ${(3.01 * n).toFixed(0)} dB instead of 3 dB. Active filters, in a later course, avoid this.`
      },
    }),
    numeric({
      id: 'pwm-filter',
      vars: { f: [10e3, 25e3], x: [4700, 10e3], db: [40, 46] },
      prompt: ({ f, x, db }) => `Design decision: a ${si(f, 'Hz')} PWM signal (pulses of variable width) must become a smooth DC voltage. You use one RC low-pass with R = ${si(x, 'Ω')}. The gain at ${si(f, 'Hz')} must be −${db} dB or lower. What is the minimum capacitance?`,
      hint: 'How far below the PWM frequency must the corner be? Use the straight line of the Bode plot.',
      answer: ({ f, x, db }) => 10 ** (db / 20) / (2 * Math.PI * f * x),
      unit: 'F',
      solution: ({ f, x, db }) => {
        const k = 10 ** (db / 20)
        const c = k / (2 * Math.PI * f * x)
        return r`−${db} dB is a factor of ${k.toFixed(0)}, so $f_c$ = ${si(f, 'Hz')} / ${k.toFixed(0)} = ${si(f / k, 'Hz')}. $C = 1/(2\pi R f_c)$ = **${si(c, 'F')}**. Take the next larger standard value. The price: the output needs about five time constants, ${si(5 * x * c, 's')}, to settle after a change. Less ripple always means a slower answer.`
      },
    }),
  ],
} satisfies Lesson

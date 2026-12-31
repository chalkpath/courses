import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const n = (x: number, digits = 3) => Number(x.toPrecision(digits))

/** A round dB value as steps of 20 and 6: 26 is one 20 and one 6. */
const split = (d: number) => {
  const all = [-2, -1, 0, 1, 2].flatMap((a) => [-2, -1, 0, 1, 2].map((b) => [a, b])).filter(([a, b]) => 20 * a + 6 * b === d)
  const [a, b] = all.reduce((x, y) => (Math.abs(y[1]) < Math.abs(x[1]) ? y : x))
  const term = (k: number, size: number, up: string, down: string) => Array.from({ length: Math.abs(k) }, () => [`${k < 0 ? '−' : '+'} ${size}`, k < 0 ? down : up])
  const terms = [...term(a, 20, '× 10', '÷ 10'), ...term(b, 6, '× 2', '÷ 2')]
  return { sum: terms.map((t) => t[0]).join(' ').replace(/^\+ /, ''), ratio: terms.map((t) => t[1]).join(' ') }
}

export default {
  id: 'logs-db',
  title: 'Logarithms and decibels',
  goal: 'After this you can change ratios to decibels and back, and add up the gains and losses of a signal chain.',
  videos: [
    { id: 'ntBWrcbAhaY', focus: 'A logarithm asks: which power of this base gives this number?' },
    { id: 'aiEI8KiuVT8', focus: 'Decibels are not only for sound. They describe how much larger or smaller one value is than another.' },
    { id: 'ta1sUTiJNkY', focus: 'Why power uses 10 log and voltage uses 20 log, and what dBm and dBV add.' },
    { id: 'VSi0Z04fWj0', focus: 'A second clear explanation of logs, with the reason why log scales suit ratios.', optional: true },
    { id: 'mLMfUi2yVu8', focus: 'An engineer explains how decibels are used in daily work.', optional: true },
  ],
  notes: r`
**A logarithm counts powers of ten.** $\log_{10}(1000) = 3$ because $10^3 = 1000$.

Logs turn multiplying into adding: $\log(ab) = \log a + \log b$. They turn dividing into subtracting: $\log(a/b) = \log a - \log b$.

**Gain** is output divided by input. The **decibel** (dB) writes this ratio on a log scale:

$$G_{dB} = 10 \log_{10}\frac{P_{out}}{P_{in}} \qquad G_{dB} = 20 \log_{10}\frac{V_{out}}{V_{in}}$$

$P$ is power in watts (W), energy per second. $V$ is voltage in volts. Voltage uses 20 because, in the same resistance, power grows with voltage *squared*, and $\log(x^2) = 2 \log x$.

**Going back:** voltage ratio = $10^{\,dB/20}$, power ratio = $10^{\,dB/10}$.

| dB | Voltage ratio | Power ratio |
|---|---|---|
| 0 | 1 | 1 |
| 3 | 1.41 | 2 |
| 6 | 2 | 4 |
| 20 | 10 | 100 |
| −20 | 0.1 | 0.01 |

**Chains:** ratios multiply, decibels add. Negative dB means a loss.

**Example.** An amplifier with gain × 50 has $20 \log 50$ = 34 dB.

**dBm** is not a ratio of two signals. It is power compared with 1 mW: 0 dBm = 1 mW, 20 dBm = 100 mW.

**Common mistakes:** using 10 for voltages, and reading 0 dB as "no signal". 0 dB means output = input.
`,
  exercises: [
    {
      id: 'logs-by-head', kind: 'match',
      prompt: 'Match each logarithm (base 10) with its value. Do not use a calculator.',
      pairs: [
        [r`$\log_{10}(10\,000)$`, '4'],
        [r`$\log_{10}(1)$`, '0'],
        [r`$\log_{10}(0.01)$`, '−2'],
        [r`$\log_{10}(2)$`, 'about 0.3'],
        [r`$\log_{10}(50)$`, 'about 1.7'],
      ],
      why: r`Count the powers of ten. 50 is between 10 (its log is 1) and 100 (its log is 2). Also 50 = 100 ÷ 2, so its log is 2 − 0.3 = 1.7.`,
    },
    {
      id: 'log-curve', kind: 'sketch',
      prompt: r`Draw $\log_{10}(x)$ from 1 to 10. You know both ends. For the middle use $\log 2 \approx 0.3$ and the rule $\log(ab) = \log a + \log b$. No calculator.`,
      x: { label: 'x', min: 1, max: 10 }, y: { label: 'log x', min: 0, max: 1.2 },
      handles: [1, 2, 4, 5, 8, 10], target: (x) => Math.log10(x), tolerance: 0.05,
      hint: '4 is 2 × 2, and 8 is 2 × 2 × 2. And 5 is 10 ÷ 2.',
      why: '0, 0.3, 0.6, 0.7, 0.9 and 1. If you know log 2, you know half of the table. The curve rises fast and then slowly: a log makes large numbers small and keeps small ones visible.',
    },
    numeric({
      id: 'power-gain', reps: 3,
      vars: { pi: [0.01, 0.02, 0.05], po: [1, 2, 5, 8] },
      prompt: (v) => r`A radio amplifier takes ${si(v.pi, 'W')} at its input and delivers ${si(v.po, 'W')}. What is its **gain in dB**?`,
      answer: (v) => 10 * Math.log10(v.po / v.pi), unit: 'dB',
      hint: 'These are powers. Find the ratio first, with both in watts.',
      solution: (v) => r`Ratio: ${v.po} ÷ ${v.pi} = ${n(v.po / v.pi, 4)}.

$10 \log_{10}$(${n(v.po / v.pi, 4)}) = **${n(10 * Math.log10(v.po / v.pi))} dB**.`,
    }),
    numeric({
      id: 'voltage-gain', reps: 3,
      vars: { a: [0.01, 0.025, 0.04], b: [0.8, 1.5, 2.2, 3] },
      prompt: (v) => r`A microphone amplifier turns ${si(v.a, 'V')} into ${v.b} V. What is its **voltage gain in dB**?`,
      answer: (v) => 20 * Math.log10(v.b / v.a), unit: 'dB',
      hint: 'These are voltages, so take the other factor.',
      solution: (v) => r`Ratio: ${v.b} ÷ ${v.a} = ${n(v.b / v.a, 4)}.

$20 \log_{10}$(${n(v.b / v.a, 4)}) = **${n(20 * Math.log10(v.b / v.a))} dB**.`,
    }),
    {
      id: 'ten-or-twenty', kind: 'choice',
      prompt: 'An amplifier makes a voltage 10 times larger, across the same resistor. One engineer calculates from the voltage and another from the power. What do they find?',
      hint: 'If the voltage is 10 times larger, how much larger is V²/R?',
      options: [
        { text: 'Both find 20 dB, because the power is 100 times larger', correct: true, why: r`$20 \log 10 = 20$ and $10 \log 100 = 20$. The factor 20 exists so that both ways give the same number.` },
        { text: '20 dB from the voltage and 10 dB from the power', why: 'This forgets that power grows with the square of the voltage. The power ratio is 100, not 10.' },
        { text: '10 dB from the voltage and 20 dB from the power', why: 'The factors are swapped: voltage ratios use 20 log, and power ratios use 10 log.' },
        { text: 'Both find 10 dB, because the voltage is 10 times larger', why: 'A ratio of 10 is 10 dB only when it is a ratio of powers.' },
      ],
    },
    numeric({
      id: 'ratio-by-head', reps: 3, tolerance: 0.03,
      vars: { d: [6, 12, 14, 20, 26, 32, 34, 40, 46, -6, -14, -20, -26, -40] },
      prompt: (v) => `A **voltage** changes by **${v.d < 0 ? `−${-v.d}` : v.d} dB**. By which factor is it multiplied? Do it without a calculator: 20 dB is × 10 and 6 dB is × 2.`,
      answer: (v) => 10 ** (v.d / 20), unit: '',
      hint: 'Build the number from steps of 20 and 6. Adding dB multiplies the ratio, subtracting dB divides it.',
      solution: (v) => `${v.d < 0 ? `−${-v.d}` : v.d} = ${split(v.d).sum}, so the factor is 1 ${split(v.d).ratio} = **${n(10 ** (v.d / 20), 2)}**.`,
    }),
    {
      id: 'db-line', kind: 'sketch',
      prompt: 'Draw the gain in dB for **voltage** ratios from 0.01 to 100. The horizontal axis is logarithmic: every step to the next gridline group multiplies by 10.',
      x: { label: 'Output voltage ÷ input voltage', min: 0.01, max: 100, log: true }, y: { label: 'Gain', min: -50, max: 50, unit: 'dB' },
      handles: [0.01, 0.1, 0.5, 1, 2, 10, 100], target: (x) => 20 * Math.log10(x), tolerance: 2.5,
      hint: 'Where is 0 dB? What does one factor of 10 add?',
      why: '−40, −20, −6, 0, 6, 20 and 40 dB: a straight line on this axis. Ratios below 1 get a negative sign, and a ratio and its inverse have the same number of dB.',
    },
    {
      id: 'make-minus-twenty', kind: 'circuit',
      prompt: r`Your signal is too large for the next stage. Two resistors make it smaller: $\dfrac{V_{out}}{V_{in}} = \dfrac{R_2}{R_1 + R_2}$. Set the gain to **−20 dB**. The source is weak: with its 1 V peak it may give at most 100 µA, so R1 and R2 together must be 10 kΩ or more.`,
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 1, freq: 1000 }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 5000 }, { t: 'R', id: 'R2', a: [5, 3], b: [5, 6], value: 5000 },
        { t: 'W', a: [5, 3], b: [8, 3] }, { t: 'TERM', at: [8, 3], label: 'Vout' }, { t: 'W', a: [0, 6], b: [5, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'ac', from: 10, to: 100e3 }, probes: [{ at: [8, 3], name: 'Vout' }],
      adjust: [{ id: 'R1', min: 1000, max: 47e3, step: 100 }, { id: 'R2', min: 100, max: 10e3, step: 100 }],
      goals: [
        { text: 'Gain, −20.2 to −19.8 dB', measure: { v: [8, 3] }, stat: 'db', min: -20.2, max: -19.8 },
        { text: 'Peak current from the source, at most 100 µA', measure: { i: 'R1' }, stat: 'mag', max: 100e-6 },
      ],
      solution: { R1: 18e3, R2: 2000 },
      hint: 'Which voltage ratio is −20 dB? Then R2 is this part of R1 + R2, and R1 is the rest.',
    },
    numeric({
      id: 'signal-chain',
      vars: { vin: [0.002, 0.005], g1: [20, 26], loss: [3, 6], g2: [14, 20] },
      prompt: (v) => r`A signal of ${si(v.vin, 'V')} goes through an amplifier of +${v.g1} dB, a filter that loses ${v.loss} dB, and a second amplifier of +${v.g2} dB. What is the **output voltage**?`,
      answer: (v) => v.vin * 10 ** ((v.g1 - v.loss + v.g2) / 20), unit: 'V',
      hint: 'Add the decibels first, with a minus for the loss. Change to a ratio only once, at the end.',
      solution: (v) => {
        const g = v.g1 - v.loss + v.g2
        return r`Total: ${v.g1} − ${v.loss} + ${v.g2} = ${g} dB.

Voltage ratio: $10^{${g}/20}$ = ${n(10 ** (g / 20), 4)}.

Output: ${si(v.vin, 'V')} × ${n(10 ** (g / 20), 4)} = **${si(v.vin * 10 ** (g / 20), 'V')}**.`
      },
    }),
    {
      id: 'falling-gain', kind: 'sketch',
      prompt: 'A datasheet says: "Voltage gain × 10 up to 1 kHz. Above that, the gain falls by 20 dB per decade." A decade is a factor of 10 in frequency. Draw the gain with straight lines.',
      x: { label: 'Frequency', min: 10, max: 1e5, log: true, unit: 'Hz' }, y: { label: 'Gain', min: -30, max: 30, unit: 'dB' },
      handles: [10, 100, 1000, 1e4, 1e5], target: (f) => (f < 1000 ? 20 : 20 - 20 * Math.log10(f / 1000)), tolerance: 2,
      hint: 'Change × 10 to dB. Then count the decades from 1 kHz.',
      why: '× 10 is 20 dB. At 10 kHz it is 0 dB (output = input), at 100 kHz −20 dB (one tenth). You will draw many graphs like this one: they are called Bode plots.',
    },
    numeric({
      id: 'dbm-to-power', reps: 3, tolerance: 0.03,
      vars: { d: [-30, -20, -13, -10, -3, 3, 7, 10, 13, 17, 20, 23, 27, 30] },
      prompt: (v) => `A radio datasheet gives **${v.d < 0 ? `−${-v.d}` : v.d} dBm**. 0 dBm is 1 mW. How much **power** is that?`,
      answer: (v) => 1e-3 * 10 ** (v.d / 10), unit: 'W',
      hint: 'For power, 10 dB is × 10 and 3 dB is × 2. Start from 1 mW.',
      solution: (v) => r`Power ratio: $10^{${v.d}/10}$ = ${n(10 ** (v.d / 10))}. Multiplied by 1 mW: **${si(1e-3 * 10 ** (v.d / 10), 'W')}**.

In your head: 13 = 10 + 3 is × 10 × 2, and 7 = 10 − 3 is × 10 ÷ 2.`,
    }),
    {
      id: 'db-table', kind: 'build',
      prompt: 'Make your own decibel table in a spreadsheet and see why engineers like log scales.',
      steps: [
        'In A1 to A9 type −40, −20, −6, −3, 0, 3, 6, 20, 40 (these are dB).',
        'In B1 write the voltage ratio `=10^(A1/20)` and in C1 the power ratio `=10^(A1/10)`. Copy both down.',
        'In D1 go back from the ratio: `=20*LOG10(B1)`. It must equal column A.',
        'Draw a scatter chart of B against A. Then set its vertical axis to a logarithmic scale.',
      ],
      checks: [
        { ask: 'Voltage ratio at −3 dB (column B)', unit: '', min: 0.7, max: 0.715, low: 'About 0.501 is the power ratio. For voltage you divide by 20.', high: '1.41 is +3 dB. Is the minus sign in A4?' },
        { ask: 'Power ratio at 40 dB (column C)', unit: '', min: 9990, max: 10010, low: '100 is the voltage ratio. For power you divide by 10.', high: 'Check that A9 is 40.' },
        {
          ask: 'What do the points look like when the vertical axis is logarithmic?',
          options: [
            { text: 'A straight line', correct: true, why: 'Equal steps in dB are equal factors, and a log axis draws equal factors as equal steps.' },
            { text: 'A curve that rises more and more', why: 'That is the normal axis. Change the scale of the vertical axis, not the horizontal one.' },
            { text: 'A flat line near zero', why: 'On a normal axis the small ratios look like this. On the log axis each of them has its own height.' },
          ],
        },
      ],
      expect: 'At 6 dB: voltage ratio 1.995 and power ratio 3.98. At −3 dB: 0.708 and 0.501. At 40 dB: 100 and 10 000. With a normal axis the small ratios all look like zero. With the log axis the points form a straight line and every ratio is readable. If D does not equal A, you used 10 in one place and 20 in the other.',
    },
    numeric({
      id: 'radio-margin',
      vars: { tx: [0, 4, 10], cable: [2, 3], path: [70, 80, 88], sens: [-105, -97] },
      prompt: (v) => `A radio sensor sends with ${v.tx} dBm. Its cable loses ${v.cable} dB and the air between the houses loses ${v.path} dB. The receiver needs at least −${-v.sens} dBm. How many **dB of margin** are left?`,
      answer: (v) => v.tx - v.cable - v.path - v.sens, unit: 'dB',
      hint: 'First find the power that arrives, in dBm. Then compare it with what the receiver needs.',
      solution: (v) => `Arriving: ${v.tx} − ${v.cable} − ${v.path} = −${-(v.tx - v.cable - v.path)} dBm.

Margin: −${-(v.tx - v.cable - v.path)} − (−${-v.sens}) = **${v.tx - v.cable - v.path - v.sens} dB**. Designers like 10 to 20 dB, because rain, people and bad antenna positions take some of it. ${v.tx - v.cable - v.path - v.sens > 20 ? 'This is comfortable.' : v.tx - v.cable - v.path - v.sens >= 10 ? 'This is enough.' : 'This is thin.'}`,
    }),
    {
      id: 'choose-the-gain', kind: 'choice',
      prompt: 'A vibration sensor gives 2 mV. The next circuit needs about 1 V, and it is damaged above 3 V. Which amplifier do you order?',
      options: [
        { text: 'Voltage gain of 54 dB', correct: true, why: r`The ratio is 1 V ÷ 2 mV = 500, and $20 \log 500$ = 54 dB. The output is 1.0 V.` },
        { text: 'Voltage gain of 27 dB', why: r`27 is $10 \log 500$, the formula for power. As a voltage gain, 27 dB is only × 22, and the output is 45 mV.` },
        { text: 'Voltage gain of 40 dB', why: '40 dB is × 100. The output is 0.2 V, five times too low.' },
        { text: 'Voltage gain of 74 dB', why: '74 dB is 20 dB more than you need, so ten times more voltage. It would push the output towards 10 V, far above the 3 V limit.' },
      ],
    },
  ],
} satisfies Lesson as Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2]
/** Largest E12 value not above x. */
const e12Down = (x: number) => {
  const d = 10 ** Math.floor(Math.log10(x))
  return E12.filter((k) => k * d <= x).at(-1)! * d
}

export default {
  id: 'transients',
  title: 'RC and RL transients',
  goal: 'After this you can predict any voltage or current in an RC or RL circuit after a switch changes, and choose R and C for a wanted delay.',
  videos: [
    { id: 'NKDF110GEwU', focus: 'Where the exponential curve comes from: the differential equation of the RC circuit and its solution.' },
    { id: 'PLQrPqYlPmI', focus: 'Charging and discharging with numbers, and what one, two and five time constants mean.' },
    { id: 'VTRKByvwVWw', focus: 'One worked example of the RL circuit and one of the RC circuit, side by side.' },
    { id: 'COdQmA9g9S8', optional: true, focus: 'MIT lecture on capacitors and first-order systems: why digital circuits have delays.' },
  ],
  notes: r`After a switch changes, every voltage and current in a circuit with one capacitor or one inductor follows the same curve:

$$x(t) = x_\infty + (x_0 - x_\infty)\,e^{-t/\tau}$$

$x_0$ is the value just after the switch, $x_\infty$ the value after a long time, $t$ time in seconds, and $\tau$ (tau) the time constant in seconds:

$$\tau = RC \qquad\text{or}\qquad \tau = L/R$$

$R$ is the Thévenin resistance that the capacitor or inductor sees.

**Recipe**
1. Before the switch: find capacitor voltage or inductor current. It cannot jump.
2. After a long time: capacitor = open, inductor = wire. Find $x_\infty$.
3. Turn sources to zero, find $R$, then $\tau$.

| Time | Part of the change that is done |
|---|---|
| $1\tau$ | 63 % |
| $2.2\tau$ | 89 % |
| $3\tau$ | 95 % |
| $5\tau$ | 99 % |

Time to reach a value $x$: $t = \tau \ln\dfrac{x_\infty - x_0}{x_\infty - x}$.

**Example.** 10 kΩ and 100 nF: $\tau$ = 1 ms. From 0 V towards 5 V, it reaches 3.16 V after 1 ms.

Common mistakes: using only the resistor that is drawn next to the capacitor, when others count too; expecting the capacitor *current* to be continuous (only its voltage is).`,
  schematic: [
    { t: 'V', a: [0, 0], b: [0, 5], label: 'Vs' }, { t: 'SW', a: [0, 0], b: [3, 0], label: 'S1' },
    { t: 'R', a: [3, 0], b: [7, 0], label: 'R' }, { t: 'C', a: [7, 0], b: [7, 5], label: 'C' },
    { t: 'W', a: [7, 5], b: [0, 5] }, { t: 'GND', at: [0, 5] },
    { t: 'DOT', at: [7, 0] }, { t: 'W', a: [7, 0], b: [10, 0] }, { t: 'TERM', at: [10, 0], label: 'v(t)' },
  ],
  exercises: [
    numeric({
      id: 'time-constant',
      reps: 3,
      vars: { x: [1000, 4700, 22e3, 100e3, 1e6], c: [220e-12, 10e-9, 100e-9, 4.7e-6] },
      prompt: ({ x, c }) => `A ${si(c, 'F')} capacitor charges through ${si(x, 'Ω')}. What is the time constant?`,
      hint: 'Multiply, and add the powers of ten: kilo times nano is micro.',
      answer: ({ x, c }) => x * c,
      unit: 's',
      solution: ({ x, c }) => r`$\tau = RC$ = ${si(x, 'Ω')} × ${si(c, 'F')} = **${si(x * c, 's')}**. After five of these, ${si(5 * x * c, 's')}, the change is practically finished.`,
    }),
    {
      id: 'charge-discharge-sketch', kind: 'sketch',
      prompt: 'A 100 nF capacitor starts at 0 V. At $t$ = 0 its 10 kΩ resistor is connected to 5 V. At $t$ = 5 ms the same resistor is switched to 0 V. Draw the capacitor voltage.',
      x: { label: 'Time', min: 0, max: 10e-3, unit: 's' }, y: { label: 'Voltage', min: -0.5, max: 6, unit: 'V' },
      handles: [0, 1e-3, 2e-3, 3.5e-3, 5e-3, 6e-3, 7e-3, 8.5e-3, 10e-3],
      target: (t) => (t <= 5e-3 ? 5 * (1 - Math.exp(-t / 1e-3)) : 5 * (1 - Math.exp(-5)) * Math.exp(-(t - 5e-3) / 1e-3)), tolerance: 0.35,
      hint: 'How long is one time constant? Mark the 63 % point of the way up and of the way down.',
      why: r`$\tau$ = 10 kΩ × 100 nF = 1 ms. On the way up it reaches 3.16 V after 1 ms and 4.3 V after 2 ms. On the way down 63 % of the change is done after 1 ms, so 1.8 V is left. Both curves are steep first and flat at the end.`,
    },
    numeric({
      id: 'charge-voltage',
      vars: { v: [5, 12], x: [10e3, 22e3], t: [10e-3, 30e-3] },
      prompt: ({ v, x, t }) => `A 1 µF capacitor at 0 V is connected to ${v} V through ${si(x, 'Ω')}. What is its voltage after ${si(t, 's')}?`,
      hint: 'Calculate the time constant, then see how many of them have passed.',
      answer: ({ v, x, t }) => v * (1 - Math.exp(-t / (x * 1e-6))),
      unit: 'V',
      solution: ({ v, x, t }) => r`$\tau = RC$ = ${si(x, 'Ω')} × 1 µF = ${si(x * 1e-6, 's')}, so $t/\tau$ = ${(t / (x * 1e-6)).toFixed(3)}. $v = V(1 - e^{-t/\tau})$ = ${v} V × (1 − ${Math.exp(-t / (x * 1e-6)).toFixed(4)}) = **${si(v * (1 - Math.exp(-t / (x * 1e-6))), 'V')}**.`,
    }),
    numeric({
      id: 'reset-delay',
      vars: { x: [10e3, 47e3], c: [100e-9, 1e-6], th: [1.65, 2.3] },
      prompt: ({ x, c, th }) => `A reset pin is held low by a capacitor of ${si(c, 'F')} that charges from 3.3 V through ${si(x, 'Ω')}. The chip starts when the pin passes ${th} V. How long after power-on does it start?`,
      hint: 'You know the final value, the start value and the value to reach. Solve for time with a logarithm.',
      answer: ({ x, c, th }) => x * c * Math.log(3.3 / (3.3 - th)),
      unit: 's',
      solution: ({ x, c, th }) => r`$\tau$ = ${si(x * c, 's')}. $t = \tau\ln\frac{3.3}{3.3-V_{th}}$ = ${si(x * c, 's')} × ln(3.3 / ${(3.3 - th).toFixed(2)}) = ${si(x * c, 's')} × ${Math.log(3.3 / (3.3 - th)).toFixed(3)} = **${si(x * c * Math.log(3.3 / (3.3 - th)), 's')}**. This assumes that the supply rises much faster than ${si(x * c, 's')}.`,
    }),
    {
      id: 'design-the-delay', kind: 'circuit',
      prompt: 'Design the power-on delay of a chip. RIN is its reset input (1 MΩ). The chip starts at 2.0 V, and this may not happen in the first 20 ms, while the supply settles. But do not make the delay much longer than needed. The plot ends at 20 ms.',
      hint: 'The current is largest at the first moment. That limit decides R1. Then find C1 from the time.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 3.3 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'R1', a: [0, 0], b: [5, 0], value: 1000 },
        { t: 'C', id: 'C1', a: [5, 0], b: [5, 6], value: 1e-6 }, { t: 'W', a: [5, 0], b: [10, 0] }, { t: 'R', id: 'RIN', a: [10, 0], b: [10, 6], value: 1e6 }, { t: 'W', a: [0, 6], b: [10, 6] },
        { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [5, 6] },
      ],
      analysis: { type: 'transient', stop: 20e-3 }, probes: [{ at: [10, 0], name: 'Reset pin' }],
      adjust: [{ id: 'R1', min: 100, max: 1e6, e12: true }, { id: 'C1', min: 1e-9, max: 10e-6, e12: true }],
      goals: [
        { text: 'Pin after 20 ms, 1.6 to 2.0 V', measure: { v: [10, 0] }, stat: 'last', min: 1.6, max: 2 },
        { text: 'Largest current through R1, at most 0.2 mA', measure: { i: 'R1' }, stat: 'max', max: 0.2e-3 },
      ],
      solution: { R1: 27e3, C1: 1e-6 } as Record<string, number>,
    },
    numeric({
      id: 'first-instant',
      vars: { v: [5, 12], a: [1000, 2200], b: [1000, 3300], c: [2200, 4700] },
      prompt: ({ v, a, b, c }) => `The capacitor is empty when S1 closes. R1 = ${si(a, 'Ω')}, R2 = ${si(b, 'Ω')}, R3 = ${si(c, 'Ω')}. What current flows through R1 in the **first instant**?`,
      hint: 'An empty capacitor has 0 V across it. What else has 0 V across it?',
      schematic: ({ v, a, b, c }) => [
        { t: 'V', a: [0, 0], b: [0, 6], label: `${v} V` }, { t: 'SW', a: [0, 0], b: [3, 0], label: 'S1' }, { t: 'R', a: [3, 0], b: [7, 0], label: `R1 ${si(a, 'Ω')}` },
        { t: 'R', a: [7, 0], b: [7, 6], label: `R3 ${si(c, 'Ω')}` }, { t: 'R', a: [7, 0], b: [12, 0], label: `R2 ${si(b, 'Ω')}` }, { t: 'C', a: [12, 0], b: [12, 6], label: 'C1 1 µF' },
        { t: 'W', a: [12, 6], b: [0, 6] }, { t: 'DOT', at: [7, 0] }, { t: 'DOT', at: [7, 6] },
      ],
      answer: ({ v, a, b, c }) => v / (a + b * c / (b + c)),
      unit: 'A',
      solution: ({ v, a, b, c }) => r`At $t$ = 0 the empty capacitor acts like a wire, so R2 and R3 are in parallel: ${si(b * c / (b + c), 'Ω')}. $I$ = ${v} V / (${si(a, 'Ω')} + ${si(b * c / (b + c), 'Ω')}) = **${si(v / (a + b * c / (b + c)), 'A')}**. After a long time the capacitor is open and only R1 and R3 count: ${si(v / (a + c), 'A')}. With these two values and $\tau$ you know the whole curve.`,
    }),
    numeric({
      id: 'hidden-resistor',
      vars: { a: [10e3, 22e3], b: [10e3, 47e3], c: [100e-9, 1e-6] },
      prompt: ({ a, b, c }) => `R1 = ${si(a, 'Ω')}, R2 = ${si(b, 'Ω')}, C = ${si(c, 'F')}. The switch closes. What is the time constant of the voltage on C?`,
      hint: 'Replace everything except C by its Thévenin equivalent.',
      schematic: ({ a, b, c }) => [
        { t: 'V', a: [0, 0], b: [0, 5], label: '12 V' }, { t: 'SW', a: [0, 0], b: [3, 0], label: 'S1' },
        { t: 'R', a: [3, 0], b: [7, 0], label: `R1 ${si(a, 'Ω')}` },
        { t: 'R', a: [7, 0], b: [7, 5], label: `R2 ${si(b, 'Ω')}` }, { t: 'W', a: [7, 0], b: [12, 0] },
        { t: 'C', a: [12, 0], b: [12, 5], label: `C ${si(c, 'F')}` }, { t: 'W', a: [12, 5], b: [0, 5] },
        { t: 'DOT', at: [7, 0] }, { t: 'DOT', at: [7, 5] },
      ],
      answer: ({ a, b, c }) => a * b / (a + b) * c,
      unit: 's',
      solution: ({ a, b, c }) => r`Set the source to 0 V (a wire). From the capacitor, R1 and R2 are then in parallel: ${si(a * b / (a + b), 'Ω')}. $\tau$ = ${si(a * b / (a + b), 'Ω')} × ${si(c, 'F')} = **${si(a * b / (a + b) * c, 's')}**. The final voltage is the divider value ${si(12 * b / (a + b), 'V')}, not 12 V. When the switch opens again, only R2 is left, and $\tau$ becomes ${si(b * c, 's')}.`,
    }),
    {
      id: 'steady-state-fault', kind: 'fault',
      prompt: 'The supply was switched on long ago, so the capacitor should have finished charging. But the voltages do not fit. Predict the healthy final values first, then find the broken part.',
      hint: 'After a long time no current flows into a good capacitor. What is then the voltage across R3?',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], label: '12 V', value: 12 }, { t: 'GND', at: [0, 6] }, { t: 'R', a: [0, 0], b: [5, 0], label: 'R1 10 kΩ', value: 10e3 },
        { t: 'R', id: 'R2', a: [5, 0], b: [5, 6], value: 10e3 }, { t: 'R', id: 'R3', a: [5, 0], b: [10, 0], value: 10e3 }, { t: 'C', id: 'C1', a: [10, 0], b: [10, 6], value: 1e-6 },
        { t: 'W', a: [0, 6], b: [10, 6] }, { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [5, 6] },
      ],
      faults: [
        { id: 'C1', how: 'short', why: 'R3 has 4 V across it, so a steady current flows into C1. A good capacitor takes none in the steady state: C1 is a short.' },
        { id: 'R3', how: 'open', why: 'The divider gives its healthy 6 V, but the capacitor stays at 0 V. It never got any charge, because R3 is open.' },
        { id: 'R2', how: 'open', why: 'Both points are at 12 V. Without R2 there is no divider, and C1 charges to the full supply voltage.' },
      ],
    },
    {
      id: 'coil-current-sketch', kind: 'sketch',
      prompt: 'A solenoid valve has 0.24 H and 24 Ω. At $t$ = 0 it is connected to 12 V. Draw its current.',
      x: { label: 'Time', min: 0, max: 50e-3, unit: 's' }, y: { label: 'Current', min: -0.05, max: 0.7, unit: 'A' },
      handles: [0, 5e-3, 10e-3, 20e-3, 30e-3, 50e-3],
      target: (t) => 0.5 * (1 - Math.exp(-t / 0.01)), tolerance: 0.035,
      hint: 'Find the final current with the coil as a wire, then the time constant.',
      why: r`The final current is 12 V / 24 Ω = 0.5 A, and $\tau = L/R$ = 10 ms. So 0.32 A after 10 ms, 0.43 A after 20 ms, 0.48 A after 30 ms. The start slope is $V/L$ = 50 A/s: an ideal coil would go on like this for ever, the resistance bends the curve.`,
    },
    numeric({
      id: 'relay-pull-in',
      vars: { l: [0.2, 0.5], x: [240, 400] },
      prompt: ({ l, x }) => `A 12 V relay coil has ${x} Ω and ${si(l, 'H')}. The contact moves when the current reaches 70 % of its final value. How long does this take after switch-on? Ignore the movement itself.`,
      hint: '70 % is a little more than one time constant.',
      answer: ({ l, x }) => -Math.log(0.3) * l / x,
      unit: 's',
      solution: ({ l, x }) => r`Final current: 12 V / ${x} Ω = ${si(12 / x, 'A')}. $\tau = L/R$ = ${si(l, 'H')} / ${x} Ω = ${si(l / x, 's')}. From $0.7 = 1 - e^{-t/\tau}$: $t = \tau \ln(1/0.3)$ = 1.204 × ${si(l / x, 's')} = **${si(-Math.log(0.3) * l / x, 's')}**. Real relays need several milliseconds more for the metal to move.`,
    }),
    {
      id: 'rc-lab', kind: 'lab', lab: 'rc-transient',
      prompt: 'Change R and C and watch the voltage and the current. Discover that only their product sets the speed, while R alone sets the largest current. Then discharge the capacitor and find what is left after one time constant. At the end, design a reset delay with the logic threshold: the voltage at which the chip starts.',
    },
    {
      id: 'draw-power-on-reset', kind: 'wire',
      prompt: 'From memory: draw a reset circuit from R1 and C1. RESET must be at 0 V when the 3.3 V supply appears, rise slowly, and be high after 10 ms. Choose the values too.',
      hint: 'Which of the two parts has 0 V across it in the first instant? RESET must be measured across that one.',
      fixed: [{ t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 3.3 }, { t: 'GND', at: [0, 6] }, { t: 'TERM', at: [10, 3], label: 'RESET' }],
      palette: [{ t: 'R', id: 'R1' }, { t: 'C', id: 'C1' }],
      analysis: { type: 'transient', stop: 10e-3 }, probes: [{ at: [10, 3], name: 'RESET' }],
      goals: [
        { text: 'RESET starts at 0 V', measure: { v: [10, 3] }, stat: 'min', max: 0.05 },
        { text: 'RESET after 10 ms, at least 2.8 V', measure: { v: [10, 3] }, stat: 'last', min: 2.8 },
        { text: 'Average over the 10 ms at most 2.1 V, so it does not rise too fast', measure: { v: [10, 3] }, stat: 'avg', max: 2.1 },
      ],
      solution: [
        { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 4700 }, { t: 'C', id: 'C1', a: [5, 3], b: [5, 6], value: 1e-6 },
        { t: 'W', a: [5, 6], b: [0, 6] }, { t: 'W', a: [5, 3], b: [10, 3] },
      ],
    },
    numeric({
      id: 'probe-changes-it',
      vars: { x: [100e3, 470e3, 1e6], c: [22e-12, 47e-12, 100e-12] },
      prompt: ({ x, c }) => `A sensor node charges ${si(c, 'F')} through ${si(x, 'Ω')} from a 3.3 V source. You connect a scope probe that behaves like 10 MΩ parallel to 15 pF. What time constant do you see on the screen?`,
      hint: 'The probe is parallel to the capacitor. It changes R and C.',
      schematic: ({ x, c }) => [
        { t: 'V', a: [0, 0], b: [0, 6], label: '3.3 V' }, { t: 'R', a: [0, 0], b: [5, 0], label: si(x, 'Ω') }, { t: 'C', a: [5, 0], b: [5, 6], label: si(c, 'F') },
        { t: 'W', a: [5, 0], b: [14, 0] }, { t: 'R', a: [10, 0], b: [10, 6], label: '10 MΩ' }, { t: 'C', a: [14, 0], b: [14, 6], label: '15 pF' }, { t: 'W', a: [14, 6], b: [0, 6] },
        { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [10, 0] }, { t: 'DOT', at: [5, 6] }, { t: 'DOT', at: [10, 6] },
      ],
      answer: ({ x, c }) => x * 10e6 / (x + 10e6) * (c + 15e-12),
      unit: 's',
      solution: ({ x, c }) => r`$C$ = ${si(c, 'F')} + 15 pF = ${si(c + 15e-12, 'F')}. $R$ = ${si(x, 'Ω')} ∥ 10 MΩ = ${si(x * 10e6 / (x + 10e6), 'Ω')}. $\tau$ = **${si(x * 10e6 / (x + 10e6) * (c + 15e-12), 's')}**. Without the probe it is ${si(x * c, 's')}. The probe makes the circuit look slower than it is, and most when the capacitance is small.`,
    }),
    {
      id: 'stopwatch', kind: 'build',
      prompt: 'Measure a time constant with a watch. You need a 9 V battery, a 10 kΩ resistor, a 1000 µF 16 V electrolytic capacitor, a breadboard and a multimeter.',
      steps: [
        'Measure R, and C if your meter can. Calculate the time constant.',
        'Short the empty capacitor with the 10 kΩ for a minute, so that it starts at 0 V.',
        'Wire battery +, 10 kΩ, capacitor +, and capacitor − to battery −. Check the polarity twice. Leave one battery wire open.',
        'Put the meter across the capacitor. Connect the battery and start the watch at the same moment.',
        'Write down the voltage every 5 s for 60 s.',
        'Plot it in a spreadsheet. Read the time at 63 % of the battery voltage.',
      ],
      checks: [
        {
          ask: 'After how many seconds did the voltage reach 63 % of the battery voltage?', unit: 's', min: 7.5, max: 13,
          low: 'The capacitor was not empty at the start, or its value is smaller than printed. About 1 s means 1 kΩ or 100 µF.',
          high: 'Check that R is 10 kΩ and not more. An old capacitor can also have more leakage, so that it never reaches the final value you expect: use the measured battery voltage.',
        },
        {
          ask: 'Divide the voltage after 60 s by the battery voltage. What is the ratio?', unit: '', min: 0.93, max: 1.01,
          low: 'The capacitor leaks (often after reversed polarity), or R is much larger than 10 kΩ. Disconnect the battery, check the polarity, and use another capacitor.',
          high: 'It cannot be more than the battery voltage. Measure the battery again, connected.',
        },
        {
          ask: 'You repeat the test with 5 V instead of 9 V. What happens to the time until 63 %?',
          options: [
            { text: 'It stays the same, because only R and C set it', correct: true, why: 'With less voltage the current is smaller, but the charge to bring in is smaller by the same factor.' },
            { text: 'It gets longer, because less voltage pushes less current', why: 'True for the current, but the capacitor also needs less charge to reach 63 % of 5 V.' },
            { text: 'It gets shorter, because 63 % of 5 V is less than 63 % of 9 V', why: 'The target is lower, but the current is lower too. The two effects cancel.' },
          ],
        },
      ],
      expect: 'Calculated: 10 s. With exactly 9 V: 5.69 V after 10 s, 7.78 V after 20 s, 8.94 V after 50 s. The measured time constant is often between 8 and 12 s, because the capacitor has ±20 %. If the voltage stops well below the battery voltage, the capacitor leaks (often after reversed polarity) or the battery is weak.',
    },
    {
      id: 'faster-valve', kind: 'circuit',
      prompt: 'A valve coil (L1 = 50 mH, wire resistance RW = 10 Ω) needs 1 A. From 10 V it opens too slowly. Use the old trick: a higher supply V1 and a series resistor RS. Reach the same final current sooner, but keep the heat in RS bearable. The average over the first 20 ms shows how fast the current came.',
      hint: r`What happens to $L/R$ when you add series resistance? Then choose V1 so that the final current is still 1 A.`,
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 11 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'RS', a: [0, 0], b: [5, 0], value: 1 },
        { t: 'R', id: 'RW', a: [5, 0], b: [10, 0], value: 10 }, { t: 'L', id: 'L1', a: [10, 0], b: [10, 6], value: 50e-3 }, { t: 'W', a: [10, 6], b: [0, 6] },
      ],
      analysis: { type: 'transient', stop: 20e-3 }, probes: [{ at: [5, 0], name: 'Coil voltage' }],
      adjust: [{ id: 'V1', min: 5, max: 48, step: 1 }, { id: 'RS', min: 1, max: 100, e12: true }],
      goals: [
        { text: 'Coil current after 20 ms, 0.95 to 1.05 A', measure: { i: 'L1' }, stat: 'last', min: 0.95, max: 1.05 },
        { text: 'Average coil current in the first 20 ms, at least 0.86 A', measure: { i: 'L1' }, stat: 'avg', min: 0.86 },
        { text: 'Heat in RS, at most 12 W', measure: { p: 'RS' }, stat: 'last', max: 12 },
      ],
      solution: { V1: 20, RS: 10 } as Record<string, number>,
    },
    numeric({
      id: 'bleeder',
      vars: { v: [180, 311], c: [220e-6, 330e-6] },
      prompt: ({ v, c }) => `Design decision, on paper only: a product has a ${si(c, 'F')} capacitor at ${v} V. After it is unplugged, the voltage must fall below 50 V within 60 s. What is the largest bleeder resistor you may put across the capacitor?`,
      hint: 'Discharging ends at 0 V. Solve the exponential for R.',
      answer: ({ v, c }) => 60 / (c * Math.log(v / 50)),
      unit: 'Ω',
      solution: ({ v, c }) => {
        const x = 60 / (c * Math.log(v / 50))
        const e = e12Down(x)
        return r`$50 = V_0 e^{-t/RC}$ gives $R = \dfrac{t}{C\ln(V_0/50)}$ = 60 s / (${si(c, 'F')} × ${Math.log(v / 50).toFixed(3)}) = **${si(x, 'Ω')}**. The next lower E12 value is ${si(e, 'Ω')}. While the product runs it takes $V^2/R$ = ${si(v * v / e, 'W')} all the time, and it must be rated for ${v} V. With real tolerances (C +20 %) choose one or two steps lower.`
      },
    }),
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw
const par = (a: number, b: number) => (a * b) / (a + b)

const mixed = (vs: string, r1: string, r2: string, r3: string): Part[] => [
  { t: 'BAT', a: [0, 0], b: [0, 4], label: vs },
  { t: 'W', a: [0, 0], b: [2, 0] }, { t: 'R', a: [2, 0], b: [5, 0], label: r1 }, { t: 'W', a: [5, 0], b: [11, 0] },
  { t: 'DOT', at: [7, 0] }, { t: 'R', a: [7, 0], b: [7, 4], label: r2 }, { t: 'R', a: [11, 0], b: [11, 4], label: r3 },
  { t: 'W', a: [11, 4], b: [0, 4] }, { t: 'DOT', at: [7, 4] }, { t: 'GND', at: [0, 4] },
]

export default {
  id: 'series-parallel',
  title: 'Series and parallel resistors',
  goal: 'After this you can reduce a network of resistors to one, then find the voltage and current of every part.',
  videos: [
    { id: 'dEuBykX5_B4', focus: 'Current is the same in series, voltage is the same in parallel. See both rules used with three resistors.' },
    { id: '-PiB2Xd3P94', focus: 'The "break it down, build it up" method: combine to one resistor, then go back step by step to every voltage and current.' },
    { id: 'xn_Xnc97V4w', focus: 'In a messy drawing, look for small parts that are clearly series or clearly parallel and reduce them one at a time.' },
  ],
  notes: r`
**Series** means one single path: the same current goes through every part. **Parallel** means connected to the same two points: the same voltage is across every part.

$$R_{series} = R_1 + R_2 + \dots$$

$$\frac{1}{R_{par}} = \frac{1}{R_1} + \frac{1}{R_2} + \dots \qquad \text{for two: } R_{par} = \frac{R_1 R_2}{R_1 + R_2}$$

All resistances in Ω. We write $R_2 \parallel R_3$ for "R2 in parallel with R3".

::formula[two-in-parallel]

**Quick checks**
- A series total is bigger than the biggest resistor.
- A parallel total is smaller than the smallest resistor.
- Two equal resistors in parallel give half. $n$ equal ones give $R/n$.
- If one is 100 times bigger, it decides a series total, and it hardly changes a parallel total.
- In parallel, the smaller resistor takes the larger share of the current.

**Method for the circuit below** (9 V, 1 kΩ, 2.2 kΩ, 3.3 kΩ)
1. $R_2 \parallel R_3$ = 2.2 × 3.3 ÷ 5.5 = 1.32 kΩ.
2. Total: 1 + 1.32 = 2.32 kΩ. Current: 9 V ÷ 2.32 kΩ = 3.88 mA.
3. Go back: R1 takes 3.88 V, so 5.12 V is left for R2 and R3.

**Common mistake:** calling two resistors parallel because they are *drawn* side by side, or series because they touch. Two parts are in series only if nothing else connects between them.
`,
  symbols: {
    'R_{series}': { name: 'Total in series', unit: 'Ω', about: 'The one resistor that could replace the chain.' },
    'R_{par}': { name: 'Total in parallel', unit: 'Ω', about: 'The one resistor that could replace them all.' },
    I: { name: 'Total current', unit: 'A', about: 'What the supply gives, before it splits.' },
    I_1: { name: 'Current in R1', unit: 'A' },
    I_3: { name: 'Current in R3', unit: 'A' },
    V_2: { name: 'Voltage across R2', unit: 'V' },
    R_x: { name: 'Resistance to find', unit: 'Ω' },
    n: { name: 'Number of equal resistors' },
  },
  formulas: [
    {
      id: 'two-in-parallel',
      title: 'Two resistors in parallel',
      tex: r`R_{par} = \frac{R_1 R_2}{R_1 + R_2}`,
      terms: {
        'R_{par}': { min: 10, max: 100000, value: 1320, log: true },
        R_1: { min: 100, max: 100000, value: 2200, log: true },
        R_2: { min: 100, max: 100000, value: 3300, log: true },
      },
      solve: {
        Rpar: 'R1 * R2 / (R1 + R2)',
        R1: 'Rpar < R2 ? Rpar * R2 / (R2 - Rpar) : 0/0',
        R2: 'Rpar < R1 ? Rpar * R1 / (R1 - Rpar) : 0/0',
      },
      notice: r`The total is smaller than both. Make $R_2$ a hundred times $R_1$: it hardly counts any more.`,
    },
    {
      id: 'shared-current',
      title: 'How a current splits',
      tex: r`I_1 = I \frac{R_2}{R_1 + R_2}`,
      terms: {
        I_1: { min: 1e-5, max: 0.1, value: 0.0069, log: true },
        I: { min: 0.001, max: 0.1, value: 0.01, log: true },
        R_1: { min: 100, max: 100000, value: 1000, log: true },
        R_2: { min: 100, max: 100000, value: 2200, log: true },
      },
      solve: { I1: 'I * R2 / (R1 + R2)', I: 'I1 * (R1 + R2) / R2' },
      notice: 'The *other* resistor is on top of the fraction: a large R2 sends the current through R1.',
    },
  ],
  schematic: mixed('9 V', 'R1 1 kΩ', 'R2 2.2 kΩ', 'R3 3.3 kΩ'),
  exercises: [
    numeric({
      id: 'series-current',
      vars: { v: [9, 12], a: [470, 1000], b: [1500, 2200, 3300] },
      prompt: (v) => r`R1 = ${si(v.a, 'Ω')} and R2 = ${si(v.b, 'Ω')} are in series across ${v.v} V. What **voltage** is across R2?`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: `${v.v} V` },
        { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', a: [5, 0], b: [5, 3], label: `R1 ${si(v.a, 'Ω')}` },
        { t: 'R', a: [5, 3], b: [5, 6], label: `R2 ${si(v.b, 'Ω')}` }, { t: 'W', a: [5, 6], b: [0, 6] },
      ],
      answer: (v) => (v.v * v.b) / (v.a + v.b), unit: 'V',
      hint: 'There is only one current. Find it from the total resistance.',
      solution: (v) => r`Total: ${v.a} + ${v.b} = ${v.a + v.b} Ω.

Current: ${v.v} V ÷ ${v.a + v.b} Ω = ${si(v.v / (v.a + v.b), 'A', 4)}.

Across R2: $V_2 = I R_2$ = ${si(v.v / (v.a + v.b), 'A', 4)} × ${si(v.b, 'Ω')} = **${si((v.v * v.b) / (v.a + v.b), 'V')}**.`,
    }),
    {
      id: 'same-current-as-r1', kind: 'tap',
      prompt: 'Which other resistor is in **series** with R1, so that it always carries exactly the same current? Tap it.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', id: 'R1', a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [9, 0] },
        { t: 'R', id: 'R2', a: [6, 0], b: [6, 3] }, { t: 'R', id: 'R3', a: [6, 3], b: [6, 6] }, { t: 'R', id: 'R4', a: [9, 0], b: [9, 6] },
        { t: 'W', a: [9, 6], b: [4, 6] }, { t: 'R', id: 'R5', a: [4, 6], b: [1, 6] }, { t: 'W', a: [1, 6], b: [0, 6] },
      ],
      answer: ['R5'],
      wrong: {
        R1: 'R1 is the one we compare with. Look for another resistor.',
        R2: 'The current of R1 splits before it reaches R2. A part of it goes through R4.',
        R3: 'R3 is in series with R2, not with R1. Both carry only one part of the current.',
        R4: 'R4 takes only the part of the current that does not go through R2 and R3.',
      },
      hint: 'Follow all the charge that passes R1, back to the battery. Where does it all come together again?',
      why: 'The current splits after R1 and joins again before R5. Everything that passes R1 must pass R5, although the two do not touch. Series is about the current, not about the place in the drawing.',
    },
    numeric({
      id: 'parallel-total',
      reps: 3,
      vars: { a: [680, 1000, 2200, 4700], b: [3300, 10000, 100000] },
      prompt: (v) => r`What single **resistance** replaces ${si(v.a, 'Ω')} in parallel with ${si(v.b, 'Ω')}? Estimate first, then calculate.`,
      answer: (v) => par(v.a, v.b), unit: 'Ω',
      hint: 'The result must be smaller than the smaller resistor.',
      solution: (v) => r`$R = \dfrac{R_1 R_2}{R_1 + R_2}$ = ${si(v.a, 'Ω')} × ${si(v.b, 'Ω')} ÷ ${si(v.a + v.b, 'Ω', 4)} = **${si(par(v.a, v.b), 'Ω')}**. It is below ${si(v.a, 'Ω')}, as it must be.`,
    }),
    {
      id: 'add-a-branch', kind: 'choice',
      prompt: 'A good 12 V supply feeds one 1 kΩ resistor. You connect a second 1 kΩ resistor in **parallel** with it. What happens?',
      options: [
        { text: 'The supply current doubles, each resistor still carries 12 mA', correct: true, why: 'Both resistors have 12 V across them, so each takes 12 mA. The supply gives 24 mA: the total resistance fell to 500 Ω.' },
        { text: 'The supply current halves, because there is more resistance', why: 'That is the series case. A parallel branch is an extra path, so the total resistance goes down, not up.' },
        { text: 'The supply current stays at 12 mA and is shared, 6 mA each', why: 'A supply does not give a fixed current. It holds the voltage, and each resistor takes the current that Ohm\'s law asks for.' },
        { text: 'The voltage is shared, so each resistor now gets only 6 V', why: 'Voltage is shared in series. In parallel both resistors are connected to the same two points, so both have the full 12 V.' },
      ],
    },
    {
      id: 'one-and-a-half', kind: 'wire',
      prompt: 'You need **1.5 kΩ**, but you only have three 1 kΩ resistors. Connect them so that the 12 V battery sees 1.5 kΩ. S1 is closed and shows the total current. Decide first which current it must show.',
      fixed: [
        { t: 'BAT', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'SW', id: 'S1', closed: true, a: [2, 0], b: [5, 0] }, { t: 'GND', at: [0, 6] },
      ],
      palette: [{ t: 'R', id: 'R1', value: 1000 }, { t: 'R', id: 'R2', value: 1000 }, { t: 'R', id: 'R3', value: 1000 }],
      analysis: { type: 'dc' }, probes: [],
      goals: [{ text: 'The battery sees 1.5 kΩ: 8 mA through S1', measure: { i: 'S1' }, min: 0.0079, max: 0.0081 }],
      solution: [
        { t: 'R', id: 'R1', value: 1000, a: [5, 0], b: [5, 3] }, { t: 'R', id: 'R2', value: 1000, a: [5, 3], b: [5, 6] },
        { t: 'W', a: [5, 3], b: [9, 3] }, { t: 'R', id: 'R3', value: 1000, a: [9, 3], b: [9, 6] }, { t: 'W', a: [9, 6], b: [0, 6] },
      ],
      hint: 'Which connection of two equal resistors gives half of one?',
    },
    numeric({
      id: 'split-the-current',
      reps: 3,
      vars: { i: [0.01, 0.02, 0.05], a: [1000, 2200], b: [470, 3300] },
      prompt: (v) => r`A total of ${si(v.i, 'A')} arrives at two resistors in parallel: R1 = ${si(v.a, 'Ω')} and R2 = ${si(v.b, 'Ω')}. What is the **current in R1**?`,
      answer: (v) => (v.i * v.b) / (v.a + v.b), unit: 'A',
      hint: 'Both have the same voltage. Find it from the total current and the resistance of the pair.',
      solution: (v) => r`$R_1 \parallel R_2$ = ${si(par(v.a, v.b), 'Ω', 4)}. Voltage across both: ${si(v.i, 'A')} × ${si(par(v.a, v.b), 'Ω', 4)} = ${si(v.i * par(v.a, v.b), 'V', 4)}.

$I_1$ = ${si(v.i * par(v.a, v.b), 'V', 4)} ÷ ${si(v.a, 'Ω')} = **${si((v.i * v.b) / (v.a + v.b), 'A')}**.

In one step: $I_1 = I \dfrac{R_2}{R_1 + R_2}$. The *other* resistor is on top, because the smaller one takes more current.`,
    }),
    numeric({
      id: 'parallel-partner',
      vars: { a: [1000, 2200], t: [470, 680, 820] },
      prompt: (v) => r`A ${si(v.a, 'Ω')} resistor is soldered on a board, but the circuit needs ${si(v.t, 'Ω')} there. You will not remove it. What **resistance** do you add in parallel? Give the exact value.`,
      answer: (v) => (v.a * v.t) / (v.a - v.t), unit: 'Ω',
      hint: 'Use the formula with 1/R. Put the unknown term alone on one side.',
      solution: (v) => r`$\dfrac{1}{R_x} = \dfrac{1}{R_{par}} - \dfrac{1}{R_1}$ = 1/${v.t} − 1/${v.a} = ${si(1 / v.t - 1 / v.a, 'S', 4)}. (S, siemens, is the unit of 1/Ω.)

$R_x$ = **${si((v.a * v.t) / (v.a - v.t), 'Ω')}**. Check: it is larger than ${si(v.t, 'Ω')}, as each branch must be.`,
    }),
    {
      id: 'no-current-here', kind: 'tap',
      prompt: 'Two of these resistors carry **no current at all**, although nothing is broken. Tap both.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', id: 'R1', a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [13, 0] },
        { t: 'R', id: 'R2', a: [5, 0], b: [5, 3] }, { t: 'W', a: [8, 0], b: [8, 3] }, { t: 'W', a: [5, 3], b: [8, 3] },
        { t: 'R', id: 'R3', a: [5, 3], b: [5, 6] }, { t: 'R', id: 'R4', a: [11, 0], b: [11, 6] },
        { t: 'R', id: 'R5', a: [13, 0], b: [16, 0] }, { t: 'TERM', at: [16, 0], label: 'out' },
        { t: 'W', a: [11, 6], b: [0, 6] },
      ],
      answer: ['R2', 'R5'],
      wrong: {
        R1: 'All the current from the battery passes R1.',
        R3: 'The top of R3 is connected to the upper wire through the wire beside R2, and its bottom goes to minus. It has a voltage across it.',
        R4: 'R4 goes from the upper wire to the lower wire, so it has a voltage across it.',
      },
      hint: 'A resistor carries current only if its two ends are at different voltages and the current can go on at both ends.',
      why: 'Both ends of R2 are joined by a wire. The voltage across it is 0 V, so its current is zero: all current takes the wire. R5 ends at an open terminal, so the current has nowhere to go. In your calculation you remove both.',
    },
    numeric({
      id: 'branch-current',
      vars: { v: [9, 12, 24], r1: [1000, 1500], r2: [2200, 4700], r3: [3300, 10000] },
      prompt: () => r`Find the **current through R3**.`,
      schematic: (v) => mixed(`${v.v} V`, `R1 ${si(v.r1, 'Ω')}`, `R2 ${si(v.r2, 'Ω')}`, `R3 ${si(v.r3, 'Ω')}`),
      answer: (v) => { const p = par(v.r2, v.r3); return (v.v * p) / (v.r1 + p) / v.r3 },
      unit: 'A',
      hint: 'You need the voltage across R3. It is the same as the voltage across the pair R2 and R3.',
      solution: (v) => {
        const p = par(v.r2, v.r3), i = v.v / (v.r1 + p)
        return r`$R_2 \parallel R_3$ = ${si(p, 'Ω', 4)}. Total with R1: ${si(v.r1 + p, 'Ω', 4)}.

Current from the battery: ${v.v} V ÷ ${si(v.r1 + p, 'Ω', 4)} = ${si(i, 'A', 4)}.

Voltage across the pair: ${si(i, 'A', 4)} × ${si(p, 'Ω', 4)} = ${si(i * p, 'V', 4)}.

$I_3$ = ${si(i * p, 'V', 4)} ÷ ${si(v.r3, 'Ω')} = **${si((i * p) / v.r3, 'A')}**.`
      },
    }),
    {
      id: 'hottest-part', kind: 'tap',
      prompt: 'Which of these resistors makes the **most heat**? Work it out, then tap it.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 4], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', id: 'R1', value: 100, a: [2, 0], b: [5, 0] }, { t: 'W', a: [5, 0], b: [11, 0] },
        { t: 'R', id: 'R2', value: 220, a: [7, 0], b: [7, 4] }, { t: 'R', id: 'R3', value: 330, a: [11, 0], b: [11, 4] },
        { t: 'W', a: [11, 4], b: [0, 4] },
      ],
      answer: ['R1'],
      wrong: {
        R2: 'R2 is second: 6.83 V across 220 Ω gives 0.21 W. It carries only a part of the current.',
        R3: 'The largest resistance is not always the hottest. In parallel, more resistance means less current and less heat: here 0.14 W.',
      },
      hint: 'Find the total current first. For R1 use the current, for R2 and R3 use the voltage they share.',
      why: 'R2 and R3 in parallel are 132 Ω, so the total is 232 Ω and the current 51.7 mA. R1: (51.7 mA)² × 100 Ω = 0.27 W. R2: 0.21 W. R3: 0.14 W. A ¼ W part is too small for R1.',
    },
    {
      id: 'simulate-the-network', kind: 'build', sim: 'blank',
      prompt: 'Build the circuit from the notes (9 V, R1 = 1 kΩ in series, then R2 = 2.2 kΩ and R3 = 3.3 kΩ in parallel). First write down your prediction for all three currents.',
      steps: [
        'Place a 9 V source, then R1 from its top going right.',
        'Place R2 and R3 side by side going down, and join their tops to the right end of R1 with wires.',
        'Join both lower ends back to the bottom of the source.',
        'Read the current of each resistor. Compare the current in R1 with the sum of the other two.',
        'Delete R3. Predict first: does the current in R2 go up or down?',
      ],
      checks: [
        { ask: 'Current in R3 with all three resistors in place (without a minus sign)', unit: 'A', min: 0.00153, max: 0.00157, low: 'If it is 1.38 mA, all three are in series. If it is 0, a wire misses an end point of R3.', high: 'If it is 2.33 mA you read R2. If it is 2.73 mA, R3 is directly across the battery: R1 is not in the way.' },
        { ask: 'Current in R2 after deleting R3 (without a minus sign)', unit: 'A', min: 0.00278, max: 0.00284, low: 'If it is still 2.33 mA, R3 is not gone. If it is 0, you also removed the path of R2.', high: 'If it is 4.09 mA, R2 has the full 9 V: something bridges R1.' },
        {
          ask: 'Why did the current in R2 change?',
          options: [
            { text: 'R1 carries less current now, so more voltage is left for R2', correct: true, why: 'The drop across R1 fell from 3.88 V to 2.81 V, and R2 gets the rest.' },
            { text: 'The battery now sends the current of R3 through R2 as well', why: 'A battery does not hold its current constant. The total fell from 3.88 mA to 2.81 mA, so the current of R3 is mostly gone.' },
            { text: 'The resistance of R2 became smaller without R3', why: 'R2 is the same 2.2 kΩ. Only the voltage across it changed.' },
          ],
        },
      ],
      expect: 'R1: 3.88 mA, R2: 2.33 mA, R3: 1.55 mA, and 2.33 + 1.55 = 3.88. The voltage across R2 is 5.12 V. After deleting R3 the current in R2 rises to 2.81 mA (9 V ÷ 3.2 kΩ), because R1 now carries less current and takes less voltage.',
    },
    {
      id: 'two-branches-one-fault', kind: 'fault',
      prompt: 'The supply is good, one resistor is not. Calculate the three voltages of the healthy circuit first and write them down. Then measure. Voltages that are too high tell you as much as voltages that are too low.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', id: 'R1', value: 470, a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [10, 0] },
        { t: 'R', id: 'R2', value: 1000, a: [6, 0], b: [6, 3] }, { t: 'R', id: 'R3', value: 1000, a: [6, 3], b: [6, 6] },
        { t: 'R', id: 'R4', value: 2200, a: [10, 0], b: [10, 3] }, { t: 'R', id: 'R5', value: 1000, a: [10, 3], b: [10, 6] },
        { t: 'W', a: [10, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
      ],
      faults: [
        { id: 'R1', how: 'value', value: 4700, why: 'Both branches still divide correctly (half, and 1 to 2.2), so R2 to R5 are good. Only the shared voltage is too low, so R1 takes too much. Calculate its current and voltage: 4.7 kΩ, ten times the right value.' },
        { id: 'R2', how: 'open', why: 'The point between R2 and R3 is at 0 V and the upper wire is higher than normal: this branch takes no current. The break is above the point, in R2. A short in R3 would also give 0 V there, but it would pull the upper wire down.' },
        { id: 'R4', how: 'short', why: 'Both ends of R4 are at the same voltage although current flows in R5. That is a short. The branch takes more current now, so the upper wire is lower than normal. With R5 open the two ends would also be equal, but the upper wire would be higher.' },
        { id: 'R5', how: 'open', why: 'The point between R4 and R5 has the same voltage as the upper wire, and the upper wire is higher than normal. So this branch takes no current: the way to ground is broken in R5. A short in R4 would also make the two voltages equal, but it would pull the upper wire down.' },
      ],
      hint: 'Measure the upper wire, then the middle of each branch. In a good branch the middle is a fixed fraction of the upper wire. Which branch does not divide as it should?',
    },
    {
      id: 'trim-the-value', kind: 'circuit',
      prompt: 'A sensor circuit needs **4.2 kΩ ± 1%**, but the drawer has only standard values. Use two resistors in parallel. The current from the 10 V supply is your ohmmeter: it must be 2.36 mA to 2.40 mA.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 4], value: 10, label: '10 V' }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'SW', id: 'S1', closed: true, a: [2, 0], b: [5, 0] }, { t: 'W', a: [5, 0], b: [10, 0] },
        { t: 'R', id: 'R1', value: 4700, a: [6, 0], b: [6, 4] }, { t: 'R', id: 'R2', value: 100e3, a: [10, 0], b: [10, 4] },
        { t: 'W', a: [10, 4], b: [0, 4] }, { t: 'GND', at: [0, 4] },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 100e3, e12: true }, { id: 'R2', min: 1000, max: 1e6, e12: true }],
      analysis: { type: 'dc' }, probes: [],
      goals: [{ text: 'Current through S1: 2.36 mA to 2.40 mA', measure: { i: 'S1' }, min: 0.00236, max: 0.0024 }],
      solution: { R1: 4700, R2: 39e3 },
      hint: 'Start with a standard value a little above the target. The second, much larger resistor then pulls the total down a little.',
    },
    numeric({
      id: 'ladder-total',
      vars: { r1: [470, 1000], r2: [2200, 3300], r3: [680, 1500], r4: [4700], r5: [1000, 10000] },
      prompt: () => r`What **resistance** do you see between A and B?`,
      schematic: (v) => [
        { t: 'TERM', at: [0, 0], label: 'A' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', a: [1, 0], b: [4, 0], label: `R1 ${si(v.r1, 'Ω')}` }, { t: 'W', a: [4, 0], b: [7, 0] },
        { t: 'R', a: [5, 0], b: [5, 4], label: `R2 ${si(v.r2, 'Ω')}` }, { t: 'R', a: [7, 0], b: [10, 0], label: `R3 ${si(v.r3, 'Ω')}` },
        { t: 'W', a: [10, 0], b: [15, 0] }, { t: 'R', a: [11, 0], b: [11, 4], label: `R4 ${si(v.r4, 'Ω')}` },
        { t: 'R', a: [15, 0], b: [15, 4], label: `R5 ${si(v.r5, 'Ω')}` },
        { t: 'W', a: [15, 4], b: [0, 4] }, { t: 'TERM', at: [0, 4], label: 'B' },
      ],
      answer: (v) => v.r1 + par(v.r2, v.r3 + par(v.r4, v.r5)), unit: 'Ω',
      hint: 'Start at the far end, away from A and B. Which two resistors are clearly in parallel?',
      solution: (v) => {
        const p = par(v.r4, v.r5), s = v.r3 + p, q = par(v.r2, s)
        return r`From the far end:

$R_4 \parallel R_5$ = ${si(p, 'Ω', 4)}. In series with R3: ${si(s, 'Ω', 4)}.

That in parallel with R2: ${si(q, 'Ω', 4)}. In series with R1: **${si(v.r1 + q, 'Ω')}**.`
      },
    }),
    {
      id: 'measured-too-low', kind: 'choice',
      prompt: 'With the power off, you measure resistance directly on a finished board. The resistor is marked 4.7 kΩ, 1%, but the meter shows **3.2 kΩ**. What do you conclude first?',
      options: [
        { text: 'Other parts on the board are in parallel with it', correct: true, why: 'The meter sees every path between its leads. A path of 10 kΩ beside 4.7 kΩ gives 3.2 kΩ. Lift one leg of the resistor and measure again before you blame it.' },
        { text: 'The resistor is damaged and has lost resistance', why: 'Possible, but damaged resistors usually rise or go open. A reading that is too *low* on a board is nearly always a parallel path.' },
        { text: 'Other parts on the board are in series with it', why: 'The leads are on both ends of this resistor. A series part would only count if it were between the leads, and it would raise the reading.' },
        { text: 'The tolerance of the resistor explains the difference', why: '1% of 4.7 kΩ is 47 Ω. The reading is 32% too low.' },
      ],
    },
    {
      id: 'load-from-four', kind: 'wire',
      prompt: 'Build a test load of **100 Ω** for a 7 V supply. It makes about half a watt, but the drawer only has 100 Ω resistors of ¼ W. Use all four, and keep every one of them at 125 mW or less.',
      fixed: [
        { t: 'V', a: [0, 0], b: [0, 6], value: 7, label: '7 V' }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'SW', id: 'S1', closed: true, a: [2, 0], b: [5, 0] }, { t: 'GND', at: [0, 6] },
      ],
      palette: [{ t: 'R', id: 'R1', value: 100 }, { t: 'R', id: 'R2', value: 100 }, { t: 'R', id: 'R3', value: 100 }, { t: 'R', id: 'R4', value: 100 }],
      analysis: { type: 'dc' }, probes: [],
      goals: [
        { text: 'The load is 100 Ω: 70 mA through S1', measure: { i: 'S1' }, min: 0.069, max: 0.071 },
        ...['R1', 'R2', 'R3', 'R4'].map((id) => ({ text: `${id} makes 125 mW or less`, measure: { p: id }, max: 0.125 })),
      ],
      solution: [
        { t: 'R', id: 'R1', value: 100, a: [6, 0], b: [6, 3] }, { t: 'R', id: 'R2', value: 100, a: [6, 3], b: [6, 6] },
        { t: 'R', id: 'R3', value: 100, a: [10, 0], b: [10, 3] }, { t: 'R', id: 'R4', value: 100, a: [10, 3], b: [10, 6] },
        { t: 'W', a: [5, 0], b: [10, 0] }, { t: 'W', a: [10, 6], b: [0, 6] },
      ],
      hint: 'Two equal groups in parallel have half of the resistance of one group. How large must one group be?',
    },
    {
      id: 'two-level-heater', kind: 'circuit',
      prompt: 'A 12 V heater has two levels and only one switch. RA always carries current. Find out what S1 does to RB, then choose standard values: **about 1.2 A on high** (S1 closed) and **about 0.5 A on low** (S1 open).',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'RA', value: 22, a: [4, 0], b: [4, 3] }, { t: 'R', id: 'RB', value: 22, a: [4, 3], b: [4, 6] },
        { t: 'W', a: [4, 3], b: [8, 3] }, { t: 'SW', id: 'S1', a: [8, 3], b: [8, 6] }, { t: 'W', a: [8, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
      ],
      adjust: [{ id: 'RA', min: 1, max: 100, e12: true }, { id: 'RB', min: 1, max: 100, e12: true }],
      analysis: { type: 'dc' }, probes: [],
      goals: [
        { text: 'High (S1 closed): 1.1 A to 1.3 A', measure: { i: 'RA' }, when: { S1: true }, min: 1.1, max: 1.3 },
        { text: 'Low (S1 open): 0.45 A to 0.55 A', measure: { i: 'RA' }, when: { S1: false }, min: 0.45, max: 0.55 },
      ],
      solution: { RA: 10, RB: 15 },
      hint: 'With S1 closed only one resistor matters. Choose that one first.',
    },
  ],
} satisfies Lesson as Lesson

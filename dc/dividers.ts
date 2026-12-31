import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw
const par = (a: number, b: number) => (a * b) / (a + b)

const divider = (vin: string, r1: string, r2: string, load?: string): Part[] => [
  { t: 'BAT', a: [0, 0], b: [0, 6], label: vin },
  { t: 'W', a: [0, 0], b: [4, 0] }, { t: 'R', a: [4, 0], b: [4, 3], label: r1 },
  { t: 'R', a: [4, 3], b: [4, 6], label: r2 }, { t: 'W', a: [4, 6], b: [0, 6] },
  { t: 'DOT', at: [4, 3] }, { t: 'GND', at: [4, 6] },
  ...(load
    ? [
        { t: 'W', a: [4, 3], b: [8, 3] }, { t: 'R', a: [8, 3], b: [8, 6], label: load },
        { t: 'W', a: [8, 6], b: [4, 6] }, { t: 'DOT', at: [4, 6] },
      ] satisfies Part[]
    : [{ t: 'W', a: [4, 3], b: [7, 3] }, { t: 'TERM', at: [7, 3], label: 'Vout' }] satisfies Part[]),
]

export default {
  id: 'dividers',
  title: 'Voltage dividers and loading',
  goal: 'After this you can design a two-resistor divider and predict how far its output drops when something is connected to it.',
  videos: [
    { id: 'EQtwsWJuUPs', focus: 'Two resistors in series give a fixed fraction of the input. At about 3:00 the spoken 91 mV should be 910 mV.' },
    { id: 'xSRe_4TQbuo', focus: 'Uses, rules of thumb and the loading trap. The part from 10:56 to 17:29 uses Thévenin and Norton, which come in lesson 7: watch it again then.' },
    { id: 'aQ8q1G0kXZg', focus: 'The same divider calculated without a load and with a load.' },
    { id: 'iEX5BKJJpiI', focus: 'A slower explanation, if the formula still feels like magic.', optional: true },
  ],
  notes: r`
**Two resistors in series share the voltage in proportion to their resistance.**

$$V_{out} = V_{in} \frac{R_2}{R_1 + R_2}$$

$R_2$ is the resistor from the output to ground. All voltages are measured from ground.

::formula[divider]

**Loading.** Anything connected to the output is a **load** $R_L$, in parallel with $R_2$. Use $R_2 \parallel R_L$ in place of $R_2$: the output always drops.

::formula[divider-with-load]

**Source resistance.** Seen from its output, a divider behaves like its unloaded voltage behind a series resistance of $R_1 \parallel R_2$. (Lesson 7 shows why.)

**Rule of thumb:** make $R_L$ at least 10 times $R_1 \parallel R_2$, and the output drops less than about 10%. For 1%, you need about 100 times.

**The trade:** small resistors hold the output well but waste current, $V_{in} / (R_1 + R_2)$. Large ones save current but give a weak output.

**Example.** 12 V, $R_1$ = 10 kΩ, $R_2$ = 4.7 kΩ: 12 × 4.7 ÷ 14.7 = 3.84 V. With a 10 kΩ load, $R_2$ becomes 3.20 kΩ and the output is 2.91 V.

A **potentiometer** is one resistor with a sliding contact: a divider that you can turn.

**Common mistake:** using a divider as a power supply. The output changes with every change of load current. Dividers are for *signals*.
`,
  symbols: {
    'V_{in}': { name: 'Input voltage', unit: 'V', about: 'Across both resistors together.' },
    'V_{out}': { name: 'Output voltage', unit: 'V', about: 'From the middle point to ground.' },
    R_1: { name: 'Upper resistor', unit: 'Ω', about: 'From the input to the output.' },
    R_2: { name: 'Lower resistor', unit: 'Ω', about: 'From the output to ground. The output is the voltage across it.' },
    R_L: { name: 'Load', unit: 'Ω', about: 'What is connected to the output, in parallel with the lower resistor.' },
  },
  formulas: [
    {
      id: 'divider',
      title: 'Voltage divider without a load',
      tex: r`V_{out} = V_{in} \frac{R_2}{R_1 + R_2}`,
      terms: {
        'V_{out}': { min: 0, max: 24, value: 3.84 },
        'V_{in}': { min: 1, max: 24, value: 12 },
        R_1: { min: 100, max: 100000, value: 10000, log: true },
        R_2: { min: 100, max: 100000, value: 4700, log: true },
      },
      solve: {
        Vout: 'Vin * R2 / (R1 + R2)',
        Vin: 'Vout * (R1 + R2) / R2',
        R1: 'Vout < Vin ? R2 * (Vin - Vout) / Vout : 0/0',
        R2: 'Vout < Vin ? R1 * Vout / (Vin - Vout) : 0/0',
      },
      notice: 'Make both resistors ten times larger: the output stays the same. Only their ratio counts, as long as there is no load.',
    },
    {
      id: 'divider-with-load',
      title: 'The same divider with a load',
      tex: r`V_{out} = V_{in} \frac{R_2 \parallel R_L}{R_1 + R_2 \parallel R_L}`,
      terms: {
        'V_{out}': { min: 0, max: 24, value: 2.91 },
        'V_{in}': { min: 1, max: 24, value: 12 },
        R_1: { min: 100, max: 100000, value: 10000, log: true },
        R_2: { min: 100, max: 100000, value: 4700, log: true },
        R_L: { min: 100, max: 1e6, value: 10000, log: true },
      },
      solve: { Vout: 'Vin / (1 + R1 / R2 + R1 / RL)' },
      notice: r`Move $R_L$ from 1 MΩ down. The output holds for a long time, then it falls: that happens when $R_L$ comes near $R_1 \parallel R_2$.`,
    },
  ],
  schematic: divider('12 V', 'R1 10 kΩ', 'R2 4.7 kΩ'),
  exercises: [
    numeric({
      id: 'unloaded-output',
      reps: 3,
      vars: { v: [5, 9, 12], a: [4700, 10000, 22000], b: [2200, 3300, 6800] },
      prompt: () => r`Nothing is connected to the output. Find **Vout**.`,
      schematic: (v) => divider(`${v.v} V`, `R1 ${si(v.a, 'Ω')}`, `R2 ${si(v.b, 'Ω')}`),
      answer: (v) => (v.v * v.b) / (v.a + v.b), unit: 'V',
      hint: 'Which resistor is between the output and ground? What fraction of the total is it?',
      solution: (v) => r`$V_{out} = V_{in} \dfrac{R_2}{R_1 + R_2}$ = ${v.v} V × ${si(v.b, 'Ω')} ÷ ${si(v.a + v.b, 'Ω', 4)} = **${si((v.v * v.b) / (v.a + v.b), 'V')}**.`,
    }),
    {
      id: 'load-the-divider', kind: 'lab', lab: 'divider',
      prompt: 'Set up a divider without a load, then connect a load and make it smaller and smaller. Find out: how large must the load be, compared with the divider resistors, before you can forget about it?',
    },
    {
      id: 'draw-a-divider', kind: 'wire',
      prompt: 'Make **5 V** (within 3%) from the 12 V battery, with nothing connected to the output. Draw the divider, bring its output to the terminal **Vout**, and choose the values so that it wastes between 0.5 mA and 1.5 mA. S1 is closed and shows the current.',
      fixed: [
        { t: 'BAT', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'SW', id: 'S1', closed: true, a: [1, 0], b: [4, 0] }, { t: 'GND', at: [0, 6] }, { t: 'TERM', at: [9, 3], label: 'Vout' },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }],
      analysis: { type: 'dc' }, probes: [{ at: [9, 3], name: 'Vout' }],
      goals: [
        { text: 'Vout is 4.85 V to 5.15 V', measure: { v: [9, 3] }, min: 4.85, max: 5.15 },
        { text: 'Current through S1: 0.5 mA to 1.5 mA', measure: { i: 'S1' }, min: 0.0005, max: 0.0015 },
      ],
      solution: [
        { t: 'W', a: [4, 0], b: [6, 0] }, { t: 'R', id: 'R1', value: 6800, a: [6, 0], b: [6, 3] },
        { t: 'R', id: 'R2', value: 4700, a: [6, 3], b: [6, 6] }, { t: 'W', a: [6, 3], b: [9, 3] }, { t: 'W', a: [6, 6], b: [0, 6] },
      ],
      hint: 'The current gives you the total resistance: any value in a wide range is fine. The ratio of the two voltages gives you the ratio of the two resistors.',
    },
    {
      id: 'output-against-r2', kind: 'sketch',
      prompt: r`A divider has 10 V at the input and $R_1$ = 10 kΩ on top. Draw the output when $R_2$ (output to ground) goes from 0 Ω to 50 kΩ.`,
      x: { label: 'R2', min: 0, max: 50000, unit: 'Ω' }, y: { label: 'Output', min: 0, max: 10, unit: 'V' },
      handles: [0, 5000, 10000, 20000, 30000, 50000], target: (x) => (10 * x) / (x + 10000), tolerance: 0.4,
      hint: 'Three easy points: R2 = 0, R2 = R1, and R2 = twice R1. Is it a straight line?',
      why: 'The output rises quickly at first and then flattens, because R2 is also in the total below the fraction. At R2 = R1 it is one half, at 2 × R1 two thirds. It never reaches 10 V. A sensor used as R2 therefore gives a curve, not a line.',
    },
    numeric({
      id: 'find-r1',
      vars: { vin: [9, 12, 24], vout: [2.5, 3.3, 5], b: [3300, 10000] },
      prompt: (v) => r`You need ${v.vout} V from ${v.vin} V, with no load. R2 (output to ground) is ${si(v.b, 'Ω')}. What **resistance** must R1 have? Give the exact value, not the standard one.`,
      answer: (v) => (v.b * (v.vin - v.vout)) / v.vout, unit: 'Ω',
      hint: 'The same current flows in both resistors. You know the voltage and the resistance of R2, so you know that current.',
      solution: (v) => r`Current in R2: ${v.vout} V ÷ ${si(v.b, 'Ω')} = ${si(v.vout / v.b, 'A', 4)}. The same current is in R1.

Voltage across R1: ${v.vin} − ${v.vout} = ${si(v.vin - v.vout, 'V')}.

$R_1$ = ${si(v.vin - v.vout, 'V')} ÷ ${si(v.vout / v.b, 'A', 4)} = **${si((v.b * (v.vin - v.vout)) / v.vout, 'Ω')}**.`,
    }),
    {
      id: 'upside-down', kind: 'tap',
      prompt: r`Drawings are not always polite. Here **ground is at the top**. The output is at Vout. Tap every resistor that belongs to $R_2$ in the divider formula.`,
      parts: [
        { t: 'BAT', a: [0, 9], b: [0, 0], label: '12 V' }, { t: 'W', a: [0, 0], b: [9, 0] }, { t: 'GND', at: [9, 0] },
        { t: 'R', id: 'Ra', a: [5, 0], b: [5, 3] }, { t: 'R', id: 'Rb', a: [5, 3], b: [5, 6] }, { t: 'R', id: 'Rc', a: [5, 6], b: [5, 9] },
        { t: 'W', a: [5, 9], b: [0, 9] }, { t: 'W', a: [5, 6], b: [9, 6] }, { t: 'TERM', at: [9, 6], label: 'Vout' },
      ],
      answer: ['Ra', 'Rb'],
      wrong: { Rc: 'Rc is between the output and the plus side of the battery (look at the + sign). In the formula that is R1.' },
      hint: 'Up and down in the drawing mean nothing. Find ground, then follow the path from Vout to it.',
      why: 'R2 is everything between the output and ground: Ra and Rb in series. Rc goes to plus, so it is R1, although it is drawn at the bottom.',
    },
    numeric({
      id: 'loaded-output',
      vars: { v: [9, 12], a: [4700, 10000], b: [4700, 10000], l: [2200, 10000, 47000] },
      prompt: () => r`Now a load RL is connected. Find the **output voltage** with the load in place.`,
      schematic: (v) => divider(`${v.v} V`, `R1 ${si(v.a, 'Ω')}`, `R2 ${si(v.b, 'Ω')}`, `RL ${si(v.l, 'Ω')}`),
      answer: (v) => { const p = par(v.b, v.l); return (v.v * p) / (v.a + p) }, unit: 'V',
      hint: 'Two resistors go from the output to ground now. Combine them first.',
      solution: (v) => {
        const p = par(v.b, v.l)
        return r`$R_2 \parallel R_L$ = ${si(p, 'Ω', 4)}.

$V_{out}$ = ${v.v} V × ${si(p, 'Ω', 4)} ÷ ${si(v.a + p, 'Ω', 4)} = **${si((v.v * p) / (v.a + p), 'V')}**. Without the load it was ${si((v.v * v.b) / (v.a + v.b), 'V')}.`
      },
    }),
    {
      id: 'five-to-three', kind: 'circuit',
      prompt: 'A 5 V chip sends a signal to a 3.3 V chip. The divider must give **3.1 V to 3.4 V** when the signal is at 5 V. The 5 V supply can rise to 5.5 V, and then the input must not get more than **3.6 V**. The current must stay at 1 mA or less.',
      parts: [
        { t: 'V', id: 'V1', value: 5, a: [0, 0], b: [0, 6] }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'R1', value: 1000, a: [4, 0], b: [4, 3] }, { t: 'R', id: 'R2', value: 1000, a: [4, 3], b: [4, 6] },
        { t: 'W', a: [4, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [4, 3], b: [8, 3] }, { t: 'TERM', at: [8, 3], label: 'Vout' },
      ],
      adjust: [{ id: 'R1', min: 100, max: 100e3, e12: true }, { id: 'R2', min: 100, max: 100e3, e12: true }],
      analysis: { type: 'dc' }, probes: [{ at: [8, 3], name: 'Vout' }],
      goals: [
        { text: 'Signal at 5 V: Vout is 3.1 V to 3.4 V', measure: { v: [8, 3] }, when: { V1: 5 }, min: 3.1, max: 3.4 },
        { text: 'Signal at 5.5 V: Vout is at most 3.6 V', measure: { v: [8, 3] }, when: { V1: 5.5 }, max: 3.6 },
        { text: 'Current at 5 V: at most 1 mA', measure: { i: 'R1' }, when: { V1: 5 }, max: 0.001 },
      ],
      solution: { R1: 5600, R2: 10000 },
      hint: 'The strict condition is the one at 5.5 V. Which fraction R2 ÷ (R1 + R2) does it allow at most?',
    },
    numeric({
      id: 'knob-range',
      vars: { v: [5, 12], a: [4700, 10000], b: [2200, 3300] },
      prompt: (v) => r`A 10 kΩ potentiometer has a fixed resistor at each end, so that the knob cannot reach 0 V or the full supply. From top to bottom in series: ${v.v} V, ${si(v.a, 'Ω')}, the potentiometer, ${si(v.b, 'Ω')}, ground. What is the **highest voltage** at the sliding contact?`,
      answer: (v) => (v.v * (v.b + 10000)) / (v.a + v.b + 10000), unit: 'V',
      hint: 'The highest voltage is with the slider at the upper end. What is then between the slider and ground?',
      solution: (v) => r`At the upper end, the whole 10 kΩ is below the slider: $R_2$ = 10 kΩ + ${si(v.b, 'Ω')} = ${si(v.b + 10000, 'Ω')}.

$V$ = ${v.v} V × ${si(v.b + 10000, 'Ω')} ÷ ${si(v.a + v.b + 10000, 'Ω')} = **${si((v.v * (v.b + 10000)) / (v.a + v.b + 10000), 'V')}**.

At the lower end it is ${v.v} V × ${si(v.b, 'Ω')} ÷ ${si(v.a + v.b + 10000, 'Ω')} = ${si((v.v * v.b) / (v.a + v.b + 10000), 'V')}.`,
    }),
    {
      id: 'wrong-reading', kind: 'fault',
      prompt: 'This circuit measures a 12 V battery: a divider (R1, R2), then R3 and R4 in front of a chip input. The display shows nonsense. The battery is good, and R1 was measured outside the circuit: it is good too. Find the bad part.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 4], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', value: 10000, label: 'R1 10 kΩ', a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [8, 0] },
        { t: 'R', id: 'R2', value: 10000, a: [6, 0], b: [6, 4] }, { t: 'R', id: 'R3', value: 10000, a: [8, 0], b: [11, 0] },
        { t: 'W', a: [11, 0], b: [15, 0] }, { t: 'R', id: 'R4', value: 10000, a: [13, 0], b: [13, 4] },
        { t: 'TERM', at: [15, 0], label: 'input' }, { t: 'W', a: [13, 4], b: [0, 4] }, { t: 'GND', at: [0, 4] },
      ],
      faults: [
        { id: 'R2', how: 'open', why: 'The output of the first divider is far too high, but R3 and R4 still divide it correctly. Only R2 can pull that point down, and it does not. This fault is dangerous: the chip input gets much more than it should.' },
        { id: 'R2', how: 'short', why: 'The point between R1 and R2 is at 0 V, so the full 12 V is across R1. R1 carries current, and R2 has current but no voltage: it is shorted.' },
        { id: 'R3', how: 'open', why: 'There is a voltage before R3 and 0 V after it, and the point before R3 sits at exactly 6 V, as if nothing were connected. No current reaches R4: R3 is open.' },
        { id: 'R4', how: 'open', why: 'Both ends of R3 are at 6 V. That is half of 12 V, as if R1 and R2 were alone, so no current flows through R3 and R4: R4 is open. A shorted R3 would also give two equal voltages, but only 4 V, because R4 would still take current.' },
      ],
      hint: 'First calculate the healthy voltages: R2 has R3 + R4 in parallel. Then measure on both sides of R3.',
    },
    numeric({
      id: 'meter-as-load',
      reps: 3,
      vars: { v: [9, 12], r: [470e3, 1e6, 2.2e6], m: [1e6, 10e6] },
      prompt: (v) => r`A divider has two equal resistors of ${si(v.r, 'Ω')} on ${v.v} V. You measure its output with a voltmeter that has an input resistance of ${si(v.m, 'Ω')}. What **voltage** does the meter show?`,
      answer: (v) => (v.v * par(v.r, v.m)) / (v.r + par(v.r, v.m)), unit: 'V',
      hint: 'The meter is a resistor from the output to ground.',
      solution: (v) => {
        const p = par(v.r, v.m)
        return r`Lower part: ${si(v.r, 'Ω')} ∥ ${si(v.m, 'Ω')} = ${si(p, 'Ω', 4)}.

$V$ = ${v.v} V × ${si(p, 'Ω', 4)} ÷ ${si(v.r + p, 'Ω', 4)} = **${si((v.v * p) / (v.r + p), 'V')}**. Without the meter it is ${v.v / 2} V. The meter is not broken: it changes what it measures.`
      },
    }),
    {
      id: 'divider-in-simulator', kind: 'build', sim: 'voltdivide.txt',
      prompt: 'The simulator shows two dividers on a 10 V supply. The left one has two 10 kΩ resistors, the right one has four. See what a load does.',
      steps: [
        'Read the output of the left divider, then the three outputs of the right one.',
        'Predict the left output with a 10 kΩ load. Then draw a wire from the joint between the two left resistors into the free space on their left, and a 10 kΩ resistor down from the end of that wire.',
        'Join the lower end of the load with a wire to the lower end of the bottom resistor. Read the new output.',
        'Double-click the load and change it to 1 MΩ, then to 1 kΩ. Note each output.',
      ],
      checks: [
        { ask: 'Left output with the 10 kΩ load', unit: 'V', min: 3.3, max: 3.37, low: 'A lower output means a load below 10 kΩ. Double-click the load and check its value.', high: 'If it is still 5 V, one end of the load is open: the simulator marks it with a red dot. The free end of the short line beside the number is not a connection point, start at the joint between the resistors.' },
        { ask: 'Left output with the 1 kΩ load', unit: 'V', min: 0.82, max: 0.85, low: 'Check that the load is 1 kΩ and not 100 Ω or a wire.', high: 'About 3.3 V belongs to 10 kΩ, about 5 V to 1 MΩ. Set the load to 1k and read again.' },
        {
          ask: 'What happened to the output of the right divider when you loaded the left one?',
          options: [
            { text: 'It did not change', correct: true, why: 'Both dividers are connected to an ideal 10 V supply. It holds its voltage, so one branch does not feel the other.' },
            { text: 'It dropped by the same amount', why: 'The load is in parallel with one resistor of the left divider only. Look at the numbers on the right again.' },
            { text: 'It rose to balance the left one', why: 'Nothing balances here: each branch gets its own 10 V. Look at the numbers on the right again.' },
          ],
        },
      ],
      expect: 'Without a load: 5 V on the left, and 7.5 V, 5 V and 2.5 V on the right. With 10 kΩ the left output drops to 3.33 V, with 1 MΩ it is 4.98 V, with 1 kΩ only 0.83 V. A load of 100 times the divider resistors is almost invisible, a load of one tenth destroys the voltage.',
    },
    numeric({
      id: 'weakest-allowed-source',
      vars: { rl: [10e3, 47e3, 100e3, 1e6], d: [2, 5, 10] },
      prompt: (v) => r`A chip input has a resistance of ${si(v.rl, 'Ω')}. Connecting it may lower the divider output by at most ${v.d}%. What is the largest **source resistance** ($R_1 \parallel R_2$) that you may use?`,
      answer: (v) => (v.rl * v.d) / (100 - v.d), unit: 'Ω',
      tolerance: 0.01,
      hint: 'The source resistance and the input are themselves a divider. The input must keep the rest of the voltage.',
      solution: (v) => r`The source resistance takes ${v.d}% of the voltage and the input keeps ${100 - v.d}%. In series, resistances share like voltages:

$R_1 \parallel R_2$ = ${si(v.rl, 'Ω')} × ${v.d} ÷ ${100 - v.d} = **${si((v.rl * v.d) / (100 - v.d), 'Ω')}**.`,
    }),
    {
      id: 'sensor-in-a-divider', kind: 'circuit',
      prompt: 'RS is a temperature sensor: **10 kΩ** when cold and **1 kΩ** when hot. Choose R1 so that the output uses a wide range: at least **3.7 V** when cold and at most **1.3 V** when hot. Try a very small and a very large R1 first and see what goes wrong.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], value: 5, label: '5 V' }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'R1', value: 10000, a: [4, 0], b: [4, 3] }, { t: 'R', id: 'RS', value: 4700, a: [4, 3], b: [4, 6] },
        { t: 'W', a: [4, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [4, 3], b: [8, 3] }, { t: 'TERM', at: [8, 3], label: 'Vout' },
      ],
      adjust: [{ id: 'R1', min: 100, max: 100e3, e12: true }],
      analysis: { type: 'dc' }, probes: [{ at: [8, 3], name: 'Vout' }],
      goals: [
        { text: 'Cold (RS = 10 kΩ): at least 3.7 V', measure: { v: [8, 3] }, when: { RS: 10000 }, min: 3.7 },
        { text: 'Hot (RS = 1 kΩ): at most 1.3 V', measure: { v: [8, 3] }, when: { RS: 1000 }, max: 1.3 },
      ],
      solution: { R1: 3300 },
      hint: 'Each goal gives one limit for R1. The best value lies between the smallest and the largest sensor resistance.',
    },
    {
      id: 'hold-the-output', kind: 'circuit',
      prompt: 'The load RL changes between **100 kΩ** and **2.2 kΩ**. The output must stay between **4.5 V and 5.4 V** all the time, and the supply may give at most **20 mA**. Find standard values for R1 and R2. When it works, compare the current you waste with the current the load gets.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'R1', value: 4700, a: [4, 0], b: [4, 3] }, { t: 'R', id: 'R2', value: 3300, a: [4, 3], b: [4, 6] },
        { t: 'W', a: [4, 3], b: [8, 3] }, { t: 'R', id: 'RL', value: 100e3, a: [8, 3], b: [8, 6] },
        { t: 'W', a: [8, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
      ],
      adjust: [{ id: 'R1', min: 100, max: 100e3, e12: true }, { id: 'R2', min: 100, max: 100e3, e12: true }],
      analysis: { type: 'dc' }, probes: [{ at: [6, 3], name: 'Vout' }],
      goals: [
        { text: 'RL = 100 kΩ: at most 5.4 V', measure: { v: [6, 3] }, when: { RL: 100e3 }, max: 5.4 },
        { text: 'RL = 2.2 kΩ: at least 4.5 V', measure: { v: [6, 3] }, when: { RL: 2200 }, min: 4.5 },
        { text: 'RL = 2.2 kΩ: supply current at most 20 mA', measure: { i: 'R1' }, when: { RL: 2200 }, max: 0.02 },
      ],
      solution: { R1: 470, R2: 330 },
      hint: 'Keep the ratio near 5 V and make both resistors smaller together. How large may R1 ∥ R2 be so that a 2.2 kΩ load costs less than about 10%?',
    },
    {
      id: 'two-references', kind: 'wire',
      prompt: 'A circuit that watches a voltage needs two limits: **VH = 5.0 V** and **VL = 2.5 V**, both within 3%. Make them from 12 V with a single chain of three resistors, and waste 1 mA or less.',
      fixed: [
        { t: 'V', a: [0, 0], b: [0, 9], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'SW', id: 'S1', closed: true, a: [1, 0], b: [4, 0] }, { t: 'GND', at: [0, 9] },
        { t: 'TERM', at: [9, 3], label: 'VH' }, { t: 'TERM', at: [9, 6], label: 'VL' },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }, { t: 'R', id: 'R3' }],
      analysis: { type: 'dc' }, probes: [{ at: [9, 3], name: 'VH' }, { at: [9, 6], name: 'VL' }],
      goals: [
        { text: 'VH is 4.85 V to 5.15 V', measure: { v: [9, 3] }, min: 4.85, max: 5.15 },
        { text: 'VL is 2.425 V to 2.575 V', measure: { v: [9, 6] }, min: 2.425, max: 2.575 },
        { text: 'Current through S1 at most 1 mA', measure: { i: 'S1' }, max: 0.001 },
      ],
      solution: [
        { t: 'W', a: [4, 0], b: [6, 0] }, { t: 'R', id: 'R1', value: 27000, a: [6, 0], b: [6, 3] },
        { t: 'R', id: 'R2', value: 10000, a: [6, 3], b: [6, 6] }, { t: 'R', id: 'R3', value: 10000, a: [6, 6], b: [6, 9] },
        { t: 'W', a: [6, 3], b: [9, 3] }, { t: 'W', a: [6, 6], b: [9, 6] }, { t: 'W', a: [6, 9], b: [0, 9] },
      ],
      hint: 'The same current flows through all three. How many volts does each one take? Their resistances have the same ratio as these voltages.',
    },
    {
      id: 'battery-monitor', kind: 'choice',
      prompt: 'A microcontroller input must measure a car battery of up to **14.4 V**. The input allows 3.3 V at most and needs a source resistance of 10 kΩ or less. The divider is always connected, so it should waste less than 1 mA. Which pair (R1 on top, R2 to ground) do you choose?',
      hint: 'Check three things for each pair: the highest output, the source resistance and the current.',
      options: [
        { text: 'R1 = 47 kΩ, R2 = 12 kΩ', correct: true, why: 'Output: 14.4 × 12 ÷ 59 = 2.93 V, safe with some margin. Source resistance: 47 ∥ 12 = 9.6 kΩ. Current: 14.4 V ÷ 59 kΩ = 0.24 mA. All three pass.' },
        { text: 'R1 = 33 kΩ, R2 = 12 kΩ', why: 'Output: 14.4 × 12 ÷ 45 = 3.84 V, over the 3.3 V limit. It looks right at 12 V (3.2 V), but a charging battery reaches 14.4 V.' },
        { text: 'R1 = 100 kΩ, R2 = 22 kΩ', why: 'The output (2.60 V) is safe, but the source resistance is 100 ∥ 22 = 18 kΩ. The input would not get a correct reading.' },
        { text: 'R1 = 470 Ω, R2 = 120 Ω', why: 'The ratio is right, but the current is 14.4 V ÷ 590 Ω = 24 mA all day. It drains the battery, and R1 turns 0.28 W into heat.' },
      ],
    },
  ],
} satisfies Lesson as Lesson

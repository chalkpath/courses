import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw
const par = (a: number, b: number) => (a * b) / (a + b)

const equivalent: Part[] = [
  { t: 'V', a: [0, 0], b: [0, 4], label: 'Vth' }, { t: 'W', a: [0, 0], b: [2, 0] },
  { t: 'R', a: [2, 0], b: [5, 0], label: 'Rth' }, { t: 'W', a: [5, 0], b: [8, 0] },
  { t: 'TERM', at: [8, 0], label: 'A' }, { t: 'W', a: [0, 4], b: [8, 4] }, { t: 'TERM', at: [8, 4], label: 'B' },
]

export default {
  id: 'thevenin',
  title: 'Thévenin, Norton and maximum power',
  goal: 'After this you can replace any two-terminal circuit of sources and resistors with one source and one resistor, on paper and by measurement.',
  videos: [
    { id: 'vT92Sdb1Q0g', focus: 'The steps to find a Thévenin equivalent, two worked examples and a check in a simulator.' },
    { id: 'AQK7RyecVW0', focus: 'Real voltage and current sources, and how the Thévenin and Norton models describe them.' },
    { id: 'U85eA3-suiQ', focus: 'Proof that a load receives the most power when its resistance equals the source resistance.' },
    { id: 'C5kr0uDR_so', focus: 'Source transformation: change between the two models to simplify a circuit step by step.', optional: true },
    { id: 'fHoHYEZnVIg', focus: 'Power and efficiency: why maximum power is often not what you want.', optional: true },
  ],
  notes: r`
**Seen from two terminals, any network of sources and resistors behaves like one voltage source with one series resistor.**

**Find it on paper**
1. Remove the load.
2. $V_{th}$ (volts) is the open-circuit voltage between the terminals.
3. $R_{th}$ (ohms) is the resistance seen into the terminals with all independent (fixed-value) sources set to zero: a voltage source becomes a **wire**, a current source becomes an **open gap**.

**Norton** is the same thing drawn as a current source $I_N$ in parallel with the same resistance. $I_N$ is the current in a short circuit across the terminals:

$$I_N = \frac{V_{th}}{R_{th}}$$

**With a load** $R_L$: $V_L = V_{th} \dfrac{R_L}{R_{th} + R_L}$.

::formula[loaded-source]

**By measurement:** measure $V_{oc}$ with no load, then $V_L$ with a known load. $R_{th} = R_L (V_{oc} - V_L) / V_L$. Do not short a real battery or supply to find $I_N$.

**Maximum power** goes to the load when $R_L = R_{th}$:

$$P_{max} = \frac{V_{th}^2}{4 R_{th}}$$

::formula[power-in-load]

Then the efficiency (load power ÷ total power) is only 50%. For signals and supplies you normally want $R_L$ much larger than $R_{th}$.

**Example.** 12 V, 1 kΩ, 2.2 kΩ to ground: $V_{th}$ = 8.25 V, $R_{th}$ = 1 ∥ 2.2 = 688 Ω.

**Common mistake:** finding $R_{th}$ with the voltage source left in place, or replaced by an open gap.
`,
  symbols: {
    'V_{th}': { name: 'Thévenin voltage', unit: 'V', about: 'What you measure between the terminals with nothing connected.' },
    'R_{th}': { name: 'Thévenin resistance', unit: 'Ω', about: 'What you see from the terminals into the circuit when all sources are set to zero.' },
    'V_{oc}': { name: 'Open-circuit voltage', unit: 'V', about: 'Measured with nothing connected. It is the Thévenin voltage.' },
    V_L: { name: 'Voltage across the load', unit: 'V' },
    I_L: { name: 'Current in the load', unit: 'A' },
    I_N: { name: 'Norton current', unit: 'A', about: 'The current in a wire from one terminal to the other.' },
    P: { name: 'Power in the load', unit: 'W' },
    'P_{max}': { name: 'Largest power in the load', unit: 'W' },
  },
  formulas: [
    {
      id: 'loaded-source',
      title: 'A source with a load',
      tex: r`V_L = V_{th} \frac{R_L}{R_{th} + R_L}`,
      terms: {
        V_L: { min: 0, max: 24, value: 4.89 },
        'V_{th}': { min: 1, max: 24, value: 8.25 },
        'R_{th}': { min: 1, max: 10000, value: 688, log: true },
        R_L: { min: 1, max: 100000, value: 1000, log: true },
      },
      solve: {
        VL: 'Vth * RL / (Rth + RL)',
        Vth: 'VL * (Rth + RL) / RL',
        Rth: 'VL < Vth ? RL * (Vth - VL) / VL : 0/0',
        RL: 'VL < Vth ? Rth * VL / (Vth - VL) : 0/0',
      },
      notice: r`Calculate $R_{th}$ from the other three: this is how you measure the inside of a source without opening it.`,
    },
    {
      id: 'power-in-load',
      title: 'Power in the load',
      tex: r`P = \frac{V_{th}^2 R_L}{(R_{th} + R_L)^2}`,
      terms: {
        P: { min: 1e-4, max: 100, value: 0.5, log: true },
        'V_{th}': { min: 1, max: 24, value: 10 },
        'R_{th}': { min: 1, max: 10000, value: 50, log: true },
        R_L: { min: 1, max: 100000, value: 50, log: true },
      },
      solve: { P: 'Vth^2 * RL / (Rth + RL)^2' },
      notice: r`Move $R_L$ up and down from $R_{th}$: the power falls on both sides.`,
    },
  ],
  schematic: equivalent,
  exercises: [
    {
      id: 'set-source-to-zero', kind: 'choice',
      prompt: 'You look into terminals A and B with the load removed. What is **Rth**?',
      schematic: [
        { t: 'V', a: [0, 0], b: [0, 4], label: '12 V' }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', a: [2, 0], b: [5, 0], label: 'R1 6 kΩ' }, { t: 'W', a: [5, 0], b: [10, 0] },
        { t: 'DOT', at: [7, 0] }, { t: 'R', a: [7, 0], b: [7, 4], label: 'R2 3 kΩ' }, { t: 'DOT', at: [7, 4] },
        { t: 'TERM', at: [10, 0], label: 'A' }, { t: 'W', a: [0, 4], b: [10, 4] }, { t: 'TERM', at: [10, 4], label: 'B' },
      ],
      options: [
        { text: '2 kΩ: R1 and R2 are in parallel', correct: true, why: 'With the source replaced by a wire, R1 goes from A to B just like R2. 6 ∥ 3 = 2 kΩ.' },
        { text: '9 kΩ: R1 and R2 are in series', why: 'They are in series for the source, but not when you look in from A and B. From A, current can go through either one to reach B.' },
        { text: '3 kΩ: only R2 connects A to B', why: 'This happens if you replace the voltage source by an open gap. A source of 0 V is a wire, so R1 also connects A to B.' },
        { text: '6 kΩ: only R1 is before the output', why: 'R1 alone ignores the path through R2. Every path from A to B counts.' },
      ],
    },
    numeric({
      id: 'rth-of-a-divider',
      reps: 3,
      vars: { v: [5, 12], r1: [1000, 4700, 10000], r2: [2200, 3300, 6800] },
      prompt: () => r`Find the Thévenin **resistance** between A and B.`,
      schematic: (v) => [
        { t: 'V', a: [0, 0], b: [0, 4], label: `${v.v} V` }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', a: [2, 0], b: [5, 0], label: `R1 ${si(v.r1, 'Ω')}` }, { t: 'W', a: [5, 0], b: [10, 0] },
        { t: 'R', a: [7, 0], b: [7, 4], label: `R2 ${si(v.r2, 'Ω')}` },
        { t: 'TERM', at: [10, 0], label: 'A' }, { t: 'W', a: [0, 4], b: [10, 4] }, { t: 'TERM', at: [10, 4], label: 'B' },
      ],
      answer: (v) => par(v.r1, v.r2), unit: 'Ω',
      hint: 'Set the source to zero and redraw the circuit as you see it from A.',
      solution: (v) => r`The source becomes a wire. From A, both resistors lead to B: $R_{th}$ = ${si(v.r1, 'Ω')} ∥ ${si(v.r2, 'Ω')} = **${si(par(v.r1, v.r2), 'Ω')}**.

The other half of the model: $V_{th}$ = ${v.v} V × ${si(v.r2, 'Ω')} ÷ ${si(v.r1 + v.r2, 'Ω', 4)} = ${si((v.v * v.r2) / (v.r1 + v.r2), 'V')}. The supply voltage changes $V_{th}$ but never $R_{th}$.`,
    }),
    {
      id: 'source-line', kind: 'sketch',
      prompt: 'An unknown supply shows 9 V with nothing connected and 6 V when it gives 20 mA. Draw its **output voltage** against the current that you take from it.',
      x: { label: 'Current', min: 0, max: 0.06, unit: 'A' }, y: { label: 'Output voltage', min: 0, max: 10, unit: 'V' },
      handles: [0, 0.01, 0.02, 0.03, 0.045, 0.06], target: (i) => 9 - 150 * i, tolerance: 0.4,
      hint: 'How many volts are lost for every 10 mA?',
      why: r`Every 10 mA cost 1.5 V, so $R_{th}$ = 3 V ÷ 20 mA = 150 Ω. This line is the whole Thévenin model in one picture: it starts at $V_{th}$ = 9 V, its slope is $-R_{th}$, and it ends at 0 V with the Norton current of 60 mA.`,
    },
    numeric({
      id: 'battery-resistance',
      vars: { voc: [9.2, 9.4, 9.6], vl: [8.3, 8.6, 8.9], rl: [47, 100] },
      prompt: (v) => r`A 9 V battery reads ${v.voc} V with nothing connected. With a ${v.rl} Ω load it reads ${v.vl} V. What is its internal (Thévenin) **resistance**?`,
      answer: (v) => (v.rl * (v.voc - v.vl)) / v.vl, unit: 'Ω',
      hint: 'How many volts got lost inside the battery, and what current was flowing?',
      solution: (v) => r`Current: ${v.vl} V ÷ ${v.rl} Ω = ${si(v.vl / v.rl, 'A', 4)}.

Lost inside: ${v.voc} − ${v.vl} = ${si(v.voc - v.vl, 'V')}.

$R_{th}$ = ${si(v.voc - v.vl, 'V')} ÷ ${si(v.vl / v.rl, 'A', 4)} = **${si((v.rl * (v.voc - v.vl)) / v.vl, 'Ω')}**. This value rises as the battery gets old, so it is a good test of battery health.`,
    }),
    {
      id: 'copy-the-black-box', kind: 'circuit',
      prompt: 'A black box has two terminals. With a 1 kΩ load it gives **4.46 V**, with a 330 Ω load it gives **2.45 V**. You cannot open it, and you have no reading without a load. Set VT and RT so that this model behaves like the box. You can calculate both exactly.',
      parts: [
        { t: 'V', id: 'VT', value: 5, a: [0, 0], b: [0, 4] }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', id: 'RT', value: 200, a: [2, 0], b: [5, 0] }, { t: 'W', a: [5, 0], b: [9, 0] },
        { t: 'R', id: 'RL', value: 1000, a: [9, 0], b: [9, 4] }, { t: 'W', a: [9, 4], b: [0, 4] }, { t: 'GND', at: [0, 4] },
      ],
      adjust: [{ id: 'VT', min: 1, max: 15, step: 0.1 }, { id: 'RT', min: 50, max: 2000, step: 10 }],
      analysis: { type: 'dc' }, probes: [{ at: [7, 0], name: 'A' }],
      goals: [
        { text: 'RL = 1 kΩ: 4.42 V to 4.50 V', measure: { v: [7, 0] }, when: { RL: 1000 }, min: 4.42, max: 4.5 },
        { text: 'RL = 330 Ω: 2.42 V to 2.48 V', measure: { v: [7, 0] }, when: { RL: 330 }, min: 2.42, max: 2.48 },
      ],
      solution: { VT: 7.5, RT: 680 },
      hint: 'Calculate the load current in both cases. The current rose and the voltage fell: the ratio of the two changes is the resistance inside the box.',
    },
    numeric({
      id: 'norton-current',
      vars: { v: [10, 12, 24], r1: [1000, 2200], r2: [1500, 3300], r3: [470, 1000] },
      prompt: () => r`Find the **Norton current** between A and B: the current that would flow in a wire from A to B.`,
      schematic: (v) => [
        { t: 'V', a: [0, 0], b: [0, 4], label: `${v.v} V` }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', a: [2, 0], b: [5, 0], label: `R1 ${si(v.r1, 'Ω')}` }, { t: 'W', a: [5, 0], b: [8, 0] },
        { t: 'DOT', at: [6, 0] }, { t: 'R', a: [6, 0], b: [6, 4], label: `R2 ${si(v.r2, 'Ω')}` }, { t: 'DOT', at: [6, 4] },
        { t: 'R', a: [8, 0], b: [11, 0], label: `R3 ${si(v.r3, 'Ω')}` }, { t: 'W', a: [11, 0], b: [13, 0] },
        { t: 'TERM', at: [13, 0], label: 'A' }, { t: 'W', a: [0, 4], b: [13, 4] }, { t: 'TERM', at: [13, 4], label: 'B' },
      ],
      answer: (v) => (v.v * v.r2) / (v.r1 + v.r2) / (par(v.r1, v.r2) + v.r3), unit: 'A',
      hint: 'Find Vth and Rth first. With nothing connected to A, does any current flow in R3?',
      solution: (v) => {
        const vth = (v.v * v.r2) / (v.r1 + v.r2), rth = par(v.r1, v.r2) + v.r3
        return r`Open terminals: no current in R3, so no voltage across it. $V_{th}$ = ${v.v} V × ${si(v.r2, 'Ω')} ÷ ${si(v.r1 + v.r2, 'Ω', 4)} = ${si(vth, 'V', 4)}.

Source replaced by a wire: $R_{th} = R_3 + (R_1 \parallel R_2)$ = ${si(v.r3, 'Ω')} + ${si(par(v.r1, v.r2), 'Ω', 4)} = ${si(rth, 'Ω', 4)}.

$I_N = V_{th} / R_{th}$ = **${si(vth / rth, 'A')}**.`
      },
    }),
    {
      id: 'draw-the-norton-twin', kind: 'wire',
      prompt: 'A source of **12 V in series with 1.5 kΩ** feeds the load RL. Build its Norton twin: draw the current source I1 and a resistor RN, and choose RN. RL must not notice any difference, at any load.',
      fixed: [
        { t: 'R', id: 'RL', value: 1000, a: [9, 0], b: [9, 6] }, { t: 'GND', at: [9, 6] },
        { t: 'W', a: [9, 0], b: [9, -1] }, { t: 'TERM', at: [9, -1], label: 'A' },
      ],
      palette: [{ t: 'I', id: 'I1', value: 0.008 }, { t: 'R', id: 'RN' }],
      analysis: { type: 'dc' }, probes: [{ at: [9, -1], name: 'A' }],
      goals: [
        { text: 'RL = 1 kΩ: 4.8 V, like the original', measure: { v: [9, -1] }, when: { RL: 1000 }, min: 4.75, max: 4.85 },
        { text: 'RL = 4.7 kΩ: 9.1 V, like the original', measure: { v: [9, -1] }, when: { RL: 4700 }, min: 9, max: 9.2 },
      ],
      solution: [
        { t: 'I', id: 'I1', value: 0.008, a: [1, 6], b: [1, 0] }, { t: 'R', id: 'RN', value: 1500, a: [5, 0], b: [5, 6] },
        { t: 'W', a: [1, 0], b: [9, 0] }, { t: 'W', a: [1, 6], b: [9, 6] },
      ],
      hint: 'In the Norton model the resistor is beside the source, not in line with it. The arrow of the source must push current into A.',
    },
    {
      id: 'makes-no-difference', kind: 'tap',
      prompt: r`Two of these resistors have **no influence at all** on what you see between A and B: neither on $V_{th}$ nor on $R_{th}$. Tap both. (V1 and I1 are ideal sources.)`,
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], label: 'V1' }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'R1', a: [3, 0], b: [3, 6] }, { t: 'R', id: 'R2', a: [4, 0], b: [7, 0] }, { t: 'W', a: [7, 0], b: [16, 0] },
        { t: 'R', id: 'R3', a: [9, 0], b: [9, 6] }, { t: 'R', id: 'R4', a: [13, 0], b: [13, 3] }, { t: 'I', a: [13, 6], b: [13, 3], label: 'I1' },
        { t: 'TERM', at: [16, 0], label: 'A' }, { t: 'W', a: [0, 6], b: [16, 6] }, { t: 'TERM', at: [16, 6], label: 'B' },
      ],
      answer: ['R1', 'R4'],
      wrong: {
        R2: 'With V1 set to zero, R2 is a path from A to B. It counts for the resistance and for the voltage.',
        R3: 'R3 goes directly from A to B. It counts for the resistance and for the voltage.',
      },
      hint: 'Set both sources to zero: V1 becomes a wire, I1 becomes a gap. Which resistors can then still carry current from A to B?',
      why: 'V1 holds its voltage whatever R1 takes, and with V1 as a wire R1 is bridged. I1 pushes its current whatever is in series with it, and with I1 as a gap R4 leads nowhere. Both only make the sources work harder.',
    },
    numeric({
      id: 'two-source-load',
      vars: { v1: [9, 12], v2: [3.3, 5], r1: [1000, 2200], r2: [1000, 4700], rl: [470, 1000] },
      prompt: () => r`Replace everything except RL by its Thévenin equivalent. Then find the **current in RL**.`,
      schematic: (v) => [
        { t: 'V', a: [0, 0], b: [0, 4], label: `V1 ${v.v1} V` }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', a: [1, 0], b: [4, 0], label: `R1 ${si(v.r1, 'Ω')}` }, { t: 'W', a: [4, 0], b: [6, 0] },
        { t: 'R', a: [6, 0], b: [9, 0], label: `R2 ${si(v.r2, 'Ω')}` }, { t: 'W', a: [9, 0], b: [11, 0] },
        { t: 'V', a: [11, 0], b: [11, 4], label: `V2 ${v.v2} V` }, { t: 'W', a: [11, 4], b: [0, 4] },
        { t: 'DOT', at: [5, 0] }, { t: 'R', a: [5, 0], b: [5, 4], label: `RL ${si(v.rl, 'Ω')}` }, { t: 'DOT', at: [5, 4] },
      ],
      answer: (v) => (v.v1 * v.r2 + v.v2 * v.r1) / (v.r1 + v.r2) / (par(v.r1, v.r2) + v.rl), unit: 'A',
      hint: 'With RL removed, one loop is left. Find its current, then the voltage at the point where RL was.',
      solution: (v) => {
        const i = (v.v1 - v.v2) / (v.r1 + v.r2), vth = v.v1 - i * v.r1, rth = par(v.r1, v.r2)
        return r`Remove RL. Loop current: (${v.v1} − ${v.v2}) V ÷ ${si(v.r1 + v.r2, 'Ω', 4)} = ${si(i, 'A', 4)}.

$V_{th}$ = ${v.v1} V − ${si(i, 'A', 4)} × ${si(v.r1, 'Ω')} = ${si(vth, 'V', 4)}.

Both sources replaced by wires: $R_{th} = R_1 \parallel R_2$ = ${si(rth, 'Ω', 4)}.

$I_L$ = ${si(vth, 'V', 4)} ÷ (${si(rth, 'Ω', 4)} + ${si(v.rl, 'Ω')}) = **${si(vth / (rth + v.rl), 'A')}**.`
      },
    }),
    {
      id: 'power-against-load', kind: 'sketch',
      prompt: r`A source has $V_{th}$ = 10 V and $R_{th}$ = 50 Ω. Draw the **power in the load** when the load goes from 5 Ω to 500 Ω. The resistance axis is logarithmic: every step to the right multiplies.`,
      x: { label: 'Load', min: 5, max: 500, log: true, unit: 'Ω' }, y: { label: 'Load power', min: 0, max: 0.7, unit: 'W' },
      handles: [5, 15, 50, 150, 500], target: (x) => (100 * x) / (x + 50) ** 2, tolerance: 0.03,
      hint: 'Calculate 50 Ω first, then 5 Ω and 500 Ω. Find the current from the total resistance.',
      why: 'The top is 0.5 W at 50 Ω. A small load gets much current but little voltage, a large one much voltage but little current: 5 Ω and 500 Ω both get only 0.165 W. The top is flat: a load that is 20% wrong costs almost nothing.',
    },
    numeric({
      id: 'most-power',
      vars: { vth: [5, 9, 12], rth: [50, 120, 600] },
      prompt: (v) => r`A source has $V_{th}$ = ${v.vth} V and $R_{th}$ = ${v.rth} Ω. You may connect any load resistor. What is the **largest power** a load can receive?`,
      answer: (v) => v.vth ** 2 / (4 * v.rth), unit: 'W',
      hint: 'Which load gets the most? What is its voltage then?',
      solution: (v) => r`Best load: $R_L = R_{th}$ = ${v.rth} Ω. It gets half of the voltage: ${v.vth / 2} V.

$P$ = (${v.vth / 2} V)² ÷ ${v.rth} Ω = **${si(v.vth ** 2 / (4 * v.rth), 'W')}**. The same power is lost inside the source.`,
    }),
    {
      id: 'swap-the-circuit', kind: 'build', sim: 'blank',
      prompt: 'Show that a load cannot tell a circuit from its Thévenin equivalent. Circuit: 12 V, R1 = 1 kΩ in series, R2 = 2.2 kΩ to ground, output across R2. Find Vth and Rth on paper first.',
      steps: [
        'Build the original circuit and read its output voltage with no load.',
        'Connect a 1 kΩ load across the output. Note its voltage and current.',
        'Beside it, build one source with your Vth and one series resistor with your Rth, and give it a 1 kΩ load too.',
        'Compare the two loads. Then change both loads to 220 Ω and compare again.',
        'Compare the current that each *source* gives. Is that also equal?',
      ],
      checks: [
        { ask: 'Voltage across the 1 kΩ load of the **original** circuit', unit: 'V', min: 4.85, max: 4.93, low: 'If it is 2.86 V, the load is in series with R1 and R2 instead of in parallel with R2. If it is 2 V, the load is already 220 Ω.', high: 'If it is 8.25 V, the load is not connected at one end. If it is 6 V, R2 is missing.' },
        { ask: 'Voltage across the 220 Ω load of your **equivalent**', unit: 'V', min: 1.98, max: 2.02, low: 'If it is about 0.5 V, you put R1 and R2 in series for Rth (3.2 kΩ). They are in parallel when you look in from the output.', high: 'If it is about 2.9 V, you used 12 V as Vth. If it is 4.89 V, the load is still 1 kΩ.' },
        {
          ask: 'What about the currents of the two sources?',
          options: [
            { text: 'They are different, although the loads agree', correct: true, why: 'With 1 kΩ, the 12 V source gives 7.11 mA because it also feeds R2. The equivalent gives only the load current, 4.89 mA.' },
            { text: 'They are equal, because the circuits are equal', why: 'They are equal only for what is connected to the terminals. Read the current of each voltage source again.' },
            { text: 'The equivalent gives more, because Rth is smaller', why: 'Its resistance is smaller, but its voltage is smaller too, and it does not feed R2. Read both sources again.' },
          ],
        },
      ],
      expect: 'Vth = 8.25 V and Rth = 687.5 Ω. With 1 kΩ both loads show 4.89 V and 4.89 mA. With 220 Ω both show 2.00 V and 9.09 mA. The source currents are not equal (7.11 mA against 4.89 mA at 1 kΩ): the equivalent is true only outside the terminals, so never use it for the heat inside the original circuit.',
    },
    numeric({
      id: 'heaviest-load',
      vars: { v: [5, 9, 12], rth: [100, 470, 1000], keep: [90, 95] },
      prompt: (v) => r`A source has $V_{th}$ = ${v.v} V and $R_{th}$ = ${si(v.rth, 'Ω')}. Under load, at least ${v.keep}% of the voltage must remain. What is the smallest load **resistance** that you may connect?`,
      answer: (v) => (v.rth * v.keep) / (100 - v.keep), unit: 'Ω',
      hint: 'How many percent are lost in the source? The two resistances share the voltage in the same ratio.',
      solution: (v) => r`The load keeps ${v.keep}% and the source loses ${100 - v.keep}%, so $R_L / R_{th}$ = ${v.keep} ÷ ${100 - v.keep} = ${v.keep / (100 - v.keep)}.

$R_L$ = ${v.keep / (100 - v.keep)} × ${si(v.rth, 'Ω')} = **${si((v.rth * v.keep) / (100 - v.keep), 'Ω')}**. The voltage of the source does not matter.`,
    }),
    {
      id: 'weak-under-load', kind: 'fault',
      prompt: 'A 12 V heater (RL) is on a long cable with a connector. Without the heater, 12 V arrive at the end. With the heater on, something is wrong. So the **source resistance** seen by the heater has changed. In the drawing: fuse F1, cable R1, connector RC, return cable R2. The supply is good. Measure the drop across each part under load.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'FUSE', id: 'F1', value: 0.2, a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [5, 0] },
        { t: 'R', id: 'R1', value: 0.2, a: [5, 0], b: [8, 0] }, { t: 'W', a: [8, 0], b: [9, 0] },
        { t: 'R', id: 'RC', value: 0.1, a: [9, 0], b: [12, 0] }, { t: 'W', a: [12, 0], b: [13, 0] },
        { t: 'R', id: 'RL', value: 10, a: [13, 0], b: [13, 6] }, { t: 'W', a: [13, 6], b: [9, 6] },
        { t: 'R', id: 'R2', value: 0.2, a: [9, 6], b: [6, 6] }, { t: 'W', a: [6, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
      ],
      faults: [
        { id: 'RC', how: 'value', value: 2, why: 'A connector of 0.1 Ω should lose about 0.1 V here, but it loses almost 2 V and gets hot. A dirty or loose contact is one of the most common faults in machines. Without a load it looks perfect, because no current means no drop.' },
        { id: 'R2', how: 'value', value: 3.3, why: 'The lower end of the heater is not near 0 V but almost 3 V above ground: the return cable has too much resistance. Many people measure only the plus side and never find this one.' },
        { id: 'F1', how: 'open', why: 'The 12 V stop at the fuse: everything after it is at 0 V. (If 12 V really arrived without the heater, the fuse melted when the heater was switched on.)' },
      ],
      hint: 'About 1.1 A should flow, so every good 0.2 Ω loses about 0.2 V. Put the red lead before a part and the black lead after it.',
    },
    numeric({
      id: 'meter-across-the-bridge',
      vars: { v: [5, 10], r2: [1200, 1500], r4: [820, 1000], rm: [100, 1000] },
      prompt: () => r`Find the **current through the meter RM** from A to B. Do not write node equations: take RM out and replace the rest by its Thévenin equivalent.`,
      schematic: (v) => [
        { t: 'V', a: [0, 0], b: [0, 6], label: `${v.v} V` }, { t: 'W', a: [0, 0], b: [12, 0] },
        { t: 'R', a: [5, 0], b: [5, 3], label: 'R1 1 kΩ' }, { t: 'R', a: [5, 3], b: [5, 6], label: `R2 ${si(v.r2, 'Ω')}` },
        { t: 'R', a: [12, 0], b: [12, 3], label: 'R3 1 kΩ' }, { t: 'R', a: [12, 3], b: [12, 6], label: `R4 ${si(v.r4, 'Ω')}` },
        { t: 'W', a: [5, 3], b: [8, 3] }, { t: 'R', a: [8, 3], b: [11, 3], label: `RM ${si(v.rm, 'Ω')}` }, { t: 'W', a: [11, 3], b: [12, 3] },
        { t: 'W', a: [5, 3], b: [4, 3] }, { t: 'TERM', at: [4, 3], label: 'A' }, { t: 'W', a: [12, 3], b: [13, 3] }, { t: 'TERM', at: [13, 3], label: 'B' },
        { t: 'W', a: [12, 6], b: [0, 6] },
      ],
      answer: (v) => (v.v * (v.r2 / (1000 + v.r2) - v.r4 / (1000 + v.r4))) / (par(1000, v.r2) + par(1000, v.r4) + v.rm), unit: 'A',
      hint: 'With RM removed you have two separate dividers. For the resistance, the source is a wire: then R1 is beside R2, and R3 beside R4.',
      solution: (v) => {
        const a = (v.v * v.r2) / (1000 + v.r2), b = (v.v * v.r4) / (1000 + v.r4), p = par(1000, v.r2), q = par(1000, v.r4)
        return r`RM removed: $V_A$ = ${si(a, 'V', 4)} and $V_B$ = ${si(b, 'V', 4)}, so $V_{th}$ = ${si(a - b, 'V', 4)}.

Source as a wire: from A through $R_1 \parallel R_2$ = ${si(p, 'Ω', 4)}, then through $R_3 \parallel R_4$ = ${si(q, 'Ω', 4)} to B. $R_{th}$ = ${si(p + q, 'Ω', 4)}.

$I$ = ${si(a - b, 'V', 4)} ÷ (${si(p + q, 'Ω', 4)} + ${si(v.rm, 'Ω')}) = **${si((a - b) / (p + q + v.rm), 'A')}**.`
      },
    }),
    {
      id: 'choose-input-resistance', kind: 'choice',
      prompt: 'A pH probe amplifier has a Thévenin resistance of 10 kΩ. The instrument that reads it must not change the voltage by more than **1%**. What input resistance must the instrument have?',
      options: [
        { text: '1 MΩ, so that almost no voltage is lost in the source', correct: true, why: 'The loss is 10 k ÷ (10 k + 1 M) = 0.99%. To measure a voltage, the load must be much larger than the source resistance.' },
        { text: '10 kΩ, so that the instrument matches the source', why: 'Matching gives maximum *power*, but the voltage falls to half. The reading would be 50% wrong. You want voltage here, not power.' },
        { text: '100 kΩ, so that the load is ten times the source', why: 'The loss is 10 ÷ 110 = 9.1%. The 10 times rule is good for about 10%, not for 1%.' },
        { text: '100 Ω, so that plenty of signal current can flow', why: 'Then 99% of the voltage is lost inside the source, and the instrument sees almost nothing.' },
      ],
    },
    numeric({
      id: 'number-to-voltage',
      vars: { v: [3.3, 5, 10], d2: [0, 1], d1: [0, 1] },
      prompt: (v) => r`This ladder turns a digital number into a voltage. Each input is either 0 V or ${v.v} V. Now D2 = ${v.d2 * v.v} V, D1 = ${v.d1 * v.v} V and D0 = ${v.v} V. Find **Vout** with no load. Work from the left and replace what you have by its Thévenin equivalent at every step.`,
      schematic: (v) => [
        { t: 'R', a: [0, 0], b: [0, 6], label: '20 kΩ' }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', a: [3, 0], b: [3, 3], label: '20 kΩ' }, { t: 'V', a: [3, 3], b: [3, 6], label: `D0 ${v.v} V` },
        { t: 'R', a: [4, 0], b: [7, 0], label: '10 kΩ' }, { t: 'W', a: [7, 0], b: [9, 0] },
        { t: 'R', a: [8, 0], b: [8, 3], label: '20 kΩ' }, { t: 'V', a: [8, 3], b: [8, 6], label: `D1 ${v.d1 * v.v} V` },
        { t: 'R', a: [9, 0], b: [12, 0], label: '10 kΩ' }, { t: 'W', a: [12, 0], b: [16, 0] },
        { t: 'R', a: [13, 0], b: [13, 3], label: '20 kΩ' }, { t: 'V', a: [13, 3], b: [13, 6], label: `D2 ${v.d2 * v.v} V` },
        { t: 'TERM', at: [16, 0], label: 'Vout' }, { t: 'W', a: [0, 6], b: [13, 6] }, { t: 'GND', at: [0, 6] },
      ],
      answer: (v) => (v.v * (4 * v.d2 + 2 * v.d1 + 1)) / 8, unit: 'V',
      hint: 'At the first node, 20 kΩ to ground and 20 kΩ to D0: what are Vth and Rth? Add the next 10 kΩ in series. You will meet the same picture again.',
      solution: (v) => {
        const a = v.v / 2, b = (a + v.d1 * v.v) / 2, c = (b + v.d2 * v.v) / 2
        return r`First node: two 20 kΩ give half of D0, $V_{th}$ = ${si(a, 'V', 4)} behind 10 kΩ. With the next 10 kΩ in series: 20 kΩ.

Second node: 20 kΩ to ${si(a, 'V', 4)} and 20 kΩ to D1 = ${v.d1 * v.v} V. Equal resistors give the average: ${si(b, 'V', 4)}, again behind 10 kΩ, then 20 kΩ.

Third node: the average of ${si(b, 'V', 4)} and D2 = ${v.d2 * v.v} V is **${si(c, 'V', 4)}**.

D2 counts for a half, D1 for a quarter, D0 for an eighth. This is an *R-2R ladder*, a real digital-to-analog converter. Node equations would need three unknowns.`
      },
    }),
    {
      id: 'design-a-source', kind: 'wire',
      prompt: 'To test an instrument, you need a source that behaves like **5 V behind 1 kΩ**. You only have 12 V and two resistors. Draw it, connect it to A, and choose standard values: about 5 V without a load and about half of that with a 1 kΩ load. (RL = 1 MΩ stands for "no load".)',
      fixed: [
        { t: 'V', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [0, 6], b: [10, 6] },
        { t: 'R', id: 'RL', value: 1e6, a: [10, 3], b: [10, 6] }, { t: 'W', a: [10, 3], b: [10, 2] }, { t: 'TERM', at: [10, 2], label: 'A' },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }],
      analysis: { type: 'dc' }, probes: [{ at: [10, 2], name: 'A' }],
      goals: [
        { text: 'No load (1 MΩ): 4.75 V to 5.25 V', measure: { v: [10, 2] }, when: { RL: 1e6 }, min: 4.75, max: 5.25 },
        { text: 'With 1 kΩ: 2.3 V to 2.7 V', measure: { v: [10, 2] }, when: { RL: 1000 }, min: 2.3, max: 2.7 },
      ],
      solution: [
        { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', id: 'R1', value: 2200, a: [5, 0], b: [5, 3] },
        { t: 'R', id: 'R2', value: 1500, a: [5, 3], b: [5, 6] }, { t: 'W', a: [5, 3], b: [10, 3] },
      ],
      hint: r`You need two equations: one for $V_{th}$ and one for $R_{th} = R_1 \parallel R_2$. Divide one by the other: one of the two resistors disappears.`,
    },
  ],
} satisfies Lesson as Lesson

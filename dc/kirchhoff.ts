import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part, Vars } from '../../types'

const r = String.raw

const twoSources = (v1: string, r1: string, r2: string, v2: string, r3: string): Part[] => [
  { t: 'BAT', a: [0, 0], b: [0, 4], label: v1 }, { t: 'W', a: [0, 0], b: [2, 0] },
  { t: 'R', a: [2, 0], b: [5, 0], label: r1 }, { t: 'W', a: [5, 0], b: [8, 0] },
  { t: 'R', a: [8, 0], b: [11, 0], label: r2 }, { t: 'W', a: [11, 0], b: [13, 0] },
  { t: 'BAT', a: [13, 0], b: [13, 4], label: v2 }, { t: 'W', a: [13, 4], b: [0, 4] },
  { t: 'DOT', at: [6, 0] }, { t: 'R', a: [6, 0], b: [6, 4], label: r3 }, { t: 'DOT', at: [6, 4] }, { t: 'GND', at: [6, 4] },
]

/** Currents towards the node, with resistances in ohms. */
const solve = (v: Vars) => {
  const d = (v.r1 + v.r3) * (v.r2 + v.r3) - v.r3 ** 2
  const i1 = (v.v1 * (v.r2 + v.r3) - v.v2 * v.r3) / d
  const i2 = (v.v2 * (v.r1 + v.r3) - v.v1 * v.r3) / d
  return { i1, i2, i3: i1 + i2 }
}

export default {
  id: 'kirchhoff',
  title: "Kirchhoff's laws",
  goal: 'After this you can write the current equation of any junction and the voltage equation of any loop, with correct signs, and solve for the unknowns.',
  videos: [
    { id: 'MCGvIYecfNk', focus: "Kirchhoff's two laws are conservation of charge (currents) and conservation of energy (voltages)." },
    { id: 'WBfAEeEzDlg', focus: 'How an engineer states and uses KCL and KVL on real circuit drawings.' },
    { id: 'Z2QDXjG2ynU', focus: 'One full problem with the junction rule and the loop rule. Watch how current directions are chosen before any calculation.' },
    { id: 'd-a9Pr2z-qg', focus: "The conditions under which Kirchhoff's laws are valid, and why normal circuits meet them.", optional: true },
  ],
  notes: r`
**Charge does not pile up, and energy balances around a loop.**

A **node** is a set of points joined by wire: all of it is at one voltage. A **loop** is any closed path.

**Current law (KCL):** current into a node = current out of it.

**Voltage law (KVL):** around any loop, the rises and drops of voltage add up to zero.

$$\sum I_{in} = \sum I_{out} \qquad \sum V_{loop} = 0$$

$\sum$ (sigma) means "the sum of all".

**Signs, always the same way**
1. Draw an arrow for each current. A guess is fine.
2. Mark each resistor + where the arrow enters and − where it leaves.
3. Walk around the loop. From − to + is a rise (+V). From + to − is a drop (−V).

A negative current in the result means that the real direction is opposite to your arrow. Do not change the arrow halfway.

::formula[node-currents]

**Example.** 9 V, then 1 kΩ and 2 kΩ in one loop: $9 - 1000\,I - 2000\,I = 0$, so $I$ = 3 mA.

**Two batteries in one loop:** they help each other if both push the same way, and subtract if they push against each other.

**Fault finding:** measure every drop in a loop. If one part has the *whole* supply voltage and the others have 0 V, that part is open.
`,
  // V_2 is not explained: in some exercises it is a source, in others the voltage across R2.
  symbols: {
    'I_{in}': { name: 'Currents into the node', unit: 'A' },
    'I_{out}': { name: 'Currents out of the node', unit: 'A' },
    'V_{loop}': { name: 'Voltages around the loop', unit: 'V', about: 'Rises count plus, drops count minus.' },
    V_1: { name: 'Voltage of supply V1', unit: 'V' },
    I_1: { name: 'Current in R1', unit: 'A', about: 'Its arrow points into the node.' },
    I_2: { name: 'Current in R2', unit: 'A', about: 'Its arrow points into the node.' },
    I_3: { name: 'Current in R3', unit: 'A', about: 'Its arrow points out of the node.' },
    'I_{bat}': { name: 'Current into the battery', unit: 'A', about: 'Positive: it charges. Negative: it discharges.' },
    R_w: { name: 'Resistance of one wire', unit: 'Ω' },
  },
  formulas: [
    {
      id: 'node-currents',
      title: 'Three currents at a node',
      tex: 'I_1 + I_2 = I_3',
      terms: {
        I_1: { min: -0.02, max: 0.02, value: 0.005 },
        I_2: { min: -0.02, max: 0.02, value: 0.003 },
        I_3: { min: -0.04, max: 0.04, value: 0.008 },
      },
      solve: { I3: 'I1 + I2', I1: 'I3 - I2', I2: 'I3 - I1' },
      notice: r`Make $I_2$ negative. Nothing is wrong then: this current really flows out of the node, against its arrow.`,
    },
  ],
  schematic: twoSources('V1', 'R1', 'R2', 'V2', 'R3'),
  exercises: [
    numeric({
      id: 'node-balance',
      reps: 3,
      vars: { a: [0.04, 0.055, 0.065], b: [0.008, 0.012], c: [0.015, 0.022] },
      prompt: (v) => r`At one node, ${si(v.a, 'A')} arrives from the supply. Two wires take ${si(v.b, 'A')} and ${si(v.c, 'A')} away. There is one more wire, going to a lamp. How much **current** goes into the lamp wire?`,
      answer: (v) => v.a - v.b - v.c, unit: 'A',
      hint: 'What arrives must leave.',
      solution: (v) => r`KCL: ${si(v.a, 'A')} = ${si(v.b, 'A')} + ${si(v.c, 'A')} + $I$.

$I$ = **${si(v.a - v.b - v.c, 'A')}**, flowing away from the node.`,
    }),
    {
      id: 'parts-on-one-node', kind: 'tap',
      prompt: 'A node is everything that is joined by wire. Tap **every resistor that touches node A**. There are more than you see at first.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', id: 'R1', a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [13, 0] },
        { t: 'W', a: [5, 0], b: [5, -1] }, { t: 'TERM', at: [5, -1], label: 'A' },
        { t: 'R', id: 'R2', a: [5, 0], b: [5, 6] }, { t: 'R', id: 'R3', a: [9, 0], b: [9, 3] }, { t: 'R', id: 'R4', a: [9, 3], b: [9, 6] },
        { t: 'R', id: 'R5', a: [13, 0], b: [13, 3] }, { t: 'W', a: [9, 3], b: [13, 3] }, { t: 'W', a: [9, 6], b: [0, 6] },
      ],
      answer: ['R1', 'R2', 'R3', 'R5'],
      wrong: { R4: 'R4 goes from the lower ends of R3 and R5 to minus. Neither end is on the wire of A.' },
      hint: 'Put a finger on A and move it along the wire as far as you can without passing through a part.',
      why: 'The whole upper wire is one node, however long it is drawn: R1, R2, R3 and R5 end on it. So the current law for A has four terms. You also see that R3 and R5 are in parallel: they share both nodes.',
    },
    {
      id: 'walk-the-loop', kind: 'sketch',
      prompt: 'A 12 V battery feeds R1 = 1 kΩ and then R2 = 2 kΩ, back to minus. You walk once around the loop and note the voltage above minus. The points: **0** battery minus, **1** battery plus, **2** start of R1, **3** end of R1, **4** start of R2, **5** end of R2, **6** back at battery minus. Draw the voltage.',
      x: { label: 'Point in the loop', min: 0, max: 6 }, y: { label: 'Voltage', min: -1, max: 14, unit: 'V' },
      handles: [0, 1, 2, 3, 4, 5, 6],
      target: (x) => { const v = [0, 12, 12, 8, 8, 0, 0], i = Math.min(5, Math.floor(x)); return v[i] + (v[i + 1] - v[i]) * (x - i) },
      tolerance: 0.6,
      hint: 'Along a wire the voltage does not change. How much does each resistor take?',
      why: 'The battery lifts you by 12 V. Wires are flat. The current is 4 mA, so R1 takes 4 V and R2 takes 8 V. You always return to the height where you started: that is the voltage law.',
    },
    numeric({
      id: 'missing-drop',
      vars: { v: [12, 24], a: [1.8, 2.7, 3.3], b: [4.5, 5.1] },
      prompt: () => r`You measured two of the three voltages in this loop. What is the **voltage across R2**, without measuring it?`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: `${v.v} V` }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', a: [2, 0], b: [5, 0], label: `R1: ${v.a} V` }, { t: 'W', a: [5, 0], b: [8, 0] },
        { t: 'R', a: [8, 0], b: [8, 6], label: 'R2: ?' }, { t: 'W', a: [8, 6], b: [5, 6] },
        { t: 'R', a: [5, 6], b: [2, 6], label: `R3: ${v.b} V` }, { t: 'W', a: [2, 6], b: [0, 6] },
      ],
      answer: (v) => v.v - v.a - v.b, unit: 'V',
      hint: 'One rise and three drops add up to zero.',
      solution: (v) => r`${v.v} − ${v.a} − $V_2$ − ${v.b} = 0, so $V_2$ = **${si(v.v - v.a - v.b, 'V')}**. The resistances are not needed.`,
    }),
    numeric({
      id: 'two-batteries',
      vars: { v1: [9, 12], v2: [3, 5], a: [220, 330], b: [100, 470] },
      prompt: () => r`The two supplies push against each other in one loop. Find the size of the **current**.`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 4], label: `V1 ${v.v1} V` }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', a: [1, 0], b: [4, 0], label: `R1 ${si(v.a, 'Ω')}` }, { t: 'W', a: [4, 0], b: [5, 0] },
        { t: 'R', a: [5, 0], b: [8, 0], label: `R2 ${si(v.b, 'Ω')}` }, { t: 'W', a: [8, 0], b: [9, 0] },
        { t: 'BAT', a: [9, 0], b: [9, 4], label: `V2 ${v.v2} V` }, { t: 'W', a: [9, 4], b: [0, 4] },
      ],
      answer: (v) => (v.v1 - v.v2) / (v.a + v.b), unit: 'A',
      hint: 'Walk around once, clockwise. You meet V1 from − to +, and V2 from + to −.',
      solution: (v) => r`Clockwise from the lower left: +${v.v1} − ${v.a}·$I$ − ${v.b}·$I$ − ${v.v2} = 0.

$I$ = (${v.v1} − ${v.v2}) V ÷ (${v.a} + ${v.b}) Ω = **${si((v.v1 - v.v2) / (v.a + v.b), 'A')}**, clockwise. V1 is pushing current into V2: this is how a rechargeable battery is charged. Never do it to a battery that is not rechargeable: it can leak or burst.`,
    }),
    {
      id: 'negative-current', kind: 'choice',
      prompt: 'You drew an arrow for the current in R2 pointing to the right. Your equations are right, and the result is −4 mA. What do you do with it?',
      options: [
        { text: 'Keep it: 4 mA really flows to the left through R2', correct: true, why: 'The minus sign is information about direction. The arrow was only a guess, and the mathematics corrected it.' },
        { text: 'Start again: a current can never be negative', why: 'A negative value is normal. It compares the real direction with your arrow. Starting again with the arrow reversed gives +4 mA, the same answer.' },
        { text: 'Drop the sign: 4 mA flows to the right through R2', why: 'Dropping the sign throws away the direction. The next equation that uses this current will then be wrong.' },
        { text: 'Change the sign of the voltage source and solve again', why: 'The source is part of the real circuit. Changing it describes a different circuit.' },
      ],
    },
    {
      id: 'charge-through-a-resistor', kind: 'circuit',
      prompt: 'V2 is a rechargeable battery that rises from 7.0 V (empty) to 8.4 V (full). A 12 V supply charges it through R1. The current must never pass **100 mA**, but it must still be **60 mA** when the battery is nearly full. R1 is a 1 W part at half of its rating or less. (A real charger also stops at the end.)',
      parts: [
        { t: 'V', id: 'V1', value: 12, a: [0, 0], b: [0, 4] }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', id: 'R1', value: 10, a: [2, 0], b: [5, 0] }, { t: 'W', a: [5, 0], b: [8, 0] },
        { t: 'BAT', id: 'V2', value: 7.6, a: [8, 0], b: [8, 4] }, { t: 'W', a: [8, 4], b: [0, 4] }, { t: 'GND', at: [0, 4] },
      ],
      adjust: [{ id: 'R1', min: 1, max: 1000, e12: true }],
      analysis: { type: 'dc' }, probes: [],
      goals: [
        { text: 'Empty battery (7.0 V): at most 100 mA', measure: { i: 'R1' }, when: { V2: 7 }, max: 0.1 },
        { text: 'Full battery (8.4 V): at least 60 mA', measure: { i: 'R1' }, when: { V2: 8.4 }, min: 0.06 },
        { text: 'Empty battery: R1 makes at most 0.5 W', measure: { p: 'R1' }, when: { V2: 7 }, max: 0.5 },
      ],
      solution: { R1: 56 },
      hint: 'Write the voltage law for both cases. The resistor only gets the difference between the supply and the battery.',
    },
    numeric({
      id: 'battery-or-charger',
      reps: 3,
      vars: { c: [0.5, 1.2, 2], l: [0.3, 0.9, 1.5, 2.6] },
      prompt: (v) => r`In a tablet, the charger input, the battery and the electronics meet at one node. The charger delivers ${si(v.c, 'A')} and the electronics take ${si(v.l, 'A')}. What is the current **into the battery**? Positive means charging, negative means discharging.`,
      answer: (v) => v.c - v.l, unit: 'A',
      hint: 'Write: current in = current out. Put the battery current on the "out" side and keep the sign that you get.',
      solution: (v) => r`KCL: ${v.c} = ${v.l} + $I_{bat}$, so $I_{bat}$ = ${v.c} − ${v.l} = **${si(v.c - v.l, 'A')}**. ${v.c > v.l ? 'The battery is charging.' : 'The electronics take more than the charger gives, so the battery helps: it is discharging although the charger is connected.'}`,
    }),
    {
      id: 'outer-loop', kind: 'choice',
      prompt: r`$I_1$ flows to the right through R1 and $I_2$ flows to the **left** through R2, both into the middle node. Walk clockwise around the **outer** loop, starting below V1. Which equation is right?`,
      schematic: twoSources('V1', 'R1', 'R2', 'V2', 'R3'),
      hint: 'In R2 you walk against the arrow. On which side is its plus?',
      options: [
        { text: r`$V_1 - I_1 R_1 + I_2 R_2 - V_2 = 0$`, correct: true, why: 'You walk with the current in R1 (a drop) and against it in R2, from − to + (a rise). You enter V2 at its plus, so it is a drop.' },
        { text: r`$V_1 - I_1 R_1 - I_2 R_2 - V_2 = 0$`, why: 'This counts R2 as a drop. It would be right if its arrow pointed to the right.' },
        { text: r`$V_1 - I_1 R_1 + I_2 R_2 + V_2 = 0$`, why: 'You enter V2 at its plus and leave at its minus. That is a drop, so its sign is minus.' },
        { text: r`$V_1 - I_1 R_1 - I_3 R_3 - V_2 = 0$`, why: 'R3 is not on the outer loop. The path goes through R1, R2 and V2.' },
      ],
    },
    {
      id: 'draw-two-supplies', kind: 'wire',
      prompt: 'Draw the most important circuit of this lesson from memory. V1 feeds node A through **R1 = 1 kΩ**, V2 feeds node A through **R2 = 2.2 kΩ**, and **R3 = 3.3 kΩ** goes from A to ground.',
      fixed: [
        { t: 'V', id: 'V1', value: 12, a: [0, 0], b: [0, 6] }, { t: 'V', id: 'V2', value: 5, a: [12, 0], b: [12, 6] },
        { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'GND', at: [6, 6] }, { t: 'TERM', at: [6, 0], label: 'A' },
      ],
      palette: [{ t: 'R', id: 'R1', value: 1000 }, { t: 'R', id: 'R2', value: 2200 }, { t: 'R', id: 'R3', value: 3300 }],
      analysis: { type: 'dc' }, probes: [{ at: [6, 0], name: 'A' }],
      goals: [
        { text: 'Node A is at 8.12 V', measure: { v: [6, 0] }, min: 8.05, max: 8.2 },
        { text: 'R3 makes 20 mW', measure: { p: 'R3' }, min: 0.0195, max: 0.0205 },
        { text: 'R1 makes 15 mW', measure: { p: 'R1' }, min: 0.0145, max: 0.0155 },
      ],
      solution: [
        { t: 'W', a: [0, 0], b: [1, 0] }, { t: 'R', id: 'R1', value: 1000, a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [8, 0] },
        { t: 'R', id: 'R2', value: 2200, a: [8, 0], b: [11, 0] }, { t: 'W', a: [11, 0], b: [12, 0] },
        { t: 'R', id: 'R3', value: 3300, a: [6, 0], b: [6, 3] }, { t: 'W', a: [6, 3], b: [6, 6] },
      ],
      hint: 'Every resistor has one end on node A. Only the other ends are different.',
    },
    numeric({
      id: 'two-loops',
      vars: { v1: [9, 12], v2: [5, 6], r1: [1000, 2200], r2: [1000, 1500], r3: [470, 1000] },
      prompt: () => r`Two supplies share R3. Find the **current down through R3**. Use one KCL equation and two loops.`,
      schematic: (v) => twoSources(`V1 ${v.v1} V`, `R1 ${si(v.r1, 'Ω')}`, `R2 ${si(v.r2, 'Ω')}`, `V2 ${v.v2} V`, `R3 ${si(v.r3, 'Ω')}`),
      answer: (v) => solve(v).i3, unit: 'A',
      hint: 'Draw I1 from V1 and I2 from V2, both going into the node. Then R3 carries I1 + I2. Use kΩ and mA together: the product is in volts.',
      solution: (v) => {
        const { i1, i2, i3 } = solve(v), k = (x: number) => Number((x / 1000).toFixed(3))
        return r`With both currents going into the node, KCL gives $I_3 = I_1 + I_2$. Currents in mA, resistances in kΩ.

Left loop: ${v.v1} = ${k(v.r1)}·$I_1$ + ${k(v.r3)}·($I_1 + I_2$), so ${k(v.r1 + v.r3)}·$I_1$ + ${k(v.r3)}·$I_2$ = ${v.v1}.

Right loop: ${v.v2} = ${k(v.r2)}·$I_2$ + ${k(v.r3)}·($I_1 + I_2$), so ${k(v.r3)}·$I_1$ + ${k(v.r2 + v.r3)}·$I_2$ = ${v.v2}.

Write $I_2$ from the second equation, put it into the first and solve: $I_1$ = ${si(i1, 'A', 4)}, $I_2$ = ${si(i2, 'A', 4)}.

$I_3 = I_1 + I_2$ = **${si(i3, 'A')}**. Check: ${si(i3, 'A', 4)} × ${si(v.r3, 'Ω')} + ${si(i1, 'A', 4)} × ${si(v.r1, 'Ω')} = ${si(i3 * v.r3 + i1 * v.r1, 'V')}.`
      },
    }),
    {
      id: 'check-in-simulator', kind: 'build', sim: 'blank',
      prompt: 'Build the two-supply circuit with V1 = 9 V, R1 = 1 kΩ, V2 = 5 V, R2 = 1 kΩ and R3 = 1 kΩ. Solve it on paper before you look at any reading.',
      steps: [
        'Place V1 on the left and V2 on the right, both with plus on top. Join both lower ends with a wire.',
        'Put R1 from the top of V1 to a middle point and R2 from the top of V2 to the same point.',
        'Put R3 from the middle point down to the lower wire. A white dot on the lower wire shows that they are joined.',
        'Read the three currents and compare them with your paper solution.',
        'Set V2 to 3 V. Predict the direction of the current in R2, then look.',
      ],
      checks: [
        { ask: 'Current in R3 with V2 = 5 V (without a minus sign)', unit: 'A', min: 0.0046, max: 0.00473, low: 'If it is 0, R3 is not joined to the middle point or to the lower wire. If it is 4.33 mA, you read R1. If it is 4.5 mA, V2 is not connected.', high: 'One of the resistors is too small or a source is too high. Check 9 V, 5 V and three times 1 kΩ.' },
        { ask: 'Current in R2 with V2 = 3 V (without a minus sign)', unit: 'A', min: 0.00097, max: 0.00103, low: 'About 0.33 mA belongs to V2 = 5 V. Change V2 to 3 V.', high: 'If it is 3 mA, R3 is not connected: the two supplies form a single loop.' },
        {
          ask: 'With V2 = 3 V, in which direction does the current in R2 flow?',
          options: [
            { text: 'From the middle point into V2', correct: true, why: 'The middle point is at 4 V and V2 is at 3 V. Current through a resistor flows from the higher to the lower voltage.' },
            { text: 'From V2 to the middle point', why: 'That was true with V2 = 5 V, when the middle point was at 4.67 V. Compare the two voltages again.' },
            { text: 'No current flows in R2', why: 'That needs equal voltages at both ends of R2, so V2 = 4.5 V in this circuit.' },
          ],
        },
      ],
      expect: 'With V2 = 5 V: 4.33 mA in R1, 0.33 mA in R2, 4.67 mA in R3, and the middle point is at 4.67 V. With V2 = 3 V: the middle point is at 4 V, above V2, so 1 mA now flows backwards **into** V2. Do not do this to a battery that is not rechargeable.',
    },
    {
      id: 'rested-backup', kind: 'circuit',
      prompt: 'V2 is a 6 V backup battery. While the main 12 V supply works, the battery should **rest**: neither charge nor discharge. Choose R1 so that no current flows in R2.',
      parts: [
        { t: 'V', id: 'V1', value: 12, a: [0, 0], b: [0, 4] }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', id: 'R1', value: 1000, a: [2, 0], b: [5, 0] }, { t: 'W', a: [5, 0], b: [8, 0] },
        { t: 'R', id: 'R2', value: 470, a: [8, 0], b: [11, 0] }, { t: 'W', a: [11, 0], b: [13, 0] },
        { t: 'BAT', id: 'V2', value: 6, a: [13, 0], b: [13, 4] }, { t: 'W', a: [13, 4], b: [0, 4] },
        { t: 'R', id: 'R3', value: 2200, a: [6, 0], b: [6, 4] }, { t: 'GND', at: [6, 4] },
      ],
      adjust: [{ id: 'R1', min: 100, max: 100e3, e12: true }],
      analysis: { type: 'dc' }, probes: [{ at: [6, 0], name: 'A' }],
      goals: [{ text: 'Current in R2 between −0.1 mA and +0.1 mA', measure: { i: 'R2' }, min: -0.0001, max: 0.0001 }],
      solution: { R1: 2200 },
      hint: 'No current in R2 means no voltage across R2. At what voltage must node A be? Then R1 and R3 carry the same current.',
    },
    numeric({
      id: 'between-two-branches',
      vars: { v: [9, 12, 24], r1: [1000, 2200], r3: [1000, 4700] },
      prompt: () => r`A voltmeter has its red lead on A and its black lead on B. It takes no current. What **voltage** does it show? Give the sign.`,
      schematic: (v) => [
        { t: 'V', a: [0, 0], b: [0, 6], label: `${v.v} V` }, { t: 'W', a: [0, 0], b: [11, 0] },
        { t: 'R', a: [4, 0], b: [4, 3], label: `R1 ${si(v.r1, 'Ω')}` }, { t: 'R', a: [4, 3], b: [4, 6], label: 'R2 3.3 kΩ' },
        { t: 'R', a: [11, 0], b: [11, 3], label: `R3 ${si(v.r3, 'Ω')}` }, { t: 'R', a: [11, 3], b: [11, 6], label: 'R4 2.2 kΩ' },
        { t: 'W', a: [4, 3], b: [6, 3] }, { t: 'TERM', at: [6, 3], label: 'A' }, { t: 'W', a: [11, 3], b: [9, 3] }, { t: 'TERM', at: [9, 3], label: 'B' },
        { t: 'W', a: [11, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
      ],
      answer: (v) => v.v * (3300 / (v.r1 + 3300) - 2200 / (v.r3 + 2200)), unit: 'V',
      hint: 'Each branch is its own series circuit. Find A and B from ground, then walk from B to A.',
      solution: (v) => {
        const a = (v.v * 3300) / (v.r1 + 3300), b = (v.v * 2200) / (v.r3 + 2200)
        return r`Left branch: ${v.v} V ÷ ${si(v.r1 + 3300, 'Ω')} × 3.3 kΩ gives $V_A$ = ${si(a, 'V', 4)}.

Right branch: ${v.v} V ÷ ${si(v.r3 + 2200, 'Ω')} × 2.2 kΩ gives $V_B$ = ${si(b, 'V', 4)}.

$V_{AB} = V_A - V_B$ = **${si(a - b, 'V')}**. Two branches side by side like this are called a *bridge*. Scales and temperature sensors use it.`
      },
    }),
    {
      id: 'the-branch-that-lies', kind: 'fault',
      prompt: 'All six resistors are marked **1 kΩ**, so every volt across one of them means 1 mA. The healthy circuit has 5 V at the middle node. The supplies are good and one resistor is bad. Measure, calculate the current in all three branches, and find the part that breaks the rules.',
      parts: [
        { t: 'V', a: [0, 3], b: [0, 6], value: 12, label: '12 V' }, { t: 'R', id: 'R1', value: 1000, a: [0, 3], b: [0, 0] },
        { t: 'W', a: [0, 0], b: [2, 0] }, { t: 'R', id: 'R2', value: 1000, a: [2, 0], b: [5, 0] }, { t: 'W', a: [5, 0], b: [9, 0] },
        { t: 'R', id: 'R5', value: 1000, a: [7, 0], b: [7, 3] }, { t: 'R', id: 'R6', value: 1000, a: [7, 3], b: [7, 6] },
        { t: 'R', id: 'R3', value: 1000, a: [9, 0], b: [12, 0] }, { t: 'W', a: [12, 0], b: [14, 0] },
        { t: 'R', id: 'R4', value: 1000, a: [14, 0], b: [14, 3] }, { t: 'V', a: [14, 3], b: [14, 6], value: 3, label: '3 V' },
        { t: 'W', a: [0, 6], b: [14, 6] }, { t: 'GND', at: [7, 6] },
      ],
      faults: [
        { id: 'R2', how: 'open', why: 'R1 has 0 V across it, so the left branch carries no current. Its 12 V reach R2 and stop there: the full difference stands across R2.' },
        { id: 'R4', how: 'value', value: 10000, why: 'R3 and R4 follow each other, so they carry the same current and should have equal voltages. R4 has ten times as much, so it is 10 kΩ: an orange band instead of a red one.' },
        { id: 'R5', how: 'short', why: 'R5 has 0 V across it. The left branch brings 4.125 mA and the 3 V branch takes only 0.375 mA, so 3.75 mA must go down through R5 and R6. A resistor with current and no voltage is a short.' },
        { id: 'R6', how: 'open', why: 'The left branch brings 2.25 mA and the 3 V branch takes all of it, so nothing is left to flow to ground. R5 is good: no current, no voltage. The full 7.5 V of the middle node stands across R6 without any current: it is open.' },
      ],
      hint: 'Two resistors in one branch carry the same current, so equal resistors must show equal voltages. In which branch are they different? If one of them shows 0 V, use the current law to see whether that branch carries current.',
    },
    {
      id: 'size-the-supply', kind: 'choice',
      prompt: 'One 3.3 V supply feeds four parts: a processor (80 mA), a radio (120 mA while sending), a display (70 mA) and LEDs (30 mA). All can be on together. You want at least 25% spare. Which supply do you choose?',
      hint: 'Write KCL for the node where all four parts connect.',
      options: [
        { text: 'One 3.3 V supply rated for 500 mA', correct: true, why: 'KCL: 80 + 120 + 70 + 30 = 300 mA. With 25% spare that is 375 mA, and 500 mA is the next size above it.' },
        { text: 'One 3.3 V supply rated for 150 mA', why: '150 mA covers the biggest single part, but all four currents add at the supply node: 300 mA.' },
        { text: 'One 3.3 V supply rated for 300 mA', why: 'This matches the sum exactly, with no spare. Heat, tolerance or one extra LED puts it over the limit.' },
        { text: 'Two 3.3 V supplies of 200 mA in parallel', why: 'Two supplies are never exactly equal. The one with the slightly higher voltage gives most of the current and reaches its limit first.' },
      ],
    },
    numeric({
      id: 'cable-limit',
      vars: { v: [12, 24], d: [0.6, 1.2, 1.8], i: [0.5, 0.8, 1.5] },
      prompt: (v) => r`A camera takes ${si(v.i, 'A')} and works down to ${Number((v.v - v.d).toFixed(1))} V. It hangs on a long two-wire cable from a ${v.v} V supply. What **resistance** may **each** of the two wires have at most?`,
      answer: (v) => v.d / (2 * v.i), unit: 'Ω',
      hint: 'Write the voltage law for the whole loop: supply, wire out, camera, wire back.',
      solution: (v) => r`Loop: ${v.v} − $I R_w$ − ${Number((v.v - v.d).toFixed(1))} − $I R_w$ = 0. The current also flows back, so the wire counts twice.

$R_w$ = ${v.d} V ÷ (2 × ${v.i} A) = **${si(v.d / (2 * v.i), 'Ω')}**. In practice you choose a thicker cable and stay well below this.`,
    }),
  ],
} satisfies Lesson as Lesson

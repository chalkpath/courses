import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part, Vars } from '../../types'

const r = String.raw

const oneNode = (v1: string, r1: string, r2: string, v2: string, r3: string): Part[] => [
  { t: 'V', a: [0, 0], b: [0, 4], label: v1 }, { t: 'W', a: [0, 0], b: [2, 0] },
  { t: 'R', a: [2, 0], b: [5, 0], label: r1 }, { t: 'W', a: [5, 0], b: [8, 0] },
  { t: 'R', a: [8, 0], b: [11, 0], label: r2 }, { t: 'W', a: [11, 0], b: [13, 0] },
  { t: 'V', a: [13, 0], b: [13, 4], label: v2 }, { t: 'W', a: [13, 4], b: [0, 4] },
  { t: 'DOT', at: [6, 0] }, { t: 'W', a: [6, 0], b: [6, -1] }, { t: 'TERM', at: [6, -1], label: 'A' },
  { t: 'R', a: [6, 0], b: [6, 4], label: r3 }, { t: 'DOT', at: [6, 4] }, { t: 'GND', at: [6, 4] },
]

const twoNodes = (v: Vars) => {
  const [g1, g2, g3, g4] = [1 / v.r1, 1 / v.r2, 1 / v.r3, 1 / v.r4]
  const [ga, gb] = [g1 + g2 + g3, g3 + g4]
  const vb = (ga * v.i + g3 * v.v * g1) / (ga * gb - g3 ** 2)
  return { va: (v.v * g1 + g3 * vb) / ga, vb }
}

const meshes = (v: Vars) => {
  const d = (v.r1 + v.r3) * (v.r2 + v.r3) - v.r3 ** 2
  return {
    ia: (v.v1 * (v.r2 + v.r3) - v.v2 * v.r3) / d,
    ib: (v.v1 * v.r3 - v.v2 * (v.r1 + v.r3)) / d,
  }
}
/** R1 and R3 go to the supply, R2 = 3.3 kΩ and R4 to ground, R5 between A and B. */
const bridge = (v: Vars) => {
  const [g1, g2, g3, g4, g5] = [1 / v.r1, 1 / 3300, 1 / v.r3, 1 / v.r4, 1 / v.r5]
  const [ga, gb] = [g1 + g2 + g5, g3 + g4 + g5]
  const d = ga * gb - g5 ** 2
  return { va: (v.v * (g1 * gb + g3 * g5)) / d, vb: (v.v * (g3 * ga + g1 * g5)) / d }
}
const k = (ohms: number) => Number((ohms / 1000).toFixed(3))
const mS = (siemens: number) => Number((siemens * 1000).toFixed(4))

export default {
  id: 'nodal-mesh',
  title: 'Nodal and mesh analysis',
  goal: 'After this you can solve any two-node or two-loop resistor circuit with a fixed method, without guessing.',
  videos: [
    { id: 'f-sbANgw4fo', focus: 'Nodal analysis: choose ground, then write KCL at every node whose voltage you do not know.' },
    { id: 'eQpc2QRFv7Y', focus: 'Mesh analysis: give each loop its own current and write KVL around it.' },
    { id: 'JptsfzvKbuo', focus: 'More worked nodal examples of growing difficulty. The dependent sources in the later examples are not needed yet.' },
    { id: '8f-2yXiYmRI', focus: 'One circuit solved by mesh, nodal and superposition, all with the same result.', optional: true },
    { id: 'khtZubT9K8E', focus: 'The supernode: what to do when a voltage source sits between two unknown nodes.', optional: true },
  ],
  notes: r`
**Nodal analysis turns a circuit into one KCL equation for each unknown node voltage.** It is also how simulators work.

**Method**
1. Choose ground (0 V). The node with most connections is a good choice.
2. A source to ground gives you the voltage of its node for free. Name the node voltages that are still unknown.
3. At each unknown node, add the currents **leaving** through every resistor: (this node − the other end) ÷ R.
4. Set the sum equal to the current pushed in by current sources, usually zero.
5. Solve.

For node A below:

$$\frac{V_A - V_1}{R_1} + \frac{V_A - V_2}{R_2} + \frac{V_A}{R_3} = 0$$

**Example.** $V_1$ = 12 V, $V_2$ = 6 V, all resistors 1 kΩ, in V, kΩ and mA: $(V_A - 12) + (V_A - 6) + V_A = 0$, so $V_A$ = 6 V.

::formula[one-node]

A **current source** pushes a fixed current, whatever voltage that needs.

$1/R$ is **conductance** $G$, in siemens (S). With kΩ, $1/R$ is in mS.

**Mesh analysis** is the partner: give each inner loop a clockwise current and write KVL. A resistor shared by two loops carries the *difference* of their currents.

**Which one?** Take the method with fewer unknowns. Nodal is usually shorter in electronics.

**A voltage source between two unknown nodes** has a current that you do not know. Treat both nodes as one (a *supernode*): write one KCL for the two together, and add the equation that the source gives you, $V_B = V_A + V_S$.

**Common mistake:** mixing directions. If all currents leave, each term starts with *this node's* voltage.
`,
  symbols: {
    V_1: { name: 'Voltage of source V1', unit: 'V' },
    V_2: { name: 'Voltage of source V2', unit: 'V' },
    V_A: { name: 'Voltage of node A', unit: 'V', about: 'Measured from ground. This is the unknown.' },
    V_B: { name: 'Voltage of node B', unit: 'V', about: 'Measured from ground.' },
    V_S: { name: 'Voltage of the source between A and B', unit: 'V' },
    G: { name: 'Conductance', unit: 'S', about: 'One divided by the resistance: how easily current passes.' },
    I_a: { name: 'Mesh current on the left', unit: 'A', about: 'Clockwise.' },
    I_b: { name: 'Mesh current on the right', unit: 'A', about: 'Clockwise.' },
  },
  formulas: [
    {
      id: 'one-node',
      title: 'The equation of node A, solved',
      tex: r`V_A = \frac{\dfrac{V_1}{R_1} + \dfrac{V_2}{R_2}}{\dfrac{1}{R_1} + \dfrac{1}{R_2} + \dfrac{1}{R_3}}`,
      terms: {
        V_A: { min: -12, max: 12, value: 6 },
        V_1: { min: -12, max: 12, value: 12 },
        V_2: { min: -12, max: 12, value: 6 },
        R_1: { min: 100, max: 100000, value: 1000, log: true },
        R_2: { min: 100, max: 100000, value: 1000, log: true },
        R_3: { min: 100, max: 100000, value: 1000, log: true },
      },
      solve: { VA: '(V1 / R1 + V2 / R2) / (1 / R1 + 1 / R2 + 1 / R3)' },
      notice: r`Make $R_1$ very small: $V_A$ goes to $V_1$. The source behind the smallest resistor pulls the hardest.`,
    },
  ],
  schematic: oneNode('V1', 'R1', 'R2', 'V2', 'R3'),
  exercises: [
    {
      id: 'which-equation', kind: 'choice',
      prompt: 'Which KCL equation is right for node A? Units are V, kΩ and mA.',
      schematic: oneNode('10 V', '2.2 kΩ', '1 kΩ', '5 V', '4.7 kΩ'),
      options: [
        { text: r`$\dfrac{V_A - 10}{2.2} + \dfrac{V_A - 5}{1} + \dfrac{V_A}{4.7} = 0$`, correct: true, why: 'All three currents leave A, each term starts with $V_A$, and the other end of the 4.7 kΩ resistor is ground, 0 V.' },
        { text: r`$\dfrac{10 - V_A}{2.2} + \dfrac{V_A - 5}{1} + \dfrac{V_A}{4.7} = 0$`, why: 'The first current is written as entering A and the others as leaving. They cannot be added in the same sum without a sign change.' },
        { text: r`$\dfrac{10}{2.2} + \dfrac{5}{1} + \dfrac{V_A}{4.7} = 0$`, why: "The current in a resistor depends on the voltage *across* it, so on the difference between its two ends. 10 V alone is not across the 2.2 kΩ resistor." },
        { text: r`$2.2\,(V_A - 10) + 1\,(V_A - 5) + 4.7\,V_A = 0$`, why: 'Volts times kilohms is not a current. Divide by the resistance.' },
      ],
    },
    numeric({
      id: 'one-node',
      reps: 3,
      vars: { v1: [9, 12], v2: [3.3, 5], r1: [1000, 2200], r2: [2200, 4700], r3: [3300, 10000] },
      prompt: () => r`Find the **voltage of node A** with one KCL equation.`,
      schematic: (v) => oneNode(`V1 ${v.v1} V`, `R1 ${si(v.r1, 'Ω')}`, `R2 ${si(v.r2, 'Ω')}`, `V2 ${v.v2} V`, `R3 ${si(v.r3, 'Ω')}`),
      answer: (v) => (v.v1 / v.r1 + v.v2 / v.r2) / (1 / v.r1 + 1 / v.r2 + 1 / v.r3), unit: 'V',
      hint: 'Write the three leaving currents, move the known terms to the right, and collect everything with V_A on the left.',
      solution: (v) => {
        const g = 1 / v.r1 + 1 / v.r2 + 1 / v.r3, i = v.v1 / v.r1 + v.v2 / v.r2
        return r`In kΩ and mA: ($V_A$ − ${v.v1})/${k(v.r1)} + ($V_A$ − ${v.v2})/${k(v.r2)} + $V_A$/${k(v.r3)} = 0.

Collect: $V_A$ × (${mS(1 / v.r1)} + ${mS(1 / v.r2)} + ${mS(1 / v.r3)}) mS = ${si(v.v1 / v.r1, 'A', 4)} + ${si(v.v2 / v.r2, 'A', 4)}.

$V_A$ = ${si(i, 'A', 4)} ÷ ${mS(g)} mS = **${si(i / g, 'V')}**.`
      },
    }),
    {
      id: 'nodal-steps', kind: 'order',
      prompt: 'Put the steps of nodal analysis in order.',
      steps: [
        'Choose one node as ground and mark it 0 V',
        'Write down the node voltages that sources to ground already fix',
        'Give names to the node voltages that are still unknown',
        'Write one KCL equation for each named node',
        'Solve the equations for the node voltages',
        'Calculate the branch currents from the voltage differences',
      ],
      why: 'Every node voltage is measured from ground, so ground comes first. Known nodes come next because they reduce the number of equations. Currents come last: once all node voltages are known, each current is one use of Ohm\'s law.',
    },
    {
      id: 'node-against-source', kind: 'sketch',
      prompt: r`In the circuit from the notes, $V_1$ = 12 V and all three resistors are 1 kΩ. $V_2$ is adjusted from −12 V to +12 V. Draw the voltage of **node A** against $V_2$.`,
      x: { label: 'V2', min: -12, max: 12, unit: 'V' }, y: { label: 'Node A', min: -2, max: 10, unit: 'V' },
      handles: [-12, -6, 0, 6, 12], target: (x) => (12 + x) / 3, tolerance: 0.4,
      hint: 'Write the KCL equation with V2 as a letter and solve for the node voltage. Which kind of graph is that?',
      why: r`KCL gives $(V_A - 12) + (V_A - V_2) + V_A = 0$, so $V_A = (12 + V_2)/3$: a straight line with slope ⅓. It is 0 V when the two supplies cancel each other and 8 V when both give 12 V. In every circuit of sources and resistors the answer is a straight line in each source.`,
    },
    numeric({
      id: 'current-into-node',
      vars: { v: [5, 12], i: [0.001, 0.002, 0.005], r1: [1000, 2200], r2: [1000, 4700] },
      prompt: () => r`A current source pushes its current **into** node A. Find the **voltage of node A**.`,
      schematic: (v) => [
        { t: 'V', a: [0, 0], b: [0, 4], label: `${v.v} V` }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', a: [1, 0], b: [4, 0], label: `R1 ${si(v.r1, 'Ω')}` }, { t: 'W', a: [4, 0], b: [10, 0] },
        { t: 'R', a: [6, 0], b: [6, 4], label: `R2 ${si(v.r2, 'Ω')}` }, { t: 'I', a: [10, 4], b: [10, 0], label: si(v.i, 'A') },
        { t: 'W', a: [5, 0], b: [5, -1] }, { t: 'TERM', at: [5, -1], label: 'A' }, { t: 'W', a: [10, 4], b: [0, 4] }, { t: 'GND', at: [6, 4] },
      ],
      answer: (v) => (v.v / v.r1 + v.i) / (1 / v.r1 + 1 / v.r2), unit: 'V',
      hint: 'Two currents leave A through resistors. Their sum is what the source pushes in. The result may be higher than the voltage source.',
      solution: (v) => {
        const g = 1 / v.r1 + 1 / v.r2, i = v.v / v.r1 + v.i
        return r`In V, kΩ and mA: ($V_A$ − ${v.v})/${k(v.r1)} + $V_A$/${k(v.r2)} = ${v.i * 1000}.

Collect: $V_A$ × ${mS(g)} mS = ${si(v.v / v.r1, 'A', 4)} + ${si(v.i, 'A')} = ${si(i, 'A', 4)}.

$V_A$ = **${si(i / g, 'V')}**.${i / g > v.v ? ' This is above the voltage source: the current source pushes current back into it.' : ''}`
      },
    }),
    {
      id: 'shared-by-two-meshes', kind: 'tap',
      prompt: 'This circuit has three inner loops, each with its own clockwise mesh current. Tap **every resistor whose current is the difference of two mesh currents**.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 4], label: 'V1' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', id: 'R1', a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [6, 0] }, { t: 'R', id: 'R2', a: [5, 0], b: [5, 4] },
        { t: 'R', id: 'R3', a: [6, 0], b: [9, 0] }, { t: 'W', a: [9, 0], b: [11, 0] }, { t: 'R', id: 'R4', a: [10, 0], b: [10, 4] },
        { t: 'R', id: 'R5', a: [11, 0], b: [14, 0] }, { t: 'W', a: [14, 0], b: [15, 0] }, { t: 'R', id: 'R6', a: [15, 0], b: [15, 4] },
        { t: 'W', a: [15, 4], b: [0, 4] },
      ],
      answer: ['R2', 'R4'],
      wrong: {
        R1: 'R1 is only on the edge of the left loop. It carries exactly the left mesh current.',
        R3: 'R3 is on the upper edge of the middle loop only. It carries exactly the middle mesh current.',
        R5: 'R5 is on the edge of the right loop only.',
        R6: 'R6 is on the outer edge of the right loop. There is no second loop on its other side.',
      },
      hint: 'A shared resistor has a loop on its left and another loop on its right.',
      why: 'R2 stands between the left and the middle loop, R4 between the middle and the right one. One mesh current goes down through it and the other goes up, so you subtract. All other resistors have only one loop.',
    },
    numeric({
      id: 'two-meshes',
      vars: { v1: [12, 15], v2: [5, 6], r1: [1000, 1500], r2: [1000, 2200], r3: [2200, 3300] },
      prompt: () => r`Use mesh analysis with two **clockwise** loop currents: $I_a$ on the left and $I_b$ on the right. Find **$I_a$**, the current through R1.`,
      schematic: (v) => oneNode(`V1 ${v.v1} V`, `R1 ${si(v.r1, 'Ω')}`, `R2 ${si(v.r2, 'Ω')}`, `V2 ${v.v2} V`, `R3 ${si(v.r3, 'Ω')}`),
      answer: (v) => meshes(v).ia, unit: 'A',
      hint: 'R3 carries Ia − Ib downwards. In the right loop, the clockwise current goes into the plus side of V2.',
      solution: (v) => {
        const { ia, ib } = meshes(v)
        return r`In kΩ and mA.

Left: ${v.v1} = ${k(v.r1)}·$I_a$ + ${k(v.r3)}·($I_a - I_b$), so ${k(v.r1 + v.r3)}·$I_a$ − ${k(v.r3)}·$I_b$ = ${v.v1}.

Right: ${k(v.r3)}·($I_b - I_a$) + ${k(v.r2)}·$I_b$ + ${v.v2} = 0, so −${k(v.r3)}·$I_a$ + ${k(v.r2 + v.r3)}·$I_b$ = −${v.v2}.

From the right loop $I_b$ = (${k(v.r3)}·$I_a$ − ${v.v2}) ÷ ${k(v.r2 + v.r3)}. Put this into the left loop: $I_a$ = **${si(ia, 'A')}** and $I_b$ = ${si(ib, 'A')}.

Check with node A: ${v.v1} V − ${si(ia * v.r1, 'V')} = ${si(v.v1 - ia * v.r1, 'V')}, and R3 gives ${si((ia - ib) * v.r3, 'V')}.`
      },
    }),
    {
      id: 'verify-two-loops', kind: 'build', sim: 'blank',
      prompt: 'Solve this circuit by nodal analysis on paper, then let the simulator check you: V1 = 12 V through R1 = 1 kΩ into node A, V2 = 5 V through R2 = 2.2 kΩ into node A, and R3 = 3.3 kΩ from A to ground.',
      steps: [
        'Write the KCL equation for A and solve it. Write down the three currents too.',
        'Build the circuit and add a ground symbol on the lower wire.',
        'Point at a wire that is joined to node A and read its voltage.',
        'Read the current of each resistor. Find which one flows into V2 instead of out of it.',
        'Change R3 to 1 kΩ, solve again on paper, and compare.',
      ],
      checks: [
        { ask: 'Voltage of node A with R3 = 3.3 kΩ', unit: 'V', min: 8.08, max: 8.16, low: 'If it is 5.95 V, R1 and R2 are swapped. If it is 5.81 V, R3 is already 1 kΩ. If it is 5 V, R2 is bridged by a wire.', high: 'If it is 9.81 V, R3 is not connected. If it is 12 V, a wire bridges R1.' },
        { ask: 'Voltage of node A with R3 = 1 kΩ', unit: 'V', min: 5.78, max: 5.85, low: 'If it is 4.26 V, R1 and R2 are swapped. If it is 4.89 V, V2 is set to 0 V.', high: 'About 8.12 V belongs to R3 = 3.3 kΩ. If it is 6 V, V2 is not connected.' },
        {
          ask: 'With R3 = 3.3 kΩ, what does the 5 V supply do?',
          options: [
            { text: 'It takes in 1.42 mA, because A is above 5 V', correct: true, why: 'Current flows from 8.12 V to 5 V. A real 5 V regulator often cannot take current in: then its output voltage rises. Remember this when two supplies meet.' },
            { text: 'It gives 1.42 mA and helps to feed R3', why: 'The size is right but not the direction. Compare the voltage of A with 5 V.' },
            { text: 'It gives nothing, because V1 is stronger', why: '"Stronger" is not a rule. There are 3.12 V across R2, so a current must flow.' },
          ],
        },
      ],
      expect: 'With R3 = 3.3 kΩ: A is at 8.12 V. 3.88 mA comes from V1, 2.46 mA goes down R3 and 1.42 mA flows **into** V2, because A is above 5 V. With R3 = 1 kΩ: A is at 5.81 V, still above 5 V. If your paper result is above 12 V or below 0 V, look for a sign error.',
    },
    {
      id: 'cannot-be-right', kind: 'choice',
      prompt: 'Three students solve this circuit. Before you calculate anything: which result for node A **can** be right?',
      schematic: oneNode('12 V', '1.5 kΩ', '3.3 kΩ', '5 V', '6.8 kΩ'),
      hint: 'Resistors only share voltages that the sources give. What is the highest and the lowest voltage that touches node A through a resistor?',
      options: [
        { text: '8.5 V', correct: true, why: 'It lies between the lowest end (0 V) and the highest end (12 V) of the resistors at A. An exact calculation gives 8.52 V.' },
        { text: '13.1 V', why: 'Above 12 V, all three currents would leave A and none would arrive. That breaks the current law.' },
        { text: '−1.2 V', why: 'Below 0 V, all three currents would flow into A and none would leave. Look for a sign error.' },
      ],
    },
    numeric({
      id: 'two-nodes',
      vars: { v: [10, 12], i: [0.001, 0.002], r1: [1000, 2200], r2: [2200, 4700], r3: [1000], r4: [3300, 6800] },
      prompt: () => r`Two unknown nodes, one voltage source and one current source that pushes its current into B. Find the **voltage of node B**.`,
      schematic: (v) => [
        { t: 'V', a: [0, 0], b: [0, 4], label: `${v.v} V` }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', a: [2, 0], b: [5, 0], label: `R1 ${si(v.r1, 'Ω')}` }, { t: 'W', a: [5, 0], b: [8, 0] },
        { t: 'DOT', at: [6, 0] }, { t: 'R', a: [6, 0], b: [6, 4], label: `R2 ${si(v.r2, 'Ω')}` },
        { t: 'W', a: [6, 0], b: [6, -1] }, { t: 'TERM', at: [6, -1], label: 'A' },
        { t: 'R', a: [8, 0], b: [11, 0], label: `R3 ${si(v.r3, 'Ω')}` }, { t: 'W', a: [11, 0], b: [16, 0] },
        { t: 'DOT', at: [12, 0] }, { t: 'R', a: [12, 0], b: [12, 4], label: `R4 ${si(v.r4, 'Ω')}` },
        { t: 'W', a: [12, 0], b: [12, -1] }, { t: 'TERM', at: [12, -1], label: 'B' },
        { t: 'I', a: [16, 4], b: [16, 0], label: si(v.i, 'A') }, { t: 'W', a: [16, 4], b: [0, 4] },
        { t: 'DOT', at: [6, 4] }, { t: 'DOT', at: [12, 4] }, { t: 'GND', at: [6, 4] },
      ],
      answer: (v) => twoNodes(v).vb, unit: 'V',
      hint: 'Two equations: the currents leaving A add to zero, the currents leaving B add to the source current. Then remove V_A.',
      solution: (v) => {
        const { va, vb } = twoNodes(v), [g1, g2, g3, g4] = [1 / v.r1, 1 / v.r2, 1 / v.r3, 1 / v.r4]
        return r`In V, kΩ and mA.

Node A: ($V_A$ − ${v.v})/${k(v.r1)} + $V_A$/${k(v.r2)} + ($V_A - V_B$)/${k(v.r3)} = 0, so ${mS(g1 + g2 + g3)}·$V_A$ − ${mS(g3)}·$V_B$ = ${mS(v.v * g1)}.

Node B: ($V_B - V_A$)/${k(v.r3)} + $V_B$/${k(v.r4)} = ${v.i * 1000}, so −${mS(g3)}·$V_A$ + ${mS(g3 + g4)}·$V_B$ = ${v.i * 1000}.

From B: $V_A$ = ${mS((g3 + g4) / g3 / 1000)}·$V_B$ − ${v.i * v.r3}. Put this into A and solve: $V_B$ = **${si(vb, 'V')}**, and $V_A$ = ${si(va, 'V')}.

Check at B: (${si(vb, 'V', 4)} − ${si(va, 'V', 4)}) ÷ ${si(v.r3, 'Ω')} + ${si(vb, 'V', 4)} ÷ ${si(v.r4, 'Ω')} = ${si((vb - va) * g3 + vb * g4, 'A')}.`
      },
    }),
    {
      id: 'balance-every-node', kind: 'fault',
      prompt: 'V1 = 12 V, V2 = 6 V, and all five resistors are marked **1 kΩ**. The healthy circuit has 5.25 V at the left node and 3.75 V at the right one. R1, R5 and the supplies are tested and good. Measure both nodes, write KCL for each with the good values, and see which node does not balance.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 4], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', value: 1000, label: 'R1 1 kΩ', a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [6, 0] },
        { t: 'R', id: 'R2', value: 1000, a: [5, 0], b: [5, 4] }, { t: 'R', id: 'R3', value: 1000, a: [6, 0], b: [9, 0] },
        { t: 'W', a: [9, 0], b: [11, 0] }, { t: 'R', id: 'R4', value: 1000, a: [10, 0], b: [10, 4] },
        { t: 'R', value: 1000, label: 'R5 1 kΩ', a: [11, 0], b: [14, 0] }, { t: 'W', a: [14, 0], b: [15, 0] },
        { t: 'V', a: [15, 0], b: [15, 4], value: 6, label: '6 V' }, { t: 'W', a: [15, 4], b: [0, 4] }, { t: 'GND', at: [5, 4] },
      ],
      faults: [
        { id: 'R2', how: 'open', why: 'At the right node the three currents add up to zero, so R3 and R4 are good. At the left node the current through R1 equals the current through R3, so nothing is left for R2: it is open.' },
        { id: 'R3', how: 'open', why: 'Each node behaves as if the other did not exist: 6 V and 3 V, two simple dividers. No current crosses R3, although there are 3 V across it.' },
        { id: 'R4', how: 'open', why: 'The left node balances. The right node is at 6 V like the left node and like V2, so no current arrives through R3 or R5. A good R4 with 6 V across it would need 6 mA: it is open.' },
        { id: 'R4', how: 'value', value: 4700, why: 'The left node balances. At the right node, R3 and R5 together bring about 1.13 mA, but 5.32 V across 1 kΩ would need 5.32 mA. 5.32 V ÷ 1.13 mA = 4.7 kΩ: somebody fitted yellow, violet, red instead of brown, black, red.' },
      ],
      hint: 'With 1 kΩ everywhere, each voltage difference in volts is a current in mA. If only one node fails to balance, the bad part touches only that node. If both fail, it is between them.',
    },
    {
      id: 'draw-the-bridge', kind: 'wire',
      prompt: 'Draw a **bridge**, the circuit inside most scales. R1 = 1 kΩ goes from the supply to A and R2 = 2.2 kΩ from A to ground. R3 = 3.3 kΩ goes from the supply to B and R4 = 1 kΩ from B to ground. R5 = 1 kΩ connects A and B.',
      fixed: [
        { t: 'V', a: [0, 0], b: [0, 8], value: 10, label: '10 V' }, { t: 'GND', at: [0, 8] },
        { t: 'TERM', at: [6, 4], label: 'A' }, { t: 'TERM', at: [12, 4], label: 'B' },
      ],
      palette: [
        { t: 'R', id: 'R1', value: 1000 }, { t: 'R', id: 'R2', value: 2200 }, { t: 'R', id: 'R3', value: 3300 },
        { t: 'R', id: 'R4', value: 1000 }, { t: 'R', id: 'R5', value: 1000 },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [6, 4], name: 'A' }, { at: [12, 4], name: 'B' }],
      goals: [
        { text: 'Node A is at 5.60 V', measure: { v: [6, 4] }, min: 5.55, max: 5.65 },
        { text: 'Node B is at 3.75 V', measure: { v: [12, 4] }, min: 3.7, max: 3.8 },
      ],
      solution: [
        { t: 'W', a: [0, 0], b: [12, 0] }, { t: 'W', a: [12, 8], b: [0, 8] },
        { t: 'R', id: 'R1', value: 1000, a: [6, 0], b: [6, 3] }, { t: 'W', a: [6, 3], b: [6, 5] }, { t: 'R', id: 'R2', value: 2200, a: [6, 5], b: [6, 8] },
        { t: 'R', id: 'R3', value: 3300, a: [12, 0], b: [12, 3] }, { t: 'W', a: [12, 3], b: [12, 5] }, { t: 'R', id: 'R4', value: 1000, a: [12, 5], b: [12, 8] },
        { t: 'W', a: [6, 4], b: [7, 4] }, { t: 'R', id: 'R5', value: 1000, a: [7, 4], b: [10, 4] }, { t: 'W', a: [10, 4], b: [12, 4] },
      ],
      hint: 'Two dividers stand side by side on the same supply. R5 is the bar between their middle points.',
    },
    {
      id: 'balance-the-bridge', kind: 'circuit',
      prompt: 'Turn R4 until the bridge is **balanced**: no voltage between A and B, so no current in R5. Calculate R4 before you move the slider. Then think: does the value of R5 matter for this?',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 8], value: 5, label: '5 V' }, { t: 'W', a: [0, 0], b: [12, 0] },
        { t: 'R', id: 'R1', value: 1000, a: [6, 0], b: [6, 3] }, { t: 'W', a: [6, 3], b: [6, 5] }, { t: 'R', id: 'R2', value: 2200, a: [6, 5], b: [6, 8] },
        { t: 'R', id: 'R3', value: 3300, a: [12, 0], b: [12, 3] }, { t: 'W', a: [12, 3], b: [12, 5] }, { t: 'POT', id: 'R4', value: 5000, a: [12, 5], b: [12, 8] },
        { t: 'W', a: [6, 4], b: [7, 4] }, { t: 'R', id: 'R5', value: 10000, a: [7, 4], b: [10, 4] }, { t: 'W', a: [10, 4], b: [12, 4] },
        { t: 'W', a: [12, 8], b: [0, 8] }, { t: 'GND', at: [0, 8] },
      ],
      adjust: [{ id: 'R4', min: 1000, max: 10000, step: 20 }],
      analysis: { type: 'dc' }, probes: [{ at: [6, 4], name: 'A' }, { at: [12, 4], name: 'B' }],
      goals: [{ text: 'From A to B: between −5 mV and +5 mV', measure: { v: [6, 4], to: [12, 4] }, min: -0.005, max: 0.005 }],
      solution: { R4: 7260 },
      hint: 'If A and B are at the same voltage, both dividers have the same ratio.',
    },
    numeric({
      id: 'bridge-node',
      vars: { v: [10, 12], r1: [1000, 2200], r3: [2200, 4700], r4: [1000, 1500], r5: [1000, 3300] },
      prompt: () => r`No two resistors here are in series or in parallel, so you cannot reduce this circuit step by step. Write KCL for A and B and find the **voltage of node A**.`,
      schematic: (v) => [
        { t: 'V', a: [0, 0], b: [0, 6], label: `${v.v} V` }, { t: 'W', a: [0, 0], b: [12, 0] },
        { t: 'R', a: [5, 0], b: [5, 3], label: `R1 ${si(v.r1, 'Ω')}` }, { t: 'R', a: [5, 3], b: [5, 6], label: 'R2 3.3 kΩ' },
        { t: 'R', a: [12, 0], b: [12, 3], label: `R3 ${si(v.r3, 'Ω')}` }, { t: 'R', a: [12, 3], b: [12, 6], label: `R4 ${si(v.r4, 'Ω')}` },
        { t: 'W', a: [5, 3], b: [8, 3] }, { t: 'R', a: [8, 3], b: [11, 3], label: `R5 ${si(v.r5, 'Ω')}` }, { t: 'W', a: [11, 3], b: [12, 3] },
        { t: 'W', a: [5, 3], b: [4, 3] }, { t: 'TERM', at: [4, 3], label: 'A' }, { t: 'W', a: [12, 3], b: [13, 3] }, { t: 'TERM', at: [13, 3], label: 'B' },
        { t: 'W', a: [12, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
      ],
      answer: (v) => bridge(v).va, unit: 'V',
      hint: 'Three currents leave A: up to the supply, down to ground, across to B. Three leave B in the same way.',
      solution: (v) => {
        const { va, vb } = bridge(v), [g1, g2, g3, g4, g5] = [1 / v.r1, 1 / 3300, 1 / v.r3, 1 / v.r4, 1 / v.r5]
        return r`In V, kΩ and mA.

Node A: ($V_A$ − ${v.v})/${k(v.r1)} + $V_A$/3.3 + ($V_A - V_B$)/${k(v.r5)} = 0, so ${mS(g1 + g2 + g5)}·$V_A$ − ${mS(g5)}·$V_B$ = ${mS(v.v * g1)}.

Node B: ($V_B$ − ${v.v})/${k(v.r3)} + $V_B$/${k(v.r4)} + ($V_B - V_A$)/${k(v.r5)} = 0, so −${mS(g5)}·$V_A$ + ${mS(g3 + g4 + g5)}·$V_B$ = ${mS(v.v * g3)}.

Write $V_B$ from the second equation, put it into the first and solve: $V_A$ = **${si(va, 'V')}** and $V_B$ = ${si(vb, 'V')}.

Check at A: ${si((v.v - va) * g1, 'A', 4)} arrives through R1, and ${si(va * g2, 'A', 4)} + ${si((va - vb) * g5, 'A', 4)} = ${si(va * g2 + (va - vb) * g5, 'A', 4)} leaves.`
      },
    }),
    numeric({
      id: 'source-between-nodes',
      vars: { v: [9, 12], s: [1.5, 3], r1: [1000, 2200], r2: [4700], r3: [1000, 3300] },
      prompt: (v) => r`A ${v.s} V battery sits **between** two unknown nodes, with its plus on B. Find the **voltage of node B**.`,
      schematic: (v) => [
        { t: 'V', a: [0, 0], b: [0, 4], label: `${v.v} V` }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', a: [1, 0], b: [4, 0], label: `R1 ${si(v.r1, 'Ω')}` }, { t: 'W', a: [4, 0], b: [7, 0] },
        { t: 'R', a: [5, 0], b: [5, 4], label: `R2 ${si(v.r2, 'Ω')}` }, { t: 'W', a: [5, 0], b: [5, -1] }, { t: 'TERM', at: [5, -1], label: 'A' },
        { t: 'BAT', a: [10, 0], b: [7, 0], label: `${v.s} V` }, { t: 'W', a: [10, 0], b: [12, 0] },
        { t: 'R', a: [12, 0], b: [12, 4], label: `R3 ${si(v.r3, 'Ω')}` }, { t: 'W', a: [12, 0], b: [12, -1] }, { t: 'TERM', at: [12, -1], label: 'B' },
        { t: 'W', a: [12, 4], b: [0, 4] }, { t: 'GND', at: [5, 4] },
      ],
      answer: (v) => (v.v / v.r1 - v.s / v.r3) / (1 / v.r1 + 1 / v.r2 + 1 / v.r3) + v.s, unit: 'V',
      hint: 'You do not know the current in the battery, so draw one large circle around A, the battery and B. Only resistor currents cross the circle.',
      solution: (v) => {
        const g = 1 / v.r1 + 1 / v.r2 + 1 / v.r3, i = v.v / v.r1 - v.s / v.r3, va = i / g
        return r`The battery gives $V_B = V_A$ + ${v.s}.

KCL for A and B together, in V, kΩ and mA: ($V_A$ − ${v.v})/${k(v.r1)} + $V_A$/${k(v.r2)} + ($V_A$ + ${v.s})/${k(v.r3)} = 0.

Collect: $V_A$ × ${mS(g)} mS = ${mS(v.v / v.r1)} − ${mS(v.s / v.r3)} = ${mS(i)} mA, so $V_A$ = ${si(va, 'V', 4)}.

$V_B$ = ${si(va, 'V', 4)} + ${v.s} V = **${si(va + v.s, 'V')}**.`
      },
    }),
    {
      id: 'fewer-equations', kind: 'choice',
      prompt: 'Three batteries feed one load. You want the load voltage with as little work as possible. What do you choose?',
      schematic: [
        { t: 'V', a: [0, 3], b: [0, 6], label: 'V1' }, { t: 'R', a: [0, 0], b: [0, 3], label: 'R1' },
        { t: 'V', a: [4, 3], b: [4, 6], label: 'V2' }, { t: 'R', a: [4, 0], b: [4, 3], label: 'R2' },
        { t: 'V', a: [8, 3], b: [8, 6], label: 'V3' }, { t: 'R', a: [8, 0], b: [8, 3], label: 'R3' },
        { t: 'R', a: [12, 0], b: [12, 6], label: 'load' }, { t: 'W', a: [0, 0], b: [12, 0] }, { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'GND', at: [6, 6] },
      ],
      options: [
        { text: 'Nodal analysis with one equation', correct: true, why: 'Only the upper wire is unknown. Every source is connected to ground, so its upper end is known. One equation with four terms gives the load voltage directly.' },
        { text: 'Nodal analysis with four equations', why: 'The points between each source and its resistor are nodes too, but the sources fix their voltages. Known nodes need no equation.' },
        { text: 'Mesh analysis with three equations', why: 'It works: there are three inner loops. But three equations are more work than one, and you still have to turn the last current into a voltage.' },
        { text: 'Combine all four resistors in parallel', why: 'The resistors share the upper wire, but their lower ends are at different voltages. They are not in parallel.' },
      ],
    },
    {
      id: 'bipolar-to-chip', kind: 'circuit',
      prompt: 'A sensor VS gives **−10 V to +10 V**. The chip input at node A accepts only 0 V to 3.3 V. R1 brings the signal, R2 lifts it with a 3.3 V reference, R3 goes to ground. Use almost the full range: **3.0 V to 3.3 V** at +10 V and **0 V to 0.3 V** at −10 V. The sensor can give or take at most 0.35 mA.',
      parts: [
        { t: 'V', id: 'VS', value: 10, a: [0, 0], b: [0, 4] }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', id: 'R1', value: 33000, a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [8, 0] },
        { t: 'R', id: 'R3', value: 47000, a: [6, 0], b: [6, 4] }, { t: 'R', id: 'R2', value: 33000, a: [8, 0], b: [11, 0] },
        { t: 'W', a: [11, 0], b: [13, 0] }, { t: 'V', a: [13, 0], b: [13, 4], value: 3.3, label: '3.3 V' },
        { t: 'W', a: [13, 4], b: [0, 4] }, { t: 'GND', at: [6, 4] },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 100e3, e12: true }, { id: 'R2', min: 1000, max: 100e3, e12: true }, { id: 'R3', min: 1000, max: 100e3, e12: true }],
      analysis: { type: 'dc' }, probes: [{ at: [6, 0], name: 'A' }],
      goals: [
        { text: 'VS = +10 V: A is at 3.0 V to 3.3 V', measure: { v: [6, 0] }, when: { VS: 10 }, min: 3, max: 3.3 },
        { text: 'VS = −10 V: A is at 0 V to 0.3 V', measure: { v: [6, 0] }, when: { VS: -10 }, min: -0.001, max: 0.3 }, // not 0: a design that gives exactly 0 V reads -33 pV
        { text: 'VS = +10 V: the sensor gives at most 0.35 mA', measure: { i: 'R1' }, when: { VS: 10 }, max: 0.00035 },
        { text: 'VS = −10 V: the sensor takes at most 0.35 mA (negative: the current flows into the sensor)', measure: { i: 'R1' }, when: { VS: -10 }, min: -0.00035 },
      ],
      solution: { R1: 33000, R2: 10000, R3: 15000 },
      hint: 'Start with the low end: A is near 0 V when the current that R1 takes away equals the current that R2 brings. That gives the ratio R1 : R2. Then use the high end to find R3.',
    },
  ],
} satisfies Lesson as Lesson

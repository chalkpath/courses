import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))
const rad = (d: number) => d * Math.PI / 180

/** The circuit of the notes with numbers. R1 has no id: with a voltmeter a wrong R1 looks like an open R3. */
const ladder: Part[] = [
  { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 4], value: 9 },
  { t: 'R', a: [0, 0], b: [5, 0], value: 1000, label: 'R1 1 kΩ' }, { t: 'R', id: 'R3', a: [5, 0], b: [5, 4], value: 1000 },
  { t: 'R', id: 'R2', a: [5, 0], b: [10, 0], value: 1000 }, { t: 'R', id: 'R4', a: [10, 0], b: [10, 4], value: 1000 },
  { t: 'W', a: [0, 4], b: [10, 4] }, { t: 'GND', at: [5, 4] },
]

const twoNodes = (r1: string, r2: string, r3: string, r4: string, vs: string): Part[] => [
  { t: 'BAT', a: [0, 0], b: [0, 4], label: vs },
  { t: 'R', a: [0, 0], b: [5, 0], label: r1 }, { t: 'DOT', at: [5, 0] },
  { t: 'R', a: [5, 0], b: [5, 4], label: r3 },
  { t: 'R', a: [5, 0], b: [10, 0], label: r2 },
  { t: 'R', a: [10, 0], b: [10, 4], label: r4 },
  { t: 'W', a: [10, 0], b: [13, 0] }, { t: 'TERM', at: [13, 0], label: 'V2' },
  { t: 'W', a: [0, 4], b: [10, 4] }, { t: 'DOT', at: [5, 4] }, { t: 'GND', at: [5, 4] },
]
const mid = (v: { vs: number; r1: number; r2: number; r3: number; r4: number }) => {
  const g11 = 1 / v.r1 + 1 / v.r2 + 1 / v.r3
  const g22 = 1 / v.r2 + 1 / v.r4
  const det = g11 * g22 - 1 / v.r2 ** 2
  return { g11, g22, det, v2: v.vs / v.r1 / v.r2 / det }
}
const share = (v: { e1: number; e2: number; r1: number; r2: number; rl: number }) => {
  const bus = (v.e1 / v.r1 + v.e2 / v.r2) / (1 / v.r1 + 1 / v.r2 + 1 / v.rl)
  return { bus, i2: (v.e2 - bus) / v.r2 }
}

export default {
  id: 'linear-algebra',
  title: 'Vectors, matrices and systems of equations',
  goal: 'After this you can write a circuit as a matrix equation, solve it by hand or in Python, and read what its eigenvalues say about time.',
  videos: [
    { id: 'kYB8IZa5AuE', focus: 'A matrix is a machine that moves space. Its columns show where the basic arrows land.' },
    { id: 'eDb6iugi6Uk', focus: 'Solve a system of equations by hand by removing one unknown at a time.' },
    { id: 'PFDu9oVAE-g', focus: 'Eigenvectors keep their direction, and eigenvalues say how much they stretch. The control module needs this.' },
    { id: 'uQhTuRlWMxw', focus: 'When a system has one solution, and what it means when it has none.', optional: true },
    { id: 'XkY2DOUCWMU', focus: 'Why matrix multiplication works the way it does: one move after another.', optional: true },
  ],
  notes: r`
**A matrix equation is a tidy way to write many equations that must be true together.**

A **vector** is a list of numbers, for example all node voltages. A **matrix** is a table of numbers. Matrix times vector: each row of the matrix is multiplied with the vector, term by term, and added.

$$
\begin{bmatrix} a & b \\ c & d \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} ax + by \\ cx + dy \end{bmatrix}
$$

**Nodal analysis as a matrix:** $G\,v = i$. The conductance of a resistor is $1/R$, in siemens (S).

- Diagonal: the sum of all conductances at that node.
- Off the diagonal: **minus** the conductance between the two nodes.
- Right side: the currents that sources push into each node.

**Two unknowns:** the determinant is $D = ad - bc$. For right-hand sides $p$ and $q$:

$$
x = \frac{dp - bq}{D} \qquad y = \frac{aq - cp}{D}
$$

If $D = 0$ the matrix is **singular**: there is no single answer.

**Eigenvalues.** If $A x = \lambda x$, then $A$ only stretches $x$, by the factor $\lambda$. For $\dot x = A x$ (the dot means $d/dt$) every part of the response is $e^{\lambda t}$. For a 2×2 matrix solve $\lambda^2 - (a+d)\lambda + D = 0$. Negative $\lambda$ dies out with time constant $1/|\lambda|$. Positive $\lambda$ grows.

**Common mistake:** changing the order. $AB$ and $BA$ are usually different.
`,
  schematic: twoNodes('R1', 'R2', 'R3', 'R4', 'Vs'),
  exercises: [
    numeric({
      id: 'matrix-times-vector', reps: 3,
      vars: { r1: [100, 220], r3: [470, 1000], i1: [5e-3, 10e-3], i2: [1e-3, 2e-3] },
      prompt: (v) => r`Two loops of a circuit share the resistor $R_3$. The loop equations give the source voltages:

$$
\begin{bmatrix} V_1 \\ V_2 \end{bmatrix} = \begin{bmatrix} ${v.r1 + v.r3} & -${v.r3} \\ -${v.r3} & ${330 + v.r3} \end{bmatrix}\begin{bmatrix} I_1 \\ I_2 \end{bmatrix}
$$

The matrix is in ohms, $I_1$ = ${si(v.i1, 'A')} and $I_2$ = ${si(v.i2, 'A')}. What is **$V_1$**?`,
      answer: (v) => (v.r1 + v.r3) * v.i1 - v.r3 * v.i2, unit: 'V',
      hint: 'Only the first row is needed. Multiply term by term, then add.',
      solution: (v) => r`$V_1$ = ${v.r1 + v.r3} × ${si(v.i1, 'A')} − ${v.r3} × ${si(v.i2, 'A')} = ${n((v.r1 + v.r3) * v.i1)} − ${n(v.r3 * v.i2)} = **${si((v.r1 + v.r3) * v.i1 - v.r3 * v.i2, 'V')}**.`,
    }),
    {
      id: 'move-the-plane', kind: 'lab', lab: 'linear-map',
      prompt: 'First move the grid with a matrix and see what the determinant measures. Then switch to the circuit equations: each loop is a line, and the solution is where they cross. Find out what a determinant of zero looks like in both pictures.',
    },
    {
      id: 'diagonal-entry', kind: 'tap',
      prompt: r`You write $G\,v = i$ for this circuit. Node 1 is the point between R1, R2 and R3. Node 2 is the point between R2 and R4. Tap every resistor whose conductance is in the **diagonal entry of node 2**.`,
      parts: ladder.map((p) => (p.label === 'R1 1 kΩ' ? { ...p, id: 'R1' } : p)),
      answer: ['R2', 'R4'],
      hint: 'Put a finger on node 2. Which parts does it touch?',
      why: r`The diagonal entry is the sum of all conductances that touch the node: $1/R_2 + 1/R_4$. R2 appears a second time, with a minus sign, outside the diagonal, because it connects node 2 to node 1.`,
      wrong: {
        R1: 'R1 touches node 1 and the battery, not node 2.',
        R3: 'R3 goes from node 1 to ground. It belongs to the diagonal entry of node 1.',
        V1: 'The battery is a source. It goes to the right side of the equation.',
      },
    },
    numeric({
      id: 'two-by-two', reps: 3,
      vars: { a: [3, 5], b: [1, 2], d: [4, 6], p: [10, 20] },
      prompt: (v) => r`A circuit with two nodes gives (matrix in mS, currents in mA, so the voltages are in V):

$$
\begin{bmatrix} ${v.a} & -${v.b} \\ -${v.b} & ${v.d} \end{bmatrix}\begin{bmatrix} V_1 \\ V_2 \end{bmatrix} = \begin{bmatrix} ${v.p} \\ 2 \end{bmatrix}
$$

What is **$V_1$**?`,
      answer: (v) => (v.d * v.p + 2 * v.b) / (v.a * v.d - v.b ** 2), unit: 'V',
      hint: 'Find the determinant first. Two minus signs in one product give a plus.',
      solution: (v) => r`$D$ = ${v.a} × ${v.d} − (−${v.b})(−${v.b}) = ${v.a * v.d - v.b ** 2}.

$V_1 = \dfrac{dp - bq}{D}$ = (${v.d} × ${v.p} + ${v.b} × 2) ÷ ${v.a * v.d - v.b ** 2} = **${si((v.d * v.p + 2 * v.b) / (v.a * v.d - v.b ** 2), 'V')}**.`,
    }),
    numeric({
      id: 'two-node-circuit',
      vars: { vs: [9, 12], r1: [1000, 2200], r2: [1000, 3300], r3: [2200, 4700], r4: [1000, 4700] },
      prompt: (v) => r`Node 1 joins R1, R2 and R3. Node 2 joins R2 and R4. Write the 2×2 conductance matrix and find the **voltage at node 2**.`,
      schematic: (v) => twoNodes(`R1 ${si(v.r1, 'Ω')}`, `R2 ${si(v.r2, 'Ω')}`, `R3 ${si(v.r3, 'Ω')}`, `R4 ${si(v.r4, 'Ω')}`, `${v.vs} V`),
      answer: (v) => mid(v).v2, unit: 'V',
      hint: 'The battery and R1 push Vs/R1 into node 1. Working in mS and mA keeps the numbers small.',
      solution: (v) => r`In mS and mA:

$$
\begin{bmatrix} ${n(mid(v).g11 * 1e3)} & -${n(1e3 / v.r2)} \\ -${n(1e3 / v.r2)} & ${n(mid(v).g22 * 1e3)} \end{bmatrix}\begin{bmatrix} V_1 \\ V_2 \end{bmatrix} = \begin{bmatrix} ${n(v.vs / v.r1 * 1e3)} \\ 0 \end{bmatrix}
$$

$D$ = ${n(mid(v).g11 * 1e3)} × ${n(mid(v).g22 * 1e3)} − ${n(1e3 / v.r2)}² = ${n(mid(v).det * 1e6)}.

$V_2$ = ${n(1e3 / v.r2)} × ${n(v.vs / v.r1 * 1e3)} ÷ ${n(mid(v).det * 1e6)} = **${si(mid(v).v2, 'V')}**. Small differences come from the rounded numbers shown here.`,
    }),
    {
      id: 'circuit-from-matrix', kind: 'wire',
      prompt: r`Go the other way: from the matrix to the circuit. I1 pushes 1 mA into node V1 and I2 pushes 0.5 mA into node V2. Draw the three resistors that give this matrix (in mS), and choose their values:

$$
G = \begin{bmatrix} 1.10 & -1.00 \\ -1.00 & 1.455 \end{bmatrix}
$$

The goals test your circuit with both sources and with I1 alone.`,
      fixed: [
        { t: 'I', id: 'I1', a: [0, 6], b: [0, 0], value: 1e-3 }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [0, 0], b: [3, 0] }, { t: 'TERM', at: [3, 0], label: 'V1' },
        { t: 'I', id: 'I2', a: [15, 6], b: [15, 0], value: 0.5e-3 }, { t: 'GND', at: [15, 6] }, { t: 'W', a: [12, 0], b: [15, 0] }, { t: 'TERM', at: [12, 0], label: 'V2' },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }, { t: 'R', id: 'R3' }],
      analysis: { type: 'dc' }, probes: [{ at: [3, 0], name: 'V1' }, { at: [12, 0], name: 'V2' }],
      goals: [
        { text: 'V1 with both sources, 3.19 to 3.32 V', measure: { v: [3, 0] }, min: 3.19, max: 3.32 },
        { text: 'V2 with both sources, 2.53 to 2.63 V', measure: { v: [12, 0] }, min: 2.53, max: 2.63 },
        { text: 'V1 with I1 alone, 2.37 to 2.48 V', measure: { v: [3, 0] }, when: { I2: 0 }, min: 2.37, max: 2.48 },
        { text: 'V2 with I1 alone, 1.63 to 1.70 V', measure: { v: [12, 0] }, when: { I2: 0 }, min: 1.63, max: 1.7 },
      ],
      solution: [
        { t: 'R', id: 'R1', a: [3, 0], b: [3, 3], value: 10e3 }, { t: 'W', a: [3, 3], b: [3, 6] }, { t: 'GND', at: [3, 6] },
        { t: 'W', a: [3, 0], b: [6, 0] }, { t: 'R', id: 'R2', a: [6, 0], b: [9, 0], value: 1000 }, { t: 'W', a: [9, 0], b: [12, 0] },
        { t: 'R', id: 'R3', a: [12, 0], b: [12, 3], value: 2200 }, { t: 'W', a: [12, 3], b: [12, 6] }, { t: 'GND', at: [12, 6] },
      ],
      hint: 'The entry off the diagonal gives the resistor between the nodes. What is left of each diagonal entry goes to ground.',
    },
    {
      id: 'broken-ladder', kind: 'fault',
      prompt: r`Use the matrix as a tool. For the healthy circuit it gives 3.6 V at node 1 (above R3) and 1.8 V at node 2 (above R4). One part is broken. Measure, then ask: which entry of $G$ must have changed? An open resistor has the conductance 0, a shorted one has an extremely large conductance.`,
      parts: ladder,
      faults: [
        { id: 'R2', how: 'open', why: 'The entry between the nodes became 0. Nothing feeds node 2, so it is at 0 V. Node 1 has only R1 and R3 left, two equal resistors: 4.5 V.' },
        { id: 'R3', how: 'open', why: 'Node 1 lost 1/R3 and rose to 6 V. Node 2 is still half of node 1, because R2 and R4 are fine. Three equal resistors now share the 9 V.' },
        { id: 'R4', how: 'open', why: 'Node 2 lost its only path to ground. No current flows in R2, so both nodes have the same voltage, 4.5 V.' },
        { id: 'R4', how: 'short', why: 'Node 2 is tied to ground: 0 V. But node 1 is only 3 V, lower than normal, because R2 now goes straight to ground. With an open R2 node 1 would be higher.' },
      ],
      hint: 'Compare node 2 with node 1 first. The healthy ratio is one half.',
    },
    {
      id: 'singular-matrix', kind: 'choice',
      prompt: 'You draw a circuit in a simulator. It stops with the message "singular matrix". Which mistake in the drawing is the most likely cause?',
      options: [
        { text: 'One part of the circuit has no path to ground', correct: true, why: 'The voltages of that part could all be 1 V or all be 1000 V higher and every equation would still be true. There is no single answer, so the determinant is zero.' },
        { text: 'One resistor is far too large, such as 10 MΩ', why: 'A large resistor gives a small conductance, but not zero. The equations still have exactly one solution.' },
        { text: 'The supply voltage is too high for the parts', why: 'The supply is on the right side of the equation and does not change the matrix. A simulator does not know that a part would burn.' },
        { text: 'There are more resistors than voltage nodes', why: 'That is normal. The size of the matrix depends on the number of nodes, and extra resistors only change the numbers in it.' },
      ],
    },
    numeric({
      id: 'rotate-a-reading',
      vars: { x: [20, 50, 80], y: [10, 30], d: [30, 40, 60] },
      prompt: (v) => r`A distance sensor is mounted on a robot, turned ${v.d}° counterclockwise from the robot's forward direction. The sensor sees an object at $x$ = ${v.x} cm, $y$ = ${v.y} cm in its own axes. To change to robot axes, multiply by

$$
\begin{bmatrix} \cos ${v.d}° & -\sin ${v.d}° \\ \sin ${v.d}° & \cos ${v.d}° \end{bmatrix}
$$

What is the **x coordinate in robot axes**, in cm? Type a plain number.`,
      answer: (v) => v.x * Math.cos(rad(v.d)) - v.y * Math.sin(rad(v.d)), unit: '',
      hint: 'Only the first row of the matrix is needed for x. Is your calculator in degrees?',
      solution: (v) => r`First row times the vector:

$x'$ = ${v.x} × cos ${v.d}° − ${v.y} × sin ${v.d}° = ${n(v.x * Math.cos(rad(v.d)))} − ${n(v.y * Math.sin(rad(v.d)))} = **${n(v.x * Math.cos(rad(v.d)) - v.y * Math.sin(rad(v.d)))} cm**.`,
    }),
    numeric({
      id: 'eigenvalue-to-time', reps: 3,
      vars: { l1: [2, 5, 10], l2: [20, 40, 50, 100] },
      prompt: (v) => r`A circuit with two energy stores follows

$$
\begin{bmatrix} \dot x_1 \\ \dot x_2 \end{bmatrix} = \begin{bmatrix} 0 & 1 \\ -${v.l1 * v.l2} & -${v.l1 + v.l2} \end{bmatrix}\begin{bmatrix} x_1 \\ x_2 \end{bmatrix}
$$

with time in seconds. Find both eigenvalues. What is the **longest time constant**?`,
      answer: (v) => 1 / v.l1, unit: 's',
      hint: r`$\lambda^2 - (a + d)\lambda + D = 0$. Look for two numbers with this sum and this product.`,
      solution: (v) => r`$a + d$ = −${v.l1 + v.l2} and $D$ = 0 × (−${v.l1 + v.l2}) − 1 × (−${v.l1 * v.l2}) = ${v.l1 * v.l2}.

$\lambda^2 + ${v.l1 + v.l2}\lambda + ${v.l1 * v.l2} = (\lambda + ${v.l1})(\lambda + ${v.l2}) = 0$, so $\lambda$ = −${v.l1} and −${v.l2} per second.

The one closest to zero is the slowest: $\tau$ = 1 ÷ ${v.l1} = **${si(1 / v.l1, 's')}**. The other one dies out after ${si(1 / v.l2, 's')}.`,
    }),
    {
      id: 'words-to-circuits', kind: 'match',
      prompt: 'Match each mathematical idea to its meaning in a circuit.',
      pairs: [
        [r`The vector $v$ in $Gv = i$`, 'All unknown node voltages'],
        [r`A diagonal entry of $G$`, 'Total conductance connected to one node'],
        [r`A zero away from the diagonal of $G$`, 'Two nodes with no part directly between them'],
        [r`A small negative eigenvalue of $\dot x = Ax$`, 'A slow part of the response that dies out'],
        [r`A positive eigenvalue of $\dot x = Ax$`, 'A response that grows until something limits it'],
      ],
      why: r`$G$ describes how nodes are connected, so its zeros show missing connections. The eigenvalues of $A$ describe time: each gives a term $e^{\lambda t}$. A negative one decays, and the closer it is to zero, the slower it is.`,
    },
    numeric({
      id: 'slowest-time-constant',
      vars: { res: [1e3, 4.7e3, 10e3], c: [100e-9, 1e-6, 10e-6] },
      prompt: (v) => r`Two equal RC stages (${si(v.res, 'Ω')}, ${si(v.c, 'F')}) are connected one after the other. With the input at 0 V, the two capacitor voltages follow

$$
\begin{bmatrix} \dot v_1 \\ \dot v_2 \end{bmatrix} = \frac{1}{RC}\begin{bmatrix} -2 & 1 \\ 1 & -1 \end{bmatrix}\begin{bmatrix} v_1 \\ v_2 \end{bmatrix}
$$

What is the **slowest time constant** of this circuit?`,
      answer: (v) => v.res * v.c * 2 / (3 - Math.sqrt(5)), unit: 's',
      hint: 'Find the eigenvalues of the matrix without the factor 1/RC. The one closest to zero is the slowest.',
      solution: (v) => r`$a + d = -3$ and $D = (-2)(-1) - 1 \times 1 = 1$, so $\lambda^2 + 3\lambda + 1 = 0$.

$\lambda = \dfrac{-3 \pm \sqrt{5}}{2}$ = −0.382 and −2.618, each divided by $RC$ = ${si(v.res * v.c, 's')}.

Slowest: $\tau = \dfrac{RC}{0.382}$ = 2.618 × ${si(v.res * v.c, 's')} = **${si(v.res * v.c * 2 / (3 - Math.sqrt(5)), 's')}**.

Two stages that did not affect each other would each have $\tau = RC$. Here it is slower, because the current of the second stage also flows through the first resistor.`,
    }),
    {
      id: 'solve-a-ladder', kind: 'build', sim: 'blank',
      prompt: r`Let the computer solve three nodes, then check it against a simulated circuit. The circuit: 9 V feeds a chain of three 1 kΩ resistors. After each one there is a 2.2 kΩ resistor to ground. In Colab:

${F}py
import numpy as np

a, b = 1 / 1000, 1 / 2200        # conductances in siemens
G = np.array([[2*a + b, -a,      0],
              [-a,      2*a + b, -a],
              [0,       -a,      a + b]])
i = np.array([9 * a, 0, 0])
print(np.linalg.solve(G, i))
${F}`,
      steps: [
        'Draw the circuit on paper and number the nodes 1, 2, 3 from the battery. Explain each entry of G to yourself. Why does the last diagonal entry have only one "a"?',
        'Run the code and write down the three voltages.',
        'Build the same circuit in the simulator here. Point at each node to read its voltage.',
        'Break it on purpose: replace the last row of G by zeros and run it again.',
      ],
      checks: [
        { ask: 'Voltage at node 1 in the simulator', unit: 'V', min: 4.7, max: 4.85, low: 'Is the source 9 V? A 5 V source gives 2.65 V.', high: 'A higher voltage means that a 2.2 kΩ resistor is not connected to ground.' },
        { ask: 'Voltage at node 3 in the simulator', unit: 'V', min: 1.8, max: 1.9, low: 'Check the values of the chain: three times 1 kΩ. And is this the last node?', high: '2.7 V is node 2. If all nodes are too high, look for a missing ground connection.' },
        {
          ask: 'What does Python say when the last row of G is all zeros?',
          options: [
            { text: 'An error: Singular matrix', correct: true, why: 'Node 3 has no equation any more, so no single answer exists.' },
            { text: 'Zero volts for node 3', why: 'Zero volts would need an equation that says so. A row of zeros says nothing about node 3. Is the whole row zero?' },
            { text: 'The same three voltages as before', why: 'Then the changed matrix was not used. Run the cell with G again.' },
          ],
        },
      ],
      expect: r`The voltages are 4.765 V, 2.697 V and 1.854 V. The simulator shows the same values.

Node 3 has only two resistors: one 1 kΩ to node 2 and one 2.2 kΩ to ground. That is why it has one "a".

With the last row at zero, Python answers "Singular matrix": node 3 no longer has an equation.

If the simulator differs, check that all three 2.2 kΩ resistors go to the same ground and that the battery has its positive side on the chain.`,
    },
    numeric({
      id: 'parallel-batteries',
      vars: { e1: [12.6, 12.8], e2: [11.8, 12.1], r1: [0.1, 0.12], r2: [0.15, 0.2], rl: [4.7, 10] },
      prompt: (v) => r`Design decision. Someone connects two lead-acid batteries directly in parallel to feed a ${v.rl} Ω load. Battery 1 is full: ${v.e1} V with ${v.r1} Ω inside. Battery 2 is older: ${v.e2} V with ${v.r2} Ω inside. What **current** does battery 2 deliver? Use a minus sign if current flows **into** it. Then decide if this connection is acceptable.`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 3], b: [0, 6], label: `E1 ${v.e1} V` }, { t: 'R', a: [0, 0], b: [0, 3], label: `${v.r1} Ω` },
        { t: 'BAT', a: [6, 3], b: [6, 6], label: `E2 ${v.e2} V` }, { t: 'R', a: [6, 0], b: [6, 3], label: `${v.r2} Ω` },
        { t: 'W', a: [0, 0], b: [12, 0] }, { t: 'W', a: [0, 6], b: [12, 6] },
        { t: 'R', a: [12, 0], b: [12, 6], label: `Load ${v.rl} Ω` },
        { t: 'DOT', at: [6, 0] }, { t: 'DOT', at: [6, 6] }, { t: 'GND', at: [6, 6] },
      ],
      answer: (v) => share(v).i2, unit: 'A',
      hint: 'There is only one unknown node: the shared positive line. Find its voltage first.',
      solution: (v) => r`Node equation: $V = \dfrac{E_1/r_1 + E_2/r_2}{1/r_1 + 1/r_2 + 1/R_L}$ = ${(v.e1 / v.r1 + v.e2 / v.r2).toFixed(2)} ÷ ${(1 / v.r1 + 1 / v.r2 + 1 / v.rl).toFixed(3)} = ${share(v).bus.toFixed(3)} V.

$I_2 = (E_2 - V)/r_2$ = (${v.e2} − ${share(v).bus.toFixed(3)}) ÷ ${v.r2} = **${si(share(v).i2, 'A')}**.

The sign is negative: the full battery **charges** the old one with an uncontrolled current instead of sharing the load. Not acceptable without a part that blocks reverse current in each branch.`,
    }),
  ],
} satisfies Lesson as Lesson

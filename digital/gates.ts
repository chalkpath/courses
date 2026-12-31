import { numeric } from '../../lib/numeric'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'gates',
  title: 'Logic gates and Boolean algebra',
  goal: 'After this you can turn a rule in words into gates, simplify it with Boolean algebra, and explain how CMOS transistors make a gate.',
  videos: [
    { id: 'INEtYZqtjTo', focus: 'What each gate does, and how switches made of transistors build it.' },
    { id: 'RMe69AdlFdI', focus: 'The laws you use to simplify expressions. Pause and prove two of them with a truth table.' },
    { id: 'W7YTfLaPWRY', focus: 'De Morgan\'s law: how to move an inversion through AND and OR.' },
    { id: '1rZyGL1K5QI', optional: true, focus: 'How MOSFETs are arranged to build real gates.' },
  ],
  notes: `A **gate** is a circuit whose output is a fixed logic function of its inputs. 1 means "true" (usually a high voltage), 0 means "false".

| A | B | AND $AB$ | OR $A+B$ | NAND $\\overline{AB}$ | NOR $\\overline{A+B}$ | XOR $A \\oplus B$ |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

A table like this is a **truth table**. The bar means NOT. In Boolean algebra $+$ is OR, and writing letters together is AND.

### Laws worth knowing
- $A + AB = A$ and $A + \\overline{A}B = A + B$
- $AB + A\\overline{B} = A$
- De Morgan: $\\overline{AB} = \\overline{A} + \\overline{B}$ and $\\overline{A+B} = \\overline{A}\\,\\overline{B}$

Rule for De Morgan: break the bar, change the operator. Any circuit can be built from NAND alone.

### CMOS
CMOS gates use PMOS transistors to pull the output up and NMOS transistors to pull it down. In the inverter below, a high input turns the NMOS on and the PMOS off, so the output is low. In a steady state only one side conducts, so almost no supply current flows.

### Active-low signals
A signal that is "true" when it is 0 is **active-low**, written $\\overline{EN}$ or \`nEN\`. Reset pins are often active-low.

### Common mistake
$\\overline{AB}$ is not $\\overline{A}\\,\\overline{B}$. Test A = 1, B = 0: the first gives 1, the second gives 0.`,
  schematic: [
    { t: 'VCC', at: [3, 1], label: '3.3 V' },
    { t: 'PMOS', at: [2, 2], label: 'PMOS' },
    { t: 'W', a: [3, 3], b: [3, 5] },
    { t: 'NMOS', at: [2, 6], label: 'NMOS' },
    { t: 'GND', at: [3, 7] },
    { t: 'W', a: [2, 2], b: [2, 6] },
    { t: 'W', a: [0, 4], b: [2, 4] },
    { t: 'TERM', at: [0, 4], label: 'A' },
    { t: 'DOT', at: [2, 4] },
    { t: 'W', a: [3, 4], b: [6, 4] },
    { t: 'DOT', at: [3, 4] },
    { t: 'TERM', at: [6, 4], label: 'NOT A' },
  ],
  exercises: [
    {
      id: 'gate-waves',
      kind: 'grid',
      look: 'timing',
      prompt: 'Signals A and B enter a NAND gate and an XOR gate. Draw both outputs. Gate delay is too short to see here.',
      rows: [
        { label: 'A', given: '001110011100' },
        { label: 'B', given: '000111001011' },
        { label: 'NAND', answer: '111001110111' },
        { label: 'XOR', answer: '001001010111' },
      ],
      hint: 'Go through the columns one by one. For NAND, look for the columns where both inputs are 1.',
      why: 'NAND is 0 only where A and B are both 1. XOR is 1 where they differ. An oscilloscope with two channels shows you exactly this picture, so you can test a gate without a truth table.',
    },
    {
      id: 'run-permit',
      kind: 'logic',
      prompt: 'A machine may run only while the start signal `S` is 1, the guard-closed signal `G` is 1, and the fault signal `F` is 0. Write the run signal.',
      inputs: ['S', 'G', 'F'],
      target: 'S & G & !F',
      maxLiterals: 3,
      hint: '"Only while all of these" is one kind of gate. Which of the three signals has to be 0?',
      why: r`$S\,G\,\overline{F}$. All conditions must hold at once, so they are joined with AND. The fault must be absent, so it enters inverted. With an OR in the wrong place the machine would run with the guard open.`,
    },
    {
      id: 'lab',
      kind: 'lab',
      lab: 'logic-gates',
      prompt: 'Choose the type of each of the four gates and compare the truth table with the target. Predict the output before you change an input. Discover how changing one gate turns "all three" into "at least two of three".',
    },
    {
      id: 'expression-table',
      kind: 'grid',
      look: 'table',
      prompt: r`Fill in the truth table of $Y = AB + \overline{C}$ and of $Z = \overline{A + BC}$.`,
      rows: [
        { label: 'A', given: '00001111' },
        { label: 'B', given: '00110011' },
        { label: 'C', given: '01010101' },
        { label: 'Y', answer: '10101011' },
        { label: 'Z', answer: '11100000' },
      ],
      hint: 'AND goes before OR, as multiplication goes before addition. The long bar over Z inverts the finished result.',
      why: r`$Y$ is 1 in every row with $C = 0$, and also where $A$ and $B$ are both 1. For $Z$, first find where $A + BC$ is 1: all four rows with $A = 1$, and the row 011. $Z$ is the opposite. By De Morgan, $Z = \overline{A}\,(\overline{B} + \overline{C})$.`,
    },
    numeric({
      id: 'or-rows',
      vars: { n: [3, 4, 5, 6] },
      prompt: (v) => `A cabinet has ${v.n} door switches. Each gives 1 when its door is open. An OR gate with ${v.n} inputs lights a lamp when any door is open. How many of the possible input combinations light the lamp?`,
      hint: 'It is easier to count the combinations that keep it dark.',
      answer: (v) => 2 ** v.n - 1,
      unit: '',
      tolerance: 0,
      solution: (v) => `${v.n} inputs give $2^{${v.n}}$ = ${2 ** v.n} combinations. The lamp is dark only when every input is 0, which is one combination. So ${2 ** v.n} − 1 = **${2 ** v.n - 1}** light it.`,
    }),
    {
      id: 'algebra-match',
      kind: 'match',
      prompt: 'Match each expression with an equal, simpler or De Morgan form.',
      hint: 'When you are not sure, write the four rows of the truth table.',
      pairs: [
        [r`$\overline{A + B}$`, r`$\overline{A}\,\overline{B}$`],
        [r`$\overline{A\,B}$`, r`$\overline{A} + \overline{B}$`],
        [r`$A + A\,B$`, `$A$`],
        [r`$A + \overline{A}\,B$`, `$A + B$`],
        [r`$A \oplus 1$`, r`$\overline{A}$`],
      ],
      why: r`Break the bar and swap the operator for the first two. In $A + AB$ the second term adds nothing: it is 1 only when $A$ already is. In $A + \overline{A}B$, the case $A = 1$ is already covered, so $\overline{A}$ is not needed. XOR with 1 always flips the bit.`,
    },
    {
      id: 'controlled-inverter',
      kind: 'grid',
      look: 'timing',
      prompt: 'A data signal D and a control signal C enter an XOR gate and an AND gate. Draw both outputs. Then say in your own words what C does in each case.',
      rows: [
        { label: 'D', given: '010110010110' },
        { label: 'C', given: '000000111111' },
        { label: 'XOR', answer: '010110101001' },
        { label: 'AND', answer: '000000010110' },
      ],
      hint: 'Do the half with C = 0 first, then the half with C = 1.',
      why: 'With C = 0 the XOR gate passes D, with C = 1 it inverts D: it is an inverter that you can switch on and off. The AND gate is a door: closed (always 0) with C = 0, open with C = 1. You will meet both tricks again in adders and in clock enables.',
    },
    {
      id: 'shorter-lamp',
      kind: 'logic',
      prompt: r`A colleague drives a lamp with $Y = AB + \overline{A}B + A\overline{B}$ and needs three AND gates, two inverters and an OR gate. Write the same function with only **2 letters**.`,
      inputs: ['A', 'B'],
      target: 'A | B',
      maxLiterals: 2,
      hint: r`Use a term twice: $AB$ may be combined with each of the other two.`,
      why: r`$AB + A\overline{B} = A$ and $AB + \overline{A}B = B$, so $Y = A + B$. One OR gate does the work of six. A term may be used more than once because $X + X = X$.`,
    },
    {
      id: 'cmos-nand-tap',
      kind: 'tap',
      prompt: 'This is a CMOS NAND gate. P1 and N1 share input A. P2 and N2 share input B. Now A = 1 and B = 0. Click **all** the transistors that are switched on.',
      parts: [
        { t: 'VCC', at: [3, 1], label: '3.3 V' },
        { t: 'W', a: [3, 1], b: [10, 1] },
        { t: 'PMOS', id: 'P1', at: [2, 2], label: 'P1' },
        { t: 'PMOS', id: 'P2', at: [9, 2], label: 'P2' },
        { t: 'W', a: [3, 3], b: [12, 3] },
        { t: 'TERM', at: [12, 3], label: 'Y' },
        { t: 'DOT', at: [3, 3] },
        { t: 'DOT', at: [10, 3] },
        { t: 'W', a: [3, 3], b: [3, 4] },
        { t: 'NMOS', id: 'N1', at: [2, 5], label: 'N1' },
        { t: 'NMOS', id: 'N2', at: [2, 7], label: 'N2' },
        { t: 'GND', at: [3, 8] },
        { t: 'W', a: [2, 2], b: [2, 5] },
        { t: 'W', a: [0, 5], b: [2, 5] },
        { t: 'DOT', at: [2, 5] },
        { t: 'TERM', at: [0, 5], label: 'A' },
        { t: 'W', a: [0, 7], b: [2, 7] },
        { t: 'TERM', at: [0, 7], label: 'B' },
        { t: 'W', a: [7, 2], b: [9, 2] },
        { t: 'TERM', at: [7, 2], label: 'B' },
      ],
      answer: ['P2', 'N1'],
      hint: 'An NMOS conducts with a high gate, a PMOS with a low gate.',
      why: 'P2 has a low gate, so it connects Y to 3.3 V. N1 has a high gate, so it is on too, but it is in series with N2, which is off. There is no path from Y to ground, and nothing fights P2: Y is a clean 1.',
      wrong: {
        P1: 'The gate of P1 is A, which is high. A PMOS is off with a high gate.',
        N2: 'The gate of N2 is B, which is low. An NMOS is off with a low gate.',
      },
    },
    {
      id: 'draw-inverter',
      kind: 'wire',
      prompt: 'Draw a CMOS inverter from memory. The input A comes from a source of 0 V or 3.3 V. The output Y must be the opposite level, and in both states **no current** may flow from the supply. There is one resistor in the box. Decide if you need it.',
      fixed: [
        { t: 'V', id: 'VA', a: [0, 4], b: [0, 8], value: 3.3 },
        { t: 'GND', at: [0, 8] },
        { t: 'TERM', at: [2, 4], label: 'A' },
        { t: 'W', a: [0, 4], b: [2, 4] },
        { t: 'VCC', id: 'VDD', at: [7, 0], value: 3.3, label: '3.3 V' },
        { t: 'GND', at: [7, 8] },
        { t: 'TERM', at: [11, 4], label: 'Y' },
      ],
      palette: [
        { t: 'PMOS', id: 'P1', value: 1, k: 0.02 },
        { t: 'NMOS', id: 'N1', value: 1, k: 0.02 },
        { t: 'R', id: 'R1', value: 10e3 },
      ],
      analysis: { type: 'dc' },
      probes: [{ at: [11, 4], name: 'Y' }],
      goals: [
        { text: 'Y with A = 3.3 V, at most 0.1 V', measure: { v: [11, 4] }, max: 0.1 },
        { text: 'Y with A = 0 V, at least 3.2 V', measure: { v: [11, 4] }, when: { VA: 0 }, min: 3.2 },
        { text: 'Supply current with A = 3.3 V, below 1 µA', measure: { i: 'VDD' }, min: -1e-6, max: 1e-6 },
        { text: 'Supply current with A = 0 V, below 1 µA', measure: { i: 'VDD' }, when: { VA: 0 }, min: -1e-6, max: 1e-6 },
      ],
      solution: [
        { t: 'PMOS', id: 'P1', at: [6, 1], value: 1, k: 0.02 },
        { t: 'NMOS', id: 'N1', at: [6, 7], value: 1, k: 0.02 },
        { t: 'W', a: [7, 2], b: [7, 6] },
        { t: 'W', a: [6, 1], b: [6, 7] },
        { t: 'W', a: [2, 4], b: [6, 4] },
        { t: 'W', a: [7, 4], b: [11, 4] },
      ],
      hint: 'Which transistor must connect Y to 3.3 V when A is low? Both gates get the same signal.',
    },
    {
      id: 'active-low-write',
      kind: 'logic',
      prompt: 'A memory chip is written when its input `nWE` is **0**. (The n says active-low.) A write may happen only when the chip is selected (`nCS` = 0), the processor asks for a write (`nWR` = 0), and the write lock is off (`LOCK` = 0). In every other case `nWE` must stay 1. Write `nWE` with 3 letters.',
      inputs: ['nCS', 'nWR', 'LOCK'],
      target: 'nCS | nWR | LOCK',
      maxLiterals: 3,
      hint: 'Ask the opposite question: which conditions keep the output at 1?',
      why: r`"All three must be 0 to give a 0" is the same as "any 1 gives a 1", which is an OR gate. This is De Morgan at work: $\overline{\overline{A}\,\overline{B}\,\overline{C}} = A + B + C$. With active-low signals, an OR gate does the job of "and".`,
    },
    {
      id: 'or-from-nand',
      kind: 'choice',
      prompt: r`The only chip left in your box is a 74HC00 with four 2-input NAND gates. You need $Y = A + B$. What do you build?`,
      hint: 'A NAND with both inputs joined is an inverter. Then use De Morgan.',
      options: [
        { text: 'Invert A, invert B, then NAND the two results', correct: true, why: r`$\overline{\overline{A}\,\overline{B}} = A + B$. It uses three of the four gates.` },
        { text: 'NAND A with B, then invert the result once', why: r`This gives $AB$, an AND gate. The bar is removed, but the operator stays AND.` },
        { text: 'NAND A with B, then NAND that result with A', why: r`This gives $\overline{\overline{AB}\,A} = AB + \overline{A} = \overline{A} + B$. It is 0 for A = 1, B = 0, where OR gives 1.` },
        { text: 'Nothing: OR needs a real OR gate or a NOR gate', why: 'NAND is universal: any logic function can be built from it. That is one reason why the 74HC00 is so common.' },
      ],
    },
    {
      id: 'xor-from-nands',
      kind: 'build',
      sim: 'xor.txt',
      prompt: `Investigate an XOR made only from four 2-input NAND gates. If you have a 74HC00 and a breadboard, build the same circuit there afterwards.`,
      steps: [
        'Label the four gates 1 to 4 from left to right on paper: gate 1 receives both inputs, gates 2 and 3 receive one input each plus the output of gate 1, gate 4 makes the final output.',
        'For the inputs 0 0, 0 1, 1 0 and 1 1, write down on paper what each of the four gates should output.',
        'Click the inputs in the simulator to set each case, and compare every gate with your table.',
        r`Write the expression for the output of each gate, and use De Morgan to show that the last one is $A\overline{B} + \overline{A}B$.`,
        'On a breadboard: 74HC00, 5 V on pin 14, ground on pin 7, a 100 nF capacitor between them, and an LED with 1 kΩ at the output. Connect each of the two inputs with a wire to 5 V or to ground, and never leave one open.',
      ],
      checks: [
        { ask: 'For how many of the four input combinations is the final output 1?', unit: '', min: 1.9, max: 2.1, low: 'One of the inputs probably does not reach both of its gates. Each input goes to gate 1 and to one of the gates 2 and 3.', high: 'With three ones you may be looking at the output of gate 1, not at gate 4.' },
        {
          ask: 'The upper input is 1 and the lower input is 0. Which gate has output 0?',
          options: [
            { text: 'Only gate 2, which gets the upper input', correct: true, why: 'Gate 1 gives 1, so gate 2 sees 1 and 1 and gives 0. That forces gate 4 to 1.' },
            { text: 'Only gate 3, which gets the lower input', why: 'Gate 3 has a 0 at its input, so a NAND gives 1.' },
            { text: 'Only gate 1, which gets both of the inputs', why: 'Gate 1 gives 0 only when both inputs are 1.' },
          ],
        },
      ],
      expect: 'The final output is 0, 1, 1, 0 for inputs 00, 01, 10, 11. Gate 1 is low only for 11. If the breadboard output is unstable or changes when your hand is near, an input is floating. If it is always high, check that both inputs reach gate 1.',
    },
    {
      id: 'nand-lamp-fault',
      kind: 'fault',
      prompt: 'A NAND gate made of four MOSFETs drives an LED that lights when the output Y is low. (An LED conducts from the supply towards Y and drops about 2 V.) Both switches are closed, so A and B should be high, Y should be 0 V and the LED should be on. It is dark. Measure, then name the broken part.',
      parts: [
        { t: 'VCC', at: [0, -1], value: 5, label: '5 V' },
        { t: 'SW', id: 'SA', a: [0, -1], b: [0, 2], closed: true, label: 'SA' },
        { t: 'R', a: [0, 2], b: [0, 5], value: 10e3, label: '10 kΩ' },
        { t: 'GND', at: [0, 5] },
        { t: 'DOT', at: [0, 2] },
        { t: 'W', a: [0, 2], b: [8, 2] },
        { t: 'W', a: [8, 2], b: [8, 6] },
        { t: 'VCC', at: [4, 5], value: 5, label: '5 V' },
        { t: 'SW', id: 'SB', a: [4, 5], b: [4, 8], closed: true, label: 'SB' },
        { t: 'R', a: [4, 8], b: [4, 11], value: 10e3, label: '10 kΩ' },
        { t: 'GND', at: [4, 11] },
        { t: 'DOT', at: [4, 8] },
        { t: 'W', a: [4, 8], b: [8, 8] },
        { t: 'DOT', at: [7, 8] },
        { t: 'W', a: [7, 8], b: [7, 12] },
        { t: 'W', a: [7, 12], b: [12, 12] },
        { t: 'W', a: [12, 12], b: [12, 2] },
        { t: 'W', a: [12, 2], b: [13, 2] },
        { t: 'VCC', at: [9, 1], value: 5, label: '5 V' },
        { t: 'W', a: [9, 1], b: [14, 1] },
        { t: 'PMOS', id: 'P1', at: [8, 2], value: 1, k: 0.05, label: 'P1' },
        { t: 'PMOS', id: 'P2', at: [13, 2], value: 1, k: 0.05, label: 'P2' },
        { t: 'W', a: [9, 3], b: [18, 3] },
        { t: 'DOT', at: [9, 3] },
        { t: 'DOT', at: [14, 3] },
        { t: 'W', a: [9, 3], b: [9, 5] },
        { t: 'NMOS', id: 'N1', at: [8, 6], value: 1, k: 0.05, label: 'N1' },
        { t: 'NMOS', id: 'N2', at: [8, 8], value: 1, k: 0.05, label: 'N2' },
        { t: 'GND', at: [9, 9] },
        { t: 'VCC', at: [18, -3], value: 5, label: '5 V' },
        { t: 'R', id: 'R1', a: [18, -3], b: [18, 0], value: 330 },
        { t: 'LED', id: 'D1', a: [18, 0], b: [18, 3], value: 2, label: 'D1' },
      ],
      faults: [
        { id: 'SA', how: 'open', why: 'A reads 0 V although its switch is closed. With A = 0 the NAND must give 1: P1 is on, N1 is off, and the gate itself is healthy.' },
        { id: 'SB', how: 'open', why: 'B reads 0 V although its switch is closed. A NAND with one low input gives a high output, so do not blame the transistors.' },
        { id: 'N1', how: 'open', why: 'A and B are both high, but Y is not pulled down. The point between N1 and N2 reads 0 V, so N2 conducts and the break is above it.' },
        { id: 'N2', how: 'open', why: 'A and B are both high, and the point between N1 and N2 is high as well, at about 4 V. N1 conducts, so the break is below that point.' },
        { id: 'D1', how: 'open', why: 'Y is 0 V, so the gate works. The full 5 V stands at the top of the LED: no current flows through R1.' },
      ],
      hint: 'Measure Y first. Is it the level the lamp needs? Then check whether the gate received two ones.',
    },
    {
      id: 'press-interlock',
      kind: 'logic',
      prompt: 'Rule for a small press. It closes only when **both** hand buttons `L` and `R` are pressed, and the guard is closed (`G` = 1). In setup mode (`M` = 1) the guard may be open, but both hands are still needed. Write the signal that closes the press. At most 4 letters.',
      inputs: ['L', 'R', 'G', 'M'],
      target: 'L & R & (G | M)',
      maxLiterals: 4,
      hint: 'Which part of the rule is always needed? Write that first, then put the choice in brackets.',
      why: r`$L\,R\,(G + M)$. Written without brackets, $LRG + LRM$ is also correct but uses 6 letters. Forgetting the brackets, $LRG + M$, is dangerous: in setup mode the press would close with no hands on the buttons. A real press does this with a certified safety relay, not with ordinary gates.`,
    },
    numeric({
      id: 'nand-chip-count',
      vars: { a: [2, 3, 4], o: [1, 2, 3], n: [1, 3] },
      prompt: (v) => `Design decision. Your circuit needs ${v.a} AND gates, ${v.o} OR gate${v.o > 1 ? 's' : ''} and ${v.n} inverter${v.n > 1 ? 's' : ''}, all with 2 inputs or fewer. To keep one part on the shopping list, you build everything from 74HC00 chips (four 2-input NAND gates each), gate by gate and without simplifying. How many chips do you need?`,
      hint: 'First find how many NAND gates replace one AND, one OR and one inverter.',
      answer: (v) => Math.ceil((2 * v.a + 3 * v.o + v.n) / 4),
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const g = 2 * v.a + 3 * v.o + v.n
        return `An inverter is 1 NAND, an AND is 2 (NAND, then invert), an OR is 3 (invert both inputs, then NAND). Total: ${v.a} × 2 + ${v.o} × 3 + ${v.n} × 1 = ${g} gates. ${g} / 4 = ${g / 4}, so **${Math.ceil(g / 4)} chips**. In practice, two inversions in a row cancel, so an AND-OR circuit usually needs far fewer. Tie the inputs of the gates you do not use to ground.`
      },
    }),
  ],
} satisfies Lesson

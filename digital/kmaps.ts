import { numeric } from '../../lib/numeric'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'kmaps',
  title: 'Simplifying with Karnaugh maps',
  goal: 'After this you can turn a truth table with up to four inputs into the simplest sum of products, using don\'t-cares.',
  videos: [
    { id: '3vkMgTmieZI', focus: 'How the map is laid out and why neighbouring cells can be combined.' },
    { id: 'YJSqf_Z024w', focus: 'The same method with four variables.' },
    { id: 'ZayoUTi2tsA', focus: 'How don\'t-care conditions let you make bigger groups.' },
    { id: '0iQJsKVpSUY', optional: true, focus: 'The full path from truth table to map to gates, in one worked example.' },
  ],
  notes: r`A **Karnaugh map** is a truth table folded so that neighbouring cells differ in exactly one variable. Two neighbouring 1s therefore combine: $AB + A\overline{B} = A$.

### Method
1. Label rows and columns in the order **00, 01, 11, 10**. Not in counting order.
2. Write 1, 0 or X in each cell. X is a **don't-care**: an input that never happens, or an output nobody uses.
3. Circle groups of 1, 2, 4, 8 or 16 cells. Groups are rectangles, may overlap, and may wrap round the edges and the four corners.
4. Make each group as large as possible, and use as few groups as possible. Include an X only when it makes a group larger.
5. For each group keep the variables that **do not change** inside it. OR the groups together.

In a map with $n$ variables, a group of $2^k$ cells leaves a term with $n - k$ letters. A bigger group means a smaller gate.

### Worked example
Minterm numbers are the row numbers of the truth table ($ABCD$ as a binary number). For $f = \sum(4, 5, 12, 13)$: the rows are 0100, 0101, 1100, 1101. Here $A$ and $D$ change, $B = 1$ and $C = 0$ stay. So $f = B\,\overline{C}$.

### Common mistakes
- Columns labelled 00, 01, 10, 11. Then neighbours differ in two variables and the answer is wrong.
- Groups of 3 or 6 cells.
- Missing the group made by the four corners.

Beyond four or five inputs, software does this job. The map teaches you what that software is doing.`,
  exercises: [
    {
      id: 'gray-order',
      kind: 'grid',
      look: 'table',
      prompt: 'The labels of a map follow the **Gray code**: from one step to the next, exactly one bit changes. With two bits the order is 00, 01, 11, 10. Now write the order for three bits, `G2 G1 G0`. The rule: `G2` = `B2`, `G1` is 1 when `B2` and `B1` differ, and `G0` is 1 when `B1` and `B0` differ, where `B2 B1 B0` is the normal count.',
      rows: [
        { label: 'B2', given: '00001111' },
        { label: 'B1', given: '00110011' },
        { label: 'B0', given: '01010101' },
        { label: 'G2', answer: '00001111' },
        { label: 'G1', answer: '00111100' },
        { label: 'G0', answer: '01100110' },
      ],
      hint: '"1 when they differ" is one of the gates you know.',
      why: 'The order is 000, 001, 011, 010, 110, 111, 101, 100. Each step changes one bit, and so does the step from the last code back to the first. That is why the edges of the map are neighbours too. Position encoders use the same code, so that a reading between two steps is wrong by one step at most.',
    },
    numeric({
      id: 'letters-left',
      vars: { n: [3, 4], k: [0, 1, 2] },
      prompt: (v) => `In a Karnaugh map with ${v.n} variables you circle a correct group of ${2 ** v.k} cell${v.k ? 's' : ''}. How many letters does its product term have?`,
      hint: 'Each time a group doubles in size, one variable disappears.',
      answer: (v) => v.n - v.k,
      unit: '',
      tolerance: 0,
      solution: (v) => `${2 ** v.k} = $2^{${v.k}}$, so ${v.k === 1 ? '1 variable changes inside the group and drops' : `${v.k} variables change inside the group and drop`} out. ${v.n} − ${v.k} = **${v.n - v.k}**.`,
    }),
    {
      id: 'three-variables',
      kind: 'logic',
      prompt: r`Draw the 3-variable map and simplify $f(A,B,C) = \sum(1, 3, 5, 6, 7)$. The numbers are the rows $ABC$ where $f = 1$. Use at most **3 letters**.`,
      inputs: ['A', 'B', 'C'],
      target: 'C | A & B',
      maxLiterals: 3,
      hint: 'Four of the five numbers are odd. What does that say about C?',
      why: 'Rows 1, 3, 5 and 7 form a group of four with C = 1. Row 6 (110) is alone, but it combines with 7 (111), which is already used: groups may overlap. That gives $AB$ instead of a 3-letter term.',
    },
    {
      id: 'lab',
      kind: 'lab',
      lab: 'kmap',
      prompt: 'Cover every 1 with the fewest and largest groups. Discover groups that wrap round the edges, and see how much shorter the expression gets when you use the don\'t-cares.',
    },
    numeric({
      id: 'cells-covered',
      vars: { n: [3, 4, 5], m: [1, 2, 3] },
      prompt: (v) => `A function has ${v.n} input variables. Its formula contains a product term with ${v.m} letter${v.m > 1 ? 's' : ''}. How many cells of the map does this term cover?`,
      hint: 'Each letter that is missing from the term is free to be 0 or 1.',
      answer: (v) => 2 ** (v.n - v.m),
      unit: '',
      tolerance: 0,
      solution: (v) => `${v.n} − ${v.m} = ${v.n - v.m} variable${v.n - v.m === 1 ? ' is' : 's are'} free, so the term covers $2^{${v.n - v.m}}$ = **${2 ** (v.n - v.m)}** cell${v.n === v.m ? '' : 's'}. Use this backwards to check your work: count the cells of a group and see if the number of letters fits.`,
    }),
    {
      id: 'corners',
      kind: 'logic',
      prompt: r`Simplify $f(A,B,C,D) = \sum(0, 2, 8, 10)$. Use at most **2 letters**.`,
      inputs: ['A', 'B', 'C', 'D'],
      target: '!B & !D',
      maxLiterals: 2,
      hint: 'Write the four numbers in binary and look at which bits stay the same.',
      why: r`0000, 0010, 1000, 1010: $A$ and $C$ change, $B = 0$ and $D = 0$ stay. So $f = \overline{B}\,\overline{D}$. On the map these are the four corners, which are neighbours. If you found two groups of 2, those two groups were neighbours themselves.`,
    },
    {
      id: 'method-order',
      kind: 'order',
      prompt: 'Put the design of a small logic circuit in order.',
      steps: [
        'Write the rule in words and name the inputs and the output',
        'Fill in the truth table, marking impossible inputs with X',
        'Copy the table into a map with labels 00, 01, 11, 10',
        'Circle the largest possible groups of 1s',
        'Write one product term per group and OR them',
        'Test the circuit against every row of the truth table',
      ],
      why: 'The truth table is the specification, so it comes before any simplification, and the test at the end goes back to it. Skipping the last step is how a wrong group reaches the finished board.',
    },
    {
      id: 'two-groups',
      kind: 'logic',
      prompt: r`Simplify $f(A,B,C,D) = \sum(1, 3, 9, 11, 12, 13, 14, 15)$. Use at most **4 letters**.`,
      inputs: ['A', 'B', 'C', 'D'],
      target: 'A & B | !B & D',
      maxLiterals: 4,
      hint: 'One group is a complete row of the map. The other one wraps from the top edge to the bottom edge.',
      why: r`12, 13, 14, 15 fill the row $AB = 11$: that is $AB$. 1, 3, 9, 11 are in the rows 00 and 10, which touch over the edge: $\overline{B}D$. This function is a switch: B chooses between A and D. You will meet it soon under the name multiplexer.`,
    },
    {
      id: 'bad-labels',
      kind: 'choice',
      prompt: r`A colleague labels the columns of his map $CD$ = 00, 01, 10, 11. In the row $AB = 00$ the only ones are in the columns 01 and 10. They stand side by side, so he circles them as one group. What is the correct result for this row?`,
      hint: r`Write the two cells as rows $ABCD$ and count how many bits are different.`,
      options: [
        { text: r`$\overline{A}\,\overline{B}\,\overline{C}D + \overline{A}\,\overline{B}\,C\overline{D}$, two single cells`, correct: true, why: 'The cells are 0001 and 0010. Two bits differ, so they are not neighbours and nothing can be removed. They only look like neighbours because the labels are in counting order.' },
        { text: r`$\overline{A}\,\overline{B}$, because $C$ and $D$ both change`, why: 'This term covers four cells, also 0000 and 0011, where the output must be 0.' },
        { text: r`$\overline{A}\,\overline{B}\,(C + D)$, because one of them is 1`, why: 'This is also 1 for 0011. The function is 1 only when exactly one of the two is 1.' },
        { text: r`$\overline{A}\,\overline{B}\,D$, because a group of 2 drops one letter`, why: 'The rule is right for a real group, but this covers 0001 and 0011. It misses 0010.' },
      ],
    },
    {
      id: 'multiple-of-3-table',
      kind: 'grid',
      look: 'table',
      prompt: 'A decimal digit arrives as four bits, A is worth 8 and D is worth 1. Y must be 1 when the digit can be divided by 3 (0 counts too). The codes 10 to 15 never happen, so for them anything is accepted.',
      rows: [
        { label: 'A', given: '0000000011111111' },
        { label: 'B', given: '0000111100001111' },
        { label: 'C', given: '0011001100110011' },
        { label: 'D', given: '0101010101010101' },
        { label: 'Y', answer: '1001001001------' },
      ],
      hint: 'Write the decimal value beside each row first.',
      why: 'The ones are at 0, 3, 6 and 9. In the map you write X in the six cells from 10 to 15. This table is the specification: every formula you find later must agree with it in the first ten rows.',
    },
    {
      id: 'multiple-of-3',
      kind: 'logic',
      prompt: 'Now simplify the function you just filled in: Y = 1 for the digits 0, 3, 6 and 9, and the codes 10 to 15 never happen. At most **12 letters**.',
      inputs: ['A', 'B', 'C', 'D'],
      target: 'A&D | !B&C&D | B&C&!D | !A&!B&!C&!D',
      dontCare: ['1010', '1011', '1100', '1101', '1110', '1111'],
      maxLiterals: 12,
      hint: 'Find for each 1 the largest group that contains it. Use an X only when it makes the group larger. One of the ones stays alone.',
      why: r`9 grows to a group of four with 11, 13 and 15: $AD$. 3 joins 11: $\overline{B}CD$. 6 joins 14: $BC\overline{D}$. 0 has no neighbour that is 1 or X, so it keeps all four letters. Without the don't-cares you would need 16 letters.`,
    },
    {
      id: 'glitch-waves',
      kind: 'grid',
      look: 'timing',
      prompt: `A circuit makes $Y = A\\,S + B\\,\\overline{S}$. A and B are both 1 all the time. The inverter that makes $\\overline{S}$ is slow: its output, \`nS\`, changes **one column later** than S. The other gates have no delay. S was 1 for a long time. Draw \`nS\` and Y.`,
      rows: [
        { label: 'S', given: '1111100000011111' },
        { label: 'nS', answer: '0000001111110000' },
        { label: 'Y', answer: '1111101111111111' },
      ],
      hint: 'With A = B = 1, Y is simply S OR nS.',
      why: 'When S falls, S and nS are both 0 for one column, and Y drops. When S rises, both are 1 for one column, and nothing happens. The formula says that Y is always 1, but the formula knows nothing about time. Such a short false pulse is called a glitch.',
    },
    {
      id: 'glitch',
      kind: 'choice',
      prompt: r`A circuit built as $Y = A\,S + B\,\overline{S}$ has $A = B = 1$, so $Y$ should always be 1. When $S$ falls, an oscilloscope shows a short low pulse on $Y$. Which change removes it?`,
      hint: r`$\overline{S}$ comes from an inverter, so it is a little late.`,
      options: [
        { text: r`Add the overlapping term $A\,B$`, correct: true, why: r`For a moment $S$ and $\overline{S}$ are both 0, and both terms are 0. The term $AB$ covers the border between the two groups and holds $Y$ at 1.` },
        { text: `Remove the inverter and use $S$ in both terms`, why: r`Then $Y = (A + B)\,S$, which is a different function. It would be 0 whenever $S$ is 0.` },
        { text: 'Use faster gates of the same kind', why: 'The inverter still takes some time, so the pulse becomes shorter but does not disappear.' },
        { text: r`Add the term $A\,\overline{B}$`, why: `With $B = 1$ this term is 0, so it does nothing in the case that fails. It also makes $Y$ wrong for $A = 1$, $B = 0$, $S = 0$.` },
      ],
    },
    {
      id: 'majority-vote',
      kind: 'build',
      sim: 'majority.txt',
      prompt: 'Safety systems often use three sensors and trust the majority: the output is 1 when at least two of the three are 1. Design it on paper first, then compare with this circuit.',
      steps: [
        'Write the 8-row truth table for A, B and C.',
        'Draw the 3-variable map and circle the groups. Write the expression.',
        'Click the inputs in the simulator and check all 8 rows.',
        r`Use De Morgan to show that the first gates and the last gate can all be NAND: $AB + BC + AC = \overline{\overline{AB}\;\overline{BC}\;\overline{AC}}$.`,
        'Imagine sensor A fails and is stuck at 1. Write the truth table for B and C that is left.',
      ],
      checks: [
        { ask: 'For how many of the 8 input combinations is the output 1?', unit: '', min: 3.9, max: 4.1, low: 'Did you count the row 111? With three votes there is a majority too.', high: 'A row with only one input at 1 is not a majority. Check that you really clicked the inputs back to 0.' },
        {
          ask: 'Sensor A is stuck at 1. What does the circuit do with B and C now?',
          options: [
            { text: 'It gives 1 when B or C is 1', correct: true, why: r`$AB + BC + AC$ with $A = 1$ is $B + BC + C = B + C$.` },
            { text: 'It gives 1 only when B and C are 1', why: 'That is what remains when A is stuck at 0.' },
            { text: 'It gives 1 always, whatever B and C are', why: 'With B = C = 0 there is only one vote, so the output is still 0.' },
          ],
        },
      ],
      expect: `The minimum is $AB + BC + AC$: three overlapping groups of 2, all sharing the cell 111. The output is 1 for 011, 101, 110 and 111. With A stuck at 1 the output becomes $B + C$, so one more false alarm is enough to trip it. If you found four terms, you left cell 111 as its own group.`,
    },
    {
      id: 'group-the-zeros',
      kind: 'logic',
      prompt: r`A function of four variables is **0** only in the rows 0, 1, 2, 3, 4, 8 and 12. Grouping the nine ones gives 8 letters. There is a shorter way: circle the **zeros**. This gives $\overline{f}$. Then invert it with De Morgan. Reach **4 letters**.`,
      inputs: ['A', 'B', 'C', 'D'],
      target: '(A | B) & (C | D)',
      maxLiterals: 4,
      hint: r`The zeros form two groups of four: a complete row and a complete column. Write $\overline{f}$ first.`,
      why: r`The row $AB = 00$ and the column $CD = 00$ give $\overline{f} = \overline{A}\,\overline{B} + \overline{C}\,\overline{D}$. Inverting: $f = (A + B)(C + D)$. This form is called a product of sums. When a map has few zeros or the zeros make large groups, try it.`,
    },
    {
      id: 'segment-e',
      kind: 'logic',
      prompt: 'The lower left bar of a seven-segment display is lit for the digits 0, 2, 6 and 8 only. ABCD is the digit, A is the high bit, and the codes 10 to 15 never happen. Design the logic with at most **4 letters**.',
      inputs: ['A', 'B', 'C', 'D'],
      target: '!B & !D | C & !D',
      dontCare: ['1010', '1011', '1100', '1101', '1110', '1111'],
      maxLiterals: 4,
      hint: 'All four digits are even. Then only 4 is even and must stay dark.',
      why: r`$\overline{B}\,\overline{D}$ is the group of four corners: 0, 2, 8 and the unused 10. $C\overline{D}$ is the column 2, 6, 10, 14. Together: $\overline{D}\,(\overline{B} + C)$, "even, but not 4".`,
    },
    {
      id: 'dont-care-risk',
      kind: 'choice',
      prompt: 'You simplified a motor controller with don\'t-cares, because the input codes 6 and 7 "never happen". In the factory a connector comes loose and the inputs read code 7. The motor starts by itself. What was the design mistake?',
      options: [
        { text: 'A code that a fault can produce was treated as impossible', correct: true, why: 'A don\'t-care becomes 0 or 1, whatever makes the gates cheaper. Here it became "motor on". For every code that a broken wire can produce, choose the safe output yourself, even if it costs a gate.' },
        { text: 'The groups in the map were too large for this function', why: 'Large groups are the goal of the method. The groups were correct for the X that somebody wrote in the table.' },
        { text: 'The X should always be read as 0 in the finished circuit', why: 'That is only safe if 0 is the safe output. For an active-low motor signal, 0 would start the motor.' },
        { text: 'Karnaugh maps must not be used to control machines', why: 'The map only simplifies what you tell it. The mistake is in the truth table, and software would make the same one.' },
      ],
    },
    {
      id: 'tank-sensor-fault',
      kind: 'logic',
      prompt: 'A tank has three level sensors: `L` (low), `M` (middle) and `H` (high). Each gives 1 when it is under water. In a healthy tank only four patterns are possible. Design a signal that is 1 when the pattern is **impossible**, so that somebody checks the sensors. At most **4 letters**.',
      inputs: ['L', 'M', 'H'],
      target: '!L & M | !M & H',
      maxLiterals: 4,
      hint: 'If a sensor is wet, which sensor must be wet too? First write the four healthy patterns.',
      why: r`Healthy patterns are 000, 100, 110 and 111. The other four are faults, and two groups of 2 cover them: $\overline{L}M$ (middle wet, low dry) and $\overline{M}H$ (high wet, middle dry). The pattern "high wet, low dry" is already inside one of them. Here the "impossible" rows are the useful ones, so they are not don't-cares.`,
    },
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'combinational',
  title: 'Adders, decoders and multiplexers',
  goal: 'After this you can use adders, decoders and multiplexers as building blocks, and drive a 7-segment display.',
  videos: [
    { id: 'wvJc9CZcvBc', focus: 'How a half adder grows into a full adder, and how four of them add 4-bit numbers.' },
    { id: 'GRjLp6GXoqQ', focus: 'What multiplexers and decoders do, and how many select lines they need.' },
    { id: '7zffjsXqATg', focus: 'A complete design from truth table to a working 7-segment decoder.' },
    { id: 'yj6wo5SCObY', optional: true, focus: 'Why the carry limits speed, and how faster adders avoid the wait.' },
  ],
  notes: r`**Combinational** logic has no memory: the output depends only on the inputs now. A few blocks appear everywhere.

### Adder
A **half adder** adds two bits: sum $S = A \oplus B$, carry $C = AB$. A **full adder** also takes a carry in:

$$S = A \oplus B \oplus C_{in} \qquad C_{out} = AB + C_{in}(A \oplus B)$$

Chain $n$ full adders to add $n$-bit numbers. The carry must pass through every stage, so the worst delay is about $n \cdot t_{c}$, where $t_c$ is the carry delay of one stage in seconds. This is a **ripple-carry adder**.

To subtract, invert $B$ and set the first carry in to 1. This is two's complement: $A - B = A + \overline{B} + 1$.

### Decoder
$n$ inputs select one of $2^n$ outputs. The 74HC138 is a 3-to-8 decoder with active-low outputs. Its job is often to choose which chip on a bus may answer.

### Multiplexer (mux)
$n$ select lines choose which of $2^n$ inputs goes to the output. A mux with constants at its inputs is a small truth table in hardware. FPGAs are built from this idea.

### 7-segment display
Seven LEDs named a to g. **Multiplexing** lights one digit at a time, fast enough that the eye sees all of them. With $N$ digits each segment is on for $1/N$ of the time, so its peak current must be $N$ times the average you want.

### Common mistake
Leaving the enable pins of a decoder or mux unconnected. Read the function table in the datasheet: often every enable must be at the right level.`,
  exercises: [
    numeric({
      id: 'select-lines',
      vars: { n: [5, 8, 12, 24] },
      prompt: (v) => `One analog input must read ${v.n} sensors through an analog multiplexer. How many select lines does the multiplexer need?`,
      answer: (v) => Math.ceil(Math.log2(v.n)),
      hint: 'With $n$ lines you can name $2^n$ channels.',
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const n = Math.ceil(Math.log2(v.n))
        return `$2^{${n - 1}}$ = ${2 ** (n - 1)} channels are not enough for ${v.n}; $2^{${n}}$ = ${2 ** n} are. So **${n}** select lines${2 ** n > v.n ? r`, with ${2 ** n - v.n} channels unused` : ''}.`
      },
    }),
    {
      id: 'full-adder-rows',
      kind: 'grid',
      look: 'table',
      prompt: 'A full adder adds three bits: A, B and the carry from the stage before, Cin. Fill in the sum S and the carry out, Cout.',
      rows: [
        { label: 'A', given: '00001111' },
        { label: 'B', given: '00110011' },
        { label: 'Cin', given: '01010101' },
        { label: 'S', answer: '01101001' },
        { label: 'Cout', answer: '00010111' },
      ],
      hint: 'Count the ones in the row and write that number in binary with two digits.',
      why: 'Cout and S together are the number of ones: 0, 1, 2 or 3 in binary. So S is 1 when that number is odd (XOR of all three), and Cout is 1 when at least two inputs are 1, the majority function.',
    },
    {
      id: 'full-adder-table',
      kind: 'build',
      sim: 'fulladd.txt',
      prompt: 'Test a full adder, then think about how you would chain four of them.',
      steps: [
        'Find the three inputs and the two outputs. Set only one input to 1, then two, and use what you see to decide which output is the sum and which is the carry.',
        'Go through the 8 input combinations and write the sum and the carry for each.',
        'Next to each row write the number of inputs that are 1. Compare it with the two outputs read as a 2-bit number (carry, sum).',
        'On paper, add 0111 + 1001 with four full adders. Write the carry between each pair of stages.',
      ],
      checks: [
        { ask: 'For how many of the 8 input combinations is the **sum** output 1?', unit: '', min: 3.9, max: 4.1, low: 'You may have missed the row where all three inputs are 1. Its sum is 1.', high: 'Check that the inputs went back to 0 between the rows.' },
        {
          ask: 'You set exactly two inputs to 1. What do the outputs show?',
          options: [
            { text: 'Sum 0 and carry 1', correct: true, why: '1 + 1 = 2, which is 10 in binary: carry 1, sum 0.' },
            { text: 'Sum 1 and carry 0', why: 'That is the result for exactly one input. If the simulator shows it, you swapped the two outputs.' },
            { text: 'Sum 1 and carry 1', why: 'That is 3 in binary, so all three inputs are 1.' },
          ],
        },
        {
          ask: 'On paper, 0111 + 1001. How many of the four stages send out a carry of 1?',
          options: [
            { text: 'All four stages', correct: true, why: 'Bit 0 makes a carry (1 + 1), and every stage after it gets one and passes one on. The last carry is the fifth bit of the answer, 16.' },
            { text: 'Only the first stage', why: 'Look at bit 1: 1 + 0 plus the carry that arrives is 2, so it sends a carry too.' },
            { text: 'Only the last stage', why: 'The last stage has 0 + 1 of its own. It can only send a carry because one arrived from the stage before.' },
          ],
        },
      ],
      expect: 'The two outputs, read as carry then sum, count the ones: 0, 1, 2 or 3. All inputs at 1 give carry 1 and sum 1. On paper, 7 + 9 gives 0000 with every carry equal to 1 and a carry out of 1: the true answer 16 does not fit in 4 bits. If two rows disagree, check that you did not swap the outputs.',
    },
    {
      id: 'mux-waves',
      kind: 'grid',
      look: 'timing',
      prompt: 'A 2-to-1 multiplexer passes input A to Y while S = 0, and input B while S = 1. Draw Y.',
      rows: [
        { label: 'A', given: '010101010101' },
        { label: 'B', given: '001110001110' },
        { label: 'S', given: '000011111000' },
        { label: 'Y', answer: '010110001101' },
      ],
      hint: 'Mark the part where S = 1. In that part, cover A with your hand.',
      why: 'The multiplexer has no memory: Y follows the chosen input at once, also in the middle of its signal. When S changes while A and B are different, Y jumps. If Y were used as a clock, that jump would be a false clock edge.',
    },
    {
      id: 'add-by-hand',
      kind: 'grid',
      look: 'table',
      prompt: 'Add 93 and 54 as the hardware does it. Each row is one stage of the adder. The first row is **bit 0**, the last row is bit 7. Fill in the carry that **enters** each stage and the sum bit. Nothing enters the first stage.',
      rows: [
        { label: 'A', given: '10111010' },
        { label: 'B', given: '01101100' },
        { label: 'Cin', answer: '00011111' },
        { label: 'S', answer: '11001001' },
      ],
      hint: 'Finish one row completely before you go down. The carry you make in a row goes to Cin of the next row.',
      why: 'Read the sum from the bottom up: 1001 0011 is 147. The first carry is made in bit 2, and then it runs through all the other stages. The top stages cannot finish before it arrives: that is the ripple delay.',
    },
    numeric({
      id: 'ripple-delay',
      reps: 3,
      vars: { n: [4, 8, 16, 32], t: [0.4e-9, 1.2e-9, 9e-9] },
      prompt: (v) => `A ripple-carry adder has ${v.n} full adders. Each needs ${si(v.t, 's')} from carry in to carry out. How long can the carry take to travel through the whole adder?`,
      answer: (v) => v.n * v.t,
      unit: 's',
      hint: 'In the worst case the carry starts at bit 0 and passes through every stage.',
      solution: (v) => r`Worst case: $n \cdot t_c$ = ${v.n} × ${si(v.t, 's')} = **${si(v.n * v.t, 's')}**. A clock faster than about ${si(1 / (v.n * v.t), 'Hz')} would read a sum that is not finished.`,
    }),
    {
      id: 'mux-as-logic',
      kind: 'logic',
      prompt: r`A 4-to-1 multiplexer is used as logic. Its select lines are $A$ (worth 2) and $B$ (worth 1). Its data inputs are wired like this: $D_0 = 0$, $D_1 = C$, $D_2 = \overline{C}$, $D_3 = 1$. Write the output as a function of A, B and C with at most **4 letters**.`,
      inputs: ['A', 'B', 'C'],
      target: 'B & C | A & !C',
      maxLiterals: 4,
      hint: 'Write the eight rows: A and B choose a data input, and that input tells you the output. Then draw the map.',
      why: r`The ones are in the rows 011, 100, 110 and 111, which gives $BC + A\overline{C}$. With the third variable at the data inputs, a 4-to-1 multiplexer can make **any** function of three variables. The lookup tables inside an FPGA work this way.`,
    },
    {
      id: 'decoder-waves',
      kind: 'grid',
      look: 'timing',
      prompt: 'A 2-to-4 decoder has the address A1 A0, an active-low enable nEN, and active-low outputs. Draw its outputs nY0 to nY3.',
      rows: [
        { label: 'A1', given: '000011110000' },
        { label: 'A0', given: '001100110011' },
        { label: 'nEN', given: '100000010000' },
        { label: 'nY0', answer: '101111110011' },
        { label: 'nY1', answer: '110011111100' },
        { label: 'nY2', answer: '111100111111' },
        { label: 'nY3', answer: '111111011111' },
      ],
      hint: 'Set all four outputs to 1 first. Then in each column, at most one of them goes to 0.',
      why: 'Never more than one output is low, so never more than one chip on a bus answers. In columns 1 and 8 nEN is high and nobody is selected. Designers use that: they keep the decoder disabled while the address changes.',
    },
    {
      id: 'decoder-dead',
      kind: 'choice',
      prompt: 'A 74HC138 has 5 V on its supply pin and its three address inputs change correctly. All eight active-low outputs stay high. The function table says the chip is enabled when `G1` is high and both `/G2A` and `/G2B` are low. You measure `G1` = 5 V, `/G2A` = 0 V, `/G2B` = 5 V. What do you do?',
      options: [
        { text: 'Move `/G2B` from 5 V to ground', correct: true, why: 'All three enables must be right at once. With `/G2B` high the decoder is disabled, and disabled means every active-low output is high.' },
        { text: 'Connect `G1` to ground', why: '`G1` is active-high and is already correct. Grounding it would disable the chip a second time.' },
        { text: 'Add pull-up resistors to the outputs', why: 'The outputs are already high. The 74HC138 drives both levels by itself and needs no pull-ups.' },
        { text: 'Replace the chip, its outputs are dead', why: 'The chip does exactly what its table says for these inputs. Check the enables before you suspect the silicon.' },
      ],
    },
    {
      id: 'software-adder',
      kind: 'code',
      prompt: `Some very small processors cannot add more than one bit at a time. This C function copies the hardware: it goes through the bits 0 to 7 and works like one full adder at each step. But the author built a **half** adder, so the carry gets lost. Repair the two marked lines.

\`for\` repeats the lines in the brackets with \`k\` = 0, 1 ... 7. In each round \`x\` and \`y\` are bit \`k\` of the two numbers: \`(a >> k) & 1\` moves bit \`k\` to the right end and clears all the others. \`s << k\` moves the sum bit back to place \`k\`. \`carry\` still holds the value from the round before. \`^\` is XOR, \`&\` is AND, \`|\` is OR.`,
      starter: `uint8_t add(uint8_t a, uint8_t b) {
  uint8_t sum = 0;
  uint8_t carry = 0;
  for (uint8_t k = 0; k < 8; k++) {
    uint8_t x = (a >> k) & 1;
    uint8_t y = (b >> k) & 1;
    uint8_t s = x ^ y;        // repair this line
    carry = x & y;            // and this one
    sum = sum | (s << k);
  }
  return sum;
}
`,
      tests: [
        { text: '1 + 2 needs no carry.', call: 'add(1, 2)', expect: 3 },
        { text: '1 + 1 needs one carry.', call: 'add(1, 1)', expect: 2 },
        { text: '7 + 9: the carry runs through every stage.', call: 'add(7, 9)', expect: 16 },
        { text: '93 + 54, the sum you did by hand.', call: 'add(93, 54)', expect: 147 },
        { text: '255 + 1 does not fit in 8 bits.', call: 'add(255, 1)', expect: 0 },
      ],
      solution: `uint8_t add(uint8_t a, uint8_t b) {
  uint8_t sum = 0;
  uint8_t carry = 0;
  for (uint8_t k = 0; k < 8; k++) {
    uint8_t x = (a >> k) & 1;
    uint8_t y = (b >> k) & 1;
    uint8_t s = x ^ y ^ carry;
    carry = (x & y) | (carry & (x ^ y));
    sum = sum | (s << k);
  }
  return sum;
}
`,
      hint: 'The two equations of the full adder are in the notes. Think about the order: which line must use the old carry?',
      why: r`The code is the ripple-carry adder: $S = A \oplus B \oplus C_{in}$ and $C_{out} = AB + C_{in}(A \oplus B)$. The sum must be calculated before the carry is overwritten. In hardware there is no such order: eight separate stages exist at the same time.`,
    },
    {
      id: 'subtract',
      kind: 'choice',
      prompt: `You have a 4-bit adder. Each $B$ input passes through an XOR gate whose other input is a line called SUB. SUB is also connected to the first carry in. With SUB = 1, $A$ = 0110 and $B$ = 0010, what is the 4-bit result?`,
      options: [
        { text: '0100, which is 6 − 2', correct: true, why: `XOR with 1 inverts $B$ to 1101, and the carry in adds 1. 0110 + 1101 + 1 = 1 0100. The fifth bit is the carry out, and the 4-bit result is 4.` },
        { text: '0011, which is 6 − 3', why: 'This is what you get without the carry in. Inverting $B$ alone gives $-B-1$, one too low.' },
        { text: '1000, which is 6 + 2', why: 'That is the result with SUB = 0, when the XOR gates pass $B$ unchanged.' },
        { text: '1100, which is −4', why: `This is $B - A$. The circuit inverts $B$, so $B$ is the number that is taken away.` },
      ],
    },
    {
      id: 'segment-table',
      kind: 'grid',
      look: 'table',
      prompt: 'The bars of a seven-segment digit are named clockwise from the top: a (top), b (upper right), c (lower right), d (bottom), e (lower left), f (upper left), and g is the middle bar. Fill in the segments **b**, **f** and **g** for the digits 0 to 9. The 7 uses only a, b and c. 1 = lit.',
      rows: [
        { label: 'D3', given: '0000000011' },
        { label: 'D2', given: '0000111100' },
        { label: 'D1', given: '0011001100' },
        { label: 'D0', given: '0101010101' },
        { label: 'b', answer: '1111100111' },
        { label: 'f', answer: '1000111011' },
        { label: 'g', answer: '0011111011' },
      ],
      hint: 'Draw the ten digits on paper with straight bars. Then go down one column at a time.',
      why: 'b is dark only for 5 and 6. f is dark for 1, 2, 3 and 7. g is dark for 0, 1 and 7. A decoder chip contains seven such columns, and each one is a small Karnaugh map with six don\'t-cares.',
    },
    {
      id: 'dark-segment',
      kind: 'fault',
      prompt: 'One digit of a display shows a 7 with the segments a, b and c. Each segment has its own 330 Ω resistor. All three LEDs share one wire to ground through the switch `DIG`, which selects this digit and is closed now. The digit is not right. Find the broken part with the voltmeter. A healthy LED here drops about 1.8 V.',
      parts: [
        { t: 'VCC', at: [8, 0], value: 5, label: '5 V' },
        { t: 'W', a: [4, 0], b: [12, 0] },
        { t: 'R', id: 'Ra', a: [4, 0], b: [4, 3], value: 330 },
        { t: 'R', id: 'Rb', a: [8, 0], b: [8, 3], value: 330 },
        { t: 'R', a: [12, 0], b: [12, 3], value: 330, label: 'Rc 330 Ω' },
        { t: 'LED', id: 'LEDa', a: [4, 3], b: [4, 6], value: 1.8, label: 'a' },
        { t: 'LED', id: 'LEDb', a: [8, 3], b: [8, 6], value: 1.8, label: 'b' },
        { t: 'LED', id: 'LEDc', a: [12, 3], b: [12, 6], value: 1.8, label: 'c' },
        { t: 'W', a: [4, 6], b: [12, 6] },
        { t: 'DOT', at: [8, 6] },
        { t: 'SW', id: 'DIG', a: [8, 6], b: [8, 9], closed: true, label: 'DIG' },
        { t: 'GND', at: [8, 9] },
      ],
      faults: [
        { id: 'Rb', how: 'value', value: 33e3, why: 'Segment b still has a normal LED voltage, but a little lower than the others, so its current is much smaller and it is dim. Nearly the same voltage stands across Rb as across the other resistors, so Rb must be far too large: 33 kΩ was fitted instead of 330 Ω.' },
        { id: 'LEDb', how: 'open', why: 'The full 5 V stands above segment b. No current flows, so Rb has no voltage across it.' },
        { id: 'LEDc', how: 'short', why: 'The top of segment c reads 0 V, but Rc carries current: it has the full 5 V across it. The LED no longer drops its 1.8 V.' },
        { id: 'DIG', how: 'open', why: 'The common wire is not at 0 V, and all three segments are dark together. When everything fails at once, look at what the parts share.' },
      ],
      hint: 'Is one segment wrong, or are all of them? Measure the common wire first. Then compare the points above the three segments: even a small difference means something, because an LED with much less current drops a little less voltage.',
    },
    {
      id: 'chip-select',
      kind: 'logic',
      prompt: 'A processor has 16 address lines, A15 to A0. A memory chip must answer to the addresses `0x4000` to `0x5FFF`. Its chip select `nCS` is **active-low**: 0 inside this range, 1 everywhere else. Write `nCS` with 3 letters.',
      inputs: ['A15', 'A14', 'A13'],
      target: 'A15 | !A14 | A13',
      maxLiterals: 3,
      hint: 'Write the first and the last address in binary. Which of the top three bits are the same in the whole range?',
      why: `\`0x4000\` is \`0100 0000...\` and \`0x5FFF\` is \`0101 1111...\`. The top three bits are always 010, and the other 13 bits choose the byte inside the chip: $2^{13}$ = 8192 bytes. The chip is selected for $\\overline{A_{15}}\\,A_{14}\\,\\overline{A_{13}}$. The active-low output is the inverse of that, and De Morgan gives three letters and two ORs. A 74HC138 makes eight such signals at once.`,
    },
    numeric({
      id: 'digit-time',
      reps: 3,
      vars: { n: [3, 4, 6, 8], f: [60, 100, 200] },
      prompt: (v) => `A multiplexed display has ${v.n} digits. The complete display is refreshed ${v.f} times per second, and the digits share the time equally. How long is each digit on in one refresh?`,
      hint: 'First find the time of one complete refresh.',
      answer: (v) => 1 / (v.n * v.f),
      unit: 's',
      solution: (v) => `One refresh takes 1 / ${v.f} Hz = ${si(1 / v.f, 's')}. Divided by ${v.n} digits: **${si(1 / (v.n * v.f), 's')}**. The program or the counter must change the digit ${v.n * v.f} times per second. Below about 50 refreshes per second the eye sees flicker.`,
    }),
    {
      id: 'overflow-flag',
      kind: 'logic',
      prompt: 'An adder works with **signed** numbers. `A` and `B` are the sign bits (MSB) of the two inputs, `S` is the sign bit of the result. Write a flag that is 1 when the result does not fit. At most **6 letters**.',
      inputs: ['A', 'B', 'S'],
      target: 'A & B & !S | !A & !B & S',
      maxLiterals: 6,
      hint: 'Can the sum of a positive and a negative number ever be too large? In which two cases does the sign of the result make no sense?',
      why: 'Two positive numbers cannot give a negative sum, and two negative numbers cannot give a positive one. With different signs the sum always lies between the two numbers, so it always fits. Processors have exactly this gate: it sets the overflow flag, called V.',
    },
    numeric({
      id: 'segment-resistor',
      vars: { digits: [4, 6], iavg: [1e-3, 2e-3], vf: [1.8, 2] },
      prompt: (v) => `Design decision. A ${v.digits}-digit multiplexed display runs from 5 V. Each segment LED drops ${si(v.vf, 'V')}, and the transistors in the path drop 0.3 V in total. You want an **average** of ${si(v.iavg, 'A')} per segment. What series resistor does each segment need?`,
      hint: 'Each digit is on for only a part of the time, so the current while it is on must be larger.',
      answer: (v) => (5 - v.vf - 0.3) / (v.digits * v.iavg),
      unit: 'Ω',
      solution: (v) => `Each digit is on 1/${v.digits} of the time, so the peak current is ${v.digits} × ${si(v.iavg, 'A')} = ${si(v.digits * v.iavg, 'A')}. The resistor drops 5 − ${v.vf} − 0.3 = ${si(4.7 - v.vf, 'V')}. $R$ = ${si(4.7 - v.vf, 'V')} / ${si(v.digits * v.iavg, 'A')} = **${si((4.7 - v.vf) / (v.digits * v.iavg), 'Ω')}**. Take the nearest standard value, and check two ratings: the peak current of the LED, and the current of the digit transistor, which carries up to 7 segments (${si(7 * v.digits * v.iavg, 'A')}).`,
    }),
  ],
} satisfies Lesson

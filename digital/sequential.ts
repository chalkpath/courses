import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'sequential',
  title: 'Flip-flops, registers and counters',
  goal: 'After this you can explain what a flip-flop stores and when, and design frequency dividers, counters and shift-register outputs.',
  videos: [
    { id: 'KM0DdEaY5sY', focus: 'How two gates that feed each other can remember one bit.' },
    { id: 'YW-_GkUguMM', focus: 'How storing only at the clock edge differs from a latch that stays open.' },
    { id: 'ikrNRrIRyMk', focus: 'How flip-flops combine into registers and counters.' },
    { id: 'peCh_859q7Q', optional: true, focus: 'The D latch, the step between the SR latch and the D flip-flop. Watch it second if the D flip-flop feels like a jump.' },
    { id: '6fVbJbNPrEU', optional: true, focus: 'How a shift register turns a serial stream into parallel outputs.' },
  ],
  notes: r`**Sequential** logic has memory: the output depends on the past as well.

- **SR latch**: S sets the output to 1, R resets it to 0, and with neither it remembers.
- **D latch**: while its enable is high, Q follows D. It is "transparent".
- **D flip-flop**: copies D to Q only at the **clock edge**, usually the rising one. Between edges, D can do anything.

Digital systems use flip-flops with one shared clock, so everything changes at a known moment. This is **synchronous** design.

### Built from flip-flops
- **Register**: $n$ flip-flops with one clock. Stores an $n$-bit number.
- **Divide by two**: connect $\overline{Q}$ to D. Q changes on every rising edge, so its frequency is half the clock.
- **Counter**: $n$ stages count 0 to $2^n - 1$, and the last output runs at

$$f_{out} = \frac{f_{clk}}{2^n}$$

- **Modulo-N counter**: counts 0 to $N - 1$, then returns to 0. The output repeats at $f_{clk}/N$.
- **Shift register**: each flip-flop feeds the next. One data wire becomes 8 outputs in 8 clocks. The 74HC595 adds a second register, so all outputs change together.

### Rule of thumb
A 32.768 kHz watch crystal is $2^{15}$ Hz: fifteen divide-by-two stages give exactly 1 Hz.

### Common mistakes
- Counting $N$ states but comparing with $N$ instead of $N - 1$.
- Using a logic signal with glitches as a clock. A flip-flop sees every glitch as an edge.
- Clocking from a bare push button. Its contacts bounce and give many edges.`,
  exercises: [
    {
      id: 'sr-latch-waves',
      kind: 'grid',
      look: 'timing',
      prompt: 'An SR latch with active-high inputs: S = 1 sets Q to 1, R = 1 resets Q to 0. Q starts at 0. Draw Q.',
      rows: [
        { label: 'S', given: '001100000001000' },
        { label: 'R', given: '000000110000010' },
        { label: 'Q', answer: '001111000001100' },
      ],
      hint: 'What does the latch do in the columns where S and R are both 0?',
      why: 'With S = R = 0 the latch holds what the last pulse wrote. A short pulse is enough, so a latch can remember that somebody pressed a button. S = R = 1 is not allowed: both outputs are forced to the same level, and what follows depends on which input ends last.',
    },
    numeric({
      id: 'binary-divider',
      reps: 3,
      vars: { f: [32768, 1e6, 16e6], n: [8, 10, 12, 15] },
      prompt: (v) => `A clock of ${v.f === 32768 ? '32.768 kHz' : si(v.f, 'Hz')} enters a chain of ${v.n} divide-by-two flip-flops. What is the frequency at the last output?`,
      hint: 'Each stage halves the frequency.',
      answer: (v) => v.f / 2 ** v.n,
      unit: 'Hz',
      solution: (v) => `$f_{out} = f_{clk} / 2^{${v.n}}$ = ${v.f} Hz / ${2 ** v.n} = **${si(v.f / 2 ** v.n, 'Hz')}**.`,
    }),
    {
      id: 'latch-and-flop-waves',
      kind: 'grid',
      look: 'timing',
      prompt: 'A D **latch** (open while CLK is high) and a rising-edge D **flip-flop** get the same CLK and the same D. Both start at 0. Draw the output of each.',
      rows: [
        { label: 'CLK', given: '0011001100110011' },
        { label: 'D', given: '0001111001100001' },
        { label: 'latch', answer: '0001111000100001' },
        { label: 'flop', answer: '0000001111111100' },
      ],
      hint: 'For the flip-flop, look only at the columns where CLK goes from 0 to 1 (3, 7, 11, 15) and read D there.',
      why: 'The latch copies every change of D while CLK is high, and freezes when CLK falls. The flip-flop takes one sample at each rising edge and ignores D for the rest of the time. That is why a chain of flip-flops moves data by exactly one stage per clock, and a chain of latches does not.',
    },
    {
      id: 'divide-by-four',
      kind: 'grid',
      look: 'timing',
      prompt: r`Two flip-flops divide a clock. The first has $\overline{Q_0}$ connected to its D, so Q0 changes at every rising edge of CLK. The second has $\overline{Q_1}$ connected to its D, and its clock is $\overline{Q_0}$. Both start at 0. Draw Q0 and Q1.`,
      rows: [
        { label: 'CLK', given: '0101010101010101' },
        { label: 'Q0', answer: '0110011001100110' },
        { label: 'Q1', answer: '0001111000011110' },
      ],
      hint: r`Draw Q0 first. $\overline{Q_0}$ rises when Q0 falls.`,
      why: 'Q0 runs at half of the clock and Q1 at a quarter. Read them together as Q1 Q0: 0, 1, 2, 3, 0. Two dividers in a row are a counter.',
    },
    {
      id: 'enable-and-clear',
      kind: 'grid',
      look: 'timing',
      prompt: 'A flip-flop from a real chip has two extra inputs. `EN`: at a rising edge, Q takes D only if EN is 1. `nCLR` (active-low): when it is 0, Q becomes 0 **at once**, without waiting for the clock. Q starts at 0. Draw Q.',
      rows: [
        { label: 'CLK', given: '0101010101010101' },
        { label: 'nCLR', given: '1111111111110011' },
        { label: 'EN', given: '0011110011111111' },
        { label: 'D', given: '0011001111111111' },
        { label: 'Q', answer: '0001100001110001' },
      ],
      hint: 'Go from edge to edge: columns 2, 4, 6 and so on. At each edge check EN first, then D. Look at nCLR last.',
      why: 'At column 8 there is an edge, but EN is 0, so Q keeps its value. At column 13 nCLR clears Q between two edges: this is an **asynchronous** clear. At column 14 there is an edge with EN = 1 and D = 1, but nCLR is still 0 and wins. The edge in column 16 loads the 1 again. An enable that waits for the clock and a clear that does not are both common, so read in the datasheet which kind you have.',
    },
    {
      id: 'bouncing-switch',
      kind: 'grid',
      look: 'timing',
      prompt: 'A lever switch joins ground to one of two contacts. Each contact has a pull-up, so it reads 1 when it is not touched. The contacts bounce. They drive an SR latch with **active-low** inputs: `nS` = 0 sets Q, `nR` = 0 resets it. The lever is moved to the other contact and later back. Q starts at 0. Draw Q.',
      rows: [
        { label: 'nS', given: '1111110100111111' },
        { label: 'nR', given: '0010111111110100' },
        { label: 'Q', answer: '0000001111110000' },
      ],
      hint: 'When both inputs are 1, the latch remembers. Which contact did the lever touch last?',
      why: 'The first touch on the new contact sets the latch, and every bounce after that only repeats the same command. The lever cannot bounce all the way back to the other contact. Q has one clean edge for each movement, so it can safely clock a counter.',
    },
    numeric({
      id: 'last-count',
      reps: 3,
      vars: { f: [1e6, 4e6, 8e6, 12e6], out: [50, 400, 1000] },
      prompt: (v) => `A counter starts at 0, adds 1 on every edge of a ${si(v.f, 'Hz')} clock, and returns to 0 after its last count. It must repeat exactly ${v.out} times per second. What is the last count before it returns to 0?`,
      hint: 'How many states are there, if 0 is one of them?',
      answer: (v) => v.f / v.out - 1,
      unit: '',
      tolerance: 0,
      solution: (v) => `It needs $N$ = ${v.f} / ${v.out} = ${v.f / v.out} states. The first one is 0, so the last one is $N - 1$ = **${v.f / v.out - 1}**. If you compare with ${v.f / v.out}, the output is slightly slow: an error that is easy to miss on an oscilloscope and clear after an hour of timekeeping.`,
    }),
    {
      id: 'sync-counter',
      kind: 'build',
      sim: 'synccounter.txt',
      prompt: 'Study a synchronous counter, then build the smallest divider yourself.',
      steps: [
        'Follow the clock wire. Check that it reaches every flip-flop directly.',
        'Slow the simulation down and write 10 counts. Note what the lower bits are just before a higher bit changes.',
        'Write in words the condition that lets each bit change.',
        'On a breadboard: take one half of a 74HC74 at 5 V. Connect its inverted output to D, and tie the unused active-low PRE and CLR inputs to 5 V. Tie all four inputs of the other half to 5 V too. Put 100 nF across the supply pins.',
        'Clock it with a 0 to 5 V square wave of about 1 kHz from a function generator. Without a generator, use the timer chip TLC555 in the "astable" circuit of its datasheet, with 10 kΩ from the supply to pin 7, 68 kΩ from pin 7 to pin 6 and 10 nF from pin 6 to ground. Look at the clock and Q with the oscilloscope.',
      ],
      checks: [
        {
          ask: 'In the simulator, when does the highest bit (bit 3) change?',
          options: [
            { text: 'At a clock edge where all lower bits are 1', correct: true, why: 'Then the next count needs a carry into bit 3: 0111 to 1000, and 1111 to 0000.' },
            { text: 'At a clock edge where all lower bits are 0', why: 'That is the rule for a counter that counts down.' },
            { text: 'Shortly after bit 2 has fallen from 1 to 0', why: 'That describes a ripple counter. Here all flip-flops get the same clock edge.' },
          ],
        },
        { ask: 'On the breadboard: clock frequency divided by the frequency of Q', unit: '', min: 1.95, max: 2.05, low: 'About 1 means that you measure the clock twice. Move the second probe to the output Q.', high: 'About 4 means that both halves are in series. Check that the clock pin is connected to the generator and not to another Q.' },
        { ask: 'Duty cycle of Q in percent (type only the number)', unit: '', min: 47, max: 53, low: 'Measure the high part of Q, not of the clock. If Q really is not symmetric, the clock has extra edges: add 100 nF at the supply pins and use short wires.', high: 'Measure the high part of Q, not of the clock. If Q really is not symmetric, the clock has extra edges: add 100 nF at the supply pins and use short wires.' },
      ],
      expect: 'A bit changes only when all lower bits are 1, which is the same rule as the carry in an addition. On the breadboard, Q is a square wave of half the clock frequency (500 Hz for 1 kHz) with 50 % duty cycle, even when the clock is not 50 %. If Q never changes, check PRE and CLR: a floating or low one holds the output.',
    },
    {
      id: 'ripple-steps',
      kind: 'grid',
      look: 'timing',
      prompt: 'In a 4-bit **ripple** counter, each flip-flop is clocked by the one before it and changes **one column later**. The count goes from 7 (0111) to 8 (1000). Q0 is given. Draw the other bits, and also `ZERO`, the output of a decoder that is 1 when all four bits are 0.',
      rows: [
        { label: 'Q0', given: '11000000' },
        { label: 'Q1', answer: '11100000' },
        { label: 'Q2', answer: '11110000' },
        { label: 'Q3', answer: '00000111' },
        { label: 'ZERO', answer: '00001000' },
      ],
      hint: 'Q1 changes one column after Q0 falls, Q2 one column after Q1 falls, and so on.',
      why: 'The count passes through 0111, 0110, 0100, 0000 and 1000. For one delay it really is 0, and the decoder says so. With 74HC parts this pulse lasts some nanoseconds: too short for a lamp, long enough to clock or reset another flip-flop. In a synchronous counter all bits change together.',
    },
    {
      id: 'next-bit',
      kind: 'logic',
      prompt: 'You design a **synchronous** counter with D flip-flops. The bits are Q2, Q1, Q0. Write the D input of the highest bit, `D2`: the value that Q2 must have after the next clock edge. The counter counts up. Reach **3 letters**.',
      inputs: ['Q2', 'Q1', 'Q0'],
      target: 'Q2 ^ Q1 & Q0',
      maxLiterals: 3,
      hint: 'When must Q2 change? Which gate inverts a bit only when a second signal is 1?',
      why: r`Q2 changes when both lower bits are 1, and stays otherwise: $D_2 = Q_2 \oplus (Q_1 Q_0)$. The pattern continues: every higher bit needs an XOR and an AND of all the bits below it. It is the carry chain of an adder that adds 1.`,
    },
    {
      id: 'shift-waves',
      kind: 'grid',
      look: 'timing',
      prompt: 'Three D flip-flops form a shift register: the serial input SER goes to the first one, Q0 goes to the second, Q1 goes to the third. All have the same CLK and start at 0. Draw the three outputs.',
      rows: [
        { label: 'CLK', given: '0101010101010101' },
        { label: 'SER', given: '0011110000110000' },
        { label: 'Q0', answer: '0001111000011000' },
        { label: 'Q1', answer: '0000011110000110' },
        { label: 'Q2', answer: '0000000111100001' },
      ],
      hint: 'At each rising edge, Q1 takes the value that Q0 had just **before** the edge.',
      why: 'Each output is a copy of the one before, one clock later. All flip-flops read their inputs at the same edge, so a bit moves only one step per clock. The same circuit can delay a signal, or turn a serial stream into parallel bits.',
    },
    {
      id: 'shift-out',
      kind: 'order',
      prompt: 'You send one byte to a 74HC595 shift register so that Q7 receives the most significant bit and all outputs change together. The latch clock is the first pin you touch, so that nothing reaches the outputs early. Put the steps in order.',
      steps: [
        'Hold the latch clock (RCLK) low',
        'Put the most significant bit on the data pin (SER)',
        'Give one rising edge on the shift clock (SRCLK)',
        'Repeat data and shift clock for the other seven bits',
        'Give one rising edge on RCLK to update the outputs',
      ],
      why: 'Data must be stable before the edge that reads it, so SER comes before SRCLK. The first bit is pushed furthest along the chain, so the MSB goes first to reach Q7. Only the RCLK edge copies the finished byte to the pins.',
    },
    {
      id: 'shift-byte',
      kind: 'code',
      prompt: `A microcontroller sends a byte to a 74HC595. The output Q7 of the chip must show bit 7 of the byte, Q0 must show bit 0. The connected LEDs show the pattern **mirrored**, and they flicker while a byte is sent. The code below has two faults. Repair them.

These functions exist: \`data(v)\` sets the SER pin to 0 or 1, \`shift_clock()\` gives one rising edge on SRCLK, \`latch_clock()\` gives one rising edge on RCLK. The \`for\` line repeats with \`k\` = 0, 1 ... 7. \`(b >> k) & 1\` is bit \`k\` of \`b\`, and you may calculate inside the brackets with \`+\` and \`-\`.`,
      prelude: `
uint8_t ser, stage, outputs, shifts, latches;
void data(uint8_t v) { ser = v ? 1 : 0; }
void shift_clock(void) { stage = (stage << 1) | ser; shifts++; }
void latch_clock(void) { outputs = stage; latches++; }
`,
      starter: `void send(uint8_t b) {
  for (uint8_t k = 0; k < 8; k++) {
    data((b >> k) & 1);
    shift_clock();
    latch_clock();
  }
}
`,
      tests: [
        { text: '`0x01` lights only Q0.', setup: 'send(0x01);', call: 'outputs', expect: 0x01 },
        { text: '`0x12` arrives as `0x12`.', setup: 'send(0x12);', call: 'outputs', expect: 0x12 },
        { text: '`0xF0` arrives as `0xF0`.', setup: 'send(0xF0);', call: 'outputs', expect: 0xf0 },
        { text: 'Eight shift clocks for one byte.', setup: 'send(0x12);', call: 'shifts', expect: 8 },
        { text: 'The outputs change only once per byte.', setup: 'send(0x12);', call: 'latches', expect: 1 },
      ],
      solution: `void send(uint8_t b) {
  for (uint8_t k = 0; k < 8; k++) {
    data((b >> (7 - k)) & 1);
    shift_clock();
  }
  latch_clock();
}
`,
      hint: 'The first bit travels the furthest. Which bit does the loop send first? And at which moment may the LEDs see the new byte?',
      why: 'The first bit that enters ends at Q7, so bit 7 must go first. The latch clock belongs after the loop: inside it, the LEDs show seven half-finished patterns for every byte. Test such code with a value that is not symmetric. `0xA5` looks the same in both directions and would hide the first fault.',
    },
    {
      id: 'count-to-five',
      kind: 'grid',
      look: 'timing',
      prompt: 'A synchronous modulo-6 counter counts 0 to 5 and then returns to 0. It changes at every rising edge of CLK. It starts at **3** (Q2 Q1 Q0 = 011). Draw the three bits, and `LAST`, which is 1 while the count is 5.',
      rows: [
        { label: 'CLK', given: '0101010101010101' },
        { label: 'Q2', answer: '0111100000000111' },
        { label: 'Q1', answer: '1000000001111000' },
        { label: 'Q0', answer: '1001100110011001' },
        { label: 'LAST', answer: '0001100000000001' },
      ],
      hint: 'Write the count as a decimal number over each clock period first: 3, 4, 5 ...',
      why: 'The sequence is 3, 4, 5, 0, 1, 2, 3, 4, 5. The count returns to 0 at the edge **after** 5, so every count lasts one full clock period. LAST is 1 once in six periods. A clock with tens of minutes is this counter, enabled by the LAST of the counter below it.',
    },
    {
      id: 'decade-carry',
      kind: 'logic',
      prompt: 'A counter for one decimal digit counts 0 to 9 (Q3 is the high bit). Write the signal that is 1 only while the count is **9**. It enables the next digit. The counts 10 to 15 never happen. Use **2 letters**.',
      inputs: ['Q3', 'Q2', 'Q1', 'Q0'],
      target: 'Q3 & Q0',
      dontCare: ['1010', '1011', '1100', '1101', '1110', '1111'],
      maxLiterals: 2,
      hint: 'Which counts from 0 to 9 have Q3 = 1?',
      why: 'Only 8 and 9 have Q3 = 1, and only 9 of these two is odd. A 2-input AND gate is enough. If a fault put the counter in 11, this signal would be 1 as well, so give the counter a reset at power-up.',
    },
    {
      id: 'slow-clock',
      kind: 'choice',
      prompt: 'A design needs a register that stores a value once per second. The main clock is 1 MHz, and a synchronous counter gives a pulse `TICK`, one clock period long, once per second. TICK is made with gates from 20 counter bits. How do you connect the register?',
      hint: 'What can the output of a group of gates do just after the clock edge?',
      options: [
        { text: 'Main clock to CLK, and TICK to the enable input', correct: true, why: 'TICK is used only at the next clock edge, long after its gates have settled. All flip-flops in the design share one clock.' },
        { text: 'TICK to CLK, because it comes once per second', why: 'The gates can make short glitches while the 20 bits change. As a clock input, every glitch is an edge and stores a wrong value.' },
        { text: 'Main clock AND TICK, joined in one gate, to CLK', why: 'TICK changes shortly after the clock rises, while the clock is still high, so the gate can give a cut or false pulse.' },
        { text: 'The highest counter bit to CLK, without any gates', why: 'It has no glitches, but this register now runs on its own, later clock. A register on one clock can then read data at the very moment when the other clock changes it.' },
      ],
    },
    numeric({
      id: 'stages-needed',
      vars: { f: [1e6, 4e6, 10e6, 16e6], out: [1, 5, 20] },
      prompt: (v) => `A ${si(v.f, 'Hz')} oscillator must drive an LED that a person can see blinking. The LED frequency may be at most ${v.out} Hz. You use only divide-by-two flip-flops. How many stages do you need, at least?`,
      hint: 'By what factor must the frequency go down? Which power of two is the first one that is large enough?',
      answer: (v) => Math.ceil(Math.log2(v.f / v.out)),
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const n = Math.ceil(Math.log2(v.f / v.out))
        return `The factor is ${v.f} / ${v.out} = ${v.f / v.out}. $2^{${n - 1}}$ = ${2 ** (n - 1)} is too small, $2^{${n}}$ = ${2 ** n} is enough: **${n} stages**. The LED then blinks at ${si(v.f / 2 ** n, 'Hz')}. A chip such as the 74HC4060 has 14 stages inside, so count what you need before you choose.`
      },
    }),
    numeric({
      id: 'display-shift-clock',
      vars: { chips: [2, 8, 16], rate: [400, 1000], fmax: [20e6] },
      prompt: (v) => `Design decision. ${v.chips} chips of type 74HC595 are connected in a chain. All outputs must be refreshed ${v.rate} times per second. What is the lowest shift-clock frequency that works, if you ignore the time for the latch pulse?`,
      hint: 'How many bits are there in the whole chain?',
      answer: (v) => 8 * v.chips * v.rate,
      unit: 'Hz',
      solution: (v) => `The chain holds 8 × ${v.chips} = ${8 * v.chips} bits, and all of them must be shifted for each refresh. $f$ = ${8 * v.chips} × ${v.rate} = **${si(8 * v.chips * v.rate, 'Hz')}**. The chip can shift at roughly ${si(v.fmax, 'Hz')} at 4.5 V, so there is plenty of margin. A practical choice is 1 MHz: the shift then takes only ${si((8 * v.chips) / 1e6, 's')} of every ${si(1 / v.rate, 's')}.`,
    }),
  ],
} satisfies Lesson

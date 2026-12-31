import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'state-machines',
  title: 'Finite state machines',
  goal: 'After this you can draw a state diagram for a small controller and turn it into flip-flops and gates.',
  videos: [
    { id: 'hJIST1cEf6A', focus: 'What a state machine is, with a traffic light and a second example.' },
    { id: 'Z4Zz7n-Lj0g', focus: 'How a state diagram becomes a truth table and then a circuit.' },
    { id: 'S352lyPZP00', focus: 'The difference between Moore and Mealy machines, shown on the same problem.' },
    { id: 'gv5fQrD8XUo', optional: true, focus: 'A longer, slower design of a simple traffic signal from start to finish.' },
  ],
  notes: r`A **finite state machine** (FSM) is a circuit that is always in one of a fixed list of states. At each clock edge it moves to the next state, depending on the state now and on the inputs. Lifts, washing machines and protocol receivers all work this way.

### Three parts
1. **State register**: flip-flops that hold the state.
2. **Next-state logic**: gates that calculate the next state from the state and the inputs.
3. **Output logic**: gates that calculate the outputs.

- **Moore**: outputs depend only on the state. They change just after a clock edge.
- **Mealy**: outputs depend on the state and the inputs. They can react within the same clock cycle, but input glitches pass through.

### Design steps
List the states, draw the arrows, give each state a code, fill in the next-state table, simplify, build.

$S$ states need at least $\lceil \log_2 S \rceil$ flip-flops ($\lceil\;\rceil$ means round up). **One-hot** coding uses one flip-flop per state: more flip-flops, simpler gates, common in FPGAs.

### Example table
Red, green, yellow, coded $Q_1 Q_0$ = 00, 01, 10:

| Now | Next | $D_1$ | $D_0$ |
|---|---|---|---|
| 00 red | 01 | 0 | 1 |
| 01 green | 10 | 1 | 0 |
| 10 yellow | 00 | 0 | 0 |
| 11 unused | 00 | 0 | 0 |

### Common mistake
Forgetting the unused codes. At power-up the flip-flops may start in any code, so give every one a path back to a safe state.`,
  exercises: [
    numeric({
      id: 'state-bits',
      vars: { s: [5, 6, 9, 12, 20] },
      prompt: (v) => `A washing-machine controller has ${v.s} states. With ordinary binary coding, how many flip-flops does the state register need at least?`,
      answer: (v) => Math.ceil(Math.log2(v.s)),
      hint: 'Find the first power of two that is large enough.',
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const n = Math.ceil(Math.log2(v.s))
        return `$2^{${n - 1}}$ = ${2 ** (n - 1)} < ${v.s} ≤ $2^{${n}}$ = ${2 ** n}, so **${n}** flip-flops. That leaves ${2 ** n - v.s} unused codes to send back to a safe state. One-hot coding would use ${v.s} flip-flops.`
      },
    }),
    {
      id: 'lab',
      kind: 'lab',
      lab: 'state-machine',
      prompt: 'Step through a machine, then change its arrows and outputs until it does a new job. Before you touch the table, say what each state must **remember**. Discover how few states are enough to clean up a noisy button, and what goes wrong when one arrow points to the wrong place.',
    },
    {
      id: 'design-order',
      kind: 'order',
      prompt: 'Put the design of a state machine in order.',
      steps: [
        'List the inputs, the outputs and what the machine must do',
        'Draw the states and an arrow for every input condition',
        'Give each state a binary code',
        'Fill in the next-state and output table, with the unused codes',
        'Simplify the logic for each flip-flop input and each output',
        'Simulate every arrow of the diagram, then build',
      ],
      why: 'Codes only make sense once the states are known, and the table needs the codes. The diagram is where you find missing cases, so spend most of your time there: a wrong arrow is still wrong after perfect simplification.',
    },
    {
      id: 'trap-code',
      kind: 'grid',
      look: 'table',
      prompt: r`A three-state controller uses the codes 00, 01 and 10. The designer called code 11 "don't-care" and saved gates with $D_1 = Q_0$ and $D_0 = \overline{Q_1}\,\overline{Q_0} + Q_1 Q_0$. Fill in the next state for **all four** codes. Then follow the arrows from each code, also from 11.`,
      rows: [
        { label: 'Q1', given: '0011' },
        { label: 'Q0', given: '0101' },
        { label: 'D1', answer: '0101' },
        { label: 'D0', answer: '1001' },
      ],
      hint: 'Put the two values of the row into both equations. D1 D0 is the state after the next clock edge.',
      why: 'The normal loop is right: 00, 01, 10, 00. But 11 leads to 11. If the flip-flops start there at power-up, the machine never leaves it, and the controller seems dead until somebody switches the supply off and on. Fill in the row of every unused code yourself, for example 11 to 00, or add a reset at power-up.',
    },
    {
      id: 'traffic-light-gates',
      kind: 'build',
      sim: 'blank',
      prompt: 'Build the three-state traffic light from the notes with two D flip-flops and gates.',
      steps: [
        `From the table in the notes, write $D_1$ and $D_0$ as expressions of $Q_1$ and $Q_0$. Then write the three lamp outputs.`,
        'Place two D flip-flops from the Draw menu (digital chips). Connect both clocks to one Clock (Draw > Inputs and Sources) and leave it at 100 Hz: the simulator runs much slower than real time, so you see about one step per second. Or use a logic input that you click by hand.',
        `Add AND gates for $D_1$ and $D_0$. Use the inverted outputs of the flip-flops instead of extra inverters.`,
        'Add a logic output for each lamp. Write red, green and yellow beside them with Add Text (Draw > Outputs and Labels).',
        'Clock it 6 times and write down the states.',
        'Work out from your equations what happens if the flip-flops start in 11.',
      ],
      checks: [
        { ask: 'The machine is in red. How many clock edges pass until it is in red again?', unit: '', min: 2.9, max: 3.1, low: 'With 2 steps one state is skipped. Compare your two D equations with the table in the notes.', high: 'With 4 steps the machine visits the unused code 11. D1 or D0 is 1 where it should be 0.' },
        {
          ask: 'The flip-flops start in 11. What is the state after one clock edge, with your equations?',
          options: [
            { text: '00, the red state', correct: true, why: 'Both D inputs contain an inverted factor that is 0 in state 11, so both are 0.' },
            { text: '11, it stays there', why: 'That happens with equations that treat 11 as a don\'t-care. Put 11 in your two equations again.' },
            { text: '10, the yellow state', why: r`For that, D1 must be 1. But $\overline{Q_1}\,Q_0$ is 0 when $Q_1 = 1$.` },
          ],
        },
      ],
      expect: r`$D_1 = \overline{Q_1} Q_0$ and $D_0 = \overline{Q_1}\,\overline{Q_0}$. Red is $\overline{Q_1}\,\overline{Q_0}$, which is the same gate as $D_0$; green is $\overline{Q_1} Q_0$, the same gate as $D_1$; yellow is $Q_1 \overline{Q_0}$. The order is red, green, yellow, red, and exactly one lamp is on. From 11 both D inputs are 0, so the next state is red. If two lamps change at the wrong step, check that the two clock inputs are on the same wire.`,
    },
    {
      id: 'trace-110',
      kind: 'grid',
      look: 'timing',
      prompt: `This Moore machine watches the input X. It starts in state **A**. Its output OUT is 1 only in state **D**.

| State | code Q1 Q0 | X = 0 | X = 1 |
|---|---|---|---|
| A | 00 | A | B |
| B | 01 | A | C |
| C | 10 | D | C |
| D | 11 | A | B |

Each column is one clock period. The edge at the end of a column reads X and moves the machine, so the new state shows in the next column. Draw Q1, Q0 and OUT. Which pattern does the machine find?`,
      rows: [
        { label: 'X', given: '110111011000' },
        { label: 'Q1', answer: '001101110110' },
        { label: 'Q0', answer: '010110011010' },
        { label: 'OUT', answer: '000100010010' },
      ],
      hint: 'Write the letters of the states over the columns first, and turn them into codes afterwards.',
      why: 'The states are A, B, C, D, B, C, C, D, B, C, D, A. The machine finds 1, 1, 0. In C it waits as long as ones arrive, so 1110 counts too: its last three bits are 110. OUT comes one column after the last bit, because a Moore output has to wait for the new state.',
    },
    {
      id: 'up-down',
      kind: 'logic',
      prompt: `A 2-bit counter has a direction input: with \`UP\` = 1 it counts 0, 1, 2, 3, 0 and with \`UP\` = 0 it counts 0, 3, 2, 1, 0. Write \`D1\`, the next value of the **high** bit. Reach **3 letters**.`,
      inputs: ['UP', 'Q1', 'Q0'],
      target: 'Q1 ^ Q0 ^ !UP',
      maxLiterals: 3,
      hint: 'Fill in the 8 rows of the next-state table. When counting up, Q1 flips if Q0 is 1. When does it flip when counting down?',
      why: r`Counting up, Q1 flips when Q0 = 1. Counting down, it flips when Q0 = 0, because then it must borrow. So $D_1 = Q_1 \oplus Q_0 \oplus \overline{UP}$. The map looks like a chessboard with no groups at all: that is the sign that XOR is the short form.`,
    },
    {
      id: 'missing-arrow',
      kind: 'choice',
      prompt: 'A state diagram for a filling machine says: from FILL go to CLOSE when `FULL` = 1, and from FILL go to ALARM when `TIMEOUT` = 1. There are no other arrows out of FILL. The person who builds it finds two questions that the diagram does not answer. Which two?',
      hint: 'There are two inputs, so four combinations. Try each of them.',
      options: [
        { text: 'What happens with both at 1, and with both at 0', correct: true, why: 'With both at 1, two arrows are valid at the same time. With both at 0, there is no arrow at all. For every state and every input combination, exactly one arrow must apply. A loop back to the same state is an arrow too.' },
        { text: 'What the code of FILL is, and which flip-flop holds it', why: 'You choose the codes later. The behaviour of the machine does not depend on them.' },
        { text: 'What happens with only FULL at 1, or only TIMEOUT', why: 'These are the two cases that the diagram does describe.' },
        { text: 'How long FILL lasts, and how fast the clock must be', why: 'FILL lasts until one of the inputs changes. The clock matters for reaction time, but it is not a gap in the diagram.' },
      ],
    },
    {
      id: 'edge-detector',
      kind: 'grid',
      look: 'timing',
      prompt: `One button press must give one short pulse. A flip-flop stores the button: \`P\` takes the value of X at each rising edge of CLK. From it we make two outputs:

- **Mealy**: \`MEALY\` = $X \\cdot \\overline{P}$, straight from a gate.
- **Moore**: \`MOORE\` is a second flip-flop. At each rising edge it takes the value that $X \\cdot \\overline{P}$ had just before the edge.

All start at 0. Draw the three signals.`,
      rows: [
        { label: 'CLK', given: '0101010101010101' },
        { label: 'X', given: '0011111100001100' },
        { label: 'P', answer: '0001111110000110' },
        { label: 'MEALY', answer: '0010000000001000' },
        { label: 'MOORE', answer: '0001100000000110' },
      ],
      hint: 'Draw P first. MEALY needs only X and P in the same column. MOORE copies MEALY at the clock edges.',
      why: 'Both give one pulse per press, however long the press is. MEALY reacts at once, but its length depends on when X arrives: here half a period, and it can be almost nothing. MOORE comes at the next edge and always lasts exactly one period, so the circuit behind it can trust it.',
    },
    {
      id: 'moore-mealy',
      kind: 'choice',
      prompt: 'A state machine drives a motor contactor. The input comes over a long, noisy cable and shows pulses of a few hundred nanoseconds. The clock is 1 kHz. The contactor driver must never see these pulses. Which design is the best choice?',
      options: [
        { text: 'Moore outputs, with the input passed through flip-flops first', correct: true, why: 'The outputs then depend only on flip-flops, so they can change only at clock edges. The input flip-flops also protect the state register from changes near the edge. A pulse that lands exactly on a clock edge can still be read as a real input, so also ask for the same level on several clocks in a row.' },
        { text: 'Mealy outputs, because they react to the input faster', why: 'Fast reaction is the problem here. In a Mealy machine an input pulse can go through the gates straight to the output.' },
        { text: 'Mealy outputs, with the unused state codes sent to reset', why: 'Handling unused codes is good practice, but it does nothing against pulses that pass from input to output.' },
        { text: 'Moore outputs, with a clock faster than the noise pulses', why: 'A faster clock makes it more likely that a pulse is sampled and treated as a real input.' },
      ],
    },
    {
      id: 'door-table',
      kind: 'grid',
      look: 'table',
      prompt: `Now a real design: a garage door. The states are CLOSED (00), OPENING (01), OPEN (11) and CLOSING (10). Input \`B\` is the button. Input \`L\` is 1 when the door has reached the end it is moving to.

- CLOSED and OPEN: B = 1 starts the movement. L is ignored.
- OPENING and CLOSING: L = 1 ends the movement. B is ignored.
- In all other cases the state stays the same.

Fill in the next state \`N1 N0\`.`,
      rows: [
        { label: 'Q1', given: '0000000011111111' },
        { label: 'Q0', given: '0000111100001111' },
        { label: 'B', given: '0011001100110011' },
        { label: 'L', given: '0101010101010101' },
        { label: 'N1', answer: '0000010110101111' },
        { label: 'N0', answer: '0011111100001100' },
      ],
      hint: 'Take the table in blocks of four rows: each block is one state. The third block is CLOSING (10), not OPEN.',
      why: 'CLOSED goes to 01 when B = 1. OPENING goes to 11 when L = 1. CLOSING goes to 00 when L = 1. OPEN goes to 10 when B = 1. The codes follow the Gray order, so each movement changes only one flip-flop. All four codes are used, so there is no trap at power-up.',
    },
    {
      id: 'door-n0',
      kind: 'logic',
      prompt: 'Simplify the next-state logic of the garage door, first the low bit `N0`. Use your table. At most **4 letters**.',
      inputs: ['Q1', 'Q0', 'B', 'L'],
      target: '!Q1 & B | Q0 & !B',
      maxLiterals: 4,
      hint: 'Is L needed at all? Compare the rows that differ only in L.',
      why: r`$N_0 = \overline{Q_1}\,B + Q_0\,\overline{B}$. L is not in it: the low bit only changes when somebody presses the button. Read it as a multiplexer: with the button pressed take $\overline{Q_1}$, otherwise keep $Q_0$.`,
    },
    {
      id: 'door-n1',
      kind: 'logic',
      prompt: 'Now the high bit `N1` of the garage door. At most **4 letters**.',
      inputs: ['Q1', 'Q0', 'B', 'L'],
      target: 'Q0 & L | Q1 & !L',
      maxLiterals: 4,
      hint: 'You may find three groups of four. Check if all the ones are covered without one of them.',
      why: r`$N_1 = Q_0\,L + Q_1\,\overline{L}$. The group $Q_1 Q_0$ is also valid, but the other two already cover it. The complete door needs two flip-flops and two multiplexers. The motor outputs are $\overline{Q_1}\,Q_0$ for up and $Q_1\,\overline{Q_0}$ for down, so they can never be on together.`,
    },
    {
      id: 'door-waves',
      kind: 'grid',
      look: 'timing',
      prompt: 'Test the garage door before you build it. Each column is one clock period. The edge at the end of a column reads B and L and sets the state for the next column. It starts CLOSED (00). Draw the state bits and the motor outputs: `UP` is 1 in OPENING (01), `DOWN` is 1 in CLOSING (10).',
      rows: [
        { label: 'B', given: '01000001100110' },
        { label: 'L', given: '00001000010001' },
        { label: 'Q1', answer: '00000111110000' },
        { label: 'Q0', answer: '00111111000011' },
        { label: 'UP', answer: '00111000000011' },
        { label: 'DOWN', answer: '00000000110000' },
      ],
      hint: 'Write the state names over the columns. In each state, look only at the one input that matters there.',
      why: 'The states are CLOSED for 2 columns, OPENING for 3, OPEN for 3, CLOSING for 2, CLOSED for 2, then OPENING. The button is held for two periods twice, and the second period is ignored because the door is already moving. But if somebody holds the button until the door is open, it closes again at once. The edge detector from before repairs that.',
    },
    {
      id: 'one-hot',
      kind: 'logic',
      prompt: 'An FPGA design uses **one-hot** codes: one flip-flop per state, and exactly one of them is 1. An oven goes from IDLE to HEAT when `GO` = 1, and leaves HEAT when `DONE` = 1. No other arrow enters HEAT. Write the D input of the flip-flop `HEAT`. At most **4 letters**.',
      inputs: ['IDLE', 'HEAT', 'GO', 'DONE'],
      target: 'IDLE & GO | HEAT & !DONE',
      dontCare: ['1100', '1101', '1110', '1111'],
      maxLiterals: 4,
      hint: 'One product term for each arrow that ends in HEAT. The loop from HEAT to itself is an arrow too.',
      why: 'You can read one-hot logic directly from the diagram: "I come from IDLE when GO, or I stay while not DONE". No table and no map. It costs more flip-flops, but an FPGA has plenty of them, and the short expressions run faster.',
    },
    numeric({
      id: 'debounce-time',
      reps: 3,
      vars: { n: [3, 4, 8, 10], f: [200, 500, 1e3, 2e3] },
      prompt: (v) => `A debouncer accepts a new button level only after it has read the same new level at ${v.n} clock edges in a row. The clock is ${si(v.f, 'Hz')}. A clean press arrives just **after** a clock edge. How long does it take until the debouncer accepts it?`,
      hint: 'The first edge that sees the new level comes almost one full period later.',
      answer: (v) => v.n / v.f,
      unit: 's',
      solution: (v) => `One period is 1 / ${si(v.f, 'Hz')} = ${si(1 / v.f, 's')}. In this worst case all ${v.n} edges are still to come, so ${v.n} × ${si(1 / v.f, 's')} = **${si(v.n / v.f, 's')}**. Many buttons bounce for 1 to 10 ms, so the time should be longer than that, but below about 50 ms, where people start to notice.`,
    }),
    {
      id: 'door-code',
      kind: 'code',
      prompt: `The same garage door as a program, now with a light beam. \`step\` is called once per clock period. \`enum\` gives each name in its list a number, and a \`bool\` is \`true\` or \`false\`. \`switch\` jumps to the \`case\` with the name of the present state, and \`break\` ends it. CLOSED and OPENING are finished. Write OPEN and CLOSING:

- OPEN: the button starts CLOSING, but not while the beam is interrupted (\`beam\` is true).
- CLOSING: if the beam is interrupted, go to OPENING at once, even if \`limit\` is true. Otherwise \`limit\` ends in CLOSED.

\`&&\` means and, \`!\` means not. \`=\` stores a value; the \`==\` in the tests asks if two values are equal. After \`if (...) ...;\` you can write \`else if (...) ...;\`.`,
      starter: `enum { CLOSED, OPENING, OPEN, CLOSING };
uint8_t state = CLOSED;

void step(bool button, bool limit, bool beam) {
  switch (state) {
    case CLOSED:
      if (button) state = OPENING;
      break;
    case OPENING:
      if (limit) state = OPEN;
      break;
    // OPEN and CLOSING are missing
  }
}
`,
      tests: [
        { text: 'OPEN, button pressed: it starts to close.', setup: 'state = OPEN;\nstep(true, false, false);', call: 'state == CLOSING', expect: 1 },
        { text: 'OPEN, button pressed, somebody in the beam: it stays open.', setup: 'state = OPEN;\nstep(true, false, true);', call: 'state == OPEN', expect: 1 },
        { text: 'CLOSING, nothing happens: it keeps closing.', setup: 'state = CLOSING;\nstep(false, false, false);', call: 'state == CLOSING', expect: 1 },
        { text: 'CLOSING, the end is reached: closed.', setup: 'state = CLOSING;\nstep(false, true, false);', call: 'state == CLOSED', expect: 1 },
        { text: 'CLOSING, beam interrupted: it opens.', setup: 'state = CLOSING;\nstep(false, false, true);', call: 'state == OPENING', expect: 1 },
        { text: 'CLOSING, beam and limit in the same period: it opens.', setup: 'state = CLOSING;\nstep(false, true, true);', call: 'state == OPENING', expect: 1 },
        { text: 'A complete cycle ends in CLOSED.', setup: 'step(true, false, false);\nstep(false, true, false);\nstep(true, false, false);\nstep(false, true, false);', call: 'state == CLOSED', expect: 1 },
      ],
      solution: `enum { CLOSED, OPENING, OPEN, CLOSING };
uint8_t state = CLOSED;

void step(bool button, bool limit, bool beam) {
  switch (state) {
    case CLOSED:
      if (button) state = OPENING;
      break;
    case OPENING:
      if (limit) state = OPEN;
      break;
    case OPEN:
      if (button && !beam) state = CLOSING;
      break;
    case CLOSING:
      if (beam) state = OPENING;
      else if (limit) state = CLOSED;
      break;
  }
}
`,
      hint: 'Copy the form of the two finished cases. In CLOSING, the condition that you test first wins.',
      why: 'One `case` per state and one `if` per arrow: the code is the diagram. The order of the two tests in CLOSING is the priority rule that a diagram easily forgets. Real garage doors also need a force limit and certified safety parts, because a program alone may fail.',
    },
    numeric({
      id: 'state-and-timer',
      vars: { t: [12, 25, 45], f: [10, 50, 100] },
      prompt: (v) => `Design decision. A traffic-light controller has 6 states. The longest state lasts ${v.t} s. A timer counts clock cycles from 0 up to the end of each state, and the clock is ${v.f} Hz. How many flip-flops do the state register (binary coded) and the timer need **together**, at least?`,
      hint: 'The timer needs one count for each clock cycle of the longest state.',
      answer: (v) => 3 + Math.ceil(Math.log2(v.t * v.f)),
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const c = v.t * v.f
        const n = Math.ceil(Math.log2(c))
        return r`State register: $\lceil \log_2 6 \rceil = 3$. Timer: ${v.t} s × ${si(v.f, 'Hz')} = ${c} counts, from 0 to ${c - 1}, which needs ${n} bits because $2^{${n}}$ = ${2 ** n}. Together 3 + ${n} = **${3 + n}**. A slower clock saves flip-flops but makes the reaction to buttons slower. At 10 Hz that delay is 0.1 s, which people accept.`
      },
    }),
  ],
} satisfies Lesson

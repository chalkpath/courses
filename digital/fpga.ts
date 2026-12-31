import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

export default {
  id: 'fpga',
  title: 'HDL and FPGAs',
  goal: 'After this you can describe registers and a state machine in Verilog, and prove with a testbench that they work.',
  videos: [
    { id: 'lLg1AgA2Xoo', focus: 'What is inside an FPGA and when an engineer chooses one instead of a microcontroller.' },
    { id: '2IReMT_zjK8', focus: 'Gate-level, dataflow and behavioural style, and blocking against non-blocking assignment.' },
    { id: 'tzxaf-CNU3Q', focus: 'One state machine from diagram to Verilog to testbench to hardware.' },
    { id: 'NXlqdrYga9M', optional: true, focus: 'How to run a Verilog simulation in the browser with EDA Playground, the tool used in the build below.' },
    { id: 'dXU1py-Od1g', optional: true, focus: 'Metastability and moving signals between two clocks inside an FPGA.' },
  ],
  notes: `An **FPGA** is a chip full of small lookup tables (LUTs), flip-flops and programmable wires. An **HDL** (hardware description language) such as Verilog describes the circuit you want. Tools turn the text into LUTs and wires.

Verilog looks like a program, but it is not one. Every \`always\` block is a piece of hardware, and all of them work at the same time.

\`\`\`verilog
// combinational: a multiplexer
assign y = sel ? b : a;

// sequential: a register with synchronous reset and enable
always @(posedge clk)
  if (rst)     q <= 0;
  else if (en) q <= d;
\`\`\`

### Rules that prevent most bugs
1. In clocked blocks use **non-blocking** \`<=\`. All right-hand sides are read first, then all registers change together.
2. In combinational \`always @(*)\` blocks use \`=\`, and give every output a value on every path. A missing value makes a **latch**.
3. Use one clock edge everywhere. To go slower, use a counter that gives a one-cycle enable pulse.
4. Reset your registers. Until they get a value, the simulator shows \`x\` (unknown).

### Workflow
Simulate with a **testbench** (code that drives the inputs and checks the outputs), then synthesise, place and route, check timing, and load the chip. **Slack** is the clock period minus the delay of the slowest path. Negative slack means the design can fail at that clock.

### Free tools
EDA Playground and DigitalJS run in the browser. Icarus Verilog simulates on your computer; Yosys synthesises.`,
  exercises: [
    {
      id: 'wire-and-register',
      kind: 'grid',
      look: 'timing',
      prompt: `Read this code and draw the waveforms it gives. \`q\` starts at 0. (\`^\` is XOR.)

\`\`\`verilog
assign y = a ^ b;

always @(posedge clk)
  q <= y;
\`\`\``,
      rows: [
        { label: 'clk', given: '0101010101010101' },
        { label: 'a', given: '0011111100001100' },
        { label: 'b', given: '0000110000111100' },
        { label: 'y', answer: '0011001100110000' },
        { label: 'q', answer: '0001100110011000' },
      ],
      hint: 'Which of the two outputs needs the clock? Do the other one first.',
      why: '`assign` is a gate: y changes in the same column as a or b. `always @(posedge clk)` is a flip-flop: q takes the value of y at each rising edge and holds it. Being able to see gates and flip-flops in the text is the first skill of an HDL designer.',
    },
    {
      id: 'swap-registers',
      kind: 'choice',
      prompt: `Before the clock edge, \`a\` is 3 and \`b\` is 7. What are they after one edge?

\`\`\`verilog
always @(posedge clk) begin
  a <= b;
  b <= a;
end
\`\`\``,
      hint: 'When is each right-hand side read?',
      options: [
        { text: 'a = 7 and b = 3', correct: true, why: 'With `<=` both right-hand sides are read before anything changes. The hardware is two flip-flops, each connected to the output of the other.' },
        { text: 'a = 7 and b = 7', why: 'This is what `=` gives: the second line would read the new value of `a`. That is how a program works, not two registers.' },
        { text: 'a = 3 and b = 3', why: 'The arrow points from right to left: `a` receives `b`. This answer copies in the other direction.' },
        { text: 'a = 3 and b = 7', why: 'A conflict would leave the values alone, but there is none. Each register has exactly one driver.' },
      ],
    },
    {
      id: 'two-assignments',
      kind: 'grid',
      look: 'timing',
      prompt: `The same two lines, once with \`<=\` and once with \`=\`. All registers start at 0. Draw \`q2\` and \`p2\`.

\`\`\`verilog
always @(posedge clk) begin
  q1 <= d;
  q2 <= q1;
end

always @(posedge clk) begin
  p1 = d;
  p2 = p1;
end
\`\`\``,
      rows: [
        { label: 'clk', given: '0101010101010101' },
        { label: 'd', given: '0011110000001100' },
        { label: 'q2', answer: '0000011110000001' },
        { label: 'p2', answer: '0001111000000110' },
      ],
      hint: 'With `=`, the second line runs after the first one is finished, inside the same clock edge. Sketch q1 on paper.',
      why: 'With `<=` you get two flip-flops in a row, a shift register, so q2 is two edges behind d. With `=`, p2 already reads the new p1, so both get d at the same edge and one stage is gone. The code compiles without any warning. Two flip-flops for an external signal, written with `=`, do not protect anything.',
    },
    {
      id: 'surprise-latch',
      kind: 'choice',
      prompt: `The synthesis tool warns: "latch inferred for \`y\`". Why, and what is the right repair?

\`\`\`verilog
always @(*) begin
  if (enable) y = data;
end
\`\`\``,
      options: [
        { text: `\`y\` has no value when \`enable\` is 0: add \`else y = 0;\``, correct: true, why: 'Without an else, `y` must keep its old value, and that needs memory: a latch. A value on every path makes the block purely combinational.' },
        { text: `\`=\` was used: change the assignment to \`y <= data;\``, why: 'The kind of assignment does not create the latch here. The missing branch does, and it would still be missing.' },
        { text: `\`data\` is not in the sensitivity list: write \`@(enable or data)\``, why: '`@(*)` already includes every signal that the block reads.' },
        { text: `\`y\` is declared as \`reg\`: declare it as \`wire\` instead`, why: 'A variable assigned in an always block must be a `reg`. The word does not mean a hardware register, and it does not cause the latch.' },
      ],
    },
    {
      id: 'latch-waves',
      kind: 'grid',
      look: 'timing',
      prompt: `See for yourself what the forgotten \`else\` does. \`y\` and \`z\` start at 0. Draw both.

\`\`\`verilog
always @(*) begin
  if (enable) y = data;
end

always @(*) begin
  if (enable) z = data;
  else        z = 0;
end
\`\`\``,
      rows: [
        { label: 'enable', given: '001100001110' },
        { label: 'data', given: '010110110101' },
        { label: 'y', answer: '000111110100' },
        { label: 'z', answer: '000100000100' },
      ],
      hint: 'While enable is 1, both follow data. What does each block say about the time when enable is 0?',
      why: 'y keeps the last value it had while enable was 1, here from column 4 to column 8. That is memory, which you did not ask for. z is a plain AND gate. In a simulation the latch looks harmless, but in the chip its timing is hard to check, so tools warn about it. Read the warnings.',
    },
    {
      id: 'reset-and-enable',
      kind: 'grid',
      look: 'timing',
      prompt: `This is the most used register in FPGA design. \`q\` happens to be 1 at the start. Draw it.

\`\`\`verilog
always @(posedge clk)
  if (rst)     q <= 0;
  else if (en) q <= d;
\`\`\``,
      rows: [
        { label: 'clk', given: '0101010101010101' },
        { label: 'rst', given: '0011000000001100' },
        { label: 'en', given: '0000000011001111' },
        { label: 'd', given: '1111111111001111' },
        { label: 'q', answer: '1110000001111001' },
      ],
      hint: 'Only the columns where clk rises count: 2, 4, 6 ... At each of them, read the `if` from top to bottom.',
      why: 'The reset is **synchronous**: rst goes high in column 3, but q waits for the edge in column 4. At column 12 en is 0, so the 0 at d is ignored. At column 14 both rst and en are 1, and rst wins because it is tested first. The order of the `if` lines is the priority.',
    },
    {
      id: 'code-to-lut',
      kind: 'logic',
      prompt: `The tool must turn this line into gates. Write the Boolean expression with at most **6 letters**. \`s ? p : q\` means "p if s is 1, else q".

\`\`\`verilog
assign y = s ? (a & b) : (a | b);
\`\`\``,
      inputs: ['s', 'a', 'b'],
      target: 'a & b | !s & (a | b)',
      maxLiterals: 6,
      hint: 'Write the eight rows and draw the map. In which rows does s make no difference?',
      why: 'If a and b are both 1, y is 1 for either s. So a·b needs no s, and the rest is "s is 0 and at least one of them is 1". It is the majority of a, b and NOT s. The synthesis tool does this for you and stores the eight results in one LUT.',
    },
    {
      id: 'red-x',
      kind: 'choice',
      prompt: `In simulation, \`count\` shows \`x\` (unknown) from the start and never becomes a number. The clock runs. What is wrong?

\`\`\`verilog
reg [3:0] count;
always @(posedge clk)
  count <= count + 1;
\`\`\``,
      hint: 'What is unknown plus one?',
      options: [
        { text: 'It never gets a first value: add a reset', correct: true, why: 'The register starts unknown, and unknown + 1 is still unknown. After a reset puts it to 0, it counts. Real flip-flops start at 0 or 1, but without a reset or an initial value you must not rely on which.' },
        { text: 'The addition is too wide: use `count + 1\'b1`', why: 'Extra bits are cut off without harm. The width of the constant does not make the value unknown.' },
        { text: 'The assignment is wrong: use `count = count + 1`', why: 'A blocking assignment also reads the unknown old value. The result is the same `x`.' },
        { text: 'The counter overflows: make it 32 bits wide', why: 'A 4-bit counter wraps from 15 to 0, which are known values. The problem is there before the first count.' },
      ],
    },
    {
      id: 'tick-counter',
      kind: 'grid',
      look: 'timing',
      prompt: `Each column is one full clock period, so everything changes at the borders between columns. \`cnt\` and \`led\` start at 0. \`==\` asks if two values are equal, and \`~\` inverts. Draw the two bits of \`cnt\`, \`tick\` and \`led\`.

\`\`\`verilog
reg [1:0] cnt;
wire tick = (cnt == 2);

always @(posedge clk)
  if (tick) cnt <= 0;
  else      cnt <= cnt + 1;

always @(posedge clk)
  if (tick) led <= ~led;
\`\`\``,
      rows: [
        { label: 'cnt[1]', answer: '001001001001' },
        { label: 'cnt[0]', answer: '010010010010' },
        { label: 'tick', answer: '001001001001' },
        { label: 'led', answer: '000111000111' },
      ],
      hint: 'Write the decimal value of cnt over the columns first. How many different values does it take?',
      why: 'cnt runs 0, 1, 2, 0: three states, because the comparison is with 2 and 0 counts too. tick is a gate, so it is high **during** the 2. led is a register, so it changes one border later. The whole design runs on one clock, and tick only says "now". Replace the 2 by 24 999 999, make `cnt` wide enough for that number, and a 50 MHz clock blinks an LED at 1 Hz.',
    },
    numeric({
      id: 'blink-counter',
      vars: { f: [12e6, 25e6, 50e6, 100e6], led: [1, 2] },
      prompt: (v) => `An FPGA board has a ${si(v.f, 'Hz')} clock. A counter counts clock cycles and toggles an LED each time it finishes, so that the LED blinks at ${v.led} Hz (one full on and off cycle). How many bits must the counter have, at least?`,
      hint: 'The LED must toggle twice in each blink cycle.',
      answer: (v) => Math.ceil(Math.log2(v.f / (2 * v.led))),
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const n = v.f / (2 * v.led)
        const b = Math.ceil(Math.log2(n))
        return `Two toggles per blink: ${v.f} / (2 × ${v.led}) = ${n} cycles per toggle. The counter runs from 0 to ${n - 1}. $2^{${b}}$ = ${2 ** b} is the first power of two that is large enough, so **${b} bits**: \`reg [${b - 1}:0] count;\`.`
      },
    }),
    {
      id: 'fpga-flow',
      kind: 'order',
      prompt: 'Put the FPGA workflow in order.',
      steps: [
        'Write the Verilog modules',
        'Write a testbench and simulate until every check passes',
        'Synthesise: turn the text into LUTs and flip-flops',
        'Place and route: choose positions and wires on the chip',
        'Read the timing report and check that the slack is positive',
        'Load the bitstream (the configuration file) and test on the board',
      ],
      why: 'Simulation comes first because it shows every internal signal and takes seconds. Real timing is known only after routing, because the wires add much of the delay.',
    },
    {
      id: 'two-drivers',
      kind: 'choice',
      prompt: `The author wants \`busy\` to go to 1 at \`start\` and to 0 at \`stop\`. In simulation the design looks almost right, but synthesis stops with the error "multiple drivers for net busy". What is the correct repair?

\`\`\`verilog
always @(posedge clk)
  if (start) busy <= 1;

always @(posedge clk)
  if (stop) busy <= 0;
\`\`\``,
      hint: 'Every always block is a separate piece of hardware. What is connected to the wire `busy` here?',
      options: [
        { text: 'Put both conditions in one always block, with `else if`', correct: true, why: 'Then there is one flip-flop with one D input, and the order of the conditions says who wins when start and stop come together. Each register belongs to exactly one always block.' },
        { text: 'Change `<=` to `=` in both of the always blocks', why: 'There are still two flip-flops whose outputs are joined. The kind of assignment does not change how many drivers there are.' },
        { text: 'Use `posedge clk` in one block and `negedge` in the other', why: 'Two drivers remain, and now the design has two clock edges as well, which cuts the time for the logic in half.' },
        { text: 'Declare `busy` as `wire`, so that both may drive it', why: 'A wire cannot be assigned in an always block. And two outputs on one wire fight each other in real hardware.' },
      ],
    },
    {
      id: 'handshake-waves',
      kind: 'grid',
      look: 'timing',
      prompt: `A state machine controls a slow measurement. Each column is one clock period. The edge at the end of a column reads the inputs, and the new state shows in the next column. It starts in IDLE. Draw \`busy\` and \`done\`.

\`\`\`verilog
always @(posedge clk)
  case (state)
    IDLE:    if (start)  state <= RUN;
    RUN:     if (finish) state <= DONE;
    default: state <= IDLE;
  endcase

assign busy = (state == RUN);
assign done = (state == DONE);
\`\`\``,
      rows: [
        { label: 'start', given: '011000011110' },
        { label: 'finish', given: '001010000010' },
        { label: 'busy', answer: '001000001110' },
        { label: 'done', answer: '000100000001' },
      ],
      hint: 'Write the state name over each column. In each state, look only at the input that this state tests.',
      why: 'The states are IDLE, IDLE, RUN, DONE, IDLE and so on. The finish in column 5 arrives in IDLE and is ignored, and start is ignored while the machine runs. DONE has no condition, so done is a pulse of exactly one period: the block that receives it can use it directly as an enable.',
    },
    {
      id: 'traffic-verilog',
      kind: 'build',
      prompt: `Simulate the traffic light from the state-machine lesson, now with a timer. Open [EDA Playground](https://www.edaplayground.com/) (a free account is needed to run) or use Icarus Verilog on your computer.

Design:

\`\`\`verilog
module traffic (input wire clk, input wire rst,
                output wire red, output wire green, output wire yellow);
  localparam RED = 2'd0, GREEN = 2'd1, YELLOW = 2'd2;
  reg [1:0] state;
  reg [2:0] left;                    // clock cycles left in this state

  always @(posedge clk)
    if (rst) begin state <= RED; left <= 3; end
    else if (left != 0) left <= left - 1;
    else case (state)
      RED:     begin state <= GREEN;  left <= 4; end
      GREEN:   begin state <= YELLOW; left <= 1; end
      default: begin state <= RED;    left <= 3; end
    endcase

  assign red    = (state == RED);
  assign green  = (state == GREEN);
  assign yellow = (state == YELLOW);
endmodule
\`\`\`

Testbench:

\`\`\`verilog
module tb;
  reg clk = 0, rst = 1;
  wire red, green, yellow;
  traffic dut (.clk(clk), .rst(rst), .red(red), .green(green), .yellow(yellow));

  always #500 clk = ~clk;            // one cycle per second

  initial begin
    $dumpfile("dump.vcd"); $dumpvars(0, tb);
    $monitor("%6d ms  red=%b green=%b yellow=%b", $time, red, green, yellow);
    #1200 rst = 0;
    #24000 $finish;
  end

  always @(negedge clk)
    if (!rst && red + green + yellow != 1) $display("ERROR: not exactly one lamp");
endmodule
\`\`\``,
      steps: [
        'Before you run it, predict how many clock cycles each lamp stays on.',
        'Paste the design and the testbench in their panels. Choose Icarus Verilog as the simulator and tick the option that opens the waveform viewer. On your computer: `iverilog -g2012 -o sim design.v tb.v`, then `vvp sim`.',
        'Compare the printed times with your prediction. Add `state` and `left` to the waveform.',
        'Remove the `default` line, make the machine start in state 3 (change the reset value to `2\'d3`), and run again. Then undo it.',
        'Add an input `night`. While it is 1, the machine goes to yellow and stays there. Extend the testbench to test it.',
        'Paste the design into [DigitalJS](https://digitaljs.tilk.eu/) and find the two registers in the drawing.',
      ],
      checks: [
        { ask: 'At what time does the lamp change from green to yellow for the first time?', unit: 's', min: 9.4, max: 9.6, low: 'Between 8 and 9 s the counter was loaded with one less, or you read the start of green (4.5 s).', high: 'At 11.5 s yellow already ends. If green lasts longer than 5 cycles, check the value that is loaded for GREEN.' },
        { ask: 'How many clock cycles does yellow last?', unit: '', min: 1.9, max: 2.1, low: 'Count the time from the change to yellow until the change to red, in seconds. The value 1 is what is loaded, and 0 is counted as well.', high: 'Compare the number that is loaded together with YELLOW. It should be 1.' },
        {
          ask: 'You removed the `default` line and started in state 3. What did you see?',
          options: [
            { text: 'All lamps off for ever, with an ERROR line in every cycle', correct: true, why: 'No case matches state 3, so nothing changes the state. The testbench finds it because it checks a rule, not only a list of times.' },
            { text: 'All lamps off for one cycle, and then the normal sequence', why: 'Without `default` no line changes the state, so there is no way back. With `default` in place the lamps would stay off until `left` has counted down, and then red would come on.' },
            { text: 'The outputs show x, because state 3 is not defined', why: 'State 3 is a known number: both bits are 1. It only has no name and no way out.' },
          ],
        },
      ],
      expect: 'After reset the changes come at 4500 ms (green), 9500 ms (yellow), 11 500 ms (red), then every 11 s again. Green lasts 5 cycles, yellow 2 and red 4: always one more than the number loaded, because 0 is also counted. Before the first clock edge the outputs print `x`. Without `default`, state 3 has no way out: all lamps stay off and your ERROR line prints on every cycle.',
    },
    numeric({
      id: 'timing-slack',
      vars: { f: [48e6, 100e6], tl: [6.8e-9, 11.3e-9], tcq: [0.5e-9, 0.8e-9], tsu: [0.4e-9] },
      prompt: (v) => `Design decision. The clock of your design is ${si(v.f, 'Hz')}. The slowest path has a clock-to-output delay of ${si(v.tcq, 's')}, ${si(v.tl, 's')} of logic and wires, and a setup time of ${si(v.tsu, 's')}. What is the slack? Give a negative number if the path is too slow.`,
      hint: 'Slack = the time you have minus the time you need.',
      answer: (v) => 1 / v.f - v.tcq - v.tl - v.tsu,
      unit: 's',
      solution: (v) => {
        const need = v.tcq + v.tl + v.tsu
        const slack = 1 / v.f - need
        return `Period: 1 / ${si(v.f, 'Hz')} = ${si(1 / v.f, 's')}. Needed: ${si(v.tcq, 's')} + ${si(v.tl, 's')} + ${si(v.tsu, 's')} = ${si(need, 's')}. Slack = **${si(slack, 's')}**. ${slack < 0 ? 'It is negative, so this design is not safe. Put a register in the middle of the long path (pipelining), simplify the logic, or lower the clock.' : 'It is positive, so the path is safe. Do not spend time making it faster.'}`
      },
    }),
  ],
} satisfies Lesson

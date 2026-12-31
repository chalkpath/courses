import type { Module } from '../../types'
import binary from './binary'
import combinational from './combinational'
import fpga from './fpga'
import gates from './gates'
import kmaps from './kmaps'
import realLogic from './real-logic'
import sequential from './sequential'
import stateMachines from './state-machines'

const r = String.raw

export default {
  id: 'digital',
  title: 'Digital logic',
  requires: ['bench'],
  why: 'Every microcontroller, motor drive and interface chip is built from this logic. You need it to read datasheets, to connect chips with different voltages, and to find faults that appear once a day.',
  lessons: [binary, gates, kmaps, combinational, sequential, stateMachines, realLogic, fpga],
  project: {
    title: 'Pedestrian crossing, in chips and in Verilog',
    brief: `Build the controller of a pedestrian crossing twice: with 74HC chips on a breadboard, and as a Verilog state machine with a testbench. The cars have green until somebody presses the button. Then the sequence is: cars green (00), cars yellow (01), cars red and WALK on (10), cars red and WALK off (11), and back to green. The codes are $Q_1 Q_0$. A short press must be remembered. This is a model with LEDs only: never connect it to real traffic lights or to the mains.`,
    parts: [
      '74HC74 (two D flip-flops), 74HC86 (XOR), 74HC08 (AND), 74HC00 (NAND)',
      'TLC555 or another CMOS 555. A bipolar NE555 at 5 V may not reach the 3.5 V high level that 74HC needs',
      'Resistors: 10 kΩ and 150 kΩ (timer), 10 kΩ (button pull-up), 4 × 1 kΩ (LEDs)',
      'Capacitors: 10 µF (timer), 10 nF (555 control pin), 5 × 100 nF (one across the supply of each chip)',
      'LEDs: green, yellow, red for cars, white or green for WALK',
      'Push button, breadboard, wires, 5 V supply with a current limit of about 100 mA',
      'EDA Playground or Icarus Verilog for the second half',
    ],
    steps: [
      `Draw the state diagram and write the next-state table with the inputs $Q_1$, $Q_0$ and the stored request $R$. Only state 00 looks at $R$.`,
      r`Simplify with a Karnaugh map. You should reach $D_1 = Q_1 \oplus Q_0$ and $D_0 = \overline{Q_0}\,(R + Q_1)$.`,
      r`Design the request memory: an SR latch from two NAND gates. The button sets it (active low, with a pull-up). State 10 resets it, so its reset input is $\overline{Q_1 \overline{Q_0}}$. The latch also gives $\overline{R}$, and a NAND of $\overline{R}$ and $\overline{Q_1}$ gives $R + Q_1$.`,
      `Count the gates before you buy: 4 NAND, 1 XOR, and 4 AND ($D_0$, cars green, cars yellow, WALK). Cars red is $Q_1$ itself.`,
      'Build the 555 as an astable oscillator first (10 kΩ, 150 kΩ, 10 µF). Check the period with a multimeter or an oscilloscope.',
      'Add the flip-flops and check that they toggle. Then add the logic, one output at a time. Tie the inputs of unused gates to ground, and unused PRE and CLR inputs to 5 V.',
      'Write the same machine in Verilog with inputs `clk`, `rst` and `button_n`. Write a testbench that presses the button in every state.',
      'Compare the waveforms with the breadboard and write down every difference.',
    ],
    done: [
      'The clock period is 2.15 s ± 20 %.',
      'Without a press, the cars keep green for at least 20 clock periods.',
      'A press of about 0.1 s in the green state always starts the sequence, in 20 tries out of 20.',
      'WALK is never on together with cars green or cars yellow. The testbench checks this on every clock cycle and prints no error.',
      'A press while the state is 11 starts one new sequence after the cars get green for one clock period. If this press is sometimes lost, look for a short glitch on the latch reset when 11 changes to 00.',
      'The supply current is below 30 mA, and every logic high you measure at an input is above 3.5 V.',
    ],
  },
  resources: [
    { title: 'HDLBits', by: 'Henry Wong', url: 'https://hdlbits.01xz.net/wiki/Main_Page', use: 'Small Verilog exercises checked in the browser. Do the sections on circuits after the FPGA lesson.' },
    { title: 'NandGame', by: 'Olav Junker Kjær', url: 'https://nandgame.com/', use: 'A game that builds a computer from NAND gates. Good practice during the first four lessons.' },
    { title: 'Computation Structures (6.004)', by: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/', use: 'A full university course with lectures and problems. Use the parts on CMOS, combinational and sequential logic.' },
    { title: 'Implications of Slow or Floating CMOS Inputs (SCBA004)', by: 'Texas Instruments', url: 'https://www.ti.com/lit/pdf/scba004', use: 'Why an input must never float or change slowly, with measured currents.' },
    { title: 'Icarus Verilog', by: 'Stephen Williams and contributors', url: 'https://steveicarus.github.io/iverilog/', use: 'The free simulator for your own computer, with a getting-started guide.' },
  ],
} satisfies Module

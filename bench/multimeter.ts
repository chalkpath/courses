import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const RIN = 10e6
const loaded = (v: number, x: number) => {
  const p = x * RIN / (x + RIN)
  return v * p / (x + p)
}

export default {
  id: 'multimeter',
  title: 'Using a multimeter',
  goal: 'After this you can measure voltage, current and resistance safely, and say how far the reading can be from the truth.',
  videos: [
    { id: '52w3xeXrMU8', focus: 'What each function and specification of a meter means, and what matters when you choose your first one.' },
    { id: 'R1n4HSCTE9I', focus: 'The practical steps for voltage, continuity, resistance and current, including why current is the risky one.' },
    { id: '1LH3ICvIpL0', focus: 'Why the ohms function gives nonsense on a powered circuit.' },
  ],
  notes: r`A meter becomes part of the circuit, so connect it in a way that changes the circuit as little as possible.

- **Voltage**: probes *across* the part (parallel). The meter looks like a large resistor, usually $R_{in} = 10$ MΩ.
- **Current**: *break* the circuit and put the meter in the gap (series). The meter looks like a small resistor and loses a little voltage, the *burden voltage*.
- **Resistance, continuity, diode**: power off, capacitors empty, one leg of the part free.

A real source with Thévenin resistance $R_{th}$ reads low by the fraction $R_{th}/(R_{th}+R_{in})$. With 100 kΩ and 10 MΩ that is about 1 %.

Accuracy looks like ±(0.5 % + 2): 0.5 % of the reading plus 2 counts of the last digit.

**The classic mistake:** leaving the red lead in the A socket and then measuring a voltage. The meter is now a short circuit. Move the lead back to V as soon as you finish.

| Tier | Meter |
|---|---|
| Starter | autoranging, 10 MΩ input, continuity beeper, fused current inputs |
| Solid | add true RMS, 6000 counts, capacitance, ceramic fuses, printed safety standard (IEC 61010, CAT III 600 V) from a known brand |
| Later | a second meter, to see voltage and current at once |

A safety rating does not permit mains work here. We measure 24 V or less.`,
  schematic: [
    { t: 'BAT', a: [0, 0], b: [0, 6], label: '9 V' },
    { t: 'R', a: [0, 0], b: [4, 0], label: 'R1' },
    { t: 'R', a: [4, 0], b: [4, 6], label: 'R2' },
    { t: 'W', a: [4, 6], b: [0, 6] },
    { t: 'DOT', at: [4, 0] }, { t: 'DOT', at: [4, 6] },
    { t: 'W', a: [4, 0], b: [9, 0] }, { t: 'R', a: [9, 0], b: [9, 6], label: 'voltmeter 10 MΩ' }, { t: 'W', a: [9, 6], b: [4, 6] },
  ],
  exercises: [
    {
      id: 'function-match', kind: 'match',
      prompt: 'Match each question to the correct way of measuring it.',
      pairs: [
        ['Is this 9 V battery flat?', 'DC volts, probes across the two terminals while it feeds a load'],
        ['How much current does this circuit take?', 'mA socket, meter in series with the battery wire'],
        ['Is this resistor really 4.7 kΩ?', 'Ohms, power off, one leg lifted out of the circuit'],
        ['Is this wire broken inside?', 'Continuity beeper, power off, one probe at each end'],
      ],
      why: 'Voltage exists between two points, so it is measured across. Current flows through one point, so the meter must be in the path. Ohms and continuity send the meter\'s own small current through the part, so no other source may be active. A tired battery often shows a normal voltage without load, so test it loaded.',
    },
    {
      id: 'meter-lab', kind: 'lab', lab: 'multimeter',
      prompt: 'Work with a meter that you cannot damage for real. Measure a voltage, make the classic mistake once and see what it costs, then measure a current and a resistance correctly. Discover what has to change each time in the jacks, on the dial and in the circuit.',
    },
    numeric({
      id: 'accuracy',
      reps: 3,
      vars: { v: [1.52, 3.3, 5.02, 9.15, 12.6], pct: [0.5, 0.8, 1] },
      prompt: ({ v, pct }) => `Your meter shows ${v.toFixed(2)} V. For this range the manual says ±(${pct} % + 2 counts), and one count is 0.01 V. What is the largest possible error, in volts?`,
      hint: 'There are two errors to add: one depends on the reading, the other on the last digit.',
      answer: ({ v, pct }) => v * pct / 100 + 0.02,
      unit: 'V',
      solution: ({ v, pct }) => r`Percentage part: ${v.toFixed(2)} V × ${pct} % = ${si(v * pct / 100, 'V')}. Counts: 2 × 0.01 V = 20 mV. Sum = **${si(v * pct / 100 + 0.02, 'V')}**. The true value is between ${(v - v * pct / 100 - 0.02).toFixed(3)} V and ${(v + v * pct / 100 + 0.02).toFixed(3)} V. Do not write more digits than this in a report.`,
    }),
    {
      id: 'wire-the-meters', kind: 'wire',
      prompt: 'Draw wires only. The ammeter A1 (it behaves like 10 Ω) must show the current of the load, the voltmeter VM1 (it behaves like 10 MΩ) must show the voltage across the load. Both must read positive: the red lead is the left end of A1 and the upper end of VM1.',
      hint: 'Trace the current from the battery plus with your finger. Which meter must the finger go through?',
      fixed: [
        { t: 'BAT', id: 'V1', a: [0, 3], b: [0, 9], value: 9 }, { t: 'GND', at: [0, 9] },
        { t: 'R', id: 'A1', a: [2, 1], b: [5, 1], value: 10 },
        { t: 'R', id: 'RL', a: [7, 3], b: [7, 9], value: 1000 },
        { t: 'R', id: 'VM1', a: [11, 3], b: [11, 9], value: 10e6 },
      ],
      palette: [],
      analysis: { type: 'dc' }, probes: [],
      goals: [
        { text: 'A1 shows the load current, 8.8 to 9 mA', measure: { i: 'A1' }, min: 0.0088, max: 0.009 },
        { text: 'VM1 shows the voltage of the load, not of the battery: 8.8 to 8.95 V', measure: { v: [11, 3], to: [11, 9] }, min: 8.8, max: 8.95 },
        { text: 'The battery gives no more than 9 mA (it counts negative, because it flows out of the plus pin)', measure: { i: 'V1' }, min: -0.009 },
      ],
      solution: [
        { t: 'W', a: [0, 3], b: [0, 1] }, { t: 'W', a: [0, 1], b: [2, 1] }, { t: 'W', a: [5, 1], b: [7, 1] }, { t: 'W', a: [7, 1], b: [7, 3] },
        { t: 'W', a: [7, 3], b: [11, 3] }, { t: 'W', a: [0, 9], b: [7, 9] }, { t: 'W', a: [7, 9], b: [11, 9] },
      ],
    },
    numeric({
      id: 'loading',
      vars: { v: [9, 12], x: [470e3, 1e6, 2.2e6] },
      prompt: ({ v, x }) => `A divider of two equal ${si(x, 'Ω')} resistors runs from ${v} V. You measure across R2 with a meter of 10 MΩ input resistance. What does the meter show?`,
      hint: 'Replace R2 and the meter by one resistor first.',
      schematic: ({ v, x }) => [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: `${v} V` },
        { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', a: [4, 0], b: [4, 3], label: `R1 ${si(x, 'Ω')}` },
        { t: 'R', a: [4, 3], b: [4, 6], label: `R2 ${si(x, 'Ω')}` },
        { t: 'W', a: [4, 6], b: [0, 6] }, { t: 'DOT', at: [4, 3] }, { t: 'DOT', at: [4, 6] },
        { t: 'W', a: [4, 3], b: [9, 3] }, { t: 'R', a: [9, 3], b: [9, 6], label: 'meter 10 MΩ' }, { t: 'W', a: [9, 6], b: [4, 6] },
      ],
      answer: ({ v, x }) => loaded(v, x),
      unit: 'V',
      solution: ({ v, x }) => r`R2 in parallel with 10 MΩ is ${si(x * RIN / (x + RIN), 'Ω', 4)}. The divider then gives ${v} V × ${si(x * RIN / (x + RIN), 'Ω', 4)} / (${si(x, 'Ω')} + ${si(x * RIN / (x + RIN), 'Ω', 4)}) = **${si(loaded(v, x), 'V')}**. Without the meter it is ${v / 2} V. The circuit is fine: the measurement changed it.`,
    }),
    numeric({
      id: 'burden',
      vars: { rl: [47, 68, 100], rm: [2, 10] },
      prompt: ({ rl, rm }) => `You want the current of a ${rl} Ω load on a 3.3 V supply. On the mA range your meter behaves like ${rm} Ω. What current does the meter show?`,
      hint: 'The meter is in series, so it is part of the total resistance.',
      schematic: ({ rl, rm }) => [
        { t: 'V', a: [0, 0], b: [0, 5], label: '3.3 V' },
        { t: 'R', a: [0, 0], b: [6, 0], label: `meter ${rm} Ω` },
        { t: 'R', a: [6, 0], b: [6, 5], label: `load ${rl} Ω` },
        { t: 'W', a: [6, 5], b: [0, 5] },
      ],
      answer: ({ rl, rm }) => 3.3 / (rl + rm),
      unit: 'A',
      solution: ({ rl, rm }) => r`$I = V/(R_{load}+R_{meter})$ = 3.3 V / (${rl} Ω + ${rm} Ω) = **${si(3.3 / (rl + rm), 'A')}**. Without the meter it would be ${si(3.3 / rl, 'A')}. The meter takes ${si(3.3 * rm / (rl + rm), 'V')}, so a 3.3 V chip could reset while you measure it. A higher current range has a smaller resistance.`,
    }),
    {
      id: 'dark-led-fault', kind: 'fault',
      prompt: 'The switch is closed but the LED is dark. A working LED drops about 2 V here. Predict the voltage at each point of the healthy circuit, then measure and name the broken part.',
      hint: 'Start with the black lead on ground. Without current, every resistor has 0 V across it, and the break takes the full supply voltage.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 9], label: '9 V', value: 9 }, { t: 'GND', at: [0, 9] },
        { t: 'SW', id: 'S1', a: [0, 0], b: [5, 0], closed: true }, { t: 'W', a: [5, 0], b: [8, 0] },
        { t: 'R', id: 'R1', a: [8, 0], b: [8, 3], value: 330 }, { t: 'LED', id: 'D1', a: [8, 3], b: [8, 6], value: 2 },
        { t: 'R', id: 'R2', a: [8, 6], b: [8, 9], value: 220 }, { t: 'W', a: [8, 9], b: [0, 9] },
      ],
      faults: [
        { id: 'D1', how: 'open', why: 'R1 and R2 have 0 V across them, so no current flows. The full 9 V stands across the LED: the path is broken there. An LED fitted backwards gives the same readings.' },
        { id: 'R1', how: 'open', why: 'The 9 V reach the upper end of R1 and nothing comes out below. The break takes the full voltage.' },
        { id: 'R2', how: 'open', why: 'R1 has 0 V across it, and most of the 9 V are still there below the LED, so the path to ground is missing. Without current the LED drops much less than 2 V.' },
        { id: 'D1', how: 'short', why: 'Both sides of the LED have the same voltage while current flows: R1 and R2 share the 9 V. A short takes no voltage.' },
        { id: 'S1', how: 'open', why: 'There are 9 V before the switch and 0 V after it, although it is closed. Its contact is broken.' },
      ],
    },
    {
      id: 'open-which-lead', kind: 'tap',
      prompt: 'You want the current of the LED D1 **alone**, not of the whole circuit. Tap every part whose lead you could lift to put the ammeter in the gap.',
      hint: 'The same current flows everywhere in a series path, until the path splits.',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 6], value: 9 }, { t: 'GND', at: [0, 6] },
        { t: 'FUSE', id: 'F1', a: [0, 0], b: [4, 0], value: 0.5 }, { t: 'W', a: [4, 0], b: [12, 0] },
        { t: 'R', id: 'R1', a: [6, 0], b: [6, 3], value: 470 }, { t: 'LED', id: 'D1', a: [6, 3], b: [6, 6], value: 2 },
        { t: 'R', id: 'R2', a: [12, 0], b: [12, 6], value: 1000 }, { t: 'W', a: [0, 6], b: [12, 6] },
        { t: 'DOT', at: [6, 0] }, { t: 'DOT', at: [6, 6] },
      ],
      answer: ['R1', 'D1'],
      why: 'R1 and D1 are in series in one branch, so one current flows through both. A gap at either part gives the same reading.',
      wrong: {
        F1: 'The fuse carries the current of both branches. You would read D1 and R2 together.',
        V1: 'All current passes the battery, so this gives the total.',
        R2: 'R2 is the other branch. Its current never passes D1.',
      },
    },
    numeric({
      id: 'in-circuit-ohms',
      vars: { a: [2200, 4700, 10e3], b: [1000, 3300], c: [2200, 6800] },
      prompt: ({ a, b, c }) => `Battery out. You want to check R1 = ${si(a, 'Ω')} but you do not lift a leg. R2 = ${si(b, 'Ω')} and R3 = ${si(c, 'Ω')} are also on the board. All three are good. What does the ohmmeter show across R1?`,
      hint: 'The small current of the meter has two ways from one probe to the other.',
      schematic: ({ a, b, c }) => [
        { t: 'TERM', at: [0, 0], label: 'red' }, { t: 'W', a: [0, 0], b: [8, 0] }, { t: 'TERM', at: [0, 6], label: 'black' }, { t: 'W', a: [0, 6], b: [8, 6] },
        { t: 'R', a: [3, 0], b: [3, 6], label: `R1 ${si(a, 'Ω')}` }, { t: 'R', a: [8, 0], b: [8, 3], label: `R2 ${si(b, 'Ω')}` }, { t: 'R', a: [8, 3], b: [8, 6], label: `R3 ${si(c, 'Ω')}` },
        { t: 'DOT', at: [3, 0] }, { t: 'DOT', at: [3, 6] },
      ],
      answer: ({ a, b, c }) => a * (b + c) / (a + b + c),
      unit: 'Ω',
      solution: ({ a, b, c }) => r`R2 and R3 in series are ${si(b + c, 'Ω')}, parallel to R1: ${si(a, 'Ω')} × ${si(b + c, 'Ω')} / ${si(a + b + c, 'Ω')} = **${si(a * (b + c) / (a + b + c), 'Ω')}**. R1 looks broken but is not. In a circuit a resistor can only read too **low** because of other paths. A steady reading clearly above the tolerance means that the part itself is bad, if the circuit has no voltage left (also check the capacitors).`,
    }),
    {
      id: 'readable-test-point', kind: 'circuit',
      prompt: 'Choose R1 and R2 so that this 5 V test point can be read with two kinds of meter: a modern one of 10 MΩ and an old needle meter of 200 kΩ. The divider may not waste much current. RM is the meter.',
      hint: 'First find the ratio of R1 to R2 for 5 V. Then decide if both must be larger or smaller.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 12 }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 100e3 }, { t: 'R', id: 'R2', a: [5, 3], b: [5, 6], value: 100e3 },
        { t: 'W', a: [5, 3], b: [10, 3] }, { t: 'DOT', at: [5, 3] }, { t: 'R', id: 'RM', a: [10, 3], b: [10, 6], value: 10e6 }, { t: 'W', a: [0, 6], b: [10, 6] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [10, 3], name: 'Test point' }],
      adjust: [{ id: 'R1', min: 1000, max: 1e6, e12: true }, { id: 'R2', min: 1000, max: 1e6, e12: true }],
      goals: [
        { text: '10 MΩ meter reads 4.75 to 5.25 V', measure: { v: [10, 3] }, min: 4.75, max: 5.25 },
        { text: '200 kΩ meter reads 4.7 V or more', measure: { v: [10, 3] }, when: { RM: 200e3 }, min: 4.7 },
        { text: 'Current through R1 at most 1 mA', measure: { i: 'R1' }, max: 0.001 },
      ],
      solution: { R1: 10e3, R2: 6800 },
    },
    numeric({
      id: 'max-source-resistance',
      vars: { rin: [1e6, 10e6], pct: [0.5, 1, 2] },
      prompt: ({ rin, pct }) => `Design decision: you add a test point to a board. The technicians use meters with ${si(rin, 'Ω')} input resistance, and loading may make the reading at most ${pct} % low. What is the largest Thévenin resistance the test point may have?`,
      hint: r`The meter reads the fraction $R_{in}/(R_{th}+R_{in})$ of the true voltage.`,
      answer: ({ rin, pct }) => rin * (pct / 100) / (1 - pct / 100),
      unit: 'Ω',
      solution: ({ rin, pct }) => r`We need $R_{th}/(R_{th}+R_{in}) = e$ with $e$ = ${pct / 100}. Solve: $R_{th} = R_{in}\,e/(1-e)$ = ${si(rin, 'Ω')} × ${pct / 100} / ${1 - pct / 100} = **${si(rin * (pct / 100) / (1 - pct / 100), 'Ω')}**. If the node has more resistance, use smaller resistors or add a buffer (you learn buffers in the analog module).`,
    }),
    {
      id: 'two-ways-current', kind: 'build',
      prompt: 'Measure one current in two ways and see that they agree. You need a 9 V battery, 1 kΩ and 2.2 kΩ resistors, crocodile clips and your meter.',
      steps: [
        'Measure both resistors alone on the ohms range. Write down the real values.',
        'Measure the battery voltage. Predict the current through both resistors in series, and the voltage across each.',
        'Join battery, 1 kΩ and 2.2 kΩ in one loop with the clips. Measure the voltage across each resistor. Divide the voltage of the 1 kΩ by its measured resistance: this is your first value of the current.',
        'Disconnect one battery wire. Move the red lead to the mA socket, choose mA DC, and put the meter into the gap. Read the current.',
        'Disconnect the meter first, then move the red lead back to the V socket. Say it aloud: this habit saves fuses.',
        'Check it: with everything disconnected, measure the battery voltage again.',
      ],
      checks: [
        {
          ask: 'What current did the meter show in series?', unit: 'A', min: 2.3e-3, max: 3.2e-3,
          low: 'A reading of 0 usually means a blown meter fuse, an open clip, or the red lead still in the V socket. A little too low: measure the battery while it feeds the loop, it may be weak.',
          high: 'The loop has less than 3.2 kΩ. Check that no clip touches both ends of a resistor, and measure each resistor alone again.',
        },
        {
          ask: 'Divide the voltage across the 2.2 kΩ by the voltage across the 1 kΩ. What is the ratio?', unit: '', min: 1.98, max: 2.44,
          low: 'About 0.45 means that you divided the other way round. Otherwise one resistor is not the value you think: check its colours and its ohms reading.',
          high: 'In series the voltages have the same ratio as the resistances. Measure both resistors alone again.',
        },
        {
          ask: 'By how many percent do your two current values differ (without sign)?', unit: '%', min: 0, max: 5,
          low: 'Give the size of the difference, without a minus sign.',
          high: 'Use the measured resistance, not the printed one. Then check the clips: a loose contact changes the current from one moment to the next.',
        },
      ],
      expect: 'With exactly 9 V: 2.81 mA, 2.81 V across 1 kΩ and 6.19 V across 2.2 kΩ. The two current values should agree within about 3 %. A mA reading of 0 usually means a blown meter fuse, an open clip, or the red lead still in the V socket. If the two voltages do not add up to the battery voltage, measure the battery while it is connected.',
    },
  ],
} satisfies Lesson

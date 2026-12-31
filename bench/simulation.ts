import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const RL = 10e3
const par = (a: number, b: number) => a * b / (a + b)

export default {
  id: 'simulation',
  title: 'Simulating with Falstad and LTspice',
  goal: 'After this you can test a circuit in two simulators, and decide whether to trust the result.',
  videos: [
    { id: '6M1pqnqkYuo', focus: 'How to draw, change values and read currents in Falstad.' },
    { id: 'JRcyHuyb1V0', focus: 'The full LTspice path: draw, set values, run a transient simulation, measure.' },
    { id: 'ooO_jJTHURc', optional: true, focus: 'The same first steps on a Mac with LTspice 26. Older Mac versions had other menus.' },
    { id: 'TTZnl7ZjFhA', optional: true, focus: 'More Falstad: shortcuts, scopes, and saving a circuit as a link.' },
  ],
  notes: r`A simulator solves Kirchhoff's laws for you, with the parts you described. It answers "what would *this model* do?", not "what will my board do?".

- **Falstad** runs in the browser and moves while you change it. Use it for intuition.
- **LTspice** is free and uses manufacturers' models. Use it for numbers and real parts.

**Method:** 1. predict by hand, 2. simulate, 3. explain any difference, 4. build.

| LTspice command | Question it answers |
|---|---|
| .op | What are the steady DC voltages and currents? |
| .tran 10m | What happens during the first 10 ms? |
| .dc V1 0 12 0.1 | What happens as a source is swept? |
| .ac dec 100 1 1Meg | What happens at each frequency? |

Rules that save hours:

- Every circuit needs a ground symbol (node 0).
- Suffixes do not depend on capital letters. **1M is 1 milli.** Write 1Meg for a million. For micro write u.
- Set a maximum time step well below the fastest event, or the plot will miss it.
- Ideal parts never burn. Check the power of each part yourself: $P = VI$, in watts.

Simulated wires have no resistance and capacitors have no losses unless you add them. If the simulation is perfect and the board is not, first ask what the model leaves out.`,
  exercises: [
    numeric({
      id: 'predict-first',
      vars: { r1: [1000, 2200], r2: [3300, 4700] },
      prompt: ({ r1, r2 }) => `Predict before you simulate: 12 V feeds R1 = ${si(r1, 'Ω')} and R2 = ${si(r2, 'Ω')} as a divider. A 10 kΩ load is connected across R2. What is the output voltage?`,
      hint: 'R2 and the load share the same two nodes.',
      schematic: ({ r1, r2 }) => [
        { t: 'V', a: [0, 0], b: [0, 6], label: '12 V' }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', a: [4, 0], b: [4, 3], label: `R1 ${si(r1, 'Ω')}` }, { t: 'R', a: [4, 3], b: [4, 6], label: `R2 ${si(r2, 'Ω')}` },
        { t: 'DOT', at: [4, 3] }, { t: 'W', a: [4, 3], b: [9, 3] }, { t: 'R', a: [9, 3], b: [9, 6], label: 'load 10 kΩ' },
        { t: 'W', a: [9, 6], b: [0, 6] }, { t: 'DOT', at: [4, 6] }, { t: 'GND', at: [0, 6] },
      ],
      answer: ({ r1, r2 }) => 12 * par(r2, RL) / (r1 + par(r2, RL)),
      unit: 'V',
      solution: ({ r1, r2 }) => r`R2 parallel to 10 kΩ = ${si(par(r2, RL), 'Ω', 4)}. Output = 12 V × ${si(par(r2, RL), 'Ω', 4)} / (${si(r1, 'Ω')} + ${si(par(r2, RL), 'Ω', 4)}) = **${si(12 * par(r2, RL) / (r1 + par(r2, RL)), 'V')}**. Now a simulator that shows another number tells you something: a typing error, a wrong wire, or a wrong idea.`,
    }),
    {
      id: 'sweep-the-battery', kind: 'circuit',
      prompt: 'A simulator tests a design at its limits in seconds. This divider measures a battery that moves between 10 V and 14.4 V. RIN is the input of the converter (100 kΩ). Choose R1 and R2 so that all three limits hold. The checks change V1 for you.',
      hint: 'At which battery voltage is each limit hardest to keep? Do not forget RIN.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 12 }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 10e3 }, { t: 'R', id: 'R2', a: [5, 3], b: [5, 6], value: 10e3 }, { t: 'DOT', at: [5, 3] },
        { t: 'W', a: [5, 3], b: [10, 3] }, { t: 'R', id: 'RIN', a: [10, 3], b: [10, 6], value: 100e3 }, { t: 'W', a: [0, 6], b: [10, 6] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [10, 3], name: 'To converter' }],
      adjust: [{ id: 'R1', min: 1000, max: 1e6, e12: true }, { id: 'R2', min: 1000, max: 1e6, e12: true }],
      goals: [
        { text: 'Output at 14.4 V, at most 3.3 V', measure: { v: [10, 3] }, when: { V1: 14.4 }, max: 3.3 },
        { text: 'Output at 10 V, at least 2 V', measure: { v: [10, 3] }, when: { V1: 10 }, min: 2 },
        { text: 'Current through R1 at 14.4 V, at most 0.5 mA', measure: { i: 'R1' }, when: { V1: 14.4 }, max: 0.0005 },
      ],
      solution: { R1: 39e3, R2: 12e3 },
    },
    {
      id: 'mega-milli', kind: 'choice',
      prompt: 'In LTspice you put a resistor with the value 1M across a 5 V source. The simulation reports 5000 A. Why?',
      options: [
        { text: 'LTspice reads M as milli, so the resistor is 0.001 Ω', correct: true, why: '5 V / 0.001 Ω = 5000 A. LTspice ignores capital letters, so M and m are both milli. Write 1Meg.' },
        { text: 'The ground symbol is missing, so the current is random', why: 'A missing ground gives an error message or a floating node, not an exact 5000 A.' },
        { text: 'The time step is too long, so the current is overestimated', why: 'The current is constant here. The time step matters only when something changes quickly.' },
        { text: 'The source has no series resistance, so it is unlimited', why: 'An ideal source can give any current, but the resistor still sets it. A real 1 MΩ would give 5 µA.' },
      ],
    },
    {
      id: 'floating-node', kind: 'choice',
      prompt: 'You draw a battery, a switch and a resistor in LTspice as one closed loop. LTspice refuses to give node voltages. The loop is correctly wired. What is missing?',
      hint: 'A voltage is always between two points. What is the second one?',
      options: [
        { text: 'A ground symbol on one node', correct: true, why: 'The simulator needs one node called 0 as the reference for all others. Without it, each voltage could have any value.' },
        { text: 'A mains earth connection for the battery', why: 'Ground in a simulator is only a reference name. A real battery circuit works without any connection to earth.' },
        { text: 'A capacitor, so that the simulation has a time constant', why: 'A resistive circuit is easy to solve. It simply reaches its values at once.' },
        { text: 'A small resistor in each wire of the loop', why: 'Ideal wires are normal in a simulator. They need no resistance to be solved.' },
      ],
    },
    numeric({
      id: 'time-step',
      vars: { f: [60, 1000, 20e3], n: [100, 200] },
      prompt: ({ f, n }) => `You simulate a ${si(f, 'Hz')} sine wave and want at least ${n} calculated points in each period. What maximum time step do you set?`,
      hint: 'How long is one period?',
      answer: ({ f, n }) => 1 / f / n,
      unit: 's',
      solution: ({ f, n }) => r`$T = 1/f$ = ${si(1 / f, 's')}. Divide it into ${n} steps: ${si(1 / f, 's')} / ${n} = **${si(1 / f / n, 's')}**. A coarse step draws corners on a smooth wave and can miss short pulses. A step that is far too small only wastes time.`,
    }),
    {
      id: 'falstad-divider', kind: 'build', sim: 'blank',
      prompt: 'Build the loaded divider with 12 V, R1 = 1 kΩ, R2 = 3.3 kΩ and a 10 kΩ load. Look at what the load changes.',
      steps: [
        'In the Draw menu choose a two-terminal voltage source, resistors, wires and a ground. Connect them as in the first exercise. Double-click a part to change its value.',
        'Add a switch in series with the 10 kΩ load.',
        'Predict the output with the switch open and with it closed.',
        'Point at the output wire and read its voltage. Do it in both switch positions.',
        'Point at R1 and read its power.',
        'Change R1 to 100 Ω and R2 to 330 Ω. Repeat, and explain why the load now matters less.',
      ],
      checks: [
        {
          ask: 'Output with the switch open (R1 = 1 kΩ, R2 = 3.3 kΩ)?', unit: 'V', min: 9.15, max: 9.27,
          low: 'About 8.55 V means that the load is still connected. 2.8 V means that R1 and R2 are swapped.',
          high: '12 V means that R2 is not connected to ground, or the output is taken above R1.',
        },
        {
          ask: 'Output with the switch closed?', unit: 'V', min: 8.5, max: 8.6,
          low: 'Check the load value: 10k, not 1k.',
          high: '9.21 V means that the load does not reach ground or the output. Look for a red dot at a wire end.',
        },
        {
          ask: 'Power in R1 with the switch closed?', unit: 'W', min: 11.4e-3, max: 12.4e-3,
          low: 'About 7.8 mW is the value with the switch open.',
          high: 'Point at R1, not at R2 or the source.',
        },
        {
          ask: 'Output with 100 Ω, 330 Ω and the load connected?', unit: 'V', min: 9.09, max: 9.19,
          low: 'If you still see 8.55 V, only one resistor was changed or the edit was not applied.',
          high: '9.21 V is the value without the load. Close the switch.',
        },
      ],
      expect: 'Switch open: 9.21 V. Closed: 8.55 V, and R1 takes 11.9 mW. With 100 Ω and 330 Ω: 9.21 V open and 9.14 V closed, but the divider now wastes 28 mA all the time. If you see 0 V everywhere, look for a wire end that does not touch the part: the simulator marks it with a red dot and writes "bad connection" in the corner.',
    },
    {
      id: 'load-sweep-sketch', kind: 'sketch',
      prompt: 'Predict a sweep before you run it. The divider is the same as before (12 V, R1 = 1 kΩ, R2 = 3.3 kΩ). LTspice repeats the simulation while the load goes from 10 Ω to 100 kΩ. Draw the output voltage.',
      x: { label: 'Load resistance', min: 10, max: 100e3, log: true, unit: 'Ω' }, y: { label: 'Output', min: 0, max: 12, unit: 'V' },
      handles: [10, 100, 300, 1000, 3000, 10e3, 100e3],
      target: (x) => 12 * 3300 / 4300 * x / (x + 1000 * 3300 / 4300), tolerance: 0.7,
      hint: 'Find the output without a load and the Thévenin resistance. What is the output when the load equals that resistance?',
      why: 'The Thévenin source is 9.21 V behind 767 Ω. With a load of 767 Ω you get half, 4.6 V. A load ten times larger loses about 9 %, one ten times smaller leaves only about 9 %. On a log axis this change takes about two decades.',
    },
    {
      id: 'ltspice-divider', kind: 'build',
      prompt: 'Repeat the loaded divider in LTspice, then sweep the supply.',
      steps: [
        'Install LTspice from the Analog Devices site and open a new schematic.',
        'Place a voltage source (12), R1 (1k), R2 (3.3k), RL (10k) and the ground symbol. Give the output wire a label: out.',
        'Add the command .op and run. Read V(out) and I(R1).',
        'Replace it with .dc V1 0 12 0.1 and plot V(out) against the supply.',
        'Change the source to SINE(0 12 60), use .tran 50m, and plot V(out).',
        'Write one sentence about each result: does it agree with your prediction?',
      ],
      checks: [
        {
          ask: 'V(out) from .op?', unit: 'V', min: 8.5, max: 8.6,
          low: 'Read the netlist: is R2 written as 3.3k and RL as 10k? A value without k is in ohms.',
          high: '9.21 V means that RL is not connected to the net called out.',
        },
        {
          ask: 'Current in R1 from .op, without its sign?', unit: 'A', min: 3.4e-3, max: 3.5e-3,
          low: 'About 2.8 mA is the current without the load.',
          high: 'Check R1: 1k, not 1. A capital M would be read as milli.',
        },
        {
          ask: 'Slope of V(out) in the .dc sweep, in volts per volt?', unit: '', min: 0.7, max: 0.725,
          low: 'Divide the change of V(out) by the change of V1, over the whole line.',
          high: '0.767 is the slope without the load.',
        },
      ],
      expect: '.op: V(out) = 8.553 V and I(R1) = 3.447 mA (the sign can be negative: it depends on how R1 was turned). The sweep is a straight line with slope 0.713. The transient shows three periods with a peak of 8.55 V. If the result is far off, look at the suffixes and at the ground symbol.',
    },
    {
      id: 'board-against-simulation', kind: 'fault',
      prompt: 'Your simulation gives 8.61 V at the lower end of R1 and 7.83 V at the load RL. The real board does not agree. R1 is checked and good. Measure, and find the part that differs from the simulated circuit.',
      hint: 'From the voltage across R1 you get the total current. Is it more or less than in the simulation?',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], label: '12 V', value: 12 }, { t: 'GND', at: [0, 6] }, { t: 'R', a: [0, 0], b: [4, 0], label: 'R1 1 kΩ', value: 1000 },
        { t: 'R', id: 'R2', a: [4, 0], b: [4, 6], value: 3300 }, { t: 'R', id: 'R3', a: [4, 0], b: [9, 0], value: 1000 }, { t: 'R', id: 'RL', a: [9, 0], b: [9, 6], value: 10e3 },
        { t: 'W', a: [0, 6], b: [9, 6] }, { t: 'DOT', at: [4, 0] }, { t: 'DOT', at: [4, 6] },
      ],
      faults: [
        { id: 'R2', how: 'open', why: 'Both voltages are too high, and R3 and RL still share theirs in the ratio 1 to 10. Less current flows through R1, because R2 takes none.' },
        { id: 'R2', how: 'value', value: 330, why: 'Both voltages are far too low, but R3 and RL still have the ratio 1 to 10. The extra current goes through R2: it is 330 Ω, not 3.3 kΩ.' },
        { id: 'R3', how: 'open', why: 'The left point is too high and RL gets nothing. The full voltage of that point is across R3.' },
        { id: 'R3', how: 'value', value: 10e3, why: 'R3 now takes as much voltage as RL, so both have the same resistance. R3 is 10 kΩ. The left point rises a little, because this branch takes less current.' },
      ],
    },
    numeric({
      id: 'worst-corner',
      vars: { v: [5, 12, 24], r1: [10e3, 22e3], r2: [3300, 4700] },
      prompt: ({ v, r1, r2 }) => `A simulation with perfect parts is one case only. A divider from ${v} V has R1 = ${si(r1, 'Ω')} on top and R2 = ${si(r2, 'Ω')} to ground, both ±5 %. What is the highest output voltage that real parts can give, without a load?`,
      hint: 'Which way must each resistor be wrong to push the output up?',
      answer: ({ v, r1, r2 }) => v * r2 * 1.05 / (r1 * 0.95 + r2 * 1.05),
      unit: 'V',
      tolerance: 0.01,
      solution: ({ v, r1, r2 }) => r`The output is highest with R1 low (${si(r1 * 0.95, 'Ω')}) and R2 high (${si(r2 * 1.05, 'Ω', 4)}): ${v} V × ${si(r2 * 1.05, 'Ω', 4)} / ${si(r1 * 0.95 + r2 * 1.05, 'Ω', 4)} = **${si(v * r2 * 1.05 / (r1 * 0.95 + r2 * 1.05), 'V')}**. With perfect parts it is ${si(v * r2 / (r1 + r2), 'V')}. Run the simulation at both corners before you trust a limit.`,
    }),
    numeric({
      id: 'resistor-rating',
      vars: { i: [0.02, 0.033, 0.047], x: [150, 220, 330] },
      prompt: ({ i, x }) => `Design decision: LTspice shows ${si(i, 'A')} through a ${x} Ω resistor and no warning. You use a resistor at half of its power rating at most. What is the minimum rating?`,
      hint: 'Find the real power, then add the margin.',
      answer: ({ i, x }) => 2 * i * i * x,
      unit: 'W',
      solution: ({ i, x }) => {
        const p = 2 * i * i * x
        const pick = [0.125, 0.25, 0.5, 1, 2].find((w) => w >= p)
        return r`$P = I^2R$ = (${si(i, 'A')})² × ${x} Ω = ${si(p / 2, 'W')}. With a factor of 2: **${si(p, 'W')}**. The next standard rating is ${pick} W. The simulator never checks this: it does not know what burns.`
      },
    }),
  ],
} satisfies Lesson

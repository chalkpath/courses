import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw

/** Zener and emitter follower. Collector rail from [2, 0], base [3, 3], output [12, 4]. */
const follower = (r1: Part, z1: Part): Part[] => [
  { t: 'W', a: [2, 0], b: [7, 0] }, { t: 'DOT', at: [3, 0] }, r1, { t: 'DOT', at: [3, 3] }, { t: 'W', a: [3, 3], b: [6, 3] }, z1, { t: 'GND', at: [3, 6] },
  { t: 'W', a: [7, 0], b: [7, 2] }, { t: 'NPN', at: [6, 3], id: 'Q1', value: 100, label: 'Q1' }, { t: 'W', a: [7, 4], b: [12, 4] }, { t: 'DOT', at: [10, 4] }, { t: 'TERM', at: [12, 4], label: 'Vout' },
]

export default {
  id: 'linear-regulators',
  title: 'Linear regulators and heat',
  goal: 'After this you can decide if a linear regulator will hold its output and survive its own heat.',
  videos: [
    { id: 'iw4z07oJGq0', focus: 'What dropout voltage is and why it sets the lowest usable input voltage.' },
    { id: 'IXFh29x597E', focus: 'The regulator turns the extra voltage into heat, so the package matters as much as the current rating.' },
    { id: 'G9RU4uHwROw', focus: 'Thermal resistances add in series, exactly like resistors, and that is how a heatsink is chosen.' },
    { id: 'KkiySA1auvc', focus: 'How to find dropout, noise and thermal numbers in a real regulator datasheet.', optional: true },
    { id: '-9mHFbweOb8', focus: 'How much input ripple a regulator removes, and why this gets worse at high frequency.', optional: true },
  ],
  notes: r`
**A linear regulator is a transistor that acts as an automatic resistor: it drops the extra voltage and turns it into heat.**

$$P = (V_{in} - V_{out})\,I_{out} \qquad \eta \approx \frac{V_{out}}{V_{in}}$$

$P$ is heat in watts, $\eta$ is efficiency. The regulator's own supply current (quiescent current, $I_Q$) adds $V_{in} I_Q$. It is usually small.

**Dropout voltage** is the smallest $V_{in} - V_{out}$ at which it still regulates. Below it, the output just follows the input. An LDO is a *low-dropout* regulator.

| Part | Dropout | Package, $\theta_{JA}$ |
|---|---|---|
| LM7805 | 2 V typ at 1 A | TO-220, needs a heatsink |
| AMS1117-3.3 | 1.3 V max at 0.8 A | SOT-223, 90 °C/W |
| AP2112K-3.3 | 0.4 V max at 0.6 A | SOT-25, 184 °C/W |

**Temperature** works like Ohm's law. Heat $P$ flows through a thermal resistance $\theta$ (°C/W):

$$T_J = T_A + P\,\theta_{JA}$$

$T_J$ is the chip (junction) temperature and $T_A$ the air temperature. With a heatsink, $\theta_{JA} = \theta_{JC} + \theta_{CS} + \theta_{SA}$: junction to case, case to sink, sink to air.

**Example.** AMS1117-3.3 from 5 V at 0.3 A: $P$ = 0.51 W. In 40 °C air, $T_J$ = 40 + 0.51 × 90 = 86 °C. Fine, the limit is 125 °C.

**Common mistake:** reading "1 A" on the front page and stopping there. The current you can really use is almost always set by heat.

Check the datasheet for the output capacitor too. Some LDOs oscillate with the wrong one.
`,
  schematic: [
    { t: 'V', a: [0, 0], b: [0, 4], label: 'Vin 5 V' }, { t: 'W', a: [0, 0], b: [4, 0] },
    { t: 'C', a: [4, 0], b: [4, 4], label: 'Cin 10 µF' },
    { t: 'POT', a: [4, 0], b: [8, 0], label: 'pass transistor' },
    { t: 'C', a: [8, 0], b: [8, 4], label: 'Cout 22 µF' },
    { t: 'W', a: [8, 0], b: [12, 0] }, { t: 'R', a: [12, 0], b: [12, 4], label: 'load' },
    { t: 'W', a: [0, 4], b: [12, 4] }, { t: 'GND', at: [0, 4] },
  ],
  exercises: [
    {
      id: 'tap-heat',
      kind: 'tap',
      prompt: 'This is the simplest linear regulator: a Zener diode holds the base of a transistor at 5.6 V, so the load gets about 5 V. The input is 12 V and the load takes 0.5 A. Click the part of the **regulator** that makes the most heat.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 7], id: 'V1', value: 12 }, { t: 'GND', at: [0, 7] }, { t: 'W', a: [0, 0], b: [2, 0] },
        ...follower({ t: 'R', a: [3, 0], b: [3, 3], id: 'R1', value: 470 }, { t: 'Z', a: [3, 6], b: [3, 3], id: 'Z1', value: 5.6 }),
        { t: 'R', a: [10, 4], b: [10, 7], value: 10, label: 'load 10 Ω' }, { t: 'GND', at: [10, 7] },
      ],
      answer: ['Q1'],
      why: 'Q1 carries the whole load current and has 12 V − 5 V = 7 V across it: 3.5 W. R1 and Z1 carry only some milliamperes, so each makes less than 0.1 W.',
      wrong: {
        R1: 'R1 has 6.4 V across it, but only 14 mA flows there: 0.09 W.',
        Z1: 'The Zener diode has 5.6 V across it, but only about 9 mA: 0.05 W.',
        V1: 'V1 is the source. It delivers the power that the others turn into heat.',
      },
    },
    numeric({
      id: 'regulator-heat',
      reps: 3,
      vars: { vin: [5, 7.4, 9, 12], i: [0.1, 0.15, 0.25] },
      prompt: (v) => r`An AMS1117-3.3 makes 3.3 V from ${si(v.vin, 'V')}. The load takes ${si(v.i, 'A')}. Ignore the quiescent current. How much power, in watts, becomes heat in the regulator?`,
      answer: (v) => (v.vin - 3.3) * v.i,
      unit: 'W',
      hint: 'The load current flows through the regulator. Which voltage is across the regulator itself?',
      solution: (v) => r`The regulator has ${si(v.vin, 'V')} − 3.3 V = ${si(v.vin - 3.3, 'V')} across it.

$P = (V_{in} - V_{out}) I$ = ${si(v.vin - 3.3, 'V')} × ${si(v.i, 'A')} = **${si((v.vin - 3.3) * v.i, 'W')}**.

The load itself only gets ${si(3.3 * v.i, 'W')}, so the efficiency is about ${(330 / v.vin).toFixed(0)} %.`,
    }),
    {
      id: 'sketch-dropout',
      kind: 'sketch',
      prompt: 'An LM7805 makes 5 V and has a dropout of 2 V. You raise the input slowly from 3 V to 12 V. Draw the **output voltage**.',
      x: { label: 'Input voltage', min: 3, max: 12, unit: 'V' },
      y: { label: 'Output voltage', min: 0, max: 8, unit: 'V' },
      handles: [3, 5, 6, 7, 8, 10, 12],
      target: (v) => Math.min(5, v - 2),
      tolerance: 0.4,
      given: [{ label: 'input', f: (v) => (v <= 8 ? v : NaN) }],
      hint: 'At which input does it begin to regulate? What does the output do before that?',
      why: 'Below 7 V the regulator is fully on and the output follows the input, 2 V lower. From 7 V on it stays at 5 V, and every extra volt at the input becomes heat.',
    },
    {
      id: 'cell-sag', kind: 'choice',
      prompt: 'An AMS1117-3.3 is fed from one lithium cell (4.2 V full, about 3.7 V in the middle, 3.0 V empty). The load is 0.5 A. With a full cell the 3.3 V rail is already low, and it falls as the cell discharges. What is wrong?',
      options: [
        { text: 'The regulator is in dropout: it needs roughly 1 V more at its input than at its output', correct: true, why: 'The datasheet gives 1.1 V typical and 1.3 V maximum. For 3.3 V out it wants about 4.4 V in, more than the cell ever has.' },
        { text: 'The regulator is too hot and is reducing its output voltage to protect the chip', why: 'It drops less than 1 V here, so it makes less than 0.5 W. Thermal shutdown also turns the output off, it does not track the battery.' },
        { text: 'The cell cannot deliver 0.5 A, so the current limit of the battery pulls the rail down', why: 'A normal 18650 cell delivers several amperes. The input voltage would also collapse, not only the output.' },
        { text: 'The output capacitor is too small, so the average output voltage falls with the load', why: 'A small capacitor gives ripple or oscillation. It does not lower the DC level together with the battery voltage.' },
      ],
    },
    {
      id: 'tune-pass-regulator',
      kind: 'circuit',
      prompt: 'Choose R1 for this regulator. The input may be anything from 9 V to 14 V, the load from nothing to 0.5 A (Q1 has a current gain of 100). If R1 is too large, the base starves at 9 V. If it is too small, the Zener diode gets hot at 14 V.',
      analysis: { type: 'dc' },
      parts: [
        { t: 'V', a: [0, 0], b: [0, 7], id: 'V1', value: 12 }, { t: 'GND', at: [0, 7] }, { t: 'W', a: [0, 0], b: [2, 0] },
        ...follower({ t: 'R', a: [3, 0], b: [3, 3], id: 'R1', value: 2200 }, { t: 'Z', a: [3, 6], b: [3, 3], id: 'Z1', value: 5.6 }),
        { t: 'R', a: [10, 4], b: [10, 7], id: 'RL', value: 10 }, { t: 'GND', at: [10, 7] },
      ],
      adjust: [{ id: 'R1', min: 47, max: 10e3, e12: true }],
      probes: [{ at: [12, 4], name: 'Vout' }, { at: [3, 3], name: 'base' }],
      goals: [
        { text: '9 V in, 10 Ω load: at least 4.7 V', measure: { v: [12, 4] }, when: { V1: 9, RL: 10 }, min: 4.7 },
        { text: '14 V in, almost no load: at most 5.2 V', measure: { v: [12, 4] }, when: { V1: 14, RL: 10e3 }, max: 5.2 },
        { text: '14 V in, almost no load: at most 0.1 W in Z1', measure: { p: 'Z1' }, when: { V1: 14, RL: 10e3 }, max: 0.1 },
      ],
      solution: { R1: 560 },
      hint: 'At 9 V, R1 has 3.4 V across it and must deliver the base current for 0.5 A. At 14 V, almost all its current goes into the Zener diode.',
    },
    numeric({
      id: 'ldo-minimum-input',
      vars: { i: [0.15, 0.2, 0.3, 0.45, 0.6] },
      prompt: (v) => r`You replace it with an AP2112K-3.3. The datasheet gives a typical dropout of 250 mV at 600 mA. In dropout its pass transistor is fully on and acts like a fixed resistor. At a load of ${si(v.i, 'A')}, what is the lowest input voltage, in volts, that still gives 3.3 V? (Accuracy needed: 0.5 %.)`,
      answer: (v) => 3.3 + (v.i * 0.25) / 0.6,
      unit: 'V', tolerance: 0.005,
      hint: 'First find the resistance of the fully-on transistor from the datasheet point.',
      solution: (v) => r`On-resistance: 0.25 V ÷ 0.6 A = 0.417 Ω.

Dropout at ${si(v.i, 'A')}: ${si(v.i, 'A')} × 0.417 Ω = ${si((v.i * 0.25) / 0.6, 'V')}.

$V_{in,min}$ = 3.3 V + ${si((v.i * 0.25) / 0.6, 'V')} = **${(3.3 + (v.i * 0.25) / 0.6).toFixed(3)} V**.

The cell can now fall to about this voltage before the rail sags. For a guarantee, use the maximum value (400 mV at 600 mA) instead of the typical one.`,
    }),
    numeric({
      id: 'sleeping-battery',
      vars: { iq: [5e-3, 55e-6, 1.6e-6], ah: [1.2, 2.6] },
      prompt: (v) => r`A sensor sleeps almost all day and takes only 20 µA. Its regulator needs a quiescent current of ${si(v.iq, 'A')} for itself. The battery holds ${v.ah} Ah. How many **days** does it last? Count only these two currents.`,
      answer: (v) => v.ah / (v.iq + 20e-6) / 24,
      unit: 'days',
      hint: 'Add the two currents. Ampere-hours divided by amperes gives hours.',
      solution: (v) => r`Total: ${si(v.iq, 'A')} + 20 µA = ${si(v.iq + 20e-6, 'A')}.

${v.ah} Ah / ${si(v.iq + 20e-6, 'A')} = ${si(v.ah / (v.iq + 20e-6))} hours = **${si(v.ah / (v.iq + 20e-6) / 24)} days**.

${v.iq > 1e-3 ? 'An AMS1117 empties the battery almost alone. It is the wrong part for a device that sleeps.' : v.iq > 20e-6 ? 'An AP2112K still takes more than the sensor itself.' : 'With an MCP1700 the regulator hardly matters. In reality the battery loses charge by itself before this time is over.'}`,
    }),
    {
      id: 'draw-pass-regulator',
      kind: 'wire',
      prompt: 'Draw the regulator with a Zener diode and an emitter follower from memory: about 5 V for the load, from any input between 9 V and 14 V.',
      analysis: { type: 'dc' },
      fixed: [
        { t: 'V', a: [0, 0], b: [0, 7], id: 'V1', value: 12 }, { t: 'GND', at: [0, 7] }, { t: 'W', a: [0, 0], b: [2, 0] }, { t: 'TERM', at: [2, 0], label: 'Vin' },
        { t: 'TERM', at: [12, 4], label: 'Vout' }, { t: 'R', a: [12, 4], b: [12, 7], id: 'RL', value: 22 }, { t: 'GND', at: [12, 7] },
      ],
      palette: [{ t: 'NPN', id: 'Q1', value: 100 }, { t: 'Z', id: 'Z1', value: 5.6 }, { t: 'R', id: 'R1', value: 470 }],
      probes: [{ at: [2, 0], name: 'Vin' }, { at: [12, 4], name: 'Vout' }],
      goals: [
        { text: '12 V in: 4.6 V to 5.1 V out', measure: { v: [12, 4] }, min: 4.6, max: 5.1 },
        { text: '9 V in: the same', measure: { v: [12, 4] }, when: { V1: 9 }, min: 4.6, max: 5.1 },
        { text: '14 V in and a light load: at most 5.3 V', measure: { v: [12, 4] }, when: { V1: 14, RL: 1000 }, max: 5.3 },
      ],
      solution: [
        { t: 'W', a: [2, 0], b: [7, 0] }, { t: 'R', a: [3, 0], b: [3, 3], id: 'R1', value: 470 }, { t: 'W', a: [3, 3], b: [6, 3] }, { t: 'Z', a: [3, 6], b: [3, 3], id: 'Z1', value: 5.6 }, { t: 'GND', at: [3, 6] },
        { t: 'W', a: [7, 0], b: [7, 2] }, { t: 'NPN', at: [6, 3], id: 'Q1', value: 100 }, { t: 'W', a: [7, 4], b: [12, 4] },
      ],
      hint: 'The base needs a steady 5.6 V. The load current must not pass through R1.',
    },
    {
      id: 'thermal-lab', kind: 'lab', lab: 'thermal',
      prompt: 'Find what matters most for the chip temperature: input voltage, current, air temperature or thermal resistance. Then find two different ways to bring an overheated regulator back below its limit without changing the load.',
    },
    {
      id: 'fault-pass-regulator',
      kind: 'fault',
      prompt: 'This regulator should give about 4.8 V from 12 V. With 12 V at the input the base should be at 5.6 V. The board came back from a customer. Find the broken or wrong part. Parts without a number are good.',
      parts: [
        { t: 'V', a: [-1, 0], b: [-1, 7], value: 12, label: '12 V' }, { t: 'GND', at: [-1, 7] }, { t: 'FUSE', a: [-1, 0], b: [2, 0], id: 'F1', value: 0.2, label: 'F1' },
        ...follower({ t: 'R', a: [3, 0], b: [3, 3], value: 470, label: '470 Ω' }, { t: 'Z', a: [3, 6], b: [3, 3], id: 'Z1', value: 5.6 }),
        { t: 'R', a: [10, 4], b: [10, 7], value: 22, label: 'load 22 Ω' }, { t: 'GND', at: [10, 7] },
      ],
      faults: [
        { id: 'F1', how: 'open', why: 'There is 12 V before the fuse and nothing after it. Before you fit a new fuse, find out why it opened.' },
        { id: 'Z1', how: 'short', why: 'The base is at 0 V, so the transistor is off. R1 has the full 12 V across it.' },
        { id: 'Z1', how: 'value', value: 3.3, why: 'The base is at 3.3 V and the output about 0.8 V lower. Everything works, but somebody fitted a 3.3 V Zener diode.' },
        { id: 'Q1', how: 'open', why: 'The base voltage is right, but the output is at 0 V. No current goes through the transistor.' },
        { id: 'Q1', how: 'short', why: 'The output is at the full input voltage: collector and emitter are joined. This is the dangerous failure of a linear regulator, because it can destroy the load.' },
      ],
      hint: 'Go from left to right: after the fuse, at the base, at the output.',
    },
    numeric({
      id: 'set-lm317',
      reps: 3,
      vars: { vout: [3.3, 5, 9, 12], r1: [120, 220, 240] },
      prompt: (v) => r`An LM317 is an adjustable regulator. It keeps 1.25 V between its output and its adjust pin. $R_1$ = ${si(v.r1, 'Ω')} is connected there, and the same current flows on through $R_2$ to ground. Which value of $R_2$ gives an output of ${si(v.vout, 'V')}? Ignore the small current of the adjust pin.`,
      answer: (v) => (v.r1 * (v.vout - 1.25)) / 1.25,
      unit: 'Ω',
      hint: 'You know the voltage across the first resistor. How much is left for the second one?',
      solution: (v) => r`Current: 1.25 V / ${si(v.r1, 'Ω')} = ${si(1.25 / v.r1, 'A')}.

$R_2$ has ${v.vout} V − 1.25 V = ${si(v.vout - 1.25, 'V')} across it.

$R_2$ = ${si(v.vout - 1.25, 'V')} / ${si(1.25 / v.r1, 'A')} = **${si((v.r1 * (v.vout - 1.25)) / 1.25, 'Ω')}**. Take the nearest standard value and calculate the real output again.`,
    }),
    {
      id: 'sketch-usable-current',
      kind: 'sketch',
      prompt: r`An AMS1117-3.3 (0.8 A on the front page, $\theta_{JA}$ = 90 °C/W) works in air of 40 °C. The junction may reach 125 °C. Draw the **largest load current** for input voltages from 4.6 V to 12 V.`,
      x: { label: 'Input voltage', min: 4.6, max: 12, unit: 'V' },
      y: { label: 'Load current', min: 0, max: 1, unit: 'A' },
      handles: [4.6, 5, 6, 7, 9, 12],
      target: (v) => Math.min(0.8, 85 / 90 / (v - 3.3)),
      tolerance: 0.05,
      given: [{ label: 'front page', f: () => 0.8 }],
      hint: 'First find the allowed power. It is the same for every input voltage.',
      why: 'The allowed heat is 85 °C ÷ 90 °C/W = 0.94 W. The current is this power divided by the voltage drop: 0.56 A at 5 V, but only 0.11 A at 12 V. The 0.8 A of the front page is not possible anywhere on this curve: even at 4.6 V it is only 0.73 A.',
    },
    numeric({
      id: 'share-the-heat',
      vars: { vin: [12, 15, 18], i: [0.2, 0.5, 0.8] },
      prompt: (v) => r`A resistor before an LM7805 takes over a part of the heat. The input is ${si(v.vin, 'V')}, the largest load current is ${si(v.i, 'A')}, and the regulator itself must always keep 7.5 V at its input. What is the **largest resistor** you can use?`,
      answer: (v) => (v.vin - 7.5) / v.i,
      unit: 'Ω',
      hint: 'The worst case is the largest current. How many volts may the resistor take then?',
      solution: (v) => r`It may drop ${v.vin} V − 7.5 V = ${si(v.vin - 7.5, 'V')} at ${si(v.i, 'A')}.

R = ${si(v.vin - 7.5, 'V')} / ${si(v.i, 'A')} = **${si((v.vin - 7.5) / v.i, 'Ω')}**.

At full load the resistor makes ${si((v.vin - 7.5) * v.i, 'W')} and the regulator only ${si(2.5 * v.i, 'W')}. The total heat is the same: you only moved it to a part that stands it better.`,
    }),
    numeric({
      id: 'choose-heatsink',
      vars: { vin: [9, 12, 15], i: [0.5, 0.8, 1] },
      prompt: (v) => r`An LM7805 in a TO-220 package makes 5 V from ${si(v.vin, 'V')} at ${si(v.i, 'A')}. The air inside the box is at 40 °C and you want the junction at 110 °C or less. $\theta_{JC}$ is 1.7 °C/W and the thermal pad adds 0.5 °C/W. What is the largest heatsink-to-air thermal resistance $\theta_{SA}$ you can accept, in °C/W?`,
      answer: (v) => 70 / ((v.vin - 5) * v.i) - 2.2,
      unit: '°C/W',
      hint: 'The allowed rise is 70 °C. Divide it by the power to get the total thermal resistance, then take away the parts you already have.',
      solution: (v) => r`Heat: (${v.vin} − 5) V × ${v.i} A = ${si((v.vin - 5) * v.i, 'W')}.

Total allowed: (110 − 40) °C ÷ ${si((v.vin - 5) * v.i, 'W')} = ${(70 / ((v.vin - 5) * v.i)).toFixed(2)} °C/W.

$\theta_{SA}$ = ${(70 / ((v.vin - 5) * v.i)).toFixed(2)} − 1.7 − 0.5 = **${(70 / ((v.vin - 5) * v.i) - 2.2).toFixed(1)} °C/W**.

Buy a heatsink with this value or *lower*. ${70 / ((v.vin - 5) * v.i) - 2.2 < 12 ? 'That is a finned part several centimetres tall, a good moment to ask if a buck converter is the better answer.' : 'A small clip-on heatsink can do this.'}`,
    }),
    numeric({
      id: 'real-current-limit',
      vars: { vin: [4.2, 5, 5.5], ta: [40, 50, 60] },
      prompt: (v) => r`Design check. An AP2112K-3.3 (SOT-25, $\theta_{JA}$ = 184 °C/W, "600 mA" on the front page) runs from ${si(v.vin, 'V')} inside a box at ${v.ta} °C. Your rule is $T_J \le$ 125 °C. What is the largest continuous load current, in amperes?`,
      answer: (v) => Math.min(0.6, (125 - v.ta) / 184 / (v.vin - 3.3)),
      unit: 'A',
      hint: 'Work backwards: allowed temperature rise, then allowed power, then current. Compare the result with the electrical rating.',
      solution: (v) => r`Allowed power: (125 − ${v.ta}) °C ÷ 184 °C/W = ${si((125 - v.ta) / 184, 'W')}.

Voltage across the regulator: ${v.vin} − 3.3 = ${si(v.vin - 3.3, 'V')}.

$I$ = ${si((125 - v.ta) / 184, 'W')} ÷ ${si(v.vin - 3.3, 'V')} = **${si(Math.min(0.6, (125 - v.ta) / 184 / (v.vin - 3.3)), 'A')}**.

This is below the 600 mA rating, so heat is the real limit. For more current, choose a package with lower $\theta_{JA}$, add copper, lower the input voltage, or use a buck converter.`,
    }),
    {
      id: 'measure-7805', kind: 'build',
      prompt: 'Measure the dropout and the heat of an LM7805. Use an adjustable bench supply with the current limit set to 300 mA.',
      steps: [
        'Fit an LM7805 (TO-220) on the breadboard with 330 nF from input to ground and 100 nF from output to ground, close to the pins.',
        'Load the output with 47 Ω, 2 W or more. It takes about 106 mA and gets hot: keep fingers and plastic away.',
        'Set 9 V at the input. Note input voltage, output voltage and input current.',
        'Wait 5 minutes. Measure the temperature of the metal tab with a thermocouple or infrared thermometer (stick matt tape on shiny metal first).',
        'Lower the input in 0.5 V steps from 9 V to 5.5 V and note the output each time. Plot output against input.',
        'Calculate the heat, then the thermal resistance from tab to air: temperature rise divided by watts.',
      ],
      checks: [
        {
          ask: 'What is the output voltage at 9 V input?', unit: 'V', min: 4.75, max: 5.25,
          low: 'At 0 V check the pin order: input, ground, output, seen from the printed side. Between 0 V and 4.7 V, check if the supply is in its current limit.',
          high: 'The ground pin of the regulator is probably not connected.',
        },
        {
          ask: 'At which input voltage does the output begin to fall?', unit: 'V', min: 5.8, max: 7.3,
          low: 'Take the input at which the output is 0.1 V below its first value, not the input at which it is already far too low.',
          high: 'Measure the input at the pin of the regulator, not at the supply. Long thin wires and the breadboard drop a part of the voltage.',
        },
        {
          ask: 'Which thermal resistance did you get, from tab to air, in °C/W?', unit: '°C/W', min: 30, max: 85,
          low: 'Wait the full 5 minutes. A shiny tab without matt tape also reads too cold on an infrared thermometer.',
          high: 'Use the heat of the regulator only: (input − output) × current. The heat of the 47 Ω resistor does not count, and it must not warm the tab.',
        },
      ],
      expect: 'At 9 V: output between 4.8 V and 5.2 V, input current about 110 mA (load plus about 5 mA for the chip), heat about 0.45 W. The tab rises roughly 20 to 30 °C, which gives about 50 to 65 °C/W for a bare TO-220 in still air. The output starts to fall when the input goes below about 6.5 to 7 V. If the output is 0 V, check the pin order: input, ground, output, seen from the printed side. If it is noisy, move the capacitors closer to the pins.',
    },
  ],
} satisfies Lesson as Lesson

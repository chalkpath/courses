import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part, XY } from '../../types'

const r = String.raw
const w = (a: XY, b: XY): Part => ({ t: 'W', a, b })

export default {
  id: 'mosfets',
  title: 'MOSFETs',
  goal: 'After this you can choose a MOSFET for a load, drive its gate properly and predict its temperature.',
  videos: [
    { id: 'Bfvyj88Hs_o', focus: 'How the gate voltage opens a channel between drain and source without any gate current.' },
    { id: 'Ilb5mN2fRnI', focus: 'The datasheet parameters you compare when you select a MOSFET for switching.' },
    { id: 'S6-WRdviEwA', focus: 'What high-side switching is, and why a P-channel part is easier there than an N-channel part.' },
    { id: '8swJ_Bnsgl4', focus: 'When a logic pin is too weak for the gate and a driver chip becomes necessary.', optional: true },
    { id: 'iF-fd_jDjEw', focus: 'A longer lecture that introduces MOSFETs from the beginning.', optional: true },
  ],
  notes: r`
A MOSFET is a switch controlled by **voltage**. In an N-channel type, a positive gate-source voltage $V_{GS}$ opens a channel from drain to source. The gate is a small capacitor: it needs current only while it charges.

**The threshold is not "on".** $V_{GS(th)}$ is where a tiny current starts (0.25 mA). For a switch, look for the line with $R_{DS(on)}$ at *your* gate voltage.

| Part | Limits | Max $R_{DS(on)}$ | Gate charge |
|---|---|---|---|
| IRLZ44N | 55 V, $V_{GS}$ ±16 V | 25 mΩ at 5 V, 35 mΩ at 4 V | 48 nC |
| AO3400A | 30 V, $V_{GS}$ ±12 V | 32 mΩ at 4.5 V, 48 mΩ at 2.5 V | 7 nC |

**Heat while on.** $P = I^2 R_{DS(on)}$. The resistance rises about 1.5 times when hot, so include that. Then $T_J = T_A + P\,R_{\theta JA}$.

**Switching speed.** The gate charge $Q_g$ (C) and the drive current $I_g$ (A) set the time:

$$t \approx \frac{Q_g}{I_g}$$

During this time the part is half-on and hot. With PWM (fast on-off switching that sets the average power) it happens thousands of times per second.

**A safe low-side switch** has a gate resistor (about 100 Ω from a logic pin), a gate-to-source resistor (10 kΩ to 100 kΩ, keeps it off while the pin floats) and a flyback diode across a motor or coil.

**High side.** An N-channel MOSFET with its load at the *source* needs a gate voltage above the supply. A P-channel MOSFET does not: it is on when its gate is several volts *below* its source.

**Common mistake:** believing "47 A" on the first page. That is with the case held at 25 °C.`,
  schematic: [
    { t: 'VCC', at: [6, 0], label: '12 V' },
    { t: 'M', a: [6, 0], b: [6, 3], label: 'motor' },
    { t: 'W', a: [6, 0], b: [10, 0] },
    { t: 'D', a: [10, 3], b: [10, 0], label: 'Schottky' },
    { t: 'W', a: [6, 3], b: [10, 3] },
    { t: 'DOT', at: [6, 3] },
    { t: 'W', a: [6, 3], b: [6, 4] },
    { t: 'NMOS', at: [5, 5], label: 'IRLZ44N' },
    { t: 'R', a: [0, 5], b: [3, 5], label: '100 Ω' },
    { t: 'TERM', at: [0, 5], label: 'PWM' },
    { t: 'W', a: [3, 5], b: [5, 5] },
    { t: 'DOT', at: [3, 5] },
    { t: 'R', a: [3, 5], b: [3, 8], label: '10 kΩ' },
    { t: 'W', a: [3, 8], b: [6, 8] },
    { t: 'W', a: [6, 6], b: [6, 8] },
    { t: 'GND', at: [6, 8] },
  ],
  exercises: [
    numeric({
      id: 'conduction-heat',
      reps: 3,
      vars: { i: [2, 3, 5, 8, 10], rds: [17.5e-3, 25e-3, 32e-3, 48e-3] },
      prompt: (v) => r`A MOSFET is fully on and carries ${v.i} A. The datasheet gives at most ${si(v.rds, 'Ω')} at your gate voltage and 25 °C. Take 1.5 times that value for a hot chip. How much **heat** does it make?`,
      answer: (v) => v.i ** 2 * v.rds * 1.5,
      unit: 'W',
      hint: 'Treat it as a small resistor. Do not forget the factor for the hot chip.',
      solution: (v) => r`Hot resistance: ${si(v.rds, 'Ω')} × 1.5 = ${si(v.rds * 1.5, 'Ω')}.

P = I² R = (${v.i} A)² × ${si(v.rds * 1.5, 'Ω')} = **${si(v.i ** 2 * v.rds * 1.5, 'W')}**. Without a heatsink, about 1 W is the practical limit for a TO-220 part. Twice the current gives four times the heat.`,
    }),
    {
      id: 'safe-while-floating',
      kind: 'tap',
      prompt: 'While the microcontroller restarts, its pin is not driven at all: it floats. Tap the part that keeps the motor off during this time.',
      parts: [
        { t: 'VCC', at: [8, 0], label: '12 V' }, { t: 'M', id: 'M1', a: [8, 0], b: [8, 4], label: 'motor' }, w([8, 0], [13, 0]), { t: 'D', id: 'D1', a: [13, 4], b: [13, 0], label: 'D1 1N5819' }, w([8, 4], [13, 4]),
        { t: 'DOT', at: [8, 4] }, { t: 'NMOS', id: 'Q1', at: [7, 5], label: 'Q1 AO3400A' }, { t: 'R', id: 'R1', a: [0, 5], b: [4, 5], label: 'R1 100 Ω' }, { t: 'DOT', at: [4, 5] }, w([4, 5], [7, 5]),
        { t: 'R', id: 'R2', a: [4, 5], b: [4, 9], label: 'R2 100 kΩ' }, w([4, 9], [8, 9]), w([8, 6], [8, 9]), { t: 'TERM', at: [0, 5], label: 'pin' }, { t: 'GND', at: [8, 9] },
      ],
      answer: ['R2'],
      wrong: {
        R1: 'R1 limits the current while the gate charges. With a floating pin it leads to nothing.',
        D1: 'D1 carries the motor current after switch-off. It has no influence on the gate.',
        Q1: 'Q1 stays in whatever state its gate charge leaves it. It cannot turn itself off.',
        M1: 'The motor is the load. It does what Q1 allows.',
      },
      hint: 'The gate is a charged capacitor. Which part lets the charge go?',
      why: 'R2 pulls the gate to the source, so the gate charge flows away and the MOSFET turns off. The value is not critical: it only has to be much larger than R1, because both form a divider while the pin is high.',
    },
    {
      id: 'opening-the-channel',
      kind: 'sketch',
      prompt: 'A lamp of 12 Ω hangs between 12 V and the drain. The source is at ground. The MOSFET starts to conduct at 2 V. With 3 V at the gate it could pass 0.5 A, with 4 V it could pass 2 A. Draw the **drain current** while the gate voltage rises from 0 V to 6 V.',
      x: { label: 'Gate-source voltage', min: 0, max: 6, unit: 'V' },
      y: { label: 'Drain current', min: 0, max: 1.3, unit: 'A' },
      handles: [0, 1, 2, 3, 4, 5, 6],
      target: (v) => (v < 2 ? 0 : Math.min(0.5 * (v - 2) ** 2, 1)),
      tolerance: 0.1,
      hint: 'What is the largest current that the lamp allows, whatever the MOSFET does?',
      why: 'Below the threshold nothing flows. Then the current grows, first slowly and then faster. At about 3.4 V it reaches 12 V / 12 Ω = 1 A, and now the lamp is the limit. More gate voltage does not bring more current, but it lowers the voltage across the MOSFET, and with it the heat.',
    },
    {
      id: 'datasheet-lines',
      kind: 'match',
      prompt: 'Match each question to the datasheet line that answers it.',
      pairs: [
        ['Does my 3.3 V pin switch it fully on?', r`$R_{DS(on)}$ with a condition at or below 3.3 V`],
        ['How long does my 20 mA pin need to switch it?', r`Total gate charge $Q_g$`],
        ['Does it survive the spike of my motor?', r`Maximum drain-source voltage $V_{DSS}$`],
        ['Will it be off with 0.8 V left on the gate?', r`Minimum threshold voltage $V_{GS(th)}$`],
        ['How hot does it get with 0.5 W and no heatsink?', r`Thermal resistance $R_{\theta JA}$`],
      ],
      why: r`The threshold only answers questions about "off". For "on" you need a guaranteed resistance at your own gate voltage. The big current on the first page answers none of these questions.`,
    },
    {
      id: 'gate-lab',
      kind: 'lab',
      lab: 'mosfet-switch',
      prompt: 'Raise the gate voltage from zero. Compare the on-resistance just above the threshold with the on-resistance at 5 V and 10 V, for the standard and the logic-level part. Find out why a gate voltage that works with a small load destroys the MOSFET with a large one, and why you design with the worst-case threshold.',
    },
    numeric({
      id: 'no-heatsink',
      vars: { i: [4, 6, 8] },
      prompt: (v) => r`An IRLZ44N conducts ${si(v.i, 'A')} all the time with 5 V at the gate. Take 25 mΩ × 1.5 for the hot resistance. It has no heatsink: $R_{\theta JA}$ = 62 °C/W. The air is at 25 °C. What is the **junction temperature**?`,
      answer: (v) => 25 + v.i ** 2 * 0.0375 * 62,
      unit: '°C',
      hint: 'The power grows with the square of the current.',
      solution: (v) => r`Hot resistance: 25 mΩ × 1.5 = 37.5 mΩ.

Power: (${v.i} A)² × 37.5 mΩ = ${si(v.i ** 2 * 0.0375, 'W')}.

Rise: ${si(v.i ** 2 * 0.0375, 'W')} × 62 °C/W = ${si(v.i ** 2 * 0.0375 * 62)} °C. Junction: 25 + ${si(v.i ** 2 * 0.0375 * 62)} = **${si(25 + v.i ** 2 * 0.0375 * 62)} °C**.

The limit is 175 °C. At 8 A there is nothing left, although the first page says 47 A.`,
    }),
    numeric({
      id: 'gate-charge-time',
      vars: { q: [7e-9, 48e-9], i: [10e-3, 25e-3, 1] },
      prompt: (v) => r`A MOSFET has a total gate charge of ${si(v.q, 'C')}. The circuit in front of it gives a steady ${si(v.i, 'A')}. About how **long** does it take to charge the gate?`,
      answer: (v) => v.q / v.i,
      unit: 's',
      hint: 'Current is charge per second.',
      solution: (v) => r`t = Q / I = ${si(v.q, 'C')} / ${si(v.i, 'A')} = **${si(v.q / v.i, 's')}**.

At 20 kHz one period is 50 µs. Two switching edges of ${si(v.q / v.i, 's')} take ${(((2 * v.q) / v.i / 50e-6) * 100).toFixed(1)} % of it. A logic pin gives 10 to 25 mA, a gate driver chip 1 A or more.`,
    }),
    {
      id: 'gate-resistor',
      kind: 'circuit',
      prompt: r`At time 0 a 3.3 V pin goes high. The empty gate, drawn here as CG, first looks like a short circuit. The pin allows at most 20 mA. But the MOSFET must be on quickly: at least 2.5 V at the gate after 1 µs. Choose RG.`,
      parts: [
        { t: 'V', id: 'VG', a: [0, 5], b: [0, 9], value: 3.3, label: 'pin 3.3 V' }, { t: 'R', id: 'RG', a: [0, 5], b: [5, 5], value: 10 }, { t: 'DOT', at: [5, 5] }, w([5, 5], [9, 5]), { t: 'C', id: 'CG', a: [5, 5], b: [5, 9], value: 2.1e-9 },
        { t: 'NMOS', id: 'Q1', at: [9, 5], value: 1, k: 11 }, { t: 'R', id: 'RL', a: [10, 0], b: [10, 4], value: 6 }, { t: 'VCC', at: [10, 0], value: 12 }, w([10, 6], [10, 9]), w([0, 9], [10, 9]), { t: 'GND', at: [5, 9] },
      ],
      adjust: [{ id: 'RG', min: 10, max: 10e3, e12: true }],
      analysis: { type: 'transient', stop: 1e-6 },
      probes: [{ at: [7, 5], name: 'gate' }, { at: [10, 4], name: 'drain' }],
      goals: [
        { text: 'The pin gives at most 20 mA, also in the first moment', measure: { i: 'RG' }, stat: 'max', max: 20e-3 },
        { text: 'After 1 µs the gate has at least 2.5 V', measure: { v: [5, 5] }, stat: 'last', min: 2.5 },
      ],
      solution: { RG: 220 },
      hint: 'The first current is the full pin voltage across RG. The time is a question of the time constant RG × CG.',
    },
    {
      id: 'mosfet-faults',
      kind: 'fault',
      prompt: 'The gate drive is on: 5 V at RG. The 24 Ω lamp should shine at almost 0.5 A, but it stays dark. D1 protects against a reversed supply. Find the fault.',
      parts: [
        { t: 'V', a: [0, 6], b: [0, 10], value: 5, label: '5 V drive' }, { t: 'R', id: 'RG', a: [0, 6], b: [4, 6], value: 100 }, { t: 'DOT', at: [4, 6] }, w([4, 6], [8, 6]), { t: 'R', a: [4, 6], b: [4, 10], value: 10e3, label: 'RP 10 kΩ' },
        { t: 'NMOS', id: 'Q1', at: [8, 6], value: 1.5, k: 11, label: 'Q1' }, w([9, 7], [9, 10]), w([0, 10], [9, 10]), { t: 'GND', at: [4, 10] },
        { t: 'LAMP', id: 'LA1', a: [9, 1], b: [9, 5], value: 24 }, { t: 'D', id: 'D1', a: [4, 1], b: [9, 1], value: 0.7, label: 'D1' }, { t: 'VCC', at: [4, 1], value: 12 },
      ],
      faults: [
        { id: 'RG', how: 'open', why: 'There are 5 V before RG and 0 V at the gate. RP does its job and holds the MOSFET off, so the drain is pulled up to almost 12 V.' },
        { id: 'Q1', how: 'open', why: 'The gate has its full voltage, but the drain stays at almost 12 V. The lamp and D1 are fine, because the supply arrives at the drain through them. Only the MOSFET is left.' },
        { id: 'D1', how: 'open', why: 'There are 12 V before D1 and 0 V behind it. Nothing reaches the lamp. Before you replace D1, ask what killed it: a load current above its rating, for example.' },
        { id: 'LA1', how: 'open', why: 'The supply arrives at the top of the lamp, but D1 drops much less than 0.7 V: no current flows. The drain is at 0 V because the MOSFET pulls it down, but nothing comes through the lamp.' },
      ],
      hint: 'First clear the gate side. Then walk from 12 V down to the drain and see where the voltage disappears.',
    },
    {
      id: 'motor-switch',
      kind: 'build',
      prompt: 'Switch a small motor with an IRLZ44N and see why the gate must never float.',
      steps: [
        'Take a small DC motor (3 to 6 V, under 0.5 A) and four AA cells. Build the circuit of the notes with 100 Ω, 10 kΩ and a 1N5819 across the motor, band to the plus.',
        'Connect the 100 Ω gate resistor to plus (on), then to minus (off). Measure drain to source in both states.',
        'Remove the 10 kΩ resistor. Touch the gate resistor to plus for a moment, then leave it open. Watch the motor.',
        'Now touch the open gate wire with one finger and the minus with another.',
        'Put the 10 kΩ back. Feed the gate from a 10 kΩ potentiometer between plus and minus. Find the gate voltage where the motor starts to turn.',
      ],
      checks: [
        { ask: 'Drain to source voltage while the motor runs', unit: 'V', min: 0, max: 0.1, low: 'A minus sign means that the probes are swapped.', high: 'Above 0.3 V the MOSFET is not fully on. Measure from gate to source: it should be close to the battery voltage. If it is, look for a bad contact.' },
        { ask: 'Drain to source voltage with the gate resistor at minus', unit: 'V', min: 4, max: 7, low: 'About 0.6 V, and the motor never stops: drain and source are swapped, and the body diode conducts.', high: 'Four AA cells give at most about 6.5 V. Which supply did you connect?' },
        {
          ask: 'What did the motor do after you removed the 10 kΩ and let go of the gate resistor?',
          options: [
            { text: 'It kept running with nothing connected', correct: true, why: 'The gate is a capacitor. Its charge has no way out, so the MOSFET stays on.' },
            { text: 'It stopped at once when you let go', why: 'Something still discharges the gate: the 10 kΩ, a finger, or the potentiometer of the last step.' },
            { text: 'It never started, even with plus at the gate', why: 'Then the gate resistor has no contact, or the wire goes to another row than the gate.' },
          ],
        },
        { ask: 'Gate voltage where the motor starts to turn', unit: 'V', min: 1, max: 3.2, low: 'Did you measure from gate to source? Below 1 V an IRLZ44N is off.', high: 'Is it an IRFZ44N, without the L? That standard type starts at 2 to 4 V. A stiff motor also needs a little more.' },
      ],
      expect: r`On: a few millivolts to about 20 mV from drain to source (breadboard contacts add some). Off: the full battery voltage.

Without the 10 kΩ the motor keeps running after you remove the drive: the charge stays on the gate. Your fingers slowly drain it. This is what happens when a microcontroller restarts and its pins float.

With the potentiometer the motor starts somewhere between 1.5 and 2.5 V. Do not stay there: the MOSFET gets hot.`,
    },
    {
      id: 'high-side-mistake',
      kind: 'choice',
      prompt: 'An IRLZ44N sits between 12 V and a lamp, as drawn. A 5 V logic pin drives the gate directly. What happens when the pin goes high?',
      schematic: [
        { t: 'VCC', at: [5, 0], label: '12 V' },
        { t: 'W', a: [5, 0], b: [5, 1] },
        { t: 'NMOS', at: [4, 2], label: 'IRLZ44N' },
        { t: 'W', a: [1, 2], b: [4, 2] },
        { t: 'TERM', at: [1, 2], label: '5 V pin' },
        { t: 'LAMP', a: [5, 3], b: [5, 6], label: '12 V lamp' },
        { t: 'GND', at: [5, 6] },
      ],
      options: [
        { text: 'The lamp gets about 3 to 4 V and the MOSFET gets hot', correct: true, why: 'The source rises until only the threshold voltage (1 to 2 V) is left between gate and source. The rest of the 12 V stays across the MOSFET.' },
        { text: 'The lamp gets almost 12 V, because 5 V is a logic level', why: '5 V is enough only if the source is at 0 V. Here the source rises with the lamp voltage and takes the gate drive away.' },
        { text: 'The lamp stays dark, because the body diode blocks', why: 'The body diode does block here, but the channel still opens until the source has risen to a few volts.' },
        { text: 'The lamp gets 12 V and the logic pin is destroyed', why: 'The gate is insulated, so the 12 V do not reach the pin in normal operation. And the lamp never gets 12 V.' },
      ],
      hint: 'The MOSFET sees the voltage between gate and source, not between gate and ground. Where does the source go?',
    },
    numeric({
      id: 'maximum-current',
      vars: { ta: [25, 40, 60] },
      prompt: (v) => r`An AO3400A is driven with only 2.5 V: at most 48 mΩ, so 72 mΩ when hot. Its $R_{\theta JA}$ is 125 °C/W on the board. The air is at ${v.ta} °C and you allow a junction of 110 °C. What is the **largest continuous current**?`,
      answer: (v) => Math.sqrt((110 - v.ta) / 125 / 0.072),
      unit: 'A',
      hint: 'Work backwards: from the temperature rise to the power, then from the power to the current.',
      solution: (v) => r`Allowed rise: 110 − ${v.ta} = ${110 - v.ta} °C. Allowed power: ${110 - v.ta} / 125 = ${si((110 - v.ta) / 125, 'W')}.

From P = I² R: I = √(${si((110 - v.ta) / 125, 'W')} / 72 mΩ) = **${si(Math.sqrt((110 - v.ta) / 125 / 0.072), 'A')}**.

The first page of the datasheet says 5.7 A. That needs 10 V at the gate and a short pulse of heat.`,
    }),
    {
      id: 'high-side-24v',
      kind: 'circuit',
      prompt: 'A 24 V valve must be switched in its plus wire. Q2 is a P-channel MOSFET, and its gate may never be more than 20 V away from its source. Q1 pulls the gate down through R2; with R3 this makes a divider. The supply can rise to 28 V. Choose R2 and R3.',
      parts: [
        { t: 'V', id: 'VG', a: [0, 8], b: [0, 12], value: 3.3, label: 'pin 3.3 V' }, { t: 'R', a: [0, 8], b: [4, 8], value: 4700, label: 'R1 4.7 kΩ' }, { t: 'NPN', id: 'Q1', at: [4, 8], value: 200 },
        w([5, 9], [5, 12]), w([5, 7], [5, 4]), { t: 'R', id: 'R2', a: [9, 4], b: [5, 4], value: 100 }, w([9, 4], [12, 4]), { t: 'DOT', at: [9, 4] },
        { t: 'R', id: 'R3', a: [9, 0], b: [9, 4], value: 10e3 }, w([9, 0], [13, 0]), { t: 'VCC', id: 'VS', at: [13, 0], value: 24 }, w([13, 0], [13, 3]), { t: 'PMOS', id: 'Q2', at: [12, 4], value: 3, k: 4 },
        w([13, 5], [13, 8]), { t: 'R', id: 'RL', a: [13, 8], b: [13, 12], value: 24, label: 'valve 24 Ω' }, { t: 'DOT', at: [13, 7] }, w([13, 7], [16, 7]), { t: 'TERM', at: [16, 7], label: 'valve +' },
        w([0, 12], [13, 12]), { t: 'GND', at: [5, 12] },
      ],
      adjust: [{ id: 'R2', min: 100, max: 1e6, e12: true }, { id: 'R3', min: 100, max: 1e6, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [11, 4], name: 'gate' }, { at: [15, 7], name: 'valve' }],
      goals: [
        { text: 'On: at least 10 V from source to gate, so that Q2 is fully open', measure: { v: [13, 0], to: [12, 4] }, min: 10 },
        { text: 'Supply at 28 V: at most 16 V from source to gate, 4 V below the limit', measure: { v: [13, 0], to: [12, 4] }, when: { VS: 28 }, max: 16 },
        { text: 'Pin low: at most 0.1 V at the valve', measure: { v: [16, 7] }, when: { VG: 0 }, max: 0.1 },
        { text: 'The divider wastes at most 2 mA', measure: { i: 'R2' }, max: 2e-3 },
        { text: 'R3 empties the gate quickly at switch-off: with 1 mA or more', measure: { i: 'R3' }, min: 1e-3 },
      ],
      solution: { R2: 10e3, R3: 10e3 },
      hint: 'While Q1 is on, its collector is almost at 0 V. Then R3 and R2 divide the supply, and the gate-source voltage is the part across R3.',
    },
    {
      id: 'draw-the-motor-switch',
      kind: 'wire',
      prompt: 'Draw the complete low-side switch for a motor and choose both resistors. The drive moves the pin between 0 V and 5 V, 100 times per second. S1 is closed; when it opens, the pin floats, as in a restart. A little damp dirt on the board (1 MΩ) then pulls the pin towards 12 V. The scope shows the lower end of the motor.',
      fixed: [
        { t: 'AC', id: 'VS', a: [0, 4], b: [0, 7], value: 2.5, freq: 100, label: '±2.5 V' }, { t: 'V', id: 'VO', a: [0, 7], b: [0, 10], value: 2.5, label: '2.5 V' }, { t: 'SW', id: 'S1', a: [0, 4], b: [4, 4], closed: true }, { t: 'TERM', at: [4, 4], label: 'pin' },
        { t: 'R', a: [4, 0], b: [4, 4], value: 1e6, label: 'dirt 1 MΩ' }, w([4, 0], [9, 0]), { t: 'VCC', at: [9, 0], value: 12 }, { t: 'L', id: 'LM', a: [9, 0], b: [9, 3], value: 2e-3, label: 'motor winding' }, { t: 'M', id: 'M1', a: [9, 3], b: [9, 6], value: 6, label: 'motor 6 Ω' }, { t: 'TERM', at: [9, 6], label: 'motor −' },
        w([0, 10], [9, 10]), { t: 'GND', at: [5, 10] },
      ],
      palette: [{ t: 'NMOS', id: 'Q1', value: 1.5, k: 11 }, { t: 'R', id: 'RG' }, { t: 'R', id: 'RP' }, { t: 'D', id: 'D1', value: 0.4 }],
      analysis: { type: 'transient', stop: 0.03, from: 0.01 },
      probes: [{ at: [9, 6], name: 'motor −' }],
      goals: [
        { text: 'The motor gets at least 1.8 A when it is on', measure: { i: 'LM' }, stat: 'max', min: 1.8 },
        { text: 'The MOSFET opens fully: the motor − point falls to 0.07 V or less', measure: { v: [9, 6] }, stat: 'min', max: 0.07 },
        { text: 'The spike at switch-off stays below 13 V', measure: { v: [9, 6] }, stat: 'max', max: 13 },
        { text: 'S1 open, the pin floats: less than 1 mA in the motor', measure: { i: 'LM' }, when: { S1: false }, stat: 'max', max: 1e-3 },
      ],
      solution: [
        { t: 'NMOS', id: 'Q1', at: [8, 7], value: 1.5, k: 11 }, w([9, 8], [9, 10]), { t: 'R', id: 'RG', a: [4, 4], b: [4, 7], value: 100 }, w([4, 7], [8, 7]), { t: 'R', id: 'RP', a: [5, 7], b: [5, 10], value: 10e3 },
        { t: 'D', id: 'D1', a: [13, 6], b: [13, 0], value: 0.4 }, w([9, 6], [13, 6]), w([9, 0], [13, 0]),
      ],
      hint: 'Four jobs, four parts: switch, limit the gate current, hold the gate at the source while the pin floats, and give the motor current a way out.',
    },
    {
      id: 'reverse-battery',
      kind: 'wire',
      prompt: 'A Schottky diode against a reversed battery wastes 0.4 V. A P-channel MOSFET in the plus wire can do the same job with almost no loss. Its body diode points from drain to source. Draw it so that the load gets its full 9 V, and no current when the battery is reversed.',
      fixed: [
        { t: 'BAT', id: 'B1', a: [0, 2], b: [0, 7], value: 9 }, { t: 'TERM', at: [0, 2], label: 'battery +' }, { t: 'R', id: 'RL', a: [11, 2], b: [11, 7], value: 47 }, { t: 'TERM', at: [11, 2], label: 'load +' },
        w([0, 7], [11, 7]), { t: 'GND', at: [5, 7] },
      ],
      palette: [{ t: 'PMOS', id: 'Q1', value: 1, k: 4 }],
      analysis: { type: 'dc' },
      probes: [{ at: [11, 2], name: 'load' }],
      goals: [
        { text: 'Battery the right way round: at least 8.95 V at the load', measure: { v: [11, 2] }, min: 8.95 },
        { text: 'Battery reversed: no current in the load', measure: { i: 'RL' }, when: { B1: -9 }, min: -1e-4, max: 1e-4 },
      ],
      solution: [
        w([0, 2], [3, 2]), w([3, 2], [3, 5]), w([3, 5], [7, 5]), { t: 'PMOS', id: 'Q1', at: [6, 3], value: 1, k: 4 }, w([7, 4], [7, 5]), w([6, 3], [6, 7]), w([7, 2], [11, 2]),
      ],
      hint: 'With a reversed battery the body diode must block. So which pin has to be on the battery side? The gate needs a voltage far below the source while the battery is right.',
    },
    {
      id: 'choose-gate-circuit',
      kind: 'choice',
      prompt: 'A 3.3 V pin must control a 12 V, 2 A motor with 20 kHz PWM. All options have a 100 kΩ resistor from gate to source. Which design do you choose?',
      options: [
        { text: 'AO3400A, 100 Ω in the gate, Schottky diode across the motor', correct: true, why: 'Its resistance is guaranteed down to 2.5 V at the gate. With 100 Ω it switches in well under 1 µs, and the diode carries the motor current while it is off.' },
        { text: 'IRLZ44N, 100 Ω in the gate, Schottky diode across the motor', why: 'Its lowest specified gate voltage is 4 V. A threshold of at most 2 V does not promise a low resistance at 3.3 V.' },
        { text: 'AO3400A, 10 kΩ in the gate, Schottky diode across the motor', why: 'The gate would get about 0.2 mA. Charging 7 nC takes around 40 µs, almost the whole 50 µs period.' },
        { text: 'AO3400A, 100 Ω in the gate, body diode for the motor current', why: 'The body diode is across the MOSFET, not across the motor. At each switch-off the drain would jump above the 30 V limit.' },
      ],
      hint: 'Check the resistance line at 3.3 V or lower, then the switching time, then the path of the motor current after switch-off.',
    },
  ],
} satisfies Lesson as Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'real-logic',
  title: 'Logic levels, timing and pull-ups',
  goal: 'After this you can check that two chips understand each other, find the maximum clock, and choose a pull-up resistor.',
  videos: [
    { id: '0vzEeHG3v_M', focus: 'What VOH, VOL, VIH and VIL mean, and how to compare a driver with a receiver.' },
    { id: '2V41i4xVTZ8', focus: 'Setup time, hold time, propagation delay and what metastability is.' },
    { id: '4bitY6zHLP0', focus: 'The practical ways to connect 5 V and 3.3 V parts, and when each one is the right choice.' },
    { id: 'n00XBZ5fpEU', optional: true, focus: 'Noise margin and fan-out calculated from datasheet values.' },
    { id: 'wxjerCHCEMg', optional: true, focus: 'A short refresher on why an input needs a pull-up.' },
  ],
  notes: r`### Levels
The driver promises $V_{OH}$ (lowest high output) and $V_{OL}$ (highest low output). The receiver needs at least $V_{IH}$ for a 1 and at most $V_{IL}$ for a 0. The spare voltage is the **noise margin**:

$$NM_H = V_{OH} - V_{IH} \qquad NM_L = V_{IL} - V_{OL}$$

| Receiver | $V_{IH}$ min | $V_{IL}$ max |
|---|---|---|
| 74HC at 5 V | 3.5 V | 1.5 V |
| 74HCT at 5 V | 2.0 V | 0.8 V |
| 74LVC at 3.3 V | 2.0 V | 0.8 V |

**5 V into 3.3 V** can destroy the input unless the datasheet says "5 V tolerant". Use a divider for slow signals, an LVC buffer, or the MOSFET shifter below, which works in both directions. **3.3 V into 5 V** works with HCT, not reliably with HC.

### Timing
D must be stable for the **setup** time $t_{su}$ before the clock edge and the **hold** time $t_h$ after it.

$$T_{min} = t_{cq} + t_{logic} + t_{su} \qquad t_{cq} + t_{logic} \ge t_h$$

$t_{cq}$ is the clock-to-output delay. Use maximum delays for the first rule, minimum delays for the second. If a signal can change at any time, pass it through two flip-flops: the first may become **metastable** (undecided for a while), the second gets a clean level.

### Pull-ups
An **open-drain** output can only pull low; a resistor makes the high level. With line capacitance $C$, the 10 % to 90 % rise time is about $2.2RC$. Too large: slow edges. Too small: the output cannot pull low enough.

**Never leave a CMOS input floating.**`,
  schematic: [
    { t: 'VCC', at: [2, 4], label: '3.3 V' },
    { t: 'W', a: [2, 4], b: [4, 4] },
    { t: 'DOT', at: [2, 4] },
    { t: 'NMOS', at: [4, 4], label: 'BSS138' },
    { t: 'R', a: [2, 4], b: [2, 7], label: '10 kΩ' },
    { t: 'W', a: [2, 7], b: [9, 7] },
    { t: 'W', a: [5, 5], b: [5, 7] },
    { t: 'DOT', at: [5, 7] },
    { t: 'TERM', at: [9, 7], label: '3.3 V side' },
    { t: 'VCC', at: [5, -1], label: '5 V' },
    { t: 'R', a: [5, -1], b: [5, 2], label: '10 kΩ' },
    { t: 'W', a: [5, 2], b: [5, 3] },
    { t: 'DOT', at: [5, 2] },
    { t: 'W', a: [5, 2], b: [9, 2] },
    { t: 'TERM', at: [9, 2], label: '5 V side' },
  ],
  exercises: [
    numeric({
      id: 'noise-margin',
      reps: 3,
      vars: { voh: [2.4, 2.9], vol: [0.1, 0.4], vih: [2, 2.31], vil: [0.8, 0.99] },
      prompt: (v) => `A driver guarantees $V_{OH}$ = ${v.voh} V and $V_{OL}$ = ${v.vol} V. The receiver needs $V_{IH}$ = ${v.vih} V and $V_{IL}$ = ${v.vil} V. What is the noise margin of this connection, taking the **worse** of the two levels?`,
      hint: 'Calculate the high margin and the low margin separately. A chain is as strong as its weakest link.',
      answer: (v) => Math.min(v.voh - v.vih, v.vil - v.vol),
      unit: 'V',
      solution: (v) => `High: ${v.voh} − ${v.vih} = ${si(v.voh - v.vih, 'V')}. Low: ${v.vil} − ${v.vol} = ${si(v.vil - v.vol, 'V')}. The worse one is **${si(Math.min(v.voh - v.vih, v.vil - v.vol), 'V')}**. Noise larger than this on the wire or in the ground can cause a wrong bit.`,
    }),
    {
      id: 'draw-button',
      kind: 'wire',
      prompt: 'Connect a push button (the switch) to the input pin of a 3.3 V chip so that the pin reads **high when nobody presses** and **low when the button is pressed**. The pin itself takes up to 1 µA. While the button is pressed, at most 1 mA may be wasted. Choose the resistor value too.',
      fixed: [
        { t: 'VCC', at: [5, 0], value: 3.3, label: '3.3 V' },
        { t: 'GND', at: [5, 9] },
        { t: 'TERM', at: [10, 4], label: 'pin' },
        { t: 'I', a: [10, 4], b: [10, 8], value: 1e-6, label: '1 µA' },
        { t: 'GND', at: [10, 8] },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'SW', id: 'S1' }],
      analysis: { type: 'dc' },
      probes: [{ at: [10, 4], name: 'pin' }],
      goals: [
        { text: 'Pin with the button open, at least 3.1 V', measure: { v: [10, 4] }, when: { S1: false }, min: 3.1 },
        { text: 'Pin with the button pressed, at most 0.1 V', measure: { v: [10, 4] }, when: { S1: true }, max: 0.1 },
        { text: 'Heat in R1 with the button pressed, at most 3.3 mW (this is 1 mA)', measure: { p: 'R1' }, when: { S1: true }, max: 3.31e-3 },
      ],
      solution: [
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 10e3 },
        { t: 'W', a: [5, 3], b: [5, 4] },
        { t: 'W', a: [5, 4], b: [10, 4] },
        { t: 'SW', id: 'S1', a: [5, 4], b: [5, 8] },
        { t: 'W', a: [5, 8], b: [5, 9] },
      ],
      hint: 'The button can only connect the pin to one of the two rails. What must make the other level?',
    },
    {
      id: 'led-strip-flicker',
      kind: 'choice',
      prompt: 'A 3.3 V microcontroller drives the input of a 74HC244 buffer that runs from 5 V. It works on your desk but fails on some boards when they are warm. The microcontroller output is 3.2 V. What is the correct repair?',
      hint: 'Compare 3.2 V with the input level the buffer guarantees to accept.',
      options: [
        { text: 'Replace the 74HC244 with a 74HCT244', correct: true, why: 'At 5 V the HC part guarantees a high only from 3.5 V, so 3.2 V works by luck. The HCT part guarantees a high from 2.0 V: 1.2 V of margin.' },
        { text: 'Add a 10 kΩ pull-up from the signal to 5 V', why: 'A normal push-pull output holds its pin at 3.3 V, so the resistor changes almost nothing. It also pushes current into the 3.3 V pin.' },
        { text: 'Add a 10 kΩ pull-down to the buffer input', why: 'The problem is a high level that is too low. A pull-down makes the high level a little lower still.' },
        { text: 'Add a voltage divider in front of the buffer', why: 'A divider lowers the voltage. It is for the other direction, from 5 V down to 3.3 V.' },
      ],
    },
    {
      id: 'five-to-three-divider',
      kind: 'circuit',
      prompt: 'A slow 5 V output must drive a 3.3 V input. The input can be destroyed above 3.3 V + 0.3 V, and it needs at least 2.0 V for a high. The 5 V supply can be 5 % too high or too low. Choose R1 and R2 so that the input never sees more than **3.3 V** and always gets at least **2.6 V**, with 0.2 to 1 mA through the divider.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 5, label: '5 V output' },
        { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 1e3 },
        { t: 'R', id: 'R2', a: [5, 3], b: [5, 6], value: 1e3 },
        { t: 'W', a: [0, 6], b: [5, 6] },
        { t: 'GND', at: [5, 6] },
        { t: 'DOT', at: [5, 3] },
        { t: 'W', a: [5, 3], b: [9, 3] },
        { t: 'TERM', at: [9, 3], label: '3.3 V input' },
      ],
      analysis: { type: 'dc' },
      probes: [{ at: [9, 3], name: 'input' }],
      adjust: [
        { id: 'R1', min: 470, max: 22e3, e12: true },
        { id: 'R2', min: 470, max: 22e3, e12: true },
      ],
      goals: [
        { text: 'Input at 5.25 V supply, at most 3.3 V', measure: { v: [9, 3] }, when: { V1: 5.25 }, max: 3.3 },
        { text: 'Input at 4.75 V supply, at least 2.6 V', measure: { v: [9, 3] }, when: { V1: 4.75 }, min: 2.6 },
        { text: 'Divider current at 5.25 V, at most 1 mA', measure: { i: 'R1' }, when: { V1: 5.25 }, max: 1e-3 },
        { text: 'Divider current at 4.75 V, at least 0.2 mA', measure: { i: 'R1' }, when: { V1: 4.75 }, min: 0.2e-3 },
      ],
      solution: { R1: 2.2e3, R2: 3.3e3 },
      hint: 'First choose the ratio: which part of 5.25 V may arrive? Then choose the size of both resistors from the current.',
    },
    {
      id: 'shared-line',
      kind: 'grid',
      look: 'timing',
      prompt: 'Three chips share one line with a single pull-up resistor. Their outputs are **open-drain**. PA, PB and PC show when the output transistor of each chip is on (1 = on). Draw the level of the line.',
      rows: [
        { label: 'PA', given: '001100000110' },
        { label: 'PB', given: '000110000011' },
        { label: 'PC', given: '000000010000' },
        { label: 'LINE', answer: '110001101000' },
      ],
      hint: 'What does a transistor that is on do to the line? Who makes the high level?',
      why: 'One transistor is enough to pull the line low, and the resistor makes it high only when all are off. Two chips that pull at the same time do no harm. With normal push-pull outputs, one chip could drive high against another that drives low, and a large current would flow. Interrupt lines and the I²C bus use this.',
    },
    numeric({
      id: 'max-clock',
      reps: 3,
      vars: { tcq: [15e-9, 22e-9], tl: [18e-9, 36e-9, 54e-9], tsu: [12e-9, 5e-9] },
      prompt: (v) => `In a 74HC circuit, a flip-flop feeds some gates that feed a second flip-flop on the same clock. Maximum delays from the datasheets: clock to output ${si(v.tcq, 's')}, all gates together ${si(v.tl, 's')}, setup time ${si(v.tsu, 's')}. What is the highest safe clock frequency?`,
      hint: 'Everything must happen within one clock period.',
      answer: (v) => 1 / (v.tcq + v.tl + v.tsu),
      unit: 'Hz',
      solution: (v) => `$T_{min}$ = ${si(v.tcq, 's')} + ${si(v.tl, 's')} + ${si(v.tsu, 's')} = ${si(v.tcq + v.tl + v.tsu, 's')}. $f_{max} = 1/T_{min}$ = **${si(1 / (v.tcq + v.tl + v.tsu), 'Hz')}**. Leave some margin for clock jitter and for the clock arriving at the two chips at slightly different times.`,
    }),
    {
      id: 'keep-still',
      kind: 'grid',
      look: 'timing',
      prompt: 'Each column is 5 ns wide, and its label is the time in ns at its **start**. A rising-edge flip-flop has a setup time of 10 ns and a hold time of 5 ns. Mark with 1 every column in which D must **not** change.',
      columns: ['0', '5', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55', '60', '65', '70', '75'],
      rows: [
        { label: 'CLK', given: '0000111100001111' },
        { label: 'keep D', answer: '0011100000111000' },
      ],
      hint: 'Find the times of the two rising edges. The falling edges do not matter here.',
      why: 'The edges are at 20 ns and 60 ns. D must be stable from 10 to 25 ns and from 50 to 65 ns: two columns before each edge and one after. In between, D may change as often as it likes. This is why data usually changes just after a clock edge plus the clock-to-output delay.',
    },
    {
      id: 'hold-violation',
      kind: 'choice',
      prompt: 'Two flip-flops are connected directly, output to input. The clock reaches the second one 4 ns late because of a long wire. The first has a minimum clock-to-output delay of 2 ns, and the second needs a hold time of 1 ns. The data is sometimes wrong. What helps?',
      hint: 'When does the new data arrive at the second flip-flop, and when may it arrive?',
      options: [
        { text: 'Add delay in the data path or remove the clock delay', correct: true, why: 'New data arrives 2 ns after the first edge, but the old data must stay until 4 + 1 = 5 ns. At least 3 ns more delay is needed, or a clock that arrives at the same time.' },
        { text: 'Lower the clock frequency until the errors stop', why: 'The hold rule compares events at the same clock edge. The period is not in the formula, so a slower clock changes nothing.' },
        { text: 'Raise the supply voltage so that the gates get faster', why: 'Faster data arrives even earlier, and that makes a hold problem worse.' },
        { text: 'Use a second flip-flop with a shorter setup time', why: 'Setup time is about data arriving too late. Here the data arrives too early.' },
      ],
    },
    {
      id: 'synchroniser-waves',
      kind: 'grid',
      look: 'timing',
      prompt: 'A signal IN from another board goes through two flip-flops in series, both on CLK: IN to F1, F1 to F2. Both start at 0. IN changes at any time. Draw F1 and F2.',
      rows: [
        { label: 'CLK', given: '00110011001100110011' },
        { label: 'IN', given: '00001111000100001111' },
        { label: 'F1', answer: '00000011110000000011' },
        { label: 'F2', answer: '00000000001111000000' },
      ],
      hint: 'The rising edges are at the start of columns 3, 7, 11, 15 and 19. At each edge F2 takes the old value of F1.',
      why: 'F2 is a copy of IN that is one to two clock periods late, but it changes only at clock edges. The short pulse in column 12 falls between two edges and is lost: a synchroniser only passes signals that last longer than one clock period. If F1 becomes metastable, it has a whole period to settle before F2 reads it.',
    },
    {
      id: 'async-button',
      kind: 'choice',
      prompt: 'A clean, debounced signal from another board, with its own clock, goes straight to three flip-flops of a state machine. Once a day the machine lands in an impossible state. What is the best explanation and repair?',
      options: [
        { text: 'The flip-flops disagree near an edge: use one two-stage synchroniser', correct: true, why: 'If the input changes near the clock edge, some flip-flops take the old value and some the new one. Two flip-flops in series at one point give all the logic the same clean signal.' },
        { text: 'The flip-flops disagree near an edge: give each its own synchroniser', why: 'Each synchroniser can settle one clock earlier or later than the others, so the three copies can still disagree. Synchronise once, then share.' },
        { text: 'The clock is too fast for the logic: halve the clock frequency', why: 'Too much logic delay would fail often and in a repeatable way. Halving the clock only makes this rare event rarer.' },
        { text: 'The input has slow edges: add a Schmitt-trigger buffer to it', why: 'A Schmitt trigger cleans slow or noisy edges. The signal is already clean, but it still changes at a random moment.' },
      ],
    },
    {
      id: 'fast-open-drain',
      kind: 'circuit',
      prompt: 'An open-drain output (the switch with its 100 Ω on-resistance) drives a line with 100 pF of capacitance. At time 0 the switch has just opened and the line starts to rise from 0 V. A capacitor charges through the pull-up, quickly at first and then more slowly. Choose R1 so that the line reaches **2.31 V** (70 % of 3.3 V) within **300 ns**, and so that the output is not overloaded when it pulls low.',
      parts: [
        { t: 'VCC', at: [2, 0], value: 3.3, label: '3.3 V' },
        { t: 'R', id: 'R1', a: [2, 0], b: [2, 3], value: 10e3 },
        { t: 'W', a: [2, 3], b: [12, 3] },
        { t: 'DOT', at: [6, 3] },
        { t: 'R', a: [6, 3], b: [6, 6], value: 100, label: '100 Ω' },
        { t: 'SW', id: 'S1', a: [6, 6], b: [6, 9], closed: false },
        { t: 'GND', at: [6, 9] },
        { t: 'DOT', at: [10, 3] },
        { t: 'C', id: 'C1', a: [10, 3], b: [10, 6], value: 100e-12 },
        { t: 'GND', at: [10, 6] },
        { t: 'TERM', at: [12, 3], label: 'line' },
      ],
      analysis: { type: 'transient', stop: 300e-9 },
      probes: [{ at: [12, 3], name: 'line' }],
      adjust: [{ id: 'R1', min: 220, max: 47e3, e12: true }],
      goals: [
        { text: 'Line after 300 ns, at least 2.31 V', measure: { v: [12, 3] }, stat: 'last', when: { S1: false }, min: 2.31 },
        { text: 'Low level with the switch closed, at most 0.4 V', measure: { v: [12, 3] }, stat: 'last', when: { S1: true }, max: 0.4 },
        { text: 'Current into the output when it is low, at most 3 mA', measure: { i: 'S1' }, stat: 'last', when: { S1: true }, max: 3e-3 },
      ],
      solution: { R1: 1.8e3 } as Record<string, number>,
      hint: 'The current limit gives you the smallest value. The rise time gives you the largest. Is there an E12 value between them?',
    },
    {
      id: 'shifter-fault',
      kind: 'fault',
      prompt: 'This is the MOSFET level shifter from the notes. The switch `S1` is closed, so the 3.3 V side is pulled low, and the 5 V side should follow to about 0 V. It stays at 5 V. Measure and find the broken part. A healthy MOSFET here conducts when its gate is well above its source.',
      parts: [
        { t: 'VCC', at: [1, 4], value: 3.3, label: '3.3 V' },
        { t: 'R', id: 'RG', a: [1, 4], b: [6, 4], value: 100 },
        { t: 'NMOS', id: 'Q1', at: [6, 4], value: 1.5, k: 0.2, label: 'Q1' },
        { t: 'VCC', at: [3, 6], value: 3.3, label: '3.3 V' },
        { t: 'R', a: [3, 6], b: [3, 9], value: 10e3, label: '10 kΩ' },
        { t: 'W', a: [3, 9], b: [11, 9] },
        { t: 'W', a: [7, 5], b: [7, 9] },
        { t: 'DOT', at: [7, 9] },
        { t: 'SW', id: 'S1', a: [11, 9], b: [11, 12], closed: true },
        { t: 'GND', at: [11, 12] },
        { t: 'VCC', at: [7, -1], value: 5, label: '5 V' },
        { t: 'R', a: [7, -1], b: [7, 2], value: 10e3, label: '10 kΩ' },
        { t: 'W', a: [7, 2], b: [7, 3] },
        { t: 'DOT', at: [7, 2] },
        { t: 'W', a: [7, 2], b: [11, 2] },
        { t: 'TERM', at: [11, 2], label: '5 V side' },
      ],
      faults: [
        { id: 'Q1', how: 'open', why: 'The gate is at 3.3 V and the source at 0 V, so the MOSFET should conduct. The drain is still at 5 V: Q1 itself is broken.' },
        { id: 'S1', how: 'open', why: 'The 3.3 V side is not low at all, so nobody asks the 5 V side to go low. With gate and source both at 3.3 V, the MOSFET is off, as it should be.' },
        { id: 'RG', how: 'open', why: 'The gate reads 0 V instead of 3.3 V, because nothing drives it any more. Gate and source are at the same level, so a healthy MOSFET stays off.' },
      ],
      hint: 'Three voltages decide everything: gate, source and drain. Start with the source: did the low level arrive?',
    },
    {
      id: 'level-shifter',
      kind: 'build',
      sim: 'blank',
      prompt: 'Build the MOSFET level shifter from the notes in the simulator and check that it works in both directions.',
      steps: [
        'Draw an n-channel MOSFET with its gate at 3.3 V (use a DC voltage source or rail set to 3.3 V). Point at it and read its threshold Vt in the corner: 1.5 V is low enough for a 3.3 V gate, so keep the default model.',
        'Connect 10 kΩ from the source to 3.3 V, and 10 kΩ from the drain to 5 V.',
        'Measure both sides with nothing pulling low.',
        'Add a switch from the 3.3 V side to ground. Close it and measure both sides. Open it again.',
        'Add a switch from the 5 V side to ground. Close it and measure both sides.',
        'Add 100 pF from the 5 V side to ground and view it in a scope. In Options > Other Options set the time step to 10 ns, because the default of 5 µs is too coarse here. Open the switch and measure the 10 % to 90 % rise time.',
      ],
      checks: [
        { ask: 'Voltage of the 3.3 V side with both switches open', unit: 'V', min: 3.2, max: 3.4, low: 'Something pulls this side down. Check that both switches are open and that the 10 kΩ goes to 3.3 V.', high: 'Current comes in from the 5 V side. Source and drain are swapped, or the gate is connected to 5 V.' },
        { ask: 'Voltage of the 5 V side while only the switch on the 3.3 V side is closed', unit: 'V', min: 0, max: 0.2, low: 'A negative voltage means that the probe or a source is the wrong way round.', high: 'The MOSFET does not conduct. Check the gate voltage (3.3 V) and that the threshold is about 1.5 V.' },
        { ask: '10 % to 90 % rise time of the 5 V side with 100 pF', unit: 's', min: 1.5e-6, max: 2.4e-6, low: 'Did you measure from 0.5 V to 4.5 V? Check also that the pull-up is 10 kΩ and the capacitor 100 pF.', high: 'The time step may still be too coarse, or you measured from 0 V to the end of the curve. Use 0.5 V and 4.5 V.' },
      ],
      expect: 'With both switches open you read 3.3 V and 5 V: each side has its own high level. Closing either switch makes both sides go close to 0 V. The 3.3 V side never rises above 3.3 V. With 10 kΩ and 100 pF the rise time is about 2 µs. That is a little less than 2.2RC = 2.2 µs, because the 3.3 V resistor helps while the MOSFET is still on. I²C at 100 kHz, a common bus of this kind, allows 1 µs, so it would need a smaller resistor. If the 3.3 V side rises clearly above 3.3 V (about 3.5 to 4 V), you swapped source and drain, or the gate is connected to 5 V.',
    },
    numeric({
      id: 'choose-pull-up',
      vars: { c: [50e-12, 75e-12, 100e-12], tr: [300e-9, 1e-6] },
      prompt: (v) => `Design decision. An open-drain bus at 3.3 V has a total capacitance of ${si(v.c, 'F')}. The signal must rise from 10 % to 90 % in at most ${si(v.tr, 's')}. The outputs can sink 3 mA while they keep the low level at 0.4 V. What is the **largest** pull-up resistor allowed?`,
      hint: 'The largest value comes from the rise time, the smallest from the sink current.',
      answer: (v) => v.tr / (Math.log(9) * v.c),
      tolerance: 0.03,
      unit: 'Ω',
      solution: (v) => {
        const max = v.tr / (Math.log(9) * v.c)
        const min = 2.9 / 3e-3
        const pick = [1e3, 1.2e3, 1.5e3, 1.8e3, 2.2e3, 2.7e3, 3.3e3, 3.9e3, 4.7e3, 5.6e3, 6.8e3, 8.2e3].filter((x) => x < 0.9 * max).at(-1)!
        return `$t_r = 2.2RC$, so $R_{max}$ = ${si(v.tr, 's')} / (2.2 × ${si(v.c, 'F')}) = **${si(max, 'Ω')}**. The smallest value is (3.3 − 0.4) V / 3 mA = ${si(min, 'Ω')}. The standard value ${si(pick, 'Ω')} is between the two limits. It also leaves at least 10 % of margin for extra wiring.`
      },
    }),
  ],
} satisfies Lesson

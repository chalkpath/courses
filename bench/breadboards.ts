import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const COLOURS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white']

export default {
  id: 'breadboards',
  title: 'Reading schematics and building on a breadboard',
  goal: 'After this you can turn a schematic into a neat breadboard circuit and find a fault by measuring, not by guessing.',
  videos: [
    { id: '_HZ-EQ8Hc8E', focus: 'How symbols, wires and the ground sign on paper become real connections.' },
    { id: 'XpMZoR3fgd0', focus: 'Which holes are joined, how the power rails work, and how to go from schematic to board. The LED circuit at the start is enough; the transistor circuits are a preview.' },
    { id: '9GLaU-BCEQM', focus: 'A checklist of faults to go through when a circuit does not work.' },
    { id: 'Mfk3Qk3-LWU', optional: true, focus: 'How to prove that a breadboard contact itself is bad.' },
  ],
  notes: r`A schematic shows **what is connected**, not where parts sit. Every group of joined wires is one *net*: one voltage, one row of holes on the board.

- The 5 holes of a half row are one net. The gap in the middle separates the two halves, so chips sit across it.
- The long rails carry supply (red) and 0 V (blue or black). On many boards they are cut in the middle: check with the continuity beeper.
- Contacts are weak: stay below about 0.5 A, 24 V and a few MHz.

**Fault finding.** Put the black probe on 0 V. Walk the red probe from the supply along the circuit and compare each net with your prediction. In a series path:

- no current: every resistor drops 0 V, and the full supply voltage appears across the **break**
- a part with 0 V across it while current flows is **shorted**

Check in this order: supply at the board, 0 V rail, polarity, values, contacts.

Common mistakes: both legs of a part in one row; a wire one row too far; reading 1 kΩ (brown, black, red) as 10 kΩ (brown, black, orange).

| Tier | Kit |
|---|---|
| Starter | one 830-hole board, solid wire 0.6 mm (22 AWG), resistor set, battery holder with switch |
| Solid | add wire stripper, flush cutters, tweezers, good brand boards |
| Later | bench supply with adjustable current limit |`,
  exercises: [
    {
      id: 'same-row', kind: 'choice',
      prompt: 'A 470 Ω resistor should limit the current of an LED. You put its two legs into holes 12a and 12d. What does the circuit do?',
      hint: 'Which holes of row 12 are joined inside the board?',
      options: [
        { text: 'It behaves as if the resistor were a plain wire', correct: true, why: 'Holes 12a to 12e are one net. The metal strip shorts the resistor, so nothing limits the LED current. The LED can burn out.' },
        { text: 'It works normally, because the current must pass the resistor', why: 'Current takes the metal strip, which is far below 1 Ω, instead of 470 Ω. Almost nothing passes through the resistor.' },
        { text: 'It is an open circuit, because the row is not connected', why: 'The five holes of a half row are always connected. Open would be right for 12a and 12h, on different sides of the gap.' },
        { text: 'It gives half the resistance, because the row is in parallel', why: 'The strip is in parallel, but it is nearly 0 Ω, not another 470 Ω. The result is nearly 0 Ω.' },
      ],
    },
    {
      id: 'breadboard-lab', kind: 'lab', lab: 'breadboard',
      prompt: 'Place a resistor, an LED and jumper wires on a board. Discover which holes are joined under the plastic, what the gap in the middle does, and which rails have a voltage at all.',
    },
    numeric({
      id: 'read-bands',
      reps: 3,
      vars: { d: [10, 15, 22, 33, 47, 56, 68, 82], z: [0, 1, 2, 3, 4] },
      prompt: ({ d, z }) => `A resistor has the bands ${COLOURS[Math.floor(d / 10)]}, ${COLOURS[d % 10]}, ${COLOURS[z]}, gold. What is its marked resistance?`,
      hint: 'Two digits, then the number of zeros. Gold is only the tolerance.',
      answer: ({ d, z }) => d * 10 ** z,
      unit: 'Ω',
      tolerance: 0.001,
      solution: ({ d, z }) => r`${COLOURS[Math.floor(d / 10)]} is ${Math.floor(d / 10)}, ${COLOURS[d % 10]} is ${d % 10}, and ${COLOURS[z]} means ${z} zero${z === 1 ? '' : 's'}: ${d * 10 ** z} Ω = **${si(d * 10 ** z, 'Ω')}**. With ±5 % the real part is between ${si(d * 10 ** z * 0.95, 'Ω')} and ${si(d * 10 ** z * 1.05, 'Ω')}.`,
    }),
    {
      id: 'colour-lab', kind: 'lab', lab: 'resistor-code',
      prompt: 'Now go the other way: set the bands for a value you need. Then read three resistors that lie on the table. Discover how five bands differ from four, what a gold multiplier does, and how to see from which end you must read.',
    },
    {
      id: 'same-net', kind: 'tap',
      prompt: 'On the breadboard every net is one row. Tap every other part that must have a leg in the same row as the **anode** of the LED D1 (its upper end here).',
      hint: 'Two lines that cross without a dot are not joined.',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 9], value: 9 }, { t: 'GND', at: [0, 9] }, { t: 'W', a: [0, 0], b: [8, 0] },
        { t: 'R', id: 'R1', a: [4, 0], b: [4, 3], value: 470 }, { t: 'LED', id: 'D1', a: [4, 3], b: [4, 9], value: 2 },
        { t: 'W', a: [4, 3], b: [12, 3] }, { t: 'R', id: 'R4', a: [12, 3], b: [12, 9], value: 10e3 },
        { t: 'W', a: [8, 0], b: [8, 5] }, { t: 'R', id: 'R3', a: [8, 5], b: [8, 9], value: 2200 },
        { t: 'W', a: [0, 9], b: [12, 9] }, { t: 'DOT', at: [4, 0] }, { t: 'DOT', at: [4, 3] }, { t: 'DOT', at: [4, 9] }, { t: 'DOT', at: [8, 9] },
      ],
      answer: ['R1', 'R4'],
      why: 'The net of the anode is the lower end of R1, the anode and the upper end of R4. The line down to R3 crosses it without a dot, so R3 is on the supply net.',
      wrong: {
        R3: 'The line to R3 crosses the anode line, but there is no dot. R3 hangs directly on the supply.',
        V1: 'The battery plus is on the other side of R1. In the same row it would put 9 V directly on the LED.',
      },
    },
    {
      id: 'build-order', kind: 'order',
      prompt: 'Put the steps of a careful build in order.',
      steps: [
        'Redraw the schematic and write the expected voltage on every net',
        'Place the parts and wires with the supply disconnected',
        'Measure the resistance between the supply rail and 0 V',
        'Connect the supply with the current limited, and watch the current',
        'Measure every net and compare it with the prediction',
      ],
      why: 'Predictions made after measuring are worth little, so they come first. The ohms check finds a short circuit while it can still do no damage. The current is the fastest sign of trouble, so you watch it before you measure anything else.',
    },
    {
      id: 'draw-the-ladder', kind: 'wire',
      prompt: 'Read this description and draw the schematic: "The battery plus goes through the switch S1 to a chain of three equal resistors R1, R2, R3 that ends at 0 V. Point A is between R1 and R2, point B between R2 and R3." You will build this circuit at the end of the lesson.',
      hint: 'Draw the chain from top to bottom first. Then connect A and B with short wires.',
      fixed: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 9], value: 9 }, { t: 'GND', at: [0, 9] },
        { t: 'TERM', at: [11, 3], label: 'A' }, { t: 'TERM', at: [11, 6], label: 'B' },
      ],
      palette: [{ t: 'SW', id: 'S1', closed: true }, { t: 'R', id: 'R1', value: 1000 }, { t: 'R', id: 'R2', value: 1000 }, { t: 'R', id: 'R3', value: 1000 }],
      analysis: { type: 'dc' }, probes: [{ at: [11, 3], name: 'A' }, { at: [11, 6], name: 'B' }],
      goals: [
        { text: 'Point A, 5.9 to 6.1 V', measure: { v: [11, 3] }, min: 5.9, max: 6.1 },
        { text: 'Point B, 2.9 to 3.1 V', measure: { v: [11, 6] }, min: 2.9, max: 3.1 },
        { text: 'Point A with S1 open, 0 V', measure: { v: [11, 3] }, when: { S1: false }, max: 0.01 },
      ],
      solution: [
        { t: 'SW', id: 'S1', a: [0, 0], b: [4, 0], closed: true }, { t: 'W', a: [4, 0], b: [7, 0] },
        { t: 'R', id: 'R1', a: [7, 0], b: [7, 3], value: 1000 }, { t: 'R', id: 'R2', a: [7, 3], b: [7, 6], value: 1000 }, { t: 'R', id: 'R3', a: [7, 6], b: [7, 9], value: 1000 },
        { t: 'W', a: [7, 3], b: [11, 3] }, { t: 'W', a: [7, 6], b: [11, 6] }, { t: 'GND', at: [7, 9] },
      ],
    },
    {
      id: 'ladder-hunt', kind: 'fault',
      prompt: 'The same ladder is on a breadboard, with the switch closed, and it is wrong. Predict the three healthy voltages first. Then find the part, or the row, that is not as drawn.',
      hint: 'From two points beside each other you get the voltage across one resistor. Is it zero, too large or in proportion to the others?',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 9], label: '9 V', value: 9 }, { t: 'GND', at: [0, 9] }, { t: 'SW', id: 'S1', a: [0, 0], b: [4, 0], closed: true }, { t: 'W', a: [4, 0], b: [7, 0] },
        { t: 'R', id: 'R1', a: [7, 0], b: [7, 3], value: 1000 }, { t: 'R', id: 'R2', a: [7, 3], b: [7, 6], value: 1000 }, { t: 'R', id: 'R3', a: [7, 6], b: [7, 9], value: 1000 },
        { t: 'W', a: [7, 9], b: [0, 9] },
      ],
      faults: [
        { id: 'R3', how: 'open', why: 'R1 and R2 drop 0 V, so no current flows. All 9 V are between B and 0 V: R3 is open, or its lower leg has no contact.' },
        { id: 'R2', how: 'open', why: 'A is at 9 V and B at 0 V. The full voltage is across R2, so the break is there.' },
        { id: 'R2', how: 'short', why: 'A and B are equal, but current flows, because R1 and R3 share the 9 V. Both legs of R2 are in one row, or a wire bridges it.' },
        { id: 'R1', how: 'value', value: 10e3, why: 'R2 and R3 still have equal voltages, but R1 takes ten times as much. Someone read brown, black, orange as 1 kΩ: it is 10 kΩ.' },
        { id: 'S1', how: 'open', why: '9 V before the switch, 0 V behind it, although it is closed. The contact is bad or the switch sits in the wrong rows.' },
      ],
    },
    numeric({
      id: 'wrong-resistor',
      vars: { vo: [0.82, 2.88, 6.19] },
      prompt: ({ vo }) => `A divider from 9.00 V should give 4.5 V with R1 = R2 = 10 kΩ. You measure ${vo} V across R2. R1 is confirmed as 10 kΩ. What resistance is really fitted as R2?`,
      hint: 'The same current flows in both resistors, and you know the voltage and resistance of R1.',
      schematic: () => [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: '9 V' }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', a: [4, 0], b: [4, 3], label: 'R1 10 kΩ' }, { t: 'R', a: [4, 3], b: [4, 6], label: 'R2 = ?' },
        { t: 'W', a: [4, 6], b: [0, 6] }, { t: 'DOT', at: [4, 3] }, { t: 'W', a: [4, 3], b: [7, 3] },
        { t: 'TERM', at: [7, 3], label: 'Vout' }, { t: 'GND', at: [4, 6] },
      ],
      answer: ({ vo }) => 10e3 * vo / (9 - vo),
      unit: 'Ω',
      tolerance: 0.03,
      solution: ({ vo }) => r`R1 has 9 V − ${vo} V = ${(9 - vo).toFixed(2)} V, so $I$ = ${(9 - vo).toFixed(2)} V / 10 kΩ = ${si((9 - vo) / 10e3, 'A')}. Then $R_2 = V_2/I$ = ${vo} V / ${si((9 - vo) / 10e3, 'A')} = **${si(10e3 * vo / (9 - vo), 'Ω')}**. The nearest standard value is ${vo < 1 ? '1 kΩ: the third band is red, not orange' : vo < 4 ? '4.7 kΩ' : '22 kΩ'}. One measurement found the wrong part.`,
    }),
    {
      id: 'two-leds', kind: 'circuit',
      prompt: 'Two status LEDs on a 5 V rail: D1 is red (about 1.9 V), D2 is blue (about 3 V). Your parts box has only E12 values. Make both LEDs run at nearly the same current.',
      hint: 'The voltage that is left for the resistor is different in each branch.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 5 }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [0, 0], b: [10, 0] }, { t: 'W', a: [0, 6], b: [10, 6] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 220 }, { t: 'LED', id: 'D1', a: [5, 3], b: [5, 6], value: 1.9 },
        { t: 'R', id: 'R2', a: [10, 0], b: [10, 3], value: 220 }, { t: 'LED', id: 'D2', a: [10, 3], b: [10, 6], value: 3 },
        { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [5, 6] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [5, 3], name: 'Red LED' }, { at: [10, 3], name: 'Blue LED' }],
      adjust: [{ id: 'R1', min: 100, max: 10e3, e12: true }, { id: 'R2', min: 100, max: 10e3, e12: true }],
      goals: [
        { text: 'Red LED, 4.5 to 6 mA', measure: { i: 'D1' }, min: 0.0045, max: 0.006 },
        { text: 'Blue LED, 4.5 to 6 mA', measure: { i: 'D2' }, min: 0.0045, max: 0.006 },
      ],
      solution: { R1: 560, R2: 390 },
    },
    numeric({
      id: 'contact-drop',
      vars: { n: [4, 6, 10], drop: [0.15, 0.25] },
      prompt: ({ n, drop }) => `Design decision: a 5 V load is fed through ${n} breadboard contacts in series (supply and return together), each about 50 mΩ. The load accepts a loss of at most ${si(drop, 'V')}. What is the largest current by this voltage rule alone?`,
      hint: 'The contacts are resistors in series.',
      answer: ({ n, drop }) => drop / (n * 0.05),
      unit: 'A',
      solution: ({ n, drop }) => r`Total resistance: ${n} × 50 mΩ = ${si(n * 0.05, 'Ω')}. $I = V/R$ = ${si(drop, 'V')} / ${si(n * 0.05, 'Ω')} = **${si(drop / (n * 0.05), 'A')}**. ${drop / (n * 0.05) > 0.5 ? 'This is above the 0.5 A you should allow on a breadboard contact, so 0.5 A is the real limit. Wire a motor directly to the supply, not through the board.' : 'This is at or below the 0.5 A contact limit, so the voltage loss decides.'} Old contacts can be much worse than 50 mΩ.`,
    }),
    {
      id: 'inject-faults', kind: 'build',
      prompt: 'Build the three-resistor ladder from the exercise above (9 V battery, switch, three 1 kΩ resistors) and learn what each fault looks like.',
      steps: [
        'Write the predicted voltage of nodes A and B before you connect the battery.',
        'Build it. Before power, measure the resistance from the + rail to the 0 V rail with the switch closed and the battery out.',
        'Connect the battery, close the switch and measure A and B against 0 V.',
        'Fault 1: open the switch, pull one leg of R2 out, close the switch. Predict A and B, then measure.',
        'Fault 2: put R2 back and add a wire across R2. Predict, then measure.',
        'Fault 3: ask another person to make one secret fault with the switch open, but never a wire from + to 0 V: that shorts the battery. Allow yourself four measurements to name it.',
      ],
      checks: [
        {
          ask: 'Resistance from the + rail to the 0 V rail (switch closed, battery out)?', unit: 'Ω', min: 2800, max: 3200,
          low: 'A resistor is bridged: 2 kΩ means one, near 0 Ω means a short between the rails. Do not connect the battery yet. Look for two legs in one row.',
          high: 'An open circuit means a leg in the wrong row, a switch that is open, or rails that are cut in the middle. 12 kΩ means that one resistor is 10 kΩ.',
        },
        {
          ask: 'Healthy circuit: voltage at B?', unit: 'V', min: 2.6, max: 3.3,
          low: 'Measure the battery while the circuit runs: B is one third of it. If B is 0 V, the supply does not reach R3, or R3 is bridged.',
          high: 'About 4.5 V means that R1 or R2 is bridged. The battery voltage means that R3 has no contact with 0 V.',
        },
        {
          ask: 'Fault 1, R2 out: voltage at A?', unit: 'V', min: 7.5, max: 10,
          low: 'About 6 V means that R2 is still in the circuit. 0 V means that you pulled out R1 or opened the switch.',
          high: 'That is more than a 9 V battery gives. Check the range of the meter.',
        },
        {
          ask: 'Fault 2, R2 bridged: voltage at B?', unit: 'V', min: 3.8, max: 5,
          low: 'About 3 V means that the wire does not really bridge R2: its two ends must be in the rows of A and B.',
          high: 'B is half of the battery voltage when R1 and R3 are equal. Check that R3 still reaches the 0 V rail.',
        },
      ],
      expect: 'Resistance about 3 kΩ. Healthy: A = 6 V, B = 3 V (scale them by your real battery voltage). R2 open: A = 9 V, B = 0 V. R2 shorted: A = B = 4.5 V. If the healthy values are wrong, check that the rails are not cut in the middle, and measure each resistor alone.',
    },
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'charge-voltage-current',
  title: 'Charge, voltage and current',
  goal: 'After this you can say what charge, voltage and current are, calculate one from the others, and estimate how long a battery lasts.',
  videos: [
    { id: 'w82aSjLuD_8', focus: 'Voltage is a push between two points, and it can exist even when no current flows.' },
    { id: 'iyG9_UFJVoI', focus: 'Where the definitions of charge, voltage and current come from, starting with forces between charges.' },
    { id: 'Zxx2DBQqBu8', focus: 'Voltage is always measured between two points, so "the voltage here" needs a reference point.' },
    { id: 'MUh_dOcqgVw', focus: 'Why we draw current from plus to minus although electrons move the other way.', optional: true },
  ],
  notes: r`
**Current is charge moving. Voltage is the energy each unit of charge gives up between two points.**

| Quantity | Symbol | Unit | Meaning |
|---|---|---|---|
| Charge | $Q$ | coulomb, C | amount of electricity |
| Current | $I$ | ampere, A | coulombs passing per second |
| Voltage | $V$ | volt, V | joules per coulomb |
| Energy | $E$ | joule, J | ability to do work |

$$I = \frac{Q}{t} \qquad V = \frac{E}{Q}$$

$t$ is time in seconds.

::formula[charge-per-second]

**Circuit.** Current needs a closed loop. Open the switch and the current is zero everywhere, but the battery still has its voltage.

**Direction.** We draw current from plus, through the circuit, back to minus. This is *conventional current*. Electrons are negative and move the other way. Every symbol and formula in this course uses conventional current.

**Ground** is the point we choose to call 0 V. "This point is at 5 V" means 5 V above ground. Between two points: $V_{AB} = V_A - V_B$.

**Batteries** are sold by charge in ampere-hours: 1 Ah is 1 A for 3600 s, so 3600 C. Running time in hours ≈ capacity in Ah ÷ current in A. Example: 2 Ah ÷ 50 mA = 40 h.

::formula[energy-of-charge]

**Follow the voltage.** Wires, closed switches and good fuses join points: both ends are at the same voltage. (A *fuse* is a thin wire that melts when the current is too large.) A broken connection is called **open**. The two sides of an open part can be at different voltages, and no current flows.

**Common mistake:** saying "voltage flows through" a part. Current flows *through* a part. Voltage is *across* it.
`,
  symbols: {
    Q: { name: 'Charge', unit: 'C', about: 'Amount of electricity.' },
    t: { name: 'Time', unit: 's' },
    E: { name: 'Energy', unit: 'J', about: 'Ability to do work.' },
  },
  formulas: [
    {
      id: 'charge-per-second',
      title: 'Current is charge per second',
      tex: r`I = \frac{Q}{t}`,
      terms: {
        I: { min: 0.001, max: 100, value: 2, log: true },
        Q: { min: 1, max: 10000, value: 120, log: true },
        t: { min: 1, max: 3600, value: 60, log: true },
      },
      solve: { I: 'Q / t', Q: 'I * t', t: 'Q / I' },
      notice: 'The same charge in half the time is twice the current.',
    },
    {
      id: 'energy-of-charge',
      title: 'Energy in a battery',
      tex: 'E = Q V',
      terms: {
        E: { min: 100, max: 1e6, value: 26640, log: true },
        Q: { min: 100, max: 40000, value: 7200, log: true },
        V: { min: 1, max: 24, value: 3.7 },
      },
      solve: { E: 'Q * V', Q: 'E / V', V: 'E / Q' },
      notice: 'It starts with a phone battery: 2 Ah is 7200 C, at 3.7 V.',
    },
  ],
  schematic: [
    { t: 'BAT', a: [0, 0], b: [0, 4], label: '9 V' },
    { t: 'W', a: [0, 0], b: [2, 0] }, { t: 'SW', a: [2, 0], b: [5, 0], label: 'switch' }, { t: 'W', a: [5, 0], b: [7, 0] },
    { t: 'LAMP', a: [7, 0], b: [7, 4], label: 'lamp' }, { t: 'W', a: [7, 4], b: [0, 4] },
    { t: 'GND', at: [0, 4] },
  ],
  exercises: [
    {
      id: 'words-to-meaning', kind: 'match',
      prompt: 'Match each quantity with what it describes.',
      pairs: [
        ['Charge', 'How much electricity there is, in coulombs'],
        ['Current', 'How many coulombs pass a point each second'],
        ['Voltage', 'How many joules each coulomb delivers between two points'],
        ['Ground', 'The point in the circuit that we choose to call zero volts'],
      ],
      why: 'Charge is an amount, current is a rate, and voltage is energy per charge. Ground is only a chosen reference: it does not need to be connected to the earth.',
    },
    numeric({
      id: 'charge-to-current',
      reps: 3,
      vars: { q: [90, 120, 180, 300], t: [60, 120, 150] },
      prompt: (v) => r`A charging cable moves ${si(v.q, 'C')} of charge into a phone battery in ${v.t} seconds, at a steady rate. What is the **current**?`,
      answer: (v) => v.q / v.t, unit: 'A',
      hint: 'One ampere is one coulomb each second. How many coulombs pass in one second here?',
      solution: (v) => r`$I = Q/t$ = ${v.q} C ÷ ${v.t} s = **${si(v.q / v.t, 'A')}**.`,
    }),
    {
      id: 'first-loop', kind: 'wire',
      prompt: 'Draw your first circuit. The battery is already there. Add the lamp **LA1**, the switch **S1** and wires, so that the lamp lights only while the switch is closed. (The Ω and W values belong to the next lesson. Here 1.2 W simply means full light.)',
      fixed: [
        { t: 'BAT', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'GND', at: [0, 6] },
      ],
      palette: [{ t: 'SW', id: 'S1' }, { t: 'LAMP', id: 'LA1', value: 120 }],
      analysis: { type: 'dc' }, probes: [],
      goals: [
        { text: 'S1 closed: the lamp has full light', measure: { p: 'LA1' }, when: { S1: true }, min: 1.1, max: 1.3 },
        { text: 'S1 open: the lamp is dark', measure: { p: 'LA1' }, when: { S1: false }, max: 0.001 },
      ],
      solution: [
        { t: 'W', a: [0, 0], b: [2, 0] }, { t: 'SW', id: 'S1', a: [2, 0], b: [5, 0] }, { t: 'W', a: [5, 0], b: [8, 0] },
        { t: 'LAMP', id: 'LA1', value: 120, a: [8, 0], b: [8, 6] }, { t: 'W', a: [8, 6], b: [0, 6] },
      ],
      hint: 'Put your finger on the plus side of the battery. You must be able to follow one path through both parts and come back to minus.',
    },
    {
      id: 'around-the-loop', kind: 'choice',
      prompt: 'A battery lights one lamp. The current in the wire going **into** the lamp is 200 mA. What is the current in the wire coming **out** of the lamp?',
      options: [
        { text: '200 mA: the lamp takes energy, not charge', correct: true, why: 'Charge does not pile up or disappear in the lamp, so the same number of coulombs per second leaves it. Each coulomb leaves with less energy, and that is the voltage across the lamp.' },
        { text: '0 mA: the lamp uses all of the current up', why: 'A lamp uses energy, not charge. If no charge came out, charge would pile up inside the lamp, and the flow would stop at once.' },
        { text: '100 mA: half is turned into light and heat', why: 'Light and heat come from the energy that the charge gives up. The number of charges stays the same.' },
        { text: '200 mA at first, less when the lamp is hot', why: 'A hot lamp does change the current, but it changes in the whole loop together. In and out are equal at every moment.' },
      ],
    },
    numeric({
      id: 'charge-moved',
      vars: { i: [0.5, 1.5, 2, 3], m: [10, 20, 45] },
      prompt: (v) => r`A charger pushes a steady ${si(v.i, 'A')} for ${v.m} minutes. How much **charge** did it move, in coulombs?`,
      answer: (v) => v.i * v.m * 60, unit: 'C',
      hint: 'An ampere counts coulombs per second, not per minute.',
      solution: (v) => r`Time: ${v.m} × 60 = ${v.m * 60} s.

$Q = I t$ = ${v.i} A × ${v.m * 60} s = **${si(v.i * v.m * 60, 'C')}**.`,
    }),
    {
      id: 'charge-over-time', kind: 'sketch',
      prompt: 'A battery gives 2 A for the first 10 s. Then the switch is open for 10 s. Then it gives 4 A until 30 s. Draw the **total charge** that has left the battery, from 0 s to 30 s.',
      x: { label: 'Time', min: 0, max: 30, unit: 's' }, y: { label: 'Charge', min: 0, max: 80, unit: 'C' },
      handles: [0, 5, 10, 15, 20, 25, 30],
      target: (t) => (t < 10 ? 2 * t : t < 20 ? 20 : 20 + 4 * (t - 20)), tolerance: 3,
      hint: 'How many coulombs have left after 10 s? Does charge that has left come back when the switch opens?',
      why: 'Current is the slope of this curve. 2 A for 10 s is 20 C. With no current the total stays at 20 C, it does not fall to zero. Then 4 A for 10 s adds 40 C, twice as steep, and ends at 60 C.',
    },
    {
      id: 'light-only-one', kind: 'circuit',
      prompt: 'LA1 and LA2 are two lamps in one loop. S2 sits beside LA1, S3 beside LA2. Set the switches so that **LA2 has full light and LA1 is dark**. Before you touch anything, guess what S2 does.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'SW', id: 'S1', a: [2, 0], b: [5, 0] }, { t: 'W', a: [5, 0], b: [11, 0] },
        { t: 'LAMP', id: 'LA1', value: 120, a: [7, 0], b: [7, 3] }, { t: 'SW', id: 'S2', a: [11, 0], b: [11, 3] },
        { t: 'W', a: [7, 3], b: [11, 3] },
        { t: 'LAMP', id: 'LA2', value: 120, a: [7, 3], b: [7, 6] }, { t: 'SW', id: 'S3', a: [11, 3], b: [11, 6] },
        { t: 'W', a: [11, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
      ],
      adjust: [], analysis: { type: 'dc' }, probes: [],
      goals: [
        { text: 'LA2 has full light', measure: { p: 'LA2' }, min: 1.1, max: 1.3 },
        { text: 'LA1 is dark', measure: { p: 'LA1' }, max: 0.001 },
      ],
      solution: { S1: true, S2: true, S3: false },
      hint: 'A closed switch is a piece of wire: its two ends are at the same voltage. What is then the voltage across the lamp beside it? Never give the battery a path through switches only.',
    },
    numeric({
      id: 'voltage-between-points',
      vars: { a: [3.3, 5], b: [9, 12, 24] },
      prompt: (v) => r`Measured from ground, point A is at ${v.a} V and point B is at ${v.b} V. You put the red (plus) lead of a voltmeter on **A** and the black (minus) lead on **B**. What **voltage** does it show? Give the sign.`,
      answer: (v) => v.a - v.b, unit: 'V',
      hint: 'The meter shows red minus black.',
      solution: (v) => r`$V_{AB} = V_A - V_B$ = ${v.a} V − ${v.b} V = **${si(v.a - v.b, 'V')}**. The minus sign says that the red lead is on the lower point. Nothing is broken.`,
    }),
    {
      id: 'move-the-ground', kind: 'circuit',
      prompt: 'Two adjustable supplies are stacked, and **ground is the point between them**. Many amplifiers are fed like this. Set V1 and V2 so that point A is at +5 V and there are 12 V from A to B. Look at the sign of point B.',
      parts: [
        { t: 'V', id: 'V1', value: 9, a: [0, 0], b: [0, 3] }, { t: 'V', id: 'V2', value: 9, a: [0, 3], b: [0, 6] },
        { t: 'W', a: [0, 3], b: [-3, 3] }, { t: 'GND', at: [-3, 3] },
        { t: 'W', a: [0, 0], b: [8, 0] }, { t: 'LAMP', id: 'LA1', value: 120, a: [5, 0], b: [5, 6] }, { t: 'W', a: [8, 6], b: [0, 6] },
        { t: 'TERM', at: [8, 0], label: 'A' }, { t: 'TERM', at: [8, 6], label: 'B' },
      ],
      adjust: [{ id: 'V1', min: 1, max: 12, step: 0.5 }, { id: 'V2', min: 1, max: 12, step: 0.5 }],
      analysis: { type: 'dc' }, probes: [{ at: [8, 0], name: 'A' }, { at: [8, 6], name: 'B' }],
      goals: [
        { text: 'A is at +5 V, measured from ground', measure: { v: [8, 0] }, min: 4.9, max: 5.1 },
        { text: 'From A to B there are 12 V', measure: { v: [8, 0], to: [8, 6] }, min: 11.9, max: 12.1 },
      ],
      solution: { V1: 5, V2: 7 },
      hint: 'B is below ground. The voltage from A to B is A minus B, and B is a negative number.',
    },
    numeric({
      id: 'battery-energy',
      vars: { c: [0.5, 1.2, 2.5], v: [1.5, 3.7, 9] },
      prompt: (v) => r`A battery is marked ${v.v} V, ${si(v.c, 'Ah')}. About how much **energy** does it store, in joules?`,
      answer: (v) => v.c * 3600 * v.v, unit: 'J',
      hint: 'First change ampere-hours to coulombs. Then remember what a volt is: joules per coulomb.',
      solution: (v) => r`Charge: ${v.c} Ah × 3600 s/h = ${si(v.c * 3600, 'C')}.

Energy: $E = QV$ = ${v.c * 3600} C × ${v.v} V = **${si(v.c * 3600 * v.v, 'J')}**.`,
    }),
    {
      id: 'watch-the-current', kind: 'build', sim: 'ohms.txt',
      prompt: 'Watch voltage make current flow. This simulator has a 0 to 5 V supply feeding two **resistors**, parts that limit current. The moving dots are conventional current. The ground symbols at the bottom are all the same point, the minus side of the supply, so each loop is closed through them.',
      steps: [
        'Before touching anything, guess: do the dots move at the same speed in both branches?',
        'Point at each resistor and read its current I and its voltage Vd in the corner of the screen. Write them down.',
        'Drag the Voltage slider to half (2.5 V) and read both currents again.',
        'Drag the slider to 0 V. What happens to the dots?',
      ],
      checks: [
        { ask: 'Current in the 100 Ω resistor with the slider at 2.5 V (without a minus sign)', unit: 'A', min: 0.024, max: 0.026, low: 'Did you read the other resistor? Point at the 100 Ω one and check that its Vd is 2.5 V.', high: 'The slider is probably still above half. The Vd of the resistor must show 2.5 V.' },
        { ask: 'Current in the 1 kΩ resistor with the slider at 2.5 V (without a minus sign)', unit: 'A', min: 0.0024, max: 0.0026, low: 'Check that Vd shows 2.5 V, and do not lose the m of mA when you type the value.', high: 'You may have read the 100 Ω resistor, or the slider is not at half.' },
        {
          ask: 'What did the dots do at 0 V?',
          options: [
            { text: 'They stopped in both branches', correct: true, why: 'No voltage, no push: the charge is still in the wires, but it does not move.' },
            { text: 'They stopped only in the 1 kΩ branch', why: 'Both resistors are across the same supply. At 0 V neither has a voltage. Check that the slider is all the way down.' },
            { text: 'They kept moving slowly on their own', why: 'If they still move, the slider is not at 0 V. Without a voltage nothing pushes the charge through a resistor.' },
          ],
        },
      ],
      expect: 'At 5 V: 50 mA in the 100 Ω resistor and 5 mA in the 1 kΩ resistor, with the same 5 V across both. At 2.5 V both currents halve: 25 mA and 2.5 mA. At 0 V nothing moves. The dots are faster where the current is larger, so the two branches never move at the same speed.',
    },
    {
      id: 'follow-the-voltage', kind: 'fault',
      prompt: 'The lamp should light, because both switches are closed. It is dark. The battery and the lamp are good, and one other part is **open** (its connection is broken inside). Find it with the voltmeter. The black lead is on ground, the red lead goes from point to point.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 6], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'FUSE', id: 'F1', value: 0.1, label: 'F1 fuse', a: [1, 0], b: [4, 0] }, { t: 'W', a: [4, 0], b: [6, 0] },
        { t: 'SW', id: 'S1', closed: true, a: [6, 0], b: [9, 0] }, { t: 'W', a: [9, 0], b: [11, 0] },
        { t: 'LAMP', value: 120, label: 'lamp', a: [11, 0], b: [11, 6] }, { t: 'W', a: [11, 6], b: [8, 6] },
        { t: 'SW', id: 'S2', closed: true, a: [8, 6], b: [5, 6] }, { t: 'W', a: [5, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
      ],
      faults: [
        { id: 'F1', how: 'open', why: '12 V before the fuse and 0 V after it: the voltage stops at the fuse. In real life, look for the reason before you fit a new one. A fuse melts because something took too much current.' },
        { id: 'S1', how: 'open', why: 'The 12 V reach the left side of S1 and not the right side. A closed switch must have the same voltage on both sides, so its contact does not close.' },
        { id: 'S2', how: 'open', why: 'Both ends of the lamp are at 12 V, so there is no voltage across it. The way back to minus is broken at S2. Beginners often forget to check the return path.' },
      ],
      hint: 'Start at the battery and follow the current. Between which two points does the reading change where it should not?',
    },
    numeric({
      id: 'battery-hours',
      reps: 3,
      vars: { c: [1, 2.2, 2.5, 5], i: [0.01, 0.02, 0.05, 0.125] },
      prompt: (v) => r`A battery of ${si(v.c, 'Ah')} feeds a device that takes a steady ${si(v.i, 'A')}. For how many **hours** does it run?`,
      answer: (v) => v.c / v.i, unit: 'h',
      hint: 'Bring both to the same prefix first, for example mAh and mA.',
      solution: (v) => r`${v.c * 1000} mAh ÷ ${v.i * 1000} mA = **${si(v.c / v.i, 'h')}**. A real battery gives a little less, above all in the cold or at a high current.`,
    }),
    {
      id: 'choose-the-battery', kind: 'choice',
      prompt: 'A 3 V temperature logger draws a steady 4 mA. It must run for **14 days** without a battery change, and you want at least 25% extra capacity. Which battery do you choose?',
      hint: 'Hours first, then ampere-hours, then the extra 25%.',
      options: [
        { text: 'Two AA cells in series, 3 V, 2500 mAh', correct: true, why: '14 days is 336 h. 336 h × 4 mA = 1344 mAh, and with 25% extra 1680 mAh. The AA pair has 2500 mAh. Cells in series add their voltages (1.5 V + 1.5 V), but the mAh value stays that of one cell.' },
        { text: 'One CR2032 coin cell, 3 V, 225 mAh', why: '225 mAh ÷ 4 mA = 56 h, a little over two days. The voltage is right but the charge is about six times too small.' },
        { text: 'Two AAA cells in series, 3 V, 1000 mAh', why: '1000 mAh ÷ 4 mA = 250 h, about 10 days. If you counted 2000 mAh: cells in series share the same current, so their mAh do not add.' },
        { text: 'One CR123A cell, 3 V, 1400 mAh', why: '1400 mAh covers the 1344 mAh, but leaves only 4% extra. Cold weather or an old cell would end the test early.' },
      ],
    },
  ],
} satisfies Lesson as Lesson

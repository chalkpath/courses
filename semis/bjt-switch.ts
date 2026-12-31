import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part, XY } from '../../types'

const r = String.raw
const w = (a: XY, b: XY): Part => ({ t: 'W', a, b })

export default {
  id: 'bjt-switch',
  title: 'The BJT as a switch',
  goal: 'After this you can switch a relay, lamp or LED from a logic pin with a transistor that saturates in the worst case.',
  videos: [
    { id: 'DXvAlwMAxiA', focus: 'What happens inside a bipolar transistor when a small base current lets a large collector current through.' },
    { id: '8DMZSxS-xVc', focus: 'Follow a complete design: a small signal source that controls a load through one transistor.' },
    { id: 'c6I7Ycbv8B8', focus: 'Why a relay coil makes a voltage spike when it switches off, and how a diode around the coil stops it.' },
    { id: 'XgSKLsWAWGs', focus: 'Measuring how fast a bipolar transistor switches on and off.', optional: true },
  ],
  notes: r`
A bipolar transistor (BJT) lets a small **base current** control a large **collector current**. In an NPN, current enters at base and collector and leaves at the emitter. The base-emitter path is a diode: about 0.7 V when it conducts. A **PNP** is the mirror image: its emitter sits at the plus, and the base current flows *out* of the base. Use it to switch the plus side of a load.

**Two ways to be on**

- *Active region:* $I_C = h_{FE}\,I_B$. The current gain $h_{FE}$ (no unit) varies greatly between samples.
- *Saturation:* the load limits the current, not the transistor. $V_{CE}$ falls to 0.1 to 0.3 V. This is what a switch needs.

**Design with a forced gain.** Do not trust $h_{FE}$. Datasheets specify saturation at $I_C/I_B$ = 10 or 20. So choose $I_B = I_C/10$, and

$$R_B = \frac{V_{drive} - V_{BE}}{I_B}$$

Use $V_{BE}$ = 0.8 V here, because a saturated transistor needs a little more.

Example: 40 mA load, 5 V drive. $I_B$ = 4 mA, $R_B$ = 4.2 V / 4 mA = 1.05 kΩ. Take 1 kΩ.

| Part | $V_{CE}$ max | $I_C$ max | Saturation given at |
|---|---|---|---|
| BC547 | 45 V | 100 mA | 100 mA with 5 mA |
| 2N3904 | 40 V | 200 mA | 50 mA with 5 mA |
| P2N2222A | 40 V | 600 mA | 150 mA with 15 mA |

**Coils need a flyback diode.** The coil current cannot stop at once. The diode gives it a path. Its cathode goes to the positive supply.

**Common mistake:** a 100 kΩ base resistor "because $h_{FE}$ is 200". The transistor then works half-on and gets hot.`,
  schematic: [
    { t: 'VCC', at: [6, 0], label: '12 V' },
    { t: 'L', a: [6, 0], b: [6, 3], label: 'relay coil' },
    { t: 'W', a: [6, 0], b: [10, 0] },
    { t: 'D', a: [10, 3], b: [10, 0], label: '1N4148' },
    { t: 'W', a: [6, 3], b: [10, 3] },
    { t: 'DOT', at: [6, 3] },
    { t: 'W', a: [6, 3], b: [6, 4] },
    { t: 'NPN', at: [5, 5], label: '2N3904' },
    { t: 'R', a: [1, 5], b: [4, 5], label: 'RB' },
    { t: 'W', a: [4, 5], b: [5, 5] },
    { t: 'TERM', at: [1, 5], label: 'GPIO' },
    { t: 'GND', at: [6, 6] },
  ],
  exercises: [
    numeric({
      id: 'base-resistor',
      reps: 3,
      vars: { vg: [3.3, 5], ic: [5e-3, 10e-3, 20e-3, 30e-3, 50e-3, 100e-3] },
      prompt: (v) => r`A 2N3904 must switch a ${si(v.ic, 'A')} load. The logic pin gives ${si(v.vg, 'V')}. Use a forced gain of 10 and $V_{BE}$ = 0.8 V. What **base resistor** do you calculate?`,
      answer: (v) => (v.vg - 0.8) / (v.ic / 10),
      unit: 'Ω',
      hint: 'Work backwards from the load: collector current, base current, then the voltage across the resistor.',
      solution: (v) => r`Base current: ${si(v.ic, 'A')} / 10 = ${si(v.ic / 10, 'A')}.

Voltage across the resistor: ${si(v.vg, 'V')} − 0.8 V = ${si(v.vg - 0.8, 'V')}.

R = ${si(v.vg - 0.8, 'V')} / ${si(v.ic / 10, 'A')} = **${si((v.vg - 0.8) / (v.ic / 10), 'Ω')}**. Take a standard value close to it, and check that the pin may deliver ${si(v.ic / 10, 'A')}.`,
    }),
    {
      id: 'which-are-on',
      kind: 'tap',
      prompt: 'Four transistors, one 5 V supply. Q1 and Q2 are NPN, Q3 and Q4 are PNP. Tap every transistor that is **on**.',
      parts: [
        { t: 'VCC', at: [1, 0], label: '5 V' }, w([1, 0], [19, 0]), w([4, 9], [19, 9]), { t: 'GND', at: [4, 9] },
        { t: 'R', a: [1, 0], b: [1, 4] }, w([1, 4], [3, 4]), { t: 'NPN', id: 'Q1', at: [3, 4], label: 'Q1' }, { t: 'R', a: [4, 0], b: [4, 3] }, w([4, 5], [4, 9]),
        { t: 'R', a: [6, 5], b: [6, 9] }, w([6, 4], [6, 5]), w([6, 4], [8, 4]), { t: 'NPN', id: 'Q2', at: [8, 4], label: 'Q2' }, { t: 'R', a: [9, 0], b: [9, 3] }, w([9, 5], [9, 9]),
        { t: 'R', a: [11, 5], b: [11, 9] }, w([11, 4], [11, 5]), w([11, 4], [13, 4]), { t: 'PNP', id: 'Q3', at: [13, 4], label: 'Q3' }, w([14, 0], [14, 3]), { t: 'R', a: [14, 5], b: [14, 9] },
        { t: 'R', a: [16, 0], b: [16, 4] }, w([16, 4], [18, 4]), { t: 'PNP', id: 'Q4', at: [18, 4], label: 'Q4' }, w([19, 0], [19, 3]), { t: 'R', a: [19, 5], b: [19, 9] },
      ],
      answer: ['Q1', 'Q3'],
      wrong: {
        Q2: 'Its base goes to ground, where its emitter is too. No voltage from base to emitter, no base current.',
        Q4: 'Its base goes to 5 V, where its emitter is too. A PNP needs its base about 0.7 V below its emitter.',
      },
      hint: 'Look only at the base-emitter diode. Can current flow through it, in the direction of the emitter arrow?',
      why: 'Q1: current flows from 5 V into the base and out of the emitter. Q3: current flows from the emitter at 5 V out of the base to ground. In Q2 and Q4 base and emitter are at the same voltage, so they are off. For an NPN "high" means on, for a PNP with its emitter at the supply "low" means on.',
    },
    numeric({
      id: 'half-on',
      vars: { hfe: [100, 150, 220] },
      prompt: (v) => r`Someone used a 100 kΩ base resistor from a 5 V pin. The collector resistor is 1 kΩ to 12 V. This sample has $h_{FE}$ = ${v.hfe}. Take $V_{BE}$ = 0.65 V. What is the **collector-emitter voltage**?`,
      schematic: () => [
        { t: 'VCC', at: [6, 0], label: '12 V' },
        { t: 'R', a: [6, 0], b: [6, 3], label: '1 kΩ' },
        { t: 'W', a: [6, 3], b: [6, 4] },
        { t: 'NPN', at: [5, 5] },
        { t: 'R', a: [1, 5], b: [4, 5], label: '100 kΩ' },
        { t: 'W', a: [4, 5], b: [5, 5] },
        { t: 'TERM', at: [1, 5], label: '5 V' },
        { t: 'GND', at: [6, 6] },
      ],
      answer: (v) => 12 - v.hfe * (4.35 / 100e3) * 1000,
      unit: 'V',
      hint: 'Find the base current, then the collector current. Is it less than the resistor would allow? Then the transistor is not saturated.',
      solution: (v) => r`Base current: (5 V − 0.65 V) / 100 kΩ = 43.5 µA.

Collector current: ${v.hfe} × 43.5 µA = ${si(v.hfe * 43.5e-6, 'A')}. The resistor alone would allow 12 mA, so the transistor is in the active region.

$V_{CE}$ = 12 V − ${si(v.hfe * 43.5e-6, 'A')} × 1 kΩ = **${si(12 - v.hfe * 0.0435, 'V')}**. That is no switch: the result depends on the sample, and the transistor heats up.`,
    }),
    {
      id: 'from-active-to-saturated',
      kind: 'sketch',
      prompt: r`A transistor with $h_{FE}$ = 200 has 1 kΩ from its collector to 12 V. Its emitter is at ground. Draw $V_{CE}$ while the base current rises from 0 to 120 µA.`,
      x: { label: 'Base current', min: 0, max: 120e-6, unit: 'A' },
      y: { label: 'VCE', min: 0, max: 14, unit: 'V' },
      handles: [0, 15e-6, 30e-6, 45e-6, 60e-6, 90e-6, 120e-6],
      target: (i) => Math.max(0.15, 12 - 200 * i * 1000),
      tolerance: 0.7,
      hint: 'Calculate the point at 30 µA. Then ask at which base current the resistor has taken all 12 V.',
      why: 'At first every microampere of base current gives 0.2 mA in the collector and takes 0.2 V. At 60 µA the resistor has almost all 12 V and the transistor has nothing left to give: it is saturated. More base current changes almost nothing. A switch must work far to the right of this corner, an amplifier in the middle of the slope.',
    },
    {
      id: 'impossible-current',
      kind: 'choice',
      prompt: r`A transistor with $h_{FE}$ = 100 gets 0.43 mA of base current. Its collector goes through 1 kΩ to 12 V, its emitter to ground. What is $V_{CE}$?`,
      options: [
        { text: 'About 0.1 to 0.2 V', correct: true, why: 'The transistor could carry 43 mA, but the resistor allows only about 12 mA. It saturates, and almost all 12 V fall across the resistor.' },
        { text: 'About −31 V', why: 'This is 12 V − 43 mA × 1 kΩ. The formula with the current gain is not valid in saturation. No part here can make a negative voltage.' },
        { text: 'About 6 V', why: 'Half the supply is a goal when you bias an amplifier. Nothing in this circuit forces it.' },
        { text: 'About 12 V', why: 'That would mean no collector current. But the base gets plenty of current, so the transistor is on.' },
      ],
      hint: 'Compare what the transistor wants to carry with the largest current the resistor can pass.',
    },
    {
      id: 'saturation-lab',
      kind: 'lab',
      lab: 'bjt-switch',
      prompt: r`Lower the base resistor step by step and watch $V_{CE}$ and the transistor power. Find where the transistor gets hottest: off, half-on, or saturated? Find the point where more base current no longer changes the collector current. Then choose a base resistor that also works for a sample with a low current gain (the lab calls it β, the same as $h_{FE}$).`,
    },
    {
      id: 'saturate-the-lamp',
      kind: 'circuit',
      prompt: r`A 5 V pin switches a 12 V lamp of 120 Ω. The transistors in your box have a current gain from 40 to 300. The pin may give at most 10 mA. Choose RB. Tap Q1 to see its power while you move the slider.`,
      parts: [
        { t: 'V', id: 'VG', a: [0, 5], b: [0, 9], value: 5, label: 'pin 5 V' }, { t: 'R', id: 'RB', a: [0, 5], b: [5, 5], value: 33e3 },
        { t: 'NPN', id: 'Q1', at: [5, 5], value: 150 }, w([6, 6], [6, 9]), w([0, 9], [6, 9]), { t: 'GND', at: [6, 9] },
        { t: 'LAMP', id: 'LA1', a: [6, 0], b: [6, 4], value: 120 }, { t: 'VCC', at: [6, 0], value: 12 }, { t: 'DOT', at: [6, 4] }, w([6, 4], [10, 4]), { t: 'TERM', at: [10, 4], label: 'VCE' },
      ],
      adjust: [{ id: 'RB', min: 100, max: 100e3, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [9, 4], name: 'collector' }],
      goals: [
        { text: 'Weakest transistor, gain 40: the collector falls to 0.2 V or less', measure: { v: [10, 4] }, when: { Q1: 40 }, max: 0.2 },
        { text: 'Weakest transistor: at most 30 mW of heat', measure: { p: 'Q1' }, when: { Q1: 40 }, max: 0.03 },
        { text: 'The pin gives 5 to 10 mA, so the forced gain is 20 or less', measure: { i: 'RB' }, min: 5e-3, max: 10e-3 },
      ],
      solution: { RB: 560 },
      hint: 'Start with the lamp current. Then give the base a tenth to a twentieth of it.',
    },
    numeric({
      id: 'largest-load',
      reps: 2,
      vars: { vg: [3.3, 5], rb: [330, 470, 1000, 2200, 4700], g: [10, 20] },
      prompt: (v) => r`You find a finished board: a ${v.vg} V pin, a base resistor of ${si(v.rb, 'Ω')} and an NPN transistor. With a forced gain of ${v.g} and $V_{BE}$ = 0.8 V, what is the largest **load current** it can switch safely?`,
      answer: (v) => ((v.vg - 0.8) / v.rb) * v.g,
      unit: 'A',
      hint: 'This is the base resistor calculation backwards. Begin at the pin.',
      solution: (v) => r`Base current: (${v.vg} V − 0.8 V) / ${si(v.rb, 'Ω')} = ${si((v.vg - 0.8) / v.rb, 'A')}.

Load: ${v.g} × ${si((v.vg - 0.8) / v.rb, 'A')} = **${si(((v.vg - 0.8) / v.rb) * v.g, 'A')}**. The current limit of the transistor in its datasheet still applies.`,
    }),
    {
      id: 'measure-saturation',
      kind: 'build',
      prompt: 'Build an LED switch and measure the difference between saturated and half-on.',
      steps: [
        'Connect 5 V, a 330 Ω resistor, a red LED and the collector of a BC547B (or 2N3904) in series. The emitter goes to ground. Check the pin order in the datasheet: the two types are not the same.',
        'Drive the base from 5 V through 4.7 kΩ.',
        'Measure the base-emitter voltage, the collector-emitter voltage, and the voltage across the 330 Ω resistor.',
        'Calculate the collector current and the forced gain.',
        'Replace the 4.7 kΩ with 1 MΩ and measure again. Calculate the real current gain of your sample.',
        'Warm the transistor with your fingers and watch the collector-emitter voltage.',
      ],
      checks: [
        { ask: 'Collector-emitter voltage with 4.7 kΩ at the base', unit: 'V', min: 0.02, max: 0.3, low: 'Exactly 0 V: is the supply on? Or both probes are on the same row.', high: 'Between 0.3 and 2 V: collector and emitter are probably swapped, so the gain is very small. Near 3 to 5 V: the base gets no current.' },
        { ask: 'Voltage across the 330 Ω resistor with 4.7 kΩ at the base', unit: 'V', min: 2.4, max: 3.4, low: 'A blue or white LED needs about 3 V and leaves less for the resistor. 0 V means no current: the LED is backwards or the transistor is off.', high: 'About 5 V: the LED is shorted or bypassed by a wire.' },
        { ask: 'Current gain of your sample, from the readings with 1 MΩ', unit: '', min: 70, max: 700, low: 'Calculate the collector current from the 330 Ω resistor, the base current from 4.3 V / 1 MΩ. If the gain is still below 50, collector and emitter are swapped.', high: 'Did you use the real base current of about 4.3 µA? Touching the wires also adds hum and base current.' },
        {
          ask: 'With 1 MΩ, what did the collector-emitter voltage do when you warmed the transistor?',
          options: [
            { text: 'It fell a little', correct: true, why: 'The gain rises with temperature. More collector current flows, so the resistor and the LED take more of the supply.' },
            { text: 'It rose a little', why: 'That would mean less collector current. The gain of a silicon transistor rises when it gets warm. Measure again and keep your fingers off the metal legs.' },
            { text: 'It fell to 0 V at once', why: 'Your skin made a connection between supply and base. Touch only the plastic case.' },
          ],
        },
      ],
      expect: r`With 4.7 kΩ: about 0.7 V at the base, 0.05 to 0.2 V from collector to emitter, about 9 mA in the LED and 0.9 mA in the base. Forced gain about 10.

With 1 MΩ the base gets about 4.3 µA. A BC547B gives 0.9 to 2 mA, a 2N3904 often a little less, so the LED is dim and more than 2 V remain across the transistor. With warm fingers the current rises and this voltage falls.`,
    },
    {
      id: 'dead-switch',
      kind: 'fault',
      prompt: 'The pin gives 5 V, so the base should be near 0.7 V and the collector near 0.1 V. RL is the load, R2 keeps the transistor off while the pin floats. Something is broken. Measure the base and the collector first.',
      parts: [
        { t: 'V', a: [0, 5], b: [0, 9], value: 5, label: 'pin 5 V' }, { t: 'R', id: 'RB', a: [0, 5], b: [4, 5], value: 1000 }, { t: 'DOT', at: [4, 5] }, w([4, 5], [7, 5]),
        { t: 'R', a: [4, 5], b: [4, 9], value: 10e3, label: 'R2 10 kΩ' }, { t: 'NPN', id: 'Q1', at: [7, 5], value: 200, label: 'Q1' }, w([8, 6], [8, 9]), w([0, 9], [8, 9]), { t: 'GND', at: [4, 9] },
        { t: 'R', id: 'RL', a: [8, 0], b: [8, 4], value: 470 }, { t: 'VCC', at: [8, 0], value: 12 },
      ],
      faults: [
        { id: 'RB', how: 'open', why: 'The pin side of RB has 5 V, the base has 0 V. The transistor gets no base current, so it is off and the collector stays at 12 V.' },
        { id: 'Q1', how: 'open', why: 'The base is at about 4.5 V. A healthy base-emitter diode never allows more than about 0.8 V, so the transistor is dead inside. It cannot pull the collector down.' },
        { id: 'Q1', how: 'short', why: 'The collector is at exactly 0 V, but the base is at about 4.5 V instead of 0.7 V. The transistor has burned through from collector to emitter. The load would stay on even with the pin at 0 V.' },
        { id: 'RB', how: 'value', value: 47e3, why: 'The base is close to its normal voltage, but the collector is stuck far above 0 V. The transistor is only half-on and makes many times more heat than a saturated one: far too little base current arrives. Somebody fitted 47 kΩ instead of 1 kΩ.' },
      ],
      hint: 'A base at 0.7 V is healthy. Zero, or several volts, tells you on which side to search.',
    },
    numeric({
      id: 'hottest-point',
      vars: { v: [5, 12, 24], res: [47, 100, 220, 470] },
      prompt: (v) => r`A transistor switches a ${v.res} Ω load on ${v.v} V. While it goes from off to on it passes through all voltages in between. What is the **highest power** in the transistor on the way?`,
      answer: (v) => v.v ** 2 / (4 * v.res),
      unit: 'W',
      hint: 'You know this from maximum power transfer. At which transistor voltage do voltage and current give the largest product?',
      solution: (v) => r`The power is largest when the transistor and the load share the supply equally: ${v.v / 2} V each.

Current there: ${v.v / 2} V / ${v.res} Ω = ${si(v.v / 2 / v.res, 'A')}. P = ${v.v / 2} V × ${si(v.v / 2 / v.res, 'A')} = **${si(v.v ** 2 / (4 * v.res), 'W')}**.

Saturated at 0.2 V it is only about ${si((0.2 * (v.v - 0.2)) / v.res, 'W')}. So go through the middle quickly, and never stay there.`,
    }),
    {
      id: 'where-does-it-go',
      kind: 'tap',
      prompt: 'The relay was on. The pin has just gone to 0 V and the transistor has switched off. The current in the coil K1 cannot stop at once. Tap the part that it flows through now.',
      parts: [
        { t: 'VCC', at: [7, 0], label: '12 V' }, { t: 'L', id: 'K1', a: [7, 0], b: [7, 4], label: 'K1 coil' }, w([7, 0], [12, 0]), { t: 'D', id: 'D1', a: [12, 4], b: [12, 0], label: 'D1' }, w([7, 4], [12, 4]),
        { t: 'DOT', at: [7, 4] }, { t: 'NPN', id: 'Q1', at: [6, 5], label: 'Q1' }, { t: 'R', id: 'RB', a: [0, 5], b: [4, 5], label: 'RB' }, { t: 'DOT', at: [4, 5] }, w([4, 5], [6, 5]),
        { t: 'R', id: 'R2', a: [4, 5], b: [4, 9], label: 'R2' }, w([4, 9], [7, 9]), w([7, 6], [7, 9]), { t: 'TERM', at: [0, 5], label: 'pin' }, { t: 'GND', at: [7, 9] },
      ],
      answer: ['D1'],
      wrong: {
        Q1: 'Q1 is off. Without another path the coil would force its current through it anyway, with a spike of hundreds of volts, and destroy it.',
        K1: 'Of course it still flows in the coil. But a current needs a closed loop. Where does it go after the coil?',
        RB: 'RB only carries the small base current. It has no connection to the collector.',
        R2: 'R2 only pulls the base to 0 V. It has no connection to the coil.',
      },
      hint: 'The coil keeps pushing its current downwards. Which way leads from its lower end back to its upper end?',
      why: 'The coil pushes its lower end above 12 V until D1 conducts, at about 12.7 V. The current circles through coil and diode and fades within some milliseconds. While the relay is on, D1 is reverse biased and does nothing.',
    },
    {
      id: 'relay-diode',
      kind: 'choice',
      prompt: 'A new relay board has this fault: when the pin goes high, the relay does not click and the transistor becomes very hot at once. The relay coil alone works on 12 V. What is wrong?',
      options: [
        { text: 'The flyback diode is fitted backwards', correct: true, why: 'It then conducts from 12 V straight to the collector. The coil gets only about 0.8 V and the transistor gets a near short-circuit.' },
        { text: 'The flyback diode is missing on this board', why: 'Without the diode the relay still clicks. The damage comes at switch-off, from the voltage spike of the coil.' },
        { text: 'The base resistor is ten times too large', why: 'The transistor would be half-on at most and warm slowly. The relay might not click, but the current stays small.' },
        { text: 'The emitter is not connected to ground', why: 'Then no current could flow. The relay would not click, but the transistor would stay cold.' },
      ],
      hint: 'Very hot at once means a large current. Which path from 12 V avoids the coil?',
    },
    {
      id: 'relay-driver',
      kind: 'wire',
      prompt: 'Draw a relay driver from memory. The test generator moves the pin from 0 V to 5 V and back, 100 times per second. The relay coil (0.2 H, 270 Ω) is already on the 12 V supply. Choose RB too. The scope shows the lower end of the coil.',
      fixed: [
        { t: 'AC', id: 'VS', a: [0, 4], b: [0, 7], value: 2.5, freq: 100, label: '±2.5 V' }, { t: 'V', id: 'VO', a: [0, 7], b: [0, 10], value: 2.5, label: '2.5 V' }, { t: 'R', id: 'RP', a: [0, 4], b: [4, 4], value: 25, label: 'inside the pin 25 Ω' }, { t: 'TERM', at: [4, 4], label: 'pin' },
        { t: 'VCC', at: [8, 0], value: 12 }, { t: 'L', id: 'K1', a: [8, 0], b: [8, 3], value: 0.2, label: 'coil' }, { t: 'R', id: 'RK', a: [8, 3], b: [8, 6], value: 270 }, { t: 'TERM', at: [8, 6], label: 'coil −' },
        w([0, 10], [8, 10]), { t: 'GND', at: [4, 10] },
      ],
      palette: [{ t: 'NPN', id: 'Q1', value: 100 }, { t: 'R', id: 'RB' }, { t: 'D', id: 'D1', value: 0.7 }],
      analysis: { type: 'transient', stop: 0.03 },
      probes: [{ at: [8, 6], name: 'coil −' }],
      goals: [
        { text: 'Weak transistor, gain 40: the coil still gets at least 38 mA at some moment', measure: { i: 'K1' }, when: { Q1: 40 }, stat: 'max', min: 0.038 },
        { text: 'The transistor pulls the coil down to 0.3 V or less', measure: { v: [8, 6] }, stat: 'min', max: 0.3 },
        { text: 'The switch-off spike stays below 13.5 V', measure: { v: [8, 6] }, stat: 'max', max: 13.5 },
        { text: 'The pin gives at most 10 mA', measure: { i: 'RP' }, stat: 'max', max: 0.01 },
      ],
      solution: [
        { t: 'NPN', id: 'Q1', at: [7, 7], value: 100 }, w([8, 8], [8, 10]), { t: 'R', id: 'RB', a: [4, 4], b: [4, 7], value: 1000 }, w([4, 7], [7, 7]),
        { t: 'D', id: 'D1', a: [12, 6], b: [12, 0], value: 0.7 }, w([8, 6], [12, 6]), w([8, 0], [12, 0]),
      ],
      hint: 'The transistor goes between the lower end of the coil and ground. The diode goes across the whole coil, coil resistance included, and must not conduct while the relay is on.',
    },
    {
      id: 'switch-the-plus',
      kind: 'circuit',
      prompt: 'Sometimes the load must stay connected to ground, and you switch the plus. A 3.3 V pin cannot drive the PNP Q2 on 12 V directly, so the small NPN Q1 pulls its base down through R2. R3 keeps Q2 off. Choose R1 and R2.',
      parts: [
        { t: 'V', id: 'VG', a: [0, 8], b: [0, 12], value: 3.3, label: 'pin 3.3 V' }, { t: 'R', id: 'R1', a: [0, 8], b: [4, 8], value: 47e3 }, { t: 'NPN', id: 'Q1', at: [4, 8], value: 200 },
        w([5, 9], [5, 12]), w([5, 7], [5, 4]), { t: 'R', id: 'R2', a: [5, 4], b: [9, 4], value: 47e3 }, w([9, 4], [12, 4]), { t: 'DOT', at: [9, 4] },
        { t: 'R', id: 'R3', a: [9, 0], b: [9, 4], value: 10e3 }, w([9, 0], [13, 0]), { t: 'VCC', at: [13, 0], value: 12 }, w([13, 0], [13, 3]), { t: 'PNP', id: 'Q2', at: [12, 4], value: 150 },
        w([13, 5], [13, 8]), { t: 'R', id: 'RL', a: [13, 8], b: [13, 12], value: 120 }, { t: 'DOT', at: [13, 7] }, w([13, 7], [16, 7]), { t: 'TERM', at: [16, 7], label: 'load' },
        w([0, 12], [13, 12]), { t: 'GND', at: [5, 12] },
      ],
      adjust: [{ id: 'R1', min: 330, max: 100e3, e12: true }, { id: 'R2', min: 100, max: 100e3, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [15, 7], name: 'load' }, { at: [5, 5], name: 'Q1' }],
      goals: [
        { text: 'Pin high, weak transistors (Q1 gain 100, Q2 gain 40): at least 11.7 V at the load', measure: { v: [16, 7] }, when: { Q1: 100, Q2: 40 }, min: 11.7 },
        { text: 'Pin low: the load gets less than 50 mV', measure: { v: [16, 7] }, when: { VG: 0 }, max: 0.05 },
        { text: 'The pin gives 0.3 to 1 mA: enough to saturate Q1 safely, not too much for the pin', measure: { i: 'R1' }, min: 0.3e-3, max: 1e-3 },
        { text: 'At most 125 mW in R2, half of the rating of a normal resistor', measure: { p: 'R2' }, max: 0.125 },
      ],
      solution: { R1: 4700, R2: 1500 },
      hint: 'Start at the load and work backwards: load current, base current of Q2, then R2. The collector current of Q1 is the current in R2.',
    },
    {
      id: 'design-order',
      kind: 'order',
      prompt: 'Put the design of a transistor switch in a sensible order.',
      steps: [
        'Find the load current, and the voltage that the transistor must block',
        'Choose a transistor whose current and voltage limits are above both, with margin',
        'Divide the load current by a forced gain of 10 to 20 to get the base current',
        'Check that the pin may deliver this base current, before you calculate a resistor for it',
        'Calculate the base resistor from pin voltage, 0.8 V and base current',
        'Take the nearest standard value and check saturation and heat again with it',
      ],
      why: 'The load decides everything, so you start there. The transistor must be known before the base current, because its datasheet says which forced gain is guaranteed. If the pin cannot deliver the current, you go back and take another transistor or a MOSFET. A resistor calculated first would only be a guess.',
    },
    {
      id: 'choose-relay-driver',
      kind: 'choice',
      prompt: 'A 3.3 V pin may deliver at most 8 mA. It must switch a 12 V relay that draws 120 mA. A diode across the coil is already there. Which transistor and base resistor do you choose?',
      options: [
        { text: 'P2N2222A with 330 Ω', correct: true, why: 'About 7 mA of base current, inside the pin limit. The datasheet promises a gain of 50 even at 150 mA and 1 V, so a forced gain of 16 saturates it.' },
        { text: 'BC547B with 330 Ω', why: 'The base current is fine, but this part is limited to 100 mA of collector current. The relay needs 120 mA.' },
        { text: '2N3904 with 100 Ω', why: 'The pin would have to give about 24 mA, three times its limit. The transistor may work, the pin will not.' },
        { text: 'P2N2222A with 10 kΩ', why: 'Only 0.25 mA reaches the base. At a gain of 100 that is 25 mA. The relay will not pull in.' },
      ],
      hint: 'Check three limits for each option: collector current, pin current, and whether the transistor saturates.',
    },
  ],
} satisfies Lesson as Lesson

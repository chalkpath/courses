import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const parallel = (a: number, b: number) => a * b / (a + b)

const lesson: Lesson = {
  id: 'schematic-capture',
  title: 'Schematic capture in KiCad',
  goal: 'After this you can draw a clean schematic in KiCad, pass the electrical rules check for the right reasons, and hand it over to layout.',
  videos: [
    { id: '3NSjzMN1xyc', focus: 'The whole KiCad 10 path on one board; for this lesson watch the first 13 minutes: project, symbols, wires and labels.' },
    { id: 'u2fQmnCFES0', focus: 'Habits that keep a schematic readable: sheets, the three label types, net names, power flags and annotation.' },
    { id: 'O-zNn5k5Bn4', optional: true, focus: 'A complete microcontroller schematic drawn step by step in KiCad 9; the workflow is the same in version 10.' },
    { id: '0Q6gU7-QqUg', optional: true, focus: 'A slower first tour of the schematic editor, if the KiCad 10 video goes too fast.' },
  ],
  notes: r`A schematic is two things: a drawing for people, and a **netlist** for the computer. A *net* is a set of pins that are joined. The layout tool only sees nets, so a wire that looks joined but is not will become a missing track.

Use the current stable version (KiCad 10 at the time of writing). It opens older projects, but older versions cannot open yours.

| Label | Joins nets |
|---|---|
| Local | inside one sheet |
| Hierarchical | from a sheet to its parent, through a sheet pin |
| Global | in every sheet of the project |
| Power symbol (GND, +3V3) | in every sheet |

**ERC** (electrical rules check) compares pin types: output against output, input with no driver, pin left open. It knows nothing about values. A 10 Ω pull-up passes ERC.

### Reading order
Inputs on the left, outputs on the right, high voltage on top, ground at the bottom. One function per block. Draw each decoupling capacitor beside the pin it serves, and write design numbers on the sheet: "LED 3 mA", "I²C address 0x44".

**Rule of thumb:** give every important net a name. "MOTOR_PWM" in the layout tells you what to protect. "Net-(U3-Pad14)" tells you nothing.

**Common mistake:** silencing an ERC message with "exclude" before you understand it. Each one needs either a fix or a written reason.`,
  exercises: [
    {
      id: 'flow', kind: 'order',
      prompt: 'Put the work on a new board in the order that causes the least rework.',
      steps: [
        'Sketch the block diagram, with every connector and supply voltage',
        'Place the symbols and give each one a value',
        'Join the pins with wires and name the important nets',
        'Assign a footprint and a real part number to every symbol',
        'Run ERC on the complete schematic, footprints included, until each message is fixed or has a written reason',
        'Run "Update PCB from Schematic" and start the placement',
      ],
      why: 'Blocks come first because moving a function on paper costs seconds. ERC is the gate before layout: an error found there takes a minute, and the same error found on a soldered board takes a week.',
    },
    {
      id: 'label-scope', kind: 'choice',
      prompt: 'The microcontroller is on sheet 1 and the sensor on sheet 2. Both sheets have a wire with a **local** label `SDA`. The names match exactly. What will the board have?',
      options: [
        { text: 'Two separate nets, because a local label stops at the edge of its sheet', correct: true, why: 'Right. The full net names even show it: each local net carries the path of its own sheet. Use a hierarchical or a global label to cross.' },
        { text: 'One net, because KiCad joins all the labels that have the same text', why: 'That is how global labels and power symbols work. Local labels join only inside one sheet, so that two copies of a sheet do not short together.' },
        { text: 'One net, but only after the symbols of both sheets are annotated', why: 'Annotation gives parts their numbers (R1, R2). It never changes which pins are joined.' },
        { text: 'No nets at all, because a label needs a wire drawn between both sheets', why: 'Labels exist to replace drawn wires. Each label does work, inside its own sheet.' },
      ],
    },
    {
      id: 'crossing-wires', kind: 'tap',
      prompt: 'Read this drawing the way the netlist does. Which resistor is **not** connected to 3.3 V?',
      parts: [
        { t: 'VCC', at: [1, 3], label: '3.3 V' }, { t: 'W', a: [1, 3], b: [12, 3] },
        { t: 'R', id: 'R1', a: [4, 3], b: [4, 6], value: 4700 }, { t: 'DOT', at: [4, 3] }, { t: 'GND', at: [4, 6] },
        { t: 'TERM', at: [8, 1], label: 'TP1' }, { t: 'W', a: [8, 1], b: [8, 5] }, { t: 'R', id: 'R2', a: [8, 5], b: [8, 8], value: 10000 }, { t: 'GND', at: [8, 8] },
        { t: 'R', id: 'R3', a: [12, 3], b: [12, 6], value: 2200 }, { t: 'GND', at: [12, 6] },
      ],
      answer: ['R2'],
      hint: 'Look for the junction dots.',
      why: 'The vertical wire of R2 crosses the 3.3 V wire without a dot, so they are two different nets. R2 goes only to the test point TP1. KiCad adds the dot by itself when a wire *ends* on another one. Because a missing dot is easy to overlook, many teams never draw four-way crossings that are joined.',
      wrong: { R1: 'There is a dot where R1 meets the 3.3 V wire. They are joined.', R3: 'The 3.3 V wire ends at the pin of R3. An end on a pin is a connection.' },
    },
    {
      id: 'power-flag', kind: 'choice',
      prompt: '5 V enters the board through a two-pin connector and feeds a regulator. The wiring is correct. ERC says: "Input Power pin not driven by any Output Power pins". What is the right response?',
      options: [
        { text: 'Put a PWR_FLAG on the 5 V net, to state that power enters there', correct: true, why: 'Connector pins have the type "passive", so ERC cannot know that they bring power. The flag supplies that fact and the check stays useful. The ground net usually needs one too.' },
        { text: 'Change the regulator input pin from "power input" to "passive"', why: 'This hides the message and also switches off the check for every later board that uses this symbol.' },
        { text: 'Exclude the message, since the wiring has been checked by eye', why: 'It works today. But if somebody deletes the connector later, ERC will stay silent about a net with no source.' },
        { text: 'Add a second regulator output to the net so that something drives it', why: 'Two outputs on one net is a real electrical conflict. The message asks for information, not for another source.' },
      ],
    },
    {
      id: 'review-values', kind: 'tap',
      prompt: 'A small board has just passed ERC with 0 errors. A chip on the I²C bus sends a 0 by connecting the line to ground, and it can carry at most 3 mA. Which part has a value that stops the board from working?',
      parts: [
        { t: 'VCC', at: [1, 0], label: '3.3 V' }, { t: 'R', id: 'R1', a: [1, 0], b: [1, 3], value: 4700 }, { t: 'W', a: [1, 3], b: [3, 3] }, { t: 'TERM', at: [3, 3], label: 'SDA' },
        { t: 'VCC', at: [6, 0], label: '3.3 V' }, { t: 'R', id: 'R2', a: [6, 0], b: [6, 3], value: 47 }, { t: 'W', a: [6, 3], b: [8, 3] }, { t: 'TERM', at: [8, 3], label: 'SCL' },
        { t: 'VCC', at: [11, 0], label: '3.3 V' }, { t: 'R', id: 'R3', a: [11, 0], b: [11, 3], value: 10000 }, { t: 'C', id: 'C1', a: [11, 3], b: [11, 6], value: 100e-9 }, { t: 'GND', at: [11, 6] },
        { t: 'W', a: [11, 3], b: [13, 3] }, { t: 'DOT', at: [11, 3] }, { t: 'TERM', at: [13, 3], label: 'NRST' },
        { t: 'VCC', at: [16, 0], label: '3.3 V' }, { t: 'R', id: 'R4', a: [16, 0], b: [16, 3], value: 1000 }, { t: 'LED', id: 'D1', a: [16, 3], b: [16, 6], value: 2 }, { t: 'GND', at: [16, 6] },
      ],
      answer: ['R2'],
      hint: 'Calculate the current in each pull-up when a chip pulls its line to 0.4 V.',
      why: 'With 47 Ω the chip would have to sink (3.3 − 0.4) V / 47 Ω = 62 mA, about twenty times too much. SCL never reaches a valid low. Somebody typed 47 and forgot the "k". ERC compares pin types and never looks at values, so only a person can find this.',
      wrong: {
        R1: '4.7 kΩ gives 2.9 V / 4.7 kΩ = 0.62 mA. That is a normal pull-up.', R3: '10 kΩ is a usual reset pull-up.', C1: '100 nF with 10 kΩ keeps the chip in reset for about 1 ms at power-up. That is wanted.',
        R4: 'It gives the LED (3.3 − 2) V / 1 kΩ = 1.3 mA, enough for an indicator.', D1: 'The LED points from 3.3 V to ground, so it can light.',
      },
    },
    numeric({
      id: 'double-pullup',
      hint: 'When a chip pulls SDA low, both resistors feed current into that one pin.',
      vars: { r1: [2200], r2: [1500, 2200, 4700] },
      prompt: v => r`A review finds an I²C pull-up on two sheets: R1 = ${si(v.r1, 'Ω')} beside the microcontroller and R2 = ${si(v.r2, 'Ω')} beside the sensor. The supply is 3.3 V. How much current must a chip sink to hold SDA at 0.4 V?`,
      schematic: v => [
        { t: 'VCC', at: [2, 0], label: '3.3 V' }, { t: 'R', a: [2, 0], b: [2, 3], label: `R1 ${si(v.r1, 'Ω')}` },
        { t: 'VCC', at: [7, 0], label: '3.3 V' }, { t: 'R', a: [7, 0], b: [7, 3], label: `R2 ${si(v.r2, 'Ω')}` },
        { t: 'W', a: [2, 3], b: [10, 3] }, { t: 'DOT', at: [7, 3] }, { t: 'TERM', at: [10, 3], label: 'SDA' },
      ],
      answer: v => 2.9 / parallel(v.r1, v.r2),
      unit: 'A',
      solution: v => r`Both resistors go from 3.3 V to the same net, so they are in parallel.

$R = \dfrac{R_1 R_2}{R_1 + R_2}$ = ${si(parallel(v.r1, v.r2), 'Ω')}

$I = \dfrac{V_{CC} - V_{OL}}{R}$ = (3.3 − 0.4) V / ${si(parallel(v.r1, v.r2), 'Ω')} = **${si(2.9 / parallel(v.r1, v.r2), 'A')}**

A standard I²C output is specified to sink 3 mA at 0.4 V, so this bus is ${2.9 / parallel(v.r1, v.r2) > 0.003 ? '**over** the limit' : 'inside the limit, but with less margin than either sheet shows'}. ERC says nothing about it. Keep one pair of pull-ups per bus and mark the other "do not populate".`,
    }),
    {
      id: 'pullup-window', kind: 'circuit',
      prompt: 'Choose the I²C pull-up R1. S1 is the output of a chip: closed means it sends a 0. C1 is the capacitance of the tracks and pins. When S1 opens, only R1 can lift the line. The plot starts at that moment, with the line at 0 V. For 400 kHz the line must be high in time, and the chip may carry at most 3 mA.',
      parts: [
        { t: 'VCC', id: 'V1', at: [3, 0], value: 3.3 }, { t: 'R', id: 'R1', a: [3, 0], b: [3, 3], value: 10000 }, { t: 'W', a: [3, 3], b: [11, 3] },
        { t: 'C', id: 'C1', a: [7, 3], b: [7, 6], value: 200e-12 }, { t: 'GND', at: [7, 6] }, { t: 'DOT', at: [7, 3] },
        { t: 'SW', id: 'S1', a: [11, 3], b: [11, 6] }, { t: 'GND', at: [11, 6] },
      ],
      analysis: { type: 'transient', stop: 420e-9 }, probes: [{ at: [7, 3], name: 'SDA' }],
      adjust: [{ id: 'R1', min: 100, max: 47000, e12: true }],
      goals: [
        { text: 'SDA has passed 2.31 V (70 % of 3.3 V) after 0.42 µs', measure: { v: [7, 3] }, stat: 'last', when: { S1: false }, min: 2.31 },
        { text: 'Current through R1 while the chip sends a 0, at most 3 mA', measure: { i: 'R1' }, stat: 'last', when: { S1: true }, max: 0.003 },
      ],
      solution: { R1: 1500 },
      hint: 'One goal sets the largest value and the other one the smallest. Calculate the smallest first.',
    },
    {
      id: 'erc-or-human', kind: 'match',
      prompt: 'Five mistakes are hidden in a finished design. Match each one to what finds it first.',
      pairs: [
        ['An input pin was left without a wire', 'ERC: pin not connected'],
        ['Two push-pull outputs share one net', 'ERC: conflict between output pins'],
        ['5 V enters through a passive connector pin', 'ERC: power input not driven'],
        ['R7 says 10 Ω, and 10 kΩ was meant', 'A person who reads the values'],
        ['Two nets lie 0.05 mm apart on the board', 'DRC in the layout tool'],
      ],
      why: 'ERC knows the type of each pin. DRC knows distances and widths. Neither of them knows what the circuit is for. That is why a review by a person comes after both tools are clean.',
    },
    numeric({
      id: 'feedback', reps: 3,
      hint: 'The regulator moves its output until the middle of the divider equals the reference voltage.',
      vars: { vout: [1.2, 1.8, 2.5, 3.3, 5], r2: [10000, 15000, 22000] },
      prompt: v => r`A buck converter holds its FB pin at 0.8 V. You want ${si(v.vout, 'V')} at the output and you chose R2 = ${si(v.r2, 'Ω')}. Which exact value of R1 goes on the schematic, before you round to a real part?`,
      schematic: v => [
        { t: 'TERM', at: [1, 0], label: `Vout ${si(v.vout, 'V')}` }, { t: 'W', a: [1, 0], b: [4, 0] },
        { t: 'R', a: [4, 0], b: [4, 3], label: 'R1 = ?' }, { t: 'R', a: [4, 3], b: [4, 6], label: `R2 ${si(v.r2, 'Ω')}` },
        { t: 'DOT', at: [4, 3] }, { t: 'W', a: [4, 3], b: [8, 3] }, { t: 'TERM', at: [8, 3], label: 'FB 0.8 V' }, { t: 'GND', at: [4, 6] },
      ],
      answer: v => v.r2 * (v.vout / 0.8 - 1),
      unit: 'Ω',
      solution: v => r`The current in R2 is $I = V_{FB}/R_2$ = 0.8 V / ${si(v.r2, 'Ω')} = ${si(0.8 / v.r2, 'A')}. The same current flows in R1, which has $V_{out} - V_{FB}$ = ${si(v.vout - 0.8, 'V')} across it.

$R_1 = R_2\left(\dfrac{V_{out}}{V_{FB}} - 1\right)$ = **${si(v.r2 * (v.vout / 0.8 - 1), 'Ω')}**

Then take the nearest 1 % value and calculate the output again with it. Write the result on the sheet beside the divider.`,
    }),
    {
      id: 'gate-pulldown', kind: 'wire',
      prompt: r`This motor switch passes ERC, but the motor twitches each time the board powers up. S1 is the microcontroller pin: **open** during reset, because the pin is then an input, and closed when the firmware drives it high. RLK is not a part on the board. It stands for the tiny leakage from the 12 V copper to the gate. Add what is missing, so that the motor is off during reset and still runs when the pin is high.`,
      fixed: [
        { t: 'V', id: 'PIN', a: [0, 6], b: [0, 9], value: 3.3 }, { t: 'GND', at: [0, 9] }, { t: 'SW', id: 'S1', a: [0, 6], b: [3, 6] },
        { t: 'R', id: 'RG', a: [3, 6], b: [6, 6], value: 100 }, { t: 'W', a: [6, 6], b: [11, 6] },
        { t: 'VCC', id: 'V12', at: [8, 2], value: 12 }, { t: 'R', id: 'RLK', a: [8, 2], b: [8, 5], value: 10e6 }, { t: 'W', a: [8, 5], b: [8, 6] },
        { t: 'NMOS', id: 'Q1', at: [11, 6], value: 1.05, k: 30 }, { t: 'GND', at: [12, 7] },
        { t: 'M', id: 'M1', a: [12, 2], b: [12, 5], value: 24 }, { t: 'W', a: [8, 2], b: [15, 2] },
        { t: 'W', a: [12, 5], b: [15, 5] }, { t: 'D', id: 'D1', a: [15, 5], b: [15, 2], value: 0.7 },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'C', id: 'C1', value: 100e-9 }],
      analysis: { type: 'dc' }, probes: [{ at: [8, 6], name: 'gate' }],
      goals: [
        { text: 'Motor current during reset (S1 open), at most 1 mA', measure: { i: 'M1' }, when: { S1: false }, max: 0.001 },
        { text: 'Motor current with the pin high, at least 0.4 A', measure: { i: 'M1' }, when: { S1: true }, min: 0.4 },
        { text: 'Gate voltage with the pin high, at least 3.1 V', measure: { v: [8, 6] }, when: { S1: true }, min: 3.1 },
        { text: 'Current of the pin (negative, it flows out), at most 1 mA', measure: { i: 'PIN' }, when: { S1: true }, min: -0.001 },
      ],
      solution: [{ t: 'R', id: 'R1', a: [6, 6], b: [6, 9], value: 100000 }, { t: 'GND', at: [6, 9] }],
      hint: 'With S1 open, what decides the voltage of the gate? Give it a path to the level that means "off".',
    },
    numeric({
      id: 'feedback-check',
      hint: 'The same current flows in both resistors. Find it from the 0.8 V across R2.',
      vars: { r1: [27000, 33000, 47000, 56000], r2: [10000, 15000, 18000] },
      prompt: v => r`You check the schematic of a colleague. The FB pin holds 0.8 V. The divider has R1 = ${si(v.r1, 'Ω')} on top and R2 = ${si(v.r2, 'Ω')} to ground. Nobody wrote the output voltage on the sheet. What is it?`,
      answer: v => 0.8 * (1 + v.r1 / v.r2),
      unit: 'V',
      tolerance: 0.01,
      solution: v => r`Current in R2: 0.8 V / ${si(v.r2, 'Ω')} = ${si(0.8 / v.r2, 'A')}. It also flows in R1.

$V_{out} = V_{FB}\left(1 + \dfrac{R_1}{R_2}\right)$ = 0.8 × (1 + ${(v.r1 / v.r2).toFixed(3)}) = **${si(0.8 * (1 + v.r1 / v.r2), 'V')}**

Compare this with the voltage each chip on the rail accepts. One wrong resistor is enough to put 5 V on a 3.3 V part, and ERC will not say a word.`,
    }),
    {
      id: 'first-schematic', kind: 'build',
      prompt: 'Draw the schematic of the module project in KiCad: USB-C power input, 3.3 V regulator, small microcontroller, I²C sensor, button, LED and debug connector.',
      steps: [
        'Create a project and set the title block: name, revision A, date.',
        'Place the USB-C receptacle. Add one 5.1 kΩ resistor from CC1 to GND and another from CC2 to GND.',
        'Add the regulator with the input and output capacitors that its datasheet asks for.',
        'Add the microcontroller with one 100 nF per supply pin, the reset circuit from its datasheet and a debug connector (3V3, SWDIO, SWCLK, NRST, GND).',
        'Add the sensor, one pair of 4.7 kΩ pull-ups, the button and the LED. Name every signal net.',
        'Add power flags where power enters. Run ERC and handle each message.',
        'Export the schematic as PDF. Read it the next day as if someone else drew it.',
      ],
      checks: [
        { ask: 'How many ERC messages are left **without** a fix or a written reason?', unit: '', min: 0, max: 0.5, low: 'A count cannot be negative.', high: 'Take them one by one. Double-click a message and KiCad shows the pin. A missing power flag is the usual first one.' },
        { ask: 'Your LED drops 2 V and has 1 kΩ in series, from 3.3 V. Which current did you write beside it?', unit: 'A', min: 0.00125, max: 0.00135, low: 'The resistor sees 3.3 V minus the 2 V of the LED. Check that you divided by 1 kΩ and typed mA.', high: 'Did you put the full 3.3 V across the resistor? The LED takes 2 V of it.' },
        {
          ask: 'How are CC1 and CC2 of the USB-C connector wired on your sheet?', options: [
            { text: 'Each one has its own 5.1 kΩ to ground', correct: true, why: 'Only one of the two pins is used, depending on which way the plug is turned. Each needs its own resistor.' },
            { text: 'They are joined and share one 5.1 kΩ', why: 'With some cables the source then sees a wrong resistance and gives no power.' },
            { text: 'Each one has 5.1 kΩ up to 5 V', why: 'A device that takes power must pull these pins down. Without this the source never switches on its 5 V.' },
          ],
        },
      ],
      expect: 'ERC shows 0 errors and 0 warnings, or each remaining one has a written reason. In the PDF you can put a finger on every supply pin and find its capacitor. Typical first-time findings: CC1 and CC2 share one resistor (then some USB-C cables give no power), an unused input is left open, or the regulator output capacitor is smaller than the datasheet minimum. With a 1 kΩ resistor and a 2 V LED the LED current is 1.3 mA, which is enough for an indicator.',
    },
  ],
}

export default lesson

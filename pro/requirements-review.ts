import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const rss = (v: { a: number; b: number; c: number }) => Math.hypot(v.a, v.b, v.c)
const iin = (v: { i3: number; i5: number }) => (v.i3 + v.i5) * 5 / 0.85 / 24
const vadc = (r2: number) => 28.8 * r2 * 1.01 / (r2 * 1.01 + 99000)

const lesson: Lesson = {
  id: 'requirements-review',
  title: 'Requirements, block diagrams and design review',
  goal: 'After this you can turn a wish into testable requirements, split it into blocks with budgets, and run a design review.',
  videos: [
    { id: 'Iblo2Il-pOA', focus: 'What makes a requirement valid, and how requirements form a hierarchy.' },
    { id: 'rLDqQ2L_mUQ', focus: 'A real path from aims to requirements, block diagram and parts; watch the first 11 minutes for this lesson.' },
    { id: 'FztXQ2UwllQ', focus: 'What to look for in a schematic review and in a layout review.' },
    { id: '6jEcD-wXHvI', optional: true, focus: 'Thirty steps of a real board project, most of them outside schematic and layout.' },
    { id: 'DZdDwuMvvD0', optional: true, focus: 'Scope, requirements, part choice and power rails of an embedded device, built up step by step.' },
  ],
  notes: r`A **requirement** says *what* the product must do, with a number, a condition and a way to verify it. It does not say *how*.

> R-07: The controller shall hold the motor speed within ±2 % of the set point, from 500 to 3000 rpm, with a load of 0 to 0.1 N·m, at 10 to 40 °C. *Verify: test T-07.*

"Fast", "robust" and "user-friendly" are wishes. Ask "how would I measure that?" until a number appears.

**Block diagram:** one box per function. Write voltage and current on each arrow. Then make **budgets**: power, error, cost, size.

- Power through a converter: $P_{in} = P_{out}/\eta$, with efficiency $\eta$.
- Independent errors: the worst case is the sum. The likely total is the root of the sum of squares (**RSS**), $e = \sqrt{e_1^2+e_2^2+\dots}$

### Review checklist
| Area | Ask |
|---|---|
| Limits | Is every part inside its ratings, with margin, at maximum input? |
| Power | Is every supply pin fed and decoupled? What is the start-up order? |
| States | What do outputs do at reset, and with no firmware? |
| Interfaces | Do logic levels, pin order and connector direction match? |
| Faults | Reverse polarity, short, cable pulled out? |
| Test | Can I measure each rail and program it? |

Review at three gates: requirements, schematic, layout. The author explains, the others ask, and one person writes every action with a name and a date.

**Common mistake:** a review where everybody nods.`,
  exercises: [
    {
      id: 'good-requirement', kind: 'choice',
      prompt: 'Which sentence is a usable requirement for a motor controller?',
      options: [
        { text: 'The output shall turn off within 10 ms after the stop input opens', correct: true, why: 'It has a number, a clear start event, and a scope can verify it. It leaves the solution open.' },
        { text: 'The controller shall react very quickly when the user stops it', why: '"Very quickly" cannot pass or fail a test. Two people will imagine two different times.' },
        { text: 'The controller shall use an STM32G431 with a 170 MHz clock', why: 'This is a solution. It may be a good choice, but it does not say what the user needs, and it blocks better options.' },
        { text: 'The controller shall never fail during its complete lifetime', why: 'No test can prove "never", and no product can meet it. State a failure rate, a lifetime and the safe reaction to a fault.' },
      ],
    },
    {
      id: 'project-flow', kind: 'order',
      prompt: 'Order the stages of a small hardware project so that mistakes are found while they are cheap.',
      steps: [
        'Write numbered requirements, each with a verification method',
        'Draw the block diagram with power and error budgets',
        'Test the riskiest block on an evaluation board',
        'Capture the schematic and hold the schematic review',
        'Lay out the board and hold the layout review',
        'Bring up the prototype with a written log',
        'Verify every requirement and write the test report',
      ],
      why: 'The risky block is tested before the schematic, because a bad surprise there can change the whole architecture. Verification closes the loop: every requirement ends as passed, failed or changed by agreement.',
    },
    numeric({
      id: 'power-budget',
      hint: 'The linear regulator passes the current of the 3.3 V rail straight to the 5 V rail. Work from the loads back to the input.',
      vars: { i3: [0.15, 0.3], i5: [0.2, 0.5] },
      prompt: v => r`A 24 V input feeds a 5 V buck converter with 85 % efficiency. The 5 V rail supplies ${si(v.i5, 'A')} of loads, and also a **linear** 3.3 V regulator with ${si(v.i3, 'A')} of load. How much current does the board take from 24 V?`,
      answer: iin,
      unit: 'A',
      tolerance: 0.03,
      solution: v => r`Current on the 5 V rail: ${si(v.i5, 'A')} + ${si(v.i3, 'A')} = ${si(v.i5 + v.i3, 'A')} (a linear regulator takes in what it gives out)

Power out of the buck: 5 V × ${si(v.i5 + v.i3, 'A')} = ${si(5 * (v.i5 + v.i3), 'W')}

Power in: ${si(5 * (v.i5 + v.i3), 'W')} / 0.85 = ${si(5 * (v.i5 + v.i3) / 0.85, 'W')}

Current: that power / 24 V = **${si(iin(v), 'A')}**

The linear regulator turns 1.7 V × ${si(v.i3, 'A')} = ${si(1.7 * v.i3, 'W')} into heat. The budget shows this before the board gets hot.`,
    }),
    numeric({
      id: 'error-budget',
      hint: 'Square each error, add them, take the root.',
      vars: { a: [1, 2], b: [0.5, 1], c: [0.3, 1.5] },
      prompt: v => r`A current measurement has three independent errors: shunt resistor ${v.a} %, amplifier gain ${v.b} %, ADC reference ${v.c} %. What is the RSS total, in percent?`,
      answer: rss,
      unit: '%',
      tolerance: 0.03,
      solution: v => r`$e = \sqrt{${v.a}^2 + ${v.b}^2 + ${v.c}^2}$ = √${(v.a ** 2 + v.b ** 2 + v.c ** 2).toFixed(2)} = **${rss(v).toFixed(2)} %**

The worst case is the plain sum, ${(v.a + v.b + v.c).toFixed(1)} %. Use the sum for safety limits, and RSS for "what will most units do".

To improve the result, attack the largest term first. Halving the smallest one changes almost nothing.`,
    }),
    {
      id: 'ratings-review', kind: 'tap',
      prompt: 'You review the power page of a controller on a 24 V battery bus. While the battery is charging, the bus reaches **28.8 V**. The size and rating of each part is written beside it. A 0402 resistor is rated for 63 mW. Tap the **two** parts that must be changed.',
      parts: [
        { t: 'TERM', at: [0, 0], label: 'bus' }, { t: 'W', a: [0, 0], b: [13, 0] },
        { t: 'C', id: 'C1', a: [2, 0], b: [2, 3], label: 'C1 25 V' }, { t: 'GND', at: [2, 3] }, { t: 'C', id: 'C2', a: [6, 0], b: [6, 3], label: 'C2 50 V' }, { t: 'GND', at: [6, 3] },
        { t: 'R', id: 'R4', a: [10, 0], b: [10, 3], label: 'R4 1 kΩ 0402' }, { t: 'LED', id: 'D1', a: [10, 3], b: [10, 6], label: 'D1' }, { t: 'GND', at: [10, 6] },
        { t: 'R', a: [13, 0], b: [16, 0], label: '3.3 V buck' }, { t: 'W', a: [16, 0], b: [20, 0] }, { t: 'C', id: 'C3', a: [18, 0], b: [18, 3], label: 'C3 6.3 V' }, { t: 'GND', at: [18, 3] }, { t: 'TERM', at: [20, 0], label: '3.3 V' },
        { t: 'DOT', at: [2, 0] }, { t: 'DOT', at: [6, 0] }, { t: 'DOT', at: [10, 0] }, { t: 'DOT', at: [18, 0] },
      ],
      answer: ['C1', 'R4'],
      hint: 'Compare each voltage with its rating. Then calculate the heat in the resistor of the LED.',
      why: 'C1 sees 28.8 V with a rating of 25 V. R4 has 28.8 − 2 = 26.8 V across it, so it must lose 26.8² / 1000 = 0.72 W, more than ten times its rating. The first fault is easy to see. The second one hides behind the word "indicator", and it needs a calculation. Take 50 V for C1, and about 10 kΩ in a 1206 package for R4.',
      wrong: { C2: '28.8 V on a 50 V part is 58 %. That is fine.', D1: 'The LED gets 27 mA. That is too much too, but the cause is the resistor.', C3: '3.3 V on a 6.3 V part is 52 %.' },
    },
    {
      id: 'blocking-finding', kind: 'choice',
      prompt: 'A schematic review ends with four findings, and there is time for one change before the order. The board runs from a 24 V battery system that reaches 28.8 V while charging. Which finding must stop the release?',
      options: [
        { text: 'The input capacitors are ceramic parts rated for 25 V', correct: true, why: 'At 28.8 V they are above their rating on every charge cycle. A cracked or shorted ceramic across a battery is a fire risk. Take 50 V parts.' },
        { text: 'The status LED uses 1 mA, and one reviewer prefers 5 mA', why: 'This is taste. 1 mA is visible on a modern LED, and a resistor value can change later.' },
        { text: 'The reference designators on sheet 3 are not in order', why: 'It is annoying during assembly, but it does not change the function or the safety.' },
        { text: 'The microcontroller has eight pins without a connection', why: 'Spare pins are normal if the firmware sets them to a defined state. Bring some of them to test pads.' },
      ],
    },
    numeric({
      id: 'divider-review',
      hint: 'For the highest output, take the upper resistor at its lowest value and the lower one at its highest.',
      vars: { r2: [10000, 12000, 13000] },
      prompt: v => r`You review a battery measurement. The bus reaches 28.8 V. The divider is R1 = 100 kΩ (to the bus) and R2 = ${si(v.r2, 'Ω')} (to ground), both 1 %. The ADC input must never exceed 3.3 V. Calculate the **worst-case** voltage at the ADC and decide if you approve.`,
      schematic: v => [
        { t: 'TERM', at: [1, 0], label: 'bus, up to 28.8 V' }, { t: 'W', a: [1, 0], b: [5, 0] },
        { t: 'R', a: [5, 0], b: [5, 3], label: 'R1 100 kΩ' }, { t: 'R', a: [5, 3], b: [5, 6], label: `R2 ${si(v.r2, 'Ω')}` },
        { t: 'DOT', at: [5, 3] }, { t: 'W', a: [5, 3], b: [9, 3] }, { t: 'TERM', at: [9, 3], label: 'ADC' }, { t: 'GND', at: [5, 6] },
      ],
      answer: v => vadc(v.r2),
      unit: 'V',
      tolerance: 0.01,
      solution: v => r`Worst case: R1 = 99 kΩ and R2 = ${si(v.r2 * 1.01, 'Ω', 4)}.

$V = 28.8\cdot\dfrac{R_2}{R_1+R_2}$ = 28.8 × ${(v.r2 * 1.01 / 1000).toFixed(2)} / ${(99 + v.r2 * 1.01 / 1000).toFixed(2)} = **${vadc(v.r2).toFixed(2)} V**

${vadc(v.r2) > 3.3 ? '**Not approved.** The limit is 3.3 V. Nominal resistors already give 3.31 V, and the tolerance makes it worse. Take a smaller R2.' : `**Approved**, with ${(3.3 - vadc(v.r2)).toFixed(2)} V of margin.`} Also ask for a small capacitor at the ADC pin, and check what happens during spikes on the bus.`,
    }),
    {
      id: 'divider-design', kind: 'circuit',
      prompt: 'Now make the design that you would approve. R1 is 100 kΩ, 1 %. Choose R2 so that the ADC never sees more than 3.2 V, not even with R1 at the low end of its tolerance, and so that the signal still uses most of the range. The bus is between 18 V (empty) and 28.8 V (charging).',
      parts: [
        { t: 'V', id: 'BUS', a: [0, 0], b: [0, 6], value: 28.8 }, { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 100000 }, { t: 'R', id: 'R2', a: [5, 3], b: [5, 6], value: 22000 },
        { t: 'W', a: [0, 6], b: [5, 6] }, { t: 'GND', at: [0, 6] }, { t: 'DOT', at: [5, 3] }, { t: 'W', a: [5, 3], b: [9, 3] }, { t: 'TERM', at: [9, 3], label: 'ADC' },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [9, 3], name: 'ADC' }],
      adjust: [{ id: 'R2', min: 1000, max: 100000, e12: true }],
      goals: [
        { text: 'Bus 28.8 V, R1 1 % low: at most 3.2 V at the ADC', measure: { v: [9, 3] }, when: { BUS: 28.8, R1: 99000 }, max: 3.2 },
        { text: 'Bus 28.8 V, R1 exact: at least 2.8 V at the ADC', measure: { v: [9, 3] }, when: { BUS: 28.8 }, min: 2.8 },
        { text: 'Current taken from the bus, at most 0.3 mA (negative, it flows out)', measure: { i: 'BUS' }, when: { BUS: 28.8 }, min: -0.0003 },
      ],
      solution: { R2: 12000 },
      hint: 'Start with the ratio 3.2 / 28.8, then go down to the next standard value.',
    },
    {
      id: 'capstone-spec', kind: 'build',
      prompt: 'Write the specification of your capstone project (a closed-loop motor controller) and hold the first review.',
      steps: [
        'Write 10 to 15 requirements with numbers R-01, R-02 and so on: supply range, motor current, speed range, accuracy, reaction to a stall, stop time, temperature, size, interface.',
        'Add one column "how verified" (test, calculation, inspection) and one column "test number".',
        'Draw the block diagram on one page. Write voltage and maximum current on each power arrow.',
        'Make the power budget in a spreadsheet, with the efficiency of each converter.',
        'Give the document to another person. Ask them to find one requirement that they could not test.',
        'Correct it, and mark it as revision A with a date.',
      ],
      checks: [
        { ask: 'How many of your requirements have a number with a unit, or a clear yes/no check?', unit: '', min: 10, max: 40, low: 'Take each wish and ask "how would I measure that?" until a number appears. You need at least 10.', high: 'That is a lot for this project. Join the ones that say the same thing twice.' },
        { ask: 'Power budget: how much power does the board take from 12 V, with the motor at 2 A?', unit: 'W', min: 24, max: 30, low: 'The motor alone takes 12 V × 2 A. Did you leave it out, or use its voltage at half speed?', high: 'The electronics need less than 1 W, and the driver loses about 1 W at 2 A. Check the efficiency of each converter.' },
        { ask: 'How many remarks did your reviewer write down?', unit: '', min: 1, max: 100, low: 'A review without remarks usually means that nobody really read it. Give the reviewer the checklist and ask for one requirement that cannot be tested.', high: 'Check the number. More than 100 remarks need a new document, not a correction.' },
      ],
      expect: 'Every requirement contains at least one number with a unit, or a clear yes/no check, and nobody needs to ask you what it means. In the power budget the motor takes most of the power, for example 12 V × 2 A = 24 W, against less than 0.5 W for the electronics. If your reviewer finds nothing in 15 minutes, give them the checklist from the notes and ask again. A first review of a new specification normally produces 5 or more actions.',
    },
  ],
}

export default lesson

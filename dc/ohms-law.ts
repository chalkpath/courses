import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const COLOURS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white']

export default {
  id: 'ohms-law',
  title: "Resistance, Ohm's law and power",
  goal: 'After this you can find voltage, current, resistance and power for one resistor, and choose a resistor that will not overheat.',
  videos: [
    { id: 'HsLLq6Rm5tU', focus: "Use Ohm's law in all three forms: for voltage, for current and for resistance." },
    { id: 'DYcLFHgVCn0', focus: 'What a resistor is made of and which types exist. Two on-screen results near 15:00 are swapped, see the correction in the video description.' },
    { id: 'zB-rB2yuLvY', focus: 'Voltage and current decide how much heat a resistor makes; its size decides how much heat it can survive.' },
    { id: 'G1mZutobxDU', focus: 'Read resistor values from the colour bands.', optional: true },
    { id: 'YdbhnmA4M9g', focus: 'Voltage, power and energy are three different things. Engineers must not mix them up.', optional: true },
  ],
  notes: r`
**Resistance says how many volts you need for each ampere.**

$$V = I R \qquad I = \frac{V}{R} \qquad R = \frac{V}{I}$$

$V$ is the voltage **across** the resistor in volts, $I$ the current **through** it in amperes, $R$ its resistance in ohms (Ω).

::formula[ohm]

**Power** $P$, in watts (W), is energy per second. A resistor turns all of it into heat:

$$P = V I = I^2 R = \frac{V^2}{R}$$

::formula[power-of-voltage]

**Example.** 9 V across 470 Ω: $I$ = 9 ÷ 470 = 19.1 mA and $P$ = 9 × 0.0191 = 0.172 W.

**Shortcut:** V ÷ kΩ = mA. So 12 V ÷ 4.7 kΩ = 2.55 mA.

**One loop, one current.** Parts that follow each other in a single loop all carry the same current, and their voltages add up to the supply voltage.

**Power rating.** Small resistors are sold as ¼ W, ½ W, 1 W and so on. At the full rating they get very hot. Rule of thumb: use at most half of the rating.

**Standard values.** Resistors are made in fixed steps. The E12 series is 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, then the same digits ×10, ×100 and so on. **Tolerance** (for example 5%) says how far the real part may be from its marked value.

**Common mistake:** using the supply voltage in $V = IR$ when only part of it is across the resistor.
`,
  formulas: [
    {
      id: 'ohm',
      title: "Ohm's law",
      tex: 'V = I R',
      terms: {
        V: { min: 0.5, max: 24, value: 9 },
        I: { min: 1e-5, max: 1, value: 0.02, log: true },
        R: { min: 10, max: 100000, value: 470, log: true },
      },
      solve: { I: 'V / R', V: 'I * R', R: 'V / I' },
      notice: 'Twice the voltage gives twice the current. Twice the resistance gives half of it.',
    },
    {
      id: 'power-of-voltage',
      title: 'Heat in a resistor',
      tex: r`P = \frac{V^2}{R}`,
      terms: {
        P: { min: 1e-4, max: 10, value: 0.172, log: true },
        V: { min: 0.5, max: 24, value: 9 },
        R: { min: 10, max: 100000, value: 470, log: true },
      },
      solve: { P: 'V^2 / R', V: 'sqrt(P * R)', R: 'V^2 / P' },
      notice: 'Double the voltage and watch the power: it becomes four times as large.',
    },
  ],
  schematic: [
    { t: 'BAT', a: [0, 0], b: [0, 4], label: '9 V' },
    { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', a: [5, 0], b: [5, 4], label: 'R 470 Ω' }, { t: 'W', a: [5, 4], b: [0, 4] },
  ],
  exercises: [
    numeric({
      id: 'find-current',
      reps: 3,
      vars: { v: [5, 9, 12], r: [220, 470, 1000, 4700] },
      prompt: (v) => r`A ${v.v} V battery is connected across a ${si(v.r, 'Ω')} resistor. What **current** flows?`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 4], label: `${v.v} V` },
        { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', a: [5, 0], b: [5, 4], label: `R ${si(v.r, 'Ω')}` }, { t: 'W', a: [5, 4], b: [0, 4] },
      ],
      answer: (v) => v.v / v.r, unit: 'A',
      hint: 'You know V and R. Which form has the current alone on one side?',
      solution: (v) => r`$I = V/R$ = ${v.v} V ÷ ${v.r} Ω = **${si(v.v / v.r, 'A')}**.`,
    }),
    {
      id: 'explore-ohm', kind: 'lab', lab: 'ohms-law',
      prompt: 'Change the voltage and the resistance and watch the current and the power. Find out: what happens to the current when you double the voltage? What happens to the **power**? Are the two answers the same?',
    },
    {
      id: 'choose-and-draw', kind: 'wire',
      prompt: 'Finish the circuit: one resistor R1 that lets about **10 mA** flow from the 5 V battery. Draw it, then choose a standard value for it. S1 is closed and shows you the current.',
      fixed: [
        { t: 'BAT', a: [0, 0], b: [0, 6], value: 5, label: '5 V' }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'SW', id: 'S1', closed: true, a: [2, 0], b: [5, 0] }, { t: 'GND', at: [0, 6] },
      ],
      palette: [{ t: 'R', id: 'R1' }],
      analysis: { type: 'dc' }, probes: [],
      goals: [{ text: 'Current through S1: 9.5 mA to 11.5 mA', measure: { i: 'S1' }, min: 0.0095, max: 0.0115 }],
      solution: [
        { t: 'W', a: [5, 0], b: [8, 0] }, { t: 'R', id: 'R1', value: 470, a: [8, 0], b: [8, 6] }, { t: 'W', a: [8, 6], b: [0, 6] },
      ],
      hint: 'Calculate the exact resistance for 10 mA. The slider only has standard values: take the nearest one.',
    },
    numeric({
      id: 'voltage-drop',
      reps: 3,
      vars: { i: [0.0012, 0.0025, 0.004], r: [470, 1000, 2200, 4700] },
      prompt: (v) => r`${si(v.i, 'A')} flows through a ${si(v.r, 'Ω')} resistor. What **voltage** do you measure across it?`,
      answer: (v) => v.i * v.r, unit: 'V',
      hint: 'mA times kΩ gives volts directly.',
      solution: (v) => r`$V = IR$ = ${v.i * 1000} mA × ${v.r / 1000} kΩ = **${si(v.i * v.r, 'V')}**. Engineers use this backwards every day: measure the voltage across a known resistor and you know the current.`,
    }),
    {
      id: 'ohm-line', kind: 'sketch',
      prompt: 'The dashed line shows the current through a 1 kΩ resistor for 0 V to 10 V. Draw the current through a **470 Ω** resistor.',
      x: { label: 'Voltage', min: 0, max: 10, unit: 'V' }, y: { label: 'Current', min: 0, max: 0.03, unit: 'A' },
      handles: [0, 2, 4, 6, 8, 10], target: (v) => v / 470, tolerance: 0.0012,
      given: [{ label: '1 kΩ', f: (v) => v / 1000 }],
      hint: 'Calculate one point, for example at 10 V. Which other point do you know without calculating?',
      why: 'A resistor gives a straight line through zero with slope $1/R$. At 10 V: 10 ÷ 470 = 21.3 mA. Half of the resistance is about twice the slope.',
    },
    numeric({
      id: 'find-resistance',
      vars: { vs: [5, 12], vp: [2, 3], i: [0.01, 0.015, 0.02] },
      prompt: (v) => r`An indicator light needs ${si(v.i, 'A')} and takes exactly ${v.vp} V of the ${v.vs} V supply. A resistor in the same loop takes the rest of the voltage and carries the same current. What **resistance** is needed?`,
      answer: (v) => (v.vs - v.vp) / v.i, unit: 'Ω',
      hint: "How many volts are left for the resistor? Only those belong in Ohm's law.",
      solution: (v) => r`Voltage across the resistor: ${v.vs} V − ${v.vp} V = ${v.vs - v.vp} V.

$R = V/I$ = ${v.vs - v.vp} V ÷ ${si(v.i, 'A')} = **${si((v.vs - v.vp) / v.i, 'Ω')}**. In a real design you take the nearest standard value.`,
    }),
    {
      id: 'colour-bands', kind: 'match',
      prompt: 'Each band colour is a digit: black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9. The first two bands are digits and the third is the number of zeros. Match each resistor with its value.',
      pairs: [
        ['yellow, violet, brown', '470 Ω'],
        ['brown, black, red', '1 kΩ'],
        ['orange, orange, orange', '33 kΩ'],
        ['green, blue, yellow', '560 kΩ'],
      ],
      why: 'Yellow 4, violet 7, one zero: 470 Ω. Brown 1, black 0, two zeros: 1000 Ω. Orange 3, 3, three zeros: 33 000 Ω. Green 5, blue 6, four zeros: 560 000 Ω. A fourth band gives the tolerance: gold is 5%. Resistors of 1% usually have five bands: three digits, the number of zeros, then the tolerance (brown is 1%).',
    },
    numeric({
      id: 'bands-by-heart',
      reps: 3,
      vars: { n: [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82], z: [1, 2, 3, 4] },
      prompt: (v) => r`You pick up a resistor with the bands **${COLOURS[Math.floor(v.n / 10)]}, ${COLOURS[v.n % 10]}, ${COLOURS[v.z]}**, gold. What is its **resistance**?`,
      answer: (v) => v.n * 10 ** v.z, unit: 'Ω', tolerance: 0.001,
      hint: 'Two digits, then the number of zeros. Gold is only the tolerance.',
      solution: (v) => r`Digits ${Math.floor(v.n / 10)} and ${v.n % 10}, then ${v.z} ${v.z > 1 ? 'zeros' : 'zero'}: ${v.n * 10 ** v.z} Ω = **${si(v.n * 10 ** v.z, 'Ω')}**, ±5%.`,
    }),
    numeric({
      id: 'find-power',
      reps: 3,
      vars: { v: [5, 9, 12, 24], r: [330, 680, 1000] },
      prompt: (v) => r`${v.v} V is across a ${si(v.r, 'Ω')} resistor. How much **power** does it turn into heat?`,
      answer: (v) => v.v ** 2 / v.r, unit: 'W',
      hint: 'You can find the current first, or use the form of the power formula that needs only V and R.',
      solution: (v) => r`$P = V^2/R$ = (${v.v} V)² ÷ ${v.r} Ω = **${si(v.v ** 2 / v.r, 'W')}**.

Check through the current: ${si(v.v / v.r, 'A')} × ${v.v} V gives the same result.`,
    }),
    {
      id: 'power-curve', kind: 'sketch',
      prompt: 'The voltage across a **100 Ω** resistor rises from 0 V to 10 V. Draw the heat it makes. The dashed line is the rating of a ¼ W part: where do you cross it?',
      x: { label: 'Voltage', min: 0, max: 10, unit: 'V' }, y: { label: 'Heat', min: 0, max: 1.1, unit: 'W' },
      handles: [0, 2, 4, 5, 6, 8, 10], target: (v) => v * v / 100, tolerance: 0.04,
      given: [{ label: '¼ W rating', f: () => 0.25 }],
      hint: 'Calculate 5 V and 10 V. Is the second value twice the first?',
      why: 'Double voltage also doubles the current, so the heat is four times as large: 0.25 W at 5 V, but 1 W at 10 V. A small rise of the supply near the limit is dangerous for this reason.',
    },
    {
      id: 'cool-enough', kind: 'circuit',
      prompt: 'A machine input works on 24 V and must take **at least 4 mA** to ignore interference. The resistor R1 is a ¼ W type, so its heat must stay at **125 mW or less**. Find a standard value that satisfies both.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 4], value: 24, label: '24 V' }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', value: 1000, a: [5, 0], b: [5, 4] }, { t: 'W', a: [5, 4], b: [0, 4] }, { t: 'GND', at: [0, 4] },
      ],
      adjust: [{ id: 'R1', min: 100, max: 100e3, e12: true }],
      analysis: { type: 'dc' }, probes: [],
      goals: [
        { text: 'Current at least 4 mA', measure: { i: 'R1' }, min: 0.004 },
        { text: 'Heat in R1 at most 125 mW', measure: { p: 'R1' }, max: 0.125 },
      ],
      solution: { R1: 4700 },
      hint: 'One condition gives the largest allowed resistance, the other gives the smallest. Calculate both limits, then look for E12 values between them.',
    },
    numeric({
      id: 'sense-resistor-heat',
      vars: { i: [2, 5, 10], r: [0.01, 0.02, 0.05] },
      prompt: (v) => r`To measure a motor current, a very small resistor of ${si(v.r, 'Ω')} is put in the supply line. The motor takes ${v.i} A. How much **heat** does the resistor make?`,
      answer: (v) => v.i ** 2 * v.r, unit: 'W',
      hint: 'You know the current and the resistance, not the voltage. Do not use the voltage of the motor supply.',
      solution: (v) => r`$P = I^2 R$ = (${v.i} A)² × ${v.r} Ω = **${si(v.i ** 2 * v.r, 'W')}**.

The voltage across it is only ${si(v.i * v.r, 'V')}, and that is the signal you measure.`,
    }),
    {
      id: 'first-circuit', kind: 'build', sim: 'blank',
      prompt: 'Draw your first circuit and test your own calculation: 9 V across 470 Ω. Calculate the current and the power on paper **before** you build.',
      steps: [
        'In the Draw menu, under Inputs and Sources, choose the 2-terminal voltage source. Drag upwards on the canvas so that plus is on top.',
        'Double-click the source and set the voltage to 9.',
        'Choose Add Resistor in the Draw menu, draw it beside the source, double-click it and set 470.',
        'Join top to top and bottom to bottom with Add Wire. Each wire must start and end exactly on the end point of a part.',
        'Point at the resistor and read I and P.',
        'Change the voltage to 18 V. Predict the new current and power before you look.',
      ],
      checks: [
        { ask: 'Current in the resistor at 9 V (without a minus sign)', unit: 'A', min: 0.019, max: 0.0193, low: 'If it is 0, a wire does not touch an end point: draw it again. If it is about 9 mA, the resistor still has its first value of 1 kΩ.', high: 'Check that the source is 9 V and the resistor 470 Ω, not 47 Ω.' },
        { ask: 'Power in the resistor at 18 V', unit: 'W', min: 0.68, max: 0.70, low: 'About 0.17 W is the value for 9 V. Change the source to 18 V and read again.', high: 'Check the resistor value: 470 Ω. Power reads higher when the resistance is too small.' },
        {
          ask: 'From 9 V to 18 V, how did current and power change?',
          options: [
            { text: 'Current doubled, power became four times as large', correct: true, why: 'Power is voltage times current, and both doubled: 2 × 2 = 4.' },
            { text: 'Current and power both doubled', why: 'Compare 172 mW with your second reading. The voltage doubled *and* the current doubled, and power multiplies them.' },
            { text: 'Current stayed the same, power doubled', why: 'The resistor did not change, so twice the voltage pushes twice the current. Read the current again at 18 V.' },
          ],
        },
      ],
      expect: 'At 9 V: 19.1 mA and 172 mW. At 18 V: 38.3 mA (double) and 689 mW (four times). A negative current only means that the part was drawn in the other direction.',
    },
    {
      id: 'three-in-a-loop', kind: 'fault',
      prompt: 'Three resistors in one loop, so the same current flows through all of them. One is bad: **open** (broken, no current), **shorted** (like a piece of wire) or of the **wrong value**. The battery is good. First calculate the voltage that each good resistor should have, then measure.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 9], value: 12, label: '12 V' }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', value: 100, a: [5, 0], b: [5, 3] }, { t: 'R', id: 'R2', value: 220, a: [5, 3], b: [5, 6] },
        { t: 'R', id: 'R3', value: 330, a: [5, 6], b: [5, 9] }, { t: 'W', a: [5, 9], b: [0, 9] }, { t: 'GND', at: [0, 9] },
      ],
      faults: [
        { id: 'R1', how: 'value', value: 1000, why: 'R2 and R3 still share their voltage as 220 to 330, so they are good and carry about 7.7 mA. R1 has 7.7 V at the same current: that is 1 kΩ. Brown, black, red instead of brown, black, brown: somebody misread one band.' },
        { id: 'R2', how: 'open', why: 'R1 and R3 have 0 V across them, so no current flows. The full 12 V stand across the break, and the break is R2.' },
        { id: 'R3', how: 'short', why: 'R3 has 0 V across it although current flows: R1 and R2 have more voltage than they should. 0 V with current means 0 Ω, for example a bridge of solder.' },
      ],
      hint: "Put the leads on both sides of each resistor. A good resistor obeys Ohm's law with the same current as its neighbours. Which one does not fit?",
    },
    numeric({
      id: 'worst-case-current',
      vars: { v: [5, 12, 24], r: [220, 1000, 4700], t: [5, 10] },
      prompt: (v) => r`A ${si(v.r, 'Ω')} resistor with a tolerance of ±${v.t}% is across exactly ${v.v} V. What is the **largest current** that you must expect?`,
      answer: (v) => v.v / (v.r * (1 - v.t / 100)), unit: 'A',
      hint: 'Does the current become largest when the resistance is high or low?',
      solution: (v) => r`The lowest possible resistance gives the largest current: ${v.r} Ω × ${(1 - v.t / 100).toFixed(2)} = ${si(v.r * (1 - v.t / 100), 'Ω', 4)}.

$I$ = ${v.v} V ÷ ${si(v.r * (1 - v.t / 100), 'Ω', 4)} = **${si(v.v / (v.r * (1 - v.t / 100)), 'A')}**. With the marked value you would expect ${si(v.v / v.r, 'A')}. Designers check the worst case, not the average part.`,
    }),
    numeric({
      id: 'highest-safe-voltage',
      vars: { r: [100, 470, 1000, 2200], p: [0.25, 0.5] },
      prompt: (v) => r`A ${si(v.r, 'Ω')} resistor is rated ${v.p} W. You use at most **half of the rating**. What is the highest **voltage** you may put across it?`,
      answer: (v) => Math.sqrt(v.p / 2 * v.r), unit: 'V',
      hint: 'Halve the rating first. Then take the power formula with V and R, and make V the subject.',
      solution: (v) => r`Allowed heat: ${v.p} W ÷ 2 = ${si(v.p / 2, 'W')}.

$P = V^2/R$, so $V = \sqrt{P R}$ = √(${v.p / 2} × ${v.r}) = **${si(Math.sqrt(v.p / 2 * v.r), 'V')}**.`,
    }),
    {
      id: 'choose-the-rating', kind: 'choice',
      prompt: 'You need a 330 Ω resistor directly across a 12 V supply as a permanent small load. Which part do you order? Use the rule of at most half of the rating.',
      hint: 'Calculate the heat first.',
      options: [
        { text: '330 Ω, rated 1 W', correct: true, why: 'P = 12² ÷ 330 = 0.436 W. That is 44% of 1 W, inside the half-rating rule.' },
        { text: '330 Ω, rated ½ W', why: '0.436 W is 87% of ½ W. It is below the limit, but the part runs very hot all the time and damages the board under it.' },
        { text: '330 Ω, rated ¼ W', why: '0.436 W is almost twice the rating. The usual ¼ W resistor will overheat, change value and may burn.' },
        { text: '3.3 kΩ, rated ¼ W', why: 'It would stay cool (44 mW), but the load current drops from 36 mA to 3.6 mA. You changed the circuit to save the part.' },
      ],
    },
    {
      id: 'heater-design', kind: 'circuit',
      prompt: 'Design a small heater that keeps a camera housing dry: **5 W ± 10%**. The thin cable to it may carry at most **0.4 A**. You may choose the supply voltage (whole volts) and a standard resistor RH.',
      parts: [
        { t: 'V', id: 'V1', value: 12, a: [0, 0], b: [0, 4] }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'RH', value: 100, a: [5, 0], b: [5, 4] }, { t: 'W', a: [5, 4], b: [0, 4] }, { t: 'GND', at: [0, 4] },
      ],
      adjust: [{ id: 'V1', min: 5, max: 24, step: 1 }, { id: 'RH', min: 1, max: 1000, e12: true }],
      analysis: { type: 'dc' }, probes: [],
      goals: [
        { text: 'Heat: 4.5 W to 5.5 W', measure: { p: 'RH' }, min: 4.5, max: 5.5 },
        { text: 'Cable current at most 0.4 A', measure: { i: 'RH' }, max: 0.4 },
      ],
      solution: { V1: 15, RH: 47 },
      hint: 'For a fixed power, more voltage means less current. Which voltage do you need at least? Then find R from the power and that voltage.',
    },
  ],
} satisfies Lesson as Lesson

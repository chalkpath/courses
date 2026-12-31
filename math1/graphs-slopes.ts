import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'graphs-slopes',
  title: 'Functions, graphs and slope',
  goal: 'After this you can read a graph from a datasheet, find the slope with its unit, and write the equation of a straight line.',
  videos: [
    { id: '52tpYl2tTqk', focus: 'A function is a machine: one input gives one output. See it as a formula, a table and a graph.' },
    { id: 'zVSq5b3PPfY', focus: 'Find the slope (British English: gradient) of a line from any two of its points, also when it falls.' },
    { id: 'IL3UCuXrUzE', focus: 'In y = mx + b, m is the slope and b is where the line crosses the vertical axis.' },
    { id: '9Uc62CuQjc4', focus: 'A review of axes and coordinates, if you have not drawn a graph for years.', optional: true },
  ],
  notes: r`
**Slope tells how much the output changes for each step of the input.**

A **function** gives one output for each input. $v(t)$ means "the voltage $v$ at the time $t$".

$$\text{slope} = \frac{\Delta y}{\Delta x} = \frac{y_2 - y_1}{x_2 - x_1}$$

Δ (delta) means "change of". **The slope has a unit:** the vertical unit divided by the horizontal one.

| Graph (vertical against horizontal) | Slope means |
|---|---|
| volts against seconds | how fast the voltage rises, V/s |
| volts against amperes | resistance, V/A = Ω |
| volts against °C | sensitivity of a sensor, V/°C |

**Straight line:** $y = m x + b$, with slope $m$ and start value $b$ (the value of $y$ at $x = 0$).

**Example.** A voltage goes from 1 V at 2 ms to 4 V at 8 ms. Slope: 3 V ÷ 6 ms = 0.5 V/ms = 500 V/s. Going back to $t = 0$: $b$ = 1 − 0.5 × 2 = 0 V.

A falling line has a negative slope. A flat line has slope 0. On a curve the slope changes from point to point.

**Common mistake:** calculating $y/x$ from one point. That works only if the line passes through zero. Use two points, far apart.
`,
  exercises: [
    {
      id: 'meaning-of-slope', kind: 'match',
      prompt: 'Each graph is a straight line. Match it with the meaning of its slope.',
      pairs: [
        ['Voltage (V) against time (s)', 'How quickly the voltage changes'],
        ['Voltage (V) against current (A)', 'The resistance in ohms'],
        ['Sensor output (V) against temperature (°C)', 'The sensitivity of the sensor'],
        ['Battery charge (Ah) against time (h)', 'The current in amperes'],
      ],
      why: 'Divide the units: V/s, V/A = Ω, V/°C and Ah/h = A. The unit of the slope tells you what it means.',
    },
    {
      id: 'resistor-line', kind: 'sketch',
      prompt: 'The dashed line is measured on a 1 kΩ resistor: current against voltage. Amperes = volts ÷ ohms. Draw the line of a **2.2 kΩ** resistor.',
      x: { label: 'Voltage', min: 0, max: 10, unit: 'V' }, y: { label: 'Current', min: 0, max: 12e-3, unit: 'A' },
      handles: [0, 2.5, 5, 7.5, 10], target: (v) => v / 2200, tolerance: 0.4e-3,
      given: [{ label: '1 kΩ', f: (v) => v / 1000 }],
      hint: 'Calculate one point far from zero. Which other point do you know without calculating?',
      why: 'At 10 V it is 10 ÷ 2200 = 4.5 mA, and at 0 V nothing flows. The larger resistance has the flatter line, because here the slope is A/V = 1/R.',
    },
    numeric({
      id: 'volts-per-second', reps: 3,
      vars: { t1: [0.002, 0.004], t2: [0.01, 0.012], v1: [0.5, 1.2], v2: [3.3, 5] },
      prompt: (v) => r`A voltage rises in a straight line. At ${si(v.t1, 's')} it is ${v.v1} V and at ${si(v.t2, 's')} it is ${v.v2} V. Find the **slope** in volts per second.`,
      answer: (v) => (v.v2 - v.v1) / (v.t2 - v.t1), unit: 'V/s',
      hint: 'Change of voltage divided by change of time. Write milliseconds as seconds.',
      solution: (v) => r`$\Delta v$ = ${v.v2} − ${v.v1} = ${si(v.v2 - v.v1, 'V')} and $\Delta t$ = ${si(v.t2, 's')} − ${si(v.t1, 's')} = ${si(v.t2 - v.t1, 's')}.

Slope = ${si(v.v2 - v.v1, 'V')} ÷ ${si(v.t2 - v.t1, 's')} = **${si((v.v2 - v.v1) / (v.t2 - v.t1), 'V/s')}**.`,
    }),
    {
      id: 'which-resistor', kind: 'choice',
      prompt: 'You measure two resistors, X and Y, and draw **current (vertical) against voltage (horizontal)**. Both lines pass through zero, and the line of X is steeper. What does this tell you?',
      hint: 'Choose one voltage, go straight up, and compare the two currents.',
      options: [
        { text: 'X has the smaller resistance, because more current flows', correct: true, why: 'At the same voltage X carries more current. The slope of this graph is A/V, which is 1/R: steep means small resistance.' },
        { text: 'X has the larger resistance, because the line is steeper', why: 'That is true when *voltage* is vertical. Always look at the axes before you give a meaning to the slope.' },
        { text: 'Both are equal, because both lines are straight', why: 'A straight line only says that the resistance is constant. The value is in the slope.' },
        { text: 'X gets more voltage, because its line is higher up', why: 'Voltage is on the horizontal axis. You choose it yourself, and it can be the same for both.' },
      ],
    },
    {
      id: 'sensor-graph', kind: 'sketch',
      prompt: 'A datasheet says: "Output 500 mV at 0 °C, 10 mV per °C, range −40 °C to 125 °C." Draw the output voltage against temperature.',
      x: { label: 'Temperature', min: -40, max: 120, unit: '°C' }, y: { label: 'Output', min: 0, max: 2.5, unit: 'V' },
      handles: [-40, 0, 25, 80, 120], target: (t) => 0.5 + 0.01 * t, tolerance: 0.07,
      hint: 'Start at 0 °C. How many millivolts does the output lose when you go 40 °C down?',
      why: 'V = 0.01·T + 0.5 gives 0.1, 0.5, 0.75, 1.3 and 1.7 V. The 500 mV start value has a purpose: the output stays above zero when it freezes, so no negative supply is needed.',
    },
    numeric({
      id: 'sensor-line', reps: 3,
      vars: { m: [0.01, 0.02], b: [0.4, 0.5], v: [0.62, 0.75, 0.98] },
      prompt: (v) => r`A temperature sensor gives ${v.b} V at 0 °C and rises by ${si(v.m, 'V')} for each degree. Your meter reads ${v.v} V. What is the **temperature** in °C?`,
      answer: (v) => (v.v - v.b) / v.m, unit: '°C',
      hint: 'Write the line V = mT + b. Then rearrange it for T, as in the last lesson.',
      solution: (v) => r`$V = mT + b$, so $T = (V - b)/m$ = (${v.v} − ${v.b}) ÷ ${v.m} = **${Number(((v.v - v.b) / v.m).toPrecision(3))} °C**.`,
    }),
    numeric({
      id: 'two-point-calibration',
      vars: { a: [0.48, 0.53], b: [4.46, 4.55], v: [1.9, 2.7, 3.3] },
      prompt: (v) => r`No sensor is exactly like its datasheet, so you measure two points and use *your* line. A pressure sensor gives ${v.a} V at 0 kPa and ${v.b} V at 100 kPa. Now it reads ${v.v} V. What is the **pressure** in kPa? Type only the number.`,
      answer: (v) => ((v.v - v.a) / (v.b - v.a)) * 100, unit: '',
      hint: 'Which part of the way from the first voltage to the second one is this reading?',
      solution: (v) => r`Slope: (${v.b} − ${v.a}) V ÷ 100 kPa = ${((v.b - v.a) / 100).toFixed(4)} V/kPa. Start value: ${v.a} V.

$p$ = (${v.v} − ${v.a}) ÷ ${((v.b - v.a) / 100).toFixed(4)} = **${Number((((v.v - v.a) / (v.b - v.a)) * 100).toPrecision(3))} kPa**.`,
    }),
    {
      id: 'slopes-to-wave', kind: 'sketch',
      prompt: 'A voltage starts at **1 V**. It rises with 2 V/ms for 2 ms, stays the same for 1 ms, and then falls with 1 V/ms until 6 ms. Draw it.',
      x: { label: 'Time', min: 0, max: 6e-3, unit: 's' }, y: { label: 'Voltage', min: 0, max: 6, unit: 'V' },
      handles: [0, 1e-3, 2e-3, 3e-3, 4.5e-3, 6e-3], tolerance: 0.3,
      target: (t) => (t < 2e-3 ? 1 + 2000 * t : t < 3e-3 ? 5 : 5 - 1000 * (t - 3e-3)),
      hint: 'Slope × time gives the change. Add each change to the value before it.',
      why: '1 V + 2 V/ms × 2 ms = 5 V. Slope 0 keeps it at 5 V. Then 5 V − 1 V/ms × 3 ms = 2 V. Slopes tell you the changes, and the start value tells you where you are.',
    },
    numeric({
      id: 'battery-sag',
      vars: { i1: [0.1, 0.2], i2: [0.5, 0.8], v1: [8.8, 9], v2: [7.4, 8] },
      prompt: (v) => r`The more current you take from a battery, the lower its voltage. You measure ${v.v1} V at ${si(v.i1, 'A')} and ${v.v2} V at ${si(v.i2, 'A')}. Use a straight line to find the **voltage at zero current**.`,
      answer: (v) => v.v1 - ((v.v2 - v.v1) / (v.i2 - v.i1)) * v.i1, unit: 'V', tolerance: 0.005,
      hint: 'Find the slope first. It is negative. Then walk back along the line from the first point to zero.',
      solution: (v) => {
        const m = (v.v2 - v.v1) / (v.i2 - v.i1)
        return r`Slope: (${v.v2} − ${v.v1}) V ÷ (${v.i2} − ${v.i1}) A = ${si(m, 'V/A')}.

$b = V_1 - m I_1$ = ${v.v1} + ${Number((-m).toPrecision(4))} × ${v.i1} = **${si(v.v1 - m * v.i1, 'V')}**.

The size of the slope, ${si(-m, 'Ω')}, is the resistance inside the battery.`
      },
    }),
    {
      id: 'battery-model', kind: 'circuit',
      prompt: 'Turn measurements into a model. A real battery behaves like an ideal one, E1, with a small resistance RI inside. The load IL takes a fixed current. You measured **8.8 V at 100 mA** and **8.0 V at 500 mA** on the terminals. Find the line $V = E - I r$ through both points and set E1 and RI. (The goals test both currents for you.)',
      parts: [
        { t: 'BAT', id: 'E1', a: [0, 3], b: [0, 6], value: 10 }, { t: 'R', id: 'RI', a: [0, 0], b: [0, 3], value: 1 },
        { t: 'W', a: [0, 0], b: [6, 0] }, { t: 'I', id: 'IL', a: [6, 0], b: [6, 6], value: 0.1 }, { t: 'W', a: [0, 6], b: [6, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [6, 0], name: 'V' }],
      adjust: [{ id: 'E1', min: 6, max: 12, step: 0.1 }, { id: 'RI', min: 0.1, max: 5, step: 0.1 }],
      goals: [
        { text: 'Terminal voltage at 100 mA, 8.77 to 8.83 V', measure: { v: [6, 0] }, when: { IL: 0.1 }, min: 8.77, max: 8.83 },
        { text: 'Terminal voltage at 500 mA, 7.97 to 8.03 V', measure: { v: [6, 0] }, when: { IL: 0.5 }, min: 7.97, max: 8.03 },
      ],
      solution: { E1: 9, RI: 2 },
      hint: 'The slope of the line is −RI. Find it before you look for E1.',
    },
    {
      id: 'draw-the-line', kind: 'build',
      prompt: 'Make a graph from measurements and let the computer find the line. Use Desmos (free, desmos.com/calculator) or a spreadsheet chart.',
      steps: [
        'Type this table, current in mA against voltage in V: (1, 0.48), (2, 0.92), (4, 1.91), (6, 2.80), (8, 3.77), (10, 4.68).',
        'Look at the points. Do they lie on a line? Estimate the slope from the first and the last point.',
        'In Desmos, add the table as x1 and y1 and type `y1 ~ m x1 + b`. In a spreadsheet use SLOPE and INTERCEPT.',
        'Change the third voltage to 2.91, as if you wrote it down wrong, and see what happens to m and b.',
      ],
      checks: [
        { ask: 'The slope m of the fitted line, in V/mA', unit: '', min: 0.46, max: 0.475, low: 'About 0.449 means the third voltage is still 2.91. Put 1.91 back and read m again.', high: 'Near 2.1 means the axes are swapped: current must be x and voltage y.' },
        { ask: 'The start value b after you changed the third voltage to 2.91', unit: 'V', min: 0.25, max: 0.29, low: 'Near 0.007 you still have the old value. Change the voltage at 4 mA, which is the third row.', high: 'Check that only one point changed: (4, 2.91).' },
        {
          ask: 'V/mA is the same as kΩ. Which standard resistor did somebody measure here?',
          options: [
            { text: '470 Ω', correct: true, why: '0.468 V/mA = 0.468 kΩ = 468 Ω. The nearest standard value is 470 Ω.' },
            { text: '47 Ω', why: 'That line would rise only 0.047 V for each mA.' },
            { text: '4.7 kΩ', why: 'That line would rise 4.7 V for each mA, ten times steeper.' },
            { text: '2.2 kΩ', why: 'That comes from a slope in mA/V, with the axes swapped.' },
          ],
        },
      ],
      expect: 'The first and last points give 4.2 V ÷ 9 mA = 0.467 V/mA. The fit gives m = 0.468 and b = 0.007. V/mA is kΩ, so this was a 470 Ω resistor. With the wrong point, m falls to 0.449 and b jumps to 0.27: a single bad reading moves the line, so look at the graph before you trust the numbers. If your m is near 2.1, you swapped the axes.',
    },
    numeric({
      id: 'slope-on-a-curve',
      vars: { v2: [0.68, 0.69, 0.7], i1: [4e-3, 5e-3], i2: [12e-3, 15e-3] },
      prompt: (v) => r`The graph of a diode (a part that conducts in one direction) is a curve. For small changes only its **local** slope counts. You read two neighbouring points: ${si(v.i1, 'A')} at 0.65 V and ${si(v.i2, 'A')} at ${v.v2} V. What is $\dfrac{\Delta V}{\Delta I}$ here, in **ohms**?`,
      answer: (v) => (v.v2 - 0.65) / (v.i2 - v.i1), unit: 'Ω',
      hint: 'Use only the differences. One point alone, 0.65 V ÷ its current, answers another question.',
      solution: (v) => r`$\Delta V$ = ${v.v2} − 0.65 = ${si(v.v2 - 0.65, 'V')} and $\Delta I$ = ${si(v.i2 - v.i1, 'A')}.

$\Delta V/\Delta I$ = **${si((v.v2 - 0.65) / (v.i2 - v.i1), 'Ω')}**.

The simple division 0.65 V ÷ ${si(v.i1, 'A')} gives ${si(0.65 / v.i1, 'Ω')}, far too much: this line does not pass through zero.`,
    }),
    {
      id: 'choose-the-sensor', kind: 'choice',
      prompt: 'A converter (a chip that turns a voltage into a number) can read 0 V to 3.3 V. You want to measure 0 °C to 100 °C and see the **smallest possible changes**. Which sensor do you choose?',
      hint: 'Find the output at both ends of the range for each sensor. Then compare slopes.',
      options: [
        { text: '0.4 V at 0 °C, rising 20 mV per °C', correct: true, why: 'At 100 °C it gives 0.4 + 2.0 = 2.4 V, inside the range. It has the steepest slope of the sensors that fit, so each degree changes the voltage most.' },
        { text: '0.5 V at 0 °C, rising 10 mV per °C', why: 'It fits (1.5 V at 100 °C), but each degree gives only half as many millivolts as the 20 mV sensor.' },
        { text: '0 V at 0 °C, rising 40 mV per °C', why: 'It has the steepest slope, but at 100 °C it gives 4.0 V. Above 82 °C the converter cannot read it.' },
        { text: '3.0 V at 0 °C, falling 2 mV per °C', why: 'It fits (2.8 V at 100 °C) and a falling line is no problem. But the slope is ten times smaller than that of the 20 mV sensor.' },
      ],
    },
  ],
} satisfies Lesson as Lesson

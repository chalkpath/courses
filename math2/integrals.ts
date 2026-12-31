import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const n = (x: number) => String(Number(x.toPrecision(3)))

export default {
  id: 'integrals',
  title: 'Integrals as accumulation',
  goal: 'After this you can add up a changing current, speed or power over time, and size a capacitor that keeps a circuit alive.',
  videos: [
    { id: 'rfG8ce4nNh0', focus: 'Why the area under a speed curve is the distance, and why this undoes the derivative.' },
    { id: 'zOxaUlRkFG0', focus: 'Practise the basic rules until powers of the variable feel easy.' },
    { id: 'JxOMm24lSR4', focus: 'See a capacitor do the integral: current goes in, voltage builds up.' },
    { id: 'FnJqaIESC2s', focus: 'How the area is linked to the average value of a function.', optional: true },
  ],
  notes: r`
**An integral adds up many small pieces. On a graph it is the area under the curve.**

$$
Q = \int_{t_1}^{t_2} i\,dt
$$

$Q$ is the charge in coulombs (C), $i$ the current in amperes, $t$ the time in seconds. Area below the zero line counts as negative.

**It undoes the derivative.** To get the exact area, find a function $F$ whose derivative is the curve, then calculate $F(t_2) - F(t_1)$.

| Function | Integral |
|---|---|
| constant $k$ | $k\,t$ |
| $t^n$ (not $n=-1$) | $\dfrac{t^{n+1}}{n+1}$ |
| $e^{kt}$ | $\dfrac{1}{k}\,e^{kt}$ |
| $\cos(\omega t)$ | $\dfrac{1}{\omega}\sin(\omega t)$ |

**Where you meet it**

- Capacitor voltage: $v(t_2) = v(t_1) + \dfrac{1}{C}\displaystyle\int_{t_1}^{t_2} i\,dt$. With a constant current, $\Delta v = \dfrac{I\,\Delta t}{C}$.
- Energy in joules (J) is the integral of power. For a capacitor it gives $E = \tfrac12 C V^2$.
- Shaft angle is the integral of speed.
- Average value = integral ÷ length of time.

**Example.** 2 mA for 5 ms into 10 µF: $\Delta v$ = 0.002 × 0.005 ÷ 0.00001 = 1 V.

**Shape shortcut.** Rectangle: base × height. Triangle: half of that. Many circuit waveforms need nothing more.

**Common mistake:** forgetting the **starting value**. The integral gives the change. A capacitor that began at 3 V ends at 3 V plus the change.
`,
  exercises: [
    numeric({
      id: 'charge-per-minute', reps: 3,
      vars: { i1: [40e-3, 80e-3, 120e-3], t1: [5, 10], i2: [2e-3, 5e-3] },
      prompt: (v) => r`A wireless sensor repeats the same cycle every minute: it transmits for ${v.t1} s and draws ${si(v.i1, 'A')}, then it waits for the other ${60 - v.t1} s and draws ${si(v.i2, 'A')}. What **charge** does it take from the battery in one minute?`,
      answer: (v) => v.i1 * v.t1 + v.i2 * (60 - v.t1), unit: 'C',
      hint: 'Draw current against time. You get two rectangles.',
      solution: (v) => r`Transmitting: ${si(v.i1, 'A')} × ${v.t1} s = ${si(v.i1 * v.t1, 'C')}.

Waiting: ${si(v.i2, 'A')} × ${60 - v.t1} s = ${si(v.i2 * (60 - v.t1), 'C')}.

Total: **${si(v.i1 * v.t1 + v.i2 * (60 - v.t1), 'C')}**. Divide by 60 s to get the average current, ${si((v.i1 * v.t1 + v.i2 * (60 - v.t1)) / 60, 'A')}. That number decides the battery life.`,
    }),
    {
      id: 'collect-current', kind: 'lab', lab: 'integral',
      prompt: 'Drag the bars of current and watch the voltage collect their areas. Find out: does the order of the bars change the final voltage? What must the areas above and below zero do so that the capacitor ends where it began?',
    },
    {
      id: 'voltage-from-current', kind: 'sketch',
      prompt: r`The dashed line is the current into a **10 µF** capacitor (read 1 V as 5 mA): +10 mA for 2 ms, then nothing for 2 ms, then −5 mA for 2 ms. The capacitor starts at **1 V**. Draw its voltage.`,
      x: { label: 'Time', min: 0, max: 6e-3, unit: 's' }, y: { label: 'Voltage', min: -2, max: 5, unit: 'V' },
      handles: [0, 1e-3, 2e-3, 3e-3, 4e-3, 5e-3, 6e-3], tolerance: 0.25,
      target: (t) => (t < 2e-3 ? 1 + 1000 * t : t < 4e-3 ? 3 : 3 - 500 * (t - 4e-3)),
      given: [{ label: 'Current, 1 V = 5 mA', f: (t) => (t < 2e-3 ? 2 : t < 4e-3 ? 0 : -1) }],
      hint: '10 mA for 1 ms is a charge of 10 µC. How many volts is that in 10 µF? And what changes while the current is zero?',
      why: 'It rises 1 V per millisecond to 3 V, stays there, and falls 0.5 V per millisecond to 2 V. With zero current the voltage does not drop to zero: a capacitor keeps what it has collected. The start value of 1 V shifts the whole curve.',
    },
    numeric({
      id: 'average-of-pulses', reps: 3,
      vars: { ip: [0.1, 0.5, 1], on: [1e-3, 2e-3], t: [10e-3, 20e-3], base: [2e-3, 5e-3] },
      prompt: (v) => `A radio takes ${si(v.ip, 'A')} for ${si(v.on, 's')} and ${si(v.base, 'A')} for the rest of each ${si(v.t, 's')}. What **average current** must the supply give?`,
      answer: (v) => (v.ip * v.on + v.base * (v.t - v.on)) / v.t, unit: 'A',
      hint: 'Average = area ÷ length of time. The area is two rectangles.',
      solution: (v) => r`Pulse: ${si(v.ip, 'A')} × ${si(v.on, 's')} = ${si(v.ip * v.on, 'C')}. Rest: ${si(v.base, 'A')} × ${si(v.t - v.on, 's')} = ${si(v.base * (v.t - v.on), 'C')}.

Average: ${si(v.ip * v.on + v.base * (v.t - v.on), 'C')} ÷ ${si(v.t, 's')} = **${si((v.ip * v.on + v.base * (v.t - v.on)) / v.t, 'A')}**. The battery life follows this number, but the wires and the regulator must survive the peak.`,
    }),
    numeric({
      id: 'ramp-current',
      vars: { ip: [10e-3, 20e-3, 50e-3], t: [2e-3, 5e-3], c: [22e-6, 47e-6, 100e-6] },
      prompt: (v) => r`The current into a ${si(v.c, 'F')} capacitor rises in a straight line from 0 to ${si(v.ip, 'A')} in ${si(v.t, 's')}. The capacitor starts at 0 V. What is its **voltage** at the end?`,
      answer: (v) => v.ip * v.t / 2 / v.c, unit: 'V',
      hint: 'What is the shape of the area under this current?',
      solution: (v) => r`The area is a triangle: $Q$ = ½ × ${si(v.t, 's')} × ${si(v.ip, 'A')} = ${si(v.ip * v.t / 2, 'C')}.

$v = Q/C$ = ${si(v.ip * v.t / 2, 'C')} ÷ ${si(v.c, 'F')} = **${si(v.ip * v.t / 2 / v.c, 'V')}**.

With calculus: $i = kt$ gives $\int kt\,dt = kt^2/2$, the same area.`,
    }),
    numeric({
      id: 'charge-formula', reps: 3,
      vars: { a: [2, 4, 6], b: [0.5, 1], t: [1, 2, 3] },
      prompt: (v) => r`Now without a drawing. A charging current grows with time: $i(t) = ${v.a}t + ${v.b}$ amperes, with $t$ in seconds. How much **charge** flows from $t$ = 0 to $t$ = ${v.t} s?`,
      answer: (v) => v.a * v.t ** 2 / 2 + v.b * v.t, unit: 'C',
      hint: 'Integrate each term with the table. Then put in the upper limit; the lower limit gives zero here.',
      solution: (v) => r`$Q = \displaystyle\int_0^{${v.t}} (${v.a}t + ${v.b})\,dt = \left[${v.a / 2}\,t^2 + ${v.b}\,t\right]_0^{${v.t}}$ = ${v.a / 2} × ${v.t ** 2} + ${v.b} × ${v.t} = **${n(v.a * v.t ** 2 / 2 + v.b * v.t)} C**.

Check with the shape: a rectangle of ${n(v.b * v.t)} C and a triangle of ${n(v.a * v.t ** 2 / 2)} C.`,
    }),
    numeric({
      id: 'coil-ramp', reps: 3,
      vars: { v: [3.3, 5, 12], t: [2e-6, 5e-6], l: [10e-6, 47e-6] },
      prompt: (v) => r`A coil is the partner of the capacitor: its **current** collects voltage, $\Delta i = \dfrac{1}{L}\displaystyle\int v\,dt$. A constant ${v.v} V stands across ${si(v.l, 'H')} for ${si(v.t, 's')}. By how much does the **current** rise?`,
      answer: (v) => v.v * v.t / v.l, unit: 'A',
      hint: 'A constant voltage gives a rectangle.',
      solution: (v) => r`$\Delta i = \dfrac{V\,\Delta t}{L}$ = ${v.v} V × ${si(v.t, 's')} ÷ ${si(v.l, 'H')} = **${si(v.v * v.t / v.l, 'A')}**. Every switching power supply is designed with this formula.`,
    }),
    {
      id: 'coil-current', kind: 'sketch',
      prompt: 'Inside a switching supply, a **100 µH** coil gets +7 V for 10 µs and then −5 V for 14 µs. Its current starts at **1 A**. Draw the current.',
      x: { label: 'Time', min: 0, max: 24e-6, unit: 's' }, y: { label: 'Current', min: 0, max: 2, unit: 'A' },
      handles: [0, 5e-6, 10e-6, 17e-6, 24e-6], tolerance: 0.08,
      target: (t) => (t < 10e-6 ? 1 + 0.07e6 * t : 1.7 - 0.05e6 * (t - 10e-6)),
      hint: 'Calculate the change for each part: volts × seconds ÷ henries. A constant voltage gives a straight line.',
      why: '7 V × 10 µs ÷ 100 µH = 0.7 A up, to 1.7 A. Then 5 V × 14 µs ÷ 100 µH = 0.7 A down, back to 1 A. Both areas are 70 V·µs, so the current repeats in every cycle and does not run away.',
    },
    numeric({
      id: 'move-distance',
      vars: { w: [60, 90, 120], ta: [0.2, 0.3], th: [0.5, 1] },
      prompt: (v) => r`A motor runs this speed profile: it accelerates evenly from 0 to ${v.w} rad/s in ${v.ta} s, holds that speed for ${v.th} s, then slows evenly to 0 in ${v.ta} s. How many **turns** does the shaft make in total? Type a plain number.`,
      answer: (v) => v.w * (v.ta + v.th) / (2 * Math.PI), unit: '',
      hint: 'The area is a rectangle with a triangle at each end. One turn is 2π radians.',
      solution: (v) => r`Two triangles: 2 × ½ × ${v.ta} s × ${v.w} rad/s = ${n(v.w * v.ta)} rad.

Rectangle: ${v.th} s × ${v.w} rad/s = ${n(v.w * v.th)} rad.

Total angle: ${n(v.w * (v.ta + v.th))} rad. Divide by 2π: **${n(v.w * (v.ta + v.th) / (2 * Math.PI))} turns**.`,
    }),
    {
      id: 'angle-from-speed', kind: 'sketch',
      prompt: 'The dashed line is the speed of a motor shaft in rad/s: it rises to 10 rad/s in 1 s, holds until 3 s, and falls to 0 at 4 s. Draw the **angle** of the shaft in radians. It starts at 0.',
      x: { label: 'Time', min: 0, max: 4, unit: 's' }, y: { label: 'Angle', min: 0, max: 35, unit: 'rad' },
      handles: [0, 0.5, 1, 2, 3, 3.5, 4], tolerance: 1.2,
      target: (t) => (t < 1 ? 5 * t * t : t < 3 ? 5 + 10 * (t - 1) : 30 - 5 * (4 - t) ** 2),
      given: [{ label: 'Speed in rad/s', f: (t) => (t < 1 ? 10 * t : t < 3 ? 10 : 10 * (4 - t)) }],
      hint: 'Add up the area from the left: a triangle, a rectangle, a triangle.',
      why: 'After 1 s: 5 rad. Then 10 rad more each second: 15 and 25. The last triangle adds 5: 30 rad. Rising speed bends the curve up, falling speed bends it flat. The angle never goes down, because the speed is never negative.',
    },
    {
      id: 'ramp-timer', kind: 'circuit',
      prompt: r`A timer chip pushes a constant **100 µA** into C1, which starts empty. The timer is finished when the voltage reaches 3 V. Choose C1 so that this takes about **10 ms**: after 10 ms the voltage must be between 2.8 and 3.2 V.`,
      parts: [
        { t: 'I', id: 'I1', a: [0, 4], b: [0, 0], value: 100e-6 }, { t: 'W', a: [0, 0], b: [8, 0] },
        { t: 'C', id: 'C1', a: [5, 0], b: [5, 4], value: 1e-6 }, { t: 'W', a: [0, 4], b: [5, 4] }, { t: 'TERM', at: [8, 0], label: 'Vc' }, { t: 'GND', at: [0, 4] },
      ],
      analysis: { type: 'transient', stop: 10e-3 }, probes: [{ at: [8, 0], name: 'Vc' }],
      adjust: [{ id: 'C1', min: 10e-9, max: 10e-6, e12: true }],
      goals: [{ text: 'Voltage after 10 ms, 2.8 to 3.2 V', measure: { v: [8, 0] }, stat: 'last', min: 2.8, max: 3.2 }],
      solution: { C1: 330e-9 },
      hint: 'How much charge flows in 10 ms? Which capacitor has 3 V with this charge?',
    },
    numeric({
      id: 'energy-released',
      vars: { c: [470e-6, 1000e-6, 2200e-6], v1: [12, 24], v2: [6, 9] },
      prompt: (v) => r`A ${si(v.c, 'F')} capacitor discharges from ${v.v1} V to ${v.v2} V into a load. How much **energy** does the capacitor give away?`,
      answer: (v) => 0.5 * v.c * (v.v1 ** 2 - v.v2 ** 2), unit: 'J',
      hint: 'Find the energy before and the energy after. Be careful with the order of squaring and subtracting.',
      solution: (v) => r`Before: ½ × ${si(v.c, 'F')} × ${v.v1}² = ${si(0.5 * v.c * v.v1 ** 2, 'J')}. After: ½ × ${si(v.c, 'F')} × ${v.v2}² = ${si(0.5 * v.c * v.v2 ** 2, 'J')}.

Difference: **${si(0.5 * v.c * (v.v1 ** 2 - v.v2 ** 2), 'J')}**.

Squaring the difference of the voltages gives ${si(0.5 * v.c * (v.v1 - v.v2) ** 2, 'J')}, which is wrong.`,
    }),
    {
      id: 'integrate-in-falstad', kind: 'build', sim: 'blank',
      prompt: 'Let a capacitor calculate an integral. A current source is the input and the capacitor voltage is the running total.',
      steps: [
        'Place a **current source** of 1 mA (0.001 A). Drag upwards, so that its arrow points up. Connect a 1 µF capacitor from its top to its bottom. Put a ground at the bottom.',
        'Place a switch in parallel with the capacitor. It is closed when you draw it, and this holds the capacitor at 0 V. To open or close it, click its white bar in the middle, not the wire beside it.',
        'Right-click the capacitor and choose View in New Scope, so that you see voltage and current.',
        'Predict the slope of the voltage in V/s. How long does it need to reach 5 V?',
        'Open the switch and measure the slope on the scope. Pause the simulation to read the values.',
        'Change the current to 2 mA, close and open the switch, and measure again. Then do the same with 2 mA and 2 µF.',
      ],
      checks: [
        { ask: 'Slope of the voltage with 1 mA and 1 µF', unit: 'V/s', min: 900, max: 1100, low: 'If the voltage falls, the arrow of the source points down. If it does not move, the switch is still closed.', high: 'Read a time difference and a voltage difference from the scope, for example 0 to 5 V in 5 ms. Is the capacitor 1 µF?' },
        { ask: 'Slope with 2 mA and 2 µF', unit: 'V/s', min: 900, max: 1100, low: 'About 500 means the current is still 1 mA.', high: 'About 2000 means the capacitor is still 1 µF.' },
        {
          ask: 'You leave the switch open for a long time. What does the simulated voltage do?',
          options: [
            { text: 'It rises for ever in a straight line', correct: true, why: 'The area under a constant current never stops growing. Only a real source has a limit, near its own supply voltage.' },
            { text: 'It rises and slows down near a final value', why: 'That happens when a resistor and a fixed voltage charge the capacitor. A current source keeps the slope constant.' },
            { text: 'It stops at 5 V', why: 'Nothing in this circuit knows about 5 V.' },
          ],
        },
      ],
      expect: r`The slope is $i/C$ = 1 mA ÷ 1 µF = 1000 V/s, a straight line. It passes 5 V after 5 ms.

With 2 mA the line is twice as steep, 2000 V/s. With 2 mA and 2 µF it is 1000 V/s again.

If the voltage falls instead of rising, the arrow of the source points down: you are adding negative area. If it does not move, the switch is still closed. The voltage never stops rising because an ideal current source has no limit. A real one stops near its supply voltage.`,
    },
    {
      id: 'hidden-offset', kind: 'choice',
      prompt: 'A robot finds its angle by integrating the signal of a speed sensor. The robot stands still, but after ten minutes the program says it has turned 60°. Which explanation fits?',
      options: [
        { text: 'The sensor shows a small constant speed of 0.1° per second', correct: true, why: '0.1°/s × 600 s = 60°. An integral collects every small constant error, for ever. So integrators need a reset, or a second sensor that corrects them.' },
        { text: 'The sensor has random noise of the same size up and down', why: 'Areas above and below zero mostly cancel, so noise alone moves the result only slowly. A steady 60° points to a constant error.' },
        { text: 'The sensor reads speeds that are 10% too high', why: 'A scale error multiplies the speed. The speed is zero, and 10% more of zero is still zero.' },
        { text: 'The start angle in the program was wrong by 60°', why: 'Then the error would be there from the first second. Here it grew during ten minutes.' },
      ],
    },
    numeric({
      id: 'hold-up-capacitor',
      vars: { i: [50e-3, 120e-3, 200e-3], t: [10e-3, 20e-3], vmin: [3.6, 4.2] },
      prompt: (v) => r`Design decision. When power fails, a data logger needs ${si(v.t, 's')} to save its data. It draws a constant ${si(v.i, 'A')} from a 5 V line and works until that line falls to ${v.vmin} V. A capacitor on the 5 V line must supply this current alone. What is the smallest **capacitance** that is enough?`,
      answer: (v) => v.i * v.t / (5 - v.vmin), unit: 'F',
      hint: 'How much charge is needed, and how many volts may the capacitor lose while it gives this charge?',
      solution: (v) => r`Charge needed: ${si(v.i, 'A')} × ${si(v.t, 's')} = ${si(v.i * v.t, 'C')}. Allowed drop: 5 − ${v.vmin} = ${n(5 - v.vmin)} V.

$C = \dfrac{I\,\Delta t}{\Delta v}$ = ${si(v.i * v.t, 'C')} ÷ ${n(5 - v.vmin)} V = **${si(v.i * v.t / (5 - v.vmin), 'F')}**.

Electrolytic capacitors are often −20% and lose capacitance with age, so buy at least 1.5 times this value, rated 10 V or more.`,
    }),
  ],
} satisfies Lesson as Lesson

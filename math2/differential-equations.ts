import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))

export default {
  id: 'differential-equations',
  title: 'First and second order differential equations',
  goal: 'After this you can write the equation of an RC circuit or a moving mass, predict its response over time, and let a computer solve it step by step.',
  videos: [
    { id: 'DL-ozRGDlkY', focus: 'What a differential equation is, and how to solve one by separating the variables.' },
    { id: 'HAlO-yKj0V0', focus: 'The same method on a real RC circuit. Stop the video and do each step on paper.' },
    { id: 'r1eWerqrcqo', focus: 'Try an exponential as the solution, get a quadratic equation, and see how damping changes the motion.' },
    { id: 'p_di4Zn4wz4', focus: 'A picture of what these equations mean, with a pendulum as the example.', optional: true },
    { id: 'ITFolyl_66U', focus: 'Solving equations in small steps in Python, and why a large step can become unstable.', optional: true },
  ],
  notes: r`
**A differential equation gives the slope of a quantity, not its value. Solving it means finding the curve that has this slope everywhere.**

### First order: one place to store energy

$$
\tau\frac{dv}{dt} + v = V_s \quad\Rightarrow\quad v(t) = V_s + (V_0 - V_s)\,e^{-t/\tau}
$$

$V_0$ is the starting value, $V_s$ the final value and $\tau$ (tau) the **time constant** in seconds. For an RC circuit $\tau = RC$. The speed of a motor and the temperature of a heater follow the same curve.

After $1\tau$: 63% of the way. After $3\tau$: 95%. After $5\tau$: 99.3%.

### Second order: two places to store energy

$$
\frac{d^2x}{dt^2} + 2\zeta\omega_0\frac{dx}{dt} + \omega_0^2\,x = \omega_0^2\,x_{final}
$$

In a circuit the two places are a capacitor and an inductor. $\omega_0$ is the natural frequency in rad/s. $\zeta$ (zeta) is the **damping ratio**, a plain number.

| $\zeta$ | Response |
|---|---|
| less than 1 | goes past the target and **rings**: swings around it, less each time |
| exactly 1 | fastest without overshoot |
| more than 1 | slow, no overshoot |

- Mass $m$ on a spring $k$ with friction $c$: $\omega_0 = \sqrt{k/m}$, $\zeta = \dfrac{c}{2\sqrt{km}}$.
- $R$, $L$ and $C$ in series: $\omega_0 = \dfrac{1}{\sqrt{LC}}$, $\zeta = \dfrac{R}{2}\sqrt{\dfrac{C}{L}}$.

**Computer method (Euler):** new value = old value + slope × time step.

**Common mistake:** starting from the wrong $V_0$. A capacitor voltage cannot jump, so its value just **before** the switch moves is also its value just after.
`,
  schematic: [
    { t: 'BAT', a: [0, 0], b: [0, 4], label: 'Vs' },
    { t: 'SW', a: [0, 0], b: [3, 0], label: 'closes at t = 0' }, { t: 'R', a: [3, 0], b: [7, 0], label: 'R' },
    { t: 'C', a: [7, 0], b: [7, 4], label: 'C, v(t)' }, { t: 'W', a: [7, 4], b: [0, 4] }, { t: 'GND', at: [0, 4] },
  ],
  exercises: [
    {
      id: 'write-the-equation', kind: 'choice',
      prompt: r`The switch is closed. The capacitor voltage is $v$ and the capacitor current is $i = C\,dv/dt$. In a closed loop, the voltages of the parts add up to the voltage of the supply (Kirchhoff's voltage law). Which equation says this?`,
      schematic: [
        { t: 'BAT', a: [0, 0], b: [0, 4], label: 'Vs' },
        { t: 'SW', a: [0, 0], b: [3, 0], label: 'closed' }, { t: 'R', a: [3, 0], b: [7, 0], label: 'R' },
        { t: 'C', a: [7, 0], b: [7, 4], label: 'C, v(t)' }, { t: 'W', a: [7, 4], b: [0, 4] },
      ],
      options: [
        { text: r`$V_s = RC\,\dfrac{dv}{dt} + v$`, correct: true, why: r`Supply = resistor voltage + capacitor voltage. The resistor has $iR = RC\,dv/dt$ because the same current flows in both parts.` },
        { text: r`$V_s = \dfrac{R}{C}\,\dfrac{dv}{dt} + v$`, why: r`The capacitance multiplies the slope, it does not divide it. Check the units: $R/C$ is not a time, but $RC$ is.` },
        { text: r`$V_s = RC\,\dfrac{dv}{dt} - v$`, why: 'The minus sign says the capacitor helps the battery. While it charges, its voltage works against the current, so it is a drop like the resistor.' },
        { text: r`$V_s = R\,v + C\,\dfrac{dv}{dt}$`, why: r`This adds volt-ohms to amperes. The resistor voltage is $R$ times the **current**, not $R$ times the capacitor voltage.` },
      ],
    },
    {
      id: 'fall-to-a-level', kind: 'sketch',
      prompt: r`A capacitor has **8 V**. At $t$ = 0 a switch connects it through a resistor to **2 V**, with $\tau$ = 10 ms. Draw its voltage. After each $\tau$, about 37% of the distance to the final value is left.`,
      x: { label: 'Time', min: 0, max: 50e-3, unit: 's' }, y: { label: 'Voltage', min: 0, max: 10, unit: 'V' },
      handles: [0, 10e-3, 20e-3, 30e-3, 50e-3], target: (t) => 2 + 6 * Math.exp(-t / 10e-3), tolerance: 0.4,
      hint: 'The distance starts at 6 V, not at 8 V.',
      why: '8, 4.2, 2.8, 2.3 and 2.0 V. The distance shrinks from 6 V to 2.2, 0.8 and 0.3 V. The curve goes to the final value of 2 V, not to zero, and it starts steeply because the distance is largest there.',
    },
    numeric({
      id: 'voltage-after-time', reps: 3,
      vars: { v0: [0, 1, 2], vs: [5, 12], res: [10e3, 47e3], c: [1e-6, 10e-6], k: [0.5, 1.5] },
      prompt: (v) => r`A ${si(v.c, 'F')} capacitor starts at ${v.v0} V. At $t = 0$ it is connected through ${si(v.res, 'Ω')} to ${v.vs} V. What is its **voltage** at $t$ = ${si(v.k * v.res * v.c, 's')}?`,
      answer: (v) => v.vs + (v.v0 - v.vs) * Math.exp(-v.k), unit: 'V',
      hint: 'Find the time constant. How many time constants have passed?',
      solution: (v) => r`$\tau = RC$ = ${si(v.res, 'Ω')} × ${si(v.c, 'F')} = ${si(v.res * v.c, 's')}, so $t/\tau$ = ${v.k}.

The distance to the final value starts at ${v.vs - v.v0} V and shrinks by $e^{-${v.k}}$ = ${n(Math.exp(-v.k))}, to ${n((v.vs - v.v0) * Math.exp(-v.k))} V.

$v$ = ${v.vs} − ${n((v.vs - v.v0) * Math.exp(-v.k))} = **${si(v.vs + (v.v0 - v.vs) * Math.exp(-v.k), 'V')}**.`,
    }),
    {
      id: 'solve-in-order', kind: 'order',
      prompt: r`Solve $\tau\,\dfrac{dv}{dt} + v = V_s$ by separating the variables. The start value is $V_0$. Put the lines in order.`,
      steps: [
        r`$\tau\,\dfrac{dv}{dt} = V_s - v$`,
        r`$\dfrac{dv}{V_s - v} = \dfrac{dt}{\tau}$`,
        r`$-\ln(V_s - v) = \dfrac{t}{\tau} + K$`,
        r`$V_s - v = A\,e^{-t/\tau}$`,
        r`$A = V_s - V_0$, from $v = V_0$ at $t = 0$`,
        r`$v = V_s - (V_s - V_0)\,e^{-t/\tau}$`,
      ],
      why: r`First bring everything with $v$ to one side and everything with $t$ to the other. Then integrate both sides and undo the logarithm. The start value gives $A$: it chooses one curve out of all possible ones. With $A$ known, put it in and get $v$ alone.`,
    },
    numeric({
      id: 'time-to-threshold', reps: 3,
      vars: { res: [10e3, 22e3, 100e3], c: [100e-9, 1e-6, 10e-6], th: [1.65, 2.3, 2.64] },
      prompt: (v) => r`A reset circuit charges a ${si(v.c, 'F')} capacitor from 0 V through ${si(v.res, 'Ω')} from a 3.3 V supply. The chip starts when the capacitor reaches ${v.th} V. How **long** after power-on does it start?`,
      answer: (v) => -v.res * v.c * Math.log(1 - v.th / 3.3), unit: 's',
      hint: r`Get the exponential alone on one side, then take the natural logarithm ($\ln$).`,
      solution: (v) => r`${v.th} = 3.3 $(1 - e^{-t/\tau})$, so $e^{-t/\tau}$ = 1 − ${v.th}/3.3 = ${n(1 - v.th / 3.3)}.

$t = -\tau\,\ln(${n(1 - v.th / 3.3)})$ = ${n(-Math.log(1 - v.th / 3.3))} τ, and τ = ${si(v.res * v.c, 's')}.

$t$ = **${si(-v.res * v.c * Math.log(1 - v.th / 3.3), 's')}**.`,
    }),
    {
      id: 'power-on-delay', kind: 'circuit',
      prompt: r`A chip must stay in reset for about 100 ms after power-on. It starts when Vc passes 2.3 V. The supply is 3.3 V, R1 is 100 kΩ and C1 starts empty. Choose C1 so that Vc is **between 2.2 and 2.4 V after 100 ms**.`,
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 4], value: 3.3 }, { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], value: 100e3 },
        { t: 'C', id: 'C1', a: [4, 0], b: [4, 4], value: 100e-9 }, { t: 'W', a: [0, 4], b: [4, 4] }, { t: 'GND', at: [0, 4] },
        { t: 'W', a: [4, 0], b: [7, 0] }, { t: 'TERM', at: [7, 0], label: 'Vc' },
      ],
      analysis: { type: 'transient', stop: 0.1 }, probes: [{ at: [7, 0], name: 'Vc' }],
      adjust: [{ id: 'C1', min: 10e-9, max: 10e-6, e12: true }],
      goals: [{ text: 'Vc after 100 ms, 2.2 to 2.4 V', measure: { v: [7, 0] }, stat: 'last', min: 2.2, max: 2.4 }],
      solution: { C1: 820e-9 },
      hint: r`Find how many $\tau$ the capacitor needs to reach 2.3 V. This gives $\tau$, and $\tau$ gives C1.`,
    },
    numeric({
      id: 'find-the-capacitor',
      vars: { v: [2, 3.1, 4], t: [5, 10, 20] },
      prompt: (v) => r`The print on an old capacitor is gone. You charge it from 0 V through 100 kΩ from 5 V, and after ${v.t} s you read ${v.v} V. What is its **capacitance**?`,
      answer: (v) => v.t / (-Math.log(1 - v.v / 5) * 100e3), unit: 'F',
      hint: r`Find $t/\tau$ from the voltage first. Then $\tau$, then $C$.`,
      solution: (v) => r`$e^{-t/\tau}$ = 1 − ${v.v}/5 = ${n(1 - v.v / 5)}, so $t/\tau$ = −ln(${n(1 - v.v / 5)}) = ${n(-Math.log(1 - v.v / 5))}.

$\tau$ = ${v.t} s ÷ ${n(-Math.log(1 - v.v / 5))} = ${si(v.t / -Math.log(1 - v.v / 5), 's')}.

$C = \tau/R$ = **${si(v.t / (-Math.log(1 - v.v / 5) * 100e3), 'F')}**. A meter with 10 MΩ changes this by about 1%, because it takes a little of the current.`,
    }),
    numeric({
      id: 'euler-by-hand',
      vars: { vs: [5, 10, 12], a: [0.1, 0.2, 0.25], tau: [1e-3, 20e-3] },
      prompt: (v) => r`Be the computer. A capacitor charges from 0 V towards ${v.vs} V with $\tau$ = ${si(v.tau, 's')}, so its slope is $(${v.vs} - v)/\tau$. Use the Euler method with a time step of ${si(v.a * v.tau, 's')}. What **voltage** do you get after **two** steps?`,
      answer: (v) => v.vs * (1 - (1 - v.a) ** 2), unit: 'V', tolerance: 0.01,
      hint: 'In the second step, the slope is smaller. Calculate it again from the new voltage.',
      solution: (v) => r`Time step ÷ τ = ${v.a}, so each step adds ${v.a} × (distance to ${v.vs} V).

Step 1: 0 + ${v.a} × ${v.vs} = ${n(v.a * v.vs)} V.

Step 2: ${n(v.a * v.vs)} + ${v.a} × (${v.vs} − ${n(v.a * v.vs)}) = **${n(v.vs * (1 - (1 - v.a) ** 2))} V**.

The exact curve gives ${n(v.vs * (1 - Math.exp(-2 * v.a)))} V. Euler is a little too high because it uses the old slope for the whole step.`,
    }),
    numeric({
      id: 'damping-of-a-table',
      vars: { m: [0.5, 2, 4], k: [800, 3200], c: [8, 16, 40] },
      prompt: (v) => r`A sensor of ${v.m} kg stands on rubber feet. Together the feet act as a spring of ${v.k} N/m with a friction of ${v.c} N·s/m. What is the **damping ratio** ζ? Type a plain number, then decide: will it ring after a push?`,
      answer: (v) => v.c / (2 * Math.sqrt(v.k * v.m)), unit: '',
      hint: 'Use the mass and spring formula from the notes.',
      solution: (v) => r`$\sqrt{km} = \sqrt{${v.k} \times ${v.m}}$ = ${n(Math.sqrt(v.k * v.m))} N·s/m.

$\zeta$ = ${v.c} ÷ (2 × ${n(Math.sqrt(v.k * v.m))}) = **${n(v.c / (2 * Math.sqrt(v.k * v.m)))}**.

${v.c / (2 * Math.sqrt(v.k * v.m)) < 1 ? 'This is below 1, so it rings.' : 'This is not below 1, so it does not ring.'} Its natural frequency is $\sqrt{k/m}/2\pi$ = ${n(Math.sqrt(v.k / v.m) / 2 / Math.PI)} Hz.`,
    }),
    {
      id: 'euler-in-python', kind: 'build',
      prompt: r`Write your own circuit simulator in four lines. In a Colab notebook:

${F}py
import math

R, C, Vs = 10e3, 100e-6, 5.0
tau = R * C

def simulate(dt, t_end):
    v = 0.0
    for k in range(round(t_end / dt)):
        v += dt * (Vs - v) / tau      # new = old + slope * step
        print(f'{(k + 1) * dt:6.2f} s  {v:8.3f} V')

simulate(0.1, 1.0)
print('exact at 1 s:', Vs * (1 - math.exp(-1.0 / tau)))
${F}`,
      steps: [
        'Calculate the time constant by hand. What should the voltage be after one time constant?',
        'Run it with a step of 0.1 s. Write down the error at 1 s.',
        'Use a step of 0.01 s. How much smaller is the error?',
        'Now break it: run simulate(2.5, 15). Describe what you see. Could a real RC circuit do this?',
      ],
      checks: [
        { ask: 'Simulated voltage at 1 s with a step of 0.1 s', unit: 'V', min: 3.25, max: 3.265, low: '3.161 is the exact value and 3.170 comes from the 0.01 s step. Read the last line of simulate(0.1, 1.0).', high: 'Check R = 10e3 and C = 100e-6. A smaller time constant charges faster.' },
        { ask: 'Simulated voltage at 1 s with a step of 0.01 s', unit: 'V', min: 3.167, max: 3.173, low: '3.161 is the exact value, from the last print.', high: '3.257 belongs to the step of 0.1 s.' },
        {
          ask: 'What does simulate(2.5, 15) show?',
          options: [
            { text: 'Values that jump above and below, further each time', correct: true, why: r`Each step goes 2.5 times the distance to 5 V, so it lands on the other side, 1.5 times further away. The method is unstable above $2\tau$.` },
            { text: 'Values that come close to 5 V, but less exactly', why: r`That happens with steps clearly below $\tau$. Here the first value is already 12.5 V.` },
            { text: 'Values that swing around 5 V and calm down', why: r`That happens with a step between $1\tau$ and $2\tau$. Is dt really 2.5?` },
          ],
        },
      ],
      expect: r`τ = 1 s, and the exact voltage at 1 s is 3.161 V.

With a step of 0.1 s you get 3.257 V, which is 0.096 V too high. With 0.01 s you get 3.170 V, only 0.009 V too high: a ten times smaller step gives about a ten times smaller error.

With a step of 2.5 s the result is 12.5, −6.25, 21.9, −20.3, 43.0, −52.0 V. It explodes. A real RC circuit cannot pass its supply, so this is an error of the method: for this equation Euler is unstable when the step is longer than $2\tau$. The same thing can happen in a digital controller that runs too slowly.`,
    },
    {
      id: 'draw-the-ringing', kind: 'sketch',
      prompt: r`A coil and a capacitor get a sudden step to **5 V**, with $\zeta$ = 0.2. The voltage swings around 5 V with a period of **1 ms**. Each half swing is **53%** as large as the one before, and the first distance is 5 V (from 0 V to 5 V). Draw the peaks and the valleys.`,
      x: { label: 'Time', min: 0, max: 3e-3, unit: 's' }, y: { label: 'Voltage', min: 0, max: 9, unit: 'V' },
      handles: [0, 0.5e-3, 1e-3, 1.5e-3, 2e-3, 3e-3], tolerance: 0.35,
      target: (t) => {
        const [w, s] = [2000 * Math.PI, 2000 * Math.PI * 0.2 / Math.sqrt(1 - 0.04)]
        return 5 - 5 * Math.exp(-s * t) * (Math.cos(w * t) + s / w * Math.sin(w * t))
      },
      hint: 'The first peak comes after half a period. Its distance above 5 V is 53% of 5 V.',
      why: 'Distances from 5 V: 5, 2.6, 1.4, 0.7, 0.4 V, one side after the other. So the voltage is 0, 7.6, 3.6, 5.7, 4.6 V at each half period and almost 5 V at 3 ms. A chip for 5.5 V is destroyed by the first peak.',
    },
    numeric({
      id: 'ringing-frequency', reps: 3,
      vars: { l: [10e-9, 100e-9, 1e-6], c: [100e-12, 1e-9, 100e-9, 10e-6] },
      prompt: (v) => r`On the oscilloscope an edge rings. The wire has ${si(v.l, 'H')} and the capacitance is ${si(v.c, 'F')}. At which **frequency** in Hz does it ring, with almost no damping?`,
      answer: (v) => 1 / (2 * Math.PI * Math.sqrt(v.l * v.c)), unit: 'Hz',
      hint: r`The formula for $\omega_0$ gives rad/s. One turn is $2\pi$ rad.`,
      solution: (v) => r`$\omega_0 = \dfrac{1}{\sqrt{LC}}$ = 1 ÷ √(${si(v.l, 'H')} × ${si(v.c, 'F')}) = ${si(1 / Math.sqrt(v.l * v.c), 'rad/s')}.

$f = \omega_0/2\pi$ = **${si(1 / (2 * Math.PI * Math.sqrt(v.l * v.c)), 'Hz')}**. It also works backwards: measure the frequency, and you know the inductance of your wire.`,
    }),
    {
      id: 'calm-the-cable', kind: 'circuit',
      prompt: r`You plug in a board: 5 V reach the empty input capacitor C1 through a cable with the inductance L1. With only 0.1 Ω it rings far above 5 V. Set R1 so that Vin **never passes 5.3 V** but has at least **4.75 V after 20 µs**. Use $\zeta = \dfrac{R}{2}\sqrt{\dfrac{C}{L}}$ for a first value.`,
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 4], value: 5 }, { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], value: 0.1 },
        { t: 'L', id: 'L1', a: [4, 0], b: [8, 0], value: 1e-6 }, { t: 'C', id: 'C1', a: [8, 0], b: [8, 4], value: 10e-6 },
        { t: 'W', a: [0, 4], b: [8, 4] }, { t: 'GND', at: [0, 4] }, { t: 'W', a: [8, 0], b: [11, 0] }, { t: 'TERM', at: [11, 0], label: 'Vin' },
      ],
      analysis: { type: 'transient', stop: 20e-6 }, probes: [{ at: [11, 0], name: 'Vin' }],
      adjust: [{ id: 'R1', min: 0.1, max: 5, step: 0.02 }],
      goals: [
        { text: 'Highest voltage, at most 5.3 V', measure: { v: [11, 0] }, stat: 'max', max: 5.3 },
        { text: 'Voltage after 20 µs, at least 4.75 V', measure: { v: [11, 0] }, stat: 'last', min: 4.75 },
      ],
      solution: { R1: 0.56 },
      hint: 'Too little resistance rings, too much is slow. Start near the damping ratio that is fastest without overshoot.',
    },
    numeric({
      id: 'stop-the-ringing',
      vars: { l: [0.5e-6, 1e-6, 2e-6], c: [4.7e-6, 10e-6, 22e-6] },
      prompt: (v) => r`Design decision. When you plug in a board, the supply cable (inductance ${si(v.l, 'H')}) and the input capacitor (${si(v.c, 'F')}) ring, and the voltage peak can destroy the chip. You put a resistor in series to stop it. What **resistance** gives $\zeta = 1$, counting only this resistor?`,
      answer: (v) => 2 * Math.sqrt(v.l / v.c), unit: 'Ω',
      hint: r`Start with the formula for ζ of a series R, L and C. Set it to 1 and get $R$ alone.`,
      solution: (v) => r`$1 = \dfrac{R}{2}\sqrt{\dfrac{C}{L}}$, so $R = 2\sqrt{\dfrac{L}{C}}$.

$R$ = 2 × √(${si(v.l, 'H')} ÷ ${si(v.c, 'F')}) = **${si(2 * Math.sqrt(v.l / v.c), 'Ω')}**.

Then check the cost: at a load current of 1 A this resistor loses ${si(2 * Math.sqrt(v.l / v.c), 'V')} and heats up with ${si(2 * Math.sqrt(v.l / v.c), 'W')}. For larger currents designers use other methods, such as a capacitor that has its own internal resistance.`,
    }),
  ],
} satisfies Lesson as Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))

export default {
  id: 'feedback-modelling',
  title: 'Feedback and system modelling',
  goal: 'After this you can describe a motor or a heater with two numbers, close a loop around it, and calculate how much error is left.',
  videos: [
    { id: 'O-OqgFE9SD4', focus: 'The difference between open loop and closed loop, and what feedback gives you.' },
    { id: 'C5dyU_7nBBM', focus: 'Learn to read and draw a block diagram. Every later lesson uses this language.' },
    { id: 'HCnMdfQgDmI', focus: 'Turn a DC motor into two equations: one electrical, one mechanical.' },
    { id: 'Oj7eAZCtJRk', focus: 'What a model is for, and how to choose what to leave out of it.', optional: true },
    { id: 'Mbx5IMICS_Y', focus: 'How to begin with a real system when nobody gives you the equations.', optional: true },
  ],
  notes: r`
**Feedback measures the result, compares it with the wish, and acts on the difference.**

${F}
 r --->(+)--- e --->[ controller ]--- u --->[ plant ]---+---> y
        ^ -                                              |
        +----------------[ sensor ]<---------------------+
${F}

$r$ is the reference (wish), $y$ the output, $e = r - y$ the error, $u$ the control signal. The **plant** is the thing you control. A **disturbance** is anything that pushes the output away, such as load or cold air.

**A first-order plant needs two numbers.** After a step of $u$:

- **Gain** $K$: final change of output ÷ change of input.
- **Time constant** $\tau$: time to reach 63% of that change.

| Plant | $K$ | $\tau$ |
|---|---|---|
| Motor speed | $1/K_e$, in (rad/s)/V | $\dfrac{RJ}{K_t K_e}$ |
| Heater | $R_{th}$, in °C/W | $R_{th}\,C_{th}$ |

$R$: winding resistance (Ω). $J$: inertia (kg·m²). $K_t$: torque constant (N·m/A). $K_e$: back-EMF constant (V·s/rad). $R_{th}$: thermal resistance. $C_{th}$: heat capacity (J/°C). Friction and winding inductance are ignored.

**Proportional control**, $u = K_p\,e$, gives a **loop gain** $L = K_p K$. In steady state:

$$
y = \frac{L}{1+L}\,r \qquad \text{disturbance effect} = \frac{d}{1+L}
$$

With $L = 10$ the output is 91% of the wish, and disturbances become 11 times smaller.

**Common mistake:** believing that feedback removes sensor errors. The loop makes the **measured** value correct. A wrong sensor gives a wrong output.
`,
  exercises: [
    {
      id: 'motor-runs-away', kind: 'choice',
      prompt: 'A motor has a closed speed loop and normally runs at 150 rad/s. Suddenly it goes to full speed and stays there, whatever reference (above zero) you set. The controller reports a measured speed of 0. What broke?',
      options: [
        { text: 'The encoder signal is lost, so the loop reads 0', correct: true, why: 'The controller sees a large positive error and gives more voltage. The reading never changes, so it goes to the limit. Good firmware detects "high output, no speed" and stops.' },
        { text: 'The motor driver is dead and gives no output', why: 'Then the motor would stop. The measured speed would be 0 too, but the shaft would not turn at full speed.' },
        { text: 'The controller gain has dropped close to zero', why: 'A gain near zero gives almost no voltage, so the motor would slow down. It would not go to full speed.' },
        { text: 'The load on the motor shaft became much heavier', why: 'A heavy load slows the motor, and the encoder would still show a speed. It cannot make the reading exactly 0 at full speed.' },
      ],
    },
    numeric({
      id: 'heater-time-constant',
      vars: { m: [0.02, 0.035, 0.05], rth: [6, 8, 12] },
      prompt: (v) => r`An aluminium heater block has a mass of ${n(v.m * 1000)} g. Aluminium needs 900 J to warm 1 kg by 1 °C. The thermal resistance from the block to the air is ${v.rth} °C/W. What is the **time constant** of this heater?`,
      answer: (v) => v.m * 900 * v.rth, unit: 's',
      hint: 'It is like an RC circuit: a thermal resistance times a heat capacity.',
      solution: (v) => r`$C_{th}$ = ${v.m} kg × 900 J/(kg·°C) = ${n(v.m * 900)} J/°C.

$\tau = R_{th} C_{th}$ = ${v.rth} °C/W × ${n(v.m * 900)} J/°C = **${n(v.m * 900 * v.rth)} s**.

The gain is ${v.rth} °C for each watt: 10 W makes the block ${v.rth * 10} °C warmer than the air in the end.`,
    }),
    {
      id: 'speed-step-sketch', kind: 'sketch',
      prompt: 'A motor has a gain of 25 (rad/s)/V and a time constant of 50 ms. It stands still, and at time 0 it gets **6 V**. Draw its speed.',
      x: { label: 'Time', min: 0, max: 0.25, unit: 's' }, y: { label: 'Speed', min: 0, max: 200, unit: 'rad/s' },
      handles: [0, 0.025, 0.05, 0.1, 0.15, 0.25], target: (t) => 150 * (1 - Math.exp(-t / 0.05)), tolerance: 8,
      hint: 'Mark two things first: the final value, and the point after one time constant.',
      why: 'It goes to 6 × 25 = 150 rad/s. After 50 ms it has 63% of that, 95 rad/s, after 100 ms 86%, after 150 ms 95%. At 25 ms it already has 39%, more than half of 63%, because the curve is steepest at the start.',
    },
    numeric({
      id: 'gain-from-step', reps: 3,
      vars: { u2: [5, 6, 9], y1: [60, 75], y2: [120, 150, 210] },
      prompt: (v) => r`A motor runs steadily at ${v.y1} rad/s with 3 V. You change the voltage to ${v.u2} V, and it settles at ${v.y2} rad/s. What is its **gain $K$**, in (rad/s)/V? Type a plain number.`,
      answer: (v) => (v.y2 - v.y1) / (v.u2 - 3), unit: '',
      hint: 'The gain compares changes, not the values themselves. Friction shifts both points.',
      solution: (v) => r`Change of speed: ${v.y2} − ${v.y1} = ${v.y2 - v.y1} rad/s. Change of voltage: ${v.u2} − 3 = ${v.u2 - 3} V.

$K$ = ${v.y2 - v.y1} ÷ ${v.u2 - 3} = **${n((v.y2 - v.y1) / (v.u2 - 3))}**.

The simple division ${v.y2} ÷ ${v.u2} = ${n(v.y2 / v.u2)} would hide the voltage that the motor needs only for friction.`,
    }),
    numeric({
      id: 'motor-time-constant',
      vars: { res: [1.2, 2.4, 5.1], j: [1e-5, 2.5e-5], k: [0.024, 0.036, 0.048] },
      prompt: (v) => r`A motor data sheet says: winding resistance ${v.res} Ω, $K_t$ = ${v.k} N·m/A, $K_e$ = ${v.k} V·s/rad. The inertia of rotor and load together is ${n(v.j * 1e5)} × 10⁻⁵ kg·m². What is the **time constant** of the speed?`,
      answer: (v) => v.res * v.j / v.k ** 2, unit: 's',
      hint: 'Use the formula in the table. In SI units both constants have the same number.',
      solution: (v) => r`$K_t K_e$ = ${v.k}² = ${n(v.k ** 2 * 1e3)} × 10⁻³.

$\tau = \dfrac{RJ}{K_t K_e}$ = ${v.res} × ${n(v.j * 1e5)} × 10⁻⁵ ÷ (${n(v.k ** 2 * 1e3)} × 10⁻³) = **${si(v.res * v.j / v.k ** 2, 's')}**.

The gain is $1/K_e$ = ${n(1 / v.k)} (rad/s)/V.`,
    }),
    {
      id: 'motor-as-rc', kind: 'circuit',
      prompt: 'A motor behaves like an RC circuit: `R1` is the winding, and the voltage on `C1` is the back EMF, which follows the speed. $C = J/(K_tK_e)$ stands for the inertia. A step test with **6 V** gave these readings: 2.5 A at the start, and 63% of the final speed after **46 ms**. Set `R1` and `C1` so that the model does the same.',
      hint: 'At the start the back EMF is zero, so one part alone decides the current. The other part then follows from the time constant.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 6 }, { t: 'R', id: 'R1', a: [0, 0], b: [6, 0], value: 1 }, { t: 'C', id: 'C1', a: [6, 0], b: [6, 6], value: 5e-3 },
        { t: 'W', a: [6, 0], b: [9, 0] }, { t: 'TERM', at: [9, 0], label: 'back EMF' }, { t: 'W', a: [0, 6], b: [6, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'transient', stop: 0.046 }, probes: [{ at: [9, 0], name: 'Back EMF' }],
      adjust: [{ id: 'R1', min: 0.5, max: 10, step: 0.1 }, { id: 'C1', min: 1e-3, max: 50e-3, step: 1e-4 }],
      goals: [
        { text: 'Start current, 2.4 to 2.6 A', measure: { i: 'R1' }, stat: 'max', min: 2.4, max: 2.6 },
        { text: 'After 46 ms the back EMF has 63% of 6 V: 3.70 to 3.88 V', measure: { v: [9, 0] }, stat: 'last', min: 3.7, max: 3.88 },
      ],
      solution: { R1: 2.4, C1: 19.2e-3 },
    },
    numeric({
      id: 'speed-in-closed-loop', reps: 3,
      vars: { k: [20, 25, 40], kp: [0.1, 0.2, 0.4], ref: [100, 150, 200] },
      prompt: (v) => r`A motor has a gain of ${v.k} (rad/s)/V. A proportional controller gives $u = K_p\,e$ with $K_p$ = ${v.kp} V per rad/s. The reference is ${v.ref} rad/s. The voltage limit is not reached in steady state. At what **speed** does the motor settle?`,
      answer: (v) => v.k * v.kp / (1 + v.k * v.kp) * v.ref, unit: 'rad/s',
      hint: 'If the error were zero, how much voltage would the motor get?',
      solution: (v) => r`Loop gain: $L$ = ${v.kp} × ${v.k} = ${n(v.kp * v.k)}.

$y = \dfrac{L}{1+L}\,r$ = ${n(v.kp * v.k)} ÷ ${n(1 + v.kp * v.k)} × ${v.ref} = **${n(v.k * v.kp / (1 + v.k * v.kp) * v.ref)} rad/s**.

Check: the error is ${n(v.ref / (1 + v.k * v.kp))} rad/s, which gives ${n(v.kp * v.ref / (1 + v.k * v.kp))} V, and that voltage times ${v.k} is the same speed.`,
    }),
    numeric({
      id: 'load-disturbance',
      vars: { d: [30, 50, 80], k: [25, 40], kp: [0.1, 0.4, 0.6] },
      prompt: (v) => r`Without feedback, a sudden load slows a motor by ${v.d} rad/s. Now you add proportional control with $K_p$ = ${v.kp} V per rad/s. The motor gain is ${v.k} (rad/s)/V. By how many **rad/s** does the same load slow the motor now?`,
      answer: (v) => v.d / (1 + v.k * v.kp), unit: 'rad/s',
      hint: 'When the speed drops, the controller adds voltage. The loop gain tells how strongly it fights back.',
      solution: (v) => r`$L$ = ${v.kp} × ${v.k} = ${n(v.kp * v.k)}.

Drop = $d/(1+L)$ = ${v.d} ÷ ${n(1 + v.k * v.kp)} = **${n(v.d / (1 + v.k * v.kp))} rad/s**.`,
    }),
    {
      id: 'heater-reads-cold', kind: 'fault',
      prompt: 'A heater loop misbehaves, because the controller believes that the block is at the wrong temperature. The sensor `RT` has 10 kΩ at 25 °C and less when it is hot, and the block is at 25 °C now. The controller reads the point between `R1` and `RT`: 2.5 V is correct. Find the fault in the sensor circuit.',
      hint: 'Which of the two resistors pulls the point up, and which one pulls it down?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 9], value: 5 }, { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 10e3 },
        { t: 'R', id: 'RT', a: [5, 3], b: [5, 6], value: 10e3 }, { t: 'R', a: [5, 6], b: [5, 9], value: 100, label: 'protection 100 Ω' },
        { t: 'W', a: [5, 3], b: [9, 3] }, { t: 'TERM', at: [9, 3], label: 'to controller' }, { t: 'W', a: [0, 9], b: [5, 9] }, { t: 'GND', at: [0, 9] },
      ],
      faults: [
        { id: 'RT', how: 'open', why: 'The point is pulled up to 5 V. To the controller this looks like an extremely cold block, so it heats without end. This is the most dangerous sensor fault, and a broken cable is enough. Good firmware treats readings near 5 V as an error.' },
        { id: 'RT', how: 'short', why: 'Only about 50 mV are left across the 100 Ω. The controller sees an extremely hot block and switches off. Annoying, but safe.' },
        { id: 'R1', how: 'open', why: 'Nothing pulls the point up, and no current flows: exactly 0 V everywhere below R1.' },
        { id: 'RT', how: 'value', value: 30e3, why: 'The sensor has three times its correct resistance at 25 °C. It is a wrong type or damaged, and the block will be much too hot when the controller is content.' },
      ],
    },
    numeric({
      id: 'sensor-scale-error',
      vars: { r: [80, 125, 200], s: [0.92, 0.95, 1.04] },
      prompt: (v) => r`An oven loop works without any remaining error: the **measured** temperature is exactly ${v.r} °C. But the sensor shows ${v.s} times the real temperature in °C. How **hot** is the oven really?`,
      answer: (v) => v.r / v.s, unit: '°C',
      hint: 'The loop changes the oven until the number from the sensor is right.',
      solution: (v) => r`The loop makes ${v.s} × $T$ = ${v.r}, so $T$ = ${v.r} ÷ ${v.s} = **${n(v.r / v.s)} °C**.

A higher gain does not help. Feedback removes errors of the plant, never errors of the sensor, so money for accuracy belongs in the sensor.`,
    }),
    {
      id: 'open-against-closed', kind: 'build',
      prompt: r`Compare a motor without and with feedback. The motor has $K$ = 25 (rad/s)/V and τ = 50 ms. A load hits it after 0.5 s. In a Colab notebook:

${F}py
K, tau = 25, 0.05

def run(closed, Kp=0.4, r=200, dt=1e-4):
    w = 0.0
    out = []
    for k in range(int(1.0 / dt)):
        d = -50 if k * dt >= 0.5 else 0       # load, in rad/s of lost speed
        u = Kp * (r - w) if closed else r / K
        w += dt * (K * u + d - w) / tau
        out.append(w)
    return out

for closed in (False, True):
    out = run(closed)
    before, after = out[4999], out[-1]
    t63 = next(k for k, w in enumerate(out) if w >= 0.632 * before) * 1e-4
    print(closed, round(before, 1), round(after, 1), 't63 =', round(t63, 4), 's')
${F}`,
      steps: [
        'Calculate the final speed before and after the load, for open loop and for closed loop.',
        'Run it and compare all four speeds.',
        'Compare the two times to reach 63%. Which system is faster, and by what factor?',
        'Print the largest voltage in the closed loop. Could you do this with a 12 V supply?',
      ],
      checks: [
        { ask: 'Closed loop: how many rad/s does the load cost?', unit: 'rad/s', min: 4.3, max: 4.8, low: 'Subtract the last speed from the speed just before the load, both from the line that starts with True.', high: 'If you see 50, you read the open loop. Everything else: check Kp = 0.4 and K = 25.' },
        { ask: 'Time to 63%: open loop divided by closed loop', unit: '', min: 10, max: 12.5, low: 'The time is measured against 63% of each own final speed. Check that the variable before is used in the t63 line.', high: 'Check dt. With a time step much larger than 0.1 ms the closed loop is not calculated well.' },
        { ask: 'Largest voltage in the closed loop', unit: 'V', min: 79, max: 81, low: 'The largest value comes in the very first step, when the speed is still 0. Print u there.', high: 'u = Kp × (r − w) can never be more than Kp × r here. Check the sign of w.' },
      ],
      expect: r`Open loop: 200.0, then 150.0 rad/s, with 50 ms to reach 63%.

Closed loop: 181.8, then 177.3 rad/s. The load costs 4.5 rad/s instead of 50. It reaches 63% in about 4.5 ms, which is 11 times faster. That factor is $1 + L$ again, with $L = 0.4 \times 25 = 10$.

The price is voltage: at the start $u$ = 0.4 × 200 = 80 V. With 12 V the controller would hit its limit, and the start would be much slower than this. The steady error (181.8 instead of 200) needs integral action, in the PID lesson.`,
    },
    numeric({
      id: 'choose-gain-for-error',
      vars: { k: [20, 25, 40], e: [2, 5, 10], ref: [100, 200] },
      prompt: (v) => r`Design decision. A conveyor motor has a gain of ${v.k} (rad/s)/V. With proportional control only, the steady speed error may be at most ${v.e}% of the ${v.ref} rad/s reference. What is the smallest **$K_p$**, in V per rad/s? Type a plain number. Then check the voltage it asks for at the start.`,
      answer: (v) => (100 / v.e - 1) / v.k, unit: '',
      hint: r`The error is $r/(1+L)$. Which $L$ do you need?`,
      solution: (v) => r`$\dfrac{1}{1+L} = \dfrac{${v.e}}{100}$, so $L$ = ${n(100 / v.e)} − 1 = ${n(100 / v.e - 1)}.

$K_p = L/K$ = ${n(100 / v.e - 1)} ÷ ${v.k} = **${n((100 / v.e - 1) / v.k)}**.

At the start the error is ${v.ref} rad/s, so the controller asks for ${n((100 / v.e - 1) / v.k * v.ref)} V. ${(100 / v.e - 1) / v.k * v.ref > 24 ? 'That is more than a 24 V supply can give: it will saturate.' : 'A 24 V supply can give this.'} High gain alone is a poor way to remove the error. Integral action does it better.`,
    }),
  ],
} satisfies Lesson

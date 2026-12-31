import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))
const twoPole = (v: { b: number; p1: number; p2: number; t: number }) => {
  const A = v.b / (v.p1 * v.p2)
  const B = v.b / (v.p1 * (v.p1 - v.p2))
  const C = v.b / (v.p2 * (v.p2 - v.p1))
  return { A, B, C, y: A + B * Math.exp(-v.p1 * v.t) + C * Math.exp(-v.p2 * v.t) }
}

export default {
  id: 'laplace',
  title: 'Laplace transforms and transfer functions',
  goal: 'After this you can turn a differential equation into a transfer function and read its speed, its final value and its stability from it.',
  videos: [
    { id: 'KqokoYr_h1A', focus: 'What the transform is, with the first three examples. You will use a table later, but see once where it comes from.' },
    { id: 'c6YnYr8KsSo', focus: 'Go back from $s$ to time by splitting a fraction into simple parts.' },
    { id: '2Xl7--Df3g8', focus: 'Why control engineers describe each block as output divided by input.' },
    { id: 'j0wJBEZdwLs', focus: 'A visual meaning for the integral behind the transform.', optional: true },
    { id: 'FE-hM1kRK4Y', focus: 'What poles tell you about an oscillator that is pushed from outside.', optional: true },
  ],
  notes: r`
**The Laplace transform changes a function of time into a function of $s$, where a derivative becomes a multiplication.**

$$
\frac{d}{dt}\;\rightarrow\;s \qquad \int dt\;\rightarrow\;\frac{1}{s} \qquad \text{(starting from rest)}
$$

$s$ is a complex number with the unit 1/s. For a steady sine wave, put in $s = j\omega$.

| Time ($t \ge 0$) | Laplace |
|---|---|
| step of size 1 | $\dfrac{1}{s}$ |
| ramp $t$ | $\dfrac{1}{s^2}$ |
| $e^{-at}$ | $\dfrac{1}{s+a}$ |
| $\sin(\omega t)$ | $\dfrac{\omega}{s^2+\omega^2}$ |

**Transfer function:** $G(s) = \dfrac{\text{output}}{\text{input}}$. First-order plant: $\tau\dot y + y = K u$ becomes $G(s) = \dfrac{K}{\tau s + 1}$.

- **Poles:** the values of $s$ that make the denominator zero. A pole at $-a$ gives a term $e^{-at}$ with time constant $1/a$. The pole closest to zero is the slowest and usually decides the speed.
- **Stable:** all poles have a negative real part.
- **Final value** after a step of size $U$: $U \times G(0)$, only if $G$ is stable.
- **Blocks in series** multiply. **Closed loop** with controller $C$ and a perfect sensor:

$$
T(s) = \frac{C\,G}{1 + C\,G}
$$

**Example.** $G = \dfrac{25}{0.05s+1}$ and $C = 0.4$ give $T = \dfrac{10}{0.05s + 11}$. The pole moves from −20 to −220: eleven times faster.

**Common mistake:** using $G(0)$ on an unstable system. The formula gives a number, but the real output never settles.
`,
  exercises: [
    {
      id: 'pole-to-behaviour', kind: 'match',
      prompt: 'Match each transfer function to what its output does after a step at the input.',
      pairs: [
        [r`$\dfrac{1}{s + 5}$`, 'Settles smoothly with a time constant of 0.2 s'],
        [r`$\dfrac{1}{s + 0.5}$`, 'Settles smoothly with a time constant of 2 s'],
        [r`$\dfrac{1}{s}$`, 'Rises in a straight line, without end'],
        [r`$\dfrac{1}{s - 5}$`, 'Grows faster and faster'],
        [r`$\dfrac{1}{s^2 + 25}$`, 'Oscillates forever, with the same height'],
      ],
      why: r`Look only at the poles: −5, −0.5, 0, +5 and ±j5. A negative real pole decays, and the further left it is, the faster. A pole at zero adds up its input (an integrator). A pole on the right grows. Two poles on the imaginary axis oscillate without damping.`,
    },
    {
      id: 'pole-map-lab', kind: 'lab', lab: 'pole-map',
      prompt: 'Drag the poles and watch the step response. Find out what moving left, moving up and moving on a line through zero each change, and when you may forget a third pole.',
    },
    {
      id: 'rc-transfer-function', kind: 'choice',
      prompt: r`A capacitor has the impedance $1/(sC)$. What is $V_{out}/V_{in}$ for this circuit?`,
      schematic: [
        { t: 'V', a: [0, 0], b: [0, 4], label: 'Vin' },
        { t: 'R', a: [0, 0], b: [5, 0], label: 'R' }, { t: 'DOT', at: [5, 0] },
        { t: 'C', a: [5, 0], b: [5, 4], label: 'C' }, { t: 'W', a: [0, 4], b: [5, 4] }, { t: 'GND', at: [5, 4] },
        { t: 'W', a: [5, 0], b: [8, 0] }, { t: 'TERM', at: [8, 0], label: 'Vout' },
      ],
      options: [
        { text: r`$\dfrac{1}{sRC + 1}$`, correct: true, why: r`Voltage divider: $\dfrac{1/(sC)}{R + 1/(sC)}$. Multiply top and bottom by $sC$. At $s=0$ the result is 1, and a charged capacitor does carry the full DC voltage.` },
        { text: r`$\dfrac{sRC}{sRC + 1}$`, why: r`This is the voltage across the **resistor**. At $s = 0$ it gives 0, but after a long time this output is equal to the input.` },
        { text: r`$\dfrac{1}{sRC}$`, why: r`This forgets that the capacitor voltage works against the input. It would be a perfect integrator that rises without end.` },
        { text: r`$\dfrac{1}{s + RC}$`, why: r`Check the units: $s$ is 1/seconds and $RC$ is seconds, so they cannot be added. The product $sRC$ has no unit.` },
      ],
    },
    {
      id: 'lead-network', kind: 'circuit',
      prompt: r`This network speeds up a slow signal. With $Z$ for R1 parallel to C1, its transfer function is $R_2/(R_2 + Z)$. It has a **zero** (a value of $s$ where the numerator is zero) at $-\dfrac{1}{R_1C_1}$ and a **pole** at $-\dfrac{1}{(R_1 \parallel R_2)\,C_1}$. Choose ${'`R2`'} and ${'`C1`'} for a zero near −100 and a pole near −1000.`,
      hint: 'R1 is fixed, so the zero gives C1 directly. Then ask: how much smaller than R1 must the parallel pair be?',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 1, freq: 50 }, { t: 'W', a: [0, 0], b: [3, 0] }, { t: 'R', a: [3, 0], b: [7, 0], value: 10e3, label: 'R1 10 kΩ' },
        { t: 'W', a: [3, 0], b: [3, -3] }, { t: 'C', id: 'C1', a: [3, -3], b: [7, -3], value: 10e-9 }, { t: 'W', a: [7, -3], b: [7, 0] },
        { t: 'R', id: 'R2', a: [7, 0], b: [7, 6], value: 10e3 }, { t: 'W', a: [7, 0], b: [10, 0] }, { t: 'TERM', at: [10, 0], label: 'Vout' }, { t: 'W', a: [0, 6], b: [7, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'ac', from: 1, to: 10e3 }, probes: [{ at: [10, 0], name: 'Vout' }],
      adjust: [{ id: 'R2', min: 100, max: 100e3, e12: true }, { id: 'C1', min: 1e-9, max: 10e-6, e12: true }],
      goals: [
        { text: 'Slow signals become about 10 times smaller: −21.5 to −18.5 dB at 1 Hz', measure: { v: [10, 0] }, stat: 'db', freq: 1, min: -21.5, max: -18.5 },
        { text: 'Between zero and pole the output leads: +52° to +58° at 50 Hz', measure: { v: [10, 0] }, stat: 'deg', freq: 50, min: 52, max: 58 },
        { text: 'Fast signals pass: above −0.5 dB at 5 kHz', measure: { v: [10, 0] }, stat: 'db', freq: 5e3, min: -0.5 },
      ],
      solution: { R2: 1.2e3, C1: 1e-6 },
    },
    numeric({
      id: 'final-value',
      vars: { b: [400, 900, 1200], a1: [12, 30], a0: [50, 80, 200], u: [3, 6, 12] },
      prompt: (v) => r`From voltage to speed, a motor has the transfer function

$$
G(s) = \frac{${v.b}}{s^2 + ${v.a1}s + ${v.a0}}
$$

You switch on ${v.u} V. What is the **final speed** in rad/s?`,
      answer: (v) => v.u * v.b / v.a0, unit: 'rad/s',
      hint: 'In the end nothing changes any more. Which value of s means "no change"?',
      solution: (v) => r`All coefficients of this second-order denominator are positive, so it is stable and the final value exists.

$G(0)$ = ${v.b} ÷ ${v.a0} = ${n(v.b / v.a0)} (rad/s)/V.

Final speed: ${v.u} V × ${n(v.b / v.a0)} = **${n(v.u * v.b / v.a0)} rad/s**.`,
    }),
    numeric({
      id: 'slowest-pole',
      vars: { p1: [2, 4, 5], p2: [20, 50, 100] },
      prompt: (v) => r`A plant has the denominator $s^2 + ${v.p1 + v.p2}s + ${v.p1 * v.p2}$. What is its **slowest time constant**?`,
      answer: (v) => 1 / v.p1, unit: 's',
      hint: 'Find the two roots. Which one is closer to zero?',
      solution: (v) => r`Two numbers with the sum ${v.p1 + v.p2} and the product ${v.p1 * v.p2}: ${v.p1} and ${v.p2}. The poles are −${v.p1} and −${v.p2}.

Slowest: 1 ÷ ${v.p1} = **${si(1 / v.p1, 's')}**.

The other pole has ${si(1 / v.p2, 's')}, which is ${n(v.p2 / v.p1)} times faster, so you can often leave it out of the model.`,
    }),
    {
      id: 'two-pole-step', kind: 'sketch',
      prompt: r`A system has the poles −2 and −20, and its output ends at 1 after a step. The slow pole takes most of the response, but at the very start the output leaves zero **without a jump in slope**. Draw the step response.`,
      x: { label: 'Time', min: 0, max: 2.5, unit: 's' }, y: { label: 'Output', min: 0, max: 1.2 },
      handles: [0, 0.25, 0.5, 1, 1.5, 2.5], target: (t) => 1 - (20 * Math.exp(-2 * t) - 2 * Math.exp(-20 * t)) / 18, tolerance: 0.07,
      hint: 'Use only the time constant of the pole that is closest to zero. Where is the output after one, two and three of these times?',
      why: r`The pole at −2 has a time constant of 0.5 s, so the curve is near 59% after 0.5 s and 85% after 1 s. The pole at −20 is gone after 0.2 s and only delays everything by about 50 ms. This is why a first-order model is often good enough.`,
    },
    numeric({
      id: 'swing-from-denominator',
      vars: { b: [4, 8, 12], c: [100, 200, 400] },
      prompt: (v) => r`A system has the denominator $s^2 + ${v.b}s + ${v.c}$. Its step response swings. How long does **one full swing** take?`,
      answer: (v) => (2 * Math.PI) / Math.sqrt(v.c - v.b ** 2 / 4), unit: 's',
      hint: r`Solve the quadratic equation. The imaginary part of the poles is the frequency of the swing in rad/s.`,
      solution: (v) => r`Poles: $-${v.b / 2} \pm j\sqrt{${v.c} - ${(v.b / 2) ** 2}}$ = −${v.b / 2} ± j${n(Math.sqrt(v.c - v.b ** 2 / 4))}.

One swing: 2π ÷ ${n(Math.sqrt(v.c - v.b ** 2 / 4))} = **${si((2 * Math.PI) / Math.sqrt(v.c - v.b ** 2 / 4), 's')}**.

The real part −${v.b / 2} says how fast it dies out: the swing loses 63% of its size every ${si(2 / v.b, 's')}.`,
    }),
    numeric({
      id: 'back-to-time',
      vars: { b: [40, 100], p1: [2, 4], p2: [10, 20], t: [0.2, 0.5] },
      prompt: (v) => r`The step response of a system is

$$
Y(s) = \frac{${v.b}}{s\,(s + ${v.p1})(s + ${v.p2})}
$$

Split it into simple fractions. What is the **value of $y$** at $t$ = ${v.t} s? Type a plain number.`,
      answer: (v) => twoPole(v).y, unit: '',
      hint: r`Write $Y = \dfrac{A}{s} + \dfrac{B}{s+p_1} + \dfrac{C}{s+p_2}$. To find one letter, cover its factor and put its pole into the rest.`,
      solution: (v) => r`$A$ (at $s = 0$) = ${v.b} ÷ (${v.p1} × ${v.p2}) = ${n(twoPole(v).A)}.

$B$ (at $s = -${v.p1}$) = ${v.b} ÷ (−${v.p1} × ${v.p2 - v.p1}) = ${n(twoPole(v).B)}.

$C$ (at $s = -${v.p2}$) = ${v.b} ÷ (−${v.p2} × −${v.p2 - v.p1}) = ${n(twoPole(v).C)}.

$y(t) = A + B\,e^{-${v.p1}t} + C\,e^{-${v.p2}t}$. At ${v.t} s the exponentials are ${n(Math.exp(-v.p1 * v.t))} and ${n(Math.exp(-v.p2 * v.t))}, so $y$ = **${n(twoPole(v).y)}**.

Check: at $t = 0$ the sum $A + B + C$ is 0, as it must be.`,
    }),
    numeric({
      id: 'closed-loop-pole', reps: 3,
      vars: { k: [20, 40], tau: [0.05, 0.1, 0.2], kp: [0.1, 0.3, 0.5] },
      prompt: (v) => r`The plant $\dfrac{${v.k}}{${v.tau}s + 1}$ gets a proportional controller with $K_p$ = ${v.kp} and a perfect sensor. Where is the **pole of the closed loop**, in 1/s? Give the sign too, as a plain number.`,
      answer: (v) => -(1 + v.k * v.kp) / v.tau, unit: '',
      hint: 'Write the closed loop formula and multiply numerator and denominator until only one fraction is left.',
      solution: (v) => r`$T = \dfrac{${n(v.k * v.kp)}}{${v.tau}s + 1 + ${n(v.k * v.kp)}}$. The denominator is zero at $s$ = −${n(1 + v.k * v.kp)} ÷ ${v.tau} = **−${n((1 + v.k * v.kp) / v.tau)}**.

Without feedback the pole was at −${n(1 / v.tau)}. Feedback moved it ${n(1 + v.k * v.kp)} times further to the left, so the loop is that much faster.`,
    }),
    {
      id: 'poles-in-python', kind: 'build',
      prompt: r`Let a library do the algebra. In a Colab notebook, install it with **!pip install control** in a cell of its own, then:

${F}py
import control as ct

s = ct.tf('s')
Kp = 0.4
G = 25 / (0.05 * s + 1)                       # motor
T = ct.feedback(Kp * G, 1)
print('open loop pole  ', G.poles())
print('closed loop pole', T.poles(), ' final value', ct.dcgain(T))

G2 = G / (0.005 * s + 1)                      # plus a 5 ms lag, for example a filter
T2 = ct.feedback(Kp * G2, 1)
print('with extra lag  ', T2.poles())
print('overshoot', ct.step_info(T2)['Overshoot'], '%')
${F}`,
      steps: [
        'Calculate the closed-loop pole and the final value of the first loop by hand.',
        'Run it and compare.',
        'Look at the poles of the second loop. What is new about them?',
        'Raise Kp to 2 and run again. Which part of the poles changes: the real part or the imaginary part?',
      ],
      checks: [
        { ask: 'Pole of the first closed loop (type the number with its sign)', unit: '', min: -222, max: -218, low: 'Further left than expected: check that Kp is 0.4 and that the denominator is 0.05 s + 1.', high: '−20 is the pole of the motor alone. Look at the line closed loop pole.' },
        { ask: 'Overshoot of the second loop with Kp = 0.4, in percent', unit: '%', min: 13.5, max: 15.5, low: 'With 0% you looked at the first loop T. The question is about T2, which has the extra lag.', high: 'Too much overshoot means a larger Kp or a longer lag. Set Kp back to 0.4 and the lag to 0.005.' },
        { ask: 'Imaginary part of the poles of the second loop with Kp = 2', unit: '', min: 430, max: 446, low: 'About 179 belongs to Kp = 0.4. Change Kp and run the whole cell again.', high: 'Check that only Kp changed. The real part must still be −110.' },
      ],
      expect: r`First loop: pole at −220, final value 0.909. By hand: $T = 10/(0.05s + 11)$.

With the extra 5 ms lag the poles are −110 ± j178.6: a complex pair, so the response now overshoots, by about 14.4%.

With $K_p$ = 2 the real part stays at −110 and only the imaginary part grows, to about ±j440. More gain gives faster and longer ringing, but it does not settle sooner. A small lag that you ignored on paper decides how much gain you can use.`,
    },
    numeric({
      id: 'gain-for-speed',
      vars: { k: [20, 25, 40], tau: [0.05, 0.1, 0.2], f: [4, 5, 10] },
      prompt: (v) => r`Design decision. A motor has the transfer function $\dfrac{${v.k}}{${v.tau}s + 1}$ from volts to rad/s. The closed loop must have a time constant of ${si(v.tau / v.f, 's')}. Which proportional gain **$K_p$** (V per rad/s) do you choose? Type a plain number.`,
      answer: (v) => (v.f - 1) / v.k, unit: '',
      hint: r`Write $T(s)$ with $C = K_p$ and find its pole.`,
      solution: (v) => r`$T = \dfrac{${v.k}K_p}{${v.tau}s + 1 + ${v.k}K_p}$, with the time constant $\dfrac{${v.tau}}{1 + ${v.k}K_p}$.

It must be ${v.f} times shorter than ${si(v.tau, 's')}, so $1 + ${v.k}K_p = ${v.f}$.

$K_p$ = ${v.f - 1} ÷ ${v.k} = **${n((v.f - 1) / v.k)}**.

This only holds while the driver does not reach its voltage limit. A 100 rad/s step asks for ${n((v.f - 1) / v.k * 100)} V at the start.`,
    }),
  ],
} satisfies Lesson

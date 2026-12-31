import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const n = (x: number) => String(Number(x.toPrecision(3)))
const zetaOf = (os: number) => -Math.log(os / 100) / Math.hypot(Math.PI, Math.log(os / 100))
const overshoot = (z: number) => z < 1 ? 100 * Math.exp(-Math.PI * z / Math.sqrt(1 - z * z)) : 0
/** Step response for ζ < 1. */
const step = (z: number, wn: number, t: number) => {
  const wd = wn * Math.sqrt(1 - z * z)
  return 1 - Math.exp(-z * wn * t) * (Math.cos(wd * t) + (z * wn / wd) * Math.sin(wd * t))
}

export default {
  id: 'second-order',
  title: 'First and second order response',
  goal: 'After this you can read damping and natural frequency from a measured step response, and choose a gain that gives the overshoot you accept.',
  videos: [
    { id: 'USH75nuHV6w', focus: 'Why engineers test with a step, and which numbers they read from the curve.' },
    { id: 'ZqzLugaRiJs', focus: 'The names for the parts of the response: rise time, peak time, overshoot, settling time.' },
    { id: 'pzRTyxf31fw', focus: 'What the damping ratio and the natural frequency do to the curve.' },
    { id: 'J8MeWZ3WJao', focus: 'More detail on second order systems and their formulas.', optional: true },
  ],
  notes: r`
**A step response is the fingerprint of a system. Two numbers, $\zeta$ and $\omega_n$, describe most of them.**

**First order:** no overshoot. 63% after $\tau$, and inside a ±2% band after about $4\tau$.

**Second order:**

$$
T(s) = \frac{\omega_n^2}{s^2 + 2\zeta\omega_n s + \omega_n^2}
$$

$\omega_n$ is the natural frequency in rad/s (written $\omega_0$ for circuits), $\zeta$ the damping ratio, without a unit.

| Quantity, for $\zeta < 1$ | Formula |
|---|---|
| Poles | $-\zeta\omega_n \pm j\,\omega_n\sqrt{1-\zeta^2}$ |
| Peak time (s) | $t_p = \dfrac{\pi}{\omega_n\sqrt{1-\zeta^2}}$ |
| Overshoot (fraction) | $M = e^{-\pi\zeta/\sqrt{1-\zeta^2}}$ |
| Settling time to ±2% (s) | $t_s \approx \dfrac{4}{\zeta\omega_n}$ |

Backwards, from a measured overshoot: $\zeta = \dfrac{-\ln M}{\sqrt{\pi^2 + (\ln M)^2}}$.

**Values worth remembering:** $\zeta = 0.5$ gives 16% overshoot, $0.7$ gives 4.6%, and $1$ gives none.

**Position servo with P control.** The plant from volts to shaft angle is $\dfrac{K}{s(\tau s + 1)}$. With gain $K_p$ in V/rad:

$$
\omega_n = \sqrt{\frac{K K_p}{\tau}} \qquad \zeta = \frac{1}{2\sqrt{K K_p \tau}}
$$

More gain is faster, but it has **less** damping.

**Common mistake:** calculating overshoot from zero. It counts from the final value: a peak of 5.8 V on the way to 5 V is 16%.
`,
  exercises: [
    {
      id: 'compare-two-systems', kind: 'choice',
      prompt: r`System A has poles at $-10 \pm j10$. System B has poles at $-10 \pm j50$. How do their step responses compare?`,
      options: [
        { text: 'Both settle in about 0.4 s, but B overshoots much more', correct: true, why: r`The real part (−10) sets how fast the ringing dies out: 4 ÷ 10 = 0.4 s for both. The imaginary part sets the ringing frequency. B has $\zeta \approx 0.2$, A has $\zeta \approx 0.7$.` },
        { text: 'B settles about five times faster, because its poles are further out', why: r`Distance from zero is $\omega_n$. It makes B **rise** faster, but settling depends on the real part, which is the same.` },
        { text: 'Both overshoot the same amount, because the real parts are equal', why: r`Overshoot depends on the **angle** of the poles, so on the ratio of the two parts. The ratio is very different here.` },
        { text: 'A is unstable and B is stable, because B has a larger imaginary part', why: 'Stability depends only on the sign of the real part. It is negative in both systems, so both are stable.' },
      ],
    },
    {
      id: 'draw-a-step-response', kind: 'sketch',
      prompt: r`A system has $\zeta$ = 0.5 and $\omega_n$ = 10 rad/s. Calculate the peak time and the overshoot, then draw its response to a step of size 1.`,
      x: { label: 'Time', min: 0, max: 1.1, unit: 's' }, y: { label: 'Output', min: 0, max: 1.5 },
      handles: [0, 0.12, 0.2, 0.36, 0.54, 0.73, 1.1], target: (t) => step(0.5, 10, t), tolerance: 0.08,
      hint: 'Put the highest point in first. One half swing later the curve is a little below 1.',
      why: r`The peak comes at $\pi/(10 \times 0.866)$ = 0.36 s and is 16% above the final value. Half a swing later, at 0.73 s, it is 3% below. After $4/(0.5 \times 10)$ = 0.8 s it stays inside ±2%.`,
    },
    numeric({
      id: 'peak-value', reps: 3,
      vars: { z: [0.3, 0.4, 0.5, 0.6], final: [5, 12, 100] },
      prompt: (v) => r`A system with a damping ratio of ${v.z} starts at 0 and settles at ${v.final}. What is the **highest value** it reaches after the step? Type a plain number.`,
      answer: (v) => v.final * (1 + overshoot(v.z) / 100), unit: '',
      hint: 'The overshoot formula gives a fraction of the final value. The peak is more than that.',
      solution: (v) => r`$M = e^{-\pi \times ${v.z}/\sqrt{1 - ${v.z}^2}}$ = ${n(overshoot(v.z) / 100)}.

Peak: ${v.final} × (1 + ${n(overshoot(v.z) / 100)}) = **${n(v.final * (1 + overshoot(v.z) / 100))}**.

Parts must survive the peak, not the final value: a voltage rating, an end stop, a pressure limit.`,
    }),
    {
      id: 'shape-the-response', kind: 'lab', lab: 'second-order',
      prompt: r`Change the damping ratio and the natural frequency and watch the step response and the poles. Find out: which of the two changes the overshoot? Which one changes only the time scale? What is the smallest damping that keeps the overshoot under 5%?`,
    },
    numeric({
      id: 'damping-from-overshoot',
      vars: { final: [2, 5, 90], os: [8, 16, 25, 40] },
      prompt: (v) => r`You record a step response. The output settles at ${v.final} (in the unit of the sensor) and its highest peak is ${n(v.final * (1 + v.os / 100))}. What is the **damping ratio** ζ? Type a plain number.`,
      answer: (v) => zetaOf(v.os), unit: '', tolerance: 0.03,
      hint: 'First write the overshoot as a fraction of the final value.',
      solution: (v) => r`$M$ = (${n(v.final * (1 + v.os / 100))} − ${v.final}) ÷ ${v.final} = ${n(v.os / 100)}, and $\ln M$ = ${n(Math.log(v.os / 100))}.

$\zeta$ = ${n(-Math.log(v.os / 100))} ÷ √(π² + ${n(-Math.log(v.os / 100))}²) = ${n(-Math.log(v.os / 100))} ÷ ${n(Math.hypot(Math.PI, Math.log(v.os / 100)))} = **${n(zetaOf(v.os))}**.`,
    }),
    {
      id: 'damping-part', kind: 'tap',
      prompt: r`This circuit rings after a step at its input. You want **less overshoot without changing** $\omega_n$. Which part do you change?`,
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], label: 'step' }, { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], label: 'R1' }, { t: 'L', id: 'L1', a: [4, 0], b: [8, 0], label: 'L1' },
        { t: 'C', id: 'C1', a: [8, 0], b: [8, 6], label: 'C1' }, { t: 'W', a: [8, 0], b: [10, 0] }, { t: 'TERM', at: [10, 0], label: 'Vout' }, { t: 'W', a: [0, 6], b: [8, 6] }, { t: 'GND', at: [0, 6] },
      ],
      answer: ['R1'],
      hint: 'Which parts store energy, and which one turns it into heat?',
      why: r`$\omega_n = 1/\sqrt{LC}$ does not contain R. The resistor only sets how fast the energy that swings between L and C is lost: $\zeta = \frac{R}{2}\sqrt{C/L}$. In a servo, friction and the speed gain have this role.`,
      wrong: {
        L1: r`A smaller L does raise ζ, but it also changes $\omega_n$.`,
        C1: r`A larger C does raise ζ, but it also makes $\omega_n$ lower, so the whole response becomes slower.`,
        V1: 'The size of the step scales the whole curve. The overshoot in percent stays the same.',
      },
    },
    numeric({
      id: 'frequency-from-record',
      vars: { os: [10, 20, 30], tp: [0.02, 0.05, 0.12] },
      prompt: (v) => r`In a measured step response the first peak comes ${si(v.tp, 's')} after the step and is ${v.os}% above the final value. What is the **natural frequency** $\omega_n$?`,
      answer: (v) => Math.PI / (v.tp * Math.sqrt(1 - zetaOf(v.os) ** 2)), unit: 'rad/s', tolerance: 0.03,
      hint: 'The overshoot gives ζ. Then use the formula for the peak time.',
      solution: (v) => r`ζ from ${v.os}% overshoot: ${n(zetaOf(v.os))}. $\sqrt{1 - \zeta^2}$ = ${n(Math.sqrt(1 - zetaOf(v.os) ** 2))}.

$\omega_n = \dfrac{\pi}{t_p\sqrt{1-\zeta^2}}$ = 3.142 ÷ (${v.tp} × ${n(Math.sqrt(1 - zetaOf(v.os) ** 2))}) = **${n(Math.PI / (v.tp * Math.sqrt(1 - zetaOf(v.os) ** 2)))} rad/s**.

Two readings from one curve gave the complete model: ζ and $\omega_n$.`,
    }),
    {
      id: 'choose-damping-resistor', kind: 'circuit',
      prompt: 'The supply for a sensor comes through a coil and a capacitor. After switch-on the output shoots far above 5 V. The sensor takes almost no current and breaks at 5.5 V. Choose `R1` so that the output is fast **and** safe. The measurement starts 0.45 ms after switch-on.',
      hint: 'Which damping ratio gives only a few percent of overshoot? Calculate R from it and take a standard value.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 5 }, { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], value: 10 }, { t: 'L', id: 'L1', a: [4, 0], b: [8, 0], value: 10e-3 },
        { t: 'C', id: 'C1', a: [8, 0], b: [8, 6], value: 1e-6 }, { t: 'W', a: [8, 0], b: [10, 0] }, { t: 'TERM', at: [10, 0], label: 'Vout' }, { t: 'W', a: [0, 6], b: [8, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'transient', stop: 2.5e-3, from: 0.45e-3 }, probes: [{ at: [10, 0], name: 'Vout' }],
      adjust: [{ id: 'R1', min: 10, max: 1e3, e12: true }],
      goals: [
        { text: 'Highest output, at most 5.25 V', measure: { v: [10, 0] }, stat: 'max', max: 5.25 },
        { text: 'From 0.45 ms on, the output is never below 4.9 V', measure: { v: [10, 0] }, stat: 'min', min: 4.9 },
      ],
      solution: { R1: 150 },
    },
    numeric({
      id: 'settling-time',
      vars: { z: [0.4, 0.5, 0.7], f: [2, 5, 12] },
      prompt: (v) => r`A robot axis has a damping ratio of ${v.z} and a natural frequency of ${v.f} **Hz**. How **long** after a step until it stays within ±2% of the target?`,
      answer: (v) => 4 / (v.z * 2 * Math.PI * v.f), unit: 's', tolerance: 0.03,
      hint: 'The formula wants the natural frequency in rad/s.',
      solution: (v) => r`$\omega_n$ = 2π × ${v.f} = ${n(2 * Math.PI * v.f)} rad/s.

$t_s \approx \dfrac{4}{\zeta\omega_n}$ = 4 ÷ (${v.z} × ${n(2 * Math.PI * v.f)}) = **${si(4 / (v.z * 2 * Math.PI * v.f), 's')}**.

If you forget the 2π, the result is 6.3 times too long.`,
    }),
    numeric({
      id: 'servo-damping',
      vars: { k: [20, 25, 40], kp: [0.8, 1.6, 3], tau: [0.05, 0.08] },
      prompt: (v) => r`A position servo has the plant $\dfrac{${v.k}}{s(${v.tau}s + 1)}$ from volts to radians and a P controller with $K_p$ = ${v.kp} V/rad. What is the **damping ratio** ζ? Type a plain number.`,
      answer: (v) => 1 / (2 * Math.sqrt(v.k * v.kp * v.tau)), unit: '',
      hint: 'Use the servo formulas in the notes, or write the closed loop and compare it with the standard form.',
      solution: (v) => r`$K K_p \tau$ = ${v.k} × ${v.kp} × ${v.tau} = ${n(v.k * v.kp * v.tau)}.

$\zeta$ = 1 ÷ (2 × √${n(v.k * v.kp * v.tau)}) = **${n(1 / (2 * Math.sqrt(v.k * v.kp * v.tau)))}**.

The overshoot will be about ${n(overshoot(1 / (2 * Math.sqrt(v.k * v.kp * v.tau))))}%.`,
    }),
    {
      id: 'ringing-rlc', kind: 'build', sim: 'blank',
      prompt: 'A series R, L, C circuit follows the same equation as a servo, so you can study a servo response in a circuit simulator. The output is the capacitor voltage.',
      steps: [
        r`Calculate first, for L = 10 mH, C = 1 µF and R = 40 Ω: $\omega_n = 1/\sqrt{LC}$, $\zeta = \frac{R}{2}\sqrt{C/L}$, then the peak time and the peak voltage for a 5 V step.`,
        'Build it: a Square Wave Source (1-terminal) with max voltage 2.5 V, DC offset 2.5 V and 100 Hz, then R, L and C in series, then a ground at the free end of C. Edit the inductor and set its series resistance to 0.',
        'Open Options, Other Options, and set the time step to 1 µs.',
        'View the capacitor in a scope. Measure the highest voltage and the time from the step to that peak.',
        'Change R until the overshoot is about 5%. Compare your R with the value you calculate for ζ = 0.7.',
      ],
      checks: [
        { ask: 'Highest capacitor voltage with R = 40 Ω', unit: 'V', min: 7.3, max: 7.9, low: 'There is more resistance in the loop than 40 Ω, or the time step is too coarse. Set the series resistance of the inductor to 0 and the time step to 1 µs.', high: 'Too little damping, or the capacitor was still charged from the period before. Check R and that the frequency is 100 Hz.' },
        { ask: 'Time from the step to this peak', unit: 's', min: 0.29e-3, max: 0.36e-3, low: 'Check L and C: 10 mH and 1 µF. Smaller values make everything faster.', high: 'Measure from the moment the source jumps to the first peak, not from peak to peak.' },
        { ask: 'R that gives about 5% overshoot', unit: 'Ω', min: 120, max: 160, low: 'With this R the peak is still above 5.5 V. 5% overshoot means a peak of 5.25 V.', high: 'Above 160 Ω the overshoot is less than 3%. Zoom in on the top of the curve.' },
      ],
      expect: r`$\omega_n$ = 10 000 rad/s and ζ = 0.2. The overshoot is 53%, so the peak is about 7.6 V, 0.32 ms after the step. The ringing is gone after about 2 ms.

For ζ = 0.7 you need R = 2 × 0.7 × √(L/C) = 140 Ω, and the peak is then about 5.23 V.

If the peak is much lower than 7.6 V, there is extra resistance in the loop: check R, the inductor and the source. After each falling edge the capacitor rings around 0 V and swings to about −2.6 V: that is the same overshoot, downwards. If it settles at −2.5 V and +2.5 V instead of 0 V and 5 V, the DC offset is missing.`,
    },
    {
      id: 'four-times-the-gain', kind: 'sketch',
      prompt: r`The dashed curve is a position servo with P control: $\tau$ = 0.1 s and $\zeta$ = 0.7. Now $K_p$ becomes **four times larger**. Calculate the new $\omega_n$ and $\zeta$ and draw the new response.`,
      x: { label: 'Time', min: 0, max: 1, unit: 's' }, y: { label: 'Angle', min: 0, max: 1.6, unit: 'rad' },
      handles: [0, 0.1, 0.16, 0.24, 0.36, 0.48, 0.7, 1], target: (t) => step(0.35, 5 / 0.35, t), tolerance: 0.09,
      given: [{ label: 'old gain', f: (t) => step(0.7, 5 / 0.7, t) }],
      hint: r`Both formulas contain $\sqrt{K_p}$, one above and one below the line. What happens to the product $\zeta\omega_n$?`,
      why: r`$\omega_n$ doubles from 7.1 to 14.3 rad/s and ζ halves to 0.35. The first peak comes much earlier, at 0.24 s, but it is 31% too high. $\zeta\omega_n$ = 5 is the same as before, so both curves settle in about 0.8 s. The extra gain bought speed at the start and nothing at the end.`,
    },
    {
      id: 'heavier-tool', kind: 'choice',
      prompt: 'A robot joint with P control had 5% overshoot. After a heavier tool was mounted, the peak comes later **and** the overshoot is 20%. Nobody touched the controller. What happened?',
      options: [
        { text: r`The time constant of the motor with load became larger, so $\omega_n$ and ζ both fell`, correct: true, why: r`More inertia means a larger τ. In the servo formulas τ is under the root of $\omega_n$ and also lowers ζ. Lower $K_p$ or add damping for the new tool.` },
        { text: r`The gain of the motor became larger, so $\omega_n$ rose and ζ fell`, why: 'A higher gain also gives more overshoot, but then the peak would come **earlier**. Here it comes later.' },
        { text: r`The friction of the joint became larger, so ζ rose and $\omega_n$ stayed`, why: 'More friction means more damping, so the overshoot would become smaller, not four times larger.' },
        { text: 'The encoder now counts too slowly, so the whole time axis is stretched', why: 'A stretched time axis moves the peak but leaves the overshoot at 5%. Overshoot depends only on the shape.' },
      ],
    },
    {
      id: 'hot-plug-ringing', kind: 'circuit',
      prompt: 'You plug a board into 12 V. The cable (10 µH) and the ceramic input capacitor (10 µF) ring, and the input goes far above 12 V. The usual cure is a second, larger capacitor `CD` with a resistor `RD` in series. Choose both: the peak must stay below 16 V, and the current into the plug below 16 A.',
      hint: r`Damping works best when RD is close to $\sqrt{L/C}$. A larger CD helps the peak but needs more charge at the start.`,
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 12 }, { t: 'R', a: [0, 0], b: [3, 0], value: 0.05, label: 'cable 50 mΩ' }, { t: 'L', id: 'L1', a: [3, 0], b: [6, 0], value: 10e-6 },
        { t: 'C', id: 'C1', a: [6, 0], b: [6, 6], value: 10e-6 }, { t: 'W', a: [6, 0], b: [13, 0] }, { t: 'R', id: 'RD', a: [10, 0], b: [10, 3], value: 10 }, { t: 'CP', id: 'CD', a: [10, 3], b: [10, 6], value: 10e-6 },
        { t: 'R', id: 'RL', a: [13, 0], b: [13, 6], value: 24 }, { t: 'W', a: [0, 6], b: [13, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'transient', stop: 300e-6 }, probes: [{ at: [8, 0], name: 'Input' }],
      adjust: [{ id: 'RD', min: 0.1, max: 10, e12: true }, { id: 'CD', min: 10e-6, max: 470e-6, e12: true }],
      goals: [
        { text: 'Highest input voltage, at most 16 V', measure: { v: [13, 0] }, stat: 'max', max: 16 },
        { text: 'Highest cable current, at most 16 A', measure: { i: 'L1' }, stat: 'max', max: 16 },
        { text: 'After 300 µs the input is at 11.4 to 12.6 V', measure: { v: [13, 0] }, stat: 'last', min: 11.4, max: 12.6 },
      ],
      solution: { RD: 1, CD: 47e-6 } as Record<string, number>,
    },
    numeric({
      id: 'highest-gain',
      vars: { k: [20, 25, 40], tau: [0.04, 0.05, 0.1], z: [0.5, 0.7, 1] },
      prompt: (v) => r`Design decision. A pick-and-place axis has the plant $\dfrac{${v.k}}{s(${v.tau}s + 1)}$ (V to rad) and P control. The customer accepts ${v.z === 1 ? 'no overshoot at all' : v.z === 0.7 ? 'about 5% overshoot' : 'about 16% overshoot'}, so you need ζ = ${v.z}. What is the highest **$K_p$** in V/rad? Type a plain number.`,
      answer: (v) => 1 / (4 * v.z ** 2 * v.k * v.tau), unit: '',
      hint: r`Take the formula for ζ and get $K_p$ alone. Square both sides first.`,
      solution: (v) => r`$\zeta = \dfrac{1}{2\sqrt{K K_p\tau}}$ gives $K_p = \dfrac{1}{4\zeta^2 K\tau}$.

$K_p$ = 1 ÷ (4 × ${v.z}² × ${v.k} × ${v.tau}) = **${n(1 / (4 * v.z ** 2 * v.k * v.tau))}**.

${v.z === 1 ? `At exactly ζ = 1 the settling time is about 12 τ = ${si(12 * v.tau, 's')}.` : `The settling time is then about 8 τ = ${si(8 * v.tau, 's')}. A higher gain does not make it shorter, because $\\zeta\\omega_n = 1/(2\\tau)$ does not contain the gain.`} To settle faster you need derivative action or a speed loop inside the position loop.`,
    }),
  ],
} satisfies Lesson

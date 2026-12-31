import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))

export default {
  id: 'derivatives',
  title: 'Derivatives as rates of change',
  goal: 'After this you can turn a graph or a formula into its rate of change, and use that rate to find a current, a speed or a frequency limit.',
  videos: [
    { id: '9vKqVkMQHKk', focus: 'What a derivative really is: the slope over a very small time step, not a change "at one instant".' },
    { id: 'V0xlG8gq7uc', focus: 'Learn the power rule and the chain rule well. You need the product and quotient rules much less in circuits.' },
    { id: 'm2MIpDrF7Es', focus: r`Why $e^{kt}$ is special: its slope is proportional to its own value. Every RC circuit depends on this.` },
    { id: 'S0_qX4VJhMQ', focus: 'See with pictures why the slope of a sine is a cosine.', optional: true },
    { id: 'EqlsSqET1kk', focus: 'A first look at the capacitor equations, in derivative form and in integral form.', optional: true },
  ],
  notes: r`
**The derivative tells you how fast something changes: its slope at one moment.**

$$
\frac{dv}{dt} \approx \frac{v(t+\Delta t) - v(t)}{\Delta t} \quad \text{with a very small } \Delta t
$$

If $v$ is in volts and $t$ in seconds, $dv/dt$ is in volts per second (V/s).

| Function | Derivative |
|---|---|
| constant | $0$ |
| $t^n$ | $n\,t^{n-1}$ |
| $e^{kt}$ | $k\,e^{kt}$ |
| $\sin(\omega t)$ | $\omega\cos(\omega t)$ |
| $\cos(\omega t)$ | $-\omega\sin(\omega t)$ |

The extra $k$ or $\omega$ in front comes from the **chain rule**: the slope of the outside times the slope of the inside.

**Where you meet it**

- A **capacitor** is a part that stores charge. Its current is $i = C\,\dfrac{dv}{dt}$, with the capacitance $C$ in farads (F).
- An **inductor** is a coil of wire. Its voltage is $v = L\,\dfrac{di}{dt}$, with the inductance $L$ in henries (H).
- A motor shaft at angle $\theta$ (radians) turns at speed $\omega = \dfrac{d\theta}{dt}$ in rad/s.

The next module studies capacitors and inductors in full. Here you only need these formulas.

**Example.** 100 nF, and the voltage rises 5 V in 1 ms. The slope is 5000 V/s, so $i$ = 100 nF × 5000 V/s = 0.5 mA.

**Common mistake:** thinking "high voltage means high current" in a capacitor. A steady 400 V has slope zero, so the current is zero. Only the **change** matters.
`,
  schematic: [
    { t: 'V', a: [0, 0], b: [0, 4], label: 'v(t)' },
    { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'C', a: [5, 0], b: [5, 4], label: 'C 100 nF' }, { t: 'W', a: [5, 4], b: [0, 4] },
    { t: 'GND', at: [0, 4] },
  ],
  exercises: [
    numeric({
      id: 'slope-to-current', reps: 3,
      vars: { c: [10e-9, 47e-9, 100e-9], dv: [3.3, 5], dt: [10e-6, 50e-6] },
      prompt: (v) => r`The output pin of a chip drives a wire that behaves like a ${si(v.c, 'F')} capacitor. The voltage rises in a straight line from 0 V to ${v.dv} V in ${si(v.dt, 's')}. What **current** must the pin supply during the rise?`,
      answer: (v) => v.c * v.dv / v.dt, unit: 'A',
      hint: 'A straight line has the same slope everywhere. Find the slope in V/s first.',
      solution: (v) => r`Slope: ${v.dv} V ÷ ${si(v.dt, 's')} = ${si(v.dv / v.dt, 'V/s')}.

Current: $i = C\,dv/dt$ = ${si(v.c, 'F')} × ${si(v.dv / v.dt, 'V/s')} = **${si(v.c * v.dv / v.dt, 'A')}**.`,
    }),
    {
      id: 'see-the-slope', kind: 'lab', lab: 'derivative',
      prompt: 'The upper curve is the capacitor voltage, the lower one is its current. Shrink the time step and watch the secant (the line through two points) turn into the tangent (the slope at one point). Find out: when is the current zero although the voltage is high? When is it negative?',
    },
    {
      id: 'current-of-a-ramp', kind: 'sketch',
      prompt: r`The dashed line is the voltage across a **1 µF** capacitor (read 1 mA as 1 V). It rises to 5 V in 1 ms, stays there for 2 ms, and falls to 0 V in 2 ms. Draw the **current** $i = C\,dv/dt$ in the middle of each part.`,
      x: { label: 'Time', min: 0, max: 6e-3, unit: 's' }, y: { label: 'Current', min: -6e-3, max: 6e-3, unit: 'A' },
      handles: [0.5e-3, 1.5e-3, 2.5e-3, 3.5e-3, 4.5e-3, 5.5e-3], tolerance: 0.4e-3,
      target: (t) => (t < 1e-3 ? 5e-3 : t < 3e-3 ? 0 : t < 5e-3 ? -2.5e-3 : 0),
      given: [{ label: 'Voltage, 1 mA = 1 V', f: (t) => (t < 1e-3 ? 5 * t : t < 3e-3 ? 5e-3 : t < 5e-3 ? 5e-3 - 2.5 * (t - 3e-3) : 0) }],
      hint: 'Each part is a straight line, so its slope is one number. What is the slope of a flat part?',
      why: 'Rise: 5000 V/s × 1 µF = 5 mA. Flat: 0 mA, although 5 V stand across the capacitor. Fall: −2500 V/s × 1 µF = −2.5 mA. A slower edge needs a smaller current.',
    },
    {
      id: 'derivative-rules', kind: 'match',
      prompt: 'Match each function of time with its derivative.',
      pairs: [
        [r`$5$`, r`$0$`],
        [r`$5t^3$`, r`$15t^2$`],
        [r`$5e^{-20t}$`, r`$-100\,e^{-20t}$`],
        [r`$5\sin(100t)$`, r`$500\cos(100t)$`],
        [r`$5\cos(100t)$`, r`$-500\sin(100t)$`],
      ],
      why: 'The factor 5 stays. The number that multiplies t inside comes out as an extra factor: this is the chain rule. For signals it means that fast ones have steep slopes.',
    },
    {
      id: 'slope-of-a-sine', kind: 'sketch',
      prompt: r`The voltage across a capacitor is the dashed sine (read 1 mA as 1 V). The largest current is **4 mA**. Draw the current. Do not calculate: look where the sine is steepest, and where it is flat.`,
      x: { label: 'Time', min: 0, max: 1e-3, unit: 's' }, y: { label: 'Current', min: -6e-3, max: 6e-3, unit: 'A' },
      handles: [0, 0.125e-3, 0.25e-3, 0.375e-3, 0.5e-3, 0.625e-3, 0.75e-3, 0.875e-3, 1e-3], tolerance: 0.5e-3,
      target: (t) => 4e-3 * Math.cos(2000 * Math.PI * t),
      given: [{ label: 'Voltage, 1 mA = 1 V', f: (t) => 2e-3 * Math.sin(2000 * Math.PI * t) }],
      hint: 'At the top of the voltage the slope is zero. At t = 0 the voltage is zero, but how steep is it?',
      why: 'The slope of a sine is a cosine: largest at the zero crossings, zero at the peaks. So the capacitor current reaches its peak a quarter of a period before the voltage does.',
    },
    numeric({
      id: 'shaft-speed', reps: 3,
      vars: { a: [3, 4, 6], b: [2, 5], t: [0.5, 1.5, 2] },
      prompt: (v) => r`A motor starts to accelerate. Its shaft angle in radians is $\theta(t) = ${v.a}t^2 + ${v.b}t$, with $t$ in seconds. What is the shaft **speed** at $t$ = ${v.t} s?`,
      answer: (v) => 2 * v.a * v.t + v.b, unit: 'rad/s',
      hint: 'Speed is the derivative of angle. Take the derivative first, then put in the time.',
      solution: (v) => r`Power rule on each term: $\omega(t) = d\theta/dt = ${2 * v.a}t + ${v.b}$.

At $t$ = ${v.t} s: $\omega$ = ${2 * v.a} × ${v.t} + ${v.b} = **${n(2 * v.a * v.t + v.b)} rad/s**.

Dividing the angle by the time gives the average speed since the start, which is lower.`,
    }),
    {
      id: 'peak-current-circuit', kind: 'circuit',
      prompt: r`The peak slope of a sine is $\omega V_p = 2\pi f V_p$, so the peak capacitor current is $2\pi f C V_p$. The source gives 5 V peak. Choose C1 so that at least **3 mA** peak flows at 1 kHz, but not more than **17 mA** at 5 kHz, where the source reaches its limit.`,
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 4], value: 5, freq: 1000 }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'C', id: 'C1', a: [5, 0], b: [5, 4], value: 10e-9 }, { t: 'W', a: [0, 4], b: [5, 4] }, { t: 'GND', at: [0, 4] },
      ],
      analysis: { type: 'ac', from: 100, to: 10e3 }, probes: [{ at: [5, 0], name: 'V' }],
      adjust: [{ id: 'C1', min: 1e-9, max: 10e-6, e12: true }],
      goals: [
        { text: 'Peak current at 1 kHz, at least 3 mA', measure: { i: 'C1' }, stat: 'mag', freq: 1000, min: 3e-3 },
        { text: 'Peak current at 5 kHz, at most 17 mA', measure: { i: 'C1' }, stat: 'mag', freq: 5000, max: 17e-3 },
      ],
      solution: { C1: 100e-9 },
      hint: 'Solve for the capacitance at each limit. A standard value lies between the two results.',
    },
    numeric({
      id: 'coil-spike', reps: 3,
      vars: { l: [10e-3, 22e-3], i: [0.2, 0.3, 0.5], t: [20e-6, 50e-6] },
      prompt: (v) => r`A coil answers to the slope of its **current**: $v = L\,di/dt$. A switch stops a current of ${si(v.i, 'A')} in a ${si(v.l, 'H')} relay coil, in a straight line, within ${si(v.t, 's')}. How large is the **voltage** across the coil during this time? (Give the size, without a sign.)`,
      answer: (v) => v.l * v.i / v.t, unit: 'V',
      hint: 'Find the slope in A/s first. Fast switching gives very large numbers.',
      solution: (v) => r`Slope: ${si(v.i, 'A')} ÷ ${si(v.t, 's')} = ${si(v.i / v.t, 'A/s')}.

$v$ = ${si(v.l, 'H')} × ${si(v.i / v.t, 'A/s')} = **${si(v.l * v.i / v.t, 'V')}**, from a coil that may run on 12 V. This spike destroys transistors, so designers give the current another way to flow.`,
    }),
    numeric({
      id: 'exponential-start', reps: 3,
      vars: { vs: [3.3, 5, 12], res: [1e3, 4.7e3, 10e3], c: [100e-9, 1e-6] },
      prompt: (v) => r`When a capacitor charges through a resistor from 0 V, its voltage is $v(t) = V_s\,(1 - e^{-t/RC})$. Here $V_s$ = ${v.vs} V, $R$ = ${si(v.res, 'Ω')} and $C$ = ${si(v.c, 'F')}. What is the **slope** $dv/dt$ at $t = 0$?`,
      answer: (v) => v.vs / (v.res * v.c), unit: 'V/s',
      hint: r`Write the exponent as $kt$. What is $k$? The constant $V_s$ on its own has slope zero.`,
      solution: (v) => r`Here $k = -1/RC$, so $\dfrac{dv}{dt} = \dfrac{V_s}{RC}\,e^{-t/RC}$. At $t = 0$ the exponential is 1.

$RC$ = ${si(v.res, 'Ω')} × ${si(v.c, 'F')} = ${si(v.res * v.c, 's')}.

Slope = ${v.vs} V ÷ ${si(v.res * v.c, 's')} = **${si(v.vs / (v.res * v.c), 'V/s')}**.`,
    }),
    {
      id: 'charging-current', kind: 'sketch',
      prompt: r`A capacitor charges from 0 V to 10 V through 1 kΩ, with $RC$ = 1 ms. The dashed line is its voltage, $10\,(1 - e^{-t/RC})$ (read 1 mA as 1 V). Draw the **current**. At the start the resistor has all of the 10 V.`,
      x: { label: 'Time', min: 0, max: 5e-3, unit: 's' }, y: { label: 'Current', min: 0, max: 12e-3, unit: 'A' },
      handles: [0, 1e-3, 2e-3, 3e-3, 5e-3], target: (t) => 10e-3 * Math.exp(-t / 1e-3), tolerance: 0.5e-3,
      given: [{ label: 'Voltage, 1 mA = 1 V', f: (t) => 10e-3 * (1 - Math.exp(-t / 1e-3)) }],
      hint: 'The current is C times the slope of the dashed line. You can also use: what the capacitor does not have, the resistor has.',
      why: 'It starts at 10 V ÷ 1 kΩ = 10 mA and falls with the slope of the voltage: 3.7 mA after 1 ms, 1.35 mA after 2 ms, 0.5 mA after 3 ms. An empty capacitor behaves like a short circuit for a moment.',
    },
    numeric({
      id: 'exponential-slope', reps: 3,
      vars: { v0: [5, 12], tau: [1e-3, 47e-3], k: [0.5, 1, 2] },
      prompt: (v) => r`A capacitor discharges: $v(t) = ${v.v0}\,e^{-t/\tau}$ volts with $\tau$ = ${si(v.tau, 's')}. What is the **slope** $dv/dt$ at $t$ = ${si(v.k * v.tau, 's')}? Watch the sign.`,
      answer: (v) => -v.v0 / v.tau * Math.exp(-v.k), unit: 'V/s',
      hint: r`The derivative of $e^{kt}$ is $k\,e^{kt}$. What is $k$ here?`,
      solution: (v) => r`$\dfrac{dv}{dt} = -\dfrac{${v.v0}}{\tau}\,e^{-t/\tau}$, and $t/\tau$ = ${v.k}.

−${v.v0} V ÷ ${si(v.tau, 's')} × ${n(Math.exp(-v.k))} = **${si(-v.v0 / v.tau * Math.exp(-v.k), 'V/s')}**. Negative, because the voltage falls.`,
    }),
    {
      id: 'noisy-derivative', kind: 'build',
      prompt: r`A computer finds a derivative from samples: the difference between neighbours, divided by the time. Try it on a clean sine and on the same sine with a little noise. Paste this into a new notebook at colab.research.google.com (free, nothing to install):

${F}py
import numpy as np

dt = 1e-3                                # one sample per millisecond
t = np.arange(0, 0.4, dt)
v = np.sin(2 * np.pi * 5 * t)            # 1 V, 5 Hz
rng = np.random.default_rng(1)
noisy = v + rng.normal(0, 5e-3, len(t))  # 5 mV of noise

slope = np.gradient(v, dt)
slope_noisy = np.gradient(noisy, dt)
print('peak slope, clean:', slope.max())
print('peak slope, noisy:', slope_noisy.max())
print('RMS error of the slope:', np.std(slope_noisy - slope))
${F}`,
      steps: [
        r`Before you run it, calculate the peak slope by hand from $\omega V_p$.`,
        'Run it. Compare the clean peak with your result.',
        'The last line prints the RMS error: the typical size of the error, up or down. The noise is only 0.5% of the signal. Calculate how large the error of the slope is, in percent of the true peak slope.',
        'Make the time step ten times smaller (dt = 1e-4). Predict first: does the noisy slope get better or worse?',
      ],
      checks: [
        { ask: 'Peak slope of the clean signal', unit: 'V/s', min: 31.2, max: 31.6, low: r`About 5 means the factor $2\pi$ is missing in the sine.`, high: 'Near 39 is the noisy result. Read the first printed line.' },
        { ask: 'RMS error of the slope with dt = 1e-3', unit: 'V/s', min: 3.2, max: 3.7, low: 'Is the noise still 5e-3? With less noise the error is smaller.', high: 'About 35 is the result with dt = 1e-4. Set dt back to 1e-3.' },
        {
          ask: 'What happens to the noisy slope when the time step is ten times smaller?',
          options: [
            { text: 'Its error becomes about ten times larger', correct: true, why: r`The noise between two samples stays the same size, but it is divided by a ten times smaller $\Delta t$.` },
            { text: 'Its error becomes about ten times smaller', why: 'That is true for a curve without noise. With noise the opposite happens. Look at the last printed line again.' },
            { text: 'Its error stays about the same', why: 'Compare the last printed line of both runs: about 3.4 and about 35 V/s.' },
          ],
        },
      ],
      expect: r`By hand: 2π × 5 × 1 V = 31.4 V/s. The clean result is 31.41 V/s.

The noisy peak is about 39 V/s and the RMS error is about 3.4 V/s, which is 11% of the peak. A noise of 0.5% became an error of 11%.

With a ten times smaller step the error becomes about ten times **larger**, near 35 V/s, because the noise is divided by a smaller $\Delta t$. If you see about 5 V/s instead of 31 V/s, you left out the $2\pi$. Remember this result: it is why real controllers filter their derivative term.`,
    },
    {
      id: 'quieter-edges', kind: 'choice',
      prompt: 'A chip switches a wire with 50 pF from 0 V to 5 V in 5 ns. The current spike of 50 mA disturbs a sensor nearby. The voltage must stay 5 V and the wire cannot change. What do you do?',
      options: [
        { text: 'Make the edge slower, for example 25 ns', correct: true, why: r`$i = C\,dv/dt$: five times more time gives a five times smaller slope and only 10 mA. A small resistor in series, or a setting in the chip, does this.` },
        { text: 'Switch less often, for example 1000 times per second', why: 'Each edge still has the same slope, so each spike is still 50 mA. There are only fewer of them.' },
        { text: 'Keep the wire at 5 V for a longer time after each edge', why: 'While the voltage is constant no current flows. The spike comes from the edge, not from the level.' },
        { text: 'Add a second capacitor from the wire to ground', why: 'More capacitance needs *more* current for the same slope. If the chip keeps its 5 ns, the spike grows.' },
      ],
    },
    numeric({
      id: 'slew-limit',
      vars: { sr: [0.5e6, 2e6, 13e6], a: [2, 5, 10] },
      prompt: (v) => r`Design check. An amplifier output cannot change faster than ${v.sr / 1e6} V/µs. This limit is called its **slew rate**. It must produce a sine wave with a **peak** voltage of ${v.a} V. What is the highest **frequency** it can produce without distortion from this limit?`,
      answer: (v) => v.sr / (2 * Math.PI * v.a), unit: 'Hz',
      hint: r`Where is the sine steepest, and how steep is it there? Set that slope equal to the limit. Use $\omega = 2\pi f$.`,
      solution: (v) => r`The steepest slope of $V_p\sin(\omega t)$ is $\omega V_p = 2\pi f V_p$. It must not be above the slew rate:

$f = \dfrac{SR}{2\pi V_p}$ = ${si(v.sr, 'V/s')} ÷ (2π × ${v.a} V) = **${si(v.sr / (2 * Math.PI * v.a), 'Hz')}**.

For a real design choose an amplifier with at least two or three times this slew rate.`,
    }),
  ],
} satisfies Lesson as Lesson

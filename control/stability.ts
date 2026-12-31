import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))
const lag = (w: number, t: number) => w * t * 180 / Math.PI

export default {
  id: 'stability',
  title: 'Stability, root locus and margins',
  goal: 'After this you can tell how far a loop is from oscillation, and choose a gain that keeps a safe distance.',
  videos: [
    { id: 'yf09OrHa520', focus: 'Why a loop made of stable parts can still become unstable.' },
    { id: 'ThoA4amCAX4', focus: 'What the gain margin and the phase margin measure, and how to read them.' },
    { id: 'CRvVDoQJjYI', focus: 'What a root locus shows: the path of the poles when the gain changes.' },
    { id: 'pEH9mDOey7c', focus: 'A visual way to understand root locus plots.', optional: true },
    { id: 'sof3meN96MA', focus: 'The Nyquist criterion, the full theory behind the margins.', optional: true },
  ],
  notes: r`
**A loop becomes unstable when a signal goes around it, comes back upside down, and is not smaller than before.**

Everything here uses the **loop transfer function** $L(s)$: controller × plant × sensor. Put in $s = j\omega$ to get its gain and phase at each frequency.

- **Crossover** $\omega_c$: the frequency where $|L| = 1$ (0 dB).
- **Phase margin** $PM = 180° + \angle L(j\omega_c)$: how much more phase lag the loop can take.
- **Gain margin** $GM = 1/|L|$ at the frequency where the phase is −180°: how many times you can raise the gain. In dB: $20\log_{10} GM$.

Good targets: $PM$ of 45° to 60°, and $GM$ of at least 2 (6 dB). For a loop that behaves like a second-order system, $\zeta \approx PM/100$ (with $PM$ in degrees, below about 60°).

**Delay is dangerous.** A delay of $T$ seconds does not change the gain, but it takes away phase:

$$
\text{phase lag in degrees} = \omega\,T \times \frac{180}{\pi}
$$

**Root locus:** the paths of the closed-loop poles while the gain rises. The loop is unstable where a path enters the right half plane.

**Routh test, third order:** $s^3 + a_2 s^2 + a_1 s + a_0$ is stable if all coefficients are positive and $a_2 a_1 > a_0$.

**Example.** Crossover at 100 rad/s and a delay of 2 ms: 0.2 rad = 11.5° less phase margin.

**Common mistake:** testing only at one gain and one load. The margin must survive a colder motor, a heavier load and a fuller battery.
`,
  exercises: [
    {
      id: 'read-a-locus', kind: 'choice',
      prompt: 'You raise the gain of a position loop slowly. On the root locus two poles move towards each other on the negative real axis, meet, and then leave it straight up and down. What do you see on the machine at the moment they leave the axis?',
      options: [
        { text: 'The step response starts to overshoot, but it is still stable', correct: true, why: 'Poles away from the real axis are a complex pair, and that means ringing. The real part is still negative, so the ringing dies out.' },
        { text: 'The axis becomes unstable and starts to swing without end', why: 'That happens only when the poles cross into the right half plane. Here they leave the real axis on the left side.' },
        { text: 'The response becomes slower, but still without overshoot', why: 'Before they met, the slow pole was moving left, so the response became faster. After they leave the axis, it overshoots.' },
        { text: 'The steady error jumps to zero, because the poles met', why: 'The meeting of two poles changes the shape of the response, not its final value. Steady error depends on the loop gain at zero frequency.' },
      ],
    },
    {
      id: 'loop-gain-sketch', kind: 'sketch',
      prompt: r`A position loop has $L(s) = \dfrac{50}{s\,(0.05s + 1)}$. Draw its gain in dB from 1 to 1000 rad/s.`,
      x: { label: 'Frequency', min: 1, max: 1000, log: true, unit: 'rad/s' }, y: { label: 'Loop gain', min: -80, max: 60, unit: 'dB' },
      handles: [1, 4, 20, 100, 1000], target: (w) => 20 * Math.log10(50 / (w * Math.hypot(1, 0.05 * w))), tolerance: 5,
      given: [{ label: '0 dB', f: () => 0 }],
      hint: 'Below the corner of the pole only the integrator counts. How steep is it, and how steep is it above the corner?',
      why: 'At 1 rad/s the gain is 50, or 34 dB. The integrator takes 20 dB per decade. Above the corner at 20 rad/s the pole adds another 20 dB per decade, so the last decade falls by 40 dB. The line crosses 0 dB near 28 rad/s: this is the crossover.',
    },
    numeric({
      id: 'phase-margin-by-hand', reps: 3,
      vars: { w: [10, 20, 50, 100], tau: [0.005, 0.01, 0.02] },
      prompt: (v) => r`A loop $L(s) = \dfrac{N}{s\,(${v.tau}s + 1)}$ has its crossover at ${v.w} rad/s. What is its **phase margin**, in degrees?`,
      answer: (v) => 90 - (Math.atan(v.w * v.tau) * 180) / Math.PI, unit: '°',
      hint: 'Add the phase of the integrator and of the pole at this frequency. How far is the sum from −180°?',
      solution: (v) => r`Integrator: −90°. Pole: −arctan(${v.w} × ${v.tau}) = −arctan(${n(v.w * v.tau)}) = −${n((Math.atan(v.w * v.tau) * 180) / Math.PI)}°.

$PM$ = 180° − 90° − ${n((Math.atan(v.w * v.tau) * 180) / Math.PI)}° = **${n(90 - (Math.atan(v.w * v.tau) * 180) / Math.PI)}°**.

The value of $N$ is not needed: it decides where the crossover is, and that was given.`,
    }),
    {
      id: 'phase-with-delay', kind: 'sketch',
      prompt: r`The dashed curve is the phase of $\dfrac{50}{s\,(0.05s + 1)}$. The controller now adds a **delay of 5 ms**. Draw the new phase.`,
      x: { label: 'Frequency', min: 1, max: 200, log: true, unit: 'rad/s' }, y: { label: 'Phase', min: -270, max: -60, unit: '°' },
      handles: [1, 10, 28, 60, 100, 200], target: (w) => -90 - (Math.atan(0.05 * w) * 180) / Math.PI - lag(w, 0.005), tolerance: 9,
      given: [{ label: 'without delay', f: (w) => -90 - (Math.atan(0.05 * w) * 180) / Math.PI }, { label: '−180°', f: () => -180 }],
      hint: 'Calculate the lag of the delay at 100 rad/s and at 200 rad/s. What is left of it at 1 rad/s?',
      why: 'The delay costs 0.3° at 1 rad/s, 8° at the crossover of 28 rad/s, 29° at 100 rad/s and 57° at 200 rad/s. Without delay this loop never reaches −180°, so it could take any gain. With delay it crosses −180° near 60 rad/s, and from there on it has a limit.',
    },
    {
      id: 'margins-lab', kind: 'lab', lab: 'margins',
      prompt: 'Change the gain, a lead and a delay, and compare the Bode plot with the step response. Find out how much phase margin a calm response needs, and what a lead gives back that a delay took away.',
    },
    numeric({
      id: 'delay-eats-phase',
      vars: { w: [50, 100, 150], t: [1e-3, 2e-3, 4e-3], pm: [50, 60] },
      prompt: (v) => r`A motor loop has its crossover at ${v.w} rad/s and a phase margin of ${v.pm}°. A colleague moves the control code to another processor, and communication adds a delay of ${si(v.t, 's')}. What is the **phase margin** now, in degrees?`,
      answer: (v) => v.pm - lag(v.w, v.t), unit: '°',
      hint: 'The delay does not move the crossover. Find the lag it adds there, and convert radians to degrees.',
      solution: (v) => r`Extra lag: ${v.w} rad/s × ${si(v.t, 's')} = ${n(v.w * v.t)} rad = ${n(lag(v.w, v.t))}°.

$PM$ = ${v.pm}° − ${n(lag(v.w, v.t))}° = **${n(v.pm - lag(v.w, v.t))}°**.

${v.pm - lag(v.w, v.t) >= 45 ? 'This is still a comfortable margin.' : 'This is below 45°, so expect more overshoot. Lower the gain or remove the delay.'}`,
    }),
    numeric({
      id: 'gain-margin-to-gain',
      vars: { kp: [0.5, 1.2, 2.5], gm: [6, 10, 14] },
      prompt: (v) => r`A loop runs with $K_p$ = ${v.kp}. On its Bode plot, the gain is −${v.gm} dB at the frequency where the phase is −180°. At which **$K_p$** does it start to oscillate without end? Type a plain number.`,
      answer: (v) => v.kp * 10 ** (v.gm / 20), unit: '',
      hint: 'How many times larger must the gain become to reach 0 dB at that frequency?',
      solution: (v) => r`$GM$ = ${v.gm} dB = $10^{${v.gm}/20}$ = ${(10 ** (v.gm / 20)).toFixed(3)} times.

Limit: ${v.kp} × ${(10 ** (v.gm / 20)).toFixed(3)} = **${n(v.kp * 10 ** (v.gm / 20))}**.

Raising $K_p$ moves the whole gain curve up and leaves the phase as it is.`,
    }),
    numeric({
      id: 'routh-limit',
      vars: { a: [5, 10, 20], b: [50, 100, 200] },
      prompt: (v) => r`A servo with P control has the loop transfer function

$$
L(s) = \frac{N}{s\,(s + ${v.a})(s + ${v.b})}
$$

$N$ contains the controller gain. What is the **largest $N$** before the closed loop becomes unstable? Type a plain number.`,
      answer: (v) => v.a * v.b * (v.a + v.b), unit: '',
      hint: r`The closed-loop poles are the solutions of $1 + L(s) = 0$. Multiply it out and use the Routh test.`,
      solution: (v) => r`$1 + L = 0$ gives $s(s + ${v.a})(s + ${v.b}) + N = s^3 + ${v.a + v.b}s^2 + ${v.a * v.b}s + N$.

Stable if ${v.a + v.b} × ${v.a * v.b} > $N$, so the limit is $N$ = **${v.a * v.b * (v.a + v.b)}**.

There the loop oscillates at $\sqrt{${v.a * v.b}}$ = ${n(Math.sqrt(v.a * v.b))} rad/s. For a gain margin of 2, use at most half of this $N$.`,
    }),
    {
      id: 'filter-made-it-oscillate', kind: 'choice',
      prompt: 'A pressure loop works well, but its display is noisy. Someone adds a filter with a time constant of 0.2 s to the sensor signal that the controller uses. Now the pressure swings slowly up and down. The controller gains were not changed. Why?',
      options: [
        { text: 'The filter adds phase lag at the crossover, so the phase margin is gone', correct: true, why: r`The controller now reacts to old information. A filter lags by $\arctan(\omega_c\tau_f)$. Filter only the display, use a much shorter time constant, or lower the gain.` },
        { text: 'The filter makes the loop gain larger, so the gain margin is gone', why: 'A low-pass filter never makes a signal larger. Its gain is 1 at low frequency and falls above. The problem is the phase, not the gain.' },
        { text: 'The filter removes the noise that was keeping the loop stable', why: 'Noise does not stabilise a normal linear loop. It is an unwanted input. Without it, only the lag of the filter remains as a cause.' },
        { text: 'The filter changes the final value, so the controller never arrives', why: 'A low-pass filter passes a constant signal unchanged, so the steady reading is correct. A wrong final value would give an offset, not a swing.' },
      ],
    },
    {
      id: 'filter-in-the-loop', kind: 'circuit',
      prompt: 'A pressure sensor picks up noise at 500 Hz. The loop has its crossover at **10 Hz**. Design the RC filter between sensor and controller: the noise must become at least 10 times smaller, but the filter may cost at most 13° of phase at the crossover.',
      hint: 'Each goal gives a limit for the corner frequency, one from below and one from above.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 5], value: 1, freq: 10 }, { t: 'R', id: 'R1', a: [0, 0], b: [5, 0], value: 10e3 }, { t: 'C', id: 'C1', a: [5, 0], b: [5, 5], value: 1e-6 },
        { t: 'W', a: [5, 0], b: [9, 0] }, { t: 'TERM', at: [9, 0], label: 'to controller' }, { t: 'W', a: [0, 5], b: [5, 5] }, { t: 'GND', at: [0, 5] },
      ],
      analysis: { type: 'ac', from: 1, to: 1000 }, probes: [{ at: [9, 0], name: 'Filtered' }],
      adjust: [{ id: 'R1', min: 100, max: 100e3, e12: true }, { id: 'C1', min: 10e-9, max: 10e-6, e12: true }],
      goals: [
        { text: 'Noise at 500 Hz: −20 dB or less', measure: { v: [9, 0] }, stat: 'db', freq: 500, max: -20 },
        { text: 'Phase at the crossover of 10 Hz: not below −13°', measure: { v: [9, 0] }, stat: 'deg', freq: 10, min: -13 },
      ],
      solution: { R1: 33e3, C1: 100e-9 },
    },
    {
      id: 'margins-in-python', kind: 'build',
      prompt: r`Find the margins of a real servo loop: motor with $K$ = 25 (rad/s)/V and τ = 50 ms, position control with gain $K_p$, and a total delay of 5 ms. In a Colab notebook:

${F}py
import numpy as np

K, tau, delay = 25, 0.05, 0.005
w = np.logspace(0, 3, 200001)              # 1 to 1000 rad/s

def margins(Kp):
    L = Kp * K / (1j * w * (1j * w * tau + 1)) * np.exp(-1j * w * delay)
    mag = np.abs(L)
    phase = np.degrees(np.unwrap(np.angle(L)))
    wc = np.argmax(mag < 1)                # first index below gain 1
    w180 = np.argmax(phase < -180)
    print(f'Kp {Kp}: crossover {w[wc]:.1f} rad/s, PM {180 + phase[wc]:.1f} deg, GM {1 / mag[w180]:.2f}')

for Kp in (0.4, 1.6, 9):
    margins(Kp)
${F}`,
      steps: [
        'Run it. Write down crossover, phase margin and gain margin for each gain.',
        'From the gain margin at 0.4, predict the gain at which the loop starts to oscillate without end.',
        'Predict what a negative phase margin means for the third case.',
        'Change the delay to 20 ms and run again. What happens to the case Kp = 1.6?',
      ],
      checks: [
        { ask: 'Gain margin for Kp = 0.4 with 5 ms of delay', unit: '', min: 19.5, max: 21, low: 'A value near 0.1 means that the phase jumps from −180° to +180°. The unwrap function is missing.', high: 'Check the delay: 0.005 s, with the minus sign in the exponent.' },
        { ask: 'Kp at which the loop starts to swing without end', unit: '', min: 7.7, max: 8.5, low: 'Multiply the gain by its own gain margin, 0.4 × GM.', high: 'With Kp = 9 the margin is already negative, so the limit must be below 9.' },
        { ask: 'Phase margin for Kp = 1.6 with 20 ms of delay, in degrees', unit: '°', min: 9, max: 12, low: 'The delay is 0.020, not 0.050. The crossover stays at 25 rad/s, so the lag is 28.6°.', high: '31.5° is the value with 5 ms. Change the delay and run the whole cell.' },
      ],
      expect: r`Kp 0.4: crossover 9.1 rad/s, PM 62.9°, GM 20.3. Kp 1.6: 25.0 rad/s, 31.5°, 5.08. Kp 9: 65.6 rad/s, −1.8°, 0.90.

The limit is 0.4 × 20.3 = 8.1 V/rad. With 9 the margins are negative, so the loop is unstable. A simulated step gives 6% overshoot for 0.4 and 40% for 1.6.

With 20 ms of delay, Kp = 1.6 has only 10° of phase margin and a gain margin of 1.33: it still settles, but it rings for a long time. If GM comes out as 0.10 for Kp = 0.4 with the 5 ms delay, the unwrap function is missing.`,
    },
    numeric({
      id: 'gain-with-delay',
      vars: { t: [5e-3, 10e-3, 20e-3], pm: [45, 60] },
      prompt: (v) => r`Design decision. An axis has a fast inner speed loop, so your position controller sends a **speed** command and the plant is just $1/s$ (speed in, angle out). The total delay in the loop is ${si(v.t, 's')}. You want a phase margin of ${v.pm}°. What is the largest **$K_p$**, in 1/s? Type a plain number.`,
      answer: (v) => (90 - v.pm) * Math.PI / 180 / v.t, unit: '', tolerance: 0.03,
      hint: r`What phase does $1/s$ have at every frequency? How many degrees are left for the delay? Then, where does $|K_p/(j\omega)|$ become 1?`,
      solution: (v) => r`The integrator takes 90°, so the delay may take 180° − 90° − ${v.pm}° = ${90 - v.pm}° = ${n((90 - v.pm) * Math.PI / 180)} rad.

$\omega_c$ = ${n((90 - v.pm) * Math.PI / 180)} ÷ ${si(v.t, 's')} = ${n((90 - v.pm) * Math.PI / 180 / v.t)} rad/s.

For $L = K_p/s$ the crossover is at $\omega_c = K_p$, so $K_p$ = **${n((90 - v.pm) * Math.PI / 180 / v.t)}**.

The gain is limited by the delay alone. To make this axis faster, shorten the delay. A stronger motor does not help.`,
    }),
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const sinDeg = (d: number) => Math.sin((d * Math.PI) / 180)

export default {
  id: 'trig-sine',
  title: 'Trigonometry and the sine wave',
  goal: 'After this you can describe a sine wave by its amplitude, frequency and phase, and calculate its value at any moment.',
  videos: [
    { id: 'WFH_7n7hpHo', focus: 'Sine, cosine and tangent as ratios of the sides of a right-angled triangle.' },
    { id: '2zoiW4PdVKo', focus: 'Follow a point around a circle of radius 1 and plot its height: the sine wave appears.' },
    { id: 'YbkE937rsbw', focus: 'Peak, peak-to-peak, periodic time and frequency, read from a sine wave of voltage.' },
    { id: 'uu2nJEbap80', focus: 'Slower explanation of how sine and cosine move from triangles to the circle.', optional: true },
    { id: 'opQhR1vX1U4', focus: 'Why engineers measure angles in radians.', optional: true },
  ],
  notes: r`
**A sine wave is the height of a point that goes around a circle at constant speed.** Mains voltage, radio signals and pure tones all have this shape.

In a right-angled triangle, $\sin\theta$ = opposite ÷ hypotenuse (the longest side). On a circle, height = radius × $\sin\theta$. The angle is $\theta$ (theta).

$$v(t) = V_p \sin(360^\circ \cdot f\, t + \varphi)$$

| Symbol | Name | Unit |
|---|---|---|
| $V_p$ | peak value (amplitude) | V |
| $f$ | frequency, cycles per second | Hz |
| $T = 1/f$ | period, time of one cycle | s |
| $\varphi$ (phi) | phase, the starting angle | ° or rad |

**Peak-to-peak** is from bottom to top: $V_{pp} = 2 V_p$. **Offset** is a constant voltage added to the wave: it moves the whole wave up or down.

**Radians:** a full turn is 360° or $2\pi$ rad (1 rad ≈ 57.3°). With radians the formula is $V_p \sin(2\pi f t + \varphi)$.

**Useful values:** sin 0° = 0, sin 30° = 0.5, sin 45° = 0.707, sin 90° = 1.

**Delay and phase:** a delay of $\Delta t$ is $360^\circ \times \Delta t / T$.

**Example.** 60 Hz: $T$ = 16.7 ms. A quarter of a period (4.17 ms) after zero, the wave is at its peak.

**Common mistake:** a calculator in the wrong angle mode. Test it: sin 30 must give 0.5 in degree mode.
`,
  exercises: [
    numeric({
      id: 'height-on-circle',
      vars: { a: [5, 10, 12], d: [30, 50, 75, 210] },
      prompt: (v) => r`An arm of length ${v.a} turns around its centre. The length stands for a peak voltage of ${v.a} V, and the height of the tip is the voltage now. The arm started pointing right and has turned ${v.d}° anticlockwise. What is the **voltage**?`,
      answer: (v) => v.a * sinDeg(v.d), unit: 'V',
      hint: 'The arm is the hypotenuse of a triangle and you want the opposite side. Below the centre the height is negative.',
      solution: (v) => r`$v = V_p \sin\theta$ = ${v.a} V × sin ${v.d}° = ${v.a} × ${sinDeg(v.d).toFixed(4)} = **${si(v.a * sinDeg(v.d), 'V')}**.${v.d > 180 ? ' Between 180° and 360° the tip is below the centre, so the value is negative.' : ''}`,
    }),
    {
      id: 'circle-to-wave', kind: 'sketch',
      prompt: 'The same arm, now with a length of **10** for a peak of 10 V. It starts pointing right and makes one full turn anticlockwise. Draw the **height** of its tip against the angle.',
      x: { label: 'Angle', min: 0, max: 360, unit: '°' }, y: { label: 'Height', min: -12, max: 12, unit: 'V' },
      handles: [0, 30, 90, 150, 180, 210, 270, 330, 360], target: (d) => 10 * sinDeg(d), tolerance: 1,
      hint: 'Find the four easy points first: right, top, left, bottom. For 30° look at the useful values in the notes.',
      why: '0, 5, 10, 5, 0, −5, −10, −5, 0. At 30° the tip already has half of its full height: a sine is steep near zero and flat near its peaks.',
    },
    numeric({
      id: 'read-the-screen', reps: 3,
      vars: { n: [2, 4, 5, 8], w: [0.8e-3, 2e-3, 10e-3] },
      prompt: (v) => r`A screen shows voltage against time. Exactly ${v.n} full waves fit in ${si(v.w, 's')}. What is the **frequency**?`,
      answer: (v) => v.n / v.w, unit: 'Hz',
      hint: 'How long is one wave? How many of those fit in one second?',
      solution: (v) => r`$T$ = ${si(v.w, 's')} ÷ ${v.n} = ${si(v.w / v.n, 's')}.

$f = 1/T$ = **${si(v.n / v.w, 'Hz')}**.`,
    }),
    {
      id: 'shape-the-wave', kind: 'lab', lab: 'sine',
      prompt: 'Change amplitude, frequency and phase one at a time. Find out: which one makes the wave taller, which one puts more waves on the screen, and which one only moves it sideways? What happens to the period when you double the frequency?',
    },
    numeric({
      id: 'middle-and-height', reps: 3,
      vars: { hi: [2.9, 3.1, 4.2], lo: [-0.5, 0.3, 1], q: [0, 1] },
      prompt: (v) => `A sine wave with an offset goes from ${v.lo} V at its lowest to ${v.hi} V at its highest point. What is its **${v.q ? 'offset (the middle line)' : 'peak value (amplitude), measured from the middle line'}**?`,
      answer: (v) => (v.q ? (v.hi + v.lo) / 2 : (v.hi - v.lo) / 2), unit: 'V',
      hint: 'Draw the two limits and the line exactly between them.',
      solution: (v) => (v.q
        ? `The middle is the average of both limits: (${v.hi} + ${v.lo < 0 ? `(${v.lo})` : v.lo}) ÷ 2 = **${si((v.hi + v.lo) / 2, 'V')}**.`
        : `Peak-to-peak: ${v.hi} − ${v.lo < 0 ? `(${v.lo})` : v.lo} = ${si(v.hi - v.lo, 'V')}. The peak value is half of it: **${si((v.hi - v.lo) / 2, 'V')}**.`),
    }),
    {
      id: 'draw-from-numbers', kind: 'sketch',
      prompt: r`A sensor sends $v(t) = 1.65\text{ V} + 1.2\text{ V} \cdot \sin(360^\circ \cdot 1000\text{ Hz} \cdot t)$. Draw the first millisecond.`,
      x: { label: 'Time', min: 0, max: 1e-3, unit: 's' }, y: { label: 'Voltage', min: 0, max: 3.3, unit: 'V' },
      handles: [0, 0.125e-3, 0.25e-3, 0.5e-3, 0.75e-3, 0.875e-3, 1e-3], target: (t) => 1.65 + 1.2 * sinDeg(360e3 * t), tolerance: 0.15,
      hint: 'How long is one period? The wave swings around its offset, not around zero.',
      why: 'One period is 1 ms. The wave starts at 1.65 V, has its top of 2.85 V after a quarter, and its bottom of 0.45 V after three quarters. After an eighth of the period (45°) it is 1.65 + 1.2 × 0.707 = 2.5 V.',
    },
    numeric({
      id: 'value-now', reps: 3,
      vars: { vp: [5, 10, 17], f: [50, 60], t: [0.001, 0.003, 0.007] },
      prompt: (v) => r`$v(t) = V_p \sin(360^\circ f t)$ with $V_p$ = ${v.vp} V and $f$ = ${v.f} Hz. What is the **voltage** at $t$ = ${si(v.t, 's')}?`,
      answer: (v) => v.vp * sinDeg(360 * v.f * v.t), unit: 'V',
      hint: 'First find the angle in degrees: what part of a full turn has passed?',
      solution: (v) => {
        const d = Number((360 * v.f * v.t).toFixed(3))
        return r`Angle: 360° × ${v.f} Hz × ${v.t} s = ${d}°.

$v$ = ${v.vp} V × sin ${d}° = ${v.vp} × ${sinDeg(d).toFixed(4)} = **${si(v.vp * sinDeg(d), 'V')}**.`
      },
    }),
    {
      id: 'quarter-late', kind: 'sketch',
      prompt: 'The dashed voltage is a sine of 5 V peak and 100 Hz. Draw a second one with a peak of **3 V** that comes **90° later** (it lags). In a later module this is what a coil does to its current.',
      x: { label: 'Time', min: 0, max: 0.01, unit: 's' }, y: { label: 'Voltage', min: -6, max: 6, unit: 'V' },
      handles: [0, 1.25e-3, 2.5e-3, 3.75e-3, 5e-3, 6.25e-3, 7.5e-3, 8.75e-3, 10e-3], target: (t) => 3 * sinDeg(36e3 * t - 90), tolerance: 0.4,
      given: [{ label: 'First wave', f: (t) => 5 * sinDeg(36e3 * t) }],
      hint: '90° is a quarter of 10 ms. Where is the first peak of the late wave?',
      why: 'Later means further right. The dashed peak is at 2.5 ms, so yours is at 5 ms. At t = 0 the late wave is still at its bottom, −3 V.',
    },
    {
      id: 'shifted-clock', kind: 'grid', look: 'timing',
      prompt: 'Phase works for every repeating signal, not only for sines. Signal A is on (1) or off (0), and one period is 8 columns. Draw B, which **lags A by 90°**, and C, which **leads A by 90°** (it comes earlier). All three repeat for ever, also before the start of the picture.',
      rows: [
        { label: 'A', given: '1111000011110000' },
        { label: 'B', answer: '0011110000111100' },
        { label: 'C', answer: '1100001111000011' },
      ],
      hint: 'How many columns are 90°, if 360° are 8 columns?',
      why: '90° is a quarter of 8 columns, so 2 columns. B is A moved 2 to the right, C is A moved 2 to the left. A rotation sensor on a motor sends two such signals: which one comes first tells the direction.',
    },
    numeric({
      id: 'delay-to-phase', reps: 3,
      vars: { f: [60, 400, 1000, 2500], p: [0.05, 0.125, 0.2] },
      prompt: (v) => r`Two sine waves have the same frequency, ${si(v.f, 'Hz')}. The second one reaches its peak ${si(v.p / v.f, 's')} after the first. How many **degrees** is it behind?`,
      answer: (v) => 360 * v.p, unit: '°',
      hint: 'Compare the delay with one full period, which is 360°.',
      solution: (v) => r`$T = 1/f$ = ${si(1 / v.f, 's')}.

${si(v.p / v.f, 's')} ÷ ${si(1 / v.f, 's')} × 360° = **${Number((360 * v.p).toFixed(1))}°**. The wave that comes later is said to *lag*.`,
    }),
    numeric({
      id: 'first-reach',
      vars: { vp: [12, 17, 24], v: [3, 5, 10], f: [50, 60] },
      prompt: (v) => r`A dimmer circuit waits until a sine wave reaches a certain voltage. The wave has a peak of ${v.vp} V at ${v.f} Hz and starts at 0 V, rising. After how much **time** does it reach ${v.v} V for the first time?`,
      answer: (v) => (Math.asin(v.v / v.vp) * 180) / Math.PI / 360 / v.f, unit: 's',
      hint: r`Find the angle first. The key $\sin^{-1}$ on your calculator turns a sine value back into an angle.`,
      solution: (v) => {
        const d = (Math.asin(v.v / v.vp) * 180) / Math.PI
        return r`$\sin\theta$ = ${v.v} ÷ ${v.vp} = ${(v.v / v.vp).toFixed(4)}, so $\theta$ = ${d.toFixed(2)}°.

This is ${(d / 360).toFixed(4)} of a full turn, and a turn takes ${si(1 / v.f, 's')}.

$t$ = ${(d / 360).toFixed(4)} × ${si(1 / v.f, 's')} = **${si(d / 360 / v.f, 's')}**.`
      },
    }),
    {
      id: 'plot-two-waves', kind: 'build',
      prompt: 'Plot sine waves in Desmos (desmos.com/calculator) and add them. Desmos uses radians, so a full turn is 2π.',
      steps: [
        'Type `y = a sin(2 pi f x + p)` and create the sliders. Set a = 5, f = 1 and p = 0. The horizontal axis is time in seconds.',
        'Read the time of the first peak and the period.',
        'Set f = 2. How many waves are there now between 0 and 1?',
        'Go back to f = 1. Add `y = 5 sin(2 pi x)` and set p to −1.571 (minus a quarter turn). Which wave comes first?',
        'Add a third line with the sum: `y = 5 sin(2 pi x) + a sin(2 pi f x + p)`. Read its highest value, then set p = 3.142 and read again.',
      ],
      checks: [
        { ask: 'Time of the first peak, with a = 5, f = 1 and p = 0', unit: 's', min: 0.24, max: 0.26, low: 'Is f still 1? With f = 2 the peak comes at 0.125 s.', high: 'If the line is almost flat, Desmos is in degree mode. Change it in the settings (wrench icon).' },
        { ask: 'Highest value of the sum with p = −1.571', unit: 'V', min: 6.9, max: 7.2, low: 'About 5 is one wave alone: read the third line. Is a still 5?', high: 'Near 10 both waves are in step. Set p to −1.571, a quarter turn.' },
        {
          ask: 'What is the sum with p = 3.142?',
          options: [
            { text: 'Zero everywhere', correct: true, why: 'Half a turn later one wave is always the opposite of the other. Noise-cancelling headphones use this.' },
            { text: 'A sine of 10 V peak', why: 'That happens with p = 0, when both waves are in step.' },
            { text: 'A sine of 5 V peak', why: 'That is one wave alone. Look at the line that adds both.' },
          ],
        },
      ],
      expect: 'First peak at 0.25 s, period 1 s. With f = 2 there are two waves. With p = −1.571 your wave comes 0.25 s later. The sum of the two is again a sine wave with peak 7.07, not 10, because the peaks do not happen together. With p = 3.142 the two cancel and the sum is zero. If you see almost a flat line, Desmos is in degree mode: change it in the settings (wrench icon).',
    },
    {
      id: 'fit-the-converter', kind: 'choice',
      prompt: 'A microphone gives a sine wave of 20 mV **peak**. An amplifier multiplies it, and the result is centred at 1.65 V. A converter reads only 0 V to 3.3 V. Which multiplication uses the range best without cutting the wave?',
      hint: 'How far may the wave go up from its centre before it leaves the range?',
      options: [
        { text: '× 75', correct: true, why: '20 mV × 75 = 1.5 V peak. Around 1.65 V the wave goes from 0.15 V to 3.15 V: inside, with a small margin.' },
        { text: '× 165', why: 'This gives 3.3 V peak, but 3.3 V is the space for the *peak-to-peak* value. The wave would need −1.65 V to 4.95 V, and top and bottom are cut off.' },
        { text: '× 90', why: 'This gives 1.8 V peak, a little more than the 1.65 V on each side. The tips of the wave are cut.' },
        { text: '× 10', why: 'This gives only 0.2 V peak. The wave is complete, but it uses 0.4 V of the 3.3 V range, so small details are lost.' },
      ],
    },
  ],
} satisfies Lesson as Lesson

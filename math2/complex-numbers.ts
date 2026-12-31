import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))
const deg = (x: number) => x * 180 / Math.PI
const rad = (d: number) => d * Math.PI / 180
/** "+ j150" or "− j150" */
const im = (b: number) => `${b < 0 ? '-' : '+'} j${Math.abs(b)}`

export default {
  id: 'complex-numbers',
  title: "Complex numbers and Euler's formula",
  goal: 'After this you can change a complex number between its two forms, multiply and divide it, and use it to describe the size and the shift of a sine wave.',
  videos: [
    { id: 'Yddjxj49C_M', focus: 'Learn to add, multiply and use the conjugate. You can ignore the part about factoring polynomials.' },
    { id: '8RasCV_Lggg', focus: 'Change from real and imaginary parts to length and angle, step by step.' },
    { id: '-j8PzkZ70Lg', focus: r`Read $e^{i\omega t}$ as a point that moves in a circle, and see why oscillation needs it.` },
    { id: 'T647CGsuOVU', focus: 'Where imaginary numbers come from, if they still feel like a trick.', optional: true },
    { id: 'FCNHN7B9iDM', focus: 'Why electrical engineers use them for AC circuits, before you reach the lesson on impedance.', optional: true },
  ],
  notes: r`
**A complex number is a point on a plane: one number that holds both a size and an angle.**

Engineers write $j$ for $\sqrt{-1}$, because $i$ is already current.

$$
z = a + jb = |z|\,\angle\,\varphi = |z|\,e^{j\varphi}
$$

- $a$: real part, along the horizontal axis. $b$: imaginary part, along the vertical axis.
- Size: $|z| = \sqrt{a^2+b^2}$. Angle: $\varphi = \operatorname{atan2}(b, a)$.
- Back again: $a = |z|\cos\varphi$, $b = |z|\sin\varphi$.

**Euler's formula** connects them: $e^{j\varphi} = \cos\varphi + j\sin\varphi$.

| Operation | Easy form |
|---|---|
| Add, subtract | $a + jb$: add the parts |
| Multiply | sizes multiply, angles **add** |
| Divide | sizes divide, angles **subtract** |

Multiplying by $j$ turns a number by +90°. Dividing by $j$ turns it by −90°.

**Why circuits need this.** The sine wave $V_p\cos(\omega t + \varphi)$ is the shadow, on the real axis, of the rotating point $V_p\,e^{j\varphi}e^{j\omega t}$. The derivative of $e^{j\omega t}$ is $j\omega\,e^{j\omega t}$. So "take the derivative" becomes "multiply by $j\omega$", and calculus becomes algebra.

**Example.** $3 + j4$ has size 5 and angle 53.1°.

**Common mistake:** using plain $\arctan(b/a)$ when $a$ is negative. The calculator then gives an angle that is wrong by 180°. Sketch the point first, then check the quadrant.
`,
  exercises: [
    numeric({
      id: 'size', reps: 3,
      vars: { a: [120, 220, 330, 470], b: [150, 390, 680] },
      prompt: (v) => r`A complex number is $z = ${v.a} + j${v.b}$. What is its **size** $|z|$?`,
      answer: (v) => Math.hypot(v.a, v.b), unit: '',
      hint: 'The two parts are the sides of a right triangle. The size is the long side.',
      solution: (v) => r`$|z| = \sqrt{${v.a}^2 + ${v.b}^2}$ = **${n(Math.hypot(v.a, v.b))}**.

Adding the parts gives ${v.a + v.b}, which is too large: they are at a right angle.`,
    }),
    numeric({
      id: 'angle-quadrant', reps: 3,
      vars: { a: [-8, -3, 5], b: [-12, -4, 4, 7] },
      prompt: (v) => r`What is the **angle** of $z = ${v.a} ${im(v.b)}$, in degrees, measured from the positive real axis? Give it between −180° and +180°.`,
      answer: (v) => deg(Math.atan2(v.b, v.a)), unit: '°',
      hint: 'Sketch the point. In which quarter of the plane is it?',
      solution: (v) => {
        const ref = n(deg(Math.atan(Math.abs(v.b / v.a))))
        const answer = n(deg(Math.atan2(v.b, v.a)))
        return r`The point is ${v.b > 0 ? 'upper' : 'lower'} ${v.a > 0 ? 'right' : 'left'}. $\arctan(${Math.abs(v.b)}/${Math.abs(v.a)})$ = ${ref}° is the angle to the ${v.a > 0 ? 'positive' : '**negative**'} real axis.

${v.a > 0
    ? `The point is ${v.b > 0 ? 'above' : 'below'} the axis, so $\\varphi$ = **${answer}°**.`
    : `So $\\varphi$ = ${v.b > 0 ? '' : '−('}180° − ${ref}°${v.b > 0 ? '' : ')'} = **${answer}°**.`}`
      },
    }),
    numeric({
      id: 'back-to-parts', reps: 3,
      vars: { m: [5, 10, 24], d: [30, 50, 120, -60], q: [0, 1] },
      prompt: (v) => r`Go back: $z = ${v.m}\,\angle\,${v.d}^\circ$. What is its **${v.q ? 'imaginary part $b$' : 'real part $a$'}**?`,
      answer: (v) => v.m * (v.q ? Math.sin(rad(v.d)) : Math.cos(rad(v.d))), unit: '',
      hint: 'Sketch the arrow. Which part lies along the horizontal axis, and which sign does it have?',
      solution: (v) => (v.q
        ? r`$b = |z|\sin\varphi$ = ${v.m} × sin(${v.d}°) = **${n(v.m * Math.sin(rad(v.d)))}**.`
        : r`$a = |z|\cos\varphi$ = ${v.m} × cos(${v.d}°) = **${n(v.m * Math.cos(rad(v.d)))}**.`),
    }),
    {
      id: 'shadow', kind: 'sketch',
      prompt: r`The arrow $5\,\angle\,60^\circ$ V turns anticlockwise, one full turn in **12 ms**. The real voltage is its shadow on the horizontal axis. Draw this voltage for one turn. Follow the arrow: where is it at $t$ = 0, when does it point straight up, when straight left?`,
      x: { label: 'Time', min: 0, max: 12e-3, unit: 's' }, y: { label: 'Voltage', min: -6, max: 6, unit: 'V' },
      handles: [0, 1e-3, 4e-3, 7e-3, 10e-3, 12e-3], tolerance: 0.5,
      target: (t) => 5 * Math.cos(2 * Math.PI * t / 12e-3 + Math.PI / 3),
      hint: 'The arrow turns 30° in each millisecond.',
      why: r`At 0: $5\cos 60^\circ$ = 2.5 V. After 1 ms the arrow is at 90° and its shadow is 0. At 4 ms it points left (180°): −5 V. At 7 ms it points down: 0. At 10 ms it points right (360°): +5 V. So one arrow holds the peak and the phase of the whole wave.`,
    },
    {
      id: 'turns', kind: 'match',
      prompt: 'Match each operation to what it does to a point on the complex plane.',
      pairs: [
        [r`Multiply by $j$`, 'Turn by +90°, same size'],
        [r`Divide by $j$`, 'Turn by −90°, same size'],
        [r`Multiply by $-1$`, 'Turn by 180°, same size'],
        ['Take the conjugate', 'Mirror across the real axis'],
        [r`Multiply by $2e^{j30°}$`, 'Turn by +30°, double the size'],
      ],
      why: r`Angles add when you multiply. $j$ is $1\angle 90°$ and $-1$ is $1\angle 180°$, so $j \times j = -1$ is just two quarter turns. The conjugate changes $+jb$ into $-jb$, which is a mirror and not a turn.`,
    },
    numeric({
      id: 'add-currents', reps: 3,
      vars: { a: [2, 3], b: [4, 5], d: [60, 90, 120] },
      prompt: (v) => r`Two AC currents flow into one wire: ${v.a} mA at 0° and ${v.b} mA at ${v.d}°. The current in the wire is their sum, added as complex numbers. What is its **size**?`,
      answer: (v) => Math.hypot(v.a + v.b * Math.cos(rad(v.d)), v.b * Math.sin(rad(v.d))) * 1e-3, unit: 'A',
      hint: 'You can only add real and imaginary parts, not sizes. Change the second current first.',
      solution: (v) => {
        // Rounded, so that cos 90° shows as 0.
        const x = Math.round(v.b * Math.cos(rad(v.d)) * 1e6) / 1e6
        const y = v.b * Math.sin(rad(v.d))
        return r`Second current: ${n(x)} + j${n(y)} mA. Sum: ${n(v.a + x)} + j${n(y)} mA.

Size: $\sqrt{(${n(v.a + x)})^2 + ${n(y)}^2}$ = **${n(Math.hypot(v.a + x, y))} mA**. Adding the sizes would give ${v.a + v.b} mA, which happens only when both have the same angle.`
      },
    }),
    {
      id: 'meters-do-not-add', kind: 'choice',
      prompt: 'A resistor and a capacitor are in series on an AC source. The voltmeter shows **3 V** on the resistor and **4 V** on the capacitor. The voltage of the capacitor is 90° behind that of the resistor. What does the meter show on both together?',
      options: [
        { text: '5 V, because the voltages are at a right angle', correct: true, why: r`$3 - j4$ has the size $\sqrt{9 + 16} = 5$. A meter shows only sizes, so AC readings do not have to add up.` },
        { text: '7 V, because voltages in series always add', why: 'They do add at every moment, but their peaks come at different times. As complex numbers: 3 − j4, not 3 + 4.' },
        { text: '1 V, because the capacitor works against the resistor', why: 'That would need 180° between them. Here it is 90°.' },
        { text: '3.5 V, because the meter shows the average', why: 'The total is measured across both parts, so it cannot be a mean of the two readings.' },
      ],
    },
    numeric({
      id: 'multiply-angles', reps: 3,
      vars: { p: [10, 75, 90], a: [3, 5], b: [-7, -2, 4] },
      prompt: (v) => r`A signal $2\,\angle\,${v.p}^\circ$ V goes through a stage that multiplies it by $H = ${v.a} ${im(v.b)}$. What is the **angle** of the output, in degrees?`,
      answer: (v) => v.p + deg(Math.atan2(v.b, v.a)), unit: '°',
      hint: 'Find the angle of H. What happens to angles when you multiply?',
      solution: (v) => r`Angle of $H$: atan2(${v.b}, ${v.a}) = ${n(deg(Math.atan2(v.b, v.a)))}°.

Angles add: ${v.p}° + (${n(deg(Math.atan2(v.b, v.a)))}°) = **${n(v.p + deg(Math.atan2(v.b, v.a)))}°**.`,
    }),
    numeric({
      id: 'divide-angles', reps: 3,
      vars: { p: [0, 20, 30], a: [100, 220], b: [-330, -150, 270] },
      prompt: (v) => r`$I = V/Z$ with $V = 10\,\angle\,${v.p}^\circ$ V and $Z = ${v.a} ${im(v.b)}$ Ω. What is the **angle** of the current, in degrees?`,
      answer: (v) => v.p - deg(Math.atan2(v.b, v.a)), unit: '°',
      hint: 'When you divide, the angle of the bottom is subtracted. Be careful when it is negative already.',
      solution: (v) => r`Angle of $Z$: atan2(${v.b}, ${v.a}) = ${n(deg(Math.atan2(v.b, v.a)))}°.

Angles subtract: ${v.p}° − (${n(deg(Math.atan2(v.b, v.a)))}°) = **${n(v.p - deg(Math.atan2(v.b, v.a)))}°**. ${v.b > 0 ? 'The current is behind the voltage.' : 'The current is ahead of the voltage.'}`,
    }),
    numeric({
      id: 'divide-for-current', reps: 3,
      vars: { v: [5, 10, 12], a: [100, 220, 470], b: [100, 330] },
      prompt: (v) => r`In AC circuits Ohm's law works with complex numbers. A source of ${v.v} V (angle 0°) drives a part whose complex resistance is $Z = ${v.a} + j${v.b}$ Ω. What is the **size** of the current?`,
      answer: (v) => v.v / Math.hypot(v.a, v.b), unit: 'A',
      hint: 'When you divide, what happens to the sizes?',
      solution: (v) => r`$|Z| = \sqrt{${v.a}^2 + ${v.b}^2}$ = ${n(Math.hypot(v.a, v.b))} Ω.

$|I| = |V|/|Z|$ = ${v.v} ÷ ${n(Math.hypot(v.a, v.b))} = **${si(v.v / Math.hypot(v.a, v.b), 'A')}**.

The angle is 0° − ${n(deg(Math.atan2(v.b, v.a)))}°: the current comes later than the voltage.`,
    }),
    numeric({
      id: 'clear-the-bottom',
      vars: { a: [30, 60, 80], b: [40, 50, 90] },
      prompt: (v) => r`To add parts in parallel you need $\dfrac{1}{Z}$ as $a + jb$. For $Z = ${v.a} + j${v.b}$ Ω, multiply top and bottom by the conjugate $${v.a} - j${v.b}$. What is the **imaginary part** of $\dfrac{1}{Z}$, in siemens (1/Ω)?`,
      answer: (v) => -v.b / (v.a ** 2 + v.b ** 2), unit: 'S',
      hint: r`$(a + jb)(a - jb) = a^2 + b^2$: the $j$ is gone from the bottom. What is left on top?`,
      solution: (v) => r`$\dfrac{1}{${v.a} + j${v.b}} = \dfrac{${v.a} - j${v.b}}{${v.a}^2 + ${v.b}^2} = \dfrac{${v.a} - j${v.b}}{${v.a ** 2 + v.b ** 2}}$.

Imaginary part: −${v.b} ÷ ${v.a ** 2 + v.b ** 2} = **${si(-v.b / (v.a ** 2 + v.b ** 2), 'S')}**. The sign changed, as it must: the angle of $1/Z$ is the opposite of the angle of $Z$.`,
    }),
    numeric({
      id: 'derivative-by-multiplying', reps: 3,
      vars: { vp: [5, 10], f: [100, 1000, 5000], c: [100e-9, 470e-9, 1e-6] },
      prompt: (v) => r`The voltage across a ${si(v.c, 'F')} capacitor is a sine with a peak of ${v.vp} V at ${si(v.f, 'Hz')}. Its current is $i = C\,dv/dt$. Replace $d/dt$ by $j\omega$. What is the **peak current**?`,
      answer: (v) => 2 * Math.PI * v.f * v.c * v.vp, unit: 'A',
      hint: r`The complex current is $j\omega C V$. What is the size of $j$?`,
      solution: (v) => r`$I = j\omega C\,V$. The size of $j$ is 1, so $|I| = 2\pi f C V_p$.

2π × ${v.f} × ${si(v.c, 'F')} × ${v.vp} V = **${si(2 * Math.PI * v.f * v.c * v.vp, 'A')}**.

The $j$ is still useful: it says the current is 90° **ahead** of the voltage.`,
    }),
    {
      id: 'size-and-angle', kind: 'circuit',
      prompt: r`A resistor and a coil in series have $Z = R + j\,2\pi f L$. The source gives 10 V peak at 1 kHz. Set R1 and L1 so that the current has a peak of **10 mA** and is **60° behind** the voltage. Two conditions, two unknowns: write $Z$ with size and angle, then find its parts.`,
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 10, freq: 1000 }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 1000 }, { t: 'L', id: 'L1', a: [5, 3], b: [5, 6], value: 50e-3 },
        { t: 'W', a: [0, 6], b: [5, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'ac', from: 100, to: 10e3 }, probes: [{ at: [5, 3], name: 'VL' }],
      adjust: [{ id: 'R1', min: 100, max: 2000, step: 10 }, { id: 'L1', min: 10e-3, max: 300e-3, step: 1e-3 }],
      goals: [
        { text: 'Peak current at 1 kHz, 9.8 to 10.2 mA', measure: { i: 'R1' }, stat: 'mag', min: 9.8e-3, max: 10.2e-3 },
        { text: 'Angle of the current, −61° to −59°', measure: { i: 'R1' }, stat: 'deg', min: -61, max: -59 },
      ],
      solution: { R1: 500, L1: 138e-3 },
      hint: r`$|Z|$ = 10 V ÷ 10 mA, and the angle of $Z$ is the opposite of the angle of the current.`,
    },
    {
      id: 'filter-size', kind: 'sketch',
      prompt: r`A resistor and a capacitor multiply a sine by $H = \dfrac{1}{1 + jx}$, where $x = f \div 1\text{ kHz}$ for these parts. Draw the **size** $|H|$ (a plain ratio, not dB).`,
      x: { label: 'Frequency', min: 10, max: 100e3, log: true, unit: 'Hz' }, y: { label: 'Size of H', min: 0, max: 1.2 },
      handles: [10, 100, 1000, 2000, 10e3, 100e3], target: (f) => 1 / Math.hypot(1, f / 1000), tolerance: 0.05,
      hint: r`What is $|1 + jx|$ for $x$ = 0.01, 1, 2 and 10?`,
      why: r`$|H| = 1/\sqrt{1 + x^2}$: 1, 1, 0.71, 0.45, 0.1 and 0.01. Low frequencies pass and high ones are made small. At $x = 1$ the size is not one half but $1/\sqrt 2$, because the 1 and the $j1$ are at a right angle.`,
    },
    {
      id: 'filter-angle', kind: 'sketch',
      prompt: r`The same $H = \dfrac{1}{1 + jx}$ with $x = f \div 1\text{ kHz}$. Now draw its **angle**.`,
      x: { label: 'Frequency', min: 10, max: 100e3, log: true, unit: 'Hz' }, y: { label: 'Angle', min: -100, max: 10, unit: '°' },
      handles: [10, 100, 1000, 10e3, 100e3], target: (f) => -deg(Math.atan(f / 1000)), tolerance: 4,
      hint: 'The 1 on top has the angle 0°. You divide, so the angle of the bottom is subtracted.',
      why: r`The bottom $1 + jx$ turns from 0° (almost only the 1) through 45° ($x = 1$) towards 90° (almost only the $jx$). Dividing by it gives the opposite: −0.6°, −6°, −45°, −84° and −89°.`,
    },
    {
      id: 'filter-for-both', kind: 'circuit',
      prompt: r`The circuit multiplies by $H = \dfrac{1}{1 + j\,2\pi f R C}$. Your signal has 1 kHz, the noise 20 kHz, and both have a peak of 1 V at the input. With R1 = 4.7 kΩ choose C1 so that all three goals hold. Turn each goal into a limit for $x = 2\pi f R C$.`,
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 4], value: 1, freq: 1000 }, { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], value: 4700 },
        { t: 'C', id: 'C1', a: [4, 0], b: [4, 4], value: 1e-9 }, { t: 'W', a: [0, 4], b: [4, 4] }, { t: 'GND', at: [0, 4] },
        { t: 'W', a: [4, 0], b: [7, 0] }, { t: 'TERM', at: [7, 0], label: 'Vout' },
      ],
      analysis: { type: 'ac', from: 10, to: 100e3 }, probes: [{ at: [7, 0], name: 'Vout' }],
      adjust: [{ id: 'C1', min: 1e-9, max: 1e-6, e12: true }],
      goals: [
        { text: 'Signal at 1 kHz, at least 0.9 V', measure: { v: [7, 0] }, stat: 'mag', freq: 1000, min: 0.9 },
        { text: 'Noise at 20 kHz, at most 0.12 V', measure: { v: [7, 0] }, stat: 'mag', freq: 20e3, max: 0.12 },
        { text: 'Angle at 1 kHz, not below −25°', measure: { v: [7, 0] }, stat: 'deg', freq: 1000, min: -25 },
      ],
      solution: { C1: 15e-9 },
      hint: r`$|1 + jx|$ must be at most 1/0.9 at 1 kHz and at least 1/0.12 at 20 kHz.`,
    },
    {
      id: 'rotating-point', kind: 'build',
      prompt: r`Test the claim "a derivative is a multiplication by $j\omega$" with numbers. In a Colab notebook (Python writes j the same way engineers do):

${F}py
import cmath, math

Vp, f, C = 5, 1000, 1e-6
w = 2 * math.pi * f
v = lambda t: (Vp * cmath.exp(1j * w * t)).real   # shadow on the real axis

t, h = 0.1e-3, 1e-7
by_slope = C * (v(t + h) - v(t - h)) / (2 * h)
by_jw = (1j * w * C * Vp * cmath.exp(1j * w * t)).real
print(by_slope, by_jw)

z = 3 + 4j
print(abs(z), math.degrees(cmath.phase(z)))
print(z * 1j, z * 1j * 1j)
${F}`,
      steps: [
        r`Calculate the size and angle of $3 + j4$, and the products $(3+j4)\cdot j$ and $(3+j4)\cdot j \cdot j$ by hand.`,
        'Run the code and compare.',
        'The first line prints the capacitor current twice: once from the slope, once from the multiplication. Compare the two numbers.',
        'Change t to three other times, then change f. Do the two numbers still agree?',
      ],
      checks: [
        { ask: 'The capacitor current from the first printed line', unit: 'A', min: -0.0187, max: -0.0182, low: 'Are f = 1000, C = 1e-6 and t = 0.1e-3 still set?', high: 'If you see a positive number, a sign or the time t is different. Use t = 0.1e-3.' },
        { ask: r`The angle of $3 + j4$`, unit: '°', min: 53, max: 53.3, low: '36.9° is the angle with both parts swapped. 0.927 is the same angle in radians: math.degrees is missing.', high: 'Check that z is 3 + 4j.' },
        {
          ask: 'You change t and f. What do the two numbers of the first line do?',
          options: [
            { text: 'They stay equal to each other every time', correct: true, why: r`The derivative of $e^{j\omega t}$ is $j\omega e^{j\omega t}$ at every moment and for every frequency.` },
            { text: 'They are equal only when t is 0.1 ms', why: 'If they differ, a formula was changed in one line only. Both must use the same w, C and t.' },
            { text: 'They are equal in size but have opposite signs', why: 'Then one of the lines has a wrong sign. It must be v(t + h) − v(t − h).' },
          ],
        },
      ],
      expect: r`The first line prints −0.01847 A twice, equal to at least six digits. They agree at every time and every frequency.

$3+j4$ has size 5 and angle 53.13°. The products are $-4 + j3$ and $-3 - j4$: a quarter turn each time.

If you get a "name j is not defined" error, you wrote j alone. Python needs 1j.`,
    },
    numeric({
      id: 'choose-attenuation',
      vars: { f: [1000, 5000, 20000], res: [1e3, 4.7e3, 10e3], k: [5, 10, 20] },
      prompt: (v) => r`Design decision. A simple noise filter made from a resistor $R$ and a capacitor $C$ multiplies every sine by $H = \dfrac{1}{1 + j\,2\pi f R C}$. With $R$ = ${si(v.res, 'Ω')}, noise at ${si(v.f, 'Hz')} must become ${v.k} times smaller. Which **capacitance** makes $|H|$ exactly 1/${v.k}?`,
      answer: (v) => Math.sqrt(v.k ** 2 - 1) / (2 * Math.PI * v.f * v.res), unit: 'F', tolerance: 0.03,
      hint: r`Let $x = 2\pi fRC$. The size of $1 + jx$ must be equal to the wanted factor. Find $x$ first.`,
      solution: (v) => r`$|1 + jx| = \sqrt{1 + x^2} = ${v.k}$, so $x = \sqrt{${v.k ** 2} - 1}$ = ${n(Math.sqrt(v.k ** 2 - 1))}.

$C = \dfrac{x}{2\pi f R}$ = ${n(Math.sqrt(v.k ** 2 - 1))} ÷ (2π × ${v.f} × ${v.res}) = **${si(Math.sqrt(v.k ** 2 - 1) / (2 * Math.PI * v.f * v.res), 'F')}**.

In practice take the next larger standard value. It reduces the noise a little more.`,
    }),
  ],
} satisfies Lesson as Lesson

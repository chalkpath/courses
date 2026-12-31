import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))
const n4 = (x: number) => String(Number(x.toPrecision(4)))
const k2 = (v: { wn: number; z: number; k: number; tau: number }) => (2 * v.z * v.wn * v.tau - 1) / v.k
const lqr = (v: { k: number; tau: number; xm: number; um: number }) => {
  const a = -1 / v.tau
  const b = v.k / v.tau
  const pole = Math.hypot(a, b * v.um / v.xm)
  return { a, b, pole, k: (a + pole) / b }
}

export default {
  id: 'state-space',
  title: 'State space, observers and LQR',
  goal: 'After this you can describe a servo with a state vector, calculate its feedback gains, and use LQR to trade speed against control effort.',
  videos: [
    { id: 'hpeKrMG-WP0', focus: 'What a state is, and how one matrix equation holds the whole system.' },
    { id: 'E_RDCFOlJx4', focus: 'LQR chooses the gains from what you say is expensive: error or effort.' },
    { id: '4OerJmPpkRg', focus: 'An observer runs a model beside the real system and corrects it with the measurement.' },
    { id: 'FXSpHy8LvmY', focus: 'Full state feedback: move the poles where you want them. Watch it before the LQR video if you have the time.', optional: true },
    { id: '1_UobILf3cc', focus: 'LQR on a harder machine, an inverted pendulum on a cart.', optional: true },
  ],
  notes: r`
**The state is the smallest list of numbers that, together with the inputs, decides the future.** Usually there is one number for each place that stores energy.

$$
\dot x = A x + B u \qquad y = C x
$$

$x$ is the state vector, $u$ the input, $y$ the measurement. The poles are the eigenvalues of $A$.

**Servo:** with angle $\theta$ and speed $\omega$,

$$
\begin{bmatrix} \dot\theta \\ \dot\omega \end{bmatrix} = \begin{bmatrix} 0 & 1 \\ 0 & -1/\tau \end{bmatrix}\begin{bmatrix} \theta \\ \omega \end{bmatrix} + \begin{bmatrix} 0 \\ K/\tau \end{bmatrix}u
$$

**State feedback:** $u = -k_1\theta - k_2\omega$. The new poles are the eigenvalues of $A - B\,[k_1\;k_2]$. For a servo this is a PD controller.

**LQR** (linear quadratic regulator) finds the gains that make this cost as small as possible:

$$
J = \int \left(x^T Q\,x + R\,u^2\right)dt
$$

$x^T$ is the vector $x$ written as a row. With weights only on the diagonal of $Q$, $x^T Q\,x$ is the sum of each state squared times its weight. $Q$ is the price of being away from the target, $R$ the price of effort. Start with **Bryson's rule**: each weight is $1/(\text{largest acceptable value})^2$. Only the **ratio** of $Q$ and $R$ matters.

One state, $\dot x = a x + b u$:

$$
k = \frac{a + \sqrt{a^2 + b^2\,Q/R}}{b}
$$

**Observer:** estimates states you do not measure. $\dot{\hat x} = A\hat x + B u + L\,(y - C\hat x)$. The error dies out with the eigenvalues of $A - LC$. Make it 3 to 10 times faster than the control poles. Faster means more noise.

**Common mistake:** thinking LQR respects a voltage limit. It only makes effort expensive. Check the peak.
`,
  exercises: [
    {
      id: 'choose-states', kind: 'choice',
      prompt: 'A circuit has a resistor, an inductor and a capacitor in series with a voltage source. Which quantities are a correct choice for the state vector?',
      options: [
        { text: 'The inductor current and the capacitor voltage', correct: true, why: r`These two hold the stored energy, $\tfrac12Li^2$ and $\tfrac12Cv^2$, and neither can jump. With them and the source voltage you can calculate all later values.` },
        { text: 'The resistor voltage and the resistor current', why: 'A resistor stores no energy, and the two are the same information, linked by Ohm\'s law. You would not know the charge of the capacitor.' },
        { text: 'The source voltage and the capacitor voltage', why: 'The source voltage is an input: it comes from outside. The inductor current is missing, so you do not know which way the circuit is moving.' },
        { text: 'The resistance, the inductance and the capacitance', why: 'These are parameters. They are constants inside the matrix A. The state is what changes with time.' },
      ],
    },
    {
      id: 'fill-the-matrix', kind: 'match',
      prompt: r`A series circuit has R = 10 Ω, L = 10 mH and C = 100 µF. The state is $x = [\,i,\; v_C\,]$ and the input is the source voltage. Write $\dot i$ and $\dot v_C$ as equations and match the entries.`,
      pairs: [
        [r`$A$, row 1, column 1`, r`−1000, from $-R/L$`],
        [r`$A$, row 1, column 2`, r`−100, from $-1/L$`],
        [r`$A$, row 2, column 1`, r`10 000, from $1/C$`],
        [r`$A$, row 2, column 2`, '0, because the capacitor voltage does not change itself'],
        [r`$B$, row 1`, r`+100, from $+1/L$`],
      ],
      why: r`Kirchhoff's voltage law gives $L\,\dot i = u - R\,i - v_C$. The capacitor gives $C\,\dot v_C = i$. Divide by L and by C, and read the numbers off. Row 1 is always the equation of the first state.`,
    },
    numeric({
      id: 'eigenvalues-by-hand', reps: 3,
      vars: { p1: [2, 3, 5], p2: [8, 12, 20, 30] },
      prompt: (v) => r`A system has

$$
A = \begin{bmatrix} -${v.p1 + 1} & 1 \\ ${v.p2 - v.p1 - 1} & -${v.p2 - 1} \end{bmatrix}
$$

Find its two eigenvalues. Give the one that is **closest to zero**, with its sign, as a plain number.`,
      answer: (v) => -v.p1, unit: '',
      hint: 'The two eigenvalues have the sum of the diagonal as their sum, and the determinant as their product.',
      solution: (v) => r`Sum: −${v.p1 + 1} − ${v.p2 - 1} = −${v.p1 + v.p2}. Determinant: ${v.p1 + 1} × ${v.p2 - 1} − 1 × ${v.p2 - v.p1 - 1} = ${v.p1 * v.p2}.

$\lambda^2 + ${v.p1 + v.p2}\lambda + ${v.p1 * v.p2} = 0$ gives −${v.p1} and −${v.p2}. The slow one is **−${v.p1}**.

Both are negative, so the system is stable. The slow one decides how long you wait: about ${si(4 / v.p1, 's')} until it is settled.`,
    }),
    numeric({
      id: 'one-step-of-the-model',
      vars: { w: [10, 40, 100], u: [-6, 3, 12] },
      prompt: (v) => r`A computer moves the servo model forward in steps of 1 ms: new state = old state + $\dot x$ × 1 ms. With $\tau$ = 50 ms and $K$ = 25 (rad/s)/V the speed row is $\dot\omega = -20\,\omega + 500\,u$. Now $\omega$ = ${v.w} rad/s and $u$ = ${v.u} V. What is the **speed after one step**?`,
      answer: (v) => v.w + 0.001 * (-20 * v.w + 500 * v.u), unit: 'rad/s', tolerance: 0.005,
      hint: 'Calculate the slope first. In one millisecond only a thousandth of it is added.',
      solution: (v) => r`$\dot\omega$ = −20 × ${v.w} + 500 × (${v.u}) = ${-20 * v.w + 500 * v.u} rad/s².

New speed: ${v.w} + 0.001 × (${-20 * v.w + 500 * v.u}) = **${n4(v.w + 0.001 * (-20 * v.w + 500 * v.u))} rad/s**.

Every simulation and every observer does this, thousands of times. The step must be much shorter than the fastest time constant.`,
    }),
    numeric({
      id: 'place-the-poles',
      vars: { wn: [30, 40, 60], z: [0.8, 1], k: [20, 25, 40], tau: [0.05, 0.08] },
      prompt: (v) => r`Use the servo model of the notes with $K$ = ${v.k} (rad/s)/V and τ = ${si(v.tau, 's')}. With $u = -k_1\theta - k_2\omega$ the closed loop must have $\omega_n$ = ${v.wn} rad/s and ζ = ${v.z}. What is the **speed gain $k_2$**, in V·s/rad? Type a plain number.`,
      answer: (v) => k2(v), unit: '',
      hint: r`Write $\ddot\theta$ with the feedback inside. Compare it with $\ddot\theta + 2\zeta\omega_n\dot\theta + \omega_n^2\theta = 0$.`,
      solution: (v) => r`$\tau\ddot\theta = -\dot\theta - K k_1\theta - K k_2\dot\theta$, so $\ddot\theta + \dfrac{1 + K k_2}{\tau}\dot\theta + \dfrac{K k_1}{\tau}\theta = 0$.

Damping term: $1 + K k_2 = 2\zeta\omega_n\tau$ = 2 × ${v.z} × ${v.wn} × ${v.tau} = ${n(2 * v.z * v.wn * v.tau)}.

$k_2$ = (${n(2 * v.z * v.wn * v.tau)} − 1) ÷ ${v.k} = **${n(k2(v))}**.

And $k_1 = \omega_n^2\tau/K$ = ${n(v.wn ** 2 * v.tau / v.k)} V/rad.`,
    }),
    {
      id: 'state-feedback-code', kind: 'code',
      prompt: 'Write the control law for a servo. `control(ref, th, w)` returns the motor voltage. `th` is the measured angle, `w` the speed. The state is the distance from the target, so the angle part uses `th - ref`. Limit the result to ±`UMAX`. `K1` = 120 V/rad, `K2` = 0.65 V·s/rad, `UMAX` = 12 V exist.',
      prelude: `
#define K1 120.0f
#define K2 0.65f
#define UMAX 12.0f
`,
      starter: `float control(float ref, float th, float w) {
  return K1 * th + K2 * w;
}
`,
      tests: [
        { text: 'At the target, at rest: nothing to do.', call: 'control(1, 1, 0)', expect: 0, tolerance: 0.001 },
        { text: '0.05 rad below the target: push forward.', call: 'control(1, 0.95, 0)', expect: 6, tolerance: 0.001 },
        { text: 'The same place, but already fast: brake.', call: 'control(1, 0.95, 10)', expect: -0.5, tolerance: 0.001 },
        { text: 'Far away: the voltage is limited.', call: 'control(1, 0, 0)', expect: 12, tolerance: 0.001 },
        { text: 'Limited in the other direction too.', call: 'control(0, 1, 5)', expect: -12, tolerance: 0.001 },
      ],
      solution: `float control(float ref, float th, float w) {
  float u = -K1 * (th - ref) - K2 * w;
  if (u > UMAX) u = UMAX;
  if (u < -UMAX) u = -UMAX;
  return u;
}
`,
      hint: 'The feedback has a minus sign. What must the voltage be if the axis is below the target and does not move?',
      why: 'Test three shows the point of the speed gain: the axis has not arrived yet, and the controller already brakes. LQR gave the two gains, but the limit must be in your code, because LQR knows nothing about the supply.',
    },
    numeric({
      id: 'lqr-one-state',
      vars: { k: [25, 40], tau: [0.05, 0.1], xm: [10, 20], um: [6, 12] },
      prompt: (v) => r`Calculate an LQR gain by hand. The speed error $x$ of a motor follows $\dot x = -\dfrac{1}{\tau}x + \dfrac{K}{\tau}u$ with $K$ = ${v.k} (rad/s)/V and τ = ${si(v.tau, 's')}. You accept errors of about ${v.xm} rad/s and an effort of about ${v.um} V. Use Bryson's rule. What is the **gain $k$**, in V per rad/s? Type a plain number.`,
      answer: (v) => lqr(v).k, unit: '',
      hint: r`Find $a$, $b$ and the ratio $Q/R$ first. The two weights are both one over a square.`,
      solution: (v) => r`$a$ = −1/${v.tau} = ${n(lqr(v).a)} and $b$ = ${v.k}/${v.tau} = ${n(lqr(v).b)}.

$Q/R$ = (1/${v.xm}²) ÷ (1/${v.um}²) = (${v.um}/${v.xm})² = ${n((v.um / v.xm) ** 2)}.

$\sqrt{a^2 + b^2 Q/R}$ = √(${n(lqr(v).a ** 2)} + ${n((lqr(v).b * v.um / v.xm) ** 2)}) = ${n(lqr(v).pole)}.

$k$ = (${n(lqr(v).a)} + ${n(lqr(v).pole)}) ÷ ${n(lqr(v).b)} = **${n(lqr(v).k)}**.

The closed-loop pole is at −${n(lqr(v).pole)}, so the time constant is ${si(1 / lqr(v).pole, 's')}.`,
    }),
    {
      id: 'more-expensive-effort', kind: 'choice',
      prompt: r`An LQR controller for a battery-powered robot works well, but the motors draw too much current. You make $R$ ten times larger and keep $Q$. What changes?`,
      options: [
        { text: 'The gains become smaller, and the robot reacts more slowly', correct: true, why: 'Effort is now more expensive, so the best solution uses less of it. The poles move closer to zero, and errors live longer.' },
        { text: 'The gains become larger, because the weight is larger', why: r`$R$ is a price, not a gain. A higher price means that you buy less effort. A larger $Q$ would raise the gains.` },
        { text: 'The motor current can no longer go above a fixed limit', why: 'LQR has no hard limits. A large enough error still asks for a large current. A real limit needs a clamp in the driver or in the code.' },
        { text: 'The robot becomes unstable, because it is too weak now', why: r`For a correct model with full state measurement and a normal choice of $Q$, LQR gives a stable loop for every positive $R$. It becomes slow, not unstable.` },
      ],
    },
    {
      id: 'observer-converges', kind: 'sketch',
      prompt: r`A motor runs at 50 rad/s (dashed). An observer is switched on with the wrong start value **0**. Its error follows one pole at −100. Draw the speed that the observer reports.`,
      x: { label: 'Time', min: 0, max: 0.05, unit: 's' }, y: { label: 'Speed', min: 0, max: 60, unit: 'rad/s' },
      handles: [0, 0.005, 0.01, 0.02, 0.03, 0.05], target: (t) => 50 * (1 - Math.exp(-100 * t)), tolerance: 3.5,
      given: [{ label: 'real speed', f: () => 50 }],
      hint: 'The error, not the speed, falls with this pole. What is its time constant?',
      why: 'The error starts at 50 and falls with a time constant of 10 ms: 63% is corrected after 10 ms and 95% after 30 ms. The controller should not trust the estimate before that. A pole at −1000 would be ten times faster, but it would follow the noise of the sensor too.',
    },
    numeric({
      id: 'observer-gain',
      vars: { p: [100, 150, 200], a: [10, 20] },
      prompt: (v) => r`You measure only the angle of a servo and want an observer to estimate the speed. The model has $1/\tau$ = ${v.a} per second. The error of the observer has the matrix

$$
A - LC = \begin{bmatrix} -l_1 & 1 \\ -l_2 & -${v.a} \end{bmatrix}
$$

Both observer poles must be at −${v.p}. What is **$l_2$**? Type a plain number.`,
      answer: (v) => v.p ** 2 - v.a * (2 * v.p - v.a), unit: '',
      hint: 'For a 2×2 matrix the sum of the poles is the sum of the diagonal, and their product is the determinant.',
      solution: (v) => r`Sum: $-l_1 - ${v.a} = -${2 * v.p}$, so $l_1$ = ${2 * v.p - v.a}.

Product: ${v.a} $l_1 + l_2$ = ${v.p}² = ${v.p ** 2}.

$l_2$ = ${v.p ** 2} − ${v.a} × ${2 * v.p - v.a} = **${v.p ** 2 - v.a * (2 * v.p - v.a)}**.

The estimate converges with a time constant of ${si(1 / v.p, 's')}. The large gain shows the price: a small jump of the encoder makes a large jump in the estimated speed.`,
    }),
    {
      id: 'observer-code', kind: 'code',
      prompt: r`Estimate the speed of a servo from its angle. The model is the servo with $\dot\omega = -20\,\omega + 500\,u$. ${'`observe(u, y)`'} is called every ${'`DT`'} = 1 ms with the voltage and the measured angle. It calculates the difference ${'`y - th`'} once, then moves ${'`th`'} and ${'`w`'} one step forward, each with its correction. ${'`L1`'} = 180 and ${'`L2`'} = 6400 put both poles at −100. The starter runs the model but never looks at the sensor.`,
      prelude: `
#define DT 0.001f
#define L1 180.0f
#define L2 6400.0f
float th = 0, w = 0;
void observe(float u, float y);
void run_motor(int ms) {
  float y = 0;
  while (ms--) { observe(0.4, y); y += 0.01; }
}
`,
      starter: `void observe(float u, float y) {
  th += DT * w;
  w += DT * (-20 * w + 500 * u);
}
`,
      tests: [
        { text: 'Nothing measured yet, 1 V: the model speeds up.', setup: 'observe(1, 0);', call: 'w', expect: 0.5, tolerance: 0.001 },
        { text: 'The sensor is 0.01 rad ahead: the angle is corrected.', setup: 'observe(0, 0.01);', call: 'th', expect: 0.0018, tolerance: 0.00001 },
        { text: 'The same difference also corrects the speed.', setup: 'observe(0, 0.01);', call: 'w', expect: 0.064, tolerance: 0.0001 },
        { text: 'A motor that already runs at 10 rad/s: found after 80 ms.', setup: 'run_motor(80);', call: 'w', expect: 10, tolerance: 0.2 },
      ],
      solution: `void observe(float u, float y) {
  float e = y - th;
  th += DT * (w + L1 * e);
  w += DT * (-20 * w + 500 * u + L2 * e);
}
`,
      hint: 'Both lines get one more term: a gain times the difference. Calculate the difference before you change anything.',
      why: 'The motor was running before the observer started, so the model alone needs several of its own time constants of 50 ms. The correction has a time constant of only 10 ms. If you calculate the difference again after `th` has changed, the second correction uses a wrong value.',
    },
    {
      id: 'lqr-in-python', kind: 'build',
      prompt: r`Design a servo with LQR. Motor: $K$ = 25 (rad/s)/V, τ = 50 ms. Accepted error: 0.1 rad. In Colab, run **!pip install control** in its own cell, then:

${F}py
import numpy as np
import control as ct

A = np.array([[0, 1], [0, -20]])
B = np.array([[0], [500]])

def design(u_max):
    Q = np.diag([1 / 0.1**2, 0])           # speed itself costs nothing
    R = np.array([[1 / u_max**2]])
    k, S, poles = ct.lqr(A, B, Q, R)
    x, dt, peak, settled = np.array([0.1, 0.0]), 1e-5, 0, 0
    for i in range(20000):                 # start 0.1 rad away from the target
        u = -(k @ x)[0]
        peak = max(peak, abs(u))
        x = x + dt * (A @ x + B[:, 0] * u)
        if abs(x[0]) > 0.002:
            settled = i * dt
    print(u_max, 'V: k =', k.round(3), 'poles', poles.round(0), 'peak', round(peak, 1), 'V, settled', round(settled, 4), 's')

for u_max in (6, 12, 24):
    design(u_max)
${F}`,
      steps: [
        'Where do the numbers −20 and 500 in A and B come from?',
        'Run it. Write down the gains, the poles, the peak voltage and the settling time.',
        r`Compare $k_1$ with $u_{max}/0.1$. What do you notice?`,
        'Compare the real and imaginary parts of the poles. Which damping ratio do they have?',
        'Double the start error to 0.2 rad. Is the peak voltage still inside your limit?',
      ],
      checks: [
        { ask: 'Settling time of the 12 V design', unit: 's', min: 0.022, max: 0.026, low: '17 ms belongs to 24 V. Read the line that starts with 12 V.', high: '34 ms belongs to 6 V. Read the line that starts with 12 V.' },
        { ask: 'Gain k1 of the 24 V design', unit: '', min: 238, max: 242, low: 'Check Bryson\'s rule: R is 1 / u_max squared, and Q is 1 / 0.1 squared.', high: 'k1 is exactly u_max / 0.1 for this plant. If it is larger, one of the weights has a wrong square.' },
        { ask: 'Peak voltage of the 12 V design when it starts 0.2 rad away', unit: 'V', min: 23.5, max: 24.5, low: 'Change the start value in x = np.array([0.1, 0.0]) to 0.2. The weights stay as they are.', high: 'Only the start error changes. If you also changed Q, the gains are different now.' },
      ],
      expect: r`−20 is $-1/\tau$ and 500 is $K/\tau$.

6 V: k = [60, 0.452], settled after 34 ms. 12 V: k = [120, 0.654], poles about −173 ± j173, 24 ms. 24 V: k = [240, 0.941], 17 ms. The peak voltage is 6, 12 and 24 V.

$k_1$ is exactly $u_{max}/0.1$. The real and imaginary parts are almost equal, which means ζ ≈ 0.71: LQR finds this well-damped shape by itself.

With 0.2 rad the peak doubles, for example to 24 V in the 12 V design. LQR does not know your supply, so for large moves you need a planned path or a clamp.`,
    },
    numeric({
      id: 'choose-lqr-weights',
      vars: { umax: [0.2, 0.5, 1], e: [0.1, 0.2], j: [5e-4, 1e-3, 2e-3] },
      prompt: (v) => r`Design decision. A camera head with the inertia ${n(v.j * 1e3)} × 10⁻³ kg·m² is driven by a torque $u$, with almost no friction: $\dot\omega = u/J$. For this plant, LQR with Bryson's rule and no price on speed gives

$$
k_1 = \frac{u_{max}}{\theta_{max}} \qquad k_2 = \sqrt{2\,k_1 J}
$$

The motor can give ${v.umax} N·m, and the head may start ${v.e} rad away from its target. Choose $u_{max}$ and $\theta_{max}$ so that the torque at the start just reaches the limit. What is **$k_2$**, in N·m·s/rad? Type a plain number.`,
      answer: (v) => Math.sqrt(2 * v.umax / v.e * v.j), unit: '',
      hint: r`At the start the speed is zero, so the torque is only $k_1$ times the angle error.`,
      solution: (v) => r`At the start $|u| = k_1$ × ${v.e} rad must be ${v.umax} N·m, so $k_1$ = ${n(v.umax / v.e)} N·m/rad. That is Bryson's rule with exactly these two values.

$k_2$ = √(2 × ${n(v.umax / v.e)} × ${n(v.j * 1e3)} × 10⁻³) = **${n(Math.sqrt(2 * v.umax / v.e * v.j))}**.

Check: $\omega_n = \sqrt{k_1/J}$ = ${n(Math.sqrt(v.umax / v.e / v.j))} rad/s and $\zeta = \dfrac{k_2}{2\sqrt{k_1 J}}$ = 0.707, for every choice of weights.`,
    }),
  ],
} satisfies Lesson

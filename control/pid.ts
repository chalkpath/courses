import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))

export default {
  id: 'pid',
  title: 'PID control and tuning',
  goal: 'After this you can explain what P, I and D each do, tune them from a step test, and stop integral windup.',
  videos: [
    { id: 'wkfEZmsQqiA', focus: 'P looks at the present error, I at the past, D at where the error is going.' },
    { id: 'NVLXCwc8HzM', focus: 'What happens to the integral when the actuator is at its limit, and how to stop it.' },
    { id: 'sFOEsA0Irjs', focus: 'Which tuning method fits which situation, before you start turning knobs.' },
    { id: '7dUVdrs1e18', focus: 'Why the derivative needs a filter on real signals.', optional: true },
    { id: 'XfAt6hNV8XM', focus: 'More examples to build a feeling for the three terms.', optional: true },
  ],
  notes: r`
**A PID controller adds three reactions to the error $e$: its value now, its sum so far, and its slope.**

$$
u = K_p\,e + K_i\int e\,dt + K_d\,\frac{de}{dt}
$$

If $u$ is in volts and $e$ in radians, $K_p$ is in V/rad, $K_i$ in V/(rad·s) and $K_d$ in V·s/rad.

| More of | Good | Bad |
|---|---|---|
| P | faster, smaller error | less damping |
| I | no steady error | more overshoot, slower to calm down |
| D | more damping | amplifies sensor noise |

The second form of the same controller uses times: $K_i = K_p/T_i$ and $K_d = K_p T_d$.

**Tuning from a step test.** Give a small step of $u$. Read the gain $K$, the time constant $\tau$ and the dead time $\theta$ (nothing happens yet). Choose the time constant $\lambda$ you want for the closed loop, but not smaller than $\theta$:

$$
K_p = \frac{\tau}{K(\lambda + \theta)} \qquad T_i = \min\big(\tau,\;4(\lambda + \theta)\big)
$$

This gives a PI controller, enough for most speed, temperature and pressure loops. Add D mainly for position loops.

**Real controllers also need**

- **Anti-windup:** stop adding to the integral while the output is at its limit and the error pushes it further out.
- **D on the measurement:** use $-dy/dt$ instead of $de/dt$, so a new reference gives no kick.
- **A filter on D.**

**Common mistake:** raising $K_i$ to cure slow overshoot. The integral usually **causes** it.
`,
  exercises: [
    numeric({
      id: 'add-three-terms', reps: 3,
      vars: { kp: [4, 6, 8], ki: [10, 20], kd: [0.05, 0.1], e: [0.3, 0.5], de: [-10, -5] },
      prompt: (v) => r`A position controller has $K_p$ = ${v.kp} V/rad, $K_i$ = ${v.ki} V/(rad·s) and $K_d$ = ${v.kd} V·s/rad. Now the error is ${v.e} rad, the integral of the error so far is 0.04 rad·s, and the error changes at ${v.de} rad/s. What **voltage** does it ask for?`,
      answer: (v) => v.kp * v.e + v.ki * 0.04 + v.kd * v.de, unit: 'V',
      hint: 'The error is shrinking. What sign does the D term get?',
      solution: (v) => r`P: ${v.kp} × ${v.e} = ${n(v.kp * v.e)} V. I: ${v.ki} × 0.04 = ${n(v.ki * 0.04)} V. D: ${v.kd} × (${v.de}) = ${n(v.kd * v.de)} V.

Sum: **${si(v.kp * v.e + v.ki * 0.04 + v.kd * v.de, 'V')}**.

D is negative although the error is positive: the axis already moves towards the target, so D brakes early.`,
    }),
    {
      id: 'draw-the-integral', kind: 'sketch',
      prompt: r`The dashed line is the error $e$ of a loop. The integral gain is $K_i$ = 0.5 per second, and the I term starts at 0. Draw the **I term**.`,
      x: { label: 'Time', min: 0, max: 6, unit: 's' }, y: { label: 'Error and I term', min: -1.5, max: 3 },
      handles: [0, 1, 2, 3, 4, 5, 6], target: (t) => (t < 2 ? t : t < 4 ? 2 : 2 - 0.5 * (t - 4)), tolerance: 0.2,
      given: [{ label: 'error e', f: (t) => (t < 2 ? 2 : t < 4 ? 0 : -1) }],
      hint: 'The error is the slope of this curve, scaled by the gain. What does the curve do while the error is zero?',
      why: 'It rises by 0.5 × 2 = 1 per second, stays at 2 while the error is zero, and falls by 0.5 per second when the error is negative. So the I term remembers: with zero error it still gives an output. That is how it can hold a motor against a load without any error.',
    },
    {
      id: 'first-pi', kind: 'code',
      prompt: 'Write a PI controller. `pi(e)` is called every `DT` seconds (0.001) with the error. First add this period to the I term, then return P plus I. The constants `KP` (0.1) and `KI` (2.0) and the variable `I` exist.',
      prelude: `
#define KP 0.1f
#define KI 2.0f
#define DT 0.001f
float I = 0;
`,
      starter: `float pi(float e) {
  I = KI * e;
  return KP * e + I;
}
`,
      tests: [
        { text: 'First call with an error of 50: P is 5, I is 0.1.', call: 'pi(50)', expect: 5.1, tolerance: 0.001 },
        { text: 'After ten calls I has grown to 1.', setup: 'for (int k = 0; k < 9; k++) pi(50);', call: 'pi(50)', expect: 6, tolerance: 0.001 },
        { text: 'The error is gone, but I keeps its value.', setup: 'for (int k = 0; k < 10; k++) pi(50);', call: 'pi(0)', expect: 1, tolerance: 0.001 },
        { text: 'A negative error brings I down again.', setup: 'I = 3;', call: 'pi(-10)', expect: 1.98, tolerance: 0.001 },
      ],
      solution: `float pi(float e) {
  I += KI * e * DT;
  return KP * e + I;
}
`,
      hint: 'An integral is a running sum. How much time does one call stand for?',
      why: 'Without `+=` the I term is only a second P term. Without `DT` it grows 1000 times too fast, and the gain changes its meaning each time somebody changes the loop rate.',
    },
    {
      id: 'tune-a-heater', kind: 'lab', lab: 'pid',
      prompt: 'The plant is a heater with a sensor lag and a dead time. After 500 s cold air starts to blow on it. Find out: how close to 125 °C can P alone get? What removes the remaining error? Watch the power curve while the heater is at 100%, and see what anti-windup changes.',
    },
    {
      id: 'p-only-against-open', kind: 'sketch',
      prompt: r`The dashed curve is a motor without feedback, fed with the voltage that brings it to 100 rad/s (τ = 0.5 s). Now a P controller with a **loop gain of 4** controls it. The reference is 100 rad/s, and the voltage limit is not reached. Draw the speed.`,
      x: { label: 'Time', min: 0, max: 1, unit: 's' }, y: { label: 'Speed', min: 0, max: 120, unit: 'rad/s' },
      handles: [0, 0.05, 0.1, 0.2, 0.4, 0.7, 1], target: (t) => 80 * (1 - Math.exp(-t / 0.1)), tolerance: 6,
      given: [{ label: 'no feedback', f: (t) => 100 * (1 - Math.exp(-t / 0.5)) }],
      hint: r`The loop gain changes two things: the final value and the time constant. Both contain $1 + L$.`,
      why: 'The time constant falls from 0.5 s to 0.5 ÷ 5 = 0.1 s, but the speed stops at 4/5 of the reference, 80 rad/s. Faster and wrong: this is what P alone does. The I term is there to take away the last 20 rad/s.',
    },
    {
      id: 'read-the-symptom', kind: 'match',
      prompt: 'Four records of a position loop. Match each one with the change that you try first.',
      pairs: [
        ['It stops a little before the target and stays there', 'Add some integral action'],
        ['It swings around the target with a fast, growing swing', 'Lower the proportional gain'],
        ['One large, slow overshoot, only after long moves at full power', 'Stop the integral while the output is at its limit'],
        ['It arrives well, but the motor buzzes while it holds', 'Filter the derivative or make it smaller'],
      ],
      why: 'A constant error calls for I. A fast growing swing means too much gain for the lag in the loop. An overshoot that depends on the length of the move is windup. Buzzing is sensor noise that D makes larger.',
    },
    {
      id: 'motor-hums', kind: 'choice',
      prompt: 'A position servo holds its target well. But the motor hums, gets warm, and the PWM value jumps up and down in every cycle, although the encoder reading changes by only one count. Which change is the best first step?',
      options: [
        { text: 'Put a low-pass filter on the D term, or reduce Kd', correct: true, why: 'One count divided by a very short sample time looks like a high speed. D multiplies it into large voltage spikes. A filter keeps the useful damping and removes the spikes.' },
        { text: 'Increase Ki, so that the remaining error disappears', why: 'The axis already holds its target. More integral lowers the damping and does nothing about fast noise.' },
        { text: 'Increase Kp, so that the motor holds more firmly', why: 'More P reacts more strongly to each count too, so the hum becomes louder, and the stability margin becomes smaller.' },
        { text: 'Run the loop faster, so that D sees smaller steps', why: 'The step is still one count, but it is now divided by a shorter time. The spikes become larger, not smaller.' },
      ],
    },
    numeric({
      id: 'derivative-spike',
      vars: { kd: [0.02, 0.05, 0.1], cpr: [1200, 2048, 4096], dt: [1e-3, 2e-3] },
      prompt: (v) => r`A servo has $K_d$ = ${v.kd} V·s/rad and an encoder with ${v.cpr} counts per turn. The loop runs every ${si(v.dt, 's')}, and D has no filter. The shaft stands still, but the reading jumps by one count. How many **volts** does the D term jump?`,
      answer: (v) => (v.kd * 2 * Math.PI) / v.cpr / v.dt, unit: 'V',
      hint: 'Turn one count into radians. D divides it by the time between two readings.',
      solution: (v) => r`One count: 2π ÷ ${v.cpr} = ${n((2 * Math.PI) / v.cpr * 1e3)} mrad. As a speed: ÷ ${si(v.dt, 's')} = ${n((2 * Math.PI) / v.cpr / v.dt)} rad/s.

D term: ${v.kd} × ${n((2 * Math.PI) / v.cpr / v.dt)} = **${si((v.kd * 2 * Math.PI) / v.cpr / v.dt, 'V')}**.

The axis does not move at all, and still the motor gets this pulse. A faster loop makes it larger.`,
    }),
    {
      id: 'when-may-it-integrate', kind: 'grid', look: 'table',
      prompt: 'Fill in the anti-windup rule. **max** = 1: the output is at its upper limit. **min** = 1: it is at its lower limit. **e>0** = 1: the error is positive, so I would grow. Set **run I** to 1 when the integral may be updated.',
      rows: [
        { label: 'max', given: '00001111' }, { label: 'min', given: '00110011' }, { label: 'e>0', given: '01010101' },
        { label: 'run I', answer: '110110--' },
      ],
      hint: 'At a limit only one direction makes things worse. Which one?',
      why: 'At the upper limit a positive error must not add more, but a negative error may bring I down. At the lower limit it is the other way round. If you stopped I in both directions, the controller could stay stuck at its limit. Both limits at the same time cannot happen.',
    },
    numeric({
      id: 'windup-delay',
      vars: { ki: [0.01, 0.014, 0.02], e: [50, 60], t: [200, 300], over: [5, 10] },
      prompt: (v) => r`An oven controller has $K_i$ = ${v.ki} %/(°C·s) and no anti-windup. While it warms up, the heater is at 100% for ${v.t} s and the average error is ${v.e} °C. To hold the target the integral only needs to be 80%. After the target is passed, assume the oven stays ${v.over} °C too hot. How **long** does the integral need to come down to 80%?`,
      answer: (v) => (v.ki * v.e * v.t - 80) / (v.ki * v.over), unit: 's',
      hint: 'How large is the integral term, in percent, when the target is reached? How fast does it fall with a negative error?',
      solution: (v) => r`Integral term at the end of the warm-up: ${v.ki} × ${v.e} × ${v.t} = ${n(v.ki * v.e * v.t)}%. The heater cannot give more than 100%.

It must lose ${n(v.ki * v.e * v.t - 80)}%, and it falls by ${v.ki} × ${v.over} = ${n(v.ki * v.over)}% each second.

Time: **${n((v.ki * v.e * v.t - 80) / (v.ki * v.over))} s**, or about ${n((v.ki * v.e * v.t - 80) / (v.ki * v.over) / 60)} minutes too hot. With anti-windup the integral would stop growing at the limit.`,
    }),
    numeric({
      id: 'ziegler-nichols',
      vars: { ku: [6, 8, 12], tu: [0.08, 0.1, 0.16] },
      prompt: (v) => r`You test a small servo with P control only and raise the gain slowly. At $K_u$ = ${v.ku} V/rad it oscillates steadily, and each cycle takes $T_u$ = ${si(v.tu, 's')}. The Ziegler-Nichols PID rule is $K_p = 0.6K_u$, $T_i = T_u/2$, $T_d = T_u/8$. What is **$K_i$**, in V/(rad·s)? Type a plain number.`,
      answer: (v) => 1.2 * v.ku / v.tu, unit: '',
      hint: r`The rule gives a time $T_i$. The notes show how to change it into $K_i$.`,
      solution: (v) => r`$K_p$ = 0.6 × ${v.ku} = ${n(0.6 * v.ku)} V/rad. $T_i$ = ${si(v.tu, 's')} ÷ 2 = ${si(v.tu / 2, 's')}.

$K_i = K_p/T_i$ = ${n(0.6 * v.ku)} ÷ ${n(v.tu / 2)} = **${n(1.2 * v.ku / v.tu)}**.

Also $K_d = K_pT_d$ = ${n(0.075 * v.ku * v.tu)} V·s/rad. This rule often gives a large overshoot. Use it as a start and then lower $K_p$ and $K_i$. Do this test only where an oscillation cannot break anything.`,
    }),
    {
      id: 'stop-the-windup', kind: 'code',
      prompt: 'This oven controller returns the heater power, 0 to 100 %. It is called once per second. After every warm-up it overshoots, because `I` grows while the heater is already at 100 %. Repair it: leave `I` alone when the output is at a limit **and** the error would push it further.',
      prelude: `
#define KP 2.0f
#define KI 0.01f
float I = 0;
`,
      starter: `float heater(float e) {
  float v = KP * e + I;
  I += KI * e;
  if (v > 100) return 100;
  if (v < 0) return 0;
  return v;
}
`,
      tests: [
        { text: 'Inside the limits it works as before.', setup: 'heater(20);', call: 'I', expect: 0.2, tolerance: 0.001 },
        { text: 'Ten minutes of warm-up at 100 %: I has not moved.', setup: 'for (int k = 0; k < 600; k++) heater(90);', call: 'I', expect: 0, tolerance: 0.001 },
        { text: 'At 100 % with a negative error I may fall.', setup: 'I = 150;\nheater(-5);', call: 'I', expect: 149.95, tolerance: 0.001 },
        { text: 'Much too hot, heater at 0 %: I does not go below its value.', setup: 'I = 10;\nheater(-30);', call: 'I', expect: 10, tolerance: 0.001 },
        { text: 'The output is still limited.', call: 'heater(90)', expect: 100, tolerance: 0.001 },
      ],
      solution: `float heater(float e) {
  float v = KP * e + I;
  bool pushes_up = v > 100 && e > 0;
  bool pushes_down = v < 0 && e < 0;
  if (!pushes_up && !pushes_down) I += KI * e;
  if (v > 100) return 100;
  if (v < 0) return 0;
  return v;
}
`,
      hint: 'Write two conditions, one for each limit. Each needs the output and the sign of the error.',
      why: 'During the warm-up the P term alone already asks for more than 100 %. More I could not make the oven faster, it would only have to be removed later, while the oven is too hot. This is called conditional integration.',
    },
    {
      id: 'quiet-derivative', kind: 'code',
      prompt: 'Two problems at once: the motor kicks when the reference jumps, and it buzzes from encoder noise. Write `d_term(ref, y)`. Use the slope of the **measurement** with a minus sign, and filter it: `d` moves by the part `DT / (TAU + DT)` of its distance to the new slope. Return `KD * d`. `KD` is 0.05, `DT` 0.001, `TAU` 0.004. The variables `d` and `y_old` exist.',
      prelude: `
#define KD 0.05f
#define DT 0.001f
#define TAU 0.004f
float d = 0, y_old = 0;
`,
      starter: `float e_old = 0;

float d_term(float ref, float y) {
  float e = ref - y;
  float slope = (e - e_old) / DT;
  e_old = e;
  return KD * slope;
}
`,
      tests: [
        { text: 'The reference jumps, the axis stands still: no kick.', setup: 'y_old = 1;', call: 'd_term(5, 1)', expect: 0, tolerance: 0.001 },
        { text: 'One encoder count of 0.006 rad: only a fifth of the raw spike.', setup: 'y_old = 1;', call: 'd_term(1, 1.006)', expect: -0.06, tolerance: 0.001 },
        { text: 'A steady speed of 10 rad/s gives the full D term after 40 ms.', setup: 'float y = 0;\nfor (int k = 0; k < 40; k++) { y += 0.01; d_term(1, y); }', call: 'KD * d', expect: -0.5, tolerance: 0.005 },
      ],
      solution: `float d_term(float ref, float y) {
  float slope = -(y - y_old) / DT;
  y_old = y;
  d += DT / (TAU + DT) * (slope - d);
  return KD * d;
}
`,
      hint: 'The reference is not needed at all. Build the raw slope first, and let `d` follow it slowly.',
      why: 'With a constant reference, −dy/dt is the same as de/dt, so nothing is lost. With a jump of the reference it stays quiet. The filter needs a few milliseconds to follow: this small delay is the price for five times less noise.',
    },
    numeric({
      id: 'steady-integral',
      vars: { t: [85, 125, 180], room: [15, 25], k: [1.8, 2, 2.5] },
      prompt: (v) => r`An oven with a PI controller holds ${v.t} °C exactly. The room is at ${v.room} °C, and each percent of heater power makes the oven ${v.k} °C warmer than the room. What is the value of the **I term** now, in percent?`,
      answer: (v) => (v.t - v.room) / v.k, unit: '%',
      hint: 'What does the P term give when the error is zero? Who must give the power that holds the temperature?',
      solution: (v) => r`The error is zero, so P gives nothing. Holding the oven needs (${v.t} − ${v.room}) ÷ ${v.k} = ${n((v.t - v.room) / v.k)}%. All of it comes from the I term: **${n((v.t - v.room) / v.k)}%**.

This shows how the I term finds the power that nobody told it. If you know this number in advance, you can start I there and save the slow climb.`,
    }),
    {
      id: 'tune-by-hand', kind: 'order',
      prompt: 'You tune a new position servo by hand, on a real machine. Put the steps in a safe order.',
      steps: [
        'Limit the output voltage to a low value and test the emergency stop',
        'Check with a small command that a positive output makes the measured angle grow',
        'Raise P with small test steps until the axis just starts to swing, then take about half',
        'Add D until the overshoot is small, and stop when the motor starts to buzz',
        'Add I slowly until the remaining error disappears in an acceptable time',
        'Give back the full voltage and test long moves, the largest load and a push by hand',
      ],
      why: 'With the wrong sign every gain makes the axis run away, so the sign is checked first and at low power. P gives the speed, D makes room for it, and I comes last because it takes damping away. Windup only shows at full power and long moves.',
    },
    {
      id: 'windup-in-python', kind: 'build',
      prompt: r`Simulate an oven with a PI controller, with and without anti-windup. The oven: 1.2 °C per %, τ = 150 s, dead time 15 s, room at 25 °C, target 125 °C. In a Colab notebook:

${F}py
import matplotlib.pyplot as plt

def run(antiwindup, seconds=1800, dt=1.0):
    K, tau, dead, room = 1.2, 150.0, 15, 25.0
    Kc, Ti = 2.08, 150.0
    T, I = room, 0.0
    pipe = [0.0] * dead                 # the dead time
    log = []
    for k in range(seconds):
        e = 125.0 - T
        v = Kc * e + I
        u = min(100.0, max(0.0, v))
        if not antiwindup or u == v:    # hold I while the heater is at its limit
            I += Kc / Ti * e * dt
        pipe.append(u)
        T += dt * (K * pipe.pop(0) - (T - room)) / tau
        log.append(T)
    last = max(k for k, x in enumerate(log) if abs(x - 125) > 2)
    print('peak', round(max(log), 1), ' inside 2 degrees after', last, 's')
    plt.plot(log)

run(False)
run(True)
plt.show()
${F}`,
      steps: [
        r`Check the tuning by hand: which $\lambda$ gives $K_p$ = 2.08 %/°C?`,
        'What power does the oven need to hold 125 °C? How much reserve is left?',
        'Run it and compare the two curves.',
        'Lower the target to 85 °C (change 125.0, and the 125 in the line that starts with last). Why is windup less of a problem now? Which version arrives first?',
      ],
      checks: [
        { ask: 'Peak temperature without anti-windup, target 125 °C', unit: '°C', min: 139, max: 142, low: 'If the peak is about 125 °C, you read the second line. The first line belongs to run(False).', high: 'Check K, tau and the limit of 100% in the line with min and max.' },
        { ask: 'Time until the oven stays inside ±2 °C, with anti-windup', unit: 's', min: 520, max: 550, low: 'Only the second line has anti-windup. The time counts for the target of 125 °C, so set it back.', high: 'About 860 s is the version without anti-windup.' },
        { ask: 'With a target of 85 °C, which version gets inside ±2 °C first?', options: [
          { text: 'The one without anti-windup', correct: true, why: 'Its integral has already grown during the warm-up, close to the value that is needed. Anti-windup prevents overshoot, it does not promise speed.' },
          { text: 'The one with anti-windup', why: 'Its integral starts at zero after the warm-up and must still climb to 50%. Check that you changed the target in both places.' },
          { text: 'Both at the same time', why: 'The heater is at its limit for a while here too, so the two integrals differ. If the lines are equal, the if line is not right.' },
        ] },
      ],
      expect: r`$\lambda$ = 45 s: 150 ÷ (1.2 × 60) = 2.08. Holding 125 °C needs 100 ÷ 1.2 = 83%, so only 17% is in reserve and the heater is at its limit for a long time.

Without anti-windup the peak is 140.4 °C, and the oven is inside ±2 °C only after about 860 s. With it there is no overshoot, and the time is about 535 s.

With a target of 85 °C the heater leaves its limit much earlier, so the integral has less time to grow. Without anti-windup the peak is only 86.1 °C, and the oven even arrives first: inside ±2 °C after about 140 s, against about 325 s with it. The held integral starts from zero at the end of the warm-up and must still grow to the 50% that the oven needs. Anti-windup protects you from overshoot. It does not always make the loop faster.

If both curves are the same, check that the "if" line has both conditions.`,
    },
    numeric({
      id: 'tune-from-step-test',
      vars: { k: [0.8, 1.2, 1.5], tau: [120, 150, 200], th: [10, 15] },
      prompt: (v) => r`Design decision. A step test on a heater gives: gain ${v.k} °C per %, time constant ${v.tau} s, dead time ${v.th} s. You want a closed-loop time constant of 45 s. Which **$K_p$**, in % per °C, do you program? Type a plain number. Also decide on $T_i$.`,
      answer: (v) => v.tau / (v.k * (45 + v.th)), unit: '',
      hint: 'Use the step test rule in the notes. Which of the two values for the integral time is smaller?',
      solution: (v) => r`$K_p = \dfrac{\tau}{K(\lambda+\theta)}$ = ${v.tau} ÷ (${v.k} × ${45 + v.th}) = **${n(v.tau / (v.k * (45 + v.th)))}**.

$T_i$ = min(${v.tau}, 4 × ${45 + v.th}) = ${Math.min(v.tau, 4 * (45 + v.th))} s, so $K_i$ = ${n(v.tau / (v.k * (45 + v.th)) / Math.min(v.tau, 4 * (45 + v.th)))} %/(°C·s).

An error larger than ${n(100 / (v.tau / (v.k * (45 + v.th))))} °C already asks for 100% power, so this controller needs anti-windup.`,
    }),
  ],
} satisfies Lesson

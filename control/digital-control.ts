import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const F = '```'
const n = (x: number) => String(Number(x.toPrecision(3)))
const update = (v: { kp: number; ki: number; dt: number; y2: number }) => {
  const i = 4 + v.ki * v.dt * 50
  const p = v.kp * (200 - v.y2)
  return { i, p, sum: i + p, u: Math.min(12, i + p) }
}

export default {
  id: 'digital-control',
  title: 'Digital control on a microcontroller',
  goal: 'After this you can write a PID controller in C with anti-windup, run it in a timer interrupt, and choose its sample rate.',
  videos: [
    { id: '14cMhrp5wlk', focus: 'What changes when a controller works in steps instead of continuously.' },
    { id: 'zOByx3Izf5U', focus: 'How a PID controller becomes C code. Compare it with the shorter code in the notes.' },
    { id: 'yetLPW9sQaI', focus: 'The zero-order hold: the output stays constant between samples, and what that costs.' },
    { id: 'rL_1oWrOplk', focus: 'Ways to change a continuous controller into a discrete one.', optional: true },
    { id: 'RZW1PsfgVEI', focus: 'A basic PID controller written from nothing on an Arduino.', optional: true },
  ],
  notes: r`
**A digital controller measures, calculates and writes its output once every $T$ seconds.**

${F}c
typedef struct { float kp, ki, kd, dt, tau, umin, umax, i, d, y1; } Pid;

float pid_step(Pid *p, float r, float y) {
  float e = r - y;
  // D on the measurement, with a low-pass filter (time constant tau)
  p->d += p->dt / (p->tau + p->dt) * (-(y - p->y1) / p->dt - p->d);
  p->y1 = y;
  float v = p->kp * e + p->i + p->kd * p->d;
  // anti-windup: do not push further into a limit
  if ((v < p->umax || e < 0) && (v > p->umin || e > 0))
    p->i += p->ki * p->dt * e;
  return fminf(fmaxf(v, p->umin), p->umax);
}
${F}

The term **i** is stored already multiplied by $K_i$, so you can change the gain while it runs without a jump. Set **y1** to the first measurement before you start.

**Timing**

- Call it from a **timer interrupt**, never from a loop with a variable duration. The time step must be the real one.
- The output is held between samples. On average that is a delay of $T/2$. If the result is written one period later, the total is $1.5\,T$.
- Lost phase at the crossover frequency $f_c$ (Hz): $360° \times f_c \times \text{delay}$.
- Rule of thumb: sample at least 20 times faster than the crossover. With 50 times, a delay of 1.5 periods costs about 11°.

**Encoder speed:** one count in one period $T$ is $\dfrac{2\pi}{N\,T}$ rad/s, with $N$ counts per turn. A shorter $T$ gives a coarser speed.

**Common mistake:** changing the loop rate but not **dt**. Then I and D are wrong by the same factor, in opposite directions: a loop that runs faster than **dt** says has too much I and too little D.
`,
  exercises: [
    {
      id: 'held-output', kind: 'sketch',
      prompt: 'The dashed line is what a continuous controller would give. Your digital controller samples it at 0, 10, 20, 30 and 40 ms and **holds** each value until the next sample. Draw the held output. The points sit in the middle of each period.',
      x: { label: 'Time', min: 0, max: 0.05, unit: 's' }, y: { label: 'Output', min: 0, max: 12, unit: 'V' },
      handles: [0.005, 0.015, 0.025, 0.035, 0.045], target: (t) => 2 + 200 * Math.floor(t * 100 + 1e-9) / 100, tolerance: 0.6,
      given: [{ label: 'continuous', f: (t) => 2 + 200 * t }],
      hint: 'At 15 ms the controller does not know the value of 15 ms. Which one does it still show?',
      why: 'The output is a staircase that is always a little behind: 2, 4, 6, 8 and 10 V. In the middle of each period it is 1 V too low, exactly as if the whole line came 5 ms later. That is the delay of half a sample period.',
    },
    numeric({
      id: 'phase-lost-to-sampling', reps: 3,
      vars: { fc: [10, 20, 40], fs: [500, 1000, 2000], pm: [55, 65] },
      prompt: (v) => r`On paper a loop has a crossover at ${v.fc} Hz and a phase margin of ${v.pm}°. You run it at ${si(v.fs, 'Hz')}, and the total delay is 1.5 sample periods. What **phase margin** is left, in degrees?`,
      answer: (v) => v.pm - 360 * v.fc * 1.5 / v.fs, unit: '°',
      hint: 'What part of one full cycle at the crossover frequency is the delay?',
      solution: (v) => r`Delay: 1.5 ÷ ${si(v.fs, 'Hz')} = ${si(1.5 / v.fs, 's')}.

Lost phase: 360° × ${v.fc} Hz × ${si(1.5 / v.fs, 's')} = ${n(360 * v.fc * 1.5 / v.fs)}°.

Left: ${v.pm}° − ${n(360 * v.fc * 1.5 / v.fs)}° = **${n(v.pm - 360 * v.fc * 1.5 / v.fs)}°**.`,
    }),
    numeric({
      id: 'be-the-processor',
      vars: { kp: [0.1, 0.12], ki: [2, 10, 20], dt: [1e-3, 5e-3], y2: [155, 160] },
      prompt: (v) => r`Run the code of the notes by hand. $K_p$ = ${v.kp}, $K_i$ = ${v.ki}, $K_d$ = 0, dt = ${si(v.dt, 's')}, limits ±12 V. The integral term is now 4 V and the reference is 200 rad/s. The first measurement is 150 rad/s, the next one is ${v.y2} rad/s. What **voltage** does the **second** call return?`,
      answer: (v) => update(v).u, unit: 'V', tolerance: 0.01,
      hint: 'In each call the sum is calculated first and the integral is updated after it. Do not forget the last line.',
      solution: (v) => r`First call: e = 50, sum = ${v.kp} × 50 + 4 = ${n(v.kp * 50 + 4)} V, inside the limits. So the integral grows: 4 + ${v.ki} × ${v.dt} × 50 = ${n(update(v).i)} V.

Second call: e = ${200 - v.y2}, sum = ${v.kp} × ${200 - v.y2} + ${n(update(v).i)} = ${n(update(v).sum)} V.

${update(v).sum > 12 ? 'This is above the limit, so the function returns' : 'This is inside the limits, so the function returns'} **${n(update(v).u)} V**.${update(v).sum > 12 ? ' The integral is not updated this time, because the error is positive.' : ''}`,
    }),
    {
      id: 'sample-time-lab', kind: 'lab', lab: 'sample-time',
      prompt: 'The same PID gains run at different sample times. Find the longest time that still works, what one more period of delay costs, and how jitter turns into noise in the D term.',
    },
    {
      id: 'changed-loop-rate', kind: 'choice',
      prompt: r`This code was tuned at 1 kHz and worked well:

${F}c
integral += Ki * e;
u = Kp * e + integral + Kd * (e - e_old);
e_old = e;
${F}

To save processor time, someone runs it at 200 Hz with the same gains. How does the controller behave now, compared with before?`,
      options: [
        { text: 'I is about 5 times weaker, and D about 5 times stronger', correct: true, why: 'The sum gets 5 times fewer additions per second. The difference between two samples is about 5 times larger, because 5 times more time passes between them. With dt in both lines the gains would keep their meaning.' },
        { text: 'I is about 5 times stronger, and D about 5 times weaker', why: 'This is the wrong way around. Fewer additions per second make the integral grow more slowly, and a longer wait makes each difference larger.' },
        { text: 'P, I and D are all about 5 times weaker than before', why: 'P uses only the present error, so the rate does not change its strength. D becomes stronger, not weaker.' },
        { text: 'Nothing changes, because the three gains are the same', why: 'The gains hide the sample time here. Without dt in the code, the numbers fit only the rate at which they were tuned.' },
      ],
    },
    {
      id: 'interrupt-order', kind: 'order',
      prompt: 'Put the work of one control interrupt in the order that gives the shortest delay from measurement to output and keeps anti-windup correct. Logging is the least urgent work.',
      steps: [
        'Read the encoder counter',
        'Calculate the error and the sum of the P, I and D terms',
        'Limit the sum to what the driver can give',
        'Write the limited value to the PWM register',
        'Update the integral, unless the output is at its limit',
        'Send a sample to the log buffer',
      ],
      why: 'The output is written as soon as it is known, because all time between measurement and output is delay. The integral update needs to know if the limit was reached, and its new value is only used in the next period, so it can wait. Logging is the least urgent. The small function in the notes updates the integral before it returns, which costs less than a microsecond on a processor with a floating point unit.',
    },
    {
      id: 'quadrature-table', kind: 'grid', look: 'table',
      prompt: 'An encoder gives two signals, A and B, a quarter period apart. Forward, the pair AB goes 00, 10, 11, 01, 00. Backward it goes the other way. For each change from the **old** to the **new** pair, mark UP (one count forward) or DOWN (one count back). No change, or both signals changed at once: neither.',
      rows: [
        { label: 'old A', given: '0000000011111111' }, { label: 'old B', given: '0000111100001111' },
        { label: 'new A', given: '0011001100110011' }, { label: 'new B', given: '0101010101010101' },
        { label: 'UP', answer: '0010100000010100' }, { label: 'DOWN', answer: '0100000110000010' },
      ],
      hint: 'Write the forward circle on paper. Each arrow in it is one UP column, and the same arrow backwards is a DOWN column.',
      why: 'There are four forward and four backward changes, so one line of the encoder gives four counts. When both signals change at once, a step was missed: you know that something is wrong, but not in which direction.',
    },
    {
      id: 'quadrature-decoder', kind: 'code',
      prompt: 'Write `encoder(ab)`, called at every sample with the pair as a number (A = bit 1, B = bit 0). It compares with `old`, changes `count` by +1 or −1, adds 1 to `errors` if both bits changed, and then stores the new pair. Forward is 0, 2, 3, 1, 0.',
      prelude: `
uint8_t old = 0;
long count = 0;
int errors = 0;
const uint8_t RING[4] = {0, 2, 3, 1};
void encoder(uint8_t ab);
void turn(int steps) {
  int k = 0;
  while (steps > 0) { k++; steps--; encoder(RING[k & 3]); }
  while (steps < 0) { k--; steps++; encoder(RING[k & 3]); }
}
`,
      starter: `void encoder(uint8_t ab) {
  if (ab != old) count++;
  old = ab;
}
`,
      tests: [
        { text: 'Ten steps forward.', setup: 'turn(10);', call: 'count', expect: 10 },
        { text: 'Seven steps back.', setup: 'turn(-7);', call: 'count', expect: -7 },
        { text: 'The same pair again is no movement.', setup: 'encoder(2); encoder(2); encoder(2);', call: 'count', expect: 1 },
        { text: 'Shaking on one edge must not add up.', setup: 'encoder(2); encoder(0); encoder(2); encoder(0);', call: 'count', expect: 0 },
        { text: 'Both bits change: an error, no count.', setup: 'encoder(3);', call: 'errors * 10 + count', expect: 10 },
      ],
      solution: `void encoder(uint8_t ab) {
  switch (old << 2 | ab) {
    case 0b0010: case 0b1011: case 0b1101: case 0b0100: count++; break;
    case 0b0001: case 0b0111: case 0b1110: case 0b1000: count--; break;
    case 0b0011: case 0b1100: case 0b0110: case 0b1001: errors++; break;
  }
  old = ab;
}
`,
      hint: 'Put the old and the new pair next to each other in one 4 bit number. The table of the exercise before says what each of the 16 numbers means.',
      why: 'A mechanical shaft trembles on an edge, and a decoder that only counts edges runs away. With the direction the tremble cancels. In a real drive a timer does this in hardware, and the error counter tells you about bad cables.',
    },
    numeric({
      id: 'encoder-speed-step',
      vars: { cpr: [1200, 2048, 4096], t: [1e-3, 2e-3, 5e-3] },
      prompt: (v) => r`An encoder gives ${v.cpr} counts per turn of the shaft (after quadrature decoding). You calculate the speed every ${si(v.t, 's')} from the difference of two readings. What **speed** does a difference of one count mean?`,
      answer: (v) => 2 * Math.PI / (v.cpr * v.t), unit: 'rad/s',
      hint: 'How many radians is one count? In how many seconds did it happen?',
      solution: (v) => r`One count: 2π ÷ ${v.cpr} = ${n(2 * Math.PI / v.cpr * 1e3)} mrad.

In ${si(v.t, 's')}: **${n(2 * Math.PI / (v.cpr * v.t))} rad/s**, or ${n(60 / (v.cpr * v.t))} rpm.

At a constant speed the reading still jumps by this amount. A filter, a longer period for the speed loop, or an observer makes it smoother.`,
    }),
    {
      id: 'speed-across-the-wrap', kind: 'code',
      prompt: 'The encoder timer is a 16 bit counter: after 65535 comes 0, and backwards after 0 comes 65535. `speed(now)` is called every millisecond with the counter value and must return the speed in **counts per millisecond**, negative for backwards. `last` holds the value of the last call. With this starter the motor gets a violent kick once in a while.',
      prelude: `
uint16_t last = 0;
`,
      starter: `long speed(uint16_t now) {
  long d = (long)now - last;
  last = now;
  return d;
}
`,
      tests: [
        { text: 'Normal, forward.', setup: 'last = 1000;', call: 'speed(1012)', expect: 12 },
        { text: 'Normal, backward.', setup: 'last = 1000;', call: 'speed(970)', expect: -30 },
        { text: 'Forward over the end of the counter.', setup: 'last = 65530;', call: 'speed(4)', expect: 10 },
        { text: 'Backward over zero.', setup: 'last = 5;', call: 'speed(65531)', expect: -10 },
        { text: 'The value is stored for the next call.', setup: 'last = 0;\nspeed(20);', call: 'speed(25)', expect: 5 },
      ],
      solution: `long speed(uint16_t now) {
  int16_t d = now - last;
  last = now;
  return d;
}
`,
      hint: 'What happens to 4 − 65530 when only 16 bits are kept, and these bits are read as a number with a sign?',
      why: 'A signed 16 bit difference is right across the wrap, as long as the shaft moves less than 32 768 counts between two calls. The long version sees a jump of 65 526 counts, and the D term turns it into full voltage for one period.',
    },
    {
      id: 'pid-in-c', kind: 'build',
      prompt: r`Test your controller on the PC before it touches a motor. Copy the struct and the function from the notes into a file, with stdio.h and math.h included, and add this test. The motor has 25 (rad/s)/V and τ = 50 ms, and a load arrives after 500 ms.

${F}c
int main(void) {
  Pid c = { .kp = 0.1f, .ki = 2.0f, .dt = 0.001f, .tau = 0.005f, .umin = -12, .umax = 12 };
  float w = 0, peak = 0;
  for (int k = 0; k < 1000; k++) {
    float load = k < 500 ? 0 : -50;
    float u = pid_step(&c, 200, w);
    w += c.dt * (25 * u + load - w) / 0.05f;
    if (w > peak) peak = w;
    if (k % 50 == 49) printf("%4d ms  w = %6.1f rad/s  u = %5.2f V\n", k + 1, w, u);
  }
  printf("peak %.1f rad/s\n", peak);
}
${F}`,
      steps: [
        'Calculate by hand: which voltage holds 200 rad/s without load, and which one with the load of −50 rad/s?',
        'Compile and run it: cc pid.c -o pid -lm, then ./pid. An online C compiler works too.',
        'Write down the peak speed and the two steady voltages.',
        'Remove the "if" line of the anti-windup, so that the integral always grows. Run it again and compare the peak.',
        'Optional: call the same function from a 1 kHz timer interrupt on your microcontroller, with a real motor and encoder.',
      ],
      checks: [
        { ask: 'Speed after 50 ms', unit: 'rad/s', min: 160, max: 163, low: 'Check the gains: kp 0.1 and ki 2. If the speed hardly rises, the integral is not updated.', high: 'Check the limits of ±12 V. Without them the start is much faster.' },
        { ask: 'Voltage at the end, with the load', unit: 'V', min: 9.95, max: 10.05, low: '8 V is the value without load. The load comes after 500 ms: read the last line.', high: 'If it stays at 12 V, the speed never arrives. Check the sign of the error.' },
        { ask: 'Peak speed without the anti-windup line', unit: 'rad/s', min: 205, max: 209, low: '200.0 is the peak with anti-windup. Remove only the if, and keep the line that adds to the integral.', high: 'Too much overshoot: check that the output is still limited in the return line.' },
      ],
      expect: r`By hand: 200 ÷ 25 = 8 V, and 250 ÷ 25 = 10 V with the load.

The program shows 161.4 rad/s after 50 ms, 200.0 rad/s and 8.00 V after 500 ms, 190.4 rad/s just after the load (550 ms), and 200.0 rad/s with 10.00 V at the end. The peak is 200.0 rad/s, so there is no overshoot.

Without the anti-windup line the peak is 206.9 rad/s. If your speed grows without limit, check the sign of the error. If the steady voltage is right but the speed never arrives, the integral is not updated: check the condition.`,
    },
    numeric({
      id: 'choose-sample-rate',
      vars: { fc: [15, 30, 50], loss: [5, 10] },
      prompt: (v) => r`Design decision. A balancing robot needs a crossover of ${v.fc} Hz. Sampling and calculation together may cost at most ${v.loss}° of phase margin, and the total delay is 1.5 sample periods. What is the lowest **sample rate** you can accept?`,
      answer: (v) => 360 * v.fc * 1.5 / v.loss, unit: 'Hz',
      hint: 'First find the longest delay that is allowed, then the period, then the rate.',
      solution: (v) => r`Longest delay: ${v.loss}° ÷ (360° × ${v.fc} Hz) = ${si(v.loss / 360 / v.fc, 's')}.

Period: ÷ 1.5 = ${si(v.loss / 360 / v.fc / 1.5, 's')}, so the rate is **${si(360 * v.fc * 1.5 / v.loss, 'Hz')}**.

That is ${n(540 / v.loss)} samples for each period of the crossover frequency. Choose the next round timer value above it, and check that the control code uses less than about half of the period.`,
    }),
  ],
} satisfies Lesson

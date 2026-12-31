import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'encoders-fusion',
  title: 'Encoders, IMUs and sensor fusion',
  goal: 'After this you can turn encoder edges into distance and speed, and combine a gyroscope with an accelerometer to get a steady angle.',
  videos: [
    { id: 'o1Oev-B7ScM', focus: 'How the two encoder channels show direction, how to read them, and the mistakes to avoid.' },
    { id: 'RZd6XDx5VXo', focus: 'What accelerometers and gyroscopes measure, and why neither gives a good angle alone.' },
    { id: 'whSw42XddsU', focus: 'How the complementary filter blends the two sensors to estimate the attitude of a drone.' },
    { id: 'BUW2OdAtzBw', focus: 'The derivation of the complementary filter and its C code on an STM32.', optional: true },
    { id: '6qV3YjFppuc', focus: 'What sensor fusion means in larger systems such as vehicles.', optional: true },
  ],
  notes: r`
### Quadrature encoder
Two square waves, A and B, are a quarter period apart. Which one leads gives the direction. Counting every edge of both gives 4 counts per pulse:

$$C = 4\cdot PPR \qquad \text{rpm} = \frac{\Delta n}{C\,\Delta t}\cdot 60$$

$PPR$ is pulses per revolution (check the datasheet: some makers print the number after multiplying by 4), $\Delta n$ is the change in count and $\Delta t$ the time (s). With a gearbox $i$ on the output side, one wheel turn gives $C\cdot i$ counts.

An **incremental** encoder only knows changes, so it needs a home switch. An **absolute** encoder knows its angle at power-up.

### IMU
An **IMU** holds an accelerometer and a gyroscope.

- Accelerometer: feels gravity, so it gives tilt, $\theta_{acc} = \operatorname{atan2}(a_x, a_z)$. No drift, but noisy, and wrong while the robot accelerates.
- Gyroscope: gives rotation speed $\omega$ in °/s. Smooth and fast, but adding it up lets a small offset grow into **drift**.

### Complementary filter
Trust the gyro for fast changes and the accelerometer for slow ones:

$$\theta = \alpha(\theta_{old}+\omega\Delta t)+(1-\alpha)\,\theta_{acc}\qquad \tau=\frac{\alpha\,\Delta t}{1-\alpha}$$

With $\alpha=0.98$ and $\Delta t$ = 10 ms, $\tau$ = 0.49 s: slower than that the accelerometer decides.

**Common mistakes:** mixing degrees with radians, and counting encoder edges in an interrupt at a rate that needs a hardware timer.
`,
  exercises: [
    {
      id: 'quadrature-sequence', kind: 'order',
      prompt: 'Channel A leads channel B. Starting with both low, put the states in the order you see them.',
      hint: 'If A leads, which channel must change first? Only one channel may change at a time.',
      steps: ['A = 0, B = 0', 'A = 1, B = 0', 'A = 1, B = 1', 'A = 0, B = 1'],
      why: 'Only one channel changes at each step. If the shaft turns the other way you see the same states in reverse order. A jump of two channels at once is impossible, so a decoder that sees it knows it missed an edge.',
    },
    {
      id: 'count-direction', kind: 'grid', look: 'timing',
      prompt: 'A leads B when the shaft turns forward: the states AB run 00, 10, 11, 01. All edges are counted. Mark every column where the count has just gone **UP** compared with the column before, and every column where it has gone **DOWN**. Column 1 is the start.',
      rows: [
        { label: 'A', given: '011000011100' }, { label: 'B', given: '001110110110' },
        { label: 'UP', answer: '011101000111' }, { label: 'DOWN', answer: '000000111000' },
      ],
      hint: 'Write the pair AB under each column. Then look up in which direction the list 00, 10, 11, 01 runs from one column to the next.',
      why: 'The states are 00, 10, 11, 01, 01, 00, 01, 11, 10, 11, 01, 00. Four steps forward with a pause, three back, three forward: the count ends at +4. In a pause nothing changes and nothing is counted.',
    },
    numeric({
      id: 'distance-per-count',
      vars: { ppr: [7, 11, 13], g: [30, 50], d: [0.065, 0.08] },
      prompt: (v) => r`A gear motor has an encoder with ${v.ppr} pulses per revolution on the motor shaft and a ${v.g}:1 gearbox. The wheel is ${si(v.d, 'm')} in diameter. You count every edge of both channels. How far does the robot move per count, in metres?`,
      hint: 'How many counts come from one full turn of the wheel? How far does the robot roll in that turn?',
      answer: (v) => Math.PI * v.d / (4 * v.ppr * v.g), unit: 'm',
      solution: (v) => r`Counts per wheel turn: 4 × ${v.ppr} × ${v.g} = ${4 * v.ppr * v.g}.

Distance per turn: π × ${si(v.d, 'm')} = ${si(Math.PI * v.d, 'm', 4)}.

Per count: **${si(Math.PI * v.d / (4 * v.ppr * v.g), 'm')}**. The real accuracy is worse: wheel slip and gearbox play are larger than this.`,
    }),
    {
      id: 'decoder-code', kind: 'code',
      prompt: 'Write `encoder(ab)`. It is called at every edge with the new state: bit 1 is A, bit 0 is B. Forward is 00, 10, 11, 01 and counts +1 for each step in `count`. Backward counts −1. No change, or both channels at once, counts 0.',
      hint: 'Four old states times four new states: 16 cases. Make an index from both, `last * 4 + ab`, and look the answer up in a table.',
      starter: `int count = 0;
uint8_t last = 0;

void encoder(uint8_t ab) {
  if ((ab & 2) != (last & 2)) count++;
  last = ab;
}
`,
      tests: [
        { text: 'One full cycle forward.', setup: 'encoder(2); encoder(3); encoder(1); encoder(0);', call: 'count', expect: 4 },
        { text: 'One full cycle backward.', setup: 'encoder(1); encoder(3); encoder(2); encoder(0);', call: 'count', expect: -4 },
        { text: 'A contact that bounces adds nothing.', setup: 'encoder(2); encoder(0); encoder(2); encoder(0); encoder(2);', call: 'count', expect: 1 },
        { text: 'An impossible jump is not counted.', setup: 'encoder(3);', call: 'count', expect: 0 },
      ],
      solution: `int count = 0;
uint8_t last = 0;

void encoder(uint8_t ab) {
  static const int8_t table[16] = {
     0, -1,  1,  0,
     1,  0,  0, -1,
    -1,  0,  0,  1,
     0,  1, -1,  0
  };
  count += table[last * 4 + ab];
  last = ab;
}
`,
      why: 'The table needs no decisions, so it always takes the same short time. Bounce on one contact runs one step forward and one step back, and the errors cancel. In a real program, count the impossible jumps too: they show that you miss edges.',
    },
    numeric({
      id: 'speed-from-counts', reps: 3,
      vars: { n: [240, 480, 36], ppr: [500, 600], dt: [0.01, 0.02] },
      prompt: (v) => r`An encoder with ${v.ppr} PPR is read with all four edges. The count grows by ${v.n} in ${si(v.dt, 's')}. What is the speed in rpm?`,
      hint: 'Turn counts into revolutions, then seconds into minutes.',
      answer: (v) => v.n / (4 * v.ppr) / v.dt * 60, unit: 'rpm',
      solution: (v) => r`Counts per revolution: 4 × ${v.ppr} = ${4 * v.ppr}. Turns: ${v.n} / ${4 * v.ppr} = ${+(v.n / (4 * v.ppr)).toFixed(4)}.

Per second: ${+(v.n / (4 * v.ppr) / v.dt).toFixed(3)}. Times 60: **${+(v.n / (4 * v.ppr) / v.dt * 60).toFixed(1)} rpm**.

One count more or less changes the result by ${+(60 / (4 * v.ppr * v.dt)).toFixed(2)} rpm. At low speed, measure the time between edges instead.`,
    }),
    {
      id: 'encoder-pullup', kind: 'circuit',
      prompt: 'The output of an industrial encoder is a transistor to ground (S1). It can only pull low, so a pull-up resistor RP must pull high. The cable has 2.2 nF. Each half period lasts 5 µs. The scope shows the moment after S1 has opened. Choose RP.',
      hint: 'A small resistor charges the cable quickly but costs current when S1 is closed. Find both limits.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 5 }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'RP', a: [4, 0], b: [4, 3], value: 10e3 }, { t: 'SW', id: 'S1', a: [4, 3], b: [4, 6], closed: false },
        { t: 'W', a: [4, 3], b: [11, 3] }, { t: 'C', id: 'CC', a: [8, 3], b: [8, 6], value: 2.2e-9 }, { t: 'TERM', at: [11, 3], label: 'to timer' },
        { t: 'W', a: [0, 6], b: [8, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'transient', stop: 5e-6 }, probes: [{ at: [11, 3], name: 'Signal' }],
      adjust: [{ id: 'RP', min: 100, max: 100e3, e12: true }],
      goals: [
        { text: 'Signal 5 µs after S1 opens, at least 3.5 V (a sure high)', measure: { v: [11, 3] }, stat: 'last', when: { S1: false }, min: 3.5 },
        { text: 'Current through S1 when it is closed, at most 5 mA', measure: { i: 'RP' }, stat: 'last', when: { S1: true }, max: 0.005 },
      ],
      solution: { RP: 1.2e3 },
    },
    {
      id: 'build-encoder', kind: 'build',
      prompt: 'Read a cheap rotary encoder module (KY-040, 20 pulses per turn) and find out how trustworthy the count is.',
      steps: [
        'Connect A (CLK), B (DT) and GND to a microcontroller, with pull-ups on A and B. If the module has its own pull-ups, also connect its + pin to the logic supply of the microcontroller (3.3 V or 5 V).',
        'Write a table decoder: on each edge, combine the old AB and new AB into a 4-bit index and look up +1, -1 or 0.',
        'Mark the start position. Turn exactly 5 turns clockwise, slowly. Note the count without its sign.',
        'Turn 5 turns back and note the count. Then repeat as fast as you can.',
        'Swap A and B and see what changes.',
      ],
      checks: [
        { ask: 'Count after 5 slow turns, without the sign', unit: '', min: 390, max: 410, low: 'About 100 or 200: you count only one or two edges per pulse. About 300: your encoder has 15 pulses per turn, and 300 is right for it: multiply your count by 20 / 15 before you enter it.', high: 'Bounce is counted as movement. Check that the table gives 0 for impossible jumps, and add 10 nF from A and B to ground.' },
        { ask: 'Count after turning slowly back to the mark', unit: '', min: -4, max: 4, low: 'You lose edges in one direction. Handle both edges of both channels, and look at the contacts with an oscilloscope if you have one.', high: 'You lose edges in one direction. Handle both edges of both channels, and look at the contacts with an oscilloscope if you have one.' },
        {
          ask: 'What changed when you swapped A and B?',
          options: [
            { text: 'Only the sign: clockwise now counts down', correct: true, why: 'Swapping the channels swaps which one leads. That is the easiest way to correct a wrong direction.' },
            { text: 'The count per turn became half as large', why: 'All four edges still arrive. Check the wiring if you really lost half of them.' },
            { text: 'The count stopped, because the table no longer fits', why: 'The table works for both directions. A count of zero means that one channel is not connected.' },
          ],
        },
      ],
      expect: 'Slow: 5 turns give 400 counts (4 × 20 × 5) and return to 0. Swapping A and B only changes the sign. Errors only at high speed mean that your loop misses edges: use an interrupt or a timer in encoder mode. Mechanical contacts bounce. Optical and magnetic encoders do not, and that is why machines use them.',
    },
    {
      id: 'wrap-code', kind: 'code',
      prompt: 'A timer in encoder mode counts from 0 to 65535 and then starts at 0 again. When the shaft turns backward, it goes from 0 to 65535. Write `moved(now, last)`: the signed movement between two readings. The shaft never moves more than 30000 counts between them.',
      hint: 'Do the subtraction in 16 bits without a sign, so that it wraps exactly like the timer. Then read the result as a number with a sign.',
      starter: `long moved(uint16_t now, uint16_t last) {
  return (long)now - (long)last;
}
`,
      tests: [
        { text: 'Forward.', call: 'moved(1200, 1000)', expect: 200 },
        { text: 'Backward.', call: 'moved(1000, 1200)', expect: -200 },
        { text: 'Forward over the end.', call: 'moved(50, 65500)', expect: 86 },
        { text: 'Backward over zero.', call: 'moved(65500, 50)', expect: -86 },
      ],
      solution: `long moved(uint16_t now, uint16_t last) {
  return (int16_t)(now - last);
}
`,
      why: '50 − 65500 is −65450. In 16 bits that is the same as 86. The cast makes values above 32767 negative, which is right as long as the movement stays below half of the range. Add the results to a `long` and the position never wraps.',
    },
    numeric({
      id: 'arm-bits',
      vars: { l: [0.3, 0.5, 0.8], e: [0.0002, 0.0005, 0.001] },
      prompt: (v) => r`A robot arm is ${v.l} m long, with an absolute encoder in its joint. One step of the encoder may move the tip by at most ${si(v.e, 'm')}. How many bits does the encoder need at least?`,
      hint: 'How long is the circle that the tip would draw? How many steps must fit on it?',
      answer: (v) => Math.ceil(Math.log2(2 * Math.PI * v.l / v.e)), unit: 'bits', tolerance: 0,
      solution: (v) => {
        const steps = 2 * Math.PI * v.l / v.e
        const n = Math.ceil(Math.log2(steps))
        return r`Circle: 2π × ${v.l} m = ${(2 * Math.PI * v.l).toFixed(3)} m. Steps: ${(2 * Math.PI * v.l).toFixed(3)} m / ${si(v.e, 'm')} = ${Math.ceil(steps)}.

2^${n - 1} = ${2 ** (n - 1)} is too few, 2^${n} = ${2 ** n} is enough: **${n} bits**.

An encoder on the motor side of a gearbox needs fewer bits, but it cannot see the play of the gears.`
      },
    }),
    {
      id: 'lab-sensor-fusion', kind: 'lab', lab: 'sensor-fusion',
      prompt: 'Try each sensor alone first and describe its error in one word. Then combine them. Find out what happens to the filter when somebody changes the loop rate and forgets α.',
    },
    numeric({
      id: 'fusion-step',
      vars: { w: [30, -45], acc: [12, 7], alpha: [0.95, 0.98] },
      prompt: (v) => r`One step of a complementary filter with $\alpha$ = ${v.alpha} and $\Delta t$ = 10 ms. The old angle is 10.00°, the gyro reads ${v.w} °/s and the accelerometer angle is ${v.acc}°. What is the new angle in degrees? Give at least two decimals.`,
      hint: 'First predict with the gyro only. Then blend in a little of the accelerometer.',
      answer: (v) => v.alpha * (10 + v.w * 0.01) + (1 - v.alpha) * v.acc, unit: '°', tolerance: 0.001,
      solution: (v) => r`Gyro prediction: 10 + (${v.w}) × 0.01 = ${+(10 + v.w * 0.01).toFixed(2)}°.

Blend: ${v.alpha} × ${+(10 + v.w * 0.01).toFixed(2)} + ${+(1 - v.alpha).toFixed(2)} × ${v.acc} = ${+(v.alpha * (10 + v.w * 0.01)).toFixed(4)} + ${+((1 - v.alpha) * v.acc).toFixed(4)} = **${+(v.alpha * (10 + v.w * 0.01) + (1 - v.alpha) * v.acc).toFixed(3)}°**.`,
    }),
    {
      id: 'sketch-offset-error', kind: 'sketch',
      prompt: 'The robot stands still, but its gyro reads 2 °/s too much. The dashed line is the error of the gyro alone. Draw the error of a complementary filter with $\\tau$ = 1 s and a good accelerometer.',
      x: { label: 'Time', min: 0, max: 4, unit: 's' }, y: { label: 'Error of the angle (°)', min: 0, max: 8 },
      handles: [0, 0.5, 1, 2, 3, 4],
      target: (t) => 2 * (1 - Math.exp(-t)), tolerance: 0.4,
      given: [{ label: 'Gyro alone', f: (t) => 2 * t }],
      hint: 'At the start nothing has been corrected yet. Later the accelerometer pulls back as fast as the gyro runs away.',
      why: 'The error stops at offset × τ = 2 °/s × 1 s = 2°. So the filter turns an endless drift into a constant error. Two ways make it smaller: measure the offset at start-up and subtract it, or use a shorter τ and accept more noise.',
    },
    numeric({
      id: 'alpha-for-tau', reps: 3,
      vars: { tau: [0.5, 1, 2, 3], dt: [0.002, 0.005, 0.01] },
      prompt: (v) => r`Your loop runs every ${si(v.dt, 's')}. You want a complementary filter with a time constant of ${v.tau} s. What $\alpha$ do you write in the code? Give four decimals.`,
      hint: 'Solve the formula for τ in the notes for α.',
      answer: (v) => v.tau / (v.tau + v.dt), unit: '', tolerance: 0.0001,
      solution: (v) => r`From $\tau = \alpha\Delta t/(1-\alpha)$ follows $\alpha = \tau/(\tau+\Delta t)$.

α = ${v.tau} / (${v.tau} + ${v.dt}) = **${(v.tau / (v.tau + v.dt)).toFixed(4)}**.

Better: let the code calculate α from τ and Δt. Then a new loop rate does not change the filter.`,
    }),
    {
      id: 'fusion-code', kind: 'code',
      prompt: 'This complementary filter keeps `angle` in degrees. The gyro gives °/s, the accelerometer gives `ax` and `az` in g. While the board stands still at 30°, the code shows almost 0. Find the mistake. Also hold the old angle, moved on by the gyro only, when the total acceleration is not between 0.8 g and 1.2 g.',
      hint: 'Which unit does `atan2()` return? For the total acceleration you need the length of the vector (ax, az).',
      starter: `float angle = 0;

void update(float gyro, float ax, float az, float dt) {
  float acc = atan2(ax, az);
  angle = 0.98 * (angle + gyro * dt) + 0.02 * acc;
}
`,
      tests: [
        { text: 'Level, one step of 100 °/s for 10 ms.', setup: 'update(100, 0, 1, 0.01);', call: 'angle', expect: 0.98, tolerance: 0.001 },
        { text: 'Standing still at 30°.', setup: 'for (int i = 0; i < 500; i++) update(0, 0.5, 0.866, 0.01);', call: 'angle', expect: 30, tolerance: 0.1 },
        { text: 'A hard push of 1 g does not count as tilt.', setup: 'angle = 10;\nupdate(0, 1, 1, 0.01);', call: 'angle', expect: 10, tolerance: 0.001 },
        { text: 'During the push the gyro still counts.', setup: 'angle = 10;\nupdate(50, 1, 1, 0.01);', call: 'angle', expect: 10.5, tolerance: 0.001 },
      ],
      solution: `float angle = 0;

void update(float gyro, float ax, float az, float dt) {
  float g = sqrt(ax * ax + az * az);
  angle += gyro * dt;
  if (g < 0.8 || g > 1.2) return;
  float acc = atan2(ax, az) * 180 / 3.14159;
  angle = 0.98 * angle + 0.02 * acc;
}
`,
      why: '`atan2()` returns radians, so 30° became 0.52. The second part is a cheap trick from real flight controllers: when the total is far from 1 g, the accelerometer is measuring motion, not gravity. A slow push of 0.3 g still gets through, because the total is then only 1.04 g.',
    },
    {
      id: 'robot-leans', kind: 'choice',
      prompt: 'A balancing robot reports the right angle when it stands still. Each time it speeds up, the reported angle is wrong by several degrees for a moment, then it recovers. What do you change?',
      options: [
        { text: 'Raise α, so the gyro decides for longer and brief acceleration matters less', correct: true, why: 'While speeding up, the accelerometer measures gravity plus the motion, so its angle is wrong. A higher α gives a longer time constant that rides through it.' },
        { text: 'Lower α, so the accelerometer corrects the gyro drift more quickly', why: 'Drift would show as a slow error while standing still. A lower α lets in even more of the false tilt.' },
        { text: 'Subtract a constant offset from the accelerometer angle in software', why: 'The angle is right at rest, so there is no constant offset. The error only exists during acceleration.' },
        { text: 'Integrate the accelerometer as well, so both sensors have the same units', why: 'The accelerometer already gives an angle from the direction of gravity. Integrating it gives velocity, plus drift.' },
      ],
    },
    numeric({
      id: 'edge-rate',
      vars: { ppr: [500, 1000, 2500], rpm: [1500, 3000] },
      prompt: (v) => r`Design decision. A servo motor turns at up to ${v.rpm} rpm with a ${v.ppr} PPR encoder. How many counts per second arrive when you count all four edges?`,
      hint: 'Revolutions per second times counts per revolution.',
      answer: (v) => 4 * v.ppr * v.rpm / 60, unit: 'Hz',
      solution: (v) => {
        const f = 4 * v.ppr * v.rpm / 60
        return r`${v.rpm} rpm = ${v.rpm / 60} revolutions per second. Counts per revolution: ${4 * v.ppr}.

${v.rpm / 60} × ${4 * v.ppr} = **${si(f, 'Hz')}**, one edge every ${si(1 / f, 's')}.

An interrupt takes roughly 1 to 5 µs with its overhead, so it would eat ${1 / f > 15e-6 ? 'a large part' : 'most or all'} of the processor time. Use a timer in encoder mode: the hardware counts and the processor only reads the result.`
      },
    }),
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const alphaFor = (fc: number, fs: number) => {
  const rc = 1 / (2 * Math.PI * fc)
  return 1 / fs / (rc + 1 / fs)
}

export default {
  id: 'digital-filters',
  title: 'Digital filters',
  goal: 'After this you can write a small FIR or IIR filter in C, choose its numbers, and say what delay it costs.',
  videos: [
    { id: '1e_ZB8p5n6s', focus: 'The one-line low-pass filter: where it comes from, how to code it, and how it behaves on real signals.' },
    { id: '9yNQBWKRSs4', focus: 'The definitions of FIR and IIR filters and the basic properties that separate them.' },
    { id: 'QRMe02kzVkA', focus: 'IIR filters in more depth: FIR against IIR, the z-transform, and design from an analog filter.', optional: true },
    { id: 'lDskXTR6psY', focus: 'Running a longer FIR filter in real time on an STM32 with the CMSIS DSP library.', optional: true },
  ],
  notes: r`
A **digital filter** computes each output from recent samples. $x[n]$ is the newest input, $y[n]$ the newest output, and $f_s = 1/\Delta t$ the sampling rate.

### EMA: the smallest IIR filter
$$y[n] = y[n-1] + \alpha\,(x[n]-y[n-1])$$

IIR means *infinite impulse response*: the output feeds back, so old inputs fade but never fully leave. It behaves like an RC low-pass:

$$\alpha = \frac{\Delta t}{RC+\Delta t}\qquad RC=\frac{1}{2\pi f_c}$$

$\alpha$ is between 0 and 1. Smaller means smoother and slower. The formula is good while $f_c$ is far below $f_s$.

~~~c
y += alpha * (x - y);
~~~

### FIR
$$y[n] = b_0x[n]+b_1x[n-1]+\dots+b_{N-1}x[n-N+1]$$

FIR means *finite impulse response*: only the last $N$ inputs count, so it is always stable. With symmetric coefficients all frequencies are delayed equally, by $\frac{N-1}{2f_s}$ seconds. A **moving average** has all $b=1/N$. It removes $f_s/N$ and its multiples completely.

| | FIR | IIR |
|---|---|---|
| Work for a sharp filter | High | Low |
| Can become unstable | No | Yes |
| Same delay for all frequencies | Easy | No |

A **median** filter (the middle of the last 3 or 5 values) is best against single wild samples.

**Common mistakes:** filtering harder and harder in a control loop (delay makes it oscillate), and hoping a digital filter will remove an alias. It cannot.
`,
  exercises: [
    numeric({
      id: 'ema-by-hand',
      vars: { a: [0.1, 0.2, 0.25, 0.5], x: [100, 800] },
      prompt: (v) => r`An EMA with $\alpha$ = ${v.a} starts at $y$ = 0. The input jumps to ${v.x} and stays there. What is $y$ after 3 samples?`,
      hint: 'Do it step by step. At each step the output moves by the same fraction of the distance that is left.',
      answer: (v) => v.x * (1 - (1 - v.a) ** 3), unit: '',
      solution: (v) => {
        const y = [1, 2, 3].map((k) => v.x * (1 - (1 - v.a) ** k))
        return r`- Step 1: 0 + ${v.a} × (${v.x} − 0) = ${+y[0].toFixed(3)}
- Step 2: ${+y[0].toFixed(3)} + ${v.a} × (${v.x} − ${+y[0].toFixed(3)}) = ${+y[1].toFixed(3)}
- Step 3: ${+y[1].toFixed(3)} + ${v.a} × (${v.x} − ${+y[1].toFixed(3)}) = **${+y[2].toFixed(2)}**

Shortcut: $x\,(1-(1-\alpha)^3)$.`
      },
    }),
    {
      id: 'sketch-ema-step', kind: 'sketch',
      prompt: 'An EMA with $\\alpha$ = 0.2 has given 0 for a long time. Then the input jumps to 100 and stays there. Draw the output against the number of samples since the jump.',
      x: { label: 'Samples since the jump', min: 0, max: 20 }, y: { label: 'Output', min: 0, max: 120 },
      handles: [0, 1, 3, 5, 10, 15, 20],
      target: (n) => 100 * (1 - 0.8 ** n), tolerance: 6,
      given: [{ label: 'Input', f: () => 100 }],
      hint: 'The first sample covers a fifth of the distance. The next one covers a fifth of what is left.',
      why: 'The curve is the same as a capacitor that charges through a resistor. After $1/\\alpha$ = 5 samples it has covered 67 % of the step, after 15 samples 96 %. It never gets there exactly.',
    },
    numeric({
      id: 'fir-by-hand',
      vars: { a: [12, 20], b: [40, 16], c: [10, 28] },
      prompt: (v) => r`A FIR filter has $b_0$ = 0.25, $b_1$ = 0.5, $b_2$ = 0.25. The last three samples were ${v.a}, then ${v.b}, then ${v.c} (newest). What is the output now?`,
      hint: 'Which coefficient belongs to the newest sample?',
      answer: (v) => 0.25 * v.c + 0.5 * v.b + 0.25 * v.a, unit: '',
      solution: (v) => r`0.25 × ${v.c} + 0.5 × ${v.b} + 0.25 × ${v.a} = ${0.25 * v.c} + ${0.5 * v.b} + ${0.25 * v.a} = **${0.25 * v.c + 0.5 * v.b + 0.25 * v.a}**.

The coefficients add up to 1, so a constant input passes unchanged.`,
    }),
    {
      id: 'lab-digital-filter', kind: 'lab', lab: 'digital-filter',
      prompt: 'Clean the same noisy signal with three filters. For each one, write down what it costs: how late does the step arrive at the output?',
    },
    {
      id: 'median-code', kind: 'code',
      prompt: 'An ultrasonic sensor sometimes reports 0 or 9999. Write `median3(a, b, c)`: it returns the middle one of three readings.',
      hint: 'Put a and b in order first. Then decide where c belongs: below both, above both, or between them.',
      starter: `int median3(int a, int b, int c) {
  return (a + b + c) / 3;
}
`,
      tests: [
        { text: 'Already in order.', call: 'median3(10, 20, 30)', expect: 20 },
        { text: 'A crazy value at the end.', call: 'median3(120, 122, 9999)', expect: 122 },
        { text: 'A dropout in the middle.', call: 'median3(121, 0, 120)', expect: 120 },
        { text: 'The first one is the middle.', call: 'median3(5, 9, 1)', expect: 5 },
        { text: 'Two equal values.', call: 'median3(7, 3, 7)', expect: 7 },
        { text: 'Negative values.', call: 'median3(-5, -20, -1)', expect: -5 },
      ],
      solution: `int median3(int a, int b, int c) {
  if (a > b) { int t = a; a = b; b = t; }
  if (c < a) return a;
  if (c > b) return b;
  return c;
}
`,
      why: 'One wrong value can never be the middle of three, so it disappears without a trace. An average would show 3413 for the second test. Put the median first and an average after it when you have both spikes and noise.',
    },
    numeric({
      id: 'noise-average', reps: 3,
      vars: { a: [8, 12, 16, 24], b: [1, 2, 4] },
      prompt: (v) => r`A sensor has random noise of ${v.a} counts RMS. A moving average of $N$ samples reduces random noise by $\sqrt{N}$. How many samples must you average to get down to ${v.b} ${v.b === 1 ? 'count' : 'counts'} RMS?`,
      hint: 'By what factor must the noise fall? The number of samples is not that factor.',
      answer: (v) => (v.a / v.b) ** 2, unit: '', tolerance: 0,
      solution: (v) => r`Factor: ${v.a} / ${v.b} = ${v.a / v.b}. So $\sqrt{N}$ = ${v.a / v.b} and N = ${v.a / v.b}² = **${(v.a / v.b) ** 2}**.

Half the noise costs four times as many samples, and so four times the delay. This is true for random noise only. Hum and spikes follow other rules.`,
    }),
    numeric({
      id: 'ema-alpha',
      vars: { fc: [2, 5, 10], fs: [1000, 2000] },
      prompt: (v) => r`You sample a pressure sensor at ${si(v.fs, 'Hz')} and want an EMA with a cutoff of ${v.fc} Hz. What $\alpha$ do you put in the code?`,
      hint: 'Find the RC time constant that has this cutoff. Compare it with the time between samples.',
      answer: (v) => alphaFor(v.fc, v.fs), unit: '', tolerance: 0.04,
      solution: (v) => r`$RC = 1/(2\pi f_c)$ = 1 / (6.2832 × ${v.fc}) = ${si(1 / (2 * Math.PI * v.fc), 's', 4)}.

$\Delta t$ = 1 / ${v.fs} = ${si(1 / v.fs, 's')}.

$\alpha = \Delta t/(RC+\Delta t)$ = **${alphaFor(v.fc, v.fs).toFixed(4)}**.

With such a small value do not store $y$ as an integer: small steps would round to zero and the output would stick. Use float or fixed point with extra bits.`,
    }),
    {
      id: 'ema-integer-code', kind: 'code',
      prompt: 'This EMA with $\\alpha$ = 1/8 uses only integers, so it is fast. But with a constant input of 100 it stops at 93. Repair `ema(x)` without `float`. Keep a larger number inside the filter, for example 8 times the output. The input can be up to 16000.',
      hint: 'If `acc` holds 8 × y, then $y \\mathrel{+}= (x-y)/8$ becomes `acc += x - y`. No division is left that could lose anything. How large can `acc` get?',
      starter: `int ema(int x) {
  static int y = 0;
  y += (x - y) / 8;
  return y;
}
`,
      tests: [
        { text: 'The first step is one eighth.', call: 'ema(80)', expect: 10 },
        { text: 'After 100 samples of 100 the output is 100.', setup: 'int y = 0;\nfor (int i = 0; i < 100; i++) y = ema(100);', call: 'y', expect: 100 },
        { text: 'Small signals work too.', setup: 'int y = 0;\nfor (int i = 0; i < 100; i++) y = ema(5);', call: 'y', expect: 5 },
        { text: 'Large signals do not overflow.', setup: 'int y = 0;\nfor (int i = 0; i < 200; i++) y = ema(16000);', call: 'y', expect: 16000 },
      ],
      solution: `int ema(int x) {
  static long acc = 0;
  acc += x - acc / 8;
  return acc / 8;
}
`,
      why: 'The old version loses the rest of every division. When the distance is below 8, (x − y) / 8 is 0 and the filter stands still. `acc` keeps the three missing bits. It reaches 128 000, so it must be a `long`.',
    },
    {
      id: 'ghost-10hz', kind: 'choice',
      prompt: 'You read a sensor at 50 samples per second. A slow 10 Hz wave appears that the machine cannot produce. There is 60 Hz mains wiring next to the cable. A digital low-pass at 12 Hz in the firmware does not help. Why?',
      options: [
        { text: 'The 60 Hz was folded to 10 Hz by sampling, so it is now inside the passband', correct: true, why: '|60 − 50| = 10 Hz. After sampling it is a true 10 Hz in the data. Filter before the ADC, or sample faster than 120 Hz and then filter.' },
        { text: 'The filter order is too low, so the 60 Hz is only partly attenuated', why: 'There is no 60 Hz in the samples any more. At 50 samples per second nothing above 25 Hz exists in the data.' },
        { text: 'The filter coefficients were rounded, so its cutoff moved up to 60 Hz', why: 'A digital filter at 50 samples per second cannot have a cutoff above 25 Hz, however bad the rounding is.' },
        { text: 'The filter delay is too long, so the 60 Hz arrives before it reacts', why: 'Delay shifts a wave in time. It does not change its frequency or let it pass a filter.' },
      ],
    },
    {
      id: 'average-code', kind: 'code',
      prompt: 'Write `average(x)`: a moving average over the last 16 samples of a 12-bit ADC (0 to 4095). It is called once per sample. Older samples start as 0. Do not add up all 16 values each time: keep a running sum.',
      hint: 'A new sample enters the sum. Which one must leave it? It is in the place where the new one goes.',
      starter: `int buffer[16];
int place = 0;
int sum = 0;

int average(int x) {
  buffer[place] = x;
  sum += x;
  place++;
  return sum / 16;
}
`,
      tests: [
        { text: 'One sample of 160 counts for one sixteenth.', call: 'average(160)', expect: 10 },
        { text: '16 samples of 100.', setup: 'int y = 0;\nfor (int i = 0; i < 16; i++) y = average(100);', call: 'y', expect: 100 },
        { text: 'After 16 zeros nothing is left.', setup: 'int y = 0;\nfor (int i = 0; i < 16; i++) y = average(100);\nfor (int i = 0; i < 16; i++) y = average(0);', call: 'y', expect: 0 },
        { text: 'The largest input for a long time.', setup: 'int y = 0;\nfor (int i = 0; i < 100; i++) y = average(4095);', call: 'y', expect: 4095 },
      ],
      solution: `int buffer[16];
int place = 0;
long sum = 0;

int average(int x) {
  sum += x - buffer[place];
  buffer[place] = x;
  place = (place + 1) % 16;
  return sum / 16;
}
`,
      why: 'The work is the same for 16 or 1000 samples: one addition and one subtraction. Three mistakes are common: the oldest value is never taken out, the index runs past the end, and 16 × 4095 = 65 520 does not fit in an `int` of 16 bits.',
    },
    {
      id: 'sketch-average-gain', kind: 'sketch',
      prompt: 'A moving average of 10 samples runs at 1000 Hz. Draw its gain (1 = unchanged, 0 = removed) from 0 to 250 Hz.',
      x: { label: 'Frequency', min: 0, max: 250, unit: 'Hz' }, y: { label: 'Gain', min: 0, max: 1.2 },
      handles: [0, 50, 100, 150, 200, 250],
      target: (f) => (f === 0 ? 1 : Math.abs(Math.sin(Math.PI * f * 10 / 1000) / (10 * Math.sin(Math.PI * f / 1000)))), tolerance: 0.09,
      hint: 'Ten samples last 10 ms. What is the average of a sine over a whole number of its periods?',
      why: 'At 100 and 200 Hz exactly one or two periods fit into the 10 samples, so their average is zero. Between them the filter leaks: about 0.22 at 150 Hz. That is a poor low-pass for wide noise but a perfect tool against one known hum.',
    },
    {
      id: 'pick-filter', kind: 'match',
      prompt: 'Match each problem to the smallest filter that solves it.',
      pairs: [
        ['An ultrasonic range sensor gives one crazy value now and then', 'Median of 5 samples'],
        ['A room temperature reading jitters by a few LSB', 'EMA with a small alpha'],
        ['Mains hum on a slow weight signal', 'Moving average over whole mains periods'],
        ['A heartbeat signal whose shape must not be distorted', 'FIR with symmetric coefficients'],
        ['A slow offset must be removed, fast changes kept', 'High-pass filter'],
      ],
      why: 'An average spreads one crazy value over many outputs, while a median throws it away. Averaging over a whole number of mains periods cancels the hum. Symmetric FIR filters delay all frequencies equally, so the shape survives.',
    },
    {
      id: 'build-filters', kind: 'build',
      prompt: 'Write three filters in C (on a PC or a microcontroller) and compare them on the same data.',
      steps: [
        'Write `ema(x)` with alpha = 0.2, `avg5(x)` as a 5-sample moving average with a circular buffer, and `med5(x)` as a median of 5. All start with zeros.',
        'Feed a step: ten samples of 100. Print the three outputs in columns.',
        'Reset. Feed ten zeros with a single value of 100 in the middle.',
        'Write down which filter reacts first, and which one ignores the spike.',
      ],
      checks: [
        { ask: 'EMA after the third sample of the step', unit: '', min: 48.7, max: 48.9, low: '48 means that you use integers. 36 is the second sample.', high: '59 is the fourth sample.' },
        { ask: 'Highest output of the 5-sample average during the spike', unit: '', min: 19.9, max: 20.1, low: 'The spike must be 100, and the sum must be divided by 5.', high: 'If it keeps growing or stays high, the old value is not taken out when the buffer wraps.' },
        {
          ask: 'What does the median do with the step?',
          options: [
            { text: 'It stays at 0 for two samples, then jumps to 100', correct: true, why: 'Three of the five values must be 100 before the middle one is. The edge stays sharp and is only late.' },
            { text: 'It rises in five equal steps, like the average', why: 'That is the average. A median always returns one of the real samples, so here only 0 or 100.' },
            { text: 'It ignores the step, just as it ignores the spike', why: 'A spike of one sample is never in the majority. A step is, from the third sample on.' },
          ],
        },
      ],
      expect: 'Step: EMA 20, 36, 48.8, 59.04, 67.23 ... still 89.3 after ten samples. Average 20, 40, 60, 80, 100. Median 0, 0, 100, 100. Spike: the EMA jumps to 20 and decays, the average shows 20 for five samples, the median stays at 0. So the median is the tool against spikes, the average against noise and known hum, and the EMA when you have almost no memory.',
    },
    numeric({
      id: 'fir-length',
      vars: { fs: [1000, 2000, 8000], d: [0.002, 0.005, 0.01] },
      prompt: (v) => r`A control loop samples at ${si(v.fs, 'Hz')} and can accept at most ${si(v.d, 's')} of delay from its filter. You want a symmetric FIR filter with an odd number of coefficients. How many coefficients can it have at most?`,
      hint: 'A symmetric filter is late by the time from its newest sample to its middle one.',
      answer: (v) => Math.round(2 * v.fs * v.d) + 1, unit: '', tolerance: 0,
      solution: (v) => r`Delay = $(N-1)/(2f_s)$, so $N$ = 2 × ${v.fs} × ${v.d} + 1 = **${Math.round(2 * v.fs * v.d) + 1}**.

A sharp filter at a low frequency needs many coefficients. ${v.fs * v.d < 10 ? 'With so few you can only take the edge off the noise. An IIR filter gets more from the same delay at low frequencies.' : 'Sampling faster gives more coefficients in the same time, but the sharpness in Hz depends on the time they cover, not on their number.'}`,
    }),
    {
      id: 'biquad-code', kind: 'code',
      prompt: 'Filter design tools give you a **biquad**, an IIR filter with two old inputs and two old outputs: $y = b_0x + b_1x_1 + b_2x_2 - a_1y_1 - a_2y_2$. The index 1 means one sample ago, 2 means two samples ago. The tool gave b = 0.1875, 0.375, 0.1875 and a₁ = −0.5, a₂ = 0.25. The code below makes nonsense. Repair it.',
      hint: 'There are two mistakes. Compare the signs with the formula. Then follow what `x2` and `y2` get in the last lines.',
      starter: `float x1 = 0, x2 = 0, y1 = 0, y2 = 0;

float biquad(float x) {
  float y = 0.1875 * x + 0.375 * x1 + 0.1875 * x2
          + -0.5 * y1 + 0.25 * y2;
  x1 = x;
  x2 = x1;
  y1 = y;
  y2 = y1;
  return y;
}
`,
      tests: [
        { text: 'First output after a jump to 100.', call: 'biquad(100)', expect: 18.75, tolerance: 0.01 },
        { text: 'Second output.', setup: 'biquad(100);', call: 'biquad(100)', expect: 65.625, tolerance: 0.01 },
        { text: 'Third output.', setup: 'biquad(100);\nbiquad(100);', call: 'biquad(100)', expect: 103.125, tolerance: 0.01 },
        { text: 'It settles at the input.', setup: 'float y = 0;\nfor (int i = 0; i < 50; i++) y = biquad(100);', call: 'y', expect: 100, tolerance: 0.01 },
      ],
      solution: `float x1 = 0, x2 = 0, y1 = 0, y2 = 0;

float biquad(float x) {
  float y = 0.1875 * x + 0.375 * x1 + 0.1875 * x2
          - -0.5 * y1 - 0.25 * y2;
  x2 = x1;
  x1 = x;
  y2 = y1;
  y1 = y;
  return y;
}
`,
      why: 'Some tools print the a values with the opposite sign, so always test the dc gain: here (0.1875 + 0.375 + 0.1875) / (1 − 0.5 + 0.25) = 1. Shift the oldest value first, or both old values become the same. Low-pass, high-pass and notch filters all use this code with other numbers.',
    },
    numeric({
      id: 'hum-average',
      vars: { fs: [600, 1200, 2400, 3000] },
      prompt: (v) => r`Design decision. A scale samples at ${v.fs} Hz and suffers from 60 Hz hum. Use the shortest moving average that removes 60 Hz completely. What delay does it add?`,
      hint: 'How many samples fit in one mains period? The delay is about half the length of the average.',
      answer: (v) => (v.fs / 60 - 1) / (2 * v.fs), unit: 's',
      solution: (v) => r`One mains period holds ${v.fs} / 60 = ${v.fs / 60} samples, so N = ${v.fs / 60}.

Delay: $(N-1)/(2f_s)$ = ${v.fs / 60 - 1} / ${2 * v.fs} = **${si((v.fs / 60 - 1) / (2 * v.fs), 's')}**.

For a scale this is nothing. For a motor current loop that must react in 1 ms it would be far too slow.`,
    }),
  ],
} satisfies Lesson

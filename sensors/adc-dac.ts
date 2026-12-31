import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const alias = (f: number, fs: number) => Math.abs(f - Math.round(f / fs) * fs)
const exactOrder = (a: number, ratio: number) => Math.log10(10 ** (a / 10) - 1) / (2 * Math.log10(ratio))

const lesson: Lesson = {
  id: 'adc-dac',
  title: 'ADCs, DACs and sampling',
  goal: 'After this you can choose resolution, sampling rate and anti-alias filter, and add up the errors of a measurement.',
  videos: [
    { id: 'yWqrx08UeUs', focus: 'Why sampling too slowly makes a fast signal look like a slow one that does not exist.' },
    { id: 'jJ6QaA23L_I', focus: 'What the main lines of an ADC datasheet mean when you choose a part.' },
    { id: 'T4M6xN-LMWw', focus: 'Aliasing seen in the frequency domain, and the filter that limits it before the ADC.' },
    { id: 'Pc1aFloxSMw', focus: 'How the R-2R ladder, a common DAC circuit, turns a binary number into a voltage.', optional: true },
    { id: 'zARSuyJtHYg', focus: 'How to measure and remove offset and gain error in a real ADC system.', optional: true },
  ],
  notes: r`
An **ADC** (analog-to-digital converter) turns a voltage into a number. A **DAC** does the reverse. Both work in steps:

$$V_{LSB} = \frac{V_{ref}}{2^N} \qquad \text{code} = \left\lfloor \frac{V_{in}}{V_{LSB}} \right\rfloor$$

$V_{ref}$ is the reference voltage (V), $N$ the number of bits, and one **LSB** is the smallest step. At 3.3 V and 12 bits it is 0.806 mV.

### Sampling
Sample at $f_s$ and you can only see frequencies below $f_s/2$ (the **Nyquist** frequency). Anything above folds down to a false one, an **alias**:

$$f_{alias} = |f - k f_s| \quad (k = \text{nearest whole number to } f/f_s)$$

Once sampled, an alias cannot be told from a real signal. Remove it *before* the ADC with an analog low-pass filter. If your band ends at $f_c$, the danger starts at $f_s - f_c$. A Butterworth filter of order $n$ attenuates there by

$$A = 10\log_{10}\!\left(1 + (f/f_c)^{2n}\right)\ \text{dB}$$

Sampling faster lets you use a simpler filter.

### Error budget
List every error in volts at the input, then add them for the worst case:

- reference tolerance: $V_{in}\times$ tolerance
- offset and INL (bend of the transfer curve): LSBs $\times V_{LSB}$
- quantisation: $\tfrac12 V_{LSB}$

**Common mistake:** buying more bits when the 1 % reference is the largest error.
`,
  exercises: [
    numeric({
      id: 'adc-code', reps: 3,
      vars: { v: [0.5, 1.2, 2.1], n: [10, 12], ref: [2.5, 3.3] },
      prompt: (v) => r`An ideal ${v.n}-bit ADC has a ${v.ref} V reference and rounds down. What code (whole number) does it give for ${v.v} V?`,
      hint: 'How many steps does the reference divide into? What size is one?',
      answer: (v) => Math.floor(v.v / v.ref * 2 ** v.n), unit: '', tolerance: 0,
      solution: (v) => r`One step: ${v.ref} V / ${2 ** v.n} = ${si(v.ref / 2 ** v.n, 'V', 4)}.

${v.v} V / ${v.ref} V × ${2 ** v.n} = ${(v.v / v.ref * 2 ** v.n).toFixed(2)}. Round down: **${Math.floor(v.v / v.ref * 2 ** v.n)}**.`,
    }),
    {
      id: 'sar-bits', kind: 'grid', look: 'timing',
      prompt: 'Most microcontrollers use a **SAR** ADC. It tries the bits one after the other, the largest first. It keeps a bit when the sum of all kept bits is not above the input, and drops it when the sum would be too large. This 8-bit ADC has a 2.56 V reference, so the bits are worth 1280, 640, 320, 160, 80, 40, 20 and 10 mV. The input is 1.79 V. Mark the bits it keeps.',
      columns: ['1280', '640', '320', '160', '80', '40', '20', '10'],
      rows: [{ label: 'Kept', answer: '10110011' }],
      hint: 'Write down what is left of the 1790 mV after each bit you keep.',
      why: '1280, then 1920 is too much, 1600, 1760, then 1840 and 1800 are too much, 1780, 1790. The code is binary 10110011 = 179. Each bit takes one comparison, so 12 bits take 12 clock cycles, plus the time to catch the input voltage.',
    },
    {
      id: 'millivolts-code', kind: 'code',
      prompt: 'Write `millivolts(code)` for a 12-bit ADC (codes 0 to 4095, 4096 steps) with a 3.3 V reference. Return the voltage in mV, rounded to the nearest whole number. Do not use `float`.',
      hint: 'How many bits does 4095 × 3300 need? To round instead of cutting off, add half of the divisor before you divide.',
      starter: `uint16_t millivolts(uint16_t code) {
  return code * 3300 / 4096;
}
`,
      tests: [
        { text: 'Zero.', call: 'millivolts(0)', expect: 0 },
        { text: 'Half of the range.', call: 'millivolts(2048)', expect: 1650 },
        { text: 'The highest code.', call: 'millivolts(4095)', expect: 3299 },
        { text: '1000 steps are 805.66 mV.', call: 'millivolts(1000)', expect: 806 },
      ],
      solution: `uint16_t millivolts(uint16_t code) {
  return (code * 3300UL + 2048) / 4096;
}
`,
      why: 'The product reaches 13.5 million and needs 24 bits. In 16 bits it wraps around and gives nonsense for every code above 19. `UL` makes the constant, and so the whole product, 32 bits wide. The highest code is one step below the reference: 3299 mV, not 3300.',
    },
    {
      id: 'lab-adc', kind: 'lab', lab: 'adc',
      prompt: 'Change the number of bits and the sampling rate. Find out which kind of error each one causes: steps in height, or a wrong frequency. Then find how slowly you can sample before a false signal appears.',
    },
    numeric({
      id: 'alias-frequency', reps: 3,
      vars: { f: [720, 940, 1120, 1310], fs: [800, 1000, 1200] },
      prompt: (v) => r`A motor drive puts ${v.f} Hz noise on your sensor wire. You sample at ${v.fs} Hz with no filter. At what frequency does the noise appear in your data?`,
      hint: 'Which multiple of the sampling rate is nearest to the noise frequency?',
      answer: (v) => alias(v.f, v.fs), unit: 'Hz',
      solution: (v) => r`${v.f} / ${v.fs} = ${(v.f / v.fs).toFixed(3)}, nearest whole number ${Math.round(v.f / v.fs)}.

|${v.f} − ${Math.round(v.f / v.fs)} × ${v.fs}| = **${alias(v.f, v.fs)} Hz**. It is below ${v.fs / 2} Hz, so it looks completely real.`,
    }),
    {
      id: 'sketch-alias', kind: 'sketch',
      prompt: 'You sample at 1000 Hz, with no filter. A generator sweeps slowly from 0 to 2000 Hz. Draw the frequency that you **see** in the data against the real one.',
      x: { label: 'Real frequency', min: 0, max: 2000, unit: 'Hz' }, y: { label: 'Frequency in the data', min: 0, max: 700, unit: 'Hz' },
      handles: [0, 250, 500, 750, 1000, 1250, 1500, 1750, 2000],
      target: (f) => alias(f, 1000), tolerance: 40,
      hint: 'What does a sine of exactly 1000 Hz look like if you take one sample per period?',
      why: 'The picture folds at every multiple of 500 Hz. Above the Nyquist frequency a rising tone seems to fall, and at 1000 Hz it stands still, like a wheel in a film. Nothing above 500 Hz can ever appear in the data.',
    },
    {
      id: 'build-alias', kind: 'build',
      prompt: 'Create an alias in a spreadsheet, so you recognise one when it appears in real data.',
      steps: [
        'Column A: n = 0 to 20. Column B: time t = n / 10 (sampling at 10 Hz).',
        'Column C: =SIN(2*PI()*9*B2), a 9 Hz sine, sampled at 10 Hz.',
        'Column D: =-SIN(2*PI()*1*B2), an upside-down 1 Hz sine.',
        'Plot C and D against time. Then change 9 to 11 in column C and look again.',
        'Set column C back to 9 Hz. Raise the sampling rate until the plot looks like a clean sine with nine periods per second. Note the rate.',
      ],
      checks: [
        { ask: 'Value in column C at t = 0.1 s, for 9 Hz', unit: '', min: -0.59, max: -0.585, low: 'Check that this is the row with n = 1. The next rows give −0.951.', high: '+0.588 belongs to 11 Hz. About +0.1 means that your program takes the angle in degrees: it must be in radians.' },
        {
          ask: 'What do the points of the 11 Hz sine follow?',
          options: [
            { text: 'A 1 Hz sine, the right way up', correct: true, why: '|11 − 10| = 1 Hz. The tone is above the sampling rate, so this alias is not turned over.' },
            { text: 'The same upside-down 1 Hz sine as before', why: 'The frequency is the same, but compare the sign of the first point after zero: it is positive now.' },
            { text: 'An 11 Hz sine with small steps', why: 'With 10 samples per second there are not enough points to show 11 periods. Count the periods in the plot.' },
          ],
        },
        { ask: 'Sampling rate at which the 9 Hz tone looks like a clean sine', unit: 'Hz', min: 45, max: 200, low: 'Above 18 Hz the rule is satisfied, but the plot still looks like a random zigzag. Go higher until the shape is clear to your eye.', high: 'That works, but it is far more than you need. Find the lowest rate at which you would trust the picture.' },
      ],
      expect: 'At 9 Hz, C and D are identical: 0, −0.588, −0.951, −0.951, −0.588, 0. Nobody can tell from the numbers which one was real. Sampling at 20 Hz satisfies the rule for 9 Hz, but a plot looks like a sine only at about 10 samples per period (90 Hz). That is why an oscilloscope samples much faster than twice its bandwidth.',
    },
    {
      id: 'antialias-rc', kind: 'circuit',
      prompt: 'A temperature signal contains frequencies up to 100 Hz and is sampled at 10 kHz. Choose R1 and C1 so that the signal stays, and everything that would fold onto it is at least 26 dB weaker.',
      hint: 'Which is the lowest frequency that lands between 0 and 100 Hz after sampling? The corner must lie between that one and 100 Hz.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 4], value: 1, freq: 100 }, { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], value: 1e3 },
        { t: 'C', id: 'C1', a: [4, 0], b: [4, 4], value: 1e-9 }, { t: 'W', a: [0, 4], b: [4, 4] }, { t: 'GND', at: [0, 4] },
        { t: 'W', a: [4, 0], b: [7, 0] }, { t: 'TERM', at: [7, 0], label: 'to ADC' },
      ],
      analysis: { type: 'ac', from: 10, to: 100e3 }, probes: [{ at: [7, 0], name: 'ADC' }],
      adjust: [{ id: 'R1', min: 1e3, max: 10e3, e12: true }, { id: 'C1', min: 1e-9, max: 1e-6, e12: true }],
      goals: [
        { text: 'Gain at 100 Hz, −1 dB or better', measure: { v: [7, 0] }, stat: 'db', freq: 100, min: -1 },
        { text: 'Gain at 9.9 kHz, −26 dB or lower', measure: { v: [7, 0] }, stat: 'db', freq: 9900, max: -26 },
      ],
      solution: { R1: 4.7e3, C1: 100e-9 },
    },
    {
      id: 'which-error', kind: 'choice',
      prompt: 'You test an ADC board with a good voltmeter. With 0.000 V in, it shows 0.000 V. With 1.500 V in, it shows 1.478 V. With 3.000 V in, it shows 2.955 V. What is the most likely cause?',
      options: [
        { text: 'The reference is about 1.5 % higher than the firmware assumes', correct: true, why: 'The error grows in proportion to the input: 22 mV, then 45 mV. That is a gain error. A higher reference makes each step larger, so the ADC counts fewer steps than the firmware expects.' },
        { text: 'The input amplifier has an offset voltage of about −22 mV', why: 'An offset shifts every reading by the same amount. Here the error is zero at 0 V and doubles from 1.5 V to 3 V.' },
        { text: 'The ADC has too few bits to show the last few millivolts', why: 'Missing resolution gives errors of at most one step, and they do not grow with the input.' },
        { text: 'Noise from the supply is being averaged into the readings', why: 'Noise makes readings scatter to both sides. It does not make them 1.5 % too low every time.' },
      ],
    },
    numeric({
      id: 'dac-bits',
      vars: { range: [5, 10], step: [0.001, 0.002, 0.005] },
      prompt: (v) => r`A valve is driven by a DAC with an output range of 0 to ${v.range} V. The steps must not be larger than ${si(v.step, 'V')}. What is the smallest number of bits?`,
      hint: 'How many steps fit in the range? Which power of two is at least that large?',
      answer: (v) => Math.ceil(Math.log2(v.range / v.step)), unit: 'bits', tolerance: 0,
      solution: (v) => {
        const n = Math.ceil(Math.log2(v.range / v.step))
        return r`Steps needed: ${v.range} V / ${si(v.step, 'V')} = ${Math.round(v.range / v.step)}.

2^${n - 1} = ${2 ** (n - 1)} is too few and 2^${n} = ${2 ** n} is enough: **${n} bits**, with a step of ${si(v.range / 2 ** n, 'V')}. DACs are sold with 8, 10, 12, 14 or 16 bits, so buy the next one in that list if ${n} is not in it.`
      },
    }),
    {
      id: 'wire-r2r', kind: 'wire',
      prompt: 'Build a 2-bit **R-2R DAC**. Each bit is a pin at 0 V or 3.3 V that feeds the ladder through 2R = 20 kΩ. A resistor R = 10 kΩ joins the two bits, and the low end of the ladder goes to ground through another 2R. Bit B1 must count twice as much as B0.',
      hint: 'The output is at the end where B1 joins the ladder. Seen from there, everything to the side of B0 must look like 2R.',
      fixed: [
        { t: 'V', id: 'B0', a: [4, 3], b: [4, 6], value: 3.3 }, { t: 'GND', at: [4, 6] },
        { t: 'V', id: 'B1', a: [8, 3], b: [8, 6], value: 3.3 }, { t: 'GND', at: [8, 6] },
        { t: 'TERM', at: [11, 0], label: 'Vout' },
      ],
      palette: [{ t: 'R', id: 'RT', value: 20e3 }, { t: 'R', id: 'R0', value: 20e3 }, { t: 'R', id: 'R1', value: 20e3 }, { t: 'R', id: 'RJ', value: 10e3 }],
      analysis: { type: 'dc' }, probes: [{ at: [11, 0], name: 'Vout' }],
      goals: [
        { text: 'Code 01 gives one quarter, 0.80 to 0.85 V', measure: { v: [11, 0] }, when: { B1: 0, B0: 3.3 }, min: 0.8, max: 0.85 },
        { text: 'Code 10 gives one half, 1.62 to 1.68 V', measure: { v: [11, 0] }, when: { B1: 3.3, B0: 0 }, min: 1.62, max: 1.68 },
        { text: 'Code 11 gives three quarters, 2.45 to 2.50 V', measure: { v: [11, 0] }, when: { B1: 3.3, B0: 3.3 }, min: 2.45, max: 2.5 },
      ],
      solution: [
        { t: 'R', id: 'RT', a: [0, 0], b: [0, 3], value: 20e3 }, { t: 'GND', at: [0, 3] }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'R0', a: [4, 0], b: [4, 3], value: 20e3 }, { t: 'R', id: 'RJ', a: [4, 0], b: [8, 0], value: 10e3 },
        { t: 'R', id: 'R1', a: [8, 0], b: [8, 3], value: 20e3 }, { t: 'W', a: [8, 0], b: [11, 0] },
      ],
    },
    {
      id: 'front-end-fault', kind: 'fault',
      prompt: 'This circuit measures a 12 V battery. RP limits surges, R1 and R2 divide, and the op-amp (0 to 5 V) drives the ADC through RO. The ADC pin should see about 2.77 V. Find what is broken.',
      hint: 'Follow the signal from left to right and stop at the first point that is wrong.',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 6], value: 12 },
        { t: 'R', id: 'RP', a: [0, 0], b: [4, 0], value: 1e3 },
        { t: 'R', id: 'R1', a: [4, 0], b: [4, 3], value: 10e3 }, { t: 'R', id: 'R2', a: [4, 3], b: [4, 6], value: 3.3e3 },
        { t: 'W', a: [0, 6], b: [4, 6] }, { t: 'GND', at: [0, 6] },
        { t: 'W', a: [4, 3], b: [8, 3] }, { t: 'OPAMP', id: 'U1', at: [11, 4], flip: true, rails: [0, 5] },
        { t: 'W', a: [8, 5], b: [8, 7] }, { t: 'W', a: [8, 7], b: [11, 7] }, { t: 'W', a: [11, 7], b: [11, 4] },
        { t: 'R', id: 'RO', a: [11, 4], b: [15, 4], value: 1e3 }, { t: 'C', a: [15, 4], b: [15, 7], value: 10e-9, label: 'CO 10 nF' }, { t: 'GND', at: [15, 7] },
        { t: 'W', a: [15, 4], b: [17, 4] }, { t: 'TERM', at: [17, 4], label: 'ADC' },
      ],
      faults: [
        { id: 'R1', how: 'open', why: 'The top of R1 has the full 12 V, because no current flows in RP. The middle is at 0 V. So the break is R1.' },
        { id: 'R2', how: 'open', why: 'Nothing pulls the middle down, so it stands at 12 V. The op-amp stops at its 5 V supply, which is still too much for the pin of a 3.3 V ADC.' },
        { id: 'RO', how: 'open', why: 'The op-amp gives the right voltage, but it does not arrive at the ADC pin.' },
        { id: 'U1', how: 'open', why: 'The divider is right and the output of the op-amp is dead.' },
        { id: 'RP', how: 'open', why: 'Everything after RP is at 0 V, although the battery is fine.' },
      ],
    },
    {
      id: 'sample-time-divider', kind: 'circuit',
      prompt: 'Inside the ADC, a switch connects a 14 pF capacitor CS to the pin for 1.5 µs, through about 1 kΩ (RI). It starts empty and must reach the pin voltage within one step (0.8 mV). Your divider measures a 6 V battery and should take as little current as possible. Choose R1 and R2.',
      hint: 'Seen from the capacitor, R1 and R2 are in parallel. It needs about 8 to 9 time constants to settle within one step of 4096.',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 6], value: 6 }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'R1', a: [4, 0], b: [4, 3], value: 100e3 }, { t: 'R', id: 'R2', a: [4, 3], b: [4, 6], value: 100e3 },
        { t: 'R', id: 'RI', a: [4, 3], b: [8, 3], value: 1e3 }, { t: 'C', id: 'CS', a: [8, 3], b: [8, 6], value: 14e-12 },
        { t: 'W', a: [0, 6], b: [8, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'transient', stop: 1.5e-6 }, probes: [{ at: [4, 3], name: 'Pin' }, { at: [8, 3], name: 'CS' }],
      adjust: [{ id: 'R1', min: 1e3, max: 1e6, e12: true }, { id: 'R2', min: 1e3, max: 1e6, e12: true }],
      goals: [
        { text: 'CS after 1.5 µs, 2.9992 V or more', measure: { v: [8, 3] }, stat: 'last', min: 2.9992 },
        { text: 'CS after 1.5 µs, at most 3.001 V', measure: { v: [8, 3] }, stat: 'last', max: 3.001 },
        { text: 'Current taken from the battery, at most 200 µA', measure: { i: 'R1' }, stat: 'last', max: 200e-6 },
      ],
      solution: { R1: 18e3, R2: 18e3 },
    },
    {
      id: 'oversample-code', kind: 'code',
      prompt: 'Averaging noisy samples adds resolution: four times as many samples give one more bit. Write `oversample(s)`: add 64 samples of 12 bits and return a 15-bit result (0 to 32760).',
      hint: '64 samples give three more bits. By how much must you shift the sum, and how large can the sum become before that?',
      starter: `uint16_t oversample(const uint16_t *s) {
  uint16_t sum = 0;
  for (int i = 0; i < 64; i++) sum += s[i];
  return sum / 64;
}
`,
      tests: [
        { text: 'All samples 1000: eight times the resolution.', setup: 'uint16_t s[64];\nfor (int i = 0; i < 64; i++) s[i] = 1000;', call: 'oversample(s)', expect: 8000 },
        { text: 'All samples at the maximum.', setup: 'uint16_t s[64];\nfor (int i = 0; i < 64; i++) s[i] = 4095;', call: 'oversample(s)', expect: 32760 },
        { text: 'Half 1000, half 1001: the result lies between two steps of the ADC.', setup: 'uint16_t s[64];\nfor (int i = 0; i < 64; i++) s[i] = 1000 + i % 2;', call: 'oversample(s)', expect: 8004 },
      ],
      solution: `uint16_t oversample(const uint16_t *s) {
  uint32_t sum = 0;
  for (int i = 0; i < 64; i++) sum += s[i];
  return sum >> 3;
}
`,
      why: 'The sum reaches 262 080 and needs 18 bits. Dividing by 8 instead of 64 keeps the three new bits. This works only if the signal contains at least about one step of noise. With 64 equal samples there is nothing new to learn, and a wrong reference stays wrong.',
    },
    numeric({
      id: 'filter-order',
      vars: { fs: [2000, 5000, 10000], a: [40, 60] },
      prompt: (v) => r`Your signal ends at 500 Hz, so you set a Butterworth low-pass at $f_c$ = 500 Hz. You sample at ${si(v.fs, 'Hz')}. Everything that can fold back below 500 Hz must be attenuated by at least ${v.a} dB. What filter order do you need (whole number)?`,
      hint: 'Which is the lowest frequency that lands inside your band after sampling? How many times larger than the cutoff is it?',
      answer: (v) => Math.ceil(exactOrder(v.a, v.fs / 500 - 1)), unit: '', tolerance: 0,
      solution: (v) => {
        const q = v.fs / 500 - 1
        const n = exactOrder(v.a, q)
        return r`First dangerous frequency: ${v.fs} − 500 = ${v.fs - 500} Hz, which is ${q} times the cutoff.

Solve $10\log_{10}(1+(f/f_c)^{2n}) \ge A$ for the order:

$$n = \frac{\log_{10}(10^{A/10}-1)}{2\log_{10}(f/f_c)}$$

With $A$ = ${v.a} dB and a ratio of ${q}: n = ${n.toFixed(2)}, so order **${Math.ceil(n)}**.

One op-amp stage gives order 2. ${Math.ceil(n) > 3 ? 'This needs several stages. Sampling faster and filtering the rest in software is usually cheaper.' : 'This is small enough to build easily, thanks to the fast sampling.'}`
      },
    }),
    {
      id: 'sallen-key-antialias', kind: 'circuit',
      prompt: 'A vibration signal up to 1 kHz is sampled at 10 kHz. One RC is too weak, so this active filter of second order uses an op-amp. R1 and R2 stay at 10 kΩ. Choose C1 and C2.',
      hint: 'The corner is at $1/(2\\pi R\\sqrt{C_1 C_2})$. With C1 about twice C2 the response is flat, without a peak.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 3], b: [0, 7], value: 1, freq: 1e3 }, { t: 'GND', at: [0, 7] },
        { t: 'R', id: 'R1', a: [0, 3], b: [4, 3], value: 10e3 }, { t: 'R', id: 'R2', a: [4, 3], b: [8, 3], value: 10e3 },
        { t: 'C', id: 'C2', a: [8, 3], b: [8, 7], value: 1e-9 }, { t: 'GND', at: [8, 7] },
        { t: 'W', a: [8, 3], b: [10, 3] }, { t: 'OPAMP', id: 'U1', at: [13, 4], flip: true },
        { t: 'W', a: [10, 5], b: [10, 7] }, { t: 'W', a: [10, 7], b: [13, 7] }, { t: 'W', a: [13, 7], b: [13, 4] },
        { t: 'W', a: [4, 3], b: [4, 0] }, { t: 'C', id: 'C1', a: [4, 0], b: [8, 0], value: 1e-9 }, { t: 'W', a: [8, 0], b: [13, 0] }, { t: 'W', a: [13, 0], b: [13, 4] },
        { t: 'W', a: [13, 4], b: [15, 4] }, { t: 'TERM', at: [15, 4], label: 'to ADC' },
      ],
      analysis: { type: 'ac', from: 10, to: 100e3 }, probes: [{ at: [15, 4], name: 'ADC' }],
      adjust: [{ id: 'C1', min: 1e-9, max: 100e-9, e12: true }, { id: 'C2', min: 1e-9, max: 100e-9, e12: true }],
      goals: [
        { text: 'Gain at 300 Hz, within 0.5 dB of 0', measure: { v: [15, 4] }, stat: 'db', freq: 300, min: -0.5, max: 0.5 },
        { text: 'Gain at 1 kHz, −4 to −1 dB', measure: { v: [15, 4] }, stat: 'db', freq: 1e3, min: -4, max: -1 },
        { text: 'Gain at 9 kHz, which would fold onto 1 kHz: −36 dB or lower', measure: { v: [15, 4] }, stat: 'db', freq: 9e3, max: -36 },
      ],
      solution: { C1: 22e-9, C2: 12e-9 },
    },
    numeric({
      id: 'error-budget',
      vars: { tol: [0.001, 0.005, 0.01], off: [2, 4], inl: [1, 2] },
      prompt: (v) => r`Design decision. A 12-bit ADC with a 3.3 V reference reads 2.5 V. The reference tolerance is ${+(v.tol * 100).toFixed(1)} %, the offset error is ${v.off} LSB and the INL is ${v.inl} LSB. What is the worst-case error in volts, with quantisation of half an LSB included?`,
      hint: 'Turn each line into volts at the input before you add anything.',
      answer: (v) => 2.5 * v.tol + (v.off + v.inl + 0.5) * 3.3 / 4096, unit: 'V',
      solution: (v) => {
        const lsb = 3.3 / 4096
        const [a, b] = [2.5 * v.tol, (v.off + v.inl + 0.5) * lsb]
        return r`One LSB: 3.3 / 4096 = ${si(lsb, 'V')}.

- Reference: 2.5 V × ${v.tol} = ${si(a, 'V')}
- ADC: (${v.off} + ${v.inl} + 0.5) × ${si(lsb, 'V')} = ${si(b, 'V')}

Sum: **${si(a + b, 'V')}**, or ${((a + b) / 2.5 * 100).toFixed(2)} % of the reading.

${a > b ? 'The reference dominates. A better reference, or a gain calibration, helps most. More bits would change almost nothing.' : 'The ADC dominates. Measure the offset at a known input and subtract it. Then look at a better ADC.'}`
      },
    }),
  ],
}

export default lesson

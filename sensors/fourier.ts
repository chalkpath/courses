import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const nextPow2 = (x: number) => 2 ** Math.ceil(Math.log2(x))

export default {
  id: 'fourier',
  title: 'Fourier series and the FFT',
  goal: 'After this you can choose the sampling rate, record length and window for an FFT, and read the spectrum without being fooled.',
  videos: [
    { id: 'spUNpyF58BY', focus: 'The picture to keep: wind the signal around a circle and see at which frequency it no longer balances.' },
    { id: 'QmgJmh2I3Fw', focus: 'How the discrete Fourier transform works on samples, and why the FFT is the fast way to compute it.' },
    { id: 'pD7f6X9-_Kg', focus: 'Why one clean tone can smear over many lines, and how a window reduces it.' },
    { id: 'wmCIrpLBFds', focus: 'The main idea of a Fourier series: build a periodic wave from sines and cosines.', optional: true },
    { id: 'r6sGWTCMz2k', focus: 'Where Fourier series came from, with rotating vectors that draw any shape.', optional: true },
  ],
  notes: r`
**Any repeating signal is a sum of sines.** The lowest is the **fundamental** $f_1$; the others, at $2f_1, 3f_1 ...$, are **harmonics**. A symmetric square wave with peak-to-peak size $V_{pp}$ has only odd harmonics, with peak value

$$V_n = \frac{2V_{pp}}{n\pi}\qquad n = 1, 3, 5, \dots$$

### FFT
The **FFT** takes $N$ samples and gives the size of each frequency **bin**:

$$\Delta f = \frac{f_s}{N} = \frac{1}{T} \qquad k = \frac{f}{\Delta f}$$

$\Delta f$ is the bin width (Hz), $f_s$ the sampling rate (Hz), $T$ the record length (s), $k$ the bin number. Useful bins run from 0 to $f_s/2$. The peak value of a sine is $2|X_k|/N$.

Example: 1000 samples at 1 kHz last 1 s, so bins are 1 Hz apart. Only a **longer recording** makes bins finer. Sampling faster for the same time adds higher frequencies, not detail.

### Leakage and windows
If a tone does not complete a whole number of cycles in the record, its energy **leaks** into neighbouring bins. A **window** fades the start and end of the record to zero.

| Window | Use |
|---|---|
| Rectangular (none) | Tone exactly on a bin |
| Hann | General use; wider peak, much less leakage |
| Flat-top | Reading amplitudes accurately |

With a Hann window, two equal tones need to be about 2 bins apart to show as two peaks.

**Common mistake:** padding the data with zeros and expecting better resolution. It only draws the same curve with more points.
`,
  exercises: [
    {
      id: 'sketch-two-sines', kind: 'sketch',
      prompt: 'The first two sines of a square wave are shown: harmonic 1 and harmonic 3. Draw their **sum** over half a period.',
      x: { label: 'Time (periods)', min: 0, max: 0.5 }, y: { label: 'Signal', min: -0.6, max: 1.5 },
      handles: [0, 0.0833, 0.1667, 0.25, 0.3333, 0.4167, 0.5],
      target: (x) => 4 / Math.PI * (Math.sin(2 * Math.PI * x) + Math.sin(6 * Math.PI * x) / 3), tolerance: 0.1,
      given: [
        { label: 'Harmonic 1', f: (x) => 4 / Math.PI * Math.sin(2 * Math.PI * x) },
        { label: 'Harmonic 3', f: (x) => 4 / Math.PI * Math.sin(6 * Math.PI * x) / 3 },
      ],
      hint: 'Add the two curves point by point. Where is harmonic 3 positive, and where does it pull down?',
      why: 'Harmonic 3 lifts the shoulders and presses the middle down. The sum already has steep sides and a flatter top. Each further odd harmonic makes the sides steeper: fast edges need high frequencies.',
    },
    {
      id: 'lab-fourier', kind: 'lab', lab: 'fourier',
      prompt: 'Build waves from sines by hand. Find out which harmonics a square wave needs, and which part of the wave the highest harmonics are responsible for.',
    },
    numeric({
      id: 'square-harmonic',
      vars: { vpp: [3.3, 5], n: [3, 5, 7] },
      prompt: (v) => r`A 10 MHz clock is a square wave from 0 to ${v.vpp} V with 50 % duty cycle. What is the peak voltage of its harmonic at ${v.n * 10} MHz?`,
      hint: 'Which harmonic number is it? The DC level does not change the harmonics.',
      answer: (v) => 2 * v.vpp / (v.n * Math.PI), unit: 'V',
      solution: (v) => r`${v.n * 10} MHz is harmonic $n$ = ${v.n}.

$V_n = 2V_{pp}/(n\pi)$ = 2 × ${v.vpp} / (${v.n} × 3.1416) = **${si(2 * v.vpp / (v.n * Math.PI), 'V')}**.

This is why a slow clock can disturb a radio at a much higher frequency.`,
    }),
    {
      id: 'even-harmonic', kind: 'choice',
      prompt: 'The spectrum of your 1 MHz clock should have lines at 1, 3, 5 MHz and so on. You also see a clear line at 2 MHz. What does it tell you?',
      options: [
        { text: 'The clock is not high for exactly half of the period', correct: true, why: 'Even harmonics vanish only when the two halves of the wave mirror each other. A duty cycle of 45 % is enough to make them appear.' },
        { text: 'The edges of the clock are too slow for its frequency', why: 'Slow edges make the high harmonics smaller. They do not create new ones, as long as rising and falling edges are alike.' },
        { text: 'The clock has a dc level, because it runs from 0 to 3.3 V', why: 'A dc level only adds a line at 0 Hz. The other lines do not change.' },
        { text: 'The clock runs at 2 MHz and the 1 MHz line is an error', why: 'If it ran at 2 MHz, there would be nothing at 1 MHz: no line can exist below the fundamental.' },
      ],
    },
    {
      id: 'class-d-filter', kind: 'circuit',
      prompt: 'A class-D amplifier drives an 8 Ω loudspeaker with a square wave of 100 kHz. The music is hidden in its duty cycle. In the spectrum there is music up to 20 kHz, and lines at 100 kHz, 300 kHz and so on. Choose L1 and C1 so that only the music reaches the loudspeaker.',
      hint: 'Put the corner $1/(2\\pi\\sqrt{LC})$ between the music and the first line. If the curve has a peak there, C1 is too large for this L1.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 4], value: 10, freq: 100e3 }, { t: 'L', id: 'L1', a: [0, 0], b: [4, 0], value: 10e-6 },
        { t: 'C', id: 'C1', a: [4, 0], b: [4, 4], value: 100e-9 }, { t: 'W', a: [4, 0], b: [8, 0] }, { t: 'R', id: 'RL', a: [8, 0], b: [8, 4], value: 8 },
        { t: 'W', a: [0, 4], b: [8, 4] }, { t: 'GND', at: [0, 4] },
      ],
      analysis: { type: 'ac', from: 1e3, to: 1e6 }, probes: [{ at: [8, 0], name: 'Loudspeaker' }],
      adjust: [{ id: 'L1', min: 1e-6, max: 1e-3, e12: true }, { id: 'C1', min: 10e-9, max: 10e-6, e12: true }],
      goals: [
        { text: 'Gain at 5 kHz, within 0.5 dB of 0', measure: { v: [8, 0] }, stat: 'db', freq: 5e3, min: -0.5, max: 0.5 },
        { text: 'Gain at 20 kHz, −4 to +1 dB', measure: { v: [8, 0] }, stat: 'db', freq: 20e3, min: -4, max: 1 },
        { text: 'Gain at 100 kHz, −26 dB or lower', measure: { v: [8, 0] }, stat: 'db', freq: 100e3, max: -26 },
        { text: 'Gain at 300 kHz, −45 dB or lower', measure: { v: [8, 0] }, stat: 'db', freq: 300e3, max: -45 },
      ],
      solution: { L1: 100e-6, C1: 680e-9 },
    },
    numeric({
      id: 'bin-width', reps: 3,
      vars: { fs: [1000, 8000, 48000], n: [256, 1024, 2048, 4096] },
      prompt: (v) => r`You take ${v.n} samples at ${si(v.fs, 'Hz')} and run an FFT. How far apart are the bins?`,
      hint: 'How long is the recording? The bin width is one divided by that time.',
      answer: (v) => v.fs / v.n, unit: 'Hz',
      solution: (v) => r`Recording: ${v.n} / ${v.fs} = ${si(v.n / v.fs, 's')}.

$\Delta f = f_s/N$ = ${v.fs} / ${v.n} = **${si(v.fs / v.n, 'Hz')}**.`,
    }),
    numeric({
      id: 'which-bin',
      vars: { f: [120, 440, 1000, 1750], fs: [4000, 8000] },
      prompt: (v) => r`With ${si(v.fs, 'Hz')} sampling and 1024 samples, in which bin is the peak of a ${v.f} Hz tone? Bin 0 is DC. Give the nearest whole number.`,
      hint: 'Find the bin width first.',
      answer: (v) => Math.round(v.f * 1024 / v.fs), unit: '', tolerance: 0,
      solution: (v) => {
        const k = v.f * 1024 / v.fs
        return r`Bin width: ${v.fs} / 1024 = ${(v.fs / 1024).toFixed(4)} Hz.

k = ${v.f} / ${(v.fs / 1024).toFixed(4)} = ${k.toFixed(2)}, so the peak is in bin **${Math.round(k)}**. ${Number.isInteger(k) ? 'It falls exactly on a bin: no leakage.' : 'It falls between two bins, so you must expect leakage.'}`
      },
    }),
    {
      id: 'build-fft', kind: 'build',
      prompt: 'Run an FFT on a signal you made yourself, so you know the right answer.',
      steps: [
        'Install Python with numpy and matplotlib, or open a free online notebook.',
        'Run: `import numpy as np; fs=1000; N=1000; t=np.arange(N)/fs; x=np.sin(2*np.pi*50*t)+0.5*np.sin(2*np.pi*120*t); A=2*np.abs(np.fft.rfft(x))/N`',
        'Print `A[50]`, `A[120]` and `A[49]`, and plot `A`.',
        'Change 50 to 50.5 Hz and print `A[50]`, `A[51]` and `A[60]`.',
        'Multiply `x` by `np.hanning(N)`, double `A` to correct for the smaller area of the window, and print the same bins.',
      ],
      checks: [
        { ask: 'A[120] in the first run', unit: '', min: 0.495, max: 0.505, low: 'About 0.25: the factor 2 is missing. The energy of a sine is split between a positive and a negative frequency.', high: 'About 250 or 500: you forgot to divide by N.' },
        { ask: 'A[50] with the 50.5 Hz tone and no window', unit: '', min: 0.6, max: 0.68, low: 'Check that fs and N are both still 1000, so that the bins are 1 Hz apart.', high: '1.0 means that the tone is still at 50 Hz. 0.85 means that the window is already on.' },
        { ask: 'A[50] with the 50.5 Hz tone and the Hann window', unit: '', min: 0.82, max: 0.88, low: 'About 0.42: you did not double A after the window.', high: 'Multiply x by the window before the FFT, not A after it.' },
      ],
      expect: 'First run: A[50] = 1.0, A[120] = 0.5, everything else almost 0. At 50.5 Hz without a window: A[50] and A[51] are both about 0.64, and A[60] is about 0.03 although no 60 Hz exists. With the Hann window: A[50] and A[51] are about 0.85, and A[60] falls below 0.001. A tone between two bins never shows its full size, not even with a Hann window. A flat-top window repairs that.',
    },
    numeric({
      id: 'tone-size', reps: 3,
      vars: { x: [180, 640, 2300, 9000], n: [512, 1024, 4096] },
      prompt: (v) => r`An FFT of ${v.n} ADC samples has a clean peak of $|X_k|$ = ${v.x}. One ADC step is 0.8 mV. There is no window, and the tone lies exactly on a bin. What is the peak voltage of the tone?`,
      hint: 'The energy of a sine is split between a positive and a negative frequency, and the FFT adds up all samples without dividing.',
      answer: (v) => 2 * v.x / v.n * 0.8e-3, unit: 'V',
      solution: (v) => r`Peak value in steps: 2 × ${v.x} / ${v.n} = ${+(2 * v.x / v.n).toFixed(4)}.

Times 0.8 mV: **${si(2 * v.x / v.n * 0.8e-3, 'V')}**.

${2 * v.x / v.n < 1 ? 'This is less than one ADC step. An FFT can show such small tones, because it averages over all samples and noise helps to cross the steps.' : 'The effective value (RMS) is this divided by √2.'}`,
    }),
    {
      id: 'smeared-tone', kind: 'choice',
      prompt: 'A signal generator gives a clean 50.5 Hz sine. Your FFT has 1 Hz bins and no window. The plot shows a peak at 50 and 51 Hz with a wide skirt that hides a small 60 Hz signal. What is the best next step?',
      options: [
        { text: 'Apply a Hann window to the samples before the FFT', correct: true, why: 'The record does not hold a whole number of cycles, so its ends do not join and the energy leaks. The window fades the ends and pushes the skirt far down.' },
        { text: 'Add a steep analog low-pass filter before the ADC', why: 'That is the cure for aliasing. Here all signals are far below half the sampling rate; the skirt is made by the finite record.' },
        { text: 'Sample ten times faster and keep the 1 s recording', why: 'The bins stay 1 Hz wide because the record is still 1 s long. The tone is still between two bins.' },
        { text: 'Add zeros after the samples to get narrower bins', why: 'Zero padding draws the same smeared curve with more points. The jump at the end of the real data is still there.' },
      ],
    },
    {
      id: 'choose-window', kind: 'match',
      prompt: 'Match the measurement to the best setup.',
      pairs: [
        ['Unknown vibration with many tones', 'Hann window'],
        ['Exact amplitude of one calibration tone', 'Flat-top window'],
        ['Your own test tone, exactly 100 cycles in the record', 'No window'],
        ['Two tones only 0.2 Hz apart', 'Much longer recording'],
        ['Tones appear that move the wrong way when you change speed', 'Anti-alias filter'],
      ],
      why: 'Windows trade peak width against leakage. Close tones need time, because the bin width is 1/T. A tone that moves the wrong way is folded around half the sampling rate, which no window can repair.',
    },
    {
      id: 'dft-code', kind: 'code',
      prompt: 'Sometimes you need one frequency only, for example 60 Hz hum, and a whole FFT is a waste. Write `tone(x, n, k)`: the peak value of the sine in bin `k` of `n` samples, $2|X_k|/n$. The real part of $X_k$ is the sum of $x_i\\cos(2\\pi k i/n)$, the imaginary part is the sum of $x_i\\sin(2\\pi k i/n)$.',
      hint: 'The starter finds a cosine but misses a sine. Which part is missing, and how do you get the length of a vector from its two parts?',
      starter: `float tone(const int *x, int n, int k) {
  float re = 0;
  for (int i = 0; i < n; i++) re += x[i] * cos(6.2832 * k * i / n);
  return 2 * fabs(re) / n;
}
`,
      tests: [
        { text: 'A cosine of 100 in bin 1.', setup: 'int x[8] = {100, 71, 0, -71, -100, -71, 0, 71};', call: 'tone(x, 8, 1)', expect: 100.2, tolerance: 0.3 },
        { text: 'A sine of 100 in bin 1. The phase must not matter.', setup: 'int x[8] = {0, 71, 100, 71, 0, -71, -100, -71};', call: 'tone(x, 8, 1)', expect: 100.2, tolerance: 0.3 },
        { text: 'The same sine has nothing in bin 2.', setup: 'int x[8] = {0, 71, 100, 71, 0, -71, -100, -71};', call: 'tone(x, 8, 2)', expect: 0, tolerance: 0.3 },
        { text: 'A dc level of 500 does not disturb.', setup: 'int x[8] = {500, 571, 600, 571, 500, 429, 400, 429};', call: 'tone(x, 8, 1)', expect: 100.2, tolerance: 0.3 },
      ],
      solution: `float tone(const int *x, int n, int k) {
  float re = 0, im = 0;
  for (int i = 0; i < n; i++) {
    re += x[i] * cos(6.2832 * k * i / n);
    im += x[i] * sin(6.2832 * k * i / n);
  }
  return 2 * sqrt(re * re + im * im) / n;
}
`,
      why: 'One sum compares the signal with a cosine, the other with a sine. Together they give the size at any phase. This is one bin of the discrete Fourier transform. On a small processor put the sine values in a table, because `sin()` is slow.',
    },
    {
      id: 'sketch-clock-spectrum', kind: 'sketch',
      prompt: 'Real clocks have sloping edges. A 10 MHz clock has edges of 5 ns. Up to $f = 1/(\\pi t_r)$ its harmonics fall like those of a perfect square wave. Above that they fall twice as fast in dB. Draw the line along the tops of the harmonics, relative to the one at 10 MHz.',
      x: { label: 'Frequency', min: 10e6, max: 1e9, log: true, unit: 'Hz' }, y: { label: 'Size of the harmonics', min: -75, max: 15, unit: 'dB' },
      handles: [10e6, 30e6, 64e6, 200e6, 1e9],
      target: (f) => -20 * Math.log10(f / 10e6) - 20 * Math.log10(Math.max(1, f * Math.PI * 5e-9)), tolerance: 4.5,
      hint: 'First calculate the corner. The harmonics of a square wave fall as 1/n: how many dB is that for ten times the frequency?',
      why: 'The corner is at 64 MHz. Below it the slope is −20 dB per decade, above it −40 dB per decade, so −64 dB remain at 1 GHz. Edges of 1 ns would move the corner to 318 MHz and make everything above that up to 14 dB stronger. The edge, not the clock frequency, decides how much a board radiates.',
    },
    numeric({
      id: 'record-length',
      vars: { d: [0.5, 1.5, 2], fs: [1000, 2000] },
      prompt: (v) => r`Design decision. Two fans on one machine turn at speeds ${v.d} Hz apart. You sample the vibration at ${v.fs} Hz with a Hann window and need the tones at least 2 bins apart. Your FFT library accepts only powers of two. What is the smallest $N$?`,
      hint: 'What is the widest bin you can accept? Then find N and round in the safe direction.',
      answer: (v) => nextPow2(2 * v.fs / v.d), unit: '', tolerance: 0,
      solution: (v) => {
        const n = 2 * v.fs / v.d
        return r`Widest acceptable bin: ${v.d} / 2 = ${v.d / 2} Hz.

N ≥ $f_s/\Delta f$ = ${v.fs} / ${v.d / 2} = ${Math.ceil(n)}. The next power of two is **${nextPow2(n)}**.

The recording lasts ${si(nextPow2(n) / v.fs, 's')}, and the fan speeds must stay constant all that time. As 32-bit floats the samples need ${si(nextPow2(n) * 4, 'B')} of RAM: check your microcontroller. Sampling slower, with a suitable filter, would reduce it.`
      },
    }),
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const f0 = (l: number, c: number) => 1 / (2 * Math.PI * Math.sqrt(l * c))

export default {
  id: 'resonance',
  title: 'RLC resonance and Q',
  goal: 'After this you can find the resonant frequency and Q of an RLC circuit, use resonance to select a frequency, and recognise ringing that you do not want.',
  videos: [
    { id: 'og6KsSDd644', focus: 'Resonance, bandwidth and quality factor of a series circuit, derived step by step with pictures.' },
    { id: 'AUirtqrm-o0', focus: 'Worked numbers: resonant frequency, current at resonance, Q, and choosing a capacitor.' },
    { id: 'CjYGb0QvuxQ', optional: true, focus: 'Series and parallel LC circuits on real instruments.' },
    { id: 'YfpMKsmD-4Y', optional: true, focus: 'Real, imperfect parts and the comparison with a mass on a spring.' },
  ],
  notes: r`Energy can swing between a capacitor and an inductor, like a mass on a spring. It does this at the **resonant frequency**, where $X_L = X_C$:

$$f_0 = \frac{1}{2\pi\sqrt{LC}} \qquad Z_0 = \sqrt{\frac{L}{C}}$$

$f_0$ is in hertz. $Z_0$ (ohms) is the reactance of L, and of C, at $f_0$.

**Quality factor** $Q$ (no unit) compares stored energy with loss:

$$Q_{series} = \frac{Z_0}{R} \qquad Q_{parallel} = \frac{R}{Z_0} \qquad BW = \frac{f_0}{Q}$$

$R$ is all the resistance, with the coil wire included. $BW$ is the width in hertz between the −3 dB points.

| At $f_0$ | Series LC | Parallel LC |
|---|---|---|
| Impedance | smallest, only $R$ | largest |
| Voltage on L and on C | $Q$ × source | equal to source |

**Example.** 100 µH, 10 nF, 5 Ω: $f_0$ = 159 kHz, $Z_0$ = 100 Ω, $Q$ = 20, $BW$ = 8 kHz.

**Damping.** $Q > 0.5$: a step makes the circuit ring. $Q = 0.5$: fastest answer without overshoot (critical damping).

Common mistakes: rating the capacitor for the source voltage, when it gets $Q$ times more; forgetting that a short cable (about 1 µH per metre) and a ceramic capacitor are also an LC circuit.`,
  schematic: [
    { t: 'AC', a: [0, 0], b: [0, 5], label: 'Vs' }, { t: 'R', a: [0, 0], b: [4, 0], label: 'R' },
    { t: 'L', a: [4, 0], b: [8, 0], label: 'L' }, { t: 'C', a: [8, 0], b: [8, 5], label: 'C' }, { t: 'W', a: [8, 5], b: [0, 5] },
  ],
  exercises: [
    numeric({
      id: 'resonant-frequency',
      reps: 3,
      vars: { l: [10e-6, 100e-6, 1e-3], c: [1e-9, 4.7e-9, 10e-9, 100e-9] },
      prompt: ({ l, c }) => `What is the resonant frequency of L = ${si(l, 'H')} and C = ${si(c, 'F')}?`,
      hint: 'Multiply L and C first, then take the root. Be careful with powers of ten.',
      answer: ({ l, c }) => f0(l, c),
      unit: 'Hz',
      solution: ({ l, c }) => r`$\sqrt{LC}$ = ${si(Math.sqrt(l * c), 's')}. $f_0 = 1/(2\pi\sqrt{LC})$ = **${si(f0(l, c), 'Hz')}**. To halve this frequency you need four times the capacitance.`,
    }),
    {
      id: 'resonance-sketch', kind: 'sketch',
      prompt: r`R, L and C are in series, and the output is the voltage across R. The resonance is at 10 kHz and $Q$ = 1. Draw the gain from 1 kHz to 100 kHz.`,
      x: { label: 'Frequency', min: 1000, max: 100e3, log: true, unit: 'Hz' }, y: { label: 'Gain', min: -26, max: 6, unit: 'dB' },
      handles: [1000, 3000, 6000, 10e3, 17e3, 33e3, 100e3],
      target: (f) => -10 * Math.log10(1 + (f / 10e3 - 10e3 / f) ** 2), tolerance: 1.8,
      hint: 'At resonance L and C cancel. Far below only C counts, far above only L.',
      why: r`At 10 kHz only R is left, so the full input appears: 0 dB. With $Q$ = 1 the bandwidth is 10 kHz, from about 6 to 16 kHz at −3 dB. Far away the reactance of C or L grows ten times per decade, so the gain falls by 20 dB per decade on both sides. A higher $Q$ would give the same slopes far away but a much narrower peak.`,
    },
    numeric({
      id: 'capacitor-voltage',
      vars: { x: [2, 5, 10], c: [1e-9, 10e-9] },
      prompt: ({ x, c }) => `A series circuit has 100 µH, ${si(c, 'F')} and ${x} Ω in total. A sine source of 5 V RMS is tuned exactly to resonance. What RMS voltage is across the capacitor?`,
      hint: 'At resonance L and C cancel for the source. Find the current, then use the reactance of C.',
      answer: ({ x, c }) => 5 * Math.sqrt(100e-6 / c) / x,
      unit: 'V',
      solution: ({ x, c }) => {
        const z = Math.sqrt(100e-6 / c)
        return r`$Z_0 = \sqrt{L/C}$ = ${si(z, 'Ω')}. $Q = Z_0/R$ = ${(z / x).toFixed(1)}. $V_C = Q\,V_s$ = **${si(5 * z / x, 'V')}** RMS, with a peak of ${si(5 * z / x * Math.SQRT2, 'V')}. The source gives only 5 V, but the capacitor must survive this peak. The inductor has the same voltage with opposite sign.`
      },
    }),
    {
      id: 'parallel-current', kind: 'choice',
      prompt: 'A coil and a capacitor are in parallel on a sine source, tuned exactly to their resonance. The parts have little loss. What do you measure?',
      hint: 'Compare the directions of the currents in L and in C at one instant.',
      schematic: [
        { t: 'AC', a: [0, 0], b: [0, 5], label: 'f = f0' }, { t: 'W', a: [0, 0], b: [8, 0] },
        { t: 'L', a: [4, 0], b: [4, 5], label: 'L' }, { t: 'C', a: [8, 0], b: [8, 5], label: 'C' },
        { t: 'W', a: [8, 5], b: [0, 5] }, { t: 'DOT', at: [4, 0] }, { t: 'DOT', at: [4, 5] },
      ],
      options: [
        { text: 'A small source current, and large equal currents in L and C', correct: true, why: 'The two currents are opposite at every instant, so they circle between L and C. The source covers only the losses. The impedance seen by the source is at its maximum.' },
        { text: 'A very large source current, limited only by the losses', why: 'This describes series resonance, where L and C cancel as voltages and only R is left.' },
        { text: 'No current anywhere, because L and C cancel each other', why: 'They cancel only for the source. Each part still has the full voltage, so each carries V/X.' },
        { text: 'A source current that is the sum of both currents', why: 'As phasors yes, but the angles are +90° and −90°. Adding sizes would be right for two resistors.' },
      ],
    },
    numeric({
      id: 'q-from-the-plot',
      vars: { f: [100e3, 200e3, 455e3], bw: [5e3, 10e3, 20e3] },
      prompt: ({ f, bw }) => `The current of a series circuit is highest at ${si(f, 'Hz')}. It is 3 dB lower at ${si(f - bw / 2, 'Hz', 5)} and at ${si(f + bw / 2, 'Hz', 5)}. What is the Q of the circuit?`,
      hint: 'How wide is the peak, measured between the two −3 dB points?',
      answer: ({ f, bw }) => f / bw,
      unit: '',
      solution: ({ f, bw }) => r`$BW$ = ${si(f + bw / 2, 'Hz', 5)} − ${si(f - bw / 2, 'Hz', 5)} = ${si(bw, 'Hz')}. $Q = f_0/BW$ = ${si(f, 'Hz')} / ${si(bw, 'Hz')} = **${Number((f / bw).toPrecision(4))}**. This is how you measure Q on the bench. It includes every loss, also the resistance of your generator.`,
    }),
    {
      id: 'hot-plug', kind: 'choice',
      prompt: 'A board has a 10 µF ceramic capacitor at its 24 V input. When you plug in the live 24 V cable (1 m long), the regulator rated 36 V dies. The supply is a clean 24 V. What is the best explanation and cure?',
      hint: 'What do a cable and a low-loss capacitor form together? How high can a step response with little damping go?',
      options: [
        { text: 'Cable and capacitor ring up to nearly 48 V: add damping', correct: true, why: 'About 1 µH and 10 µF form an LC circuit with little loss, so a 24 V step can overshoot to almost twice the value. A parallel electrolytic of about 47 to 100 µF with its own series resistance damps it. A TVS diode, a part that conducts only above a set voltage, adds a limit.' },
        { text: 'The capacitor is too small to hold 24 V: use 100 µF ceramic', why: 'More low-loss capacitance does not damp the circuit. It rings more slowly, but still to nearly twice the voltage, with a larger current.' },
        { text: 'The cable has too much resistance: use a thicker cable', why: 'Resistance is what damps the ringing. A thicker cable has less of it and makes the overshoot worse.' },
        { text: 'The regulator took too much start current: use a slower fuse', why: 'It died from voltage, not current. A fuse does not react to a microsecond voltage peak.' },
      ],
    },
    {
      id: 'tame-the-plug-in', kind: 'circuit',
      prompt: 'Cure the ringing. L1 and RC are the 1 m cable, C1 the ceramic capacitor, RL the load. The regulator behind it survives 36 V, and you want some reserve. Add damping with an electrolytic CD and its series resistance RD. There is no room for more than 100 µF, and the contacts of the plug carry at most 95 A for a moment.',
      hint: r`$Z_0 = \sqrt{L/C}$ of the cable and C1 tells you the size of a useful RD. Try values below and above it. CD must be several times C1.`,
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 24 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'RC', a: [0, 0], b: [3, 0], value: 0.02 }, { t: 'L', id: 'L1', a: [3, 0], b: [6, 0], value: 1e-6 },
        { t: 'C', id: 'C1', a: [6, 0], b: [6, 6], value: 10e-6 }, { t: 'W', a: [6, 0], b: [12, 0] }, { t: 'R', id: 'RD', a: [9, 0], b: [9, 3], value: 10 }, { t: 'CP', id: 'CD', a: [9, 3], b: [9, 6], value: 10e-6 },
        { t: 'R', id: 'RL', a: [12, 0], b: [12, 6], value: 24 }, { t: 'W', a: [0, 6], b: [12, 6] },
        { t: 'DOT', at: [6, 0] }, { t: 'DOT', at: [9, 0] }, { t: 'DOT', at: [6, 6] }, { t: 'DOT', at: [9, 6] },
      ],
      analysis: { type: 'transient', stop: 200e-6 }, probes: [{ at: [12, 0], name: 'Regulator input' }],
      adjust: [{ id: 'RD', min: 0.1, max: 100, e12: true }, { id: 'CD', min: 10e-6, max: 100e-6, e12: true }],
      goals: [
        { text: 'Highest voltage at the regulator, at most 31 V', measure: { v: [12, 0] }, stat: 'max', max: 31 },
        { text: 'Highest current through the cable, at most 95 A', measure: { i: 'L1' }, stat: 'max', max: 95 },
      ],
      solution: { RD: 0.33, CD: 100e-6 } as Record<string, number>,
    },
    {
      id: 'series-sim', kind: 'build', sim: 'res-series.txt',
      prompt: 'Compare three identical series circuits (1 H, 15 µF, 10 Ω) that are driven at 35 Hz, 41.09 Hz and 45 Hz with 5 V peak.',
      steps: [
        'Calculate the resonant frequency, Q and the bandwidth.',
        'Predict the peak current of the middle circuit.',
        'Watch the scopes from the start: which circuit still grows after the others stopped growing?',
        'Read the peak capacitor voltage of the middle circuit when it is steady.',
        'Change the resistor of the middle circuit to 50 Ω. Predict, then read again.',
      ],
      checks: [
        {
          ask: 'Calculated Q of the middle circuit?', unit: '', min: 25, max: 26.5,
          low: 'Check the root of L / C: 1 H divided by 15 µF, then the root, is 258 Ω.',
          high: 'About 258 is the reactance in ohms. Divide it by R.',
        },
        {
          ask: 'Peak capacitor voltage of the middle circuit when it is steady?', unit: 'V', min: 122, max: 133,
          low: 'It still grows: a high Q needs about one second of simulated time. Raise the Simulation Speed and wait.',
          high: 'Check that R is 10 Ω and the source 5 V peak.',
        },
        {
          ask: 'The same voltage with 50 Ω?', unit: 'V', min: 24, max: 28,
          low: 'Check that the source is still tuned to 41.09 Hz.',
          high: 'It may still fall from the old value. Wait, or press Reset.',
        },
      ],
      expect: 'f0 = 41.09 Hz, Q = 25.8, bandwidth 1.6 Hz. Middle circuit: 5 V / 10 Ω = 0.5 A peak and about 129 V on the capacitor. The others swing up and down first, then settle near 0.06 A (35 Hz) and 0.10 A (45 Hz), since they are far outside the bandwidth. The growth needs about one second of simulated time, because a high Q builds up slowly: raise the Simulation Speed. With 50 Ω: 0.1 A and about 26 V. If the middle one does not stand out, check that its frequency is still 41.09 Hz.',
    },
    numeric({
      id: 'tune-reader',
      vars: { l: [345e-6, 1e-3, 2.38e-3], f: [125e3, 134.2e3] },
      prompt: ({ l, f }) => `An RFID reader works at ${si(f, 'Hz', 4)}. Its antenna coil has ${si(l, 'H')}. What total capacitance tunes it?`,
      hint: 'Solve the resonance formula for C. The frequency gets squared.',
      answer: ({ l, f }) => 1 / ((2 * Math.PI * f) ** 2 * l),
      unit: 'F',
      solution: ({ l, f }) => r`$C = \dfrac{1}{(2\pi f_0)^2 L}$ = **${si(1 / ((2 * Math.PI * f) ** 2 * l), 'F')}**. Use C0G ceramic or film parts, because an X7R capacitor moves the frequency with temperature. A 5 % error in C moves $f_0$ by 2.5 %.`,
    }),
    numeric({
      id: 'stray-inductance',
      vars: { f: [10e6, 15e6, 25e6], c: [1e-9, 2.2e-9, 4.7e-9] },
      prompt: ({ f, c }) => `After each switching edge a node rings at ${si(f, 'Hz')}. The capacitance at this node is ${si(c, 'F')}. How large is the stray inductance of the wiring?`,
      hint: 'The ringing frequency is a resonant frequency, and you know C.',
      answer: ({ f, c }) => 1 / ((2 * Math.PI * f) ** 2 * c),
      unit: 'H',
      solution: ({ f, c }) => r`$L = \dfrac{1}{(2\pi f)^2 C}$ = **${si(1 / ((2 * Math.PI * f) ** 2 * c), 'H')}**. A wire has about 1 nH per millimetre, so look for a loop of about ${si(1 / ((2 * Math.PI * f) ** 2 * c) * 1e6, 'm')} in total. $Z_0 = \sqrt{L/C}$ = ${si(1 / (2 * Math.PI * f * c), 'Ω')} tells you which resistor can damp it.`,
    }),
    {
      id: 'select-one-station', kind: 'circuit',
      prompt: 'Tune this receiver filter to **100 kHz**. The neighbours at 90 and 110 kHz must be at least 10 dB down, but the wanted signal may lose at most 1.6 dB. RW is the wire resistance of the coil. C1 is a trimmer, adjustable in steps of 10 pF.',
      hint: 'First find C1 from the resonance. Then R1 is a compromise: which limit asks for more, which for less?',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 1, freq: 100e3 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'RW', a: [0, 0], b: [4, 0], value: 5 }, { t: 'L', id: 'L1', a: [4, 0], b: [8, 0], value: 1e-3 },
        { t: 'C', id: 'C1', a: [8, 0], b: [12, 0], value: 1e-9 }, { t: 'R', id: 'R1', a: [12, 0], b: [12, 6], value: 100 }, { t: 'W', a: [0, 6], b: [12, 6] },
        { t: 'W', a: [12, 0], b: [14, 0] }, { t: 'TERM', at: [14, 0], label: 'Vout' }, { t: 'DOT', at: [12, 0] },
      ],
      analysis: { type: 'ac', from: 30e3, to: 300e3 }, probes: [{ at: [14, 0], name: 'Vout' }],
      adjust: [{ id: 'C1', min: 1e-9, max: 5e-9, step: 10e-12 }, { id: 'R1', min: 1, max: 1000, e12: true }],
      goals: [
        { text: 'Gain at 100 kHz, −1.6 dB or higher', measure: { v: [14, 0] }, stat: 'db', freq: 100e3, min: -1.6 },
        { text: 'Gain at 90 kHz, −10 dB or lower', measure: { v: [14, 0] }, stat: 'db', freq: 90e3, max: -10 },
        { text: 'Gain at 110 kHz, −10 dB or lower', measure: { v: [14, 0] }, stat: 'db', freq: 110e3, max: -10 },
      ],
      solution: { C1: 2.53e-9, R1: 33 } as Record<string, number>,
    },
    numeric({
      id: 'maximum-resistance',
      vars: { l: [470e-6, 1e-3], f: [125e3, 455e3], bw: [5e3, 10e3] },
      prompt: ({ l, f, bw }) => `Design decision: a series resonant filter at ${si(f, 'Hz')} uses ${si(l, 'H')}. Its bandwidth must not be more than ${si(bw, 'Hz')}. What is the largest total series resistance allowed (source, coil wire and capacitor losses together)?`,
      hint: 'Find Q from the bandwidth, then R from Q.',
      answer: ({ l, bw }) => 2 * Math.PI * l * bw,
      unit: 'Ω',
      solution: ({ l, f, bw }) => r`$Q = f_0/BW$ = ${(f / bw).toFixed(1)}. $X_L = 2\pi f_0L$ = ${si(2 * Math.PI * f * l, 'Ω')}. $R = X_L/Q$ = **${si(2 * Math.PI * l * bw, 'Ω')}**. The frequency cancels: $R = 2\pi L\,BW$. A 50 Ω generator ${2 * Math.PI * l * bw < 50 ? 'alone is already too much, so you need a driver with a lower output resistance' : 'leaves only ' + si(2 * Math.PI * l * bw - 50, 'Ω') + ' for the coil'}. Check the AC resistance of the coil at ${si(f, 'Hz')}: it is higher than its DC value.`,
    }),
  ],
} satisfies Lesson

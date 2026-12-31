import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const tan = (pf: number) => Math.tan(Math.acos(pf))

export default {
  id: 'ac-rms',
  title: 'AC, RMS and power factor',
  goal: 'After this you can convert between peak and RMS values, calculate the true current of an AC load, and correct a poor power factor on paper.',
  videos: [
    { id: '3Et8xqC-764', focus: 'Why the RMS value gives the same heat as DC, and where the square root of 2 comes from.' },
    { id: 'r97cKTLoS74', focus: 'Active, reactive and apparent power, the power triangle, and how a capacitor corrects the power factor.' },
    { id: 'PHixK2d_uZU', focus: 'Why cheap meters read non-sine waves wrongly.' },
    { id: '7S-XXNJ5pXg', optional: true, focus: 'A university treatment with worked examples and power drawn over time.' },
  ],
  notes: r`AC voltage changes direction all the time. The **RMS** value is the DC voltage that would heat a resistor equally.

$$V_{rms} = \frac{V_{peak}}{\sqrt{2}} = \frac{V_{pp}}{2\sqrt{2}} \quad\text{(sine only)}$$

"127 V" and "220 V" are RMS values: the peaks are 180 V and 311 V. For a pulse that is $V$ for a fraction $D$ of the time and 0 V for the rest: $V_{rms} = V\sqrt{D}$.

**Three kinds of power**, with $\varphi$ the angle between voltage and current:

| Name | Formula | Unit |
|---|---|---|
| Active $P$ (does work) | $VI\cos\varphi$ | W |
| Reactive $Q$ (moves back and forth) | $VI\sin\varphi$ | var |
| Apparent $S$ (what the wire carries) | $VI$ | VA |

$S^2 = P^2 + Q^2$. The **power factor** is $P/S$; for sine waves it equals $\cos\varphi$. A capacitor $C$ across the line supplies $Q_C = 2\pi f C V^2$ and so cancels the reactive power of a motor. Brazil uses 0.92 as the reference for large consumers.

**Example.** 750 W, 220 V, power factor 0.75: $I$ = 750 / (220 × 0.75) = 4.5 A, not 3.4 A.

Common mistakes: choosing a part by RMS voltage when the *peak* destroys it; using a meter that is not true RMS on pulses or distorted waves. All mains numbers here are for paper only.`,
  exercises: [
    numeric({
      id: 'peak-voltage',
      vars: { v: [12, 24, 127, 220] },
      prompt: ({ v }) => `A sine voltage is given as ${v} V RMS. What is its peak voltage?`,
      hint: 'The peak is larger than the RMS value.',
      answer: ({ v }) => v * Math.SQRT2,
      unit: 'V',
      solution: ({ v }) => r`$V_{peak} = \sqrt{2}\,V_{rms}$ = 1.414 × ${v} V = **${si(v * Math.SQRT2, 'V')}**. Peak to peak it is ${si(2 * v * Math.SQRT2, 'V')}. Insulation, capacitors and semiconductors must survive the peak, plus tolerance and spikes.`,
    }),
    {
      id: 'power-sketch', kind: 'sketch',
      prompt: 'A sine voltage of 10 V **peak**, 60 Hz, is across a 10 Ω resistor. Draw the power in the resistor at each instant, over one full period.',
      x: { label: 'Time', min: 0, max: 1 / 60, unit: 's' }, y: { label: 'Power', min: -6, max: 14, unit: 'W' },
      handles: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => k / 480),
      target: (t) => 10 * Math.sin(2 * Math.PI * 60 * t) ** 2, tolerance: 1,
      hint: 'What is the power when the voltage is −10 V?',
      why: 'Power is voltage squared divided by R, so it is never negative: the resistor also gets hot in the negative half. It has two peaks of 10 W in each period. The average is exactly half, 5 W, and 7.07 V of DC gives the same 5 W. That is the RMS value.',
    },
    {
      id: 'rms-lab', kind: 'lab', lab: 'rms',
      prompt: 'Two equal resistors: one on a waveform, one on DC. Find the DC voltage that gives the same heat for a sine, a triangle and a pulse signal. Discover why the factor is different for each shape, and when a cheap meter reads wrong.',
    },
    numeric({
      id: 'speaker-power',
      vars: { pp: [4, 10, 20], x: [4, 8] },
      prompt: ({ pp, x }) => `Your scope shows a sine wave of ${pp} V peak to peak across an ${x} Ω test resistor. What average power does the resistor turn into heat?`.replace('an 4', 'a 4'),
      hint: 'Convert to RMS before you use the power formula.',
      answer: ({ pp, x }) => pp * pp / 8 / x,
      unit: 'W',
      solution: ({ pp, x }) => r`$V_{rms} = V_{pp}/(2\sqrt{2})$ = ${pp} V / 2.828 = ${si(pp / 2 / Math.SQRT2, 'V')}. $P = V_{rms}^2/R$ = **${si(pp * pp / 8 / x, 'W')}**. With the peak-to-peak value you would get 8 times too much. Some advertisements do this.`,
    }),
    numeric({
      id: 'pwm-rms',
      vars: { v: [5, 12, 24], d: [0.1, 0.25, 0.5] },
      prompt: ({ v, d }) => `A heater is switched fast between 0 V and ${v} V. It is on for ${d * 100} % of the time. What is the RMS voltage?`,
      hint: 'Square first, then average, then take the root.',
      answer: ({ v, d }) => v * Math.sqrt(d),
      unit: 'V',
      solution: ({ v, d }) => r`Mean of the square: ${d} × (${v} V)² = ${si(d * v * v)} V². Root: $V\sqrt{D}$ = ${v} V × ${Math.sqrt(d).toFixed(3)} = **${si(v * Math.sqrt(d), 'V')}**. The average voltage is only ${si(v * d, 'V')}. Heat follows RMS: the heater gets ${d * 100} % of full power.`,
    }),
    numeric({
      id: 'dc-plus-ac',
      vars: { dc: [1.65, 2.5, 5], vp: [1, 1.5, 2] },
      prompt: ({ dc, vp }) => `A signal is a sine wave of ${vp} V peak on top of a steady ${dc} V. What does a true RMS meter show if it measures DC and AC together?`,
      hint: 'Heat adds, voltages do not. Add the squares of the two RMS values.',
      answer: ({ dc, vp }) => Math.sqrt(dc * dc + vp * vp / 2),
      unit: 'V',
      tolerance: 0.01,
      solution: ({ dc, vp }) => r`The mean of the square is $V_{dc}^2 + V_p^2/2$ = ${(dc * dc).toFixed(3)} + ${(vp * vp / 2).toFixed(3)} V² (the mixed term averages to zero). Root: **${si(Math.sqrt(dc * dc + vp * vp / 2), 'V')}**. Many meters remove the DC part on the AC range. They would show only ${si(vp / Math.SQRT2, 'V')}, so check the manual.`,
    }),
    {
      id: 'wrong-meter', kind: 'choice',
      prompt: 'A ±5 V square wave (50 % at +5 V, 50 % at −5 V) feeds two meters on AC volts. The true RMS meter shows 5.0 V. The cheap meter shows 5.55 V. Why?',
      hint: 'The cheap meter does not calculate RMS. It guesses it from another value.',
      options: [
        { text: 'It measures the rectified average and multiplies by 1.11', correct: true, why: 'For a sine wave, RMS is 1.11 times the rectified average, so this trick works. For a square wave both are equal (5 V), and the factor makes the result 11 % too high.' },
        { text: 'It measures the peak and divides by the square root of 2', why: 'That would give 5 V / 1.414 = 3.54 V, not 5.55 V.' },
        { text: 'It loads the circuit less, so it sees a higher voltage', why: 'Most meters have about 10 MΩ. Different loading does not give the same +11 % on every square wave.' },
        { text: 'It includes the DC part, while the other one removes it', why: 'This wave has no DC part: positive and negative halves cancel. The difference must come from the method.' },
      ],
    },
    numeric({
      id: 'motor-current',
      vars: { p: [370, 750], v: [127, 220], pf: [0.6, 0.75] },
      prompt: ({ p, v, pf }) => `On paper: a single-phase motor takes ${p} W of electrical power from ${v} V, with a power factor of ${pf}. What RMS current flows in the cable?`,
      hint: 'The cable carries the apparent power.',
      answer: ({ p, v, pf }) => p / v / pf,
      unit: 'A',
      solution: ({ p, v, pf }) => r`$S = P/\text{PF}$ = ${p} W / ${pf} = ${si(p / pf, 'VA')}. $I = S/V$ = ${si(p / pf, 'VA')} / ${v} V = **${si(p / v / pf, 'A')}**. A heater of the same power needs only ${si(p / v, 'A')}. Cable, switch and breaker must be sized for the larger current.`,
    }),
    {
      id: 'who-uses-energy', kind: 'tap',
      prompt: 'A small AC motor (R1 is its wire resistance, L1 its winding, R2 stands for the work it does) runs with a capacitor C1 across it. Tap every part whose **average** power over a full period is zero.',
      hint: 'Which parts give back in one quarter of the period what they took in the quarter before?',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 9], value: 34, freq: 60 }, { t: 'W', a: [0, 0], b: [10, 0] }, { t: 'W', a: [0, 9], b: [10, 9] }, { t: 'GND', at: [0, 9] },
        { t: 'C', id: 'C1', a: [5, 0], b: [5, 9], value: 150e-6 }, { t: 'R', id: 'R1', a: [10, 0], b: [10, 3], value: 2 }, { t: 'L', id: 'L1', a: [10, 3], b: [10, 6], value: 20e-3 },
        { t: 'R', id: 'R2', a: [10, 6], b: [10, 9], value: 6 }, { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [5, 9] },
      ],
      answer: ['C1', 'L1'],
      why: 'C1 and L1 store energy and return it, twice in every period. This is reactive power. R1 and R2 take energy and never give it back, and the source delivers it.',
      wrong: {
        R1: 'R1 turns energy into heat in both halves of the period.',
        R2: 'R2 stands for mechanical work. This energy leaves the circuit.',
        V1: 'The source gives the average power that R1 and R2 use.',
      },
    },
    {
      id: 'pf-sim', kind: 'build', sim: 'powerfactor1.txt',
      prompt: 'Look at a load that takes current but almost no power. The source has 120 V RMS (170 V peak) at 60 Hz, 50 Ω of line resistance, and a coil of 5 H with 10 Ω.',
      steps: [
        'Calculate 2πfL for the coil. Is the resistance important beside it?',
        'The three scopes at the start show power. Right-click the source and choose View in New Scope: this one shows voltage and current. Which one comes later, and by what part of a period?',
        'Move the pointer along the current curve and read the peak source current.',
        'Add a capacitor of 1.4 µF across the coil and its 10 Ω. (Or open the example "Power Factor Correction".)',
        'Drag Simulation Speed to the right, wait until the picture is steady and read the peak source current again.',
        'Look at the current in the coil itself. Did it change?',
      ],
      checks: [
        {
          ask: 'Peak source current without the capacitor?', unit: 'A', min: 0.085, max: 0.095,
          low: 'About 64 mA is the RMS value. The question is about the peak.',
          high: 'Wait until the first periods are over: the start of a coil on AC can give a higher first peak.',
        },
        {
          ask: 'Peak source current with 1.4 µF, when the picture is steady?', unit: 'A', min: 0, max: 0.01,
          low: 'Give the size without a sign.',
          high: 'If the current grew, the capacitor is in series, not parallel. If it is still falling, wait: half a second of simulated time is needed.',
        },
        {
          ask: 'Peak current in the coil with the capacitor in place?', unit: 'A', min: 0.085, max: 0.095,
          low: 'You are probably reading the source current. Point at the coil itself.',
          high: 'Wait for the steady state, or check the value of the capacitor.',
        },
      ],
      expect: '2πfL = 1885 Ω, far more than 60 Ω, so the current lags by nearly a quarter period (about 4.1 ms). Peak source current: about 90 mA (64 mA RMS). With 1.4 µF it falls below 1 mA after about half a second of simulated time, while the coil still carries about 90 mA peak: now it swings between coil and capacitor, and the line is nearly free. If the current grows instead, the capacitor is in series, not parallel.',
    },
    {
      id: 'correct-the-motor', kind: 'circuit',
      prompt: 'A motor on a safe 24 V RMS source (34 V peak, 60 Hz): RM and LM. RLINE is the cable. Choose C1 so that the cable current is nearly in phase with the voltage. Watch what happens when C1 is too large.',
      hint: 'The capacitor must supply the reactive power of LM. Find the current of the motor first, then its reactive power.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 34, freq: 60 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'RLINE', a: [0, 0], b: [5, 0], value: 0.1 },
        { t: 'C', id: 'C1', a: [5, 0], b: [5, 6], value: 10e-6 }, { t: 'W', a: [5, 0], b: [11, 0] }, { t: 'R', id: 'RM', a: [11, 0], b: [11, 3], value: 8 }, { t: 'L', id: 'LM', a: [11, 3], b: [11, 6], value: 20e-3 },
        { t: 'W', a: [0, 6], b: [11, 6] }, { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [5, 6] },
      ],
      analysis: { type: 'ac', from: 20, to: 200 }, probes: [{ at: [11, 0], name: 'Motor' }],
      adjust: [{ id: 'C1', min: 1e-6, max: 1e-3, e12: true }],
      goals: [
        { text: 'Phase of the cable current at 60 Hz, −10° to +10°', measure: { i: 'RLINE' }, stat: 'deg', freq: 60, min: -10, max: 10 },
        { text: 'Peak cable current, at most 2.4 A (3.1 A without C1)', measure: { i: 'RLINE' }, stat: 'mag', freq: 60, max: 2.4 },
      ],
      solution: { C1: 150e-6 },
    },
    numeric({
      id: 'correction-capacitor',
      vars: { p: [550, 750], v: [127, 220], pf: [0.6, 0.7] },
      prompt: ({ p, v, pf }) => `Design decision, on paper only: a motor takes ${p} W at ${v} V, 60 Hz, power factor ${pf} (current lags). What capacitor across the line brings the power factor to 0.92?`,
      hint: r`$Q = P\tan\varphi$ before and after. The capacitor supplies the difference.`,
      answer: ({ p, v, pf }) => p * (tan(pf) - tan(0.92)) / (2 * Math.PI * 60 * v * v),
      unit: 'F',
      tolerance: 0.03,
      solution: ({ p, v, pf }) => {
        const q = p * (tan(pf) - tan(0.92))
        return r`Before: $\tan\varphi$ = ${tan(pf).toFixed(3)}, so $Q$ = ${si(p * tan(pf), 'var')}. Target: $\tan\varphi$ = 0.426, so $Q$ = ${si(p * tan(0.92), 'var')}. The capacitor supplies ${si(q, 'var')}. $C = Q_C/(2\pi f V^2)$ = ${si(q, 'var')} / (377 × ${v * v}) = **${si(q / (2 * Math.PI * 60 * v * v), 'F')}**. It must be an AC film capacitor for continuous line use, rated ${v === 220 ? '250 V AC or more (peak 311 V)' : '250 V AC (peak 180 V)'}. An electrolytic would explode here.`
      },
    }),
  ],
} satisfies Lesson

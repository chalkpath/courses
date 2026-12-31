import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const srf = (c: number, l: number) => 1 / (2 * Math.PI * Math.sqrt(l * c))
const loop = (mm: number) => 0.5e-9 + 0.8e-9 * mm
/** 100 nF with 1 nH and 20 mΩ, in dB over 1 Ω. */
const zdB = (f: number) => 20 * Math.log10(Math.hypot(0.02, 2 * Math.PI * f * 1e-9 - 1 / (2 * Math.PI * f * 100e-9)))
const count = (v: { f: number; l: number; z: number }) => Math.ceil(2 * Math.PI * v.f * v.l / v.z)
const bulk = (v: { i: number; t: number; dv: number; k: number }) => v.i * v.t / v.dv / v.k

export default {
  id: 'decoupling',
  title: 'Decoupling and power distribution',
  goal: 'After this you can choose and place decoupling capacitors from loop inductance and charge, instead of from folklore.',
  videos: [
    { id: 'BcJ6UdDx1vg', focus: 'What a bypass capacitor does, why each one has inductance, and measurements that test the whiteboard theory.' },
    { id: 'SSpyE9CP97g', focus: 'When the position of the capacitor matters and when it does not: it depends on the stack-up and the package.' },
    { id: 'XumNc480qYo', optional: true, focus: 'How much a wide track and a good via position improve the connection of a capacitor.' },
    { id: 'ARwBwHZESOY', optional: true, focus: 'Eric Bogatin measures boards with and without capacitors, and explains how to estimate the value.' },
  ],
  notes: r`A chip takes its current in short pulses. The regulator is too slow and too far away to supply them. A **decoupling capacitor** is a small local store that delivers the pulse through a short loop.

The loop is: capacitor, trace, supply pin, chip, ground pin, trace, capacitor. Its inductance $L$ in henry sets how fast it can deliver:

$$\Delta V = L\,\frac{\Delta I}{\Delta t}$$

Every real capacitor is a C in series with an L. Below the **self-resonant frequency** $f_0 = 1/(2\pi\sqrt{LC})$ it acts as a capacitor. Above it, it acts as an inductor, and its value in farad no longer matters.

| Piece | Typical inductance |
|---|---|
| 0402 or 0603 ceramic, body | 0.3 to 0.6 nH |
| Trace far from a plane | 0.8 nH per mm |
| Short via pair to a near plane | 0.5 to 1 nH |

### Rules that follow
1. Make the loop small: short, wide connections, with vias at the capacitor pads.
2. **Two layers, no planes:** place the capacitor right at the pin.
3. **Planes that are close together:** the vias matter more than a few millimetres of distance.
4. Use one 100 nF per supply pin, plus bulk capacitance (1 to 47 µF) for the slower part, $C = I\,\Delta t/\Delta V$.

**Folklore:** "add 10 nF and 1 nF for the high frequencies". In the same package they have the same inductance, so they add little, and they can create a new resonance.`,
  schematic: [
    { t: 'V', a: [0, 0], b: [0, 4], label: '3.3 V' },
    { t: 'L', a: [0, 0], b: [4, 0], label: 'trace L' },
    { t: 'W', a: [4, 0], b: [10, 0] }, { t: 'DOT', at: [4, 0] },
    { t: 'L', a: [4, 0], b: [4, 2], label: 'loop L' }, { t: 'C', a: [4, 2], b: [4, 4], label: '100 nF' },
    { t: 'I', a: [10, 0], b: [10, 4], label: 'chip pulses' },
    { t: 'W', a: [0, 4], b: [10, 4] }, { t: 'DOT', at: [4, 4] }, { t: 'GND', at: [4, 4] },
  ],
  exercises: [
    numeric({
      id: 'target-impedance', reps: 3,
      hint: 'It is Ohm\'s law: an allowed change of voltage, caused by a change of current.',
      vars: { v: [1.2, 1.8, 3.3], p: [3, 5], i: [0.2, 0.5, 1, 2] },
      prompt: v => r`A chip runs from ${si(v.v, 'V')} and its supply may move by ${v.p} %. Its current jumps by ${si(v.i, 'A')}. How low must the impedance of the supply be, as the chip sees it? This is called the *target impedance*.`,
      answer: v => v.v * v.p / 100 / v.i,
      unit: 'Ω',
      tolerance: 0.03,
      solution: v => r`Allowed change: ${v.p} % of ${si(v.v, 'V')} = ${si(v.v * v.p / 100, 'V')}

$Z = \Delta V/\Delta I$ = ${si(v.v * v.p / 100, 'V')} / ${si(v.i, 'A')} = **${si(v.v * v.p / 100 / v.i, 'Ω')}**

The supply must stay below this value at every frequency that the current contains. The regulator does it at low frequency, the large capacitors in the middle, and the small ones with short loops at the top.`,
    }),
    {
      id: 'missing-cap', kind: 'tap',
      prompt: 'Review this schematic. Each current source is the supply pin of a chip and takes short pulses. The rule is one 100 nF **directly on the net** of each supply pin. C1, C2 and C3 are 100 nF, C4 is 10 µF, and L1 is a filter in the supply of U3. Which chip breaks the rule?',
      parts: [
        { t: 'TERM', at: [0, 0], label: '3.3 V' }, { t: 'W', a: [0, 0], b: [14, 0] }, { t: 'CP', id: 'C4', a: [2, 0], b: [2, 4], label: 'C4' },
        { t: 'C', id: 'C1', a: [5, 0], b: [5, 4], label: 'C1' }, { t: 'I', id: 'U1', a: [8, 0], b: [8, 4], label: 'U1' },
        { t: 'C', id: 'C2', a: [11, 0], b: [11, 4], label: 'C2' }, { t: 'I', id: 'U2', a: [14, 0], b: [14, 4], label: 'U2' },
        { t: 'W', a: [14, 0], b: [17, 0] }, { t: 'C', id: 'C3', a: [17, 0], b: [17, 4], label: 'C3' },
        { t: 'L', id: 'L1', a: [17, 0], b: [21, 0], label: 'L1' }, { t: 'I', id: 'U3', a: [21, 0], b: [21, 4], label: 'U3' },
        { t: 'W', a: [2, 4], b: [21, 4] }, { t: 'GND', at: [2, 4] },
        ...[2, 5, 8, 11, 14, 17].flatMap((x): { t: 'DOT'; at: [number, number] }[] => [{ t: 'DOT', at: [x, 0] }, ...(x > 2 ? [{ t: 'DOT' as const, at: [x, 4] as [number, number] }] : [])]),
      ],
      answer: ['U3'],
      hint: 'There are three capacitors of 100 nF for three chips. Follow the net of each supply pin.',
      why: 'C3 stands near U3, but it is on the wrong side of L1. A fast pulse of U3 must come through the inductor, and an inductor is made to stop exactly that. U3 needs its own 100 nF between L1 and its pin. C3 may stay.',
      wrong: { U1: 'C1 is on the same net as U1. The layout must still place it close.', U2: 'C2 is on the same net as U2.', L1: 'The inductor is not wrong. Ask what stands between it and the chip.', C4: 'C4 is the bulk capacitor for the whole rail.' },
    },
    numeric({
      id: 'self-resonance', reps: 3,
      hint: 'It is the ordinary LC resonance formula. Keep the powers of ten in order.',
      vars: { c: [100e-9, 220e-9, 1e-6, 4.7e-6, 10e-6], l: [0.8e-9, 1e-9, 1.5e-9, 2e-9] },
      prompt: v => r`A ${si(v.c, 'F')} ceramic capacitor is mounted with a total loop inductance of ${si(v.l, 'H')}. At which frequency does it stop acting as a capacitor?`,
      answer: v => srf(v.c, v.l),
      unit: 'Hz',
      tolerance: 0.03,
      solution: v => r`$f_0 = \dfrac{1}{2\pi\sqrt{LC}}$, with $LC$ = ${si(v.l, 'H')} × ${si(v.c, 'F')} = ${(v.l * v.c).toExponential(2)} s²

The square root is ${Math.sqrt(v.l * v.c).toExponential(2)} s, so $f_0$ = **${si(srf(v.c, v.l), 'Hz')}**

This is the frequency of its lowest impedance. The capacitor still helps above it, as long as $2\pi f L$ is small enough.`,
    }),
    {
      id: 'impedance-sketch', kind: 'sketch',
      prompt: r`A 100 nF capacitor is mounted with a loop of 1 nH. Its own resistance (ESR) is 20 mΩ. Draw its impedance against frequency. The scale is in dB over 1 Ω: 0 dB is 1 Ω, −20 dB is 0.1 Ω, +20 dB is 10 Ω. Its resonance is at 16 MHz.`,
      x: { label: 'Frequency', min: 1e5, max: 1e9, log: true, unit: 'Hz' }, y: { label: 'Impedance over 1 Ω', min: -45, max: 35, unit: 'dB' },
      handles: [1e5, 1e6, 15.9e6, 1e8, 1e9], target: zdB, tolerance: 4,
      given: [{ label: '1 Ω', f: () => 0 }],
      hint: 'Calculate 1/(2πfC) at 1 MHz, the ESR at resonance, and 2πfL at 1 GHz. Then turn them into dB.',
      why: 'On the left it is a capacitor: 16 Ω at 100 kHz, 1.6 Ω at 1 MHz, 20 dB less for each decade. At 16 MHz both effects cancel and only the ESR of 20 mΩ is left, which is −34 dB. On the right it is an inductor: 0.6 Ω at 100 MHz and 6 Ω at 1 GHz. More capacitance moves only the left side. A shorter loop moves the right side.',
    },
    numeric({
      id: 'above-resonance',
      hint: 'Far above resonance only one of the two parts of a real capacitor still counts.',
      vars: { l: [1e-9, 2e-9], f: [100e6, 200e6] },
      prompt: v => r`Two capacitors, 100 nF and 1 µF, sit in the same package on the same pads, each with a loop of ${si(v.l, 'H')}. What is the impedance (magnitude) of **either one** at ${si(v.f, 'Hz')}? Ignore its capacitance.`,
      answer: v => 2 * Math.PI * v.f * v.l,
      unit: 'Ω',
      tolerance: 0.03,
      solution: v => r`$|Z| = 2\pi f L$ = 6.283 × ${si(v.f, 'Hz')} × ${si(v.l, 'H')} = **${si(2 * Math.PI * v.f * v.l, 'Ω')}**

The capacitive part of the 100 nF is only ${si(1 / (2 * Math.PI * v.f * 100e-9), 'Ω')} here, so the value makes almost no difference. To get a lower impedance you need less inductance: a shorter loop, or more capacitors in parallel.`,
    }),
    numeric({
      id: 'trace-droop',
      hint: 'Add the inductance of the body and of the whole trace loop, then use V = L ΔI/Δt.',
      vars: { mm: [2, 5, 15], i: [0.05, 0.1] },
      prompt: v => r`On a two-layer board without planes, the capacitor body has 0.5 nH, and the traces between capacitor and chip add ${v.mm} mm of loop at 0.8 nH per mm. The chip changes its current by ${si(v.i, 'A')} in 2 ns. How far does the voltage at the chip dip because of this loop?`,
      answer: v => loop(v.mm) * v.i / 2e-9,
      unit: 'V',
      tolerance: 0.03,
      solution: v => r`$L$ = 0.5 nH + ${v.mm} × 0.8 nH = ${si(loop(v.mm), 'H')}

$\Delta V = L\,\Delta I/\Delta t$ = ${si(loop(v.mm), 'H')} × ${si(v.i, 'A')} / 2 ns = **${si(loop(v.mm) * v.i / 2e-9, 'V')}**

${loop(v.mm) * v.i / 2e-9 > 0.165 ? 'That is more than 5 % of 3.3 V, so the chip can fail with a "correct" 100 nF on the schematic.' : 'That is less than 5 % of 3.3 V, so this placement is good enough.'} The value of the capacitor never appeared in the calculation.`,
    }),
    {
      id: 'decoupling-lab', kind: 'lab', lab: 'decoupling',
      prompt: 'Place up to four capacitors around a chip and keep its supply below 100 mΩ. Discover which end of the frequency range the value of a capacitor changes, which end the distance changes, and where a peak appears between two capacitors that do not fit together.',
    },
    {
      id: 'which-placement', kind: 'choice',
      prompt: 'Four-layer board. Ground and 3.3 V planes lie close together, right below the chip. All pins connect to the planes through vias. Which capacitor position is best?',
      hint: 'Compare the length of thin copper in each loop, not the distance on the ruler.',
      options: [
        { text: '5 mm from the pin, with the vias directly beside its own pads', correct: true, why: 'The planes connect the capacitor to the chip with very little inductance. The dangerous part is thin trace, and here there is almost none.' },
        { text: '1 mm from the pin, joined to its vias by 6 mm of thin trace', why: 'It looks close on the screen, but the thin trace adds about 5 nH. The short distance does not repair that.' },
        { text: '20 mm from the pin, but with ten times more capacitance', why: 'More farads do not lower the inductance. The current must also spread through a longer piece of the planes.' },
        { text: '2 mm from the pin, sharing one ground via with two others', why: 'The shared via carries the pulses of all three parts, so each one lifts the ground of the others. Give each pad its own via.' },
      ],
    },
    {
      id: 'loop-and-value', kind: 'circuit',
      prompt: 'The source V1 sends a small alternating current of 1 mA through R1 into the supply pin. So **1 mV at the pin means an impedance of 1 Ω**. C1 is the decoupling capacitor, L1 is the inductance of its loop and R2 is its ESR. Reach the target at both frequencies. In this package, 1 µF is the largest value you can buy.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 9], value: 1, freq: 1e6 }, { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], value: 1000 }, { t: 'W', a: [4, 0], b: [10, 0] }, { t: 'TERM', at: [10, 0], label: 'supply pin' },
        { t: 'L', id: 'L1', a: [6, 0], b: [6, 3], value: 5e-9 }, { t: 'DOT', at: [6, 0] }, { t: 'C', id: 'C1', a: [6, 3], b: [6, 6], value: 100e-9 }, { t: 'R', id: 'R2', a: [6, 6], b: [6, 9], value: 0.02 },
        { t: 'W', a: [0, 9], b: [6, 9] }, { t: 'GND', at: [6, 9] },
      ],
      analysis: { type: 'ac', from: 1e5, to: 1e9 }, probes: [{ at: [10, 0], name: 'pin' }],
      adjust: [{ id: 'C1', min: 10e-9, max: 1e-6, e12: true }, { id: 'L1', min: 0.5e-9, max: 10e-9, step: 0.1e-9 }],
      goals: [
        { text: 'At 1 MHz: at most 0.2 mV, so 0.2 Ω', measure: { v: [10, 0] }, stat: 'mag', freq: 1e6, max: 0.0002 },
        { text: 'At 50 MHz: at most 0.4 mV, so 0.4 Ω', measure: { v: [10, 0] }, stat: 'mag', freq: 50e6, max: 0.0004 },
      ],
      solution: { C1: 1e-6, L1: 1e-9 },
      hint: 'One of the two parts decides below the resonance, and the other one above it.',
    },
    {
      id: 'three-values', kind: 'choice',
      prompt: 'An old application note puts 100 nF, 10 nF and 1 nF in parallel at each pin, all in 0603. Your colleague asks for three 100 nF instead. Who is right for a modern board?',
      options: [
        { text: 'The colleague: equal parts share the inductance without new peaks', correct: true, why: 'Three equal parts give a third of the inductance and three times the charge. With different values, one part is already inductive while the next is still capacitive, and between their resonances the impedance can rise to a peak.' },
        { text: 'The note: the 1 nF is faster, because it holds less charge to move', why: 'Speed comes from the loop inductance. In the same package it is about equal for all three.' },
        { text: 'The note: each value removes the noise at one exact frequency', why: 'A supply current pulse contains a wide range of frequencies. You want a low impedance over the whole range, without peaks between narrow dips.' },
        { text: 'Neither: one 300 nF part does the same job with fewer vias', why: 'The charge would be equal, but one part has one loop, so the inductance is about three times that of three separate parts.' },
      ],
    },
    numeric({
      id: 'how-many',
      hint: 'Find the impedance of one capacitor first. Equal inductors in parallel divide their inductance.',
      vars: { f: [50e6, 100e6], l: [1e-9, 1.5e-9], z: [0.1, 0.2, 0.3] },
      prompt: v => r`The supply of a processor must stay below ${si(v.z, 'Ω')} at ${si(v.f, 'Hz')}. Each 100 nF capacitor, with its vias, has ${si(v.l, 'H')}. All of them sit on close planes, so they work in parallel. How many do you need, at least? Ignore their capacitance.`,
      answer: count,
      unit: '',
      tolerance: 0,
      solution: v => r`One capacitor: $2\pi f L$ = ${si(2 * Math.PI * v.f * v.l, 'Ω')}

Number: ${si(2 * Math.PI * v.f * v.l, 'Ω')} / ${si(v.z, 'Ω')} = ${(2 * Math.PI * v.f * v.l / v.z).toFixed(2)}, so **${count(v)} capacitors**.

If the vias of each one were shorter, fewer would be enough. This is why large chips have a whole field of equal capacitors, and why their data gives a number and a position, not only a total in farad.`,
    }),
    numeric({
      id: 'bulk-choice',
      hint: 'First find the charge the load takes while the regulator is still asleep. Then allow for the capacitance lost at DC voltage.',
      vars: { i: [0.2, 0.5], t: [10e-6, 20e-6], dv: [0.05, 0.1], k: [0.4, 0.6] },
      prompt: v => r`A radio module takes a step of ${si(v.i, 'A')}. The regulator needs ${si(v.t, 's')} to react. The rail may dip by ${si(v.dv, 'V')}. At the rail voltage, your ceramic capacitors keep only ${v.k * 100} % of the printed value. How much **printed** capacitance do you put on the BOM, at least?`,
      answer: bulk,
      unit: 'F',
      tolerance: 0.03,
      solution: v => r`Charge needed: $Q = I\,\Delta t$ = ${si(v.i, 'A')} × ${si(v.t, 's')} = ${si(v.i * v.t, 'C')}

Real capacitance: $C = Q/\Delta V$ = ${si(v.i * v.t, 'C')} / ${si(v.dv, 'V')} = ${si(v.i * v.t / v.dv, 'F')}

Printed value: ${si(v.i * v.t / v.dv, 'F')} / ${v.k} = **${si(bulk(v), 'F')}**

Round up to standard parts. Check the maximum output capacitance of the regulator too, because too much can make it unstable or trip it at start-up.`,
    }),
    {
      id: 'simsurfing', kind: 'build',
      prompt: 'See the two facts of this lesson on real parts, with the free SimSurfing tool from Murata (link in the resources).',
      steps: [
        'Open SimSurfing and choose multilayer ceramic capacitors.',
        'Plot the impedance |Z| of a 100 nF X7R 0402 and a 1 µF X7R 0603 on the same axes. Note the frequency of each minimum.',
        'Compare the two curves at 200 MHz.',
        'Take a 10 µF, 6.3 V, X5R part in 0603 and plot its capacitance against DC bias. Read it at 0 V, 3.3 V and 5 V.',
        'Do the same for a 10 µF, 16 V or 25 V part in 1206.',
        'Write the real capacitance of each bulk capacitor on your own schematic.',
      ],
      checks: [
        { ask: 'At which frequency is the impedance of the 100 nF, 0402 part lowest?', unit: 'Hz', min: 15e6, max: 50e6, low: 'This is where a 1 µF or 10 µF part has its minimum. Check the value of the part.', high: 'This looks like a part of 10 nF or less. Check the value.' },
        { ask: 'At which frequency is the impedance of the 1 µF, 0603 part lowest?', unit: 'Hz', min: 5e6, max: 18e6, low: 'This is where a 10 µF part has its minimum. Check the value.', high: 'This is where a 100 nF part has its minimum. Did you read the other curve?' },
        { ask: 'How much capacitance is left in the small 10 µF, 6.3 V part at 5 V?', unit: 'F', min: 1e-6, max: 6e-6, low: 'Check that the axis shows µF and not the change in percent, and that the part is a 10 µF one.', high: 'Check that you read at 5 V DC, and that the part is the 0603 one with 6.3 V.' },
        {
          ask: 'What do the curves of the 100 nF and the 1 µF part do at 200 MHz?', options: [
            { text: 'They are close together', correct: true, why: 'Only the inductance is left, and both bodies have about the same.' },
            { text: 'The 1 µF curve is ten times lower', why: 'This is true at 1 MHz. At 200 MHz the value no longer counts. Read the right end of the plot.' },
            { text: 'The 100 nF curve is ten times lower', why: 'A smaller value does not make a capacitor much faster. Check that both curves use the same axis.' },
          ],
        },
      ],
      expect: 'The 100 nF part has its minimum somewhere around 20 to 40 MHz and the 1 µF part around 7 to 15 MHz. At 200 MHz the curves are close together, although the values differ by ten times: only inductance is left. The small 10 µF part commonly keeps less than half of its value at 5 V, and the large one keeps clearly more. If your minimum is ten times lower than this, check that you did not choose a 10 µF part. The tool shows the part alone, so your board always adds its own loop inductance.',
    },
  ],
} satisfies Lesson

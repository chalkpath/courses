import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'oscillators',
  title: 'Oscillators and the 555 timer',
  goal: 'After this you can make a square wave, a timed pulse or a sine wave, and choose the right kind of clock for a job.',
  videos: [
    { id: 'gbUXbaxvX94', focus: 'How a Wien bridge oscillator works and how to design one.' },
    { id: 'i0SNb__dkYI', focus: 'What is inside a 555 and how its parts work together.' },
    { id: 'iJYm_BGqa1A', focus: 'The astable 555 circuit with the derivation of its timing formulas.' },
    { id: 'kjOAkHqlQw0', focus: 'When to replace a crystal circuit by a ready-made oscillator module.', optional: true },
    { id: 'YzcKQWwkzWs', focus: 'How a quartz crystal sets the frequency of an oscillator.', optional: true },
  ],
  notes: r`
An oscillator is an amplifier that feeds itself. A steady sine needs a loop with a gain of exactly 1 and a total phase shift of 0° (or 360°) at one frequency. This is the **Barkhausen condition**. A little more than 1 is needed to start. Something must then reduce the gain, or the wave clips.

**Wien bridge (sine).** With equal $R$ (Ω) and $C$ (F): $f = 1/(2\pi RC)$. The amplifier gain must be 3.

**Relaxation oscillators (square).** A capacitor charges to one threshold, then discharges to another. The **555** does this between 1/3 and 2/3 of its supply. *Astable* means it never rests:

$$f \approx \frac{1.44}{(R_A + 2R_B)\,C} \qquad \text{duty} = \frac{R_A + R_B}{R_A + 2R_B}$$

*Monostable* gives one pulse of $t = 1.1\,R\,C$ (s) after each trigger. The supply voltage cancels out in both formulas.

The duty cycle (share of time high) is always above 50 %. A diode across $R_B$ lets you go lower.

**Crystal.** A piece of quartz vibrates at a very exact frequency. It needs two load capacitors. With stray capacitance $C_s$ (3 to 5 pF):

$$C = 2\,(C_L - C_s)$$

$C_L$ comes from the crystal datasheet.

| Kind | Typical error |
|---|---|
| 555 or RC | 2 to 10 %, mostly from the capacitor |
| Crystal | 0.002 to 0.01 % (20 to 100 ppm) |

**Common mistake:** no 100 nF at the 555 supply pins. It draws a strong current pulse at each output change.`,
  schematic: [
    { t: 'VCC', at: [3, 0], label: '5 V' },
    { t: 'R', a: [3, 0], b: [3, 4], label: 'RA' },
    { t: 'DOT', at: [3, 4] },
    { t: 'W', a: [3, 4], b: [7, 4] },
    { t: 'TERM', at: [7, 4], label: '555 pin 7 (DISCH)' },
    { t: 'R', a: [3, 4], b: [3, 8], label: 'RB' },
    { t: 'DOT', at: [3, 8] },
    { t: 'W', a: [3, 8], b: [7, 8] },
    { t: 'TERM', at: [7, 8], label: '555 pins 2 and 6' },
    { t: 'C', a: [3, 8], b: [3, 12], label: 'C' },
    { t: 'GND', at: [3, 12] },
  ],
  exercises: [
    {
      id: 'tap-discharge',
      kind: 'tap',
      prompt: 'In the astable 555 circuit, click the resistor that carries current both while the capacitor **charges** and while it **discharges**.',
      parts: [
        { t: 'VCC', at: [3, 0], label: '5 V' }, { t: 'R', a: [3, 0], b: [3, 4], id: 'RA', value: 10e3 }, { t: 'DOT', at: [3, 4] },
        { t: 'W', a: [3, 4], b: [7, 4] }, { t: 'TERM', at: [7, 4], label: '555 pin 7 (DISCH)' }, { t: 'R', a: [3, 4], b: [3, 8], id: 'RB', value: 68e3 }, { t: 'DOT', at: [3, 8] },
        { t: 'W', a: [3, 8], b: [7, 8] }, { t: 'TERM', at: [7, 8], label: '555 pins 2 and 6' }, { t: 'C', a: [3, 8], b: [3, 12], id: 'C1', value: 10e-6 }, { t: 'GND', at: [3, 12] },
      ],
      answer: ['RB'],
      why: 'The capacitor charges through RA and RB. To discharge, pin 7 connects the point between them to ground, so the current flows through RB only. That is why RB counts twice in the formula.',
      wrong: {
        RA: 'While the capacitor discharges, RA carries current from the supply straight into pin 7. It does not come from the capacitor.',
        C1: 'C1 is the part that is charged. The question asks for the resistor in its path.',
      },
    },
    {
      id: 'sketch-555-capacitor',
      kind: 'sketch',
      prompt: r`An astable 555 on 9 V has $R_A$ = $R_B$ = 10 kΩ and C = 100 nF. Draw the **capacitor voltage** over two cycles. It starts at the lower threshold and begins to rise. Charging takes 1.39 ms, discharging 0.69 ms.`,
      x: { label: 'Time', min: 0, max: 4.2e-3, unit: 's' },
      y: { label: 'Capacitor voltage', min: 0, max: 9, unit: 'V' },
      handles: [0, 0.69e-3, 1.39e-3, 1.73e-3, 2.08e-3, 2.77e-3, 3.47e-3, 4.16e-3],
      target: (t) => {
        const [up, cycle] = [2e-3 * Math.LN2, 3e-3 * Math.LN2]
        const u = t % cycle
        return u < up ? 9 - 6 * Math.exp(-u / 2e-3) : 6 * Math.exp(-(u - up) / 1e-3)
      },
      tolerance: 0.5,
      hint: 'Between which two fractions of the supply does the capacitor move?',
      why: 'The capacitor moves between 3 V and 6 V, one third and two thirds of 9 V. It never reaches 0 V or 9 V. The rise takes longer, because it goes through both resistors.',
    },
    numeric({
      id: 'astable-frequency',
      reps: 3,
      vars: { ra: [4.7e3, 10e3, 22e3], rb: [47e3, 100e3], c: [10e-9, 100e-9] },
      prompt: (v) => r`An astable 555 has $R_A$ = ${si(v.ra, 'Ω')}, $R_B$ = ${si(v.rb, 'Ω')} and C = ${si(v.c, 'F')}. What is its **frequency**?`,
      answer: (v) => 1.44 / ((v.ra + 2 * v.rb) * v.c),
      unit: 'Hz',
      hint: 'One of the two resistors is used for charging and for discharging.',
      solution: (v) => r`$R_A$ + 2 $R_B$ = ${si(v.ra, 'Ω')} + ${si(2 * v.rb, 'Ω')} = ${si(v.ra + 2 * v.rb, 'Ω', 4)}.

f = 1.44 / (${si(v.ra + 2 * v.rb, 'Ω', 4)} × ${si(v.c, 'F')}) = **${si(1.44 / ((v.ra + 2 * v.rb) * v.c), 'Hz')}**.

The duty cycle is ($R_A$ + $R_B$) / ($R_A$ + 2 $R_B$) = ${si((100 * (v.ra + v.rb)) / (v.ra + 2 * v.rb))} %, close to one half because $R_B$ is much larger.`,
    }),
    {
      id: 'timing-monostable',
      kind: 'grid',
      look: 'timing',
      prompt: 'A monostable 555 makes a pulse that is 4 columns long. The first row shows when a trigger comes. While the pulse runs, a 555 **ignores** new triggers. Draw the output. It starts at 0 and answers in the same column as the trigger.',
      rows: [{ label: 'trigger', given: '0101000000100000' }, { label: 'output', answer: '0111100000111100' }],
      hint: 'Is the second trigger inside a pulse?',
      why: 'The first trigger starts the capacitor. The second one comes while it is still charging, so nothing changes: the pulse does not get longer. After the pulse the next trigger works again.',
    },
    {
      id: 'tune-pulse',
      kind: 'circuit',
      prompt: 'This is the timing part of a monostable 555 on 5 V. The trigger comes at 0 s, with an empty capacitor. The pulse ends when the capacitor reaches 2/3 of the supply. Make this happen after **2 seconds**, with a charging current of at most 0.1 mA.',
      analysis: { type: 'transient', stop: 2 },
      parts: [
        { t: 'VCC', at: [2, 0], value: 5, label: '5 V' }, { t: 'R', a: [2, 0], b: [2, 4], id: 'R1', value: 10e3 }, { t: 'DOT', at: [2, 4] },
        { t: 'CP', a: [2, 4], b: [2, 8], id: 'C1', value: 10e-6 }, { t: 'GND', at: [2, 8] }, { t: 'W', a: [2, 4], b: [6, 4] }, { t: 'TERM', at: [6, 4], label: '555 pins 6 and 7' },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 220e3, e12: true }, { id: 'C1', min: 1e-6, max: 100e-6, e12: true }],
      probes: [{ at: [6, 4], name: 'capacitor' }],
      goals: [
        { text: 'After 2 s the capacitor is at 3.2 V to 3.45 V', measure: { v: [6, 4] }, stat: 'last', min: 3.2, max: 3.45 },
        { text: 'The current never exceeds 0.1 mA', measure: { i: 'R1' }, stat: 'max', max: 100e-6 },
      ],
      solution: { R1: 56e3, C1: 33e-6 },
      hint: 'When is the current highest, and what is the voltage across the resistor then? That gives the smallest resistor.',
    },
    numeric({
      id: 'pulse-resistor',
      vars: { t: [0.5, 2, 5], c: [10e-6, 47e-6] },
      prompt: (v) => r`A button must switch on a light for ${si(v.t, 's')} with a monostable 555. You have a ${si(v.c, 'F')} capacitor. Which **resistor** do you need?`,
      answer: (v) => v.t / (1.1 * v.c),
      unit: 'Ω',
      hint: 'Solve the pulse formula for R.',
      solution: (v) => r`R = t / (1.1 C) = ${si(v.t, 's')} / (1.1 × ${si(v.c, 'F')}) = **${si(v.t / (1.1 * v.c), 'Ω')}**.

An electrolytic capacitor may be off by 20 %, and so is the time. If that matters, add a trimmer or use a microcontroller.`,
    }),
    {
      id: 'wien-clips',
      kind: 'choice',
      prompt: 'You build a Wien bridge oscillator with fixed resistors that give a gain of 3.3. It starts at once, but the output looks like a sine with flat tops and bottoms. What do you change?',
      options: [
        { text: 'Add a part that lowers the gain to 3 as the wave grows', correct: true, why: 'The loop needs a little more than 3 to start and exactly 3 to run. A small lamp or two diodes in the feedback path do this.' },
        { text: 'Lower the fixed gain to 2.9, so that it can never clip', why: 'Below 3, each round trip makes the wave smaller. It would not start, or it would die out.' },
        { text: 'Raise the supply, so that the wave has more headroom', why: 'With a loop gain above 1 the wave keeps growing until it reaches the new limit. It would clip there.' },
        { text: 'Use smaller capacitors, so that the wave is not flattened', why: 'The capacitors set the frequency. The flat tops come from the amplifier reaching its supply.' },
      ],
      hint: 'With a gain above 3, what is the only thing that stops the wave from growing?',
    },
    {
      id: 'tune-wien',
      kind: 'circuit',
      prompt: 'A Wien bridge with two diodes that hold the amplitude. For a tiny wave the diodes do nothing, and R4 and R5 both count. For a large wave they bridge R5. Choose R4 so that the oscillator **starts**, but does not reach the supply (±12 V, the output stops at 10.5 V).',
      analysis: { type: 'transient', stop: 0.03, from: 0.025 },
      parts: [
        { t: 'GND', at: [2, 4] }, { t: 'R', a: [6, 4], b: [2, 4], id: 'R3', value: 10e3 }, { t: 'DOT', at: [6, 4] }, { t: 'W', a: [6, 4], b: [7, 4] }, { t: 'W', a: [6, 1], b: [6, 4] },
        { t: 'R', a: [6, 1], b: [10, 1], id: 'R4', value: 33e3 }, { t: 'DOT', at: [10, 1] }, { t: 'R', a: [10, 1], b: [14, 1], id: 'R5', value: 10e3 }, { t: 'DOT', at: [14, 1] },
        { t: 'W', a: [10, -3], b: [10, 1] }, { t: 'W', a: [14, -3], b: [14, 1] }, { t: 'DOT', at: [10, -1] }, { t: 'DOT', at: [14, -1] },
        { t: 'D', a: [10, -1], b: [14, -1], id: 'D1', value: 0.7, label: 'D1' }, { t: 'D', a: [14, -3], b: [10, -3], id: 'D2', value: 0.7, label: 'D2' },
        { t: 'OPAMP', at: [10, 5], id: 'U1', label: 'U1', rails: [-10.5, 10.5] }, { t: 'W', a: [10, 5], b: [16, 5] }, { t: 'W', a: [14, 1], b: [14, 8] }, { t: 'DOT', at: [14, 5] }, { t: 'TERM', at: [16, 5], label: 'Vout' },
        { t: 'C', a: [14, 8], b: [11, 8], id: 'C1', value: 10e-9 }, { t: 'R', a: [11, 8], b: [7, 8], id: 'R1', value: 10e3 }, { t: 'W', a: [7, 6], b: [7, 8] }, { t: 'DOT', at: [7, 8] },
        { t: 'R', a: [7, 8], b: [7, 11], id: 'R2', value: 10e3 }, { t: 'GND', at: [7, 11] }, { t: 'W', a: [4, 8], b: [7, 8] }, { t: 'C', a: [4, 8], b: [4, 11], id: 'C2', value: 10e-9 }, { t: 'GND', at: [4, 11] },
      ],
      adjust: [{ id: 'R4', min: 10e3, max: 47e3, e12: true }],
      probes: [{ at: [16, 5], name: 'Vout' }],
      goals: [
        { text: 'It oscillates: at least 5 V peak to peak', measure: { v: [16, 5] }, stat: 'pp', min: 5 },
        { text: 'It does not clip: the peak stays below 9.5 V', measure: { v: [16, 5] }, stat: 'max', max: 9.5 },
      ],
      solution: { R4: 15e3 },
      hint: 'The gain must be above 3 with R4 and R5 together, and below 3 with R4 alone.',
    },
    numeric({
      id: 'clock-error',
      vars: { ppm: [5, 20, 50, 100], days: [1, 30, 365] },
      prompt: (v) => r`A clock counts the cycles of a crystal that is ${v.ppm} ppm too fast (ppm means parts per million). By how many **seconds** is the clock wrong after ${v.days === 1 ? '1 day' : `${v.days} days`}?`,
      answer: (v) => v.ppm * 1e-6 * v.days * 86400,
      unit: 's',
      hint: 'How many seconds does a day have? The error is a fixed fraction of the time.',
      solution: (v) => r`${v.days} × 86 400 s = ${v.days * 86400} s.

${v.days * 86400} s × ${v.ppm} / 1 000 000 = **${si(v.ppm * 1e-6 * v.days * 86400, 's')}**.

A 555 with an error of 2 % would be wrong by almost half an hour every day.`,
    }),
    numeric({
      id: 'crystal-capacitors',
      vars: { cl: [12e-12, 18e-12, 20e-12], cs: [3e-12, 5e-12] },
      prompt: (v) => r`A 16 MHz crystal is specified for a load capacitance of ${si(v.cl, 'F')}. The board and the chip pins add about ${si(v.cs, 'F')} of stray capacitance. Which value should **each of the two capacitors** have?`,
      answer: (v) => 2 * (v.cl - v.cs),
      unit: 'F',
      hint: 'The crystal sees the two capacitors in series, plus the stray capacitance.',
      solution: (v) => r`The capacitors must provide ${si(v.cl, 'F')} − ${si(v.cs, 'F')} = ${si(v.cl - v.cs, 'F')} together.

Two equal capacitors in series give half of one. So each is 2 × ${si(v.cl - v.cs, 'F')} = **${si(2 * (v.cl - v.cs), 'F')}**. Take the nearest C0G value.

Wrong values move the frequency by some parts per million. Much too large values can keep the crystal from starting.`,
    }),
    {
      id: 'low-duty',
      kind: 'choice',
      prompt: r`You need short flashes: high for 10 % of the time. In the standard astable 555 circuit you try $R_A$ = 1 kΩ and $R_B$ = 100 kΩ, but the output is high for half of the time. What gives 10 %?`,
      options: [
        { text: 'A diode across $R_B$, and $R_A$ much smaller than $R_B$', correct: true, why: 'The capacitor then charges only through $R_A$ and the diode, and discharges through $R_B$. The two times are independent.' },
        { text: 'The same circuit, but with $R_A$ much larger than $R_B$', why: 'Then charging takes much longer than discharging. The output is high almost all of the time.' },
        { text: 'The same circuit, but with a ten times smaller C', why: 'Both times shrink by the same factor. The frequency rises and the duty cycle stays.' },
        { text: 'The same circuit, but with a lower supply voltage', why: 'Both thresholds follow the supply. The times, and so the duty cycle, do not change.' },
      ],
      hint: 'The capacitor charges through both resistors but discharges through one. How can you make them separate?',
    },
    {
      id: 'blink-555',
      kind: 'build',
      prompt: 'Build an astable NE555 that blinks an LED, and check the two thresholds.',
      steps: [
        'Supply 5 V to pins 8 and 4, ground to pin 1, and 100 nF directly between pins 8 and 1. Put 10 nF from pin 5 to ground.',
        'Connect 10 kΩ from 5 V to pin 7, 68 kΩ from pin 7 to pin 6, and pin 6 to pin 2. Put 10 µF from pin 2 to ground, minus side to ground.',
        'Connect pin 3 through 330 Ω to a red LED and ground.',
        'Calculate the frequency and the high and low times. Then count the blinks in 60 seconds.',
        'Watch pin 2 with a multimeter or an oscilloscope. Note the highest and lowest voltage.',
        'Change the supply to 9 V (a battery) and count again.',
      ],
      checks: [
        {
          ask: 'With 5 V: how many blinks did you count in 60 seconds?', unit: '', min: 45, max: 78,
          low: 'If you got about 30, you counted only half of the cycles, or the capacitor is 22 µF. A larger capacitor blinks slower.',
          high: 'If you got about 120, you counted every change instead of every flash. Otherwise check the 68 kΩ and the capacitor.',
        },
        {
          ask: 'What changes when you use 9 V instead of 5 V?',
          options: [
            { text: 'The LED is brighter, the rate stays almost the same', correct: true, why: 'Both thresholds are fractions of the supply, and the charging current grows with it. The two effects cancel.' },
            { text: 'It blinks almost twice as fast', why: 'The capacitor charges faster, but it must also reach a higher threshold. Count again.' },
            { text: 'It blinks almost twice as slowly', why: 'The threshold is higher, but the charging current is larger as well. Count again.' },
          ],
        },
      ],
      expect: r`f = 1.44 / (146 kΩ × 10 µF) = 0.99 Hz: high for 0.54 s, low for 0.47 s. Count 50 to 70 blinks per minute, because the electrolytic capacitor may be off by 20 %.

Pin 2 moves between about 1.7 V and 3.3 V. A slow multimeter shows a smaller range. With 9 V the count stays the same within a few percent, and the thresholds become 3 V and 6 V.

If the LED is always on, check that pin 2 and pin 6 are joined and that pin 7 is not connected to 5 V directly.`,
    },
    {
      id: 'choose-clock',
      kind: 'choice',
      prompt: 'Two boards exchange data over a wire without a clock line. Each board has its own clock, and the two may differ by at most 2 % over all temperatures. Which clock source do you design in?',
      options: [
        { text: 'A 16 MHz crystal with ±50 ppm on each board', correct: true, why: '50 ppm is 0.005 %. Even with temperature and ageing you stay far below 2 %, for a very small price.' },
        { text: 'A 555 with 1 % resistors and a 5 % film capacitor', why: 'The capacitor alone can take 5 %, and the thresholds of the chip add more. Trimming it once does not hold over temperature.' },
        { text: 'A Wien bridge with 1 % resistors and 5 % capacitors', why: 'Its frequency depends directly on R and C, so it has the same 5 % problem. It also makes a sine, not a clock edge.' },
        { text: 'An op-amp square wave with a 10 % ceramic capacitor', why: 'A 10 % capacitor gives up to 10 % of frequency error. Many ceramic types also drift strongly with temperature.' },
      ],
      hint: 'Add up the tolerances of each option and compare with 2 % divided between two boards.',
    },
  ],
} satisfies Lesson as Lesson

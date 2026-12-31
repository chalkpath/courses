import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part, XY } from '../../types'

const r = String.raw
const w = (a: XY, b: XY): Part => ({ t: 'W', a, b })

export default {
  id: 'bjt-amplifier',
  title: 'BJT biasing and amplifiers',
  goal: 'After this you can bias a transistor so that its working point does not depend on the sample, and set the gain of a one-transistor amplifier.',
  videos: [
    { id: 'MNp-WxkF5h4', focus: 'Work out the DC currents and voltages of a transistor biased with a voltage divider.' },
    { id: 'VWY2WQcKJgk', focus: 'Practical shortcuts for choosing the parts of a common emitter amplifier.' },
    { id: '9pNBQLj9Ecg', focus: 'Why a stage with a gain of only 1 is useful: it works as a buffer.' },
    { id: '8f-nhjQ1jMk', focus: 'The emitter follower in more depth.', optional: true },
    { id: '3J3r7o39aCM', focus: 'A university lecture on the common emitter stage with an emitter resistor.', optional: true },
  ],
  notes: r`
An amplifier needs the transistor **half-on**, so that the signal can move it both up and down. Setting this resting point is called **biasing**.

**Divider bias.** Two resistors fix the base voltage $V_B$. The emitter follows 0.65 V below it. The emitter resistor turns this into a current that hardly depends on $h_{FE}$:

$$I_C \approx I_E = \frac{V_B - 0.65}{R_E}$$

Rules of thumb: at least 1 V across $R_E$; divider current about 10 times the base current; collector near the middle of its free range.

**Gain.** Seen from the signal, the emitter has a small internal resistance

$$r_e = \frac{25\text{ mV}}{I_C}$$

(25 Ω at 1 mA). The voltage gain of the common emitter stage is

$$A = -\frac{R_C}{r_e + R_{E1}}$$

$R_C$ is the collector resistor and $R_{E1}$ the part of the emitter resistance that has *no* bypass capacitor (a capacitor in parallel that carries the signal around a resistor). All in Ω. The minus sign means the output is upside down.

- All of $R_E$ unbypassed: low gain, but predictable.
- All of $R_E$ bypassed: high gain, but it changes with the current, so large signals are distorted.

**Emitter follower.** Take the output from the emitter. Gain is almost 1, input resistance is high, output resistance is low. The source gives only $1/(h_{FE}+1)$ of the load current. Use it to drive a heavy load.

**Common mistake:** forgetting the load. A load $R_L$ on the collector is in parallel with $R_C$ and lowers the gain.`,
  schematic: [
    { t: 'VCC', at: [3, 0], label: '12 V' },
    { t: 'W', a: [3, 0], b: [7, 0] },
    { t: 'R', a: [3, 0], b: [3, 4], label: 'R1 47 kΩ' },
    { t: 'R', a: [3, 4], b: [3, 8], label: 'R2 10 kΩ' },
    { t: 'C', a: [0, 4], b: [3, 4], label: '1 µF' },
    { t: 'TERM', at: [0, 4], label: 'in' },
    { t: 'DOT', at: [3, 4] },
    { t: 'W', a: [3, 4], b: [6, 4] },
    { t: 'NPN', at: [6, 4] },
    { t: 'R', a: [7, 0], b: [7, 3], label: 'RC 4.7 kΩ' },
    { t: 'DOT', at: [7, 3] },
    { t: 'W', a: [7, 3], b: [10, 3] },
    { t: 'TERM', at: [10, 3], label: 'out' },
    { t: 'R', a: [7, 5], b: [7, 8], label: 'RE 1 kΩ' },
    { t: 'W', a: [3, 8], b: [7, 8] },
    { t: 'GND', at: [7, 8] },
  ],
  exercises: [
    numeric({
      id: 'bias-current',
      reps: 3,
      vars: { r2: [10e3, 12e3], re: [1000, 1200, 1500, 1800, 2200, 2700] },
      prompt: (v) => r`The base divider is 47 kΩ from 12 V and ${si(v.r2, 'Ω')} to ground. The emitter resistor is ${si(v.re, 'Ω')}. Ignore the base current and take $V_{BE}$ = 0.65 V. What is the **collector current**?`,
      answer: (v) => ((12 * v.r2) / (47e3 + v.r2) - 0.65) / v.re,
      unit: 'A',
      tolerance: 0.03,
      hint: 'Base voltage first, from the divider. Then step down to the emitter.',
      solution: (v) => r`Base: 12 V × ${si(v.r2, 'Ω')} / (47 kΩ + ${si(v.r2, 'Ω')}) = ${si((12 * v.r2) / (47e3 + v.r2), 'V')}.

Emitter: ${si((12 * v.r2) / (47e3 + v.r2), 'V')} − 0.65 V = ${si((12 * v.r2) / (47e3 + v.r2) - 0.65, 'V')}.

Current: ${si((12 * v.r2) / (47e3 + v.r2) - 0.65, 'V')} / ${si(v.re, 'Ω')} = **${si(((12 * v.r2) / (47e3 + v.r2) - 0.65) / v.re, 'A')}**. Notice that the current gain never appeared.`,
    }),
    numeric({
      id: 'collector-emitter',
      vars: { ic: [1e-3, 1.2e-3, 1.5e-3], rc: [3300, 4700] },
      prompt: (v) => r`An amplifier runs from 12 V with ${si(v.rc, 'Ω')} at the collector and 1 kΩ at the emitter. The collector current is ${si(v.ic, 'A')}. What is the resting **collector-emitter voltage**?`,
      answer: (v) => 12 - v.ic * (v.rc + 1000),
      unit: 'V',
      hint: 'The same current flows through both resistors. Subtract both drops from the supply.',
      solution: (v) => r`Collector resistor: ${si(v.ic, 'A')} × ${si(v.rc, 'Ω')} = ${si(v.ic * v.rc, 'V')}. Emitter resistor: ${si(v.ic, 'A')} × 1 kΩ = ${si(v.ic * 1000, 'V')}.

$V_{CE}$ = 12 V − ${si(v.ic * v.rc, 'V')} − ${si(v.ic * 1000, 'V')} = **${si(12 - v.ic * (v.rc + 1000), 'V')}**. The output can fall by about this much, minus 0.2 V, before the transistor saturates.`,
    }),
    {
      id: 'one-resistor-bias',
      kind: 'choice',
      prompt: 'A simple amplifier has no emitter resistor. Its base gets current through one 1 MΩ resistor from 12 V. It works with one BC547B. With another BC547B from the same bag, the output is stuck near 0 V. Why?',
      options: [
        { text: 'The second sample has more current gain and saturates', correct: true, why: 'The base current is fixed, so the collector current follows the gain. A BC547B may have 200 to 450. The high one uses up all the voltage on the collector resistor.' },
        { text: 'The second sample has less current gain and is cut off', why: 'Less gain gives less collector current. The output would rest higher, closer to 12 V, not at 0 V.' },
        { text: 'The second sample has a higher base-emitter voltage', why: 'The 1 MΩ resistor sees more than 11 V. A few hundredths of a volt at the base change its current by less than 1 %.' },
        { text: 'The second sample is broken between base and emitter', why: 'A broken junction means no base current. The transistor would be off and the output at 12 V.' },
      ],
      hint: 'What is fixed in this circuit: the base current or the collector current?',
    },
    {
      id: 'bias-point',
      kind: 'circuit',
      prompt: r`Bias this stage at about 1 mA with the collector between 6 V and 8 V. It must also work with the weakest ($h_{FE}$ = 100) and the strongest ($h_{FE}$ = 400) transistor from the bag. RC stays at 4.7 kΩ.`,
      parts: [
        { t: 'VCC', at: [4, 0], value: 12 }, w([4, 0], [9, 0]), { t: 'R', id: 'R1', a: [4, 0], b: [4, 4], value: 1e6 }, { t: 'R', id: 'R2', a: [4, 4], b: [4, 8], value: 1e6 }, { t: 'DOT', at: [4, 4] }, w([4, 4], [8, 4]),
        { t: 'NPN', id: 'Q1', at: [8, 4], value: 200 }, { t: 'R', id: 'RC', a: [9, 0], b: [9, 3], value: 4700 }, { t: 'DOT', at: [9, 3] }, w([9, 3], [13, 3]), { t: 'TERM', at: [13, 3], label: 'collector' },
        { t: 'R', id: 'RE', a: [9, 5], b: [9, 8], value: 1000 }, w([4, 8], [9, 8]), { t: 'GND', at: [9, 8] },
      ],
      adjust: [{ id: 'R1', min: 4700, max: 1e6, e12: true }, { id: 'R2', min: 1000, max: 1e6, e12: true }, { id: 'RE', min: 100, max: 10e3, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [6, 4], name: 'base' }, { at: [12, 3], name: 'collector' }],
      goals: [
        { text: 'Normal transistor: collector between 6 V and 8 V', measure: { v: [13, 3] }, min: 6, max: 8 },
        { text: 'Weak transistor, gain 100: collector current at least 0.85 mA', measure: { i: 'Q1' }, when: { Q1: 100 }, min: 0.85e-3 },
        { text: 'Strong transistor, gain 400: collector current at most 1.15 mA', measure: { i: 'Q1' }, when: { Q1: 400 }, max: 1.15e-3 },
        { text: 'At least 1 V across RE, so that temperature matters little', measure: { v: [9, 5] }, min: 1 },
        { text: 'At least 3 V from collector to emitter, as room for the signal', measure: { v: [13, 3], to: [9, 5] }, min: 3 },
        { text: 'The divider takes at most 0.3 mA', measure: { i: 'R1' }, max: 0.3e-3 },
      ],
      solution: { R1: 47e3, R2: 12e3, RE: 1800 },
      hint: 'Choose the emitter voltage first, between 1 V and 2 V. RE follows from 1 mA. Then make the divider: its current should be 10 to 30 times the base current.',
    },
    {
      id: 'load-line-lab',
      kind: 'lab',
      lab: 'load-line',
      prompt: r`The load line shows every pair of voltage and current that the collector resistor allows. The curves show what the transistor allows. The working point Q is where both agree. Move Q and watch where the output is cut off: at the top because the transistor is off, or at the bottom because it is saturated. Find the place that leaves the most room. The base currents in this lab stay fixed, there is no emitter resistor.`,
    },
    {
      id: 'amp-faults',
      kind: 'fault',
      prompt: 'This amplifier has no sound. You remove the input signal and measure the resting voltages. Healthy values are about: base 2.0 V, emitter 1.4 V, collector 5.5 V. What is broken?',
      parts: [
        { t: 'VCC', at: [4, 0], value: 12 }, w([4, 0], [9, 0]), { t: 'R', id: 'R1', a: [4, 0], b: [4, 4], value: 47e3 }, { t: 'R', a: [4, 4], b: [4, 8], value: 10e3, label: 'R2 10 kΩ' }, { t: 'DOT', at: [4, 4] }, w([4, 4], [8, 4]),
        { t: 'NPN', id: 'Q1', at: [8, 4], value: 200, label: 'Q1' }, { t: 'R', id: 'RC', a: [9, 0], b: [9, 3], value: 4700 }, { t: 'R', id: 'RE', a: [9, 5], b: [9, 8], value: 1000 }, w([4, 8], [9, 8]), { t: 'GND', at: [9, 8] },
      ],
      faults: [
        { id: 'R1', how: 'open', why: 'The base is at 0 V, because nothing pulls it up. The transistor is off: no current in RE, and the collector rises to 12 V.' },
        { id: 'RE', how: 'open', why: 'The emitter floats up to just below the base, less than the normal 0.65 V, and the collector is at 12 V. The base is fine, but the current has no way to ground.' },
        { id: 'Q1', how: 'open', why: 'The base is at 2.1 V and the emitter at 0 V. A healthy junction never has 2.1 V across it in the forward direction. The transistor is dead inside.' },
        { id: 'Q1', how: 'short', why: 'Collector and emitter have the same voltage, but the base is still at its normal value. RC and RE now form a simple divider through the burned transistor.' },
        { id: 'RC', how: 'open', why: 'The collector is not pulled up any more and falls to the emitter voltage. The base is also far too low: RE now takes all its current from the base, and this loads the divider.' },
      ],
      hint: 'Compare three things with the healthy circuit: the base, the step from base to emitter, and the collector.',
    },
    numeric({
      id: 'bypassed-gain',
      reps: 3,
      vars: { ic: [0.5e-3, 1e-3, 2e-3], rc: [2200, 3300, 4700, 6800] },
      prompt: (v) => r`A common emitter stage on 24 V runs at ${si(v.ic, 'A')} with a ${si(v.rc, 'Ω')} collector resistor. The emitter resistor is **fully bypassed**. There is no load. What is the **size** of the voltage gain? Enter it without the minus sign.`,
      answer: (v) => v.rc / (25e-3 / v.ic),
      unit: '',
      hint: 'Only the small resistance inside the transistor is left in the emitter.',
      solution: (v) => r`$r_e$ = 25 mV / ${si(v.ic, 'A')} = ${si(25e-3 / v.ic, 'Ω')}.

|A| = ${si(v.rc, 'Ω')} / ${si(25e-3 / v.ic, 'Ω')} = **${si(v.rc / (25e-3 / v.ic))}**, and the output is upside down. This is a large gain, but it follows the current: when the signal itself moves the current, the gain changes within each wave.`,
    }),
    {
      id: 'clipped-output',
      kind: 'sketch',
      prompt: 'A stage on 12 V rests with its collector at 8 V. Its gain is −20. The input is a sine wave of 0.3 V peak. The collector cannot go above 12 V or below 1.5 V. Draw the **collector voltage** for one period of the input.',
      x: { label: 'Angle of the input', min: 0, max: 360, unit: '°' },
      y: { label: 'Collector voltage', min: 0, max: 14, unit: 'V' },
      handles: [0, 45, 90, 135, 180, 225, 270, 315, 360],
      target: (a) => Math.min(12, Math.max(1.5, 8 - 6 * Math.sin((a * Math.PI) / 180))),
      tolerance: 0.7,
      given: [{ label: 'resting voltage', f: () => 8 }],
      hint: 'First find the peak of the output swing. Which way does the output go when the input rises?',
      why: 'The swing is 20 × 0.3 V = 6 V around the 8 V. The first half goes down, because the stage inverts: to 2 V, still above 1.5 V. The second half should reach 14 V, but at 12 V the transistor is off and cannot pull less. The top is flat. With the resting voltage near 6.75 V, both sides would have almost the same room.',
    },
    numeric({
      id: 'set-the-gain',
      vars: { gain: [10, 20, 30] },
      prompt: (v) => r`A stage runs at 1 mA with a 4.7 kΩ collector resistor. You need a voltage gain of size ${v.gain}. How large must the **unbypassed emitter resistance** $R_{E1}$ be?`,
      answer: (v) => 4700 / v.gain - 25,
      unit: 'Ω',
      hint: 'First find the total resistance the emitter must show to the signal. The transistor itself already brings a part of it.',
      solution: (v) => r`Total emitter resistance for the signal: 4.7 kΩ / ${v.gain} = ${si(4700 / v.gain, 'Ω')}.

The transistor gives 25 mV / 1 mA = 25 Ω of it.

$R_{E1}$ = ${si(4700 / v.gain, 'Ω')} − 25 Ω = **${si(4700 / v.gain - 25, 'Ω')}**. The rest of the DC emitter resistance is bypassed with a capacitor.`,
    }),
    {
      id: 'what-if',
      kind: 'match',
      prompt: 'In the amplifier of the notes, a bypass capacitor is added across RE. Match each fault to what you would see.',
      pairs: [
        ['The bypass capacitor loses its capacitance', 'Gain falls to about 5, all resting voltages stay the same'],
        ['The input capacitor is shorted, and the source has 0 V at rest', 'Base at 0 V, collector at 12 V, no output'],
        ['The bypass capacitor is shorted', 'Emitter at 0 V, transistor saturated, no output'],
        ['The input capacitor is open', 'All resting voltages are right, but there is no output'],
      ],
      why: 'Capacitors block direct current. An open capacitor therefore changes only the signal, never a resting voltage. A shorted capacitor changes the resting voltages, and you find it with a voltmeter. For the first case you need a signal and an oscilloscope.',
    },
    numeric({
      id: 'loaded-gain',
      vars: { rl: [1000, 2200, 4700, 10e3], re1: [100, 220] },
      prompt: (v) => r`A stage runs at 1 mA with a 4.7 kΩ collector resistor and ${v.re1} Ω of unbypassed emitter resistance. A coupling capacitor connects a ${si(v.rl, 'Ω')} load to the collector. What is the **size** of the gain with this load?`,
      answer: (v) => (4700 * v.rl) / (4700 + v.rl) / (25 + v.re1),
      unit: '',
      hint: 'For the signal, the supply is as good as ground. So where is the upper end of the collector resistor?',
      solution: (v) => r`For the signal, 4.7 kΩ and ${si(v.rl, 'Ω')} are in parallel: ${si((4700 * v.rl) / (4700 + v.rl), 'Ω')}.

Emitter side: 25 Ω + ${v.re1} Ω = ${25 + v.re1} Ω.

|A| = ${si((4700 * v.rl) / (4700 + v.rl), 'Ω')} / ${25 + v.re1} Ω = **${si((4700 * v.rl) / (4700 + v.rl) / (25 + v.re1))}**. Without the load it would be ${si(4700 / (25 + v.re1))}.`,
    }),
    {
      id: 'gain-and-bass',
      kind: 'circuit',
      prompt: 'This microphone stage needs a gain of 20, which is 26 dB, at 1 kHz. At 50 Hz it may lose at most about 3 dB, but at 10 Hz the gain must be low, because there is only rumble from handling the microphone. RE1 sets the gain. CE decides down to which frequency RE2 is bypassed. Choose both.',
      parts: [
        { t: 'VCC', at: [6, 0], value: 12 }, w([6, 0], [11, 0]), { t: 'R', a: [6, 0], b: [6, 4], label: '47 kΩ', value: 47e3 }, { t: 'R', a: [6, 4], b: [6, 8], label: '10 kΩ', value: 10e3 }, w([6, 8], [6, 12]), { t: 'DOT', at: [6, 4] }, w([6, 4], [10, 4]),
        { t: 'AC', id: 'VIN', a: [1, 4], b: [1, 8], value: 0.01, freq: 1000, label: '10 mV' }, w([1, 8], [1, 12]), { t: 'CP', a: [6, 4], b: [1, 4], value: 10e-6, label: '10 µF' },
        { t: 'NPN', id: 'Q1', at: [10, 4], value: 200 }, { t: 'R', id: 'RC', a: [11, 0], b: [11, 3], value: 4700 }, { t: 'DOT', at: [11, 3] }, w([11, 3], [15, 3]), { t: 'TERM', at: [15, 3], label: 'out' },
        { t: 'R', id: 'RE1', a: [11, 5], b: [11, 8], value: 1000 }, { t: 'DOT', at: [11, 8] }, { t: 'R', id: 'RE2', a: [11, 8], b: [11, 12], value: 820 }, w([11, 8], [15, 8]), { t: 'CP', id: 'CE', a: [15, 8], b: [15, 12], value: 1e-6 },
        w([1, 12], [15, 12]), { t: 'GND', at: [11, 12] },
      ],
      adjust: [{ id: 'RE1', min: 10, max: 1000, e12: true }, { id: 'CE', min: 1e-6, max: 1e-3, e12: true }],
      analysis: { type: 'ac', from: 10, to: 100e3 },
      probes: [{ at: [14, 3], name: 'output' }],
      goals: [
        { text: 'Gain at 1 kHz between 25.5 dB and 26.5 dB', measure: { v: [15, 3] }, stat: 'db', freq: 1000, min: 25.5, max: 26.5 },
        { text: 'Gain at 50 Hz at least 23 dB', measure: { v: [15, 3] }, stat: 'db', freq: 50, min: 23 },
        { text: 'Gain at 10 Hz at most 18 dB', measure: { v: [15, 3] }, stat: 'db', freq: 10, max: 18 },
      ],
      solution: { RE1: 220, CE: 22e-6 },
      hint: 'The stage runs at a little more than 1 mA. For CE, compare its reactance at 50 Hz with the resistance that the emitter shows to the signal.',
    },
    {
      id: 'simulate-stage',
      kind: 'build',
      sim: 'ceamp.txt',
      prompt: 'This simulated stage has 20 V, 110 kΩ and 10 kΩ at the base, 10 kΩ at the collector and 1 kΩ at the emitter. Predict its behaviour, then check it.',
      steps: [
        'Calculate the base voltage, the collector current, the collector voltage and the gain. Write them down.',
        'Double-click the input source and set its voltage to 0, so that only the resting values remain. Hover over the wires and compare. Hover over the transistor for its currents.',
        'Set the input back to 0.5 V. Compare the size and direction of the input and output waves.',
        'Set the input to 0 again. Predict the collector voltage with 500 Ω at the emitter. Then double-click the 1 kΩ emitter resistor, make it 500 Ω and read it. Set the input back to 0.5 V and look at the output wave.',
        'Set the resistor back to 1 kΩ. Raise the input to 1.5 V and look at both ends of the output wave.',
        'Set the input to 0. Double-click the transistor and change its current gain (Beta/hFE) from 100 to 300. See how little the collector voltage moves.',
      ],
      checks: [
        { ask: 'Collector voltage at rest (input 0)', unit: 'V', min: 9.8, max: 10.6, low: 'About 2.4 V: the emitter resistor is still 500 Ω. About 9.6 V: the current gain is still 300.', high: 'Is the input source really at 0 V? About 20 V: the transistor is off.' },
        { ask: 'Size of the gain: output peak divided by input peak, with 0.5 V input', unit: '', min: 8.5, max: 10.5, low: 'Measure the output as a swing around its resting value, and take the peak on both sides, not peak to peak on one side only.', high: 'Did you divide peak to peak by peak? Then your result is twice too large. If you calculated 400, the 1 kΩ is not bypassed.' },
        { ask: 'Collector voltage with 500 Ω at the emitter and no input', unit: 'V', min: 1.7, max: 3, low: 'Below 1.5 V the transistor would be saturated. Check that the emitter resistor is 500 Ω, not 50 Ω.', high: 'About 10 V: the value was not accepted. Double-click the resistor again and press OK.' },
        { ask: 'Collector voltage with a current gain of 300, 1 kΩ and no input', unit: 'V', min: 9.2, max: 9.95, low: 'Below 2 V: the emitter resistor is still 500 Ω. Set it back to 1 kΩ.', high: 'About 10.3 V: the current gain is still 100.' },
        {
          ask: 'What happened to the output with 1.5 V of input?',
          options: [
            { text: 'Top and bottom were cut off', correct: true, why: 'At the top the transistor is off and the collector sits at 20 V. At the bottom it is saturated.' },
            { text: 'Only the bottom was cut off', why: 'This is what you see with 500 Ω and 0.5 V. Set the emitter resistor back to 1 kΩ and look at both ends.' },
            { text: 'It grew to about 15 V peak', why: 'A gain of 10 would ask for this, but the output cannot leave the range between saturation and the 20 V supply.' },
          ],
        },
      ],
      expect: r`Your estimate: base 1.67 V, current about 1 mA, collector about 10 V, gain about −9.7. The simulator shows the base a little lower (about 1.58 V), because it includes the base current, and the collector near 10.3 V. The output wave is upside down and almost 10 times larger.

With 500 Ω and no input the current nearly doubles, to about 1.8 mA, and the collector falls to about 2.4 V. With the 0.5 V input the bottom of the wave is cut off, because the collector cannot go below about 1 V. With 1.5 V of input, both ends are cut off. This is called clipping. With a current gain of 300 the collector moves only from 10.3 V to 9.6 V.`,
    },
    numeric({
      id: 'follower-drive',
      vars: { ve: [2, 5], rl: [47, 100, 220], hfe: [100, 200] },
      prompt: (v) => r`An emitter follower holds ${v.ve} V across a ${v.rl} Ω load. Its transistor has $h_{FE}$ = ${v.hfe}. How much current must the signal source give into the **base**?`,
      answer: (v) => v.ve / v.rl / (v.hfe + 1),
      unit: 'A',
      hint: 'The emitter current is the base current plus the collector current.',
      solution: (v) => r`Load current: ${v.ve} V / ${v.rl} Ω = ${si(v.ve / v.rl, 'A')}.

The emitter current is $(h_{FE} + 1)\,I_B$. So $I_B$ = ${si(v.ve / v.rl, 'A')} / ${v.hfe + 1} = **${si(v.ve / v.rl / (v.hfe + 1), 'A')}**.

The source sees the load as if it were about ${v.hfe} times larger. This is why a follower is called a buffer.`,
    }),
    {
      id: 'draw-a-follower',
      kind: 'wire',
      prompt: 'A sensor gives 5 V, but it has 1 kΩ inside. Connected directly to the 100 Ω load it would fall below 0.5 V. Add the transistor so that the load gets almost the full signal and the sensor gives less than 0.5 mA.',
      fixed: [
        { t: 'V', id: 'VS', a: [0, 3], b: [0, 9], value: 5, label: 'sensor 5 V' }, { t: 'R', id: 'RS', a: [0, 3], b: [5, 3], value: 1000 }, { t: 'TERM', at: [5, 3], label: 'signal' },
        { t: 'VCC', at: [10, 0], value: 12 }, { t: 'R', id: 'RL', a: [10, 6], b: [10, 9], value: 100 }, { t: 'TERM', at: [10, 6], label: 'load' }, w([0, 9], [10, 9]), { t: 'GND', at: [5, 9] },
      ],
      palette: [{ t: 'NPN', id: 'Q1', value: 200 }],
      analysis: { type: 'dc' },
      probes: [{ at: [5, 3], name: 'signal' }, { at: [10, 6], name: 'load' }],
      goals: [
        { text: 'At least 3.8 V at the load', measure: { v: [10, 6] }, min: 3.8 },
        { text: 'The sensor gives at most 0.5 mA', measure: { i: 'RS' }, max: 0.5e-3 },
      ],
      solution: [{ t: 'NPN', id: 'Q1', at: [9, 3], value: 200 }, w([5, 3], [9, 3]), w([10, 0], [10, 2]), w([10, 4], [10, 6])],
      hint: 'Which pin of the transistor follows the base, 0.7 V lower? The load belongs there. The big current must come from the 12 V supply.',
    },
    {
      id: 'draw-the-bias',
      kind: 'wire',
      prompt: r`Now everything together. Draw a complete bias network for one transistor on 12 V and choose all four resistors. The working point must hold for $h_{FE}$ from 100 to 400.`,
      fixed: [{ t: 'VCC', at: [9, 0], value: 12 }, { t: 'GND', at: [9, 9] }, { t: 'TERM', at: [13, 3], label: 'collector' }],
      palette: [{ t: 'NPN', id: 'Q1', value: 200 }, { t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }, { t: 'R', id: 'RC' }, { t: 'R', id: 'RE' }],
      analysis: { type: 'dc' },
      probes: [{ at: [13, 3], name: 'collector' }],
      goals: [
        { text: 'Normal transistor: collector current 1.8 to 2.2 mA', measure: { i: 'Q1' }, min: 1.8e-3, max: 2.2e-3 },
        { text: 'Normal transistor: collector between 6 V and 8 V', measure: { v: [13, 3] }, min: 6, max: 8 },
        { text: 'Heat in the transistor: at least 6 mW. At 2 mA this means at least 3 V across it', measure: { p: 'Q1' }, min: 6e-3 },
        { text: 'Gain 100: at least 1.6 mA', measure: { i: 'Q1' }, when: { Q1: 100 }, min: 1.6e-3 },
        { text: 'Gain 400: at most 2.4 mA', measure: { i: 'Q1' }, when: { Q1: 400 }, max: 2.4e-3 },
      ],
      solution: [
        { t: 'R', id: 'R1', a: [4, 0], b: [4, 4], value: 22e3 }, { t: 'R', id: 'R2', a: [4, 4], b: [4, 9], value: 5600 }, w([4, 0], [9, 0]), w([4, 9], [9, 9]), w([4, 4], [8, 4]),
        { t: 'NPN', id: 'Q1', at: [8, 4], value: 200 }, { t: 'R', id: 'RC', a: [9, 0], b: [9, 3], value: 2700 }, { t: 'R', id: 'RE', a: [9, 5], b: [9, 9], value: 820 }, w([9, 3], [13, 3]),
      ],
      hint: 'Use the same order as before: emitter voltage, RE, base voltage, divider, and RC last. The current is twice as large as in the first design.',
    },
    {
      id: 'drive-heavy-load',
      kind: 'choice',
      prompt: 'Your stage has a 4.7 kΩ collector resistor and a gain of 20. When you connect a 1 kΩ load through a coupling capacitor, the gain falls to 3.5. The gain must stay close to 20. What do you add or change?',
      options: [
        { text: 'An emitter follower between the stage and the load', correct: true, why: 'Its input resistance is high, so the collector is hardly loaded. Its low output resistance drives the 1 kΩ easily.' },
        { text: 'A transistor with a much higher current gain', why: 'The gain is set by resistors. The load is still in parallel with the 4.7 kΩ, so the loss stays the same.' },
        { text: 'A larger coupling capacitor towards the load', why: 'This helps only at low frequencies. In the middle of the band the capacitor is already almost a short.' },
        { text: 'A larger collector resistor in the first stage', why: 'The load of 1 kΩ then dominates even more. The resting voltage of the collector also falls.' },
      ],
      hint: 'Calculate 4.7 kΩ in parallel with 1 kΩ. Which circuit block has gain 1 and still helps here?',
    },
  ],
} satisfies Lesson as Lesson

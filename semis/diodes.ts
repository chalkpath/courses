import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part, XY } from '../../types'

const r = String.raw
const w = (a: XY, b: XY): Part => ({ t: 'W', a, b })

export default {
  id: 'diodes',
  title: 'The pn junction and the diode',
  goal: 'After this you can predict the voltage, current and heat of a diode in a circuit and pick a part from its ratings.',
  videos: [
    { id: '33vbFFFn04k', focus: 'How doping makes n-type and p-type silicon, and why the junction between them conducts in only one direction.' },
    { id: 'sDWWGhuRqFs', focus: 'Solve the same circuit with the ideal diode and with the constant voltage drop model, and see which methods to avoid.' },
    { id: 'Pp5AAj2aIzc', focus: 'Read an I-V curve and the main datasheet limits, and get to know the diode families.' },
    { id: 'p9q5thwmlxY', focus: 'A university lecture on the junction in forward bias, for the physics behind the exponential curve.', optional: true },
  ],
  notes: r`
A diode is a one-way valve for current. The pn junction inside it is a border between silicon with spare electrons (n) and silicon with missing electrons (p). **Forward bias** (anode more positive) lets current flow. **Reverse bias** blocks it, except for a tiny leakage.

**Constant drop model.** When it conducts, a silicon diode drops about 0.7 V. So for a supply $V_S$ (V), a resistor $R$ (Ω) and a diode in series:

$$I = \frac{V_S - 0.7}{R}$$

**Closer to the truth.** The voltage grows with the *logarithm* of the current: about 0.1 V for each 10 times more current in a small signal diode. It also falls about 2 mV for each °C of warming.

**Heat.** $P = V_F I$, and the junction sits at $T_J = T_A + P\,R_{\theta JA}$, where $T_A$ is the air temperature (°C) and $R_{\theta JA}$ the thermal resistance (°C/W).

| Part | Reverse limit | Current | Max $V_F$ | Use |
|---|---|---|---|---|
| 1N4148 | 75 V | 300 mA | 1 V at 10 mA | fast signals, 4 ns recovery |
| 1N4007 | 1000 V | 1 A | 1.1 V at 1 A | 50/60 Hz rectifiers |
| 1N5819 (Schottky) | 40 V | 1 A | 0.6 V at 1 A | low loss, but leaks up to 1 mA |

**Method.** Guess on or off. Solve. Then check: an "on" diode must carry forward current, an "off" diode must have less than its forward voltage.

**Common mistake:** a Schottky diode has no free lunch. Its low drop is paid for with more leakage and a lower reverse voltage.`,
  schematic: [
    { t: 'BAT', a: [0, 0], b: [0, 3], label: 'VS' },
    { t: 'R', a: [0, 0], b: [4, 0], label: 'R' },
    { t: 'D', a: [4, 0], b: [4, 3], label: '1N4148' },
    { t: 'W', a: [0, 3], b: [4, 3] },
    { t: 'GND', at: [0, 3] },
  ],
  exercises: [
    numeric({
      id: 'series-current',
      reps: 3,
      vars: { vs: [5, 9, 12, 24], res: [470, 1000, 2200, 4700] },
      prompt: (v) => r`A ${si(v.vs, 'V')} supply feeds a ${si(v.res, 'Ω')} resistor in series with a forward biased 1N4148. Use the 0.7 V model. What **current** flows?`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 3], label: si(v.vs, 'V') },
        { t: 'R', a: [0, 0], b: [4, 0], label: si(v.res, 'Ω') },
        { t: 'D', a: [4, 0], b: [4, 3], label: '1N4148' },
        { t: 'W', a: [0, 3], b: [4, 3] },
        { t: 'GND', at: [0, 3] },
      ],
      answer: (v) => (v.vs - 0.7) / v.res,
      unit: 'A',
      hint: 'The diode takes its share of the supply first. The resistor gets what is left.',
      solution: (v) => r`Voltage left for the resistor: ${si(v.vs, 'V')} − 0.7 V = ${si(v.vs - 0.7, 'V')}.

Ohm's law on the resistor: I = ${si(v.vs - 0.7, 'V')} / ${si(v.res, 'Ω')} = **${si((v.vs - 0.7) / v.res, 'A')}**.

The current is forward and positive, so the guess "on" was right.`,
    }),
    {
      id: 'which-conduct',
      kind: 'tap',
      prompt: 'All branches hang on the same 9 V battery. Tap every diode that **conducts**.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 9], label: '9 V' }, w([0, 0], [15, 0]), w([0, 9], [15, 9]), { t: 'GND', at: [0, 9] },
        { t: 'R', a: [3, 0], b: [3, 3] }, w([3, 3], [3, 6]), { t: 'D', id: 'D1', a: [3, 6], b: [3, 9] },
        { t: 'R', a: [7, 0], b: [7, 3] }, w([7, 3], [7, 6]), { t: 'D', id: 'D2', a: [7, 9], b: [7, 6] },
        { t: 'R', a: [11, 0], b: [11, 3] }, { t: 'D', id: 'D3', a: [11, 3], b: [11, 6] }, { t: 'D', id: 'D4', a: [11, 9], b: [11, 6] },
        { t: 'D', id: 'D5', a: [15, 0], b: [15, 3] }, w([15, 3], [15, 6]), { t: 'R', a: [15, 6], b: [15, 9] },
      ],
      answer: ['D1', 'D5'],
      wrong: {
        D2: 'Its anode is at ground and its cathode is pulled towards +9 V. That is reverse bias.',
        D3: 'It points the right way, but its current must also pass D4. In series the same current flows everywhere, and D4 blocks it.',
        D4: 'Its cathode is on the side of the battery plus. It is reverse biased and stops the whole branch.',
      },
      hint: 'Follow each branch from plus to ground. Every arrow on the way must point in the direction you walk.',
      why: 'In D1 and D5 the current runs along the arrow, from the anode to the cathode. It does not matter whether the resistor comes before or after the diode. D2 is reversed. D3 is the right way round, but it is in series with the reversed D4.',
    },
    {
      id: 'reversed',
      kind: 'choice',
      prompt: 'The diode in this circuit is fitted backwards. A multimeter is connected across the **diode**. What does it read?',
      schematic: [
        { t: 'BAT', a: [0, 0], b: [0, 3], label: '5 V' },
        { t: 'R', a: [0, 0], b: [4, 0], label: '1 kΩ' },
        { t: 'D', a: [4, 3], b: [4, 0], label: '1N4148' },
        { t: 'W', a: [0, 3], b: [4, 3] },
        { t: 'GND', at: [0, 3] },
      ],
      options: [
        { text: '5 V', correct: true, why: 'No current flows, so the resistor drops 0 V. The whole supply appears across the blocking diode.' },
        { text: '0.7 V', why: '0.7 V is the drop of a diode that conducts. This one is reverse biased and blocks.' },
        { text: '0 V', why: 'No current does not mean no voltage. An open switch also has the full supply across it.' },
        { text: '4.3 V', why: 'This is what the resistor would get if the diode conducted. Here the resistor gets nothing.' },
      ],
      hint: 'Find the current first. Then find the voltage across the resistor.',
    },
    {
      id: 'battery-range',
      kind: 'circuit',
      prompt: 'A 9 V battery gives 9.5 V when it is fresh and 7 V near its end. The diode must get at least 6 mA with the old battery and at most 10 mA with the fresh one. Choose R1. Then tap the diode and see how little its voltage moves.',
      parts: [
        { t: 'BAT', id: 'B1', a: [0, 0], b: [0, 4], value: 9.5 }, { t: 'R', id: 'R1', a: [0, 0], b: [5, 0], value: 330 },
        { t: 'D', id: 'D1', a: [5, 0], b: [5, 4], value: 0.7, label: 'D1 1N4148' }, w([0, 4], [5, 4]), { t: 'GND', at: [0, 4] },
      ],
      adjust: [{ id: 'R1', min: 100, max: 10e3, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [5, 0], name: 'anode' }],
      goals: [
        { text: 'Fresh battery, 9.5 V: diode current at most 10 mA', measure: { i: 'D1' }, max: 10e-3 },
        { text: 'Old battery, 7 V: diode current at least 6 mA', measure: { i: 'D1' }, when: { B1: 7 }, min: 6e-3 },
      ],
      solution: { R1: 1000 },
      hint: 'Each goal gives one limit for R1. Calculate both limits, then look for a standard value between them.',
    },
    {
      id: 'draw-the-curve',
      kind: 'sketch',
      prompt: 'A 1N4148 carries 1 mA at 0.62 V. Every extra 0.1 V multiplies the current by ten, every 0.1 V less divides it by ten. Draw the current from 0.2 V to 0.75 V.',
      x: { label: 'Diode voltage', min: 0.2, max: 0.75, unit: 'V' },
      y: { label: 'Current', min: 0, max: 0.024, unit: 'A' },
      handles: [0.2, 0.4, 0.5, 0.6, 0.65, 0.7, 0.75],
      target: (v) => 1e-3 * 10 ** ((v - 0.62) / 0.1),
      tolerance: 1.2e-3,
      hint: 'Calculate 0.72 V first. Then 0.65 V is 0.3 powers of ten above 0.62 V.',
      why: 'Up to 0.5 V the current is far below 0.1 mA, so on this scale the line lies on the axis. At 0.65 V it is 2 mA, at 0.7 V already 6.3 mA and at 0.75 V 20 mA. There is no hard "0.7 V switch", only a curve that becomes very steep. A resistor must set the current, because the voltage cannot.',
    },
    numeric({
      id: 'drop-vs-current',
      vars: { i: [5e-3, 20e-3, 50e-3] },
      prompt: (v) => r`You measure 0.620 V across a signal diode at 1 mA. Its voltage rises 0.10 V for every 10 times more current. What **voltage** do you expect at ${si(v.i, 'A')}?`,
      answer: (v) => 0.62 + 0.1 * Math.log10(v.i / 1e-3),
      unit: 'V',
      tolerance: 0.01,
      hint: 'How many powers of ten is it from 1 mA to the new current? Use the base 10 logarithm.',
      solution: (v) => r`The current is ${si(v.i / 1e-3)} times larger. That is log₁₀(${si(v.i / 1e-3)}) = ${Math.log10(v.i / 1e-3).toFixed(2)} decades.

V = 0.620 V + 0.10 V × ${Math.log10(v.i / 1e-3).toFixed(2)} = **${si(0.62 + 0.1 * Math.log10(v.i / 1e-3), 'V')}**.

This is why "0.7 V" works so well: a large change in current moves the voltage only a little.`,
    }),
    {
      id: 'measure-curve',
      kind: 'build',
      prompt: 'Measure the I-V curve of a real 1N4148 with three resistors and your multimeter.',
      steps: [
        'On a breadboard, connect a 5 V supply, a 10 kΩ resistor and a 1N4148 in series. The band on the diode is the cathode: it goes to ground.',
        'Measure the voltage across the resistor. Divide by the resistance to get the current.',
        'Measure the voltage across the diode.',
        'Repeat with 1 kΩ and with 220 Ω.',
        'Plot diode voltage against current, with the current on a logarithmic axis. Find the slope in volts per decade.',
        'Hold the diode between your fingers for 20 seconds and watch its voltage.',
      ],
      checks: [
        { ask: 'Voltage across the diode with 10 kΩ', unit: 'V', min: 0.48, max: 0.67, low: 'Below 0.4 V: is it a Schottky or germanium diode? Read the type on the glass. Near 0 V: the diode is shorted, or both probes are on the same row.', high: 'About 5 V: the diode is backwards or open. About 4.4 V: you measured across the resistor.' },
        { ask: 'Voltage across the diode with 220 Ω', unit: 'V', min: 0.68, max: 0.9, low: 'Is the 220 Ω resistor really in the circuit? With 2.2 kΩ you read about 0.65 V. Check red, red, brown.', high: 'Above 1 V: a bad contact in the breadboard, or a different diode. An LED drops about 2 V.' },
        { ask: 'Slope: extra diode voltage for 10 times more current', unit: 'V', min: 0.07, max: 0.14, low: 'Between 10 kΩ and 1 kΩ the current grows about 10 times. Subtract those two voltages.', high: 'Between 10 kΩ and 220 Ω the current grows about 43 times, not 10. Divide that difference by 1.6.' },
        {
          ask: 'What did the voltage do when you warmed the diode?',
          options: [
            { text: 'It fell slowly by some millivolts', correct: true, why: 'About 2 mV for each °C, so 10 to 20 mV with a warm hand.' },
            { text: 'It rose slowly by some millivolts', why: 'A resistor behaves like this. In a diode, warmth frees more carriers, so it needs less voltage for the same current. Swap the probes if the display shows a minus sign.' },
            { text: 'It did not change by even 1 mV', why: 'Use a range that shows millivolts, press the glass firmly and wait 20 seconds.' },
          ],
        },
      ],
      expect: r`About 0.44 mA, 4.3 mA and 19 mA. These are your currents. The voltage should be near 0.55 to 0.6 V, 0.65 to 0.7 V and 0.75 to 0.8 V: close to 0.1 V per decade, almost a straight line on the log axis. Warm fingers lower the voltage by 10 to 20 mV.

Try the same with an LED or a 1N5819: another height, the same kind of straight line.`,
    },
    {
      id: 'find-the-dead-part',
      kind: 'fault',
      prompt: 'Two diodes and two resistors in series on 9 V. Something is broken. First predict the healthy voltages at every point. Then measure, and name the part.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 6], value: 9, label: '9 V' },
        { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], value: 1000 }, { t: 'D', id: 'D1', a: [4, 0], b: [8, 0], value: 0.7, label: 'D1' },
        { t: 'D', id: 'D2', a: [8, 0], b: [8, 3], value: 0.7, label: 'D2' }, { t: 'R', id: 'R2', a: [8, 3], b: [8, 6], value: 470 },
        w([0, 6], [8, 6]), { t: 'GND', at: [0, 6] },
      ],
      faults: [
        { id: 'D1', how: 'open', why: 'Before D1 there are the full 9 V, after it 0 V. No current flows, so R1 drops nothing. The place where the voltage disappears is the break.' },
        { id: 'D2', how: 'short', why: 'D2 has the same voltage on both sides, although current flows through R2. A conducting silicon diode must drop about 0.7 V.' },
        { id: 'R1', how: 'open', why: 'The battery side of R1 has 9 V and the other side 0 V. The diodes and R2 are only dead because nothing reaches them.' },
        { id: 'R2', how: 'open', why: 'Every point down to the top of R2 sits close to 9 V, and no current flows. The whole supply is across R2: that is where the path is broken.' },
      ],
      hint: 'In a series circuit, an open part has the whole supply across it. A shorted part has nothing.',
    },
    numeric({
      id: 'diode-thermometer',
      vars: { mv: [640, 580, 540, 500, 450] },
      prompt: (v) => r`A diode with a constant current of 1 mA is used as a thermometer. At 25 °C it shows 600 mV. Its voltage falls 2 mV for each °C. Now it shows ${v.mv} mV. How **warm** is it?`,
      answer: (v) => 25 + (600 - v.mv) / 2,
      unit: '°C',
      hint: 'Is the new voltage higher or lower? That tells you if it got colder or warmer.',
      solution: (v) => r`Change: 600 mV − ${v.mv} mV = ${600 - v.mv} mV. At 2 mV per °C this is ${(600 - v.mv) / 2} °C.

Temperature: 25 °C + (${(600 - v.mv) / 2} °C) = **${25 + (600 - v.mv) / 2} °C**. Many chips measure their own temperature in this way.`,
    }),
    numeric({
      id: 'diode-and-resistor',
      vars: { vs: [5, 9, 12], r1: [1000, 1500, 2200], r2: [1000, 2200] },
      prompt: (v) => r`${si(v.vs, 'V')} feeds R1 = ${si(v.r1, 'Ω')}. After R1, a 1N4148 and R2 = ${si(v.r2, 'Ω')} are connected **in parallel** to ground. Use 0.7 V for the diode. What current flows **in the diode**?`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 4], label: si(v.vs, 'V') }, { t: 'R', a: [0, 0], b: [4, 0], label: `R1 ${si(v.r1, 'Ω')}` },
        { t: 'D', a: [4, 0], b: [4, 4], label: '1N4148' }, w([4, 0], [9, 0]), { t: 'R', a: [9, 0], b: [9, 4], label: `R2 ${si(v.r2, 'Ω')}` },
        w([0, 4], [9, 4]), { t: 'DOT', at: [4, 0] }, { t: 'GND', at: [4, 4] },
      ],
      answer: (v) => (v.vs - 0.7) / v.r1 - 0.7 / v.r2,
      unit: 'A',
      hint: 'The diode fixes the voltage at the node. So you know the current in both resistors. Then use the current law.',
      solution: (v) => r`Guess: the diode conducts, so the node is at 0.7 V.

Current in R1: (${si(v.vs, 'V')} − 0.7 V) / ${si(v.r1, 'Ω')} = ${si((v.vs - 0.7) / v.r1, 'A')}. Current in R2: 0.7 V / ${si(v.r2, 'Ω')} = ${si(0.7 / v.r2, 'A')}.

The rest goes through the diode: ${si((v.vs - 0.7) / v.r1, 'A')} − ${si(0.7 / v.r2, 'A')} = **${si((v.vs - 0.7) / v.r1 - 0.7 / v.r2, 'A')}**. It is positive, so the guess was right. Without the diode the node would sit at ${si((v.vs * v.r2) / (v.r1 + v.r2), 'V')}, above 0.7 V: another way to see that the diode is on.`,
    }),
    {
      id: 'clipped-sine',
      kind: 'sketch',
      prompt: 'A sine wave of 5 V peak goes through 1 kΩ. From the output to ground there is a diode, anode at the output. Nothing else is connected. Draw the **output** voltage for one period. Use the 0.7 V model.',
      x: { label: 'Angle', min: 0, max: 360, unit: '°' },
      y: { label: 'Voltage', min: -6, max: 6, unit: 'V' },
      handles: [0, 45, 90, 135, 180, 225, 270, 315, 360],
      target: (a) => Math.min(5 * Math.sin((a * Math.PI) / 180), 0.7),
      tolerance: 0.5,
      given: [{ label: 'input', f: (a) => 5 * Math.sin((a * Math.PI) / 180) }],
      hint: 'When the diode is off, no current flows. How much voltage is then lost in the resistor?',
      why: 'While the input is above 0.7 V, the diode conducts and holds the output at 0.7 V. The resistor takes the rest. While the input is negative the diode blocks, no current flows, and the output follows the input down to −5 V. This is a clipper: the start of every input protection.',
    },
    numeric({
      id: 'junction-temperature',
      vars: { ta: [25, 40, 60] },
      prompt: (v) => r`A 1N4007 carries 1 A all the time. Its datasheet gives a maximum forward voltage of 1.1 V at 1 A and $R_{\theta JA}$ = 50 °C/W. The air around it is at ${v.ta} °C. What is the worst-case **junction temperature**?`,
      answer: (v) => v.ta + 1.1 * 50,
      unit: '°C',
      hint: 'First find the power in watts. Each watt lifts the junction by 50 °C above the air.',
      solution: (v) => r`Power: P = 1.1 V × 1 A = 1.1 W.

Rise above the air: 1.1 W × 50 °C/W = 55 °C.

Junction: ${v.ta} °C + 55 °C = **${v.ta + 55} °C**. The limit is 150 °C, so it survives. A 1N5819 at 1 A (0.6 V maximum) would rise only 30 °C.`,
    }),
    {
      id: 'diode-families',
      kind: 'match',
      prompt: 'Match each job to the best diode.',
      pairs: [
        ['Bridge after a 12 V mains transformer, 0.5 A', '1N4007: 1000 V, 1 A, slow'],
        ['Clamp a 1 MHz logic signal at a few mA', '1N4148: 75 V, 300 mA, 4 ns recovery'],
        ['Reverse protection on 5 V, 0.8 A, every 0.1 V counts', '1N5819: 40 V, 1 A, 0.6 V at 1 A'],
        ['Hold a gate below 12 V', 'BZX55C12: conducts backwards at 12 V'],
      ],
      why: 'The slow 1N4007 is fine at 60 Hz and its high voltage rating survives spikes. At 1 MHz a period is only 1 µs, so the diode must stop conducting in nanoseconds. On a 5 V supply the low drop of a Schottky diode matters most. Only a Zener diode is made to conduct backwards at a fixed voltage.',
    },
    {
      id: 'protect-a-pin',
      kind: 'circuit',
      prompt: 'A 3.3 V chip input may see +12 V or −12 V when someone connects the wrong cable. D1 leads the current to the 3.3 V supply, D2 takes over for negative voltages. R1 limits the current. This chip allows −0.8 V to 4.1 V at its input. (Many chips allow less. They need Schottky diodes here.) Choose R1 so that the wrong cable does no harm and a normal 3 V signal still arrives.',
      parts: [
        { t: 'V', id: 'VIN', a: [0, 4], b: [0, 8], value: 12 }, { t: 'R', id: 'R1', a: [0, 4], b: [5, 4], value: 100 },
        { t: 'VCC', at: [5, 0], value: 3.3 }, { t: 'D', id: 'D1', a: [5, 4], b: [5, 0], value: 0.7, label: 'D1' }, { t: 'D', id: 'D2', a: [5, 8], b: [5, 4], value: 0.7, label: 'D2' },
        { t: 'DOT', at: [5, 4] }, w([5, 4], [10, 4]), { t: 'R', a: [10, 4], b: [10, 8], value: 100e3, label: 'chip input 100 kΩ' },
        w([0, 8], [10, 8]), { t: 'GND', at: [5, 8] },
      ],
      adjust: [{ id: 'R1', min: 100, max: 100e3, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [8, 4], name: 'pin' }],
      goals: [
        { text: '+12 V at the input: at most 5 mA in D1', measure: { i: 'D1' }, max: 5e-3 },
        { text: '+12 V at the input: the pin stays below 4.1 V', measure: { v: [10, 4] }, max: 4.1 },
        { text: '−12 V at the input: the pin stays above −0.8 V', measure: { v: [10, 4] }, when: { VIN: -12 }, min: -0.8 },
        { text: 'Normal signal of 3 V: at least 2.9 V at the pin', measure: { v: [10, 4] }, when: { VIN: 3 }, min: 2.9 },
      ],
      solution: { R1: 2200 },
      hint: 'With the wrong cable the pin is held near 4 V. How much voltage is left for R1? With the normal signal, both diodes are off and only a divider remains.',
    },
    {
      id: 'dead-diode',
      kind: 'choice',
      prompt: 'You take a 1N4007 out of a dead power supply and use the diode test of your multimeter. It shows 0.001 V with the probes one way, and 0.001 V with the probes swapped. What does this tell you?',
      options: [
        { text: 'The diode is shorted and must be replaced', correct: true, why: 'It conducts both ways with no drop, so the junction is destroyed. A short is the usual way a rectifier diode fails.' },
        { text: 'The diode is open and must be replaced', why: 'An open diode shows "OL" (over limit) in both directions, because no test current can flow.' },
        { text: 'The diode is healthy and has a low drop', why: 'A healthy silicon diode shows about 0.5 to 0.7 V one way and "OL" the other way.' },
        { text: 'The diode is a Schottky type, not silicon', why: 'A Schottky diode shows about 0.15 to 0.4 V one way, and still blocks the other way.' },
      ],
      hint: 'What must a good diode do when you swap the probes?',
    },
    {
      id: 'backup-supply',
      kind: 'wire',
      prompt: 'Draw a battery backup. The load normally runs from the 12 V adapter. When the adapter fails (0 V), the 9 V battery takes over without a switch. While the adapter works, no current may flow into or out of the battery. You have two Schottky diodes.',
      fixed: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 12, label: 'adapter 12 V' }, { t: 'BAT', id: 'B1', a: [4, 3], b: [4, 6], value: 9 },
        { t: 'R', id: 'RL', a: [11, 3], b: [11, 6], value: 120 }, { t: 'TERM', at: [11, 3], label: 'load' }, w([0, 6], [11, 6]), { t: 'GND', at: [4, 6] },
      ],
      palette: [{ t: 'D', id: 'D1', value: 0.4 }, { t: 'D', id: 'D2', value: 0.4 }],
      analysis: { type: 'dc' },
      probes: [{ at: [11, 3], name: 'load' }],
      goals: [
        { text: 'Adapter on: at least 11.3 V at the load', measure: { v: [11, 3] }, min: 11.3 },
        { text: 'Adapter on: no current in the battery (less than 1 µA)', measure: { i: 'B1' }, min: -1e-6, max: 1e-6 },
        { text: 'Adapter at 0 V: at least 8.3 V at the load', measure: { v: [11, 3] }, when: { V1: 0 }, min: 8.3 },
      ],
      solution: [
        { t: 'D', id: 'D1', a: [0, 0], b: [3, 0], value: 0.4 }, w([3, 0], [11, 0]), w([11, 0], [11, 3]),
        { t: 'D', id: 'D2', a: [4, 3], b: [7, 3], value: 0.4 }, w([7, 3], [11, 3]),
      ],
      hint: 'Each source needs its own one-way path to the load. The diode with the higher voltage behind it switches the other one off.',
    },
    {
      id: 'choose-protection',
      kind: 'choice',
      prompt: 'You design a device that runs from a 12 V battery and draws 0.8 A. A series diode must protect it if someone connects the battery backwards. You want the least heat. Which part do you choose?',
      options: [
        { text: '1N5819: 40 V, 1 A, at most 0.6 V at 1 A', correct: true, why: 'It blocks 12 V with margin, carries 0.8 A and wastes under 0.5 W. Its leakage does no harm here, because it conducts all the time.' },
        { text: '1N4007: 1000 V, 1 A, at most 1.1 V at 1 A', why: 'It works, but it wastes almost twice the power. The 1000 V rating brings nothing in a 12 V circuit.' },
        { text: '1N4148: 75 V, 300 mA, 4 ns recovery time', why: 'It would burn. Its continuous current limit is 300 mA, and speed does not matter for a battery.' },
        { text: 'BZX55C12: 12 V Zener diode, 500 mW', why: 'A Zener in series conducts backwards at 12 V, and 500 mW is too little for 0.8 A in the forward direction.' },
      ],
      hint: 'Check three numbers for each part: reverse voltage, current, then power.',
    },
  ],
} satisfies Lesson as Lesson

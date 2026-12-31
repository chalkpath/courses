import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const T0 = 298.15
const ntcOhms = (r25: number, beta: number, celsius: number) => r25 * Math.exp(beta * (1 / (celsius + 273.15) - 1 / T0))

export default {
  id: 'sensor-types',
  title: 'Choosing sensors: range, resolution, accuracy',
  goal: 'After this you can read a sensor datasheet, turn its output into a physical value, and say whether it is good enough for the job.',
  videos: [
    { id: 'hRAFPdDppzs', focus: 'The difference between accuracy (close to the truth) and precision (close to each other).' },
    { id: 'QINcUi-A7dU', focus: 'A complete NTC thermometer: divider, ADC reading, then the conversion to temperature in code.' },
    { id: 'wpAA3qeOYiI', focus: 'How a magnetic field pushes charges sideways in a conductor and gives a voltage you can measure.' },
    { id: 'nXmkkyw8v5A', focus: 'More on the two kinds of thermistor, NTC and PTC, and where each is used.', optional: true },
  ],
  notes: r`
A **sensor** turns a physical quantity (temperature, force, current) into an electrical one. You choose it by its errors, not by its name.

| Word | Question it answers |
|---|---|
| Range | Smallest and largest value it can measure |
| Resolution | Smallest change it can show |
| Accuracy | How far the reading can be from the truth |
| Repeatability (precision) | How much repeated readings differ |
| Sensitivity | Output change per unit of input, e.g. mV/A |

### NTC thermistor
A resistor whose resistance falls when it gets hot:

$$R = R_{25}\, e^{\,B\left(\frac{1}{T}-\frac{1}{298.15}\right)} \qquad \frac{1}{T}=\frac{1}{298.15}+\frac{1}{B}\ln\frac{R}{R_{25}}$$

$R_{25}$ is the resistance at 25 °C in Ω, $B$ is a constant from the datasheet in kelvin, and $T$ is in **kelvin** (°C + 273.15). Put it in a divider and measure the middle.

The current heats the NTC itself. The error in kelvin is $P/\delta$, where $P$ is the power in it (W) and $\delta$ is the dissipation constant (W/K).

### Hall sensor
Its output voltage follows the magnetic field. Around a current-carrying conductor it measures current without touching the circuit:

$$I = \frac{V_{out}-V_{0}}{S}$$

$V_0$ is the output at zero current (V) and $S$ the sensitivity (V/A).

**Common mistake:** believing the last digit on a display. A sensor with 0.01 °C resolution can still be 0.5 °C wrong.
`,
  schematic: [
    { t: 'VCC', at: [0, 0], label: '3.3 V' },
    { t: 'R', a: [0, 0], b: [0, 3], label: 'R1 10 kΩ' },
    { t: 'R', a: [0, 3], b: [0, 6], label: 'NTC 10 kΩ at 25 °C' },
    { t: 'DOT', at: [0, 3] },
    { t: 'W', a: [0, 3], b: [4, 3] },
    { t: 'TERM', at: [4, 3], label: 'to ADC' },
    { t: 'GND', at: [0, 6] },
  ],
  exercises: [
    {
      id: 'spec-words', kind: 'match',
      prompt: 'Each line comes from a real situation with a temperature sensor. Match it to the property it describes.',
      pairs: [
        ['It works from -40 °C to 125 °C', 'Range'],
        ['Its output moves in steps of 0.0625 °C', 'Resolution'],
        ['It may read up to 0.5 °C away from the true value', 'Accuracy'],
        ['Ten readings of the same bath differ by 0.1 °C', 'Repeatability'],
        ['It gives 10 mV for every degree', 'Sensitivity'],
        ['It needs 8 s to follow a sudden change', 'Response time'],
      ],
      why: 'Resolution, repeatability and accuracy are separate. A constant offset spoils accuracy but not repeatability, and you can remove it by calibration. Poor repeatability cannot be calibrated away.',
    },
    {
      id: 'tap-ntc-side', kind: 'tap',
      prompt: 'RT is an NTC. The output of this divider must **rise when it gets warmer**, but as drawn it falls. You may swap two parts. Tap both of them.',
      hint: 'What does heat do to the resistance of an NTC? On which side of the output does a smaller resistance pull the output up?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 3.3 },
        { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'R1', a: [4, 0], b: [4, 3], value: 10e3 },
        { t: 'R', id: 'RT', a: [4, 3], b: [4, 6], value: 10e3, label: 'RT NTC' },
        { t: 'W', a: [4, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
        { t: 'R', id: 'RF', a: [4, 3], b: [8, 3], value: 1e3 },
        { t: 'C', id: 'CF', a: [8, 3], b: [8, 6], value: 100e-9 }, { t: 'GND', at: [8, 6] },
        { t: 'W', a: [8, 3], b: [11, 3] }, { t: 'TERM', at: [11, 3], label: 'to ADC' },
      ],
      answer: ['R1', 'RT'],
      why: 'With the NTC on top, heat lowers the resistance between the output and 3.3 V, so the output is pulled up. RF and CF only remove noise, and swapping the supply would not change the direction in a useful way.',
      wrong: {
        RF: 'RF carries almost no dc current. It is part of the noise filter and does not decide the direction.',
        CF: 'CF is part of the noise filter. At dc no current flows in it.',
        V1: 'A reversed supply gives a negative voltage, which can damage the ADC.',
      },
    },
    numeric({
      id: 'ntc-resistance',
      vars: { b: [3435, 3950], t: [0, 40, 60, 85] },
      prompt: (v) => r`An NTC has $R_{25}$ = 10 kΩ and $B$ = ${v.b} K. What is its resistance at ${v.t} °C?`,
      hint: 'Work in kelvin. Before you calculate, decide whether the answer must be above or below 10 kΩ.',
      answer: (v) => ntcOhms(10e3, v.b, v.t), unit: 'Ω', tolerance: 0.03,
      solution: (v) => {
        const x = 1 / (v.t + 273.15) - 1 / T0
        return r`T = ${v.t} + 273.15 = ${(v.t + 273.15).toFixed(2)} K.

1/T − 1/298.15 = ${(x * 1e3).toFixed(5)} × 10⁻³ per kelvin. Times $B$: ${(x * v.b).toFixed(4)}.

$R = R_{25}\,e^{x}$ = 10 kΩ × ${Math.exp(x * v.b).toFixed(4)} = **${si(ntcOhms(10e3, v.b, v.t), 'Ω')}**. ${v.t < 25 ? 'Colder than 25 °C, so it is above 10 kΩ.' : 'Hotter than 25 °C, so it is below 10 kΩ.'}`
      },
    }),
    {
      id: 'sketch-ntc-curve', kind: 'sketch',
      prompt: 'An NTC (10 kΩ at 25 °C, $B$ = 3950 K) sits between the output and ground. A 10 kΩ resistor goes to 3.3 V. Draw the output voltage from −40 °C to 120 °C.',
      x: { label: 'Temperature (°C)', min: -40, max: 120 }, y: { label: 'Output', min: 0, max: 3.6, unit: 'V' },
      handles: [-40, -10, 25, 50, 80, 120],
      target: (t) => 3.3 * ntcOhms(10e3, 3950, t) / (ntcOhms(10e3, 3950, t) + 10e3), tolerance: 0.2,
      given: [{ label: '3.3 V supply', f: () => 3.3 }],
      hint: 'One point is easy: where are the two resistances equal? Then think of a very cold and a very hot NTC.',
      why: 'At 25 °C both resistances are equal, so the output is 1.65 V. Far below, the NTC is huge and the output comes close to 3.3 V. Far above, it is small and the output comes close to 0 V. The curve is steepest near the temperature where NTC and resistor are equal, and that is where one degree gives the most volts.',
    },
    numeric({
      id: 'ntc-temperature',
      vars: { v: [0.8, 1, 1.2], b: [3435, 3950] },
      prompt: (v) => r`The NTC below has $R_{25}$ = 10 kΩ and $B$ = ${v.b} K. The ADC measures ${v.v} V at the middle. What is the temperature in °C?`,
      schematic: () => [
        { t: 'VCC', at: [0, 0], label: '3.3 V' },
        { t: 'R', a: [0, 0], b: [0, 3], label: 'R1 10 kΩ' },
        { t: 'R', a: [0, 3], b: [0, 6], label: 'NTC' },
        { t: 'DOT', at: [0, 3] },
        { t: 'W', a: [0, 3], b: [4, 3] },
        { t: 'TERM', at: [4, 3], label: 'to ADC' },
        { t: 'GND', at: [0, 6] },
      ],
      hint: 'First find the NTC resistance from the divider. Then use the second formula in the notes.',
      answer: (v) => 1 / (1 / T0 + Math.log(v.v / (3.3 - v.v)) / v.b) - 273.15, unit: '°C',
      solution: (v) => {
        const ratio = v.v / (3.3 - v.v)
        const inv = 1 / T0 + Math.log(ratio) / v.b
        return r`Current through R1: (3.3 − ${v.v}) / 10 kΩ = ${si((3.3 - v.v) / 10e3, 'A', 4)}.

NTC: ${v.v} V divided by that current = ${si(ratio * 10e3, 'Ω', 4)}.

1/T = 1/298.15 + ln(${ratio.toFixed(4)}) / ${v.b} = ${(inv * 1e3).toFixed(4)} × 10⁻³, so T = ${(1 / inv).toFixed(2)} K.

Subtract 273.15: **${(1 / inv - 273.15).toFixed(1)} °C**.`
      },
    }),
    {
      id: 'build-ntc', kind: 'build',
      prompt: 'Build the NTC divider and check it at two temperatures you know without buying a reference.',
      steps: [
        'Build the divider from the notes with a 10 kΩ NTC (B = 3950 K) and a 10 kΩ 1 % resistor, from 3.3 V.',
        'Predict the output voltage at 0 °C and at 36 °C (held firmly between two fingers) before you measure.',
        'Put the NTC in a thin plastic bag, push it into crushed ice with a little water, stir and wait 3 minutes. Measure the output voltage.',
        'Hold it between two fingers for 2 minutes and measure again.',
        'Convert both voltages to temperature and write down the errors.',
      ],
      checks: [
        {
          ask: 'Output voltage in the ice bath', unit: 'V', min: 2.45, max: 2.62,
          low: 'The NTC seems too warm. Stir the ice and wait longer, and check that no water got into the bag: water is a resistance in parallel. An NTC with a smaller B also reads lower.',
          high: 'Measure the supply first: this circuit needs 3.3 V, not 5 V. If the supply is right, check that R1 is really 10 kΩ and that no wire of the NTC is loose.',
        },
        {
          ask: 'Output voltage between your fingers', unit: 'V', min: 1.2, max: 1.52,
          low: 'That would be warmer than your body. Damp fingers across the bare legs add a resistance in parallel: keep the bag on. Also check that R1 is 10 kΩ.',
          high: 'The NTC is not yet at finger temperature. Hold it more firmly and for longer. If the voltage goes up when you warm it, the NTC and the resistor are swapped.',
        },
        {
          ask: 'You repeat the ice test with a supply of 3.2 V instead of 3.3 V, but the code still divides by 3.3 V. What happens to the temperature it shows?',
          options: [
            { text: 'It is too high, because the lower voltage looks like a smaller NTC', correct: true, why: 'The divider output follows its supply. If the ADC uses the same supply as its reference, this error cancels: such a measurement is called ratiometric.' },
            { text: 'It is too low, because the NTC gets less power', why: 'A little less self-heating changes the temperature by far less than this error, and it would be a real change, not a wrong display.' },
            { text: 'It does not change, because the NTC is still at 0 °C', why: 'The resistance is the same, but the code does not measure resistance. It measures a voltage, and that fell by 3 %.' },
          ],
        },
      ],
      expect: 'Ice bath: NTC about 33.6 kΩ, output about 2.54 V. At 36 °C: about 6.2 kΩ and 1.27 V. Fingers are often cooler (30 to 34 °C), which gives a slightly higher voltage. If your ice reading is off by a constant amount, store it as an offset in the code: that is a one-point calibration.',
    },
    numeric({
      id: 'fs-error', reps: 3,
      vars: { fs: [5, 20, 30], i: [1, 2, 4], pct: [1, 1.5] },
      prompt: (v) => r`A current sensor with a range of ${v.fs} A has an accuracy of ±${v.pct} % **of full scale**. You measure ${v.i} A. How large can the error be, in percent of the reading?`,
      hint: 'First find the error in amperes. It is the same at every current.',
      answer: (v) => v.pct * v.fs / v.i, unit: '%',
      solution: (v) => r`Error in amperes: ${v.pct} % of ${v.fs} A = ${si(v.pct / 100 * v.fs, 'A')}.

Compared with the reading: ${si(v.pct / 100 * v.fs, 'A')} / ${v.i} A = **${+(v.pct * v.fs / v.i).toFixed(2)} %**.

Choose a sensor whose range is only a little larger than your largest value.`,
    }),
    numeric({
      id: 'hall-current', reps: 3,
      vars: { vout: [2.87, 3.05, 2.2, 3.4], s: [0.185, 0.1, 0.066] },
      prompt: (v) => r`A Hall current sensor runs from 5 V. At 0 A it gives 2.5 V and its sensitivity is ${si(v.s, 'V/A')}. It now gives ${v.vout} V. What is the current? (Use a minus sign if it flows in the reverse direction.)`,
      hint: 'Only the distance from the zero-current voltage carries information.',
      answer: (v) => (v.vout - 2.5) / v.s, unit: 'A',
      solution: (v) => r`Change from zero: ${v.vout} − 2.5 = ${(v.vout - 2.5).toFixed(2)} V.

Divide by the sensitivity: ${(v.vout - 2.5).toFixed(2)} V / ${v.s} V/A = **${si((v.vout - 2.5) / v.s, 'A')}**. ${v.vout < 2.5 ? 'The output is below 2.5 V, so the current is reversed.' : ''}`,
    }),
    numeric({
      id: 'hall-step', reps: 3,
      vars: { s: [0.185, 0.1, 0.066], ref: [3.3, 5], n: [10, 12] },
      prompt: (v) => r`A Hall current sensor gives ${si(v.s, 'V/A')}. It is read by an ADC (a circuit that turns a voltage into a whole number) that divides 0 to ${v.ref} V into ${2 ** v.n} equal steps. What change of current is one step?`,
      hint: 'How many volts is one step? The sensitivity tells you how many amperes that is.',
      answer: (v) => v.ref / 2 ** v.n / v.s, unit: 'A',
      solution: (v) => r`One step: ${v.ref} V / ${2 ** v.n} = ${si(v.ref / 2 ** v.n, 'V')}.

In amperes: ${si(v.ref / 2 ** v.n, 'V')} / ${si(v.s, 'V/A')} = **${si(v.ref / 2 ** v.n / v.s, 'A')}**.

This is the resolution. The noise and the offset of the sensor are usually larger, so the accuracy is worse.`,
    }),
    {
      id: 'ntc-fault', kind: 'fault',
      prompt: 'A thermometer shows a wrong temperature. The room is at 25 °C, so RT should be 10 kΩ. RS and CS keep noise from the supply away. Measure, then name the broken part.',
      hint: 'Compare the voltage after RS with the 3.3 V. The drop across RS tells you how much current flows.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 3.3 },
        { t: 'R', id: 'RS', a: [0, 0], b: [4, 0], value: 470 },
        { t: 'C', a: [4, 0], b: [4, 6], label: 'CS 1 µF', value: 1e-6 },
        { t: 'W', a: [4, 0], b: [8, 0] },
        { t: 'R', id: 'R1', a: [8, 0], b: [8, 3], value: 10e3 },
        { t: 'R', id: 'RT', a: [8, 3], b: [8, 6], value: 10e3 },
        { t: 'W', a: [0, 6], b: [8, 6] }, { t: 'GND', at: [0, 6] },
        { t: 'W', a: [8, 3], b: [11, 3] }, { t: 'TERM', at: [11, 3], label: 'to ADC' },
      ],
      faults: [
        { id: 'RT', how: 'open', why: 'A broken sensor wire. No current flows, so there is no drop across RS or R1 and the ADC sees the full 3.3 V. The firmware would report an extremely cold place.' },
        { id: 'RT', how: 'short', why: 'The two sensor wires touch. The output is 0 V, but current still flows: RS drops about twice its normal voltage. The firmware would report an extremely hot place.' },
        { id: 'R1', how: 'open', why: 'The output is 0 V, as with a shorted sensor. But RS has no drop, so no current flows: the break is above the output.' },
        { id: 'RS', how: 'open', why: 'Everything after RS is at 0 V, although the supply is fine.' },
      ],
    },
    numeric({
      id: 'two-point-calibration', reps: 3,
      vars: { r0: [212, 260], r1: [3480, 3616], raw: [900, 1650, 2700], span: [80, 100] },
      prompt: (v) => r`You calibrate a temperature sensor at two points. The raw value is ${v.r0} at 0 °C and ${v.r1} at ${v.span} °C. The output is a straight line. What temperature is a raw value of ${v.raw}, in °C?`,
      hint: 'How many counts belong to one degree? Where does the line start?',
      answer: (v) => (v.raw - v.r0) / (v.r1 - v.r0) * v.span, unit: '°C',
      solution: (v) => r`Counts per degree: (${v.r1} − ${v.r0}) / ${v.span} = ${((v.r1 - v.r0) / v.span).toFixed(2)}.

Counts above zero: ${v.raw} − ${v.r0} = ${v.raw - v.r0}.

Temperature: ${v.raw - v.r0} / ${((v.r1 - v.r0) / v.span).toFixed(2)} = **${((v.raw - v.r0) / (v.r1 - v.r0) * v.span).toFixed(1)} °C**.

Two points remove the offset and the slope error. They do not remove a bend of the curve between them.`,
    }),
    {
      id: 'two-thermometers', kind: 'choice',
      prompt: 'In a stirred ice bath (0.0 °C), sensor A reads 1.52, 1.51, 1.52, 1.53 °C. Sensor B reads -0.4, 0.5, 0.1, -0.3 °C. You have time for one calibration and must read single samples. Which one do you build in?',
      options: [
        { text: 'Sensor A, after subtracting its offset of 1.52 °C', correct: true, why: 'Its readings stay within 0.02 °C of each other. The offset is constant, so one subtraction removes it at this temperature. Check a second temperature to find any gain error.' },
        { text: 'Sensor B, because its average is close to zero', why: 'The average is good, but each single reading can be 0.5 °C wrong, and calibration cannot remove random scatter.' },
        { text: 'Sensor A as it is, because it shows more digits', why: 'More digits means finer resolution. Without the correction every reading is still 1.5 °C wrong.' },
        { text: 'Sensor B, after subtracting its largest error of 0.5 °C', why: 'The error changes sign from reading to reading. Subtracting a fixed 0.5 °C only moves the scatter.' },
      ],
    },
    {
      id: 'pick-sensor', kind: 'match',
      prompt: 'Match each job to a sensor. A **thermocouple** is a joint of two metals that gives some µV per degree and survives great heat. A **Pt100** is a platinum resistor, 100 Ω at 0 °C, accurate and stable for years. A **PIR** sensor sees moving warm bodies.',
      pairs: [
        ['Inside a kiln at 1000 °C', 'Thermocouple'],
        ['A food process that must be right within 0.2 °C for years', 'Pt100'],
        ['Protect a cheap battery pack from heat', 'NTC thermistor'],
        ['Motor current of 20 A without touching the power circuit', 'Hall sensor'],
        ['Switch on a light when a person walks in', 'PIR sensor'],
      ],
      why: 'Start with what kills the wrong candidates: the range, then the accuracy over years, then isolation, then the price. An NTC is cheap and sensitive but not made for 1000 °C. A Pt100 costs more and needs a good amplifier.',
    },
    {
      id: 'ntc-code', kind: 'code',
      prompt: 'Write `celsius(adc)`. The ADC gives 0 to 1023 for 0 to 3.3 V (1024 steps). A 10 kΩ resistor goes to 3.3 V and the NTC (10 kΩ at 25 °C, B = 3950 K) to ground. A broken or shorted sensor must be noticed: return -999 when `adc` is below 10 or above 1013. `log()` is the natural logarithm.',
      hint: 'The NTC divided by the resistor is adc / (1024 − adc). Which type does C use for that division?',
      starter: `float celsius(int adc) {
  float ratio = adc / (1024 - adc);
  return 1 / (1 / 298.15 + log(ratio) / 3950) - 273.15;
}
`,
      tests: [
        { text: 'Half of the supply is 25 °C.', call: 'celsius(512)', expect: 25, tolerance: 0.1 },
        { text: 'A cold sensor.', call: 'celsius(789)', expect: 0.02, tolerance: 0.2 },
        { text: 'A hot sensor.', call: 'celsius(200)', expect: 60.7, tolerance: 0.2 },
        { text: 'A broken wire is an error, not an arctic night.', call: 'celsius(1023)', expect: -999 },
        { text: 'A short circuit is an error too.', call: 'celsius(2)', expect: -999 },
      ],
      solution: `float celsius(int adc) {
  if (adc < 10 || adc > 1013) return -999;
  float ratio = adc / (1024.0 - adc);
  return 1 / (1 / 298.15 + log(ratio) / 3950) - 273.15;
}
`,
      why: 'With two integers, 200 / 824 is 0, and the logarithm of 0 is useless. One float in the division is enough. The limits matter just as much: a heater controlled by a broken NTC sees "very cold" and heats without end.',
    },
    {
      id: 'ntc-divider-tune', kind: 'circuit',
      prompt: 'Design decision. A heat sink works between 60 °C and 100 °C. There the NTC RT falls from 2.49 kΩ to 697 Ω. With 10 kΩ for R1 this range gives only 0.44 V of change. Choose R1 so that it gives much more.',
      hint: 'Where is the curve of a divider steepest: when the two resistances are very different, or when they are close? RT passes through a middle value.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 3.3 }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', id: 'R1', a: [4, 0], b: [4, 3], value: 10e3 },
        { t: 'R', id: 'RT', a: [4, 3], b: [4, 6], value: 2486 },
        { t: 'W', a: [4, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
        { t: 'W', a: [4, 3], b: [7, 3] }, { t: 'TERM', at: [7, 3], label: 'to ADC' },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [7, 3], name: 'ADC' }],
      adjust: [{ id: 'R1', min: 100, max: 100e3, e12: true }],
      goals: [
        { text: 'At 60 °C the ADC sees at least 2.1 V', measure: { v: [7, 3] }, when: { RT: 2486 }, min: 2.1 },
        { text: 'At 100 °C it sees at most 1.3 V', measure: { v: [7, 3] }, when: { RT: 697 }, max: 1.3 },
        { text: 'Heat in the NTC at 100 °C, at most 3 mW', measure: { p: 'RT' }, when: { RT: 697 }, max: 0.003 },
      ],
      solution: { R1: 1200 },
    },
    numeric({
      id: 'self-heating',
      vars: { vcc: [3.3, 5], delta: [0.002, 0.005], err: [0.1, 0.2] },
      prompt: (v) => r`Design decision. An NTC sits in a divider with an equal resistor, supplied from ${v.vcc} V all the time. Its dissipation constant is ${si(v.delta, 'W/K')}. Self-heating may add at most ${v.err} K. What is the smallest NTC resistance you can accept?`,
      hint: 'How much power may the NTC turn into heat? With two equal resistors, what voltage is across it?',
      answer: (v) => (v.vcc / 2) ** 2 / (v.delta * v.err), unit: 'Ω',
      solution: (v) => {
        const p = v.delta * v.err
        const min = (v.vcc / 2) ** 2 / p
        return r`Allowed power: ${si(v.delta, 'W/K')} × ${v.err} K = ${si(p, 'W')}.

Equal resistors, so the NTC has ${v.vcc / 2} V across it. $R = V^2/P$ = ${((v.vcc / 2) ** 2).toFixed(3)} / ${si(p, 'W')} = **${si(min, 'Ω')}**.

Common NTC values are 10, 22, 47 and 100 kΩ, so choose ${si([10e3, 22e3, 47e3, 100e3].find((x) => x >= min)!, 'Ω')}. The other way out is to power the divider from a GPIO pin only while you measure.`
      },
    }),
  ],
} satisfies Lesson

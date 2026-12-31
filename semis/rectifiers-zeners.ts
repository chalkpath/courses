import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part, XY } from '../../types'

const r = String.raw
const w = (a: XY, b: XY): Part => ({ t: 'W', a, b })

export default {
  id: 'rectifiers-zeners',
  title: 'Rectifiers, smoothing and Zener clamps',
  goal: 'After this you can size the bridge, the smoothing capacitor and the Zener or TVS clamp of a small DC supply.',
  videos: [
    { id: 'RiRyzLl4Y8U', focus: 'Follow the current through half-wave and full-wave bridge rectifiers, then see what the capacitor does to the output.' },
    { id: 'cyhzpFqXwdA', focus: 'See a complete small AC to DC supply built from diodes.' },
    { id: 'jfstUsnCmao', focus: 'How to use a Zener diode in practice, and why not all of them behave equally well.' },
    { id: 'MzxBBXpgwrE', focus: 'A practical look at parts that protect a circuit from voltage surges.', optional: true },
  ],
  notes: r`
A **bridge rectifier** turns both halves of an AC wave into pulses of the same polarity. A big capacitor then fills the gaps between the pulses.

**Peak.** A transformer is rated in RMS volts. The capacitor charges to the peak, minus two diode drops:

$$V_{pk} = \sqrt{2}\,V_{rms} - 2V_F$$

**Ripple.** Between two pulses the load $I$ (A) empties the capacitor $C$ (F). With $f_r$ pulses per second:

$$\Delta V \approx \frac{I}{f_r\,C}$$

A bridge on 60 Hz mains gives $f_r$ = 120 Hz. This formula is slightly pessimistic, which is good for design. Example: 0.5 A and 2200 µF give 1.9 V of ripple.

**Zener diode.** It conducts backwards at a chosen voltage $V_Z$. Used as a small shunt regulator, it needs a series resistor. Size it for the *worst* case, lowest supply and highest load:

$$R \le \frac{V_{in,min} - V_Z}{I_{Z,min} + I_{L,max}}$$

Then check the Zener power at the *opposite* corner: highest supply, no load.

**TVS diode.** A Zener-like part made for short, strong pulses. Check two numbers: its stand-off voltage must be above the highest normal supply, and its clamping voltage must be below what your chip survives.

**Common mistakes:** reading "12 V AC" as 12 V DC (the peak is 17 V), and forgetting that electrolytic capacitors may be 20 % smaller than printed.`,
  schematic: [
    { t: 'BAT', a: [0, 0], b: [0, 4], label: 'Vin' },
    { t: 'R', a: [0, 0], b: [4, 0], label: 'R' },
    { t: 'Z', a: [4, 4], b: [4, 0], label: 'BZX55C5V1' },
    { t: 'W', a: [4, 0], b: [10, 0] },
    { t: 'R', a: [10, 0], b: [10, 4], label: 'load' },
    { t: 'W', a: [0, 4], b: [10, 4] },
    { t: 'DOT', at: [4, 0] },
    { t: 'GND', at: [4, 4] },
  ],
  exercises: [
    numeric({
      id: 'peak-dc',
      reps: 3,
      vars: { vrms: [6, 9, 12, 15, 18, 24], vf: [0.7, 0.9] },
      prompt: (v) => r`A transformer gives ${v.vrms} V **RMS**. A bridge follows, each diode drops ${v.vf} V. To which voltage does the smoothing capacitor charge when almost no load is connected?`,
      answer: (v) => Math.SQRT2 * v.vrms - 2 * v.vf,
      unit: 'V',
      hint: 'The capacitor sees the top of the wave, not its RMS value. How many diodes are in the path at the same time?',
      solution: (v) => r`Peak: √2 × ${v.vrms} V = ${si(Math.SQRT2 * v.vrms, 'V', 4)}.

Two diodes are in series in the path: 2 × ${v.vf} V = ${si(2 * v.vf, 'V')}.

Capacitor: **${si(Math.SQRT2 * v.vrms - 2 * v.vf, 'V')}**. Its voltage rating must be higher still, because mains may be 10 % high and an unloaded transformer gives more than its label.`,
    }),
    {
      id: 'bridge-path',
      kind: 'tap',
      prompt: 'At this moment the **upper** end of the AC source is positive. Tap the two diodes that carry the current.',
      parts: [
        { t: 'AC', a: [0, 3], b: [0, 6], label: '12 V AC' }, w([0, 3], [4, 3]),
        { t: 'D', id: 'D1', a: [4, 3], b: [4, 0], value: 0.7, label: 'D1' }, { t: 'D', id: 'D2', a: [8, 3], b: [8, 0], value: 0.7, label: 'D2' },
        { t: 'D', id: 'D3', a: [4, 10], b: [4, 7], value: 0.7, label: 'D3' }, { t: 'D', id: 'D4', a: [8, 10], b: [8, 7], value: 0.7, label: 'D4' },
        w([4, 3], [4, 7]), w([8, 3], [8, 7]), { t: 'DOT', at: [4, 3] }, { t: 'DOT', at: [8, 6] }, w([0, 6], [8, 6]),
        w([4, 0], [12, 0]), w([4, 10], [12, 10]), { t: 'R', a: [12, 0], b: [12, 10], label: 'load' }, { t: 'GND', at: [12, 10] },
      ],
      answer: ['D1', 'D4'],
      wrong: {
        D2: 'Its anode is at the lower end of the source, which is negative now. D2 works in the other half-cycle.',
        D3: 'Its cathode is at the upper end of the source, the most positive point now. It is reverse biased.',
      },
      hint: 'Start at the upper end of the source and follow the arrows. The current must go down through the load and then back to the lower end.',
      why: 'Upper end, D1, load from top to bottom, D4, lower end. In the next half-cycle it is D2 and D3, and the current goes through the load in the same direction again. That is the whole trick of the bridge.',
    },
    {
      id: 'bridge-no-capacitor',
      kind: 'sketch',
      prompt: 'A bridge rectifier feeds a resistor. There is **no** capacitor. The input is a sine wave of 10 V peak and each diode drops 0.7 V. Draw the output voltage for one input period.',
      x: { label: 'Angle', min: 0, max: 360, unit: '°' },
      y: { label: 'Voltage', min: -12, max: 12, unit: 'V' },
      handles: [0, 45, 90, 135, 180, 225, 270, 315, 360],
      target: (a) => Math.max(0, 10 * Math.abs(Math.sin((a * Math.PI) / 180)) - 1.4),
      tolerance: 0.9,
      given: [{ label: 'input', f: (a) => 10 * Math.sin((a * Math.PI) / 180) }],
      hint: 'The output can never be negative. How many humps come out for one input period?',
      why: 'Both halves come out positive: two humps per period, so 120 per second on 60 Hz mains. The top is 10 V − 2 × 0.7 V = 8.6 V. Near each zero crossing, while the input is below 1.4 V, no diode conducts and the output stays at 0 V.',
    },
    {
      id: 'ripple-lab',
      kind: 'lab',
      lab: 'rectifier',
      prompt: 'Compare half-wave (one diode, one pulse per cycle) and bridge rectification with the same load. Then change the capacitor and the load current. Find out what sets the ripple, and why the bridge needs only about half the capacitance. Finish with the supply for a 7812, a 12 V regulator chip.',
    },
    numeric({
      id: 'ripple-voltage',
      reps: 3,
      vars: { i: [0.1, 0.25, 0.5, 1], c: [1000e-6, 2200e-6, 4700e-6] },
      prompt: (v) => r`A bridge on 60 Hz mains (through a transformer) charges ${Math.round(v.c * 1e6)} µF. The load draws ${si(v.i, 'A')}. Estimate the **ripple**, peak to peak.`,
      answer: (v) => v.i / (120 * v.c),
      unit: 'V',
      hint: 'How often per second does a bridge refill the capacitor?',
      solution: (v) => r`Two pulses per period: f = 2 × 60 Hz = 120 Hz.

ΔV = I / (f C) = ${si(v.i, 'A')} / (120 Hz × ${Math.round(v.c * 1e6)} µF) = **${si(v.i / (120 * v.c), 'V')}**. Twice the current gives twice the ripple, twice the capacitance gives half.`,
    }),
    {
      id: 'draw-the-bridge',
      kind: 'wire',
      prompt: 'Draw the complete supply: a bridge from four diodes and the smoothing capacitor. The transformer winding gives 17 V peak at 60 Hz. The load is already there. The scope shows the voltage at "+".',
      fixed: [
        { t: 'AC', id: 'T1', a: [0, 3], b: [0, 6], value: 17, freq: 60, label: '17 V peak' },
        { t: 'R', id: 'RL', a: [14, 0], b: [14, 10], value: 100 }, { t: 'TERM', at: [14, 0], label: '+' }, { t: 'GND', at: [14, 10] },
      ],
      palette: [
        { t: 'D', id: 'D1', value: 0.7 }, { t: 'D', id: 'D2', value: 0.7 }, { t: 'D', id: 'D3', value: 0.7 }, { t: 'D', id: 'D4', value: 0.7 },
        { t: 'CP', id: 'C1', value: 1000e-6 },
      ],
      analysis: { type: 'transient', stop: 0.1, from: 0.05 },
      probes: [{ at: [14, 0], name: 'output' }],
      goals: [
        { text: 'The output never falls below 13 V', measure: { v: [14, 0] }, stat: 'min', min: 13 },
        { text: 'Ripple at most 1.4 V peak to peak', measure: { v: [14, 0] }, stat: 'pp', max: 1.4 },
      ],
      solution: [
        w([0, 3], [5, 3]), w([0, 6], [9, 6]), w([5, 3], [5, 7]), w([9, 3], [9, 7]),
        { t: 'D', id: 'D1', a: [5, 3], b: [5, 0], value: 0.7 }, { t: 'D', id: 'D2', a: [9, 3], b: [9, 0], value: 0.7 },
        { t: 'D', id: 'D3', a: [5, 10], b: [5, 7], value: 0.7 }, { t: 'D', id: 'D4', a: [9, 10], b: [9, 7], value: 0.7 },
        w([5, 0], [14, 0]), w([5, 10], [14, 10]), { t: 'CP', id: 'C1', a: [11, 0], b: [11, 10], value: 1000e-6 },
      ],
      hint: 'Two diodes have their cathodes together: that point is "+". Two have their anodes together: that point is ground. Each end of the winding goes between one of the first pair and one of the second pair. If the ripple is about twice too large, one half-cycle is missing.',
    },
    numeric({
      id: 'valley-voltage',
      vars: { vrms: [9, 12], i: [0.2, 0.5, 0.8], c: [2200e-6, 3300e-6, 4700e-6] },
      prompt: (v) => r`A transformer gives ${si(v.vrms, 'V')} RMS at 60 Hz. A bridge of 1N4007 diodes (take 0.9 V each) charges ${Math.round(v.c * 1e6)} µF. The load draws ${si(v.i, 'A')}. What is the **lowest** output voltage, at the bottom of the ripple?`,
      answer: (v) => Math.SQRT2 * v.vrms - 1.8 - v.i / (120 * v.c),
      unit: 'V',
      hint: 'Start with the peak. Two diodes conduct at the same time. The capacitor is refilled twice per mains cycle.',
      solution: (v) => r`Peak of the wave: √2 × ${si(v.vrms, 'V')} = ${si(Math.SQRT2 * v.vrms, 'V', 4)}.

After two diodes: ${si(Math.SQRT2 * v.vrms, 'V', 4)} − 1.8 V = ${si(Math.SQRT2 * v.vrms - 1.8, 'V', 4)}.

Ripple: ${si(v.i, 'A')} / (120 Hz × ${Math.round(v.c * 1e6)} µF) = ${si(v.i / (120 * v.c), 'V')}.

Lowest point: **${si(Math.SQRT2 * v.vrms - 1.8 - v.i / (120 * v.c), 'V')}**. A regulator after this capacitor must still work at this voltage.`,
    }),
    {
      id: 'ripple-doubled',
      kind: 'choice',
      prompt: 'A bridge supply on 60 Hz worked well for years. Now its ripple is about twice as large, and the oscilloscope shows a ripple frequency of 60 Hz. What failed?',
      options: [
        { text: 'One diode of the bridge is open', correct: true, why: 'One of the two half-cycles is lost, so the capacitor is refilled 60 times per second. It must last twice as long.' },
        { text: 'One diode of the bridge is shorted', why: 'A shorted diode puts a short across the transformer in every other half-cycle. The fuse blows or the transformer burns.' },
        { text: 'The capacitor has lost half its value', why: 'This also doubles the ripple, but both half-cycles still arrive: the frequency would stay at 120 Hz.' },
        { text: 'The load now draws half the current', why: 'Less load current means less ripple, not more. It also cannot change the ripple frequency.' },
      ],
      hint: 'Two faults could double the ripple. Only one of them also changes the frequency.',
    },
    numeric({
      id: 'capacitor-size',
      vars: { i: [0.25, 0.5, 1], dv: [1, 1.5, 2] },
      prompt: (v) => r`A bridge rectifier on 60 Hz mains (through a transformer) feeds a ${si(v.i, 'A')} load. The ripple must stay below ${si(v.dv, 'V')} even when the electrolytic capacitor is 20 % below its printed value. What **printed capacitance** do you need at least?`,
      answer: (v) => v.i / (120 * v.dv) / 0.8,
      unit: 'F',
      hint: 'Find the capacitance the circuit really needs. Then ask which printed value still gives that much after losing 20 %.',
      solution: (v) => r`Needed: C = I / (f × ΔV) = ${si(v.i, 'A')} / (120 Hz × ${si(v.dv, 'V')}) = ${Math.round((v.i / (120 * v.dv)) * 1e6)} µF.

The real part may be only 80 % of its label: ${Math.round((v.i / (120 * v.dv)) * 1e6)} µF / 0.8 = **${Math.round((v.i / (120 * v.dv) / 0.8) * 1e6)} µF**. Take the next standard value above it.`,
    }),
    {
      id: 'ripple-against-peaks',
      kind: 'circuit',
      prompt: 'Now choose the capacitor. The winding gives 17 V peak and has 0.2 Ω of resistance. A large capacitor makes the ripple small, but then the diodes conduct only for a short moment and the current comes in high, short peaks that heat the transformer. Find a value that meets both limits.',
      parts: [
        { t: 'AC', id: 'T1', a: [0, 3], b: [0, 6], value: 17, freq: 60, label: '17 V peak, 60 Hz' }, { t: 'R', id: 'RW', a: [0, 3], b: [4, 3], value: 0.2, label: 'winding 0.2 Ω' },
        { t: 'D', id: 'D1', a: [4, 3], b: [4, 0], value: 0.7, label: 'D1' }, { t: 'D', id: 'D2', a: [8, 3], b: [8, 0], value: 0.7, label: 'D2' },
        { t: 'D', id: 'D3', a: [4, 10], b: [4, 7], value: 0.7, label: 'D3' }, { t: 'D', id: 'D4', a: [8, 10], b: [8, 7], value: 0.7, label: 'D4' },
        w([4, 3], [4, 7]), w([8, 3], [8, 7]), { t: 'DOT', at: [4, 3] }, { t: 'DOT', at: [8, 6] }, w([0, 6], [8, 6]),
        w([4, 0], [14, 0]), w([4, 10], [14, 10]), { t: 'CP', id: 'C1', a: [11, 0], b: [11, 10], value: 470e-6 }, { t: 'R', id: 'RL', a: [14, 0], b: [14, 10], value: 30 },
        { t: 'GND', at: [11, 10] },
      ],
      adjust: [{ id: 'C1', min: 100e-6, max: 10e-3, e12: true }],
      analysis: { type: 'transient', stop: 0.1, from: 0.05 },
      probes: [{ at: [13, 0], name: 'output' }],
      goals: [
        { text: 'Ripple at most 2 V peak to peak', measure: { v: [13, 0] }, stat: 'pp', max: 2 },
        { text: 'The regulator behind it needs at least 12 V at every moment', measure: { v: [13, 0] }, stat: 'min', min: 12 },
        { text: 'Current peaks in the winding at most 3.5 A', measure: { i: 'RW' }, stat: 'max', max: 3.5 },
      ],
      solution: { C1: 1800e-6 },
      hint: 'Use the ripple formula for the smallest value, with about 0.5 A of load. Then go no higher than you must.',
    },
    numeric({
      id: 'zener-resistor',
      vars: { vin: [9, 10.8, 12], il: [5e-3, 10e-3, 15e-3] },
      prompt: (v) => r`A BZX55C5V1 Zener (5.1 V) supplies a small circuit that draws up to ${si(v.il, 'A')}. The input never falls below ${si(v.vin, 'V')}. The Zener must always keep 5 mA, its datasheet test current. What is the **largest** series resistor you may use?`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 4], label: si(v.vin, 'V') },
        { t: 'R', a: [0, 0], b: [4, 0], label: 'R = ?' },
        { t: 'Z', a: [4, 4], b: [4, 0], label: '5.1 V' },
        { t: 'W', a: [4, 0], b: [8, 0] },
        { t: 'R', a: [8, 0], b: [8, 4], label: 'load' },
        { t: 'W', a: [0, 4], b: [8, 4] },
        { t: 'GND', at: [4, 4] },
      ],
      answer: (v) => (v.vin - 5.1) / (v.il + 5e-3),
      unit: 'Ω',
      hint: 'The resistor carries the load current and the Zener current together.',
      solution: (v) => r`Current through R: ${si(v.il, 'A')} + 5 mA = ${si(v.il + 5e-3, 'A')}.

Voltage across R: ${si(v.vin, 'V')} − 5.1 V = ${si(v.vin - 5.1, 'V')}.

R = ${si(v.vin - 5.1, 'V')} / ${si(v.il + 5e-3, 'A')} = **${si((v.vin - 5.1) / (v.il + 5e-3), 'Ω')}**. Take the next standard value below. Then check the Zener power at the highest input with no load: this part allows 500 mW.`,
    }),
    {
      id: 'zener-regulator',
      kind: 'circuit',
      prompt: 'Design a 5.1 V Zener regulator for an input from 9 V to 15 V. The load draws about 10 mA, but it may also be unplugged. Choose R1 for both corners.',
      parts: [
        { t: 'V', id: 'VIN', a: [0, 0], b: [0, 4], value: 12 }, { t: 'R', id: 'R1', a: [0, 0], b: [5, 0], value: 1000 },
        { t: 'Z', id: 'Z1', a: [5, 4], b: [5, 0], value: 5.1 }, { t: 'DOT', at: [5, 0] }, w([5, 0], [10, 0]),
        { t: 'R', id: 'RL', a: [10, 0], b: [10, 4], value: 510 }, w([0, 4], [10, 4]), { t: 'GND', at: [5, 4] },
      ],
      adjust: [{ id: 'R1', min: 47, max: 4700, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [8, 0], name: 'output' }],
      goals: [
        { text: '9 V in, load connected: at least 5 V out', measure: { v: [10, 0] }, when: { VIN: 9 }, min: 5 },
        { text: '15 V in, load connected: at most 5.3 V out', measure: { v: [10, 0] }, when: { VIN: 15 }, max: 5.3 },
        { text: '15 V in, load unplugged: at most 200 mW in the Zener', measure: { p: 'Z1' }, when: { VIN: 15, RL: 10e6 }, max: 0.2 },
      ],
      solution: { R1: 330 },
      hint: 'The lowest input with the load gives the largest R1. The highest input without the load gives the smallest R1.',
    },
    {
      id: 'zener-overload',
      kind: 'build',
      prompt: 'Build a Zener regulator and find the load at which it stops regulating.',
      steps: [
        'Connect a fresh 9 V battery to a 470 Ω resistor and a 5.1 V Zener (BZX55C5V1 or 1N4733A). The Zener band goes to the resistor, the other end to ground.',
        'Before measuring, calculate the current in the 470 Ω resistor. This is all the current you can share between Zener and load.',
        'Measure the output without a load, then with 1 kΩ, 470 Ω and 220 Ω from output to ground.',
        'For each load, calculate how much current is left for the Zener.',
        'Remove the Zener and measure with 220 Ω again.',
      ],
      checks: [
        { ask: 'Output voltage without a load', unit: 'V', min: 4.5, max: 5.5, low: 'About 0.7 V: the Zener is the wrong way round. Its band goes to the resistor. About 3 V: read the type, it may be a 3.3 V Zener.', high: 'About 9 V: the Zener is not connected. Check that both legs sit in the right rows.' },
        { ask: 'Output voltage with the 220 Ω load', unit: 'V', min: 2.5, max: 3.2, low: 'Is the battery weak? Under this load a tired 9 V battery falls to 7 V or less. Measure it now.', high: 'Near 4.5 V: that is the 470 Ω load. Near 5 V: the load is not connected.' },
        {
          ask: 'Which was the first load that the regulator could no longer hold at about 5 V?',
          options: [
            { text: '470 Ω', correct: true, why: 'It would need 10.9 mA at 5.1 V, but only about 8.3 mA can come through the resistor.' },
            { text: '1 kΩ', why: 'It takes 5.1 mA and leaves about 3 mA for the Zener. If your output fell already here, the battery is weak or the series resistor is larger than 470 Ω.' },
            { text: '220 Ω', why: 'With 470 Ω the output is already several tenths of a volt lower. Compare the readings with the one without a load again.' },
          ],
        },
        {
          ask: 'What changed at 220 Ω when you removed the Zener?',
          options: [
            { text: 'Almost nothing', correct: true, why: 'The Zener had no current any more. Only the divider of 470 Ω and 220 Ω was left.' },
            { text: 'The output went up to about 9 V', why: 'This happens without a load. With 220 Ω connected, the resistors divide the voltage. Check that the load is still in place.' },
            { text: 'The output went down to about 0 V', why: 'Then the load or the series resistor lost its contact when you pulled the Zener out.' },
          ],
        },
      ],
      expect: r`About 8.3 mA is available. Without load and with 1 kΩ you should read near 5.1 V. The 1N4733A is specified at a much higher current, so it may read a few tenths lower.

With 470 Ω the load would need 10.9 mA. There is not enough: the Zener (almost) switches off and you read about 4.5 V, or a little less because a 5.1 V Zener turns off softly. With 220 Ω you read about 2.9 V, and the same with the Zener removed. Once it is starved, it is only a divider.`,
    },
    {
      id: 'zener-supply-faults',
      kind: 'fault',
      prompt: 'This small 5 V supply has a diode against reversed polarity, a series resistor and a 5.1 V Zener. The load does not get its 5 V. Find out why.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 4], value: 12, label: '12 V' }, { t: 'D', id: 'D1', a: [0, 0], b: [4, 0], value: 0.7, label: 'D1' },
        { t: 'R', id: 'R1', a: [4, 0], b: [9, 0], value: 470 }, { t: 'Z', id: 'Z1', a: [9, 4], b: [9, 0], value: 5.1, label: 'Z1 5.1 V' }, { t: 'DOT', at: [9, 0] },
        w([9, 0], [14, 0]), { t: 'R', a: [14, 0], b: [14, 4], value: 1000, label: 'load 1 kΩ' }, w([0, 4], [14, 4]), { t: 'GND', at: [9, 4] },
      ],
      faults: [
        { id: 'R1', how: 'open', why: 'The output is 0 V, and D1 drops almost nothing. So no current flows: the path is broken after D1. A shorted Zener also gives 0 V, but then a large current flows and D1 drops its full 0.7 V.' },
        { id: 'Z1', how: 'short', why: 'The output is 0 V, but D1 drops 0.7 V: current is flowing. All of it goes through R1 into the short. With an open R1, D1 would drop almost nothing.' },
        { id: 'D1', how: 'open', why: 'There are 12 V before D1 and 0 V after it. Everything behind it is dead because nothing arrives.' },
      ],
      hint: 'The drop across D1 is your ammeter: about 0.7 V means that current flows, almost nothing means that it does not.',
    },
    numeric({
      id: 'zener-heat',
      vars: { vmax: [12, 15, 18], res: [220, 330, 470], vz: [3.3, 5.1] },
      prompt: (v) => r`A Zener regulator has a ${v.vz} V Zener and a ${v.res} Ω series resistor. The input can rise to ${v.vmax} V, and the load can be unplugged. What is the highest **power in the Zener**?`,
      answer: (v) => ((v.vmax - v.vz) / v.res) * v.vz,
      unit: 'W',
      hint: 'Without a load, all the current of the resistor has only one way to go.',
      solution: (v) => r`Current in the resistor: (${v.vmax} V − ${v.vz} V) / ${v.res} Ω = ${si((v.vmax - v.vz) / v.res, 'A')}. Without a load the Zener takes all of it.

P = ${v.vz} V × ${si((v.vmax - v.vz) / v.res, 'A')} = **${si(((v.vmax - v.vz) / v.res) * v.vz, 'W')}**. A 500 mW Zener should not run above about half of its rating${((v.vmax - v.vz) / v.res) * v.vz > 0.25 ? ', so this design needs a larger resistor or a 1.3 W type' : ', so this design is fine'}.`,
    }),
    {
      id: 'industrial-input',
      kind: 'circuit',
      prompt: 'A 24 V machine sensor must drive a 5 V logic input. "On" can be anything from 15 V to 30 V. "Off" can be up to 5 V, because the sensor leaks. The divider R1, R2 sets the level and the Zener clamps the rest. Choose R1 and R2.',
      parts: [
        { t: 'V', id: 'VIN', a: [0, 0], b: [0, 4], value: 24 }, { t: 'R', id: 'R1', a: [0, 0], b: [5, 0], value: 1000 },
        { t: 'R', id: 'R2', a: [5, 0], b: [5, 4], value: 10e3 }, { t: 'DOT', at: [5, 0] }, w([5, 0], [13, 0]), { t: 'Z', id: 'Z1', a: [10, 4], b: [10, 0], value: 5.1 },
        { t: 'DOT', at: [10, 0] }, { t: 'TERM', at: [13, 0], label: 'logic input' }, w([0, 4], [10, 4]), { t: 'GND', at: [5, 4] },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 100e3, e12: true }, { id: 'R2', min: 470, max: 47e3, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [8, 0], name: 'input' }],
      goals: [
        { text: 'Weakest "on", 15 V: at least 3.5 V at the logic input', measure: { v: [13, 0] }, when: { VIN: 15 }, min: 3.5 },
        { text: 'Strongest "off", 5 V: at most 1.5 V at the logic input', measure: { v: [13, 0] }, when: { VIN: 5 }, max: 1.5 },
        { text: 'Highest "on", 30 V: at most 5.3 V at the logic input', measure: { v: [13, 0] }, when: { VIN: 30 }, max: 5.3 },
        { text: '30 V: at most 125 mW in R1', measure: { p: 'R1' }, when: { VIN: 30 }, max: 0.125 },
        { text: '15 V: at least 1 mA from the sensor, so that the cable does not pick up noise', measure: { i: 'R1' }, when: { VIN: 15 }, min: 1e-3 },
      ],
      solution: { R1: 10e3, R2: 3900 },
      hint: 'The first two goals only depend on the ratio R2 / (R1 + R2). Find its range first. Then the power sets the size of R1.',
    },
    {
      id: 'choose-tvs',
      kind: 'choice',
      prompt: 'A board runs from a 24 V industrial supply that may vary by ±10 %. The input chip is destroyed above 50 V. You add a TVS diode from the SMBJ series against surges. Which one?',
      options: [
        { text: 'SMBJ28A: stand-off 28 V, clamps at 45.4 V', correct: true, why: 'It stays quiet at the highest normal supply, 26.4 V, and holds a full-rated surge below 50 V.' },
        { text: 'SMBJ24A: stand-off 24 V, clamps at 38.9 V', why: 'The supply may reach 26.4 V, above the stand-off voltage. The part could leak and heat up in normal use.' },
        { text: 'SMBJ33A: stand-off 33 V, clamps at 53.3 V', why: 'It never disturbs the supply, but during a full surge it lets 53.3 V through. The chip is already dead.' },
        { text: 'SMBJ12A: stand-off 12 V, clamps at 19.9 V', why: 'It would conduct all the time on 24 V. It would burn, or short the supply.' },
      ],
      hint: 'First calculate the highest normal supply. The part must lie between that and the chip limit.',
    },
  ],
} satisfies Lesson as Lesson

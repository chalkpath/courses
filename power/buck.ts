import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw
const F = 580e3
/** A 5 V output held by a bench supply, with the feedback divider of a converter. FB is at [4, 3]. */
const divider = (r1: Part, low: Part[]): Part[] => [
  { t: 'V', a: [0, 0], b: [0, 9], id: 'V1', value: 5 }, { t: 'GND', at: [0, 9] }, { t: 'W', a: [0, 0], b: [4, 0] }, r1, { t: 'DOT', at: [4, 3] },
  { t: 'W', a: [4, 3], b: [7, 3] }, { t: 'TERM', at: [7, 3], label: 'FB pin' }, ...low, { t: 'GND', at: [4, 9] },
]
const ripple = (vin: number, vout: number, l: number) => (vout * (1 - vout / vin)) / (F * l)

export default {
  id: 'buck',
  title: 'The buck converter',
  goal: 'After this you can choose the inductor, capacitors and switches of a buck converter and check every rating.',
  videos: [
    { id: 'vQtKPedhi84', focus: 'Why chopping the input and smoothing it with an inductor gives an output equal to duty cycle times input.' },
    { id: 'IpoI6ERn5zM', focus: 'A first design pass: how the values of the components follow from ripple and current.' },
    { id: '5-YWAdxcHdk', focus: 'What the input capacitor does, and the different jobs of ceramic and electrolytic types.' },
    { id: 'UzxCCL6y2Hg', focus: 'What changes when a second MOSFET replaces the diode.', optional: true },
    { id: 'FqT_Ofd54fo', focus: 'Component selection for a real switching regulator chip, from datasheet to schematic.', optional: true },
  ],
  notes: r`
**A buck converter connects the input to an inductor in short pulses. The inductor and output capacitor average the pulses into a lower DC voltage, with little heat.**

$$D = \frac{V_{out}}{V_{in}} \qquad \Delta I_L = \frac{V_{out}(1-D)}{f L}$$

$D$ is the duty cycle (part of the time the high switch is on), $f$ the switching frequency in Hz, $L$ the inductance in H, $\Delta I_L$ the peak-to-peak ripple current. This holds while the inductor current never reaches zero.

**Choose in this order**

1. **L**: aim for $\Delta I_L$ of 20 to 40 % of the maximum load, inside the range the chip's datasheet allows.
2. **Saturation**: $I_{peak} = I_{out} + \Delta I_L/2$. The inductor's $I_{sat}$ must be higher, ideally above the chip's current limit.
3. **Output capacitor**: $\Delta V \approx \frac{\Delta I_L}{8 f C} + \Delta I_L \cdot ESR$. ESR is the capacitor's internal series resistance.
4. **Input capacitor**: it carries pulses. $I_{RMS} = I_{out}\sqrt{D(1-D)}$. Check its ripple-current rating and place it touching the switches.
5. **Low side**: a Schottky diode loses $V_F I_{out}(1-D)$. A synchronous MOSFET loses $I_{out}^2 R_{DS(on)}(1-D)$, usually much less.

**Example.** 12 V to 5 V, 580 kHz, 3.3 µH: $D$ = 0.417, $\Delta I_L$ = 1.52 A. At 3 A load the peak is 3.76 A.

**Common mistake:** trusting the printed value of a ceramic capacitor. A small 22 µF, 10 V part can lose half its capacitance at 5 V DC. Read the DC-bias curve.
`,
  schematic: [
    { t: 'V', a: [0, 0], b: [0, 4], label: 'Vin' }, { t: 'W', a: [0, 0], b: [3, 0] },
    { t: 'C', a: [3, 0], b: [3, 4], label: 'Cin' },
    { t: 'SW', a: [3, 0], b: [6, 0], label: 'high side' }, { t: 'DOT', at: [6, 0] },
    { t: 'D', a: [6, 4], b: [6, 0], label: 'low side' },
    { t: 'L', a: [6, 0], b: [10, 0], label: 'L' },
    { t: 'C', a: [10, 0], b: [10, 4], label: 'Cout' }, { t: 'W', a: [10, 0], b: [13, 0] },
    { t: 'R', a: [13, 0], b: [13, 4], label: 'load' },
    { t: 'W', a: [0, 4], b: [13, 4] }, { t: 'GND', at: [0, 4] },
  ],
  exercises: [
    numeric({
      id: 'on-time',
      reps: 3,
      vars: { vin: [9, 12, 24], vout: [3.3, 5], f: [150e3, 580e3] },
      prompt: (v) => r`A buck converter makes ${si(v.vout, 'V')} from ${si(v.vin, 'V')} at ${si(v.f, 'Hz')}. How **long** is the high switch on in each cycle?`,
      answer: (v) => v.vout / v.vin / v.f,
      unit: 's',
      hint: 'First the duty cycle, then its share of one period.',
      solution: (v) => r`$D$ = ${v.vout} / ${v.vin} = ${(v.vout / v.vin).toFixed(3)}. One period is 1 / ${si(v.f, 'Hz')} = ${si(1 / v.f, 's')}.

On time: ${(v.vout / v.vin).toFixed(3)} × ${si(1 / v.f, 's')} = **${si(v.vout / v.vin / v.f, 's')}**.

Every chip has a smallest on time, often 50 to 150 ns. A high input, a low output and a high frequency can run into it.`,
    }),
    {
      id: 'sketch-switch-node',
      kind: 'sketch',
      prompt: 'A buck with a **Schottky diode** (0.5 V) makes about 3 V from 12 V. The high switch closes at 0 µs and at 10 µs, for 2.8 µs each time. The inductor current never stops. Draw the voltage at the point where switch, diode and inductor meet.',
      x: { label: 'Time', min: 0, max: 20e-6, unit: 's' },
      y: { label: 'Voltage', min: -4, max: 16, unit: 'V' },
      handles: [1e-6, 4e-6, 6e-6, 9e-6, 11e-6, 14e-6, 16e-6, 19e-6],
      target: (t) => (t % 10e-6 < 2.8e-6 ? 12 : -0.5),
      tolerance: 0.9,
      given: [{ label: 'output', f: () => 3 }],
      hint: 'When the switch opens, the inductor still pulls current. From where, and through which part?',
      why: 'With the switch closed the point is at 12 V. When it opens, the inductor pulls the point down until the diode conducts: 0.5 V **below** ground. It does not stop at 0 V, and it is never at 3 V: that is only the average, behind the inductor.',
    },
    numeric({
      id: 'inductor-ripple',
      vars: { vin: [9, 12, 15], vout: [3.3, 5], l: [2.2e-6, 3.3e-6, 4.7e-6] },
      prompt: (v) => r`A TPS563201 switches at 580 kHz. It makes ${si(v.vout, 'V')} from ${si(v.vin, 'V')} with a ${si(v.l, 'H')} inductor. What is the peak-to-peak ripple current in the inductor, in amperes?`,
      answer: (v) => ripple(v.vin, v.vout, v.l),
      unit: 'A',
      hint: 'While the high switch is off, the inductor has the output voltage across it. How long is it off?',
      solution: (v) => r`$D$ = ${v.vout} ÷ ${v.vin} = ${(v.vout / v.vin).toFixed(3)}, so the off time is (1 − ${(v.vout / v.vin).toFixed(3)}) ÷ 580 kHz = ${si((1 - v.vout / v.vin) / F, 's')}.

$\Delta I_L = V_{out}\, t_{off} / L$ = ${v.vout} V × ${si((1 - v.vout / v.vin) / F, 's')} ÷ ${si(v.l, 'H')} = **${si(ripple(v.vin, v.vout, v.l), 'A')}**.

For a 3 A load this is ${((ripple(v.vin, v.vout, v.l) / 3) * 100).toFixed(0)} % ripple. The usual target is 20 to 40 %, but small modern designs often accept more to save space.`,
    }),
    {
      id: 'sketch-inductor-current',
      kind: 'sketch',
      prompt: 'A buck makes 4 V from 10 V at 100 kHz with 22 µH. The load takes 2 A. The high switch closes at 0 µs and at 10 µs. Draw the **inductor current**. Calculate the ripple first.',
      x: { label: 'Time', min: 0, max: 20e-6, unit: 's' },
      y: { label: 'Inductor current', min: 0, max: 4, unit: 'A' },
      handles: [0, 2e-6, 4e-6, 7e-6, 10e-6, 12e-6, 14e-6, 17e-6, 20e-6],
      target: (t) => {
        const [us, di] = [Math.round((t % 10e-6) * 1e9) / 1e3 % 10, (4 * 0.6 * 10e-6) / 22e-6]
        return 2 - di / 2 + (us < 4 ? (di * us) / 4 : (di * (10 - us)) / 6)
      },
      tolerance: 0.15,
      given: [{ label: 'load current', f: () => 2 }],
      hint: 'How long is the switch closed? The average of the triangle must be the load current.',
      why: 'D is 0.4, so the current rises for 4 µs and falls for 6 µs. The ripple is 4 V × 6 µs / 22 µH = 1.09 A, so the current moves between 1.45 A and 2.55 A, around the 2 A of the load. It rises faster than it falls, because 6 V drives it up and only 4 V bring it down.',
    },
    {
      id: 'buck-lab', kind: 'lab', lab: 'buck',
      prompt: 'Change one thing at a time. Discover what sets the average output voltage, and which two controls make the ripple current smaller. Then find when the inductor current touches zero.',
    },
    {
      id: 'timing-synchronous',
      kind: 'grid',
      look: 'timing',
      prompt: 'A synchronous buck has two MOSFETs. They must never be on together, because that would short the input. So one column stays free **before and after** each pulse of the high side (dead time). In all other columns the low side is on. In the dead time the inductor current flows through the body diode of the low-side MOSFET. Draw the low side and the body diode.',
      rows: [
        { label: 'high side', given: '0111000001110000' },
        { label: 'low side', answer: '0000011100000111' },
        { label: 'body diode', answer: '1000100010001000' },
      ],
      hint: 'In every column exactly one of the three must carry the inductor current.',
      why: 'The inductor current never stops, so there is always one path: the high side, the low side or the body diode. The body diode drops about 0.8 V, so chips keep the dead time short, some tens of nanoseconds.',
    },
    numeric({
      id: 'inductance-for-ripple',
      reps: 3,
      vars: { vin: [12, 15, 24], vout: [3.3, 5], i: [1, 2, 3] },
      prompt: (v) => r`A buck at 500 kHz makes ${si(v.vout, 'V')} at ${si(v.i, 'A')} from ${si(v.vin, 'V')}. The peak-to-peak ripple should be 30 % of the load current. Which **inductance** do you calculate?`,
      answer: (v) => (v.vout * (1 - v.vout / v.vin)) / (500e3 * 0.3 * v.i),
      unit: 'H',
      hint: 'Turn the percentage into amperes. Then solve the ripple formula for L.',
      solution: (v) => r`Ripple: 0.3 × ${v.i} A = ${si(0.3 * v.i, 'A')}. $1 - D$ = ${(1 - v.vout / v.vin).toFixed(3)}.

$L$ = ${v.vout} V × ${(1 - v.vout / v.vin).toFixed(3)} ÷ (500 kHz × ${si(0.3 * v.i, 'A')}) = **${si((v.vout * (1 - v.vout / v.vin)) / (500e3 * 0.3 * v.i), 'H')}**.

Small loads need large inductors for the same percentage.`,
    }),
    {
      id: 'tap-hot-loop',
      kind: 'tap',
      prompt: 'The current in some parts jumps between zero and the full load current at every edge. These parts must sit as close together as possible, or the loop makes voltage spikes and radio noise. Click **all three**.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 4], id: 'V1', label: 'Vin' }, { t: 'W', a: [0, 0], b: [3, 0] }, { t: 'DOT', at: [3, 0] }, { t: 'C', a: [3, 0], b: [3, 4], id: 'C1', label: 'Cin' },
        { t: 'SW', a: [3, 0], b: [6, 0], id: 'S1', label: 'high side' }, { t: 'DOT', at: [6, 0] }, { t: 'D', a: [6, 4], b: [6, 0], id: 'D1', label: 'low side' },
        { t: 'L', a: [6, 0], b: [10, 0], id: 'L1', label: 'L' }, { t: 'DOT', at: [10, 0] }, { t: 'C', a: [10, 0], b: [10, 4], id: 'C2', label: 'Cout' }, { t: 'W', a: [10, 0], b: [13, 0] },
        { t: 'R', a: [13, 0], b: [13, 4], id: 'RL', label: 'load' }, { t: 'W', a: [0, 4], b: [13, 4] }, { t: 'GND', at: [0, 4] },
      ],
      answer: ['C1', 'S1', 'D1'],
      why: 'The inductor current is smooth. But it comes through the switch in one half of the cycle and through the diode in the other. The input capacitor delivers the pulses of the switch. So the loop of input capacitor, switch and diode carries the fast edges.',
      wrong: {
        L1: 'The inductor does not let its current jump. It only rises and falls slowly.',
        C2: 'The output capacitor gets only the ripple of the inductor current, a smooth triangle.',
        RL: 'The load gets a steady current.',
        V1: 'The input capacitor delivers the pulses, so the current from the source is almost steady.',
      },
    },
    numeric({
      id: 'diode-or-fet',
      vars: { vin: [9, 12, 15], vout: [1.8, 3.3, 5] },
      prompt: (v) => r`A buck makes ${si(v.vout, 'V')} from ${si(v.vin, 'V')} at 3 A. Version A uses an SS34 Schottky diode ($V_F$ = 0.5 V at 3 A). Version B uses the 57 mΩ low-side MOSFET inside a TPS563201. How many watts less does version B lose in the low-side part? Ignore ripple and switching losses.`,
      answer: (v) => (0.5 * 3 - 9 * 0.057) * (1 - v.vout / v.vin),
      unit: 'W',
      hint: 'Both parts carry the inductor current only during the off time. One has a fixed voltage, the other a fixed resistance.',
      solution: (v) => r`The low side conducts for $1 - D$ = ${(1 - v.vout / v.vin).toFixed(3)} of the time.

Diode: 0.5 V × 3 A × ${(1 - v.vout / v.vin).toFixed(3)} = ${si(1.5 * (1 - v.vout / v.vin), 'W')}.

MOSFET: (3 A)² × 57 mΩ × ${(1 - v.vout / v.vin).toFixed(3)} = ${si(0.513 * (1 - v.vout / v.vin), 'W')}.

Saved: **${si(0.987 * (1 - v.vout / v.vin), 'W')}**. The lower the output voltage, the longer the low side conducts, so synchronous designs win most at 1.8 V and below.`,
    }),
    {
      id: 'set-feedback-divider',
      kind: 'circuit',
      prompt: 'The TPS563201 changes its duty cycle until its FB pin is at **0.768 V**. The divider R1 and R2 decides which output that is. Here the output is held at 5 V. Choose the divider so that the FB pin gets its 0.768 V, within 1.5 %. Too small resistors waste current, too large ones pick up noise.',
      analysis: { type: 'dc' },
      parts: divider({ t: 'R', a: [4, 0], b: [4, 3], id: 'R1', value: 10e3 }, [{ t: 'R', a: [4, 3], b: [4, 6], id: 'R2', value: 10e3 }, { t: 'W', a: [4, 6], b: [4, 9] }]),
      adjust: [{ id: 'R1', min: 1000, max: 1e6, e12: true }, { id: 'R2', min: 1000, max: 1e6, e12: true }],
      probes: [{ at: [7, 3], name: 'FB' }],
      goals: [
        { text: 'FB at 0.768 V (within 1.5 %)', measure: { v: [7, 3] }, min: 0.7565, max: 0.7795 },
        { text: 'Divider current between 50 µA and 500 µA', measure: { i: 'R1' }, min: 50e-6, max: 500e-6 },
      ],
      solution: { R1: 56e3, R2: 10e3 },
      hint: 'How many times larger than the voltage across R2 is the voltage across R1? Look for two standard values with this ratio.',
    },
    {
      id: 'fault-feedback-divider',
      kind: 'fault',
      prompt: 'A 5 V buck gives a wrong output, and nobody dares to switch it on again. A good way to find out why: unplug the input and the load, and connect the enable pin of the chip to ground so that it cannot start. Then feed 5 V into the **output** from a bench supply, limited to 50 mA. Now the FB pin should be at 0.76 V. Find the faulty part of the divider.',
      parts: divider({ t: 'R', a: [4, 0], b: [4, 3], id: 'R1', value: 56e3 }, [{ t: 'R', a: [4, 3], b: [4, 6], id: 'R2', value: 6800 }, { t: 'DOT', at: [4, 6] }, { t: 'R', a: [4, 6], b: [4, 9], id: 'R3', value: 3300 }]),
      faults: [
        { id: 'R1', how: 'open', why: 'FB is at 0 V. A running converter would think that its output is much too low and raise it to the full input voltage. This is the dangerous case.' },
        { id: 'R1', how: 'value', value: 5600, why: 'FB is far too high, and R2 and R3 share it in the right ratio. A 5.6 kΩ resistor was fitted instead of 56 kΩ. The output would only reach about 1.2 V.' },
        { id: 'R2', how: 'open', why: 'FB is at the full 5 V and the lower point at 0 V. A running converter would hold its output at only 0.768 V.' },
        { id: 'R3', how: 'open', why: 'Both points are at 5 V: no current flows in the divider. A running converter would hold its output at only 0.768 V.' },
        { id: 'R3', how: 'value', value: 33e3, why: 'Both lower points are too high, and the lower one takes most of the FB voltage. A 33 kΩ resistor was fitted instead of 3.3 kΩ. The output would only reach about 1.8 V.' },
      ],
      hint: 'Compare the ratio of the two lower voltages with 3.3 to 10.1.',
    },
    numeric({
      id: 'output-ripple',
      vars: { di: [0.9, 1.2, 1.5], cn: [22e-6, 47e-6], esr: [3e-3, 5e-3, 30e-3] },
      prompt: (v) => r`The ripple current is ${si(v.di, 'A')} peak to peak at 580 kHz. You fit two ${si(v.cn, 'F')} capacitors in parallel, but at this DC voltage each keeps only 50 % of its value. The pair has an ESR of ${si(v.esr, 'Ω')}. Estimate the worst-case output ripple in volts, peak to peak (add both terms).`,
      answer: (v) => v.di / (8 * F * v.cn) + v.di * v.esr,
      unit: 'V',
      hint: 'Find the real total capacitance first. Then add the ripple from charging it and the ripple from its ESR.',
      solution: (v) => r`Real capacitance: 2 × 0.5 × ${si(v.cn, 'F')} = ${si(v.cn, 'F')}.

Charging term: ${v.di} ÷ (8 × 580 kHz × ${si(v.cn, 'F')}) = ${si(v.di / (8 * F * v.cn), 'V')}.

ESR term: ${v.di} A × ${si(v.esr, 'Ω')} = ${si(v.di * v.esr, 'V')}.

Total: **${si(v.di / (8 * F * v.cn) + v.di * v.esr, 'V')}**. ${v.di * v.esr > v.di / (8 * F * v.cn) ? 'ESR dominates, so more microfarads of the same poor type help little.' : 'The capacitance term dominates, so more or better-biased ceramic capacitance helps.'} The two peaks do not happen at the same moment, so the real value is a little lower.`,
    }),
    {
      id: 'open-feedback-resistor',
      kind: 'choice',
      prompt: 'A 12 V to 5 V buck runs well. Then the **upper** resistor of its feedback divider, from the output to the FB pin, gets a bad solder joint and opens. What happens to the 5 V rail?',
      options: [
        { text: 'It rises until it is close to 12 V', correct: true, why: 'FB falls to 0 V, so the chip believes that the output is too low. It raises the duty cycle as far as it can. An overvoltage protection that watches the same FB pin does not see this. Some chips do switch off when FB stays far too low.' },
        { text: 'It falls to 0 V, because feedback is lost', why: 'The chip does not know that the feedback is lost. It sees 0 V at FB and reacts to that.' },
        { text: 'It stays at 5 V, but with more ripple', why: 'Without this resistor nothing holds the output at 5 V. The capacitor keeps it only for microseconds.' },
        { text: 'It falls to 0.768 V, the voltage of FB', why: 'That happens when the lower resistor opens: then FB sees the full output.' },
      ],
      hint: 'What does the chip read at FB now, and what does it do about it?',
    },
    numeric({
      id: 'light-load-limit',
      vars: { vin: [9, 12, 24], vout: [3.3, 5], l: [4.7e-6, 10e-6] },
      prompt: (v) => r`A buck with a **diode** at 580 kHz makes ${si(v.vout, 'V')} from ${si(v.vin, 'V')} with ${si(v.l, 'H')}. When the load gets lighter, the lowest point of the inductor current comes closer to zero. At which **load current** does it just touch zero?`,
      answer: (v) => ripple(v.vin, v.vout, v.l) / 2,
      unit: 'A',
      hint: 'The load current is the average of the triangle. How far below the average is its lowest point?',
      solution: (v) => r`Ripple: ${v.vout} V × ${(1 - v.vout / v.vin).toFixed(3)} ÷ (580 kHz × ${si(v.l, 'H')}) = ${si(ripple(v.vin, v.vout, v.l), 'A')}.

The lowest point is half of this below the average. Load current: **${si(ripple(v.vin, v.vout, v.l) / 2, 'A')}**.

Below this load the current stops in each cycle (discontinuous mode), and the simple rule $D = V_{out}/V_{in}$ is no longer true: the controller must use a shorter pulse.`,
    }),
    numeric({
      id: 'input-cap-rms',
      vars: { vin: [9, 12, 15], vout: [3.3, 5], i: [2, 3] },
      prompt: (v) => r`A buck makes ${si(v.vout, 'V')} at ${si(v.i, 'A')} from ${si(v.vin, 'V')}. What RMS ripple current, in amperes, must the input capacitor carry? Ignore the inductor ripple.`,
      answer: (v) => v.i * Math.sqrt((v.vout / v.vin) * (1 - v.vout / v.vin)),
      unit: 'A',
      hint: 'The high switch draws full load current for D of the time and nothing for the rest. The capacitor supplies the difference from the average.',
      solution: (v) => r`$D$ = ${(v.vout / v.vin).toFixed(3)}.

$I_{RMS} = I_{out}\sqrt{D(1-D)}$ = ${v.i} × √(${(v.vout / v.vin).toFixed(3)} × ${(1 - v.vout / v.vin).toFixed(3)}) = **${si(v.i * Math.sqrt((v.vout / v.vin) * (1 - v.vout / v.vin)), 'A')}**.

Many small electrolytics are rated for only a few hundred milliamperes of ripple. Alone, one would heat up and dry out. Ceramic capacitors carry this current easily, so put them right at the chip and use the electrolytic only as extra storage.`,
    }),
    {
      id: 'pick-inductor', kind: 'choice',
      prompt: 'Design decision. A TPS563201 makes 5 V at 3 A from 12 V at 580 kHz. The datasheet asks for 3.3 µH to 4.7 µH at 5 V out, and its current limit can be as high as 5.1 A. Which inductor do you order?',
      options: [
        { text: '4.7 µH, saturation current 5.6 A, heating current 4.2 A', correct: true, why: 'Ripple is 1.07 A, so the normal peak is 3.53 A. Saturation is above the 5.1 A current limit, so even an overload does not saturate it.' },
        { text: '4.7 µH, saturation current 3.2 A, heating current 4.5 A', why: 'The normal peak is already 3.53 A. Past saturation the inductance collapses and the current spikes in every cycle.' },
        { text: '1 µH, saturation current 8 A, heating current 6 A', why: 'The ripple would be 5 A peak to peak. The peaks reach the current limit, and the value is outside the range where the chip is stable.' },
        { text: '47 µH, saturation current 5.6 A, heating current 4.2 A', why: 'Ripple would be tiny, but the control loop is made for 3.3 to 4.7 µH, and the part is much bigger. More inductance also slows the response to load steps.' },
      ],
    },
    {
      id: 'code-soft-start',
      kind: 'code',
      prompt: 'Many converters are controlled by a microcontroller. If it sets the full duty cycle at once, the output overshoots. Write a **soft start** in C: `softStart(duty, target)` is called once per millisecond and returns the next duty cycle in percent. It goes up by **1** per call until it reaches the target. When the target is lower than the duty cycle, it goes there at once.',
      starter: `int softStart(int duty, int target) {
  return target;   // jumps at once: the output overshoots
}
`,
      tests: [
        { text: 'It starts slowly.', call: 'softStart(0, 42)', expect: 1 },
        { text: 'It takes the last step.', call: 'softStart(41, 42)', expect: 42 },
        { text: 'It stays at the target.', call: 'softStart(42, 42)', expect: 42 },
        { text: 'It goes down at once.', call: 'softStart(42, 30)', expect: 30 },
        { text: 'After 20 ms it is at 20 %.', setup: 'int d = 0;\nfor (int i = 0; i < 20; i++) d = softStart(d, 42);', call: 'd', expect: 20 },
      ],
      solution: `int softStart(int duty, int target) {
  if (duty < target) {
    return duty + 1;
  }
  return target;
}
`,
      hint: 'There are two cases: below the target, and everything else.',
      why: 'The duty cycle takes 42 ms to reach 42 %, so the output capacitor charges slowly and the inductor current stays small. In a buck with a diode, going down at once is the safe direction: in a fault you want less power immediately. A synchronous buck needs more care, because its low side can pull current back out of the output.',
    },
    {
      id: 'simulate-buck', kind: 'build', sim: 'blank',
      prompt: 'Build a 12 V to 5 V buck in the simulator, first with a diode and then synchronous. See the cost of the diode.',
      steps: [
        'Options > Other Options: set the time step to 50 ns. The default step is too coarse for 100 kHz.',
        'Draw a 12 V DC source. From its plus, add an Analog Switch (SPST) (Draw > Active Building Blocks). Edit it: on resistance 0.05 Ω.',
        'Drive the control pin with a Square Wave Source (1-terminal): 100 kHz, duty cycle 41.7 %, max voltage 2.5 V, DC offset 2.5 V, so it swings from 0 V to 5 V.',
        'From the switch output, add a diode to ground (cathode at the switch) and a 47 µH inductor to the output. Edit the inductor and set its series resistance to 0. Add 47 µF and a 5 Ω load from output to ground.',
        'Open scopes on the inductor and on the load. Drag Simulation Speed to the right, because small time steps make the simulation slow. Wait until the start-up overshoot has gone.',
        'Replace the switch and diode by one changeover switch (Analog Switch SPDT, 0.05 Ω) that connects the inductor to 12 V or to ground. If the output is about 7 V, the two throws are the wrong way round.',
      ],
      checks: [
        {
          ask: 'With the diode: what is the output voltage, when it is steady?', unit: 'V', min: 4.4, max: 4.8,
          low: 'About 3.8 V means that the inductor still has its default series resistance of 1 Ω. Set it to 0.',
          high: 'Wait until the overshoot is over. If it stays above 4.8 V, check the duty cycle: 41.7 %.',
        },
        {
          ask: 'With the changeover switch: what is the output voltage?', unit: 'V', min: 4.85, max: 5.15,
          low: 'About 4.2 V means that the inductor still has 1 Ω in series. About 4.6 V means that the diode still conducts.',
          high: 'About 7 V means that the two throws of the switch are the wrong way round.',
        },
        {
          ask: 'How large is the triangle of the inductor current, from its lowest to its highest point?', unit: 'A', min: 0.55, max: 0.8,
          low: 'Read from the lowest to the highest point, not from the middle. Then check that the inductor is 47 µH.',
          high: 'If the current is still swinging slowly, it is not steady yet. Then check 100 kHz and 47 µH.',
        },
      ],
      expect: 'With the default silicon diode (about 0.8 V at 1 A): output about 4.6 V. With the changeover switch: about 5.0 V. The difference is the diode drop during 58 % of the time. The inductor current averages about 0.9 to 1 A with a triangle of about 0.7 A peak to peak. If you read about 3.8 V and 4.2 V, the inductor still has the 1 Ω series resistance that the simulator gives it by default. The output overshoots to roughly 8 to 9 V at start, because the duty cycle is applied at once: this is why real chips have soft start. If nothing switches, check that the control source goes above the switch threshold of 2.5 V.',
    },
  ],
} satisfies Lesson

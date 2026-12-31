import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw

/** Load cell bridge and three-op-amp amplifier. `d`: change of each gauge in Ω. S+ is at [2, 5], the output at [21, 5]. */
const ina = (d: number, rg: number): Part[] => [
  { t: 'VCC', at: [0, 2], value: 5, label: '5 V' }, { t: 'R', id: 'G1', a: [0, 2], b: [0, 5], value: 350 - d }, { t: 'R', id: 'G2', a: [0, 5], b: [0, 8], value: 350 + d }, { t: 'GND', at: [0, 8] },
  { t: 'VCC', at: [4, 2], value: 5, label: '5 V' }, { t: 'R', id: 'G3', a: [4, 2], b: [4, 5], value: 350 + d }, { t: 'R', id: 'G4', a: [4, 5], b: [4, 8], value: 350 - d }, { t: 'GND', at: [4, 8] },
  { t: 'W', a: [0, 5], b: [2, 5] }, { t: 'W', a: [2, 5], b: [2, 0] }, { t: 'W', a: [2, 0], b: [8, 0] },
  { t: 'W', a: [4, 5], b: [6, 5] }, { t: 'W', a: [6, 5], b: [6, 10] }, { t: 'W', a: [6, 10], b: [8, 10] },
  { t: 'OPAMP', id: 'U1', at: [11, 1], flip: true, rails: [-5, 5] }, { t: 'OPAMP', id: 'U2', at: [11, 9], rails: [-5, 5] },
  { t: 'W', a: [8, 2], b: [8, 4] }, { t: 'R', id: 'RG', a: [8, 4], b: [8, 6], value: rg }, { t: 'W', a: [8, 6], b: [8, 8] },
  { t: 'R', a: [11, 1], b: [11, 4], value: 22e3, label: 'RF 22 kΩ' }, { t: 'W', a: [11, 4], b: [8, 4] },
  { t: 'R', a: [11, 6], b: [11, 9], value: 22e3, label: 'RF 22 kΩ' }, { t: 'W', a: [11, 6], b: [8, 6] },
  { t: 'W', a: [11, 1], b: [12, 1] }, { t: 'R', id: 'R3', a: [12, 1], b: [15, 1], value: 10e3 }, { t: 'R', a: [15, 1], b: [18, 1], value: 10e3, label: 'R4 10 kΩ' }, { t: 'GND', at: [18, 1] },
  { t: 'W', a: [15, 1], b: [15, 4] }, { t: 'W', a: [15, 4], b: [16, 4] },
  { t: 'W', a: [11, 9], b: [12, 9] }, { t: 'R', a: [12, 9], b: [15, 9], value: 10e3, label: 'R1 10 kΩ' }, { t: 'R', a: [15, 9], b: [18, 9], value: 10e3, label: 'R2 10 kΩ' },
  { t: 'W', a: [15, 9], b: [15, 6] }, { t: 'W', a: [15, 6], b: [16, 6] }, { t: 'W', a: [18, 9], b: [19, 9] }, { t: 'W', a: [19, 9], b: [19, 5] },
  { t: 'OPAMP', id: 'U3', at: [19, 5], flip: true, rails: [-5, 5] }, { t: 'W', a: [19, 5], b: [21, 5] }, { t: 'TERM', at: [21, 5], label: 'Vout' },
]

const lesson: Lesson = {
  id: 'signal-conditioning',
  title: 'Bridges, amplification and 4-20 mA',
  goal: 'After this you can turn the tiny signal of a load cell, a shunt or an industrial transmitter into a voltage that fills your ADC range.',
  videos: [
    { id: 'lWFiKMSB_4M', focus: 'How a strain gauge changes resistance, why it needs a bridge, and how a load cell becomes a scale.' },
    { id: 'Qyl_dvbgG2Y', focus: 'Why industry sends 4 to 20 mA instead of a voltage, and what the 4 mA "live zero" tells you.' },
    { id: '7BH8GHSeVo0', focus: 'Where to put a current shunt: on the ground side or on the supply side of the load.' },
    { id: 'oQrWR6Vbb6M', focus: 'Why an ordinary op-amp is a poor choice for sensing current on the supply side.', optional: true },
    { id: 'o3oqwXKeu-I', focus: 'How a 4-20 mA transmitter is designed, from the side that sends the current.', optional: true },
  ],
  notes: r`
**Signal conditioning** makes a sensor signal large, clean and safe enough for the ADC.

### Bridge
A strain gauge changes its resistance by about 0.1 %. Four of them in a **Wheatstone bridge** (two dividers side by side) give zero volts at rest and a small *difference* under load. A load cell is specified in mV/V:

$$V_{out} = V_{ex}\cdot S\cdot\frac{F}{F_{max}}$$

$V_{ex}$ is the bridge supply (V), $S$ the sensitivity (V/V), $F/F_{max}$ the fraction of rated load. With 5 V and 2 mV/V, full load gives only 10 mV. An **instrumentation amplifier** amplifies the difference and rejects the 2.5 V common to both wires.

### 4-20 mA loop
4 mA means 0 % and 20 mA means 100 %. A series resistor turns the current into a voltage.

$$x = \frac{I - 4\,\text{mA}}{16\,\text{mA}}\cdot x_{max}$$

The current is the same all along the cable, so wire resistance adds no error while the supply has enough voltage left for the transmitter.

### Shunt
A **shunt** is a small resistor in series with a load: $V = IR_s$, $P = I^2R_s$. More resistance gives more signal but more heat.

- **Low side** (between load and ground): easy to amplify, but the load's ground moves and a short to ground is missed.
- **High side** (between supply and load): ground stays solid, but you need a current-sense amplifier.

**Common mistake:** forgetting the 4 mA offset: 12 mA is 50 %, not 60 %.
`,
  schematic: [
    { t: 'VCC', at: [5, 0], label: 'Vex 5 V' },
    { t: 'W', a: [0, 0], b: [10, 0] },
    { t: 'R', a: [0, 0], b: [0, 3], label: '350 Ω − ΔR' },
    { t: 'R', a: [0, 3], b: [0, 6], label: '350 Ω + ΔR' },
    { t: 'R', a: [10, 0], b: [10, 3], label: '350 Ω + ΔR' },
    { t: 'R', a: [10, 3], b: [10, 6], label: '350 Ω − ΔR' },
    { t: 'W', a: [0, 6], b: [10, 6] },
    { t: 'DOT', at: [0, 3] }, { t: 'W', a: [0, 3], b: [3, 3] }, { t: 'TERM', at: [3, 3], label: 'S+' },
    { t: 'DOT', at: [10, 3] }, { t: 'W', a: [10, 3], b: [7, 3] }, { t: 'TERM', at: [7, 3], label: 'S−' },
    { t: 'GND', at: [5, 6] },
  ],
  exercises: [
    {
      id: 'tap-bridge-arms', kind: 'tap',
      prompt: 'Four strain gauges form a bridge. A load must make S+ **rise** and S− **fall**. Tap the two gauges that must be stretched, so that their resistance grows.',
      hint: 'Treat each side as its own divider. Which resistor must grow so that the middle goes up?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 5 },
        { t: 'W', a: [0, 0], b: [12, 0] }, { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'GND', at: [0, 6] },
        { t: 'R', id: 'G1', a: [4, 0], b: [4, 3], value: 350 }, { t: 'R', id: 'G2', a: [4, 3], b: [4, 6], value: 350 },
        { t: 'R', id: 'G3', a: [12, 0], b: [12, 3], value: 350 }, { t: 'R', id: 'G4', a: [12, 3], b: [12, 6], value: 350 },
        { t: 'W', a: [4, 3], b: [6, 3] }, { t: 'TERM', at: [6, 3], label: 'S+' },
        { t: 'W', a: [12, 3], b: [10, 3] }, { t: 'TERM', at: [10, 3], label: 'S−' },
      ],
      answer: ['G2', 'G3'],
      why: 'A larger G2 raises S+. A larger G3 lowers S−. The two stretched gauges stand on opposite corners. G1 and G4 are glued where the metal is squeezed, so they shrink and help too.',
      wrong: {
        G1: 'G1 sits above S+. When it grows, S+ falls.',
        G4: 'G4 sits below S−. When it grows, S− rises, and that cancels the signal.',
        V1: 'The supply feeds both sides. It changes the size of the signal, not its direction.',
      },
    },
    numeric({
      id: 'load-cell-output', reps: 3,
      vars: { vex: [3.3, 5, 10], s: [0.001, 0.002], m: [2, 5, 8] },
      prompt: (v) => r`A 10 kg load cell has a sensitivity of ${si(v.s, 'V/V')} and is supplied with ${v.vex} V. What voltage appears between S+ and S− with ${v.m} kg on it?`,
      hint: 'The mV/V number is the output at full rated load for each volt of supply.',
      answer: (v) => v.vex * v.s * v.m / 10, unit: 'V',
      solution: (v) => r`Full-load output: ${v.vex} V × ${si(v.s, 'V/V')} = ${si(v.vex * v.s, 'V')}.

The load is ${v.m} kg of 10 kg, a fraction of ${v.m / 10}. Output = ${si(v.vex * v.s, 'V')} × ${v.m / 10} = **${si(v.vex * v.s * v.m / 10, 'V')}**.`,
    }),
    {
      id: 'wire-bridge', kind: 'wire',
      prompt: 'Draw a **quarter bridge** from 5 V: three fixed 350 Ω resistors and one strain gauge RG, which is also 350 Ω at rest. S+ must rise above S− when RG is stretched.',
      hint: 'Two dividers side by side, both between 5 V and ground. Decide which side RG belongs to, and whether it sits above or below the output.',
      fixed: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 5 }, { t: 'GND', at: [0, 6] },
        { t: 'TERM', at: [7, 3], label: 'S+' }, { t: 'TERM', at: [9, 3], label: 'S−' },
      ],
      palette: [{ t: 'R', id: 'RG', value: 350 }, { t: 'R', id: 'R1', value: 350 }, { t: 'R', id: 'R2', value: 350 }, { t: 'R', id: 'R3', value: 350 }],
      analysis: { type: 'dc' }, probes: [{ at: [7, 3], name: 'S+' }, { at: [9, 3], name: 'S−' }],
      goals: [
        { text: 'S+ stands at half of the supply, 2.4 to 2.6 V', measure: { v: [7, 3] }, min: 2.4, max: 2.6 },
        { text: 'S+ minus S− at rest, within 0.01 mV of zero', measure: { v: [7, 3], to: [9, 3] }, min: -1e-5, max: 1e-5 },
        { text: 'S+ minus S− with RG stretched to 351.4 Ω, 4.9 to 5.1 mV', measure: { v: [7, 3], to: [9, 3] }, when: { RG: 351.4 }, min: 4.9e-3, max: 5.1e-3 },
      ],
      solution: [
        { t: 'W', a: [0, 0], b: [12, 0] }, { t: 'W', a: [0, 6], b: [12, 6] },
        { t: 'R', id: 'R1', a: [4, 0], b: [4, 3], value: 350 }, { t: 'R', id: 'RG', a: [4, 3], b: [4, 6], value: 350 },
        { t: 'R', id: 'R2', a: [12, 0], b: [12, 3], value: 350 }, { t: 'R', id: 'R3', a: [12, 3], b: [12, 6], value: 350 },
        { t: 'W', a: [4, 3], b: [7, 3] }, { t: 'W', a: [9, 3], b: [12, 3] },
      ],
    },
    numeric({
      id: 'quarter-bridge', reps: 3,
      vars: { vex: [2.5, 3.3, 5, 10], e: [200e-6, 500e-6, 1500e-6] },
      prompt: (v) => r`A strain gauge changes its resistance by $\Delta R/R = 2\,\varepsilon$, where $\varepsilon$ is the strain (stretch divided by length). One gauge sits in a bridge with three fixed resistors of the same value, supplied with ${v.vex} V. The metal is stretched by ${Math.round(v.e * 1e6)} µm per metre. What is the output voltage of the bridge?`,
      hint: 'Find the relative change of the resistance first. For a small change x, the middle of a divider with two equal resistors moves by about x/4 of the supply.',
      answer: (v) => v.vex * v.e / 2, unit: 'V',
      solution: (v) => r`$\Delta R/R$ = 2 × ${Math.round(v.e * 1e6)} × 10⁻⁶ = ${(2 * v.e * 100).toFixed(2)} %.

Output: supply × change / 4 = ${v.vex} V × ${+(2 * v.e).toFixed(6)} / 4 = **${si(v.vex * v.e / 2, 'V')}**.

Four active gauges would give four times as much.`,
    }),
    {
      id: 'lab-bridge', kind: 'lab', lab: 'bridge',
      prompt: 'Balance a real, slightly wrong bridge, then choose its supply and gain. Find out why you cannot simply raise the supply until the signal is large enough.',
    },
    {
      id: 'bridge-fault', kind: 'fault',
      prompt: 'A scale shows nonsense with nothing on it. At rest both outputs of the load cell should be equal, a little below 2.5 V. RW is the resistance of the supply wire. Find the damage.',
      hint: 'Which of the two sides is wrong? A broken gauge and a shorted gauge change the current in RW in opposite directions.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 5 },
        { t: 'R', id: 'RW', a: [0, 0], b: [3, 0], value: 10 },
        { t: 'W', a: [3, 0], b: [12, 0] }, { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'GND', at: [0, 6] },
        { t: 'R', id: 'G1', a: [5, 0], b: [5, 3], value: 350 }, { t: 'R', id: 'G2', a: [5, 3], b: [5, 6], value: 350 },
        { t: 'R', id: 'G3', a: [12, 0], b: [12, 3], value: 350 }, { t: 'R', id: 'G4', a: [12, 3], b: [12, 6], value: 350 },
      ],
      faults: [
        { id: 'G1', how: 'open', why: 'Nothing connects the left output to the supply, so G2 pulls it to 0 V. The right side is healthy, and RW drops only half as much because one branch is dead.' },
        { id: 'G2', how: 'open', why: 'No current flows in the left branch, so G1 has no drop and the left output stands at the top of the bridge.' },
        { id: 'G4', how: 'open', why: 'The right output is pulled up to the top of the bridge. Its lower gauge or solder joint is broken.' },
        { id: 'G3', how: 'short', why: 'The right output stands at the top of the bridge, but RW drops more than normal: extra current flows. So the upper gauge is bridged, not the lower one broken.' },
      ],
    },
    {
      id: 'build-bridge', kind: 'build', sim: 'blank',
      prompt: 'Build a strain-gauge bridge in the simulator and see why one active gauge is worse than four.',
      steps: [
        'Draw two dividers side by side from a 5 V source: four 350 Ω resistors. Connect a Voltmeter/Scope Probe (Draw > Outputs and Labels) between the two middle points and confirm 0 V.',
        'Quarter bridge: change only the lower left resistor to 351.4 Ω (0.4 % more). Write down the output.',
        'Full bridge: lower left 351.4, upper left 348.6, lower right 348.6, upper right 351.4 Ω. Write down the output.',
        'Now add 1.4 Ω to all four resistors, as a temperature change would. Write down the output again.',
      ],
      checks: [
        { ask: 'Output of the quarter bridge', unit: 'V', min: 4.9e-3, max: 5.1e-3, low: 'If you see a negative value, the leads of the voltmeter are swapped. If you see 0 V, no resistor was changed.', high: 'About 2.5 V means that you measure one middle point against ground. Measure between the two middle points.' },
        { ask: 'Output of the full bridge', unit: 'V', min: 19.8e-3, max: 20.2e-3, low: '0 V means that both dividers move in the same direction: swap the two values on the right. 10 mV means that only two gauges are changed.', high: 'Check that all changes are 1.4 Ω, not 14 Ω, and that you measure between the two middle points.' },
        { ask: 'Output of the full bridge after 1.4 Ω more in all four', unit: 'V', min: 19.7e-3, max: 19.97e-3, low: 'One resistor was not changed. Expect 352.8, 350.0, 350.0 and 352.8 Ω.', high: '20.0 mV is the output before the change. About 25 mV means that one resistor was not changed. Expect 352.8, 350.0, 350.0 and 352.8 Ω.' },
      ],
      expect: 'One gauge gives 4.99 mV, four give 20.0 mV: four times the signal. With 1.4 Ω added to all four, the output stays at 19.9 mV. Heat changes all gauges in the same way, so a bridge of four equal gauges almost cancels it. In the quarter bridge the same heat on the one gauge would look like a load.',
    },
    numeric({
      id: 'gain-resistor', reps: 3,
      vars: { vex: [3.3, 5], s: [0.001, 0.002], vfs: [2, 2.5, 3] },
      prompt: (v) => r`The same kind of load cell (${si(v.s, 'V/V')}, supplied with ${v.vex} V) must give ${v.vfs} V at full load. The instrumentation amplifier has the gain formula $G = 1 + \dfrac{49.4\ \text{k}\Omega}{R_G}$. What value of $R_G$ do you need?`,
      hint: 'Find the full-load input voltage, then the gain, then rearrange the formula.',
      answer: (v) => 49400 / (v.vfs / (v.vex * v.s) - 1), unit: 'Ω',
      solution: (v) => {
        const g = v.vfs / (v.vex * v.s)
        return r`Full-load input: ${v.vex} × ${v.s} = ${si(v.vex * v.s, 'V')}.

Gain: ${v.vfs} V / ${si(v.vex * v.s, 'V')} = ${g.toFixed(1)}.

$R_G = 49.4\ \text{k}\Omega/(G-1)$ = 49400 / ${(g - 1).toFixed(1)} = **${si(49400 / (g - 1), 'Ω')}**.

Use the next *higher* standard value so the gain is slightly lower and full load does not clip. Calibration removes the rest.`
      },
    }),
    {
      id: 'ina-gain', kind: 'circuit',
      prompt: 'This **instrumentation amplifier** is made of three op-amps, supplied with ±5 V. The gauges are drawn at full load: S+ is 10 mV above S−. Choose RG so that full load gives about 3 V.',
      hint: 'The last stage has a gain of 1. The first two op-amps together give $1 + 2R_F/R_G$.',
      parts: ina(0.7, 1e3),
      analysis: { type: 'dc' }, probes: [{ at: [21, 5], name: 'Vout' }, { at: [2, 5], name: 'S+' }],
      adjust: [{ id: 'RG', min: 10, max: 10e3, e12: true }],
      goals: [
        { text: 'Output at full load, 2.8 to 3.2 V', measure: { v: [21, 5] }, min: 2.8, max: 3.2 },
        { text: 'Output with no load, within 20 mV of zero', measure: { v: [21, 5] }, when: { G1: 350, G2: 350, G3: 350, G4: 350 }, min: -0.02, max: 0.02 },
        { text: 'All gauges 2 % larger from heat: the full-load output stays between 2.8 and 3.2 V', measure: { v: [21, 5] }, when: { G1: 356.3, G2: 357.7, G3: 357.7, G4: 356.3 }, min: 2.8, max: 3.2 },
      ],
      solution: { RG: 150 },
    },
    {
      id: 'ina-fault', kind: 'fault',
      prompt: 'The same amplifier with RG = 150 Ω, at full load. The output should be about 2.93 V, but it is not. The bridge is healthy. Work from left to right and find the part that is broken.',
      hint: 'Two inputs of a healthy op-amp with feedback are at the same voltage. Check that for each op-amp. Then check what current must flow in RG.',
      // Without an id nobody can accuse the gauges: their faults look like a broken amplifier.
      parts: ina(0.7, 150).map((p) => (p.id?.startsWith('G') ? { ...p, id: undefined, label: `${p.id} 350 Ω` } : p)),
      faults: [
        { id: 'RG', how: 'open', why: 'No current flows between the two inverting inputs, so both input op-amps only copy their inputs. The gain is 1 and the output is just 10 mV.' },
        { id: 'R3', how: 'open', why: 'The upper input op-amp works, but its signal does not arrive: R4 holds the + input of the last op-amp at 0 V. Only the lower signal is left, turned over: −1.03 V.' },
        { id: 'U1', how: 'open', why: 'The two inputs of the upper op-amp are 19 mV apart. A working op-amp would hold them equal. The lower one still does its job.' },
        { id: 'U3', how: 'open', why: 'Both input op-amps are right: their outputs differ by 2.93 V. But the inputs of the last op-amp are not equal, so this one is dead.' },
      ],
    },
    numeric({
      id: 'noise-weight',
      vars: { vex: [3.3, 5], max: [5, 20, 50], un: [0.5e-6, 2e-6] },
      prompt: (v) => r`A load cell for ${v.max} kg gives 2 mV/V and is supplied with ${v.vex} V. The amplifier adds noise of ${si(v.un, 'V')} peak-to-peak at its input. How much does the display jump, in grams?`,
      hint: 'How many volts does one gram give at the input of the amplifier?',
      answer: (v) => v.un / (v.vex * 0.002) * v.max * 1000, unit: 'g',
      solution: (v) => r`Full-load signal: ${v.vex} V × 2 mV/V = ${si(v.vex * 0.002, 'V')} for ${v.max * 1000} g.

One gram: ${si(v.vex * 0.002 / (v.max * 1000), 'V')}.

Noise: ${si(v.un, 'V')} / ${si(v.vex * 0.002 / (v.max * 1000), 'V')} = **${si(v.un / (v.vex * 0.002) * v.max * 1000, 'g')}**.

More gain does not help, because it amplifies the noise as well. A cell with a smaller range, a higher bridge supply or a slower filter does.`,
    }),
    numeric({
      id: 'loop-pressure', reps: 3,
      vars: { i: [0.0072, 0.0128, 0.0164], rs: [150, 250], max: [6, 10] },
      prompt: (v) => r`A 0 to ${v.max} bar pressure transmitter sends 4 to 20 mA through a ${v.rs} Ω resistor. You measure ${si(v.i * v.rs, 'V', 4)} across the resistor. What is the pressure in bar?`,
      hint: 'Go back to the current first. What current means 0 bar?',
      answer: (v) => (v.i - 0.004) / 0.016 * v.max, unit: 'bar',
      solution: (v) => r`Current: ${si(v.i * v.rs, 'V', 4)} / ${v.rs} Ω = ${si(v.i, 'A')}.

Above the 4 mA zero: ${si(v.i - 0.004, 'A')}. As a fraction of the 16 mA span: ${((v.i - 0.004) / 0.016).toFixed(3)}.

Pressure: ${((v.i - 0.004) / 0.016).toFixed(3)} × ${v.max} bar = **${((v.i - 0.004) / 0.016 * v.max).toFixed(2)} bar**.`,
    }),
    {
      id: 'loop-scale-code', kind: 'code',
      prompt: 'A 4-20 mA receiver measures the current in µA (0 to 25000). Write `tenths(ua)`: the level in tenths of a percent, 0 at 4 mA and 1000 at 20 mA. Below 3600 µA the loop is broken: return -1. Above 21000 µA the transmitter reports a fault: return -2. Between these limits and the measuring range, hold the result at 0 or 1000.',
      hint: 'An `int` on this processor ends at 32767. How large is the product in the starter for 12 mA?',
      starter: `int tenths(int ua) {
  return (ua - 4000) * 1000 / 16000;
}
`,
      tests: [
        { text: 'Half: 12 mA.', call: 'tenths(12000)', expect: 500 },
        { text: 'Full: 20 mA.', call: 'tenths(20000)', expect: 1000 },
        { text: '7.2 mA.', call: 'tenths(7200)', expect: 200 },
        { text: '3.9 mA is an empty tank, not a negative one.', call: 'tenths(3900)', expect: 0 },
        { text: '20.5 mA is full.', call: 'tenths(20500)', expect: 1000 },
        { text: 'A cut cable.', call: 'tenths(0)', expect: -1 },
        { text: 'The transmitter reports a fault.', call: 'tenths(21600)', expect: -2 },
      ],
      solution: `int tenths(int ua) {
  if (ua < 3600) return -1;
  if (ua > 21000) return -2;
  if (ua < 4000) return 0;
  if (ua > 20000) return 1000;
  return (ua - 4000L) * 1000 / 16000;
}
`,
      why: '8000 × 1000 is eight million, far too large for 16 bits. The `L` makes the calculation 32 bits wide. Order matters too: test the fault limits first, or a cut cable looks like an empty tank and the pump runs until the tank overflows.',
    },
    {
      id: 'loop-receiver', kind: 'circuit',
      prompt: 'Choose the resistor RS that turns the loop current into a voltage for a 3.3 V ADC. The supply is only 15 V, the cable has 2 × 40 Ω, and the transmitter needs at least 9 V across itself. With a fault it sends 22 mA.',
      hint: 'Two limits push RS down. Which one is stricter, and at which current?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 15 }, { t: 'W', a: [0, 0], b: [1, 0] },
        { t: 'R', id: 'RC1', a: [1, 0], b: [4, 0], value: 40 }, { t: 'W', a: [4, 0], b: [7, 0] },
        { t: 'I', id: 'I1', a: [7, 0], b: [7, 3], value: 0.012 },
        { t: 'R', id: 'RS', a: [7, 3], b: [7, 6], value: 330 },
        { t: 'W', a: [7, 6], b: [4, 6] }, { t: 'R', id: 'RC2', a: [4, 6], b: [1, 6], value: 40 }, { t: 'W', a: [1, 6], b: [0, 6] },
        { t: 'GND', at: [7, 6] }, { t: 'W', a: [7, 3], b: [10, 3] }, { t: 'TERM', at: [10, 3], label: 'to ADC' },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [10, 3], name: 'ADC' }, { at: [7, 0], name: 'Transmitter +' }],
      adjust: [{ id: 'RS', min: 47, max: 470, e12: true }],
      goals: [
        { text: 'ADC voltage at 20 mA, at least 2.8 V', measure: { v: [10, 3] }, when: { I1: 0.02 }, min: 2.8 },
        { text: 'ADC voltage at 22 mA, at most 3.3 V', measure: { v: [10, 3] }, when: { I1: 0.022 }, max: 3.3 },
        { text: 'Voltage across the transmitter at 22 mA, at least 9 V', measure: { v: [7, 0], to: [7, 3] }, when: { I1: 0.022 }, min: 9 },
        { text: 'Heat in RS at 22 mA, at most 125 mW', measure: { p: 'RS' }, when: { I1: 0.022 }, max: 0.125 },
      ],
      solution: { RS: 150 },
    },
    {
      id: 'loop-dead', kind: 'choice',
      prompt: 'A 4-20 mA tank level transmitter has worked for a year. This morning the controller measures 0.00 mA. The controller input itself is tested and good. What do you conclude?',
      options: [
        { text: 'The loop is open or unpowered: check the cable and 24 V supply', correct: true, why: 'A working transmitter never sends less than about 3.6 mA. Zero means no current can flow at all: a broken wire, a loose terminal, a blown fuse or no supply.' },
        { text: 'The tank is empty: 0 mA is the bottom of the measuring range', why: 'Empty is 4 mA. That is exactly why the range does not start at zero: a fault and an empty tank look different.' },
        { text: 'The cable is too long: its resistance has used up the signal', why: 'Extra resistance limits the highest current the loop can reach. It would show as a reading stuck below 20 mA at a high level, not as zero.' },
        { text: 'The transmitter needs calibration: its zero point has drifted', why: 'Zero drift is a small shift, for example 4.1 mA at empty. It does not remove the whole 4 mA.' },
      ],
    },
    {
      id: 'sketch-loop-limit', kind: 'sketch',
      prompt: 'A transmitter wants to send 20 mA. The supply is 24 V, the transmitter needs at least 10 V across itself, and the receiver uses 250 Ω. Draw the current that really flows against the total cable resistance.',
      x: { label: 'Cable resistance', min: 0, max: 1200, unit: 'Ω' }, y: { label: 'Loop current', min: 0, max: 0.025, unit: 'A' },
      handles: [0, 200, 450, 700, 950, 1200],
      target: (x) => Math.min(0.02, 14 / (250 + x)), tolerance: 0.0013,
      hint: 'The transmitter holds its current as long as it has enough voltage. Up to which total resistance is that possible?',
      why: '24 − 10 = 14 V is left for the resistances. At 20 mA that is enough for 700 Ω, so for 450 Ω of cable. Up to there the cable has no effect at all: that is the strength of a current loop. Beyond it the current follows Ohm\'s law, and high readings are silently too low.',
    },
    numeric({
      id: 'loop-compliance',
      vars: { vmin: [8, 10, 12], rs: [150, 250] },
      prompt: (v) => r`A loop runs from 24 V. The transmitter needs at least ${v.vmin} V across itself and the receiver uses a ${v.rs} Ω resistor. What is the largest total cable resistance (both wires together) that still allows 20 mA?`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: '24 V' },
        { t: 'W', a: [0, 0], b: [3, 0] },
        { t: 'R', a: [3, 0], b: [6, 0], label: 'R cable' },
        { t: 'W', a: [6, 0], b: [9, 0] },
        { t: 'I', a: [9, 0], b: [9, 3], label: 'transmitter' },
        { t: 'R', a: [9, 3], b: [9, 6], label: `Rs ${v.rs} Ω` },
        { t: 'W', a: [9, 6], b: [0, 6] },
      ],
      hint: 'The hardest moment for the supply is at the highest current. Share out the 24 V at 20 mA.',
      answer: (v) => (24 - v.vmin) / 0.02 - v.rs, unit: 'Ω',
      solution: (v) => r`Voltage left for resistances at 20 mA: 24 − ${v.vmin} = ${24 - v.vmin} V.

Total resistance: ${24 - v.vmin} V / 20 mA = ${(24 - v.vmin) / 0.02} Ω. The receiver uses ${v.rs} Ω of it.

Cable: ${(24 - v.vmin) / 0.02} − ${v.rs} = **${(24 - v.vmin) / 0.02 - v.rs} Ω**. Leave margin: many transmitters signal a fault with 21 to 22 mA.`,
    }),
    {
      id: 'wire-low-side', kind: 'wire',
      prompt: 'Measure a motor current of up to 2 A on the **low side**. Put the 50 mΩ shunt RS between the load and ground, and amplify its voltage with the op-amp (supply 3.3 V), so that 2 A gives about 3 V.',
      hint: 'The shunt gives 100 mV at 2 A. Which op-amp circuit has a positive gain and takes no current from the shunt?',
      fixed: [
        { t: 'VCC', at: [6, 0], value: 12, label: '12 V' }, { t: 'R', id: 'RL', a: [6, 0], b: [6, 3], value: 6 },
        { t: 'GND', at: [6, 7] }, { t: 'TERM', at: [15, 4], label: 'Vout' },
      ],
      palette: [{ t: 'R', id: 'RS', value: 0.05 }, { t: 'OPAMP', id: 'U1', rails: [0, 3.3] }, { t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }],
      analysis: { type: 'dc' }, probes: [{ at: [15, 4], name: 'Vout' }],
      goals: [
        { text: 'Vout with 2 A, 2.7 to 3.1 V', measure: { v: [15, 4] }, min: 2.7, max: 3.1 },
        { text: 'Vout with 1 A, 1.35 to 1.55 V', measure: { v: [15, 4] }, when: { RL: 12 }, min: 1.35, max: 1.55 },
        { text: 'The load still gets at least 1.95 A', measure: { i: 'RL' }, min: 1.95 },
      ],
      solution: [
        { t: 'R', id: 'RS', a: [6, 3], b: [6, 6], value: 0.05 }, { t: 'W', a: [6, 6], b: [6, 7] },
        { t: 'W', a: [6, 3], b: [10, 3] }, { t: 'OPAMP', id: 'U1', at: [13, 4], flip: true, rails: [0, 3.3] }, { t: 'W', a: [13, 4], b: [15, 4] },
        { t: 'W', a: [10, 5], b: [10, 7] }, { t: 'R', id: 'R2', a: [10, 7], b: [13, 7], value: 33e3 }, { t: 'W', a: [13, 7], b: [13, 4] },
        { t: 'R', id: 'R1', a: [10, 7], b: [10, 10], value: 1.2e3 }, { t: 'GND', at: [10, 10] },
      ],
    },
    {
      id: 'trim-common-mode', kind: 'circuit',
      prompt: 'A **high-side** shunt RS carries up to 5 A from 12 V. The op-amp runs from ±15 V and should amplify only the 50 mV across RS, 47 times. But R3 is really 10.2 kΩ, and part of the 12 V leaks into the result. Adjust the trimmer RT until the leak is gone.',
      hint: 'Zero first: with no load the output must be 0 V. The output ignores the common 12 V only when $(R_4+R_T)/R_3 = R_2/R_1$.',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 6], value: 12 }, { t: 'W', a: [0, 0], b: [2, 0] },
        { t: 'R', id: 'RS', a: [2, 0], b: [5, 0], value: 0.01 }, { t: 'W', a: [5, 0], b: [9, 0] },
        { t: 'R', id: 'RL', a: [7, 0], b: [7, 6], value: 2.4 }, { t: 'W', a: [7, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
        { t: 'W', a: [2, 0], b: [2, -2] }, { t: 'W', a: [2, -2], b: [10, -2] },
        { t: 'R', id: 'R3', a: [10, -2], b: [13, -2], value: 10.2e3 },
        { t: 'R', id: 'R4', a: [13, -2], b: [16, -2], value: 470e3 }, { t: 'POT', id: 'RT', a: [16, -2], b: [19, -2], value: 100 }, { t: 'GND', at: [19, -2] },
        { t: 'W', a: [13, -2], b: [13, 2] }, { t: 'W', a: [13, 2], b: [15, 2] },
        { t: 'W', a: [9, 0], b: [9, 4] }, { t: 'W', a: [9, 4], b: [10, 4] }, { t: 'R', id: 'R1', a: [10, 4], b: [13, 4], value: 10e3 }, { t: 'W', a: [13, 4], b: [15, 4] },
        { t: 'OPAMP', id: 'U1', at: [18, 3], flip: true, rails: [-14, 14] },
        { t: 'W', a: [13, 4], b: [13, 6] }, { t: 'R', id: 'R2', a: [13, 6], b: [18, 6], value: 470e3 }, { t: 'W', a: [18, 6], b: [18, 3] },
        { t: 'W', a: [18, 3], b: [20, 3] }, { t: 'TERM', at: [20, 3], label: 'Vout' },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [20, 3], name: 'Vout' }],
      adjust: [{ id: 'RT', min: 100, max: 20e3, step: 100 }],
      goals: [
        { text: 'Output with no load, within 5 mV of zero', measure: { v: [20, 3] }, when: { RL: 1e6 }, min: -0.005, max: 0.005 },
        { text: 'Output at 5 A, 2.30 to 2.40 V', measure: { v: [20, 3] }, min: 2.3, max: 2.4 },
        { text: 'No load, but the supply is 14 V: still within 5 mV of zero', measure: { v: [20, 3] }, when: { RL: 1e6, V1: 14 }, min: -0.005, max: 0.005 },
      ],
      solution: { RT: 9400 },
    },
    numeric({
      id: 'shunt-power',
      vars: { imax: [5, 10, 20], g: [20, 50, 100] },
      prompt: (v) => r`Design decision. You must measure up to ${v.imax} A with a current-sense amplifier of gain ${v.g} and a 3.3 V ADC. Choose the shunt so that ${v.imax} A gives exactly 3.3 V at the amplifier output. How much power does the shunt turn into heat at ${v.imax} A?`,
      hint: 'What voltage may the shunt have before amplification? Power is that voltage times the current.',
      answer: (v) => 3.3 / v.g * v.imax, unit: 'W',
      solution: (v) => {
        const vs = 3.3 / v.g
        const p = vs * v.imax
        return r`Shunt voltage at full scale: 3.3 V / ${v.g} = ${si(vs, 'V')}.

Shunt value: ${si(vs, 'V')} / ${v.imax} A = ${si(vs / v.imax, 'Ω')}.

Power: ${si(vs, 'V')} × ${v.imax} A = **${si(p, 'W')}**.

Choose a resistor rated for at least twice this, ${si(2 * p, 'W')}. ${p > 0.5 ? 'That is a large part: a higher gain with a smaller shunt wastes less heat.' : 'A common 1 W, 2512-size shunt is enough.'} Pick a standard value slightly below the calculated one so the ADC does not clip.`
      },
    }),
  ],
}

export default lesson

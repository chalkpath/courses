import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const crossover = (v: { vin: number; i: number }) => (2 * v.i * 0.025 * 0.5) / (v.vin * 200e-9)

export default {
  id: 'switching-losses',
  title: 'Gate drive and switching losses',
  goal: 'After this you can calculate how fast a gate driver switches a MOSFET, what the edges cost in heat, and which driver you need.',
  videos: [
    { id: 'ZgBgqtdH3lQ', focus: 'Why the gate voltage stops rising for a moment (the Miller plateau) while the drain voltage moves.' },
    { id: 'RViwOc4g-gw', focus: 'Voltage and current overlap during each edge, and that overlap is the switching loss.' },
    { id: 'em5BuCFSuBw', focus: 'How a small capacitor lifts the gate of a high-side N-channel MOSFET above the supply.' },
    { id: 'KSOHwVoxpzg', focus: 'Conduction and switching losses together in one simple MOSFET model.', optional: true },
    { id: 'fsgKpAq2gd0', focus: 'A practical way to choose the gate resistor.', optional: true },
  ],
  notes: r`
**A MOSFET gate is a capacitor. Until it is charged, the MOSFET is half on: high voltage and high current at the same time, so heat.**

**Gate charge.** $Q_g$ is the total charge for one turn-on. $Q_{gd}$ (Miller charge) is the part needed while the drain voltage swings.

$$t \approx \frac{Q_{gd}}{I_g} \qquad I_g = \frac{V_{drive}-V_{plateau}}{R_g}$$

$I_g$ is the gate current in A, $V_{plateau}$ the gate voltage during the swing, $R_g$ the total gate resistance in Ω.

**Losses in the MOSFET**

$$P_{cond} = I^2 R_{DS(on)} D \qquad P_{sw} = \tfrac{1}{2} V I (t_{r}+t_{f}) f$$

$V$ is the voltage it blocks, $I$ the current it switches, $t_r$ and $t_f$ the edge times, $f$ the frequency. The driver also spends $P_g = Q_g V_{drive} f$.

**Example.** IRLZ44N at 5 V drive: $Q_{gd}$ = 25 nC max. A 20 mA microcontroller pin needs 1.25 µs per edge. A 1.5 A driver needs about 17 ns.

**High side.** An N-channel MOSFET at the top needs its gate *above* the supply. A bootstrap capacitor charges while the low side is on, then floats up with the source. It needs the low side to turn on regularly.

**Half bridge.** Never let both MOSFETs be on together (shoot-through). Drivers insert dead time, about 520 ns in the IR2104.

**Common mistake:** choosing only the lowest $R_{DS(on)}$. That is a bigger chip with more gate charge. At high frequency it can run hotter.

Very fast edges also radiate and ring. Tune $R_g$ for "fast enough", not for the fastest.
`,
  schematic: [
    { t: 'VCC', at: [6, 0], label: '12 V' }, { t: 'R', a: [6, 0], b: [6, 3], label: 'load 47 Ω' },
    { t: 'NMOS', at: [5, 4], label: 'IRLZ44N' }, { t: 'GND', at: [6, 5] },
    { t: 'TERM', at: [0, 4], label: 'drive' }, { t: 'R', a: [0, 4], b: [3, 4], label: 'Rg' }, { t: 'W', a: [3, 4], b: [5, 4] },
    { t: 'R', a: [3, 4], b: [3, 7], label: '100 kΩ' }, { t: 'GND', at: [3, 7] },
  ],
  exercises: [
    {
      id: 'turn-on-order', kind: 'order',
      prompt: 'An N-channel MOSFET switches an inductive load that has a freewheel diode. Put the turn-on events in order.',
      steps: [
        'The driver charges the gate, but the MOSFET is still off',
        'The gate passes the threshold voltage and drain current starts to rise',
        'The MOSFET carries the full load current and the diode stops conducting',
        'The drain voltage falls while the gate voltage stays flat on the plateau',
        'The gate rises to the full drive voltage and the on-resistance reaches its low value',
      ],
      why: 'The drain voltage cannot fall while the diode still conducts, because the diode holds the drain at the supply. So current rises first at full voltage, then voltage falls at full current. That overlap is the switching loss.',
    },
    {
      id: 'sketch-gate-voltage',
      kind: 'sketch',
      prompt: 'A driver pushes a **constant 50 mA** into the gate of a MOSFET. The first 5 nC bring the gate from 0 V to the plateau at 3 V. The Miller charge is 10 nC. Another 10 nC bring the gate to 10 V. Draw the **gate voltage**.',
      x: { label: 'Time', min: 0, max: 500e-9, unit: 's' },
      y: { label: 'Gate voltage', min: 0, max: 12, unit: 'V' },
      handles: [0, 50e-9, 100e-9, 200e-9, 300e-9, 400e-9, 500e-9],
      target: (t) => (t <= 100e-9 ? t * 3e7 : t <= 300e-9 ? 3 : 3 + (t - 300e-9) * 3.5e7),
      tolerance: 0.7,
      given: [{ label: 'plateau', f: () => 3 }],
      hint: 'Turn each charge into a time first: time = charge / current.',
      why: '5 nC take 100 ns, the Miller charge 200 ns and the rest 200 ns. On the plateau all the gate current goes into the gate-drain capacitance, because the drain voltage is moving. That flat part is where the MOSFET gets hot.',
    },
    numeric({
      id: 'miller-time',
      vars: { rg: [10, 22, 47, 100, 220] },
      prompt: (v) => r`An IRLZ44N has $Q_{gd}$ = 25 nC. The driver gives 5 V through a total of ${si(v.rg, 'Ω')} and the plateau is at 3 V. How long, in seconds, does the drain voltage take to fall?`,
      answer: (v) => (25e-9 * v.rg) / 2,
      unit: 's',
      hint: 'On the plateau the gate voltage is constant, so the gate current is constant too. Use charge = current × time.',
      solution: (v) => r`Gate current on the plateau: (5 − 3) V ÷ ${v.rg} Ω = ${si(2 / v.rg, 'A')}.

$t = Q_{gd}/I_g$ = 25 nC ÷ ${si(2 / v.rg, 'A')} = **${si((25e-9 * v.rg) / 2, 's')}**.

${v.rg < 100 ? `A microcontroller pin cannot supply ${si(2 / v.rg, 'A')}. This needs a gate driver.` : `A strong microcontroller pin can just supply ${si(2 / v.rg, 'A')}. It is acceptable at a few kilohertz, too slow at 100 kHz.`}`,
    }),
    {
      id: 'gate-charge-lab',
      kind: 'lab',
      lab: 'gate-charge',
      prompt: 'Find out when switching costs more than conducting. Is the MOSFET with the lowest on-resistance always the coolest one?',
    },
    {
      id: 'tune-gate-resistor',
      kind: 'circuit',
      prompt: 'Seen from the driver, the gate of this MOSFET is like a capacitor of 10 nF. The driver steps to 5 V at 0 s. Choose Rg: the gate must reach 4 V **within 100 ns**, but the driver can deliver only 1.5 A.',
      analysis: { type: 'transient', stop: 100e-9 },
      parts: [
        { t: 'V', a: [0, 0], b: [0, 4], id: 'V1', value: 5, label: 'driver 5 V' }, { t: 'R', a: [0, 0], b: [5, 0], id: 'Rg', value: 22 }, { t: 'C', a: [5, 0], b: [5, 4], id: 'Cg', value: 10e-9 },
        { t: 'W', a: [0, 4], b: [5, 4] }, { t: 'GND', at: [0, 4] }, { t: 'DOT', at: [5, 0] }, { t: 'W', a: [5, 0], b: [8, 0] }, { t: 'TERM', at: [8, 0], label: 'gate' },
      ],
      adjust: [{ id: 'Rg', min: 1, max: 1000, e12: true }],
      probes: [{ at: [8, 0], name: 'gate' }],
      goals: [
        { text: 'Gate at 4 V or more after 100 ns', measure: { v: [8, 0] }, stat: 'last', min: 4 },
        { text: 'Driver current never above 1.5 A', measure: { i: 'Rg' }, stat: 'max', max: 1.5 },
      ],
      solution: { Rg: 4.7 },
      hint: 'The current is highest in the first moment, with an empty gate. That gives the smallest resistor. 4 V of 5 V takes 1.6 time constants.',
    },
    numeric({
      id: 'switching-loss',
      vars: { vin: [12, 24], i: [5, 10], t: [50e-9, 100e-9, 250e-9], f: [20e3, 100e3] },
      prompt: (v) => r`A MOSFET switches ${si(v.i, 'A')} from ${si(v.vin, 'V')} at ${si(v.f, 'Hz')} with an inductive load. The rise time and the fall time are each ${si(v.t, 's')}. How many watts is the switching loss?`,
      answer: (v) => 0.5 * v.vin * v.i * 2 * v.t * v.f,
      unit: 'W',
      hint: 'The energy of one edge is the area of a triangle: half × voltage × current × time. There are two edges per cycle.',
      solution: (v) => r`Energy per edge: ½ × ${v.vin} V × ${v.i} A × ${si(v.t, 's')} = ${si(0.5 * v.vin * v.i * v.t, 'J')}.

Two edges, ${si(v.f, 'Hz')}: 2 × ${si(0.5 * v.vin * v.i * v.t, 'J')} × ${si(v.f, 'Hz')} = **${si(v.vin * v.i * v.t * v.f, 'W')}**.

A TO-220 without a heatsink handles about 1 W comfortably. ${v.vin * v.i * v.t * v.f > 1 ? 'This is above that before you even add conduction loss.' : 'This is within that, but add the conduction loss before you decide.'}`,
    }),
    numeric({
      id: 'gate-drive-power',
      reps: 3,
      vars: { q: [15e-9, 48e-9, 110e-9], vd: [5, 10], f: [50e3, 100e3, 300e3] },
      prompt: (v) => r`A MOSFET has a total gate charge of ${si(v.q, 'C')}. The driver works with ${si(v.vd, 'V')} at ${si(v.f, 'Hz')}. How much **power** does the driver take only to charge and discharge the gate?`,
      answer: (v) => v.q * v.vd * v.f,
      unit: 'W',
      hint: 'Energy is charge times voltage. How often per second is it spent?',
      solution: (v) => r`Energy per cycle: ${si(v.q, 'C')} × ${v.vd} V = ${si(v.q * v.vd, 'J')}.

Power: ${si(v.q * v.vd, 'J')} × ${si(v.f, 'Hz')} = **${si(v.q * v.vd * v.f, 'W')}**.

This heat arises in the driver and the gate resistor, not in the channel of the MOSFET. The driver supply must deliver an average of ${si(v.q * v.f, 'A')}.`,
    }),
    {
      id: 'timing-dead-time',
      kind: 'grid',
      look: 'timing',
      prompt: 'A half-bridge driver turns one PWM signal into two gate signals. High side: on while PWM is 1. Low side: on while PWM is 0. But each one switches **on one column late** and off at once. The PWM was 0 for a long time before the first column. Draw both gates.',
      rows: [
        { label: 'PWM', given: '0011111000011110' },
        { label: 'high-side gate', answer: '0001111000001110' },
        { label: 'low-side gate', answer: '1100000011100000' },
      ],
      hint: 'Turning off is never late. After each change of the PWM there is one column with both gates off.',
      why: 'The delay makes the dead time: after each edge both MOSFETs are off for one column. It costs a little of each pulse, but without it both would conduct for a moment and short the supply.',
    },
    {
      id: 'tap-bootstrap',
      kind: 'tap',
      prompt: 'This half bridge has two N-channel MOSFETs. To turn on the upper one, its gate must be about 10 V **above** its source, so above the 24 V supply. Click the part that stores the energy for this.',
      parts: [
        { t: 'VCC', at: [8, 0], label: '24 V' }, { t: 'W', a: [8, 0], b: [8, 1] }, { t: 'NMOS', at: [7, 2], id: 'Q1', label: 'Q1' }, { t: 'W', a: [8, 3], b: [8, 5] }, { t: 'NMOS', at: [7, 6], id: 'Q2', label: 'Q2' }, { t: 'GND', at: [8, 7] },
        { t: 'DOT', at: [8, 4] }, { t: 'W', a: [8, 4], b: [11, 4] }, { t: 'TERM', at: [11, 4], label: 'motor' },
        { t: 'TERM', at: [6, 2], label: 'HO' }, { t: 'W', a: [6, 2], b: [7, 2] }, { t: 'TERM', at: [6, 6], label: 'LO' }, { t: 'W', a: [6, 6], b: [7, 6] },
        { t: 'VCC', at: [-1, 1], label: '12 V' }, { t: 'D', a: [-1, 1], b: [3, 1], id: 'D1', label: 'D1' }, { t: 'DOT', at: [3, 1] }, { t: 'W', a: [3, 0], b: [3, 1] }, { t: 'TERM', at: [3, 0], label: 'VB' },
        { t: 'C', a: [3, 1], b: [3, 4], id: 'C1', label: 'C1' }, { t: 'W', a: [3, 4], b: [8, 4] }, { t: 'DOT', at: [-1, 1] }, { t: 'C', a: [-1, 1], b: [-1, 5], id: 'C2', label: 'C2' }, { t: 'GND', at: [-1, 5] },
      ],
      answer: ['C1'],
      why: 'While Q2 is on, the lower end of C1 is at 0 V and D1 charges it to about 12 V. When the output rises to 24 V, C1 rises with it: its upper end is at about 36 V. The driver uses this to feed the gate of Q1.',
      wrong: {
        C2: 'C2 is fixed to ground. It never gets above 12 V.',
        D1: 'D1 only lets the current through and blocks when C1 rises. It stores nothing.',
        Q2: 'Q2 helps: while it is on, the storage part is charged. But it stores nothing itself.',
        Q1: 'Q1 is the MOSFET that needs this energy.',
      },
    },
    numeric({
      id: 'loss-crossover',
      vars: { vin: [12, 24], i: [5, 8, 10] },
      prompt: (v) => r`An IRLZ44N ($R_{DS(on)}$ = 25 mΩ at 5 V drive) carries ${si(v.i, 'A')} at a duty cycle of 0.5 and blocks ${si(v.vin, 'V')} when off. $t_r + t_f$ = 200 ns. At which switching frequency, in hertz, are switching loss and conduction loss equal?`,
      answer: crossover,
      unit: 'Hz',
      hint: 'Write both loss formulas, set them equal and solve for f. One current cancels.',
      solution: (v) => r`Conduction: ${v.i}² × 0.025 × 0.5 = ${si(v.i ** 2 * 0.0125, 'W')}.

Switching energy per cycle: ½ × ${v.vin} × ${v.i} × 200 ns = ${si(0.5 * v.vin * v.i * 200e-9, 'J')}.

$f$ = ${si(v.i ** 2 * 0.0125, 'W')} ÷ ${si(0.5 * v.vin * v.i * 200e-9, 'J')} = **${si(crossover(v), 'Hz')}**.

Below this frequency, buy a MOSFET with lower resistance. Above it, buy one with lower gate charge or use a stronger driver.`,
    }),
    {
      id: 'fault-gate',
      kind: 'fault',
      prompt: 'The driver output should be high (5 V), the MOSFET on and its drain near 0 V. But the load gets no power, or too little. Find the fault. Parts without a number are good.',
      parts: [
        { t: 'VCC', at: [8, 0], value: 12, label: '12 V' }, { t: 'R', a: [8, 0], b: [8, 3], value: 47, label: 'load 47 Ω' }, { t: 'NMOS', at: [7, 4], id: 'Q1', value: 2, k: 20, label: 'Q1' }, { t: 'GND', at: [8, 5] },
        { t: 'V', a: [0, 4], b: [0, 7], id: 'V1', value: 5, label: 'V1 driver' }, { t: 'GND', at: [0, 7] }, { t: 'R', a: [0, 4], b: [4, 4], id: 'Rg', value: 100 }, { t: 'DOT', at: [4, 4] },
        { t: 'W', a: [4, 4], b: [7, 4] }, { t: 'R', a: [4, 4], b: [4, 7], value: 100e3, label: '100 kΩ' }, { t: 'GND', at: [4, 7] },
      ],
      faults: [
        { id: 'Rg', how: 'open', why: 'The driver gives 5 V, but the gate is at 0 V. The 100 kΩ resistor keeps the MOSFET safely off.' },
        { id: 'V1', how: 'value', value: 2.1, why: 'The gate gets only 2.1 V, just above the threshold. The MOSFET is half on: voltage and current at the same time, so it gets hot.' },
        { id: 'V1', how: 'open', why: 'There is no voltage at the driver output at all.' },
        { id: 'Q1', how: 'open', why: 'The gate has its full 5 V, but the drain stays at 12 V. The MOSFET no longer conducts.' },
      ],
      hint: 'Start at the driver. Then compare the gate with the driver, and the drain with 12 V.',
    },
    {
      id: 'bootstrap-fault', kind: 'choice',
      prompt: 'A motor half bridge uses an IR2104 with a bootstrap capacitor and two N-channel MOSFETs. At 95 % duty cycle all is well. At a constant 100 % the high-side MOSFET gets very hot after a short time. Why?',
      options: [
        { text: 'The bootstrap capacitor is never recharged, its voltage leaks away and the MOSFET is only half on', correct: true, why: 'It recharges only while the low side pulls the switch node to ground. Limit the duty cycle to about 95 to 98 %, or use a charge pump or a P-channel high side.' },
        { text: 'At 100 % duty cycle there is no switching loss left, so conduction loss doubles', why: 'Conduction loss goes from 95 % to 100 % of its maximum. That is a 5 % change and cannot cause sudden overheating.' },
        { text: 'The dead time of 520 ns disappears, so both MOSFETs conduct at the same time', why: 'At constant 100 % the low side is simply off. There are no edges, so there is no moment for shoot-through.' },
        { text: 'The motor back EMF rises above the supply and pushes current back through the MOSFET', why: 'Back EMF stays below the supply when the supply drives the motor. It also lowers the current at full speed.' },
      ],
    },
    numeric({
      id: 'hot-or-not',
      vars: { i: [4, 6, 8], f: [20e3, 100e3], t: [40e-9, 150e-9] },
      prompt: (v) => r`Check a design before you build it. A MOSFET with 25 mΩ switches ${si(v.i, 'A')} from 12 V at ${si(v.f, 'Hz')}, with a duty cycle of 0.5. Each edge takes ${si(v.t, 's')}. It has no heatsink: $\theta_{JA}$ = 62 °C/W, and the air is at 40 °C. Which **junction temperature** do you expect, in °C?`,
      answer: (v) => 40 + 62 * (v.i ** 2 * 0.0125 + 12 * v.i * v.t * v.f),
      unit: '°C',
      hint: 'Add the two losses first. Heat times thermal resistance gives the rise.',
      solution: (v) => {
        const [c, s] = [v.i ** 2 * 0.0125, 12 * v.i * v.t * v.f]
        return r`Conduction: ${v.i}² × 0.025 × 0.5 = ${si(c, 'W')}.

Switching: ½ × 12 V × ${v.i} A × 2 × ${si(v.t, 's')} × ${si(v.f, 'Hz')} = ${si(s, 'W')}.

Rise: ${si(c + s, 'W')} × 62 °C/W = ${(62 * (c + s)).toFixed(1)} °C. Junction: 40 + ${(62 * (c + s)).toFixed(1)} = **${(40 + 62 * (c + s)).toFixed(0)} °C**.

${40 + 62 * (c + s) > 125 ? 'Too hot. ' : 'This is acceptable, but remember that the on-resistance rises when the chip gets hot. '}${s > c ? 'Switching is the larger loss: faster edges or a lower frequency help most.' : 'Conduction is the larger loss: a lower on-resistance helps most.'}`
      },
    }),
    numeric({
      id: 'choose-driver',
      vars: { q: [6.7e-9, 25e-9], t: [30e-9, 50e-9, 100e-9] },
      prompt: (v) => r`Design decision. Your MOSFET has $Q_{gd}$ = ${si(v.q, 'C')} and you want the drain to swing in ${si(v.t, 's')}. What gate current, in amperes, must the driver give during the plateau?`,
      answer: (v) => v.q / v.t,
      unit: 'A',
      hint: 'Current is charge per second.',
      solution: (v) => {
        const i = v.q / v.t
        return r`$I_g$ = ${si(v.q, 'C')} ÷ ${si(v.t, 's')} = **${si(i, 'A')}**.

Compare the choices: a microcontroller pin (about 20 mA), an IR2104 (at least 130 mA out, 270 mA in), a TC4427 (1.5 A peak).

${i <= 0.13 ? 'The IR2104 is enough.' : 'The IR2104 is too weak for this edge. Take the TC4427 (low side) or a half-bridge driver in the ampere class.'} The peak rating of a driver is given at its full supply voltage. On the plateau you get less, so leave a factor of two if you can.`
      },
    }),
    {
      id: 'see-the-plateau', kind: 'build',
      prompt: 'Make the Miller plateau visible. A very large gate resistor slows everything down so that any oscilloscope can show it. Use a 12 V bench supply limited to 500 mA.',
      steps: [
        'Build the circuit from the notes: IRLZ44N, 47 Ω 5 W load to 12 V, 100 kΩ from the gate to ground. Start with Rg = 10 kΩ.',
        'Drive it with a 1 kHz, 50 % square wave of 0 to 5 V from a microcontroller or function generator. Join the grounds.',
        'Channel 1 on the gate pin itself, channel 2 on the drain. Trigger on channel 1, rising edge, 20 µs per division.',
        'Measure how long the drain takes to fall from 90 % to 10 %, and the gate voltage during that time.',
        'Change Rg to 100 Ω and zoom in to 200 ns per division. Measure again.',
      ],
      checks: [
        {
          ask: 'With 10 kΩ: at which gate voltage is the flat step?', unit: 'V', min: 1.3, max: 3.2,
          low: 'If the gate never rises, check the drive signal and the common ground. If the drain is always near 0.7 V, drain and source are swapped.',
          high: 'If you see no step but only a fast edge to 5 V, the probe is on the driver side of Rg.',
        },
        {
          ask: 'With 10 kΩ: how long does the drain need to fall from 90 % to 10 %?', unit: 's', min: 8e-6, max: 120e-6,
          low: 'Rg is probably still 100 Ω, or the probe is not on the drain.',
          high: 'Check that the drive really gives 5 V. With 3.3 V very little current is left on the plateau.',
        },
        {
          ask: 'What does 100 Ω change?',
          options: [
            { text: 'The drain falls about 100 times faster', correct: true, why: 'The gate current is about 100 times larger, and the Miller charge is the same.' },
            { text: 'The step moves to a much higher voltage', why: 'The voltage of the step depends on the load current and the MOSFET, not on Rg.' },
            { text: 'Nothing, because the load is the same', why: 'The load current is the same, but the edges are not. Zoom in to 200 ns per division.' },
          ],
        },
      ],
      expect: 'With 10 kΩ the gate curve has a flat step near 2 to 2.5 V, and the drain falls during that step, in some tens of microseconds. The plateau is lower than in the exercises because the load is only about 0.25 A. With 100 Ω the fall takes well below 1 µs, roughly 100 times faster. If the drain never reaches almost 0 V, check that the gate pin ends above 4.4 V (the 100 kΩ takes a little of the 5 V). If the drain stays at about 0.7 V or less all the time, drain and source are swapped and the body diode conducts. If you see no step, the probe is on the driver side of Rg instead of on the gate.',
    },
  ],
} satisfies Lesson

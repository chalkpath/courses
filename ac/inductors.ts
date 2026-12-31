import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'inductors',
  title: 'Inductors and magnetic energy',
  goal: 'After this you can predict how current rises in an inductor, protect a switch from its voltage kick, and choose a part that does not saturate.',
  videos: [
    { id: 'qEd3DTe7HOE', focus: 'Why a coil resists a change of current, where the energy goes, and why switching it off makes a voltage spike.' },
    { id: 'NgwXkUt3XxQ', focus: 'A short demonstration of a coil blocking fast signals and passing slow ones.' },
    { id: 'ET4x6s9VBfI', focus: 'The voltage spike of a switched coil and the diode that removes it, with a mechanical comparison.' },
    { id: 'ySx84Ca7BFQ', optional: true, focus: 'The magnetism behind it, with Lenz\'s law and energy storage.' },
  ],
  notes: r`An inductor is a coil that stores energy in a magnetic field. Its **current cannot jump**. It is the mirror image of the capacitor.

$$v = L\,\frac{di}{dt} \qquad E = \tfrac{1}{2}LI^2 \qquad \Delta I = \frac{V\,\Delta t}{L}$$

$L$ is inductance in henries, $v$ voltage in volts, $di/dt$ the speed of current change in A/s, $E$ energy in joules.

- For steady DC an ideal inductor is a wire. A real one has the resistance of its copper, called DCR.
- Series: $L = L_1 + L_2$. Parallel: like resistors. (Only if the fields do not touch.)

**Example.** 5 V on 10 µH for 2 µs: the current rises by 5 × 2 / 10 = 1 A.

**The kick.** Open a switch in series with a coil and the current must go somewhere. The voltage rises until something conducts, often the switch itself. Give the current a path: a *flyback diode* across the coil. A diode conducts only from its anode to its cathode (the end with the bar).

**Saturation.** Above a certain current the core is magnetically full. $L$ collapses and the current shoots up. The datasheet calls the limit $I_{sat}$; the heating limit is $I_{rms}$. Stay below both.

Common mistake: choosing an inductor only by its inductance. The peak current decides the size.`,
  schematic: [
    { t: 'V', a: [0, 0], b: [0, 7], label: '12 V' }, { t: 'W', a: [0, 0], b: [8, 0] },
    { t: 'L', a: [4, 0], b: [4, 4], label: 'coil' }, { t: 'D', a: [8, 4], b: [8, 0], label: 'flyback diode' },
    { t: 'W', a: [4, 4], b: [8, 4] }, { t: 'DOT', at: [4, 0] }, { t: 'DOT', at: [4, 4] },
    { t: 'SW', a: [4, 4], b: [4, 7], label: 'switch' }, { t: 'W', a: [4, 7], b: [0, 7] },
  ],
  exercises: [
    numeric({
      id: 'current-ramp',
      reps: 3,
      vars: { v: [5, 12], l: [22e-6, 47e-6, 100e-6], t: [2e-6, 5e-6] },
      prompt: ({ v, l, t }) => `An ideal ${si(l, 'H')} inductor carries no current. You connect ${v} V to it for ${si(t, 's')}. What current flows at the end?`,
      hint: 'With constant voltage the current rises in a straight line.',
      answer: ({ v, l, t }) => v * t / l,
      unit: 'A',
      solution: ({ v, l, t }) => r`$\Delta I = V\,\Delta t/L$ = ${v} V × ${si(t, 's')} / ${si(l, 'H')} = **${si(v * t / l, 'A')}**. Twice the time gives twice the current. Nothing stops this ramp except resistance or an open switch.`,
    }),
    {
      id: 'current-from-voltage', kind: 'sketch',
      prompt: 'An ideal 100 µH inductor starts without current. It gets +10 V for 10 µs, then 0 V for 10 µs (its ends are joined by a wire), then −5 V for 20 µs. Draw the **current**.',
      x: { label: 'Time', min: 0, max: 40e-6, unit: 's' }, y: { label: 'Current', min: -0.6, max: 1.6, unit: 'A' },
      handles: [0, 5e-6, 10e-6, 15e-6, 20e-6, 30e-6, 40e-6],
      target: (t) => (Math.min(t, 10e-6) * 10 - Math.max(t - 20e-6, 0) * 5) / 100e-6, tolerance: 0.1,
      hint: 'The voltage sets the slope of the current, not its value.',
      why: r`The slope is $V/L$: +10 V gives 0.1 A per µs, so 1 A after 10 µs. With 0 V the slope is zero and the current stays at 1 A. With −5 V it falls at half the speed and is back at zero after 20 µs. The areas 10 V × 10 µs and 5 V × 20 µs are equal: every switching converter works by this balance.`,
    },
    numeric({
      id: 'coil-energy',
      vars: { l: [47e-6, 100e-6, 220e-6], i: [0.5, 1, 3] },
      prompt: ({ l, i }) => `A ${si(l, 'H')} inductor carries ${i} A. How much energy is in its magnetic field?`,
      hint: 'Same shape as the capacitor formula, but with current.',
      answer: ({ l, i }) => 0.5 * l * i * i,
      unit: 'J',
      solution: ({ l, i }) => r`$E = \tfrac{1}{2}LI^2$ = 0.5 × ${si(l, 'H')} × (${i} A)² = **${si(0.5 * l * i * i, 'J')}**. If a converter moves this energy 100 000 times per second, it moves ${si(0.5 * l * i * i * 1e5, 'W')}.`,
    }),
    numeric({
      id: 'kick-voltage',
      vars: { i: [0.03, 0.05], l: [0.1, 0.4], c: [100e-12, 220e-12] },
      prompt: ({ i, l, c }) => `A relay coil of ${si(l, 'H')} carries ${si(i, 'A')}. The switch opens and there is no diode. All the energy goes into the ${si(c, 'F')} of stray capacitance across the switch. Up to what voltage would it charge (upper limit, no losses)?`,
      hint: r`Set $\tfrac{1}{2}LI^2$ equal to $\tfrac{1}{2}CV^2$.`,
      answer: ({ i, l, c }) => i * Math.sqrt(l / c),
      unit: 'V',
      solution: ({ i, l, c }) => r`$\tfrac{1}{2}LI^2 = \tfrac{1}{2}CV^2$, so $V = I\sqrt{L/C}$ = ${si(i, 'A')} × √(${si(l, 'H')} / ${si(c, 'F')}) = **${si(i * Math.sqrt(l / c), 'V')}**. A real switch arcs, or a transistor breaks down, long before this. Losses also lower it. But a 40 V transistor is dead either way.`,
    }),
    {
      id: 'after-the-switch', kind: 'tap',
      prompt: 'S1 was closed and has just opened. Tap every part that carries the **coil current** in the first moment after that. R1 is the resistance of the coil wire.',
      hint: 'The current of L1 goes on in the same direction. Which closed loop can it use?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 9], value: 12 }, { t: 'W', a: [0, 0], b: [12, 0] }, { t: 'W', a: [0, 9], b: [8, 9] },
        { t: 'LAMP', id: 'H1', a: [4, 0], b: [4, 9], value: 100 }, { t: 'L', id: 'L1', a: [8, 0], b: [8, 3], value: 0.1 }, { t: 'R', id: 'R1', a: [8, 3], b: [8, 6], value: 240 },
        { t: 'SW', id: 'S1', a: [8, 6], b: [8, 9], closed: false }, { t: 'W', a: [8, 6], b: [12, 6] }, { t: 'D', id: 'D1', a: [12, 6], b: [12, 0], value: 0.7 },
        { t: 'DOT', at: [4, 0] }, { t: 'DOT', at: [8, 0] }, { t: 'DOT', at: [8, 6] }, { t: 'DOT', at: [4, 9] },
      ],
      answer: ['L1', 'R1', 'D1'],
      why: 'The current leaves L1 at the bottom, passes R1, goes up through D1 and returns to the top of L1. It circles there until R1 and the diode have turned its energy into heat.',
      wrong: {
        S1: 'S1 is open. Without the diode the current would try to jump across it as an arc.',
        V1: 'The loop closes without the supply. V1 now feeds only the lamp.',
        H1: 'The lamp is on the supply all the time. The path through D1 needs only 0.7 V, so the coil current takes that one.',
      },
    },
    {
      id: 'catch-the-kick', kind: 'wire',
      prompt: 'A relay is a switch that a coil moves by magnetism. At the moment when S1 opens, the relay coil keeps pushing its 50 mA like a current source. It is drawn as one here. Add the diode D1 so that this current has a path, and nothing bad happens while S1 is closed. X is the switched end of the coil.',
      hint: 'While S1 is closed the diode must block. Which of its ends then sees +12 V?',
      fixed: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 9], value: 12 }, { t: 'GND', at: [0, 9] }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'I', id: 'COIL', a: [5, 0], b: [5, 4], value: 0.05 }, { t: 'W', a: [5, 4], b: [5, 6] }, { t: 'W', a: [5, 5], b: [9, 5] }, { t: 'TERM', at: [9, 5], label: 'X' },
        { t: 'SW', id: 'S1', a: [5, 6], b: [5, 9], closed: true }, { t: 'GND', at: [5, 9] },
      ],
      palette: [{ t: 'D', id: 'D1', value: 0.7 }],
      analysis: { type: 'dc' }, probes: [{ at: [9, 5], name: 'X' }],
      goals: [
        { text: 'S1 closed: the supply gives only the coil current, 50 mA (it counts negative)', measure: { i: 'V1' }, when: { S1: true }, min: -0.055 },
        { text: 'S1 open: X stays below 14 V', measure: { v: [9, 5] }, when: { S1: false }, max: 14 },
        { text: 'S1 open: the coil current circles on its own, so the supply gives at most 1 mA', measure: { i: 'V1' }, when: { S1: false }, min: -0.001 },
      ],
      solution: [{ t: 'D', id: 'D1', a: [9, 4], b: [9, 1], value: 0.7 }, { t: 'W', a: [9, 5], b: [9, 4] }, { t: 'W', a: [9, 1], b: [9, 0] }, { t: 'W', a: [9, 0], b: [5, 0] }],
    },
    {
      id: 'bent-ramp', kind: 'choice',
      prompt: 'You watch inductor current on a scope. At 1 A peak it is a clean triangle. At 3 A peak the rising part bends sharply upward near the top. The voltage is constant. What do you see?',
      hint: r`The slope is $V/L$. Which of the two is changing?`,
      options: [
        { text: 'The core saturates, so the inductance falls as the current rises', correct: true, why: 'The slope is V/L. The voltage is constant, so a steeper slope means a smaller L. Choose a part with a higher saturation current.' },
        { text: 'The copper gets hot, so its resistance rises with current', why: 'More resistance takes voltage from the inductor and makes the curve flatter, not steeper.' },
        { text: 'The capacitor inside the coil resonates at high current', why: 'Winding capacitance causes fast ringing at the switching edges. It does not depend on current like this.' },
        { text: 'The inductor stores more energy, so the current speeds up', why: 'In a healthy inductor more energy and a straight ramp go together. The slope does not depend on the energy.' },
      ],
    },
    {
      id: 'kick-sim', kind: 'build', sim: 'inductkick.txt',
      prompt: 'Make the kick visible in the simulator, then remove it. The circuit has 5 V, a 1 H coil, 100 Ω and a tiny 500 pF capacitor across the switch.',
      steps: [
        'The switch is closed when the circuit opens. Calculate the steady current, then point at the coil and wait until its current is steady.',
        'Predict the peak voltage on the switch with the energy formula.',
        'Click the switch to open it. Press RUN / Stop at once, and read the peak at the start of the ringing on the capacitor scope.',
        'Add a diode across the coil. Its bar (cathode) goes to the supply side.',
        'Close, wait, open. Compare the peak voltage and the time the current needs to die out.',
      ],
      checks: [
        {
          ask: 'Steady current in the coil before you open the switch, without sign?', unit: 'A', min: 0.048, max: 0.0505,
          low: 'The current still rises: the time constant is 10 ms of simulated time. Wait longer, or raise the Simulation Speed.',
          high: 'More than 50 mA means that the 100 Ω is bridged by a wire or was changed.',
        },
        {
          ask: 'Highest voltage at the switch **without** the diode, without sign?', unit: 'V', min: 500, max: 2300,
          low: 'You stopped it too late, or the current was not steady yet. Close the switch, wait for 50 mA, lower the Simulation Speed and try again.',
          high: 'The energy formula gives 2.2 kV as the upper limit. Check that the capacitor is still 500 pF and the coil 1 H.',
        },
        {
          ask: 'Highest voltage at the switch **with** the diode?', unit: 'V', min: 5.4, max: 6.3,
          low: 'You may have read the voltage across the coil or the diode. Read the switch against the lower side of the source.',
          high: 'The diode does not carry the current: check that its ends touch the coil and that the bar is on the supply side.',
        },
      ],
      expect: 'Steady current 5 V / 100 Ω = 50 mA. Peak without diode: the formula gives 0.05 A × √(1 H / 500 pF) = 2.2 kV from a 5 V source. What counts is the size: hundreds of times the supply. The sign can be negative. The ringing fades within about 0.1 s and the scope shows only the last moments, so a reading of some hundred volts means that you stopped it late. Close the switch, wait for 50 mA and try again with a lower Simulation Speed. With the diode the switch sees only about 5.7 V. The current fades in about 0.1 s with the diode across the coil alone, and in about 0.03 s across coil plus resistor, because the resistor helps to use up the energy. If the coil current rises very slowly after you close the switch, or the source current is huge, the diode is the wrong way round.',
    },
    numeric({
      id: 'release-time',
      vars: { l: [0.1, 0.2, 0.4], i: [0.05, 0.1], v: [24, 36] },
      prompt: ({ l, i, v }) => `A valve must close fast, so the current of its ${si(l, 'H')} coil has to stop quickly. Instead of a plain diode, a clamp holds ${v} V across the coil after switch-off, against the current. The coil carries ${si(i, 'A')}. How long until the current is zero? Ignore the wire resistance.`,
      hint: 'A constant voltage gives a constant slope.',
      answer: ({ l, i, v }) => l * i / v,
      unit: 's',
      solution: ({ l, i, v }) => r`$\Delta t = L\,\Delta I/V$ = ${si(l, 'H')} × ${si(i, 'A')} / ${v} V = **${si(l * i / v, 's')}**. A plain diode has only 0.7 V, so mostly the wire resistance stops the current and it takes far longer. The price: the switch must survive the supply **plus** ${v} V.`,
    }),
    {
      id: 'choke-fault', kind: 'fault',
      prompt: 'A choke L1 (a coil that blocks fast changes of current) and a capacitor C1 keep noise away from a load (the 22 Ω on the right). The load is dead or gets the wrong voltage. The supply is on and everything is steady. Find the broken part.',
      hint: 'For steady DC a healthy inductor is a wire. What must you measure on its two sides?',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], label: '12 V', value: 12 }, { t: 'GND', at: [0, 6] }, { t: 'FUSE', id: 'F1', a: [0, 0], b: [3, 0], value: 0.1 },
        { t: 'L', id: 'L1', a: [3, 0], b: [6, 0], value: 100e-6 }, { t: 'R', id: 'R1', a: [6, 0], b: [9, 0], value: 2.2 }, { t: 'C', id: 'C1', a: [9, 0], b: [9, 6], value: 10e-6 },
        { t: 'W', a: [9, 0], b: [12, 0] }, { t: 'R', a: [12, 0], b: [12, 6], label: '22 Ω', value: 22 }, { t: 'W', a: [0, 6], b: [12, 6] },
      ],
      faults: [
        { id: 'F1', how: 'open', why: '12 V before the fuse and 0 V everywhere after it. Before you replace a fuse, look for the short that blew it.' },
        { id: 'L1', how: 'open', why: '12 V on one side of the coil and 0 V on the other. A healthy coil has the same DC voltage on both sides, so its wire is broken.' },
        { id: 'R1', how: 'open', why: 'The 12 V pass the fuse and the coil and stop at R1.' },
        { id: 'C1', how: 'short', why: 'The output is at 0 V, but current flows: R1 has almost the full supply across it and the fuse drops some tenths of a volt. C1 has become a wire, and R1 burns with more than 50 W until the fuse opens.' },
      ],
    },
    {
      id: 'choose-the-inductance', kind: 'circuit',
      prompt: 'In every cycle a switching converter (it changes one DC voltage into another) connects its coil L1 to the supply for 10 µs. The plot shows this time only: the voltage across the 50 mΩ resistor RS follows the coil current. Choose L1 for a supply between 9 V and 24 V. The current must be large enough at the lowest supply, and the core must not saturate at the highest.',
      hint: 'Calculate one limit for L from each end of the supply range.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 12 }, { t: 'GND', at: [0, 6] }, { t: 'L', id: 'L1', a: [0, 0], b: [6, 0], value: 22e-6 },
        { t: 'R', id: 'RS', a: [6, 0], b: [6, 6], value: 0.05 }, { t: 'W', a: [6, 6], b: [0, 6] },
      ],
      analysis: { type: 'transient', stop: 10e-6 }, probes: [{ at: [6, 0], name: 'RS' }],
      adjust: [{ id: 'L1', min: 1e-6, max: 10e-3, e12: true }],
      goals: [
        { text: 'Current after 10 µs at 9 V, at least 0.4 A', measure: { i: 'L1' }, stat: 'last', when: { V1: 9 }, min: 0.4 },
        { text: 'Current after 10 µs at 24 V, at most 1.8 A', measure: { i: 'L1' }, stat: 'last', when: { V1: 24 }, max: 1.8 },
      ],
      solution: { L1: 180e-6 } as Record<string, number>,
    },
    numeric({
      id: 'saturation-choice',
      vars: { io: [1, 2], l: [22e-6, 47e-6], v: [7, 9] },
      prompt: ({ io, l, v }) => `Design decision: an inductor of ${si(l, 'H')} carries an average of ${io} A. In each cycle ${v} V is across it for 2 µs, so the current swings up and down around the average. You want the saturation current to be 30 % above the peak. What minimum saturation current do you look for?`,
      hint: 'Find the total swing. Only half of it is above the average.',
      answer: ({ io, l, v }) => 1.3 * (io + v * 2e-6 / l / 2),
      unit: 'A',
      solution: ({ io, l, v }) => r`Swing: $\Delta I = V\,\Delta t/L$ = ${v} V × 2 µs / ${si(l, 'H')} = ${si(v * 2e-6 / l, 'A')}. Peak = ${io} A + ${si(v * 1e-6 / l, 'A')} = ${si(io + v * 1e-6 / l, 'A')}. With 30 % margin: **${si(1.3 * (io + v * 1e-6 / l), 'A')}**. Check that the datasheet gives this value at your temperature, and that the heating current is above ${io} A too.`,
    }),
  ],
} satisfies Lesson

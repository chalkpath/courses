import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'transformers',
  title: 'Transformers and mains supplies',
  goal: 'After this you can choose the voltage, power rating and fuse of a mains transformer on paper, and explain what isolates and what does not.',
  videos: [
    { id: 'jcY4QN7awEc', focus: 'How two coils on one core pass energy without a wire between them, and why this needs AC.' },
    { id: 'GJm-FOMeG4E', focus: 'Many short calculations with turns, voltage, current, power and efficiency.' },
    { id: 'BM2u46g-zJk', optional: true, focus: 'How to read a transformer datasheet and choose one for a power supply.' },
    { id: 'XBsQ3sZ45Fk', optional: true, focus: 'What an isolation transformer protects against, and what it does not. Watch only.' },
  ],
  notes: r`Two coils share one iron core. AC in the first (primary) makes a changing magnetic flux, and the flux makes a voltage in the second (secondary):

$$\frac{V_p}{V_s} = \frac{N_p}{N_s} = n \qquad \frac{I_p}{I_s} = \frac{1}{n} \qquad Z_{seen} = n^2 Z_{load}$$

$N$ is the number of turns, $V$ and $I$ are RMS values, $Z$ impedance in ohms, $n$ the turns ratio. Power stays the same (minus losses), so a transformer never makes energy.

- **DC does not pass.** It only heats the primary.
- **VA rating** is $V_s \times I_s$ in RMS. It sets the size.
- **Regulation**: without load the secondary is 5 to 30 % higher than printed. Small ones are worst.
- After a bridge rectifier and capacitor: $V_{DC} \approx \sqrt{2}\,V_s - 1.4$ V.

**127 V and 220 V.** The primary has a tap or a switch for each. The ratio 220/127 is 1.73. On the wrong tap you get 1.73 times too much, or too little.

**Isolation.** With separate windings no wire joins you to mains. An *autotransformer* (most cheap 127/220 V converters) has one shared winding: **no isolation**.

**Example.** 220 V to 12 V at 2 A: $n$ = 18.3, 24 VA, primary current 0.11 A.

**You only calculate here.** For real projects buy a certified adapter or a closed supply. The primary fuse, distances and earth of a mains design are regulated, and mistakes kill.`,
  schematic: [
    { t: 'TERM', at: [0, 0], label: 'mains' }, { t: 'FUSE', a: [0, 0], b: [3, 0], label: 'fuse' }, { t: 'W', a: [3, 0], b: [5, 0] },
    { t: 'L', a: [5, 0], b: [5, 5], label: 'primary Np' }, { t: 'W', a: [5, 5], b: [0, 5] }, { t: 'TERM', at: [0, 5], label: 'mains' },
    { t: 'L', a: [9, 0], b: [9, 5], label: 'secondary Ns' },
    { t: 'W', a: [9, 0], b: [13, 0] }, { t: 'R', a: [13, 0], b: [13, 5], label: 'load' }, { t: 'W', a: [13, 5], b: [9, 5] },
  ],
  exercises: [
    numeric({
      id: 'turns',
      vars: { vp: [127, 220], vs: [9, 12, 24], np: [1000, 1800] },
      prompt: ({ vp, vs, np }) => `An ideal transformer has ${np} turns on its ${vp} V primary. How many turns does it need for a ${vs} V secondary?`,
      hint: 'Every turn on the core has the same voltage.',
      answer: ({ vp, vs, np }) => np * vs / vp,
      unit: '',
      solution: ({ vp, vs, np }) => r`Each turn has ${vp} V / ${np} = ${si(vp / np, 'V')}. $N_s = N_p V_s/V_p$ = ${np} × ${vs} / ${vp} = **${(np * vs / vp).toFixed(1)} turns**. In practice you add a few per cent to cover the losses in the copper.`,
    }),
    {
      id: 'transformer-lab', kind: 'lab', lab: 'transformer',
      prompt: 'Change the windings and the load of a mains transformer without any danger. Discover what the load looks like from the primary side, which rating decides the size, and why a 127 V winding cannot simply go on 220 V.',
    },
    {
      id: 'dc-stays-out', kind: 'sketch',
      prompt: 'The dashed voltage is a source: a 60 Hz wave of 4 V peak on top of 5 V DC. It feeds the primary of a good 2 to 1 transformer through a resistor, which keeps the DC current small and takes almost nothing of the wave. It has been on for a long time. Draw the **secondary** voltage.',
      x: { label: 'Time', min: 0, max: 1 / 60, unit: 's' }, y: { label: 'Voltage', min: -4, max: 10, unit: 'V' },
      handles: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => k / 480),
      target: (t) => 2 * Math.sin(2 * Math.PI * 60 * t), tolerance: 0.5,
      given: [{ label: 'Source', f: (t) => 5 + 4 * Math.sin(2 * Math.PI * 60 * t) }],
      hint: 'Which part of the source voltage keeps changing the magnetic flux?',
      why: 'Only a changing flux makes a voltage in the secondary. The 5 V DC give a constant current and a constant flux: they stay on the resistor and never reach the secondary. The wave of 4 V peak becomes 2 V peak, around 0 V. Audio and network transformers use this to separate the DC levels of two devices.',
    },
    numeric({
      id: 'primary-current',
      vars: { v: [127, 220], vs: [12, 24], i: [1, 2.5] },
      prompt: ({ v, vs, i }) => `A transformer gives ${vs} V RMS at ${i} A RMS. The primary is at ${v} V. Ignore losses. What is the primary current?`,
      hint: 'The volt-amperes on both sides are equal.',
      answer: ({ v, vs, i }) => vs * i / v,
      unit: 'A',
      solution: ({ v, vs, i }) => r`Secondary: ${vs} V × ${i} A = ${si(vs * i, 'VA')}. $I_p$ = ${si(vs * i, 'VA')} / ${v} V = **${si(vs * i / v, 'A')}**. With 85 % efficiency it is about ${si(vs * i / v / 0.85, 'A')}. The fuse is a slow type (T) somewhat above this, as the transformer maker recommends, because the switch-on current is many times higher for a few cycles.`,
    }),
    numeric({
      id: 'regulation',
      vars: { vs: [9, 12, 24], reg: [0.1, 0.2, 0.3], k: [0.25, 0.5] },
      prompt: ({ vs, reg, k }) => `A small transformer is printed "${vs} V, 1 A": this is its voltage at full load. Without load it gives ${reg * 100} % more. What is the secondary RMS voltage at ${k} A? Treat the windings as one resistance in series with the secondary.`,
      hint: 'Between no load and 1 A the voltage falls in a straight line, like the voltage of a Thévenin source.',
      answer: ({ vs, reg, k }) => vs * (1 + reg * (1 - k)),
      unit: 'V',
      tolerance: 0.01,
      solution: ({ vs, reg, k }) => r`Without load: ${vs} V × ${1 + reg} = ${si(vs * (1 + reg), 'V')}. At 1 A it loses ${si(vs * reg, 'V')}, so the winding resistance is ${si(vs * reg, 'Ω')}. At ${k} A it loses ${si(vs * reg * k, 'V')}: **${si(vs * (1 + reg * (1 - k)), 'V')}**. A supply must work at both ends of this line.`,
    }),
    {
      id: 'touch-nothing-here', kind: 'tap',
      prompt: 'On paper: a supply with a transformer, plugged in. Tap every part that has a **copper path to the mains**. In a product these parts must be behind insulation.',
      hint: 'Follow the wires, not the magnetic field.',
      parts: [
        { t: 'TERM', at: [0, 0], label: 'mains' }, { t: 'FUSE', id: 'F1', a: [0, 0], b: [3, 0], label: 'F1' }, { t: 'SW', id: 'S1', a: [3, 0], b: [6, 0], label: 'S1' },
        { t: 'L', id: 'LP', a: [6, 0], b: [6, 6], label: 'primary' }, { t: 'W', a: [6, 6], b: [0, 6] }, { t: 'TERM', at: [0, 6], label: 'mains' },
        { t: 'L', id: 'LS', a: [10, 0], b: [10, 6], label: 'secondary' }, { t: 'W', a: [10, 0], b: [14, 0] }, { t: 'LAMP', id: 'H1', a: [14, 0], b: [14, 6], label: 'H1' }, { t: 'W', a: [14, 6], b: [10, 6] },
      ],
      answer: ['F1', 'S1', 'LP'],
      why: 'F1, S1 and the primary are joined to the mains by wire. This does not change when S1 is open: the other mains wire still reaches the primary, and that wire can be live too (in many 220 V homes in Brazil both wires are live). The secondary side gets its energy through the core only.',
      wrong: {
        LS: 'The secondary is a separate winding. No wire joins it to the primary, and the insulation between them is what the safety test checks.',
        H1: 'H1 is connected to the secondary only. In an autotransformer it would be on the mains.',
      },
    },
    {
      id: 'wrong-tap', kind: 'choice',
      prompt: 'On paper: a device with a voltage switch is set to 127 V and is plugged into 220 V. Its transformer hums loudly and then the primary fuse blows. Which explanation is correct?',
      hint: 'What happens to the magnetic flux in the core when each turn gets 1.73 times its voltage?',
      options: [
        { text: 'The core saturates, so the primary current becomes huge', correct: true, why: 'Too many volts per turn need more flux than the iron can carry. The inductance collapses and the current rises far above normal, even without load. The secondary also gives up to 1.73 times too much, which can destroy the circuit behind it.' },
        { text: 'The load takes 1.73 times less current, which upsets the core', why: 'Higher secondary voltage pushes more current into most loads, not less. A light load would not blow a fuse.' },
        { text: 'The frequency is wrong for the 127 V setting, so it hums', why: 'Both mains voltages in Brazil are 60 Hz. The hum comes from the iron being driven too hard.' },
        { text: 'The turns ratio changes to 220/127, so the output is zero', why: 'The number of turns is fixed. With a fixed ratio the secondary follows the primary up, not to zero.' },
      ],
    },
    {
      id: 'auto-not-isolated', kind: 'choice',
      prompt: 'Someone wants to repair a 127 V device and feeds it from a common 220 V to 127 V converter box "so that it is isolated from mains". The box is an autotransformer. Is the person protected?',
      hint: 'Follow the wire from the output terminal back to the wall socket.',
      options: [
        { text: 'No, one winding is shared, so the output is still wired to mains', correct: true, why: 'An autotransformer is one winding with a tap. Touching an output wire and earth can give a full mains shock. If the shared connection breaks, the output can even rise to 220 V.' },
        { text: 'Yes, the lower voltage of 127 V cannot hurt a dry person', why: '127 V can drive about 100 mA through a body. It kills people every year.' },
        { text: 'Yes, every transformer separates its input from its output', why: 'Only transformers with separate windings do. Look for the isolation symbol and data, or measure with everything unplugged: input to output must be open.' },
        { text: 'No, because the box works only when it has an earth wire', why: 'The earth wire is not needed for its function. The problem is the direct copper path from input to output.' },
      ],
    },
    {
      id: 'step-down-sim', kind: 'build', sim: 'transformerdown.txt',
      prompt: 'Explore a step-down transformer in the simulator, the safe way to play with 120 V. The source has 120 V RMS (170 V peak) at 60 Hz, the ratio is 10 to 1, and the load is 300 Ω.',
      steps: [
        'Predict the RMS values of the secondary voltage, the load current and the primary current.',
        'The left scope shows voltage and current of the source, the right one those of the load. Point at the top of the load voltage, the load current and the source current. Read the three peaks and divide them by 1.414.',
        'Change the load to 30 Ω. Predict the primary current, then read it.',
        'Calculate which resistance the source "sees" in both cases: primary voltage divided by primary current.',
        'Keep the 30 Ω load. Double-click the transformer and set its primary inductance to 1 H (the 1000 H of the example would hide the effect for minutes). Then double-click the source, change its waveform to DC and its voltage to 120 V. Watch the secondary.',
      ],
      checks: [
        {
          ask: 'RMS voltage of the 300 Ω load?', unit: 'V', min: 11.3, max: 12.2,
          low: 'Check the ratio in the transformer: 10 to 1, with the 120 V on the side with more turns.',
          high: 'About 17 V is the peak: divide by 1.414. 1200 V means that the ratio is turned round.',
        },
        {
          ask: 'RMS primary current with 30 Ω?', unit: 'A', min: 0.036, max: 0.042,
          low: 'About 4 mA is the value with 300 Ω. Did the new value reach the circuit?',
          high: 'About 55 mA is the peak. 0.39 A is the current of the load, not of the primary.',
        },
        {
          ask: 'Resistance that the source sees with 30 Ω?', unit: 'Ω', min: 2850, max: 3350,
          low: 'About 300 Ω means that you used the ratio once. It counts twice: for the voltage and for the current.',
          high: 'About 30 kΩ belongs to the 300 Ω load. If you divide 120 V by a current, use the RMS value.',
        },
        {
          ask: 'What did the secondary show some seconds after you changed the source to DC?',
          options: [
            { text: 'A short pulse, then 0 V, while the primary current stayed high', correct: true, why: 'Only the change at the start passes. After that the flux no longer changes, and the DC heats the primary.' },
            { text: 'A steady 12 V DC, one tenth of the primary voltage', why: 'The ratio is valid for a changing voltage only. If you saw this, the source was still on AC.' },
            { text: 'Nothing at all, not even at the start, and no primary current', why: 'The first moment is a change, so there is a pulse. No primary current would mean an open wire.' },
          ],
        },
      ],
      expect: 'All values RMS. With 300 Ω: about 12 V (17 V peak), 40 mA in the load and 4 mA in the primary, so the source sees about 30 kΩ (10² × 300 Ω). With 30 Ω: about 11.6 V, 0.39 A, 39 mA, and about 3.1 kΩ. The values are 3 to 4 % lower than in the ideal case, because of the 20 Ω in the primary and because not all of the flux reaches the secondary. With DC the secondary shows a pulse that fades within about 0.2 s of simulated time, while the primary current climbs to 120 V / 20 Ω = 6 A: only a change passes, and DC just heats the primary. If your output is 1200 V, the ratio is turned round.',
    },
    {
      id: 'best-load', kind: 'circuit',
      prompt: 'An old audio amplifier behaves like 10 V peak behind RS = 800 Ω. RX is what it sees at its output. Connected directly, the 8 Ω speaker gets almost nothing. Which RX takes the most power? A transformer can then make the speaker look like RX: the next exercise calculates its turns ratio.',
      hint: 'You know this from the Thévenin lesson: when does a load get the maximum power?',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 10, freq: 1000 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'RS', a: [0, 0], b: [6, 0], value: 800 },
        { t: 'R', id: 'RX', a: [6, 0], b: [6, 6], value: 8 }, { t: 'W', a: [6, 6], b: [0, 6] },
      ],
      analysis: { type: 'transient', stop: 5e-3 }, probes: [{ at: [0, 0], name: 'Source' }, { at: [6, 0], name: 'Output' }],
      adjust: [{ id: 'RX', min: 8, max: 20e3, step: 1 }],
      goals: [{ text: 'Average power in RX, at least 15.5 mW', measure: { p: 'RX' }, stat: 'avg', min: 15.5e-3 }],
      solution: { RX: 800 },
    },
    numeric({
      id: 'matching',
      vars: { zs: [800, 1800, 5000], zl: [4, 8] },
      prompt: ({ zs, zl }) => `An audio amplifier stage works best with a load of ${si(zs, 'Ω')}. The speaker is ${zl} Ω. What turns ratio (primary to secondary) makes the speaker look like ${si(zs, 'Ω')}?`,
      hint: 'Impedance changes with the square of the ratio.',
      answer: ({ zs, zl }) => Math.sqrt(zs / zl),
      unit: '',
      solution: ({ zs, zl }) => r`$n^2 = Z_{seen}/Z_{load}$ = ${zs} / ${zl} = ${(zs / zl).toFixed(0)}. $n$ = **${Math.sqrt(zs / zl).toFixed(1)}** to 1. The voltage falls by this factor and the current rises by it, so their quotient changes twice.`,
    }),
    numeric({
      id: 'capacitor-rating',
      vars: { vs: [9, 12, 15], reg: [0.1, 0.25] },
      prompt: ({ vs, reg }) => `Design decision, on paper: a ${vs} V RMS transformer feeds a bridge rectifier (it loses 1.4 V) and a smoothing capacitor. Mains can be 10 % high. Without load the secondary rises by another ${reg * 100} %. What is the highest DC voltage on the capacitor?`,
      hint: 'Find the worst secondary RMS voltage first, then its peak.',
      answer: ({ vs, reg }) => vs * 1.1 * (1 + reg) * Math.SQRT2 - 1.4,
      unit: 'V',
      solution: ({ vs, reg }) => {
        const v = vs * 1.1 * (1 + reg) * Math.SQRT2 - 1.4
        return r`Worst RMS: ${vs} V × 1.1 × ${1 + reg} = ${si(vs * 1.1 * (1 + reg), 'V')}. Peak: × 1.414 = ${si(v + 1.4, 'V')}. Minus 1.4 V: **${si(v, 'V')}**. The simple estimate from the label gives ${si(vs * Math.SQRT2 - 1.4, 'V')}. Choose a ${[16, 25, 35, 50].find((x) => x >= v * 1.2)} V capacitor, and check that the regulator behind it accepts ${si(v, 'V')} too.`
      },
    }),
  ],
} satisfies Lesson

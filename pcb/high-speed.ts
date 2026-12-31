import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const mm = (v: number) => `${Number((v * 1000).toPrecision(3))} mm`
const secondLow = (ro: number) => open(ro) * (1 + (ro - 50) / (ro + 50))
const z0 = (w: number) => 87 / Math.sqrt(4.4 + 1.41) * Math.log(5.98 * 0.2104 / (0.8 * w + 0.035))
const open = (ro: number) => 2 * 3.3 * 50 / (ro + 50)

export default {
  id: 'high-speed',
  title: 'Controlled impedance and high-speed signals',
  goal: 'After this you can decide when a trace is a transmission line, choose a stack-up and a width for its impedance, and terminate it.',
  videos: [
    { id: 'UhTxEaw-Mck', focus: 'The criteria, rise time and wavelength, that tell you when a trace must be treated as a transmission line.' },
    { id: 'QAOEtfvCaMw', focus: 'What a board is made of, and how to choose which layer is ground, power or signal.' },
    { id: 'xwrdvhm4vgw', focus: 'Differential pairs: impedance, spacing, length matching and termination.' },
    { id: 'aNYmOIMt7CY', optional: true, focus: 'A full lesson on microstrip and stripline impedance for digital boards.' },
    { id: '52fxuRGifLU', optional: true, focus: 'Rick Hartley on the order of layers and where to pour copper.' },
  ],
  notes: r`A signal is a wave that travels along the trace and its plane at about half the speed of light. On an outer FR-4 layer it needs about **6 ps per mm**.

**Speed means edge, not clock.** A 1 MHz clock with a 1 ns edge is a fast signal. Treat a trace as a transmission line when its length is more than

$$l_{crit} \approx \frac{t_r}{6\,t_{pd}}$$

with rise time $t_r$ and delay per length $t_{pd}$.

**Characteristic impedance** $Z_0$ (ohm) is the ratio of voltage to current in the moving wave. For an outer trace of width $w$ and thickness $t$, at height $h$ above the plane:

$$Z_0 \approx \frac{87}{\sqrt{\varepsilon_r+1.41}}\,\ln\frac{5.98\,h}{0.8\,w+t}$$

A wide trace or a thin dielectric gives a low $Z_0$. This is an estimate. Use the calculator of your board maker for the final width.

**Reflection** at a load $Z_L$: $\Gamma = (Z_L-Z_0)/(Z_L+Z_0)$. An open end gives +1, so the wave doubles.

**Series termination:** a resistor at the *driver*, $R_s = Z_0 - R_{out}$. It suits one driver and one receiver.

### A stack-up that works
Signal + power / GND / GND / signal + power. Each signal layer has ground 0.1 to 0.2 mm away.

**Common mistake:** matching lengths to 0.01 mm while the pair crosses a slot in the plane.`,
  exercises: [
    numeric({
      id: 'critical-length', reps: 3,
      hint: 'Find how far the edge travels during its own rise time, then take one sixth of it.',
      vars: { tr: [0.3e-9, 0.5e-9, 1e-9, 2e-9, 3e-9, 5e-9], tpd: [6, 7] },
      prompt: v => r`A microcontroller output has a rise time of ${si(v.tr, 's')}. The trace is on an ${v.tpd === 6 ? 'outer' : 'inner'} layer, with a delay of ${v.tpd} ps per mm. Above which length do you treat it as a transmission line? Type the unit.`,
      answer: v => v.tr / (6 * v.tpd * 1e-9),
      unit: 'm',
      tolerance: 0.03,
      solution: v => r`Length covered during the edge: ${si(v.tr, 's')} / ${v.tpd} ps per mm = ${mm(v.tr / (v.tpd * 1e-9))}

One sixth of it: **${mm(v.tr / (6 * v.tpd * 1e-9))}**

The clock frequency was never needed. Many microcontrollers let you choose a slower "output speed". It is the cheapest fix for ringing, because it makes the critical length longer.`,
    }),
    {
      id: 'reflection-sketch', kind: 'sketch',
      prompt: r`A wave travels along a 50 Ω trace and reaches a load. Draw the reflected share Γ for loads from 5 Ω to 1000 Ω. A value of 1 means that all of it comes back, and −1 means that all of it comes back upside down.`,
      x: { label: 'Load resistance', min: 5, max: 1000, log: true, unit: 'Ω' }, y: { label: 'Reflected share Γ', min: -1.1, max: 1.1 },
      handles: [5, 16.7, 50, 150, 1000], target: z => (z - 50) / (z + 50), tolerance: 0.12,
      hint: 'Start with the load that reflects nothing. Then calculate one point on each side.',
      why: 'At 50 Ω nothing comes back. Three times more (150 Ω) gives +0.5 and three times less (16.7 Ω) gives −0.5. The curve is steepest around the match, but it is also forgiving: a load that is wrong by 10 % reflects only 5 %. This is why a factory tolerance of ±10 % on the impedance is usually acceptable.',
    },
    numeric({
      id: 'reflection', reps: 3,
      hint: 'Put the difference over the sum. Take care with the sign.',
      vars: { zl: [22, 33, 100, 150, 220], z: [50, 60, 75] },
      prompt: v => r`A trace has a characteristic impedance of ${v.z} Ω and ends in a resistor of ${v.zl} Ω. Which share of the wave is reflected? Type a plain number with its sign.`,
      answer: v => (v.zl - v.z) / (v.zl + v.z),
      unit: '',
      tolerance: 0.03,
      solution: v => r`$\Gamma = \dfrac{Z_L - Z_0}{Z_L + Z_0}$ = (${v.zl} − ${v.z}) / (${v.zl} + ${v.z}) = **${((v.zl - v.z) / (v.zl + v.z)).toFixed(3)}**

${v.zl > v.z ? 'The load is higher than the line, so the reflected wave adds to the voltage.' : 'The load is lower than the line, so the reflected wave is negative and takes voltage away.'}`,
    }),
    {
      id: 'reflection-lab', kind: 'lab', lab: 'transmission-line',
      prompt: 'Send a pulse along a trace and watch what comes back. Discover how the width and the height set the impedance, which loads turn the wave upside down, and why one resistor at the **driver** can stop the ringing at the other end.',
    },
    numeric({
      id: 'overshoot',
      hint: 'The driver resistance and the line first form a voltage divider. At an open end the wave then doubles.',
      vars: { ro: [10, 20, 25] },
      prompt: v => r`A 3.3 V output with ${v.ro} Ω of internal resistance drives a long 50 Ω trace. The receiver input is almost an open circuit. What is the first voltage peak at the receiver?`,
      schematic: v => [
        { t: 'V', a: [0, 0], b: [0, 4], label: '3.3 V step' }, { t: 'R', a: [0, 0], b: [4, 0], label: `Rout ${v.ro} Ω` },
        { t: 'W', a: [4, 0], b: [10, 0] }, { t: 'TERM', at: [10, 0], label: 'receiver, after 50 Ω line' },
        { t: 'GND', at: [0, 4] },
      ],
      answer: v => open(v.ro),
      unit: 'V',
      solution: v => r`Wave that enters the line: 3.3 V × 50 / (${v.ro} + 50) = ${(open(v.ro) / 2).toFixed(3)} V

At the open end $\Gamma = +1$, so the voltage is twice that: **${open(v.ro).toFixed(2)} V**

Most 3.3 V inputs have an absolute maximum near 3.6 to 4 V. Protection diodes clamp part of the peak, but the ringing that follows can clock a flip-flop twice.`,
    }),
    numeric({
      id: 'second-arrival',
      hint: 'The wave returns to the driver, is reflected there with a negative sign, and arrives at the open end again, where it doubles.',
      vars: { ro: [10, 15, 20, 25] },
      prompt: v => r`The same line again: a 3.3 V output with ${v.ro} Ω drives a 50 Ω trace with an open end. The first arrival brings the receiver to ${open(v.ro).toFixed(2)} V. The wave goes back to the driver, is reflected there, and arrives a second time. To which voltage does the receiver fall then?`,
      answer: v => secondLow(v.ro),
      unit: 'V',
      tolerance: 0.03,
      solution: v => r`Reflection at the driver: $\Gamma_S$ = (${v.ro} − 50) / (${v.ro} + 50) = ${((v.ro - 50) / (v.ro + 50)).toFixed(3)}

The second step at the open end is the first one times this: ${open(v.ro).toFixed(3)} V × (${((v.ro - 50) / (v.ro + 50)).toFixed(3)}) = ${(open(v.ro) * (v.ro - 50) / (v.ro + 50)).toFixed(3)} V

Sum: ${open(v.ro).toFixed(3)} ${(open(v.ro) * (v.ro - 50) / (v.ro + 50)).toFixed(3)} = **${secondLow(v.ro).toFixed(2)} V**

A 3.3 V CMOS input wants at least 0.7 × 3.3 = 2.31 V for a high. ${secondLow(v.ro) < 2.31 ? 'The receiver falls below this for one round trip. On a clock line this can be counted as an extra edge.' : 'Here it stays above, with some margin.'}`,
    }),
    numeric({
      id: 'microstrip',
      hint: 'Work out the logarithm first. Width, height and thickness must be in the same unit.',
      vars: { w: [0.15, 0.2, 0.25, 0.35] },
      prompt: v => r`A common low-cost four-layer stack-up has 0.2104 mm of dielectric ($\varepsilon_r$ = 4.4) between the top layer and the ground below it. The copper is 0.035 mm thick. Estimate the impedance of a ${v.w} mm wide trace with the formula in the notes.`,
      answer: v => z0(v.w),
      unit: 'Ω',
      tolerance: 0.03,
      solution: v => r`First factor: 87 / √(4.4 + 1.41) = 87 / 2.410 = 36.09 Ω

Inside the logarithm: 5.98 × 0.2104 / (0.8 × ${v.w} + 0.035) = ${(5.98 * 0.2104 / (0.8 * v.w + 0.035)).toFixed(3)}, and ln of it is ${Math.log(5.98 * 0.2104 / (0.8 * v.w + 0.035)).toFixed(3)}

$Z_0$ = 36.09 × ${Math.log(5.98 * 0.2104 / (0.8 * v.w + 0.035)).toFixed(3)} = **${z0(v.w).toFixed(1)} Ω**

A width of 0.35 mm gives 50 Ω here. On a two-layer 1.6 mm board the same 50 Ω needs almost 3 mm.`,
    }),
    {
      id: 'stackup', kind: 'choice',
      prompt: 'You have a four-layer board with a microcontroller, USB and a small buck converter. Which order of layers, from top to bottom, gives every signal a close return path?',
      options: [
        { text: 'Signal + power, ground, ground, signal + power', correct: true, why: 'Both signal layers sit next to ground. A signal that changes from top to bottom needs only a ground via beside it.' },
        { text: 'Signal, signal, ground, power', why: 'The top layer is far from ground, and its nearest neighbour is another signal layer. The return current of the top layer runs through your other signals.' },
        { text: 'Ground, power, signal, signal', why: 'The bottom layer is separated from every plane by a signal layer, and a ground layer on top leaves no room to route the parts.' },
        { text: 'Signal, power, signal, ground', why: 'The top signals use the power plane as reference. Their return must then cross through decoupling capacitors to reach ground.' },
      ],
    },
    {
      id: 'where-resistor', kind: 'tap',
      prompt: 'A 25 MHz clock runs 120 mm from U1 to one receiver U2. The output of U1 has 17 Ω, and the trace has 50 Ω. A colleague has drawn three places for a 33 Ω resistor. Which place is right?',
      parts: [
        { t: 'TERM', at: [0, 0], label: 'U1 out' }, { t: 'W', a: [0, 0], b: [2, 0] }, { t: 'R', id: 'R1', a: [2, 0], b: [5, 0], value: 33 }, { t: 'W', a: [5, 0], b: [7, 0] },
        { t: 'R', a: [7, 0], b: [12, 0], label: '120 mm trace' }, { t: 'W', a: [12, 0], b: [14, 0] }, { t: 'R', id: 'R2', a: [14, 0], b: [17, 0], value: 33 }, { t: 'W', a: [17, 0], b: [20, 0] }, { t: 'TERM', at: [20, 0], label: 'U2 in' },
        { t: 'DOT', at: [18, 0] }, { t: 'R', id: 'R3', a: [18, 0], b: [18, 3], value: 33 }, { t: 'GND', at: [18, 3] },
      ],
      answer: ['R1'],
      hint: 'Which of the three makes the source look like 50 Ω, seen from the line?',
      why: 'R1 and the 17 Ω of the driver together make 50 Ω. Half of the voltage enters the line and doubles at the open input of U2, so U2 sees one clean step to 3.3 V. The wave that comes back ends in the matched source.',
      wrong: {
        R2: 'The input of U2 is nearly open. 33 Ω in series with an open end is still an open end, so all of the wave comes back.',
        R3: '33 Ω to ground does not match 50 Ω, and it loads the driver: a high would only reach 3.3 × 33 / (33 + 17) = 2.2 V, with 66 mA.',
      },
    },
    {
      id: 'usb-short', kind: 'choice',
      prompt: 'USB full speed (12 Mbit/s, edges of 4 to 20 ns) must run 30 mm on a cheap two-layer, 1.6 mm board. A 90 Ω pair would need very wide traces there. What do you do?',
      hint: 'Compare 30 mm with the critical length for a 4 ns edge.',
      options: [
        { text: 'Route a short, close pair over unbroken ground and accept the mismatch', correct: true, why: 'For a 4 ns edge the critical length is about 110 mm. At 30 mm the reflections are gone long before the edge ends. For high speed USB (480 Mbit/s) this answer would be wrong.' },
        { text: 'Order a four-layer board, because USB never works without 90 Ω', why: '90 Ω is the target of the specification, and at 480 Mbit/s it matters. A short full-speed link works without it, and very many two-layer boards prove it.' },
        { text: 'Make each trace 2 mm wide, so that the impedance is exactly right', why: 'It would hit the number, but it does not fit the connector pads or the chip, and it brings nothing at this length.' },
        { text: 'Add long meanders to both lines, so that their lengths are equal', why: 'At this speed a few millimetres of difference are about 20 ps, which is nothing against a 4 ns edge. Meanders only make the pair longer.' },
      ],
    },
    numeric({
      id: 'series-resistor',
      hint: 'Seen from the line, the driver and the resistor together must look like the line itself.',
      vars: { ro: [15, 20, 28], z: [50, 60] },
      prompt: v => r`A 24 MHz clock with fast edges runs 120 mm to one receiver over a ${v.z} Ω trace. The driver has ${v.ro} Ω of output resistance. Which series resistor, placed at the driver, removes the second reflection? Give the exact value, then think which E24 part you would buy.`,
      answer: v => v.z - v.ro,
      unit: 'Ω',
      solution: v => {
        const e24 = [20, 22, 24, 27, 30, 33, 36, 39, 43, 47]
        const x = v.z - v.ro
        const near = e24.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))
        return r`$R_s = Z_0 - R_{out}$ = ${v.z} − ${v.ro} = **${x} Ω**

Nearest E24 value: ${near} Ω.

Half of the voltage enters the line and doubles to the full 3.3 V at the open receiver. The reflected wave returns to a matched source and disappears. Place the resistor within a few millimetres of the driver, because any trace before it is not terminated.`
      },
    }),
    {
      id: 'split-termination', kind: 'circuit',
      prompt: 'A line with several receivers cannot use a series resistor, so it is terminated at the far end. R1 and R2 do it together: for the wave, both supply rails are the same point, so R1 and R2 act **in parallel**. They must look like the 50 Ω of the line. V1 is the output of the driver and RO is its resistance. At rest the line is only a wire, so dc is enough to check the levels. Choose R1 and R2.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 3], b: [0, 6], value: 3.3 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'RO', a: [0, 3], b: [4, 3], value: 20 }, { t: 'W', a: [4, 3], b: [12, 3] }, { t: 'TERM', at: [12, 3], label: 'receiver' },
        { t: 'VCC', id: 'VP', at: [8, 0], value: 3.3 }, { t: 'R', id: 'R1', a: [8, 0], b: [8, 3], value: 1000 }, { t: 'R', id: 'R2', a: [8, 3], b: [8, 6], value: 1000 }, { t: 'GND', at: [8, 6] }, { t: 'DOT', at: [8, 3] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [12, 3], name: 'receiver' }],
      adjust: [{ id: 'R1', min: 22, max: 2200, e12: true }, { id: 'R2', min: 22, max: 2200, e12: true }],
      goals: [
        { text: 'High level at the receiver, 2.75 to 2.90 V', measure: { v: [12, 3] }, when: { V1: 3.3 }, min: 2.75, max: 2.9 },
        { text: 'Low level at the receiver, 0.42 to 0.52 V', measure: { v: [12, 3] }, when: { V1: 0 }, min: 0.42, max: 0.52 },
        { text: 'Heat in R1 while the line is low, at most 125 mW', measure: { p: 'R1' }, when: { V1: 0 }, max: 0.125 },
      ],
      solution: { R1: 100, R2: 100 },
      hint: 'Two equal resistors keep the line in the middle when nobody drives it. Which equal values give 50 Ω in parallel?',
    },
    {
      id: 'impedance-calculator', kind: 'build',
      prompt: 'Choose real widths for 50 Ω and for a 90 Ω USB pair, with two different calculators, and learn how far you can trust them.',
      steps: [
        'Open the KiCad calculator tools, page "Transmission Lines", type "Microstrip Line". Enter εr 4.4, H 0.2104 mm, T 0.035 mm, frequency 1 GHz. Synthesize the width for 50 Ω.',
        'Change to "Coupled Microstrip Line". Find the width for 90 Ω differential with a gap of 0.15 mm.',
        'Open the impedance calculator of your board maker (JLCPCB has one for its stack-up JLC04161H-7628) and ask for the same two targets.',
        'Compare the widths. Then change the width by ±0.03 mm in KiCad and see how the impedance moves.',
        'Enter the final widths as net classes in Board Setup.',
      ],
      checks: [
        { ask: 'Which width does KiCad give for 50 Ω? Type the unit.', unit: 'm', min: 0.32e-3, max: 0.43e-3, low: 'Check H: it must be 0.2104 mm, the distance to the nearest plane. A smaller H gives a smaller width.', high: 'About 3 mm means that you entered the full board thickness as H. Use 0.2104 mm.' },
        { ask: 'Which width does each trace of the 90 Ω pair get, with a gap of 0.15 mm? Type the unit.', unit: 'm', min: 0.2e-3, max: 0.33e-3, low: 'Check that the target is 90 Ω differential and not 90 Ω for each single trace.', high: 'Check that the calculator uses the coupled line and that the gap is 0.15 mm. If you typed 45 Ω as the differential value, type 90 Ω: only the odd-mode field takes the half.' },
        { ask: 'Your 50 Ω trace becomes 0.03 mm narrower. Which impedance does KiCad show now?', unit: 'Ω', min: 50.5, max: 56, low: 'A narrower trace has a higher impedance. Check that you made it narrower.', high: 'Check that you changed the width by 0.03 mm and not by 0.3 mm.' },
      ],
      expect: 'For 50 Ω both tools should give about 0.35 to 0.38 mm. For the 90 Ω pair with a 0.15 mm gap expect roughly 0.23 to 0.29 mm for each trace. Differences of 5 to 10 % between tools are normal, because they treat solder mask and copper shape differently, and the factory tolerance is ±10 % as well. If you get about 3 mm for 50 Ω, you entered the full board thickness as H instead of the distance to the nearest plane.',
    },
  ],
} satisfies Lesson

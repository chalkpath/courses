import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const mm = (v: number) => `${Number((v * 1000).toPrecision(3))} mm`
const share = (x: number, h: number) => 200 / Math.PI * Math.atan(x / h)
const LSB = 3.3 / 4096
const away = (v: { h: number; p: number }) => v.h * Math.tan(v.p / 100 * Math.PI / 2)
const stitch = (f: number) => 299792458 / (f * Math.sqrt(4.4)) / 20

export default {
  id: 'return-paths',
  title: 'Ground planes and return paths',
  goal: 'After this you can draw the return current of any signal on your board and spot the places where it is forced into a detour.',
  videos: [
    { id: '8iz57vDKdh4', focus: 'How a signal and its return travel together, and how the return path changes with frequency.' },
    { id: 'icRzEZF3eZo', focus: 'Eric Bogatin explains why the return current flows under the track. The most useful hour of this module.' },
    { id: 'ySuUZEjARPY', optional: true, focus: 'Rick Hartley on grounding: a long classic talk about where the energy really travels on a board.' },
    { id: 'vALt6Sd9vlY', optional: true, focus: 'Rick Hartley and Robert Feranec discuss whether grounds should be separated.' },
  ],
  notes: r`Current always flows in a loop. The trace is half of the circuit. The **return path** is the other half, and it exists whether you drew it or not.

- **Low frequency (DC to a few kHz):** the return takes the path of least *resistance* and spreads over the whole plane.
- **High frequency (above roughly 100 kHz):** it takes the path of least *inductance*, in the plane directly under the trace.

For a trace at height $h$ above a plane, the share of the return current within a distance $\pm x$ of the trace centre is about $\frac{2}{\pi}\arctan(x/h)$. A thin dielectric keeps the current close.

A detour makes the loop larger. A larger loop has more inductance $L$, so it makes more noise, $V = L\,\Delta I/\Delta t$, and it radiates and receives better.

### Rules that follow
1. Give every signal layer a solid ground plane beside it.
2. Never route across a slot or a split in that plane.
3. When a signal changes layer, put a ground via next to the signal via. The return must change planes too.
4. Do not split ground into "analog" and "digital" by habit. Use one plane and separate the *parts*: power stage at one end, sensitive circuits at the other.

DC still matters. Amperes of motor current that share a narrow piece of ground with a sensor add an error of $I\cdot R$.

**Common mistake:** a row of vias whose clearances merge into one long slot.`,
  exercises: [
    {
      id: 'return-lab', kind: 'lab', lab: 'return-path',
      prompt: 'Watch the return current itself. Compare dc with high frequency for the same trace, then move the trace over the slot. Discover why a multimeter says that the ground is perfect while the signal has a problem, and what a small copper bridge changes.',
    },
    {
      id: 'spread-sketch', kind: 'sketch',
      prompt: r`The return current of a fast signal flows in the plane below the trace. Draw the share that flows within a distance ±x of the trace, for a plane **0.2 mm** below it. The dashed curve is for a two-layer board, with the plane 1.5 mm below.`,
      x: { label: 'Distance ±x', min: 0, max: 3e-3, unit: 'm' }, y: { label: 'Share of the return current', min: 0, max: 105, unit: '%' },
      handles: [0, 0.2e-3, 0.6e-3, 1.5e-3, 3e-3], target: x => share(x, 0.2e-3), tolerance: 7,
      given: [{ label: 'h = 1.5 mm', f: x => share(x, 1.5e-3) }],
      hint: 'At x = h the share is 50 %, for any height.',
      why: 'With 0.2 mm, half of the current is inside ±0.2 mm and 80 % is inside ±0.6 mm. The current stays under its own trace, so a neighbour 1 mm away hardly notices it. With 1.5 mm the same current spreads over several other traces.',
    },
    numeric({
      id: 'current-spread',
      hint: 'Set the calculator to radians, or divide the angle in degrees by 90.',
      vars: { x: [0.6e-3, 1.5e-3, 3e-3], h: [0.2e-3, 1.5e-3] },
      prompt: v => r`A fast signal runs ${mm(v.h)} above a solid ground plane (${v.h < 1e-3 ? 'a typical four-layer board' : 'a typical two-layer board'}). What **percentage** of its return current flows within ±${mm(v.x)} of the trace centre? Type a plain number.`,
      answer: v => share(v.x, v.h),
      unit: '',
      tolerance: 0.03,
      solution: v => r`Share $= \dfrac{2}{\pi}\arctan\dfrac{x}{h}$, with x/h = ${mm(v.x)} / ${mm(v.h)} = ${Number((v.x / v.h).toPrecision(3))}

arctan = ${Math.atan(v.x / v.h).toFixed(3)} rad, so the share is 0.6366 × ${Math.atan(v.x / v.h).toFixed(3)} = **${share(v.x, v.h).toFixed(1)} %**

Within ±3 mm, a 0.2 mm dielectric keeps 96 % of the current and a 1.5 mm board keeps 70 %. This is the main reason why four layers are quieter than two.`,
    }),
    {
      id: 'slot', kind: 'choice',
      prompt: 'An 8 MHz SPI clock crosses a 30 mm long slot in the ground plane below it. A multimeter shows 0 Ω between the ground on both sides. What does the slot do?',
      options: [
        { text: 'It forces the return around the slot, so the loop and its noise grow', correct: true, why: 'The meter tests DC, and for DC a detour of 30 mm is nothing. The fast edges need the path directly below the trace. The larger loop radiates, and it couples into every other signal that crosses the same slot.' },
        { text: 'It does nothing, because both sides are the same net at 0 Ω', why: '0 Ω is a DC measurement. At the frequencies inside a fast edge, inductance decides, and inductance depends on the shape of the loop.' },
        { text: 'It blocks the clock completely, since no return can cross the slot', why: 'The current still finds a way around the end of the slot, so the bus may even work. That makes the fault hard to notice.' },
        { text: 'It helps, because it keeps the noise of the clock in one place', why: 'A slot does not contain the field. It breaks the structure that was containing it.' },
      ],
    },
    numeric({
      id: 'loop-noise', reps: 3,
      hint: 'Which quantity describes a loop that is larger than it should be? Multiply it by the speed of the current change.',
      vars: { l: [5e-9, 10e-9, 20e-9, 40e-9], i: [0.01, 0.02, 0.05], t: [1e-9, 2e-9, 5e-9] },
      prompt: v => r`A slot in the plane adds ${si(v.l, 'H')} to the return path of a digital output. The current changes by ${si(v.i, 'A')} in ${si(v.t, 's')}. How much noise voltage appears across this piece of ground?`,
      answer: v => v.l * v.i / v.t,
      unit: 'V',
      tolerance: 0.03,
      solution: v => r`$V = L\,\dfrac{\Delta I}{\Delta t}$ = ${si(v.l, 'H')} × ${si(v.i, 'A')} / ${si(v.t, 's')} = **${si(v.l * v.i / v.t, 'V')}**

${v.l * v.i / v.t > 0.3 ? 'This is a large part of the noise margin of 3.3 V logic. Any other signal that crosses the same slot receives it too.' : 'A logic input survives this, but an amplifier for millivolts does not.'} A slower edge helps as much as a shorter slot: both are factors in the same formula.`,
    }),
    {
      id: 'ground-chain', kind: 'tap',
      prompt: 'The ground of a board is one long piece of copper. RG1, RG2 and RG3 are its sections. The power connector is on the left, then comes the sensor, then the motor, then the microcontroller. Which sections carry the **motor** current?',
      parts: [
        { t: 'TERM', at: [0, 0], label: '12 V' }, { t: 'W', a: [0, 0], b: [10, 0] }, { t: 'TERM', at: [0, 4], label: '0 V' }, { t: 'W', a: [0, 4], b: [1, 4] },
        { t: 'R', id: 'RG1', a: [1, 4], b: [5, 4], label: 'RG1' }, { t: 'W', a: [5, 4], b: [6, 4] }, { t: 'R', id: 'RG2', a: [6, 4], b: [10, 4], label: 'RG2' }, { t: 'R', id: 'RG3', a: [10, 4], b: [14, 4], label: 'RG3' },
        { t: 'R', id: 'RS', a: [5, 0], b: [5, 4], label: 'sensor' }, { t: 'M', id: 'M1', a: [10, 0], b: [10, 4], label: 'motor' }, { t: 'W', a: [10, 0], b: [14, 0] }, { t: 'R', id: 'RU', a: [14, 0], b: [14, 4], label: 'MCU' },
        { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [10, 0] }, { t: 'DOT', at: [5, 4] }, { t: 'DOT', at: [10, 4] },
      ],
      answer: ['RG1', 'RG2'],
      hint: 'The current must go back to the terminal it came from.',
      why: 'The motor current flows from the motor to the left, through RG2 and RG1. Both sections drop a voltage, so the ground of the sensor moves by $I\\cdot R_{G1}$ and the ground of the microcontroller by $I\\cdot(R_{G1}+R_{G2})$. With the motor beside the power connector, its current would touch neither of them.',
      wrong: { RG3: 'RG3 carries only the current of the microcontroller. It is behind the motor, seen from the connector.', RS: 'This is the sensor, not a piece of ground.', M1: 'The question is about the pieces of ground copper.', RU: 'This is the microcontroller, not a piece of ground.' },
    },
    numeric({
      id: 'shared-ground',
      hint: 'First find the voltage across the shared copper. Then compare it with one ADC step.',
      vars: { res: [0.01, 0.02], i: [1, 2, 3] },
      prompt: v => r`A temperature sensor and a motor driver share a piece of ground copper with ${si(v.res, 'Ω')} resistance. The motor takes ${si(v.i, 'A')} DC. The ADC has 12 bits and a 3.3 V reference. By how many ADC **counts** does the reading shift when the motor starts?`,
      answer: v => v.i * v.res / LSB,
      unit: '',
      tolerance: 0.03,
      solution: v => r`Shift = $I R$ = ${si(v.i, 'A')} × ${si(v.res, 'Ω')} = ${si(v.i * v.res, 'V')}

One count = 3.3 V / 4096 = 0.806 mV

${si(v.i * v.res, 'V')} / 0.806 mV = **${(v.i * v.res / LSB).toFixed(1)} counts**

A plane would not remove this DC error completely, because DC spreads everywhere. The cure is placement: put the power connector beside the motor driver, so that the motor current never crosses the sensor corner.`,
    }),
    {
      id: 'motor-return', kind: 'circuit',
      prompt: 'The motor and a sensor share a board. RG is the ground copper between the power connector (at the ground symbol) and the sensor corner. S1 and S2 are two ways to route the ground side of the motor. Measure the ground of the sensor with S1 closed, then choose the route that a good layout uses. The motor must keep running.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 8], value: 12 }, { t: 'GND', at: [0, 8] }, { t: 'W', a: [0, 0], b: [12, 0] },
        { t: 'M', id: 'M1', a: [6, 0], b: [6, 3], value: 6 }, { t: 'DOT', at: [6, 0] }, { t: 'W', a: [6, 3], b: [9, 3] }, { t: 'DOT', at: [6, 3] },
        { t: 'SW', id: 'S2', a: [6, 3], b: [6, 6] }, { t: 'W', a: [6, 6], b: [2, 6] }, { t: 'W', a: [2, 6], b: [2, 8] }, { t: 'W', a: [0, 8], b: [4, 8] }, { t: 'DOT', at: [2, 8] },
        { t: 'SW', id: 'S1', a: [9, 3], b: [9, 6], closed: true }, { t: 'W', a: [9, 6], b: [9, 8] }, { t: 'R', id: 'RG', a: [4, 8], b: [8, 8], value: 0.02 }, { t: 'W', a: [8, 8], b: [12, 8] }, { t: 'DOT', at: [9, 8] },
        { t: 'R', id: 'RS', a: [12, 0], b: [12, 8], value: 2200 },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [12, 8], name: 'sensor ground' }],
      adjust: [],
      goals: [
        { text: 'Ground of the sensor, at most 0.5 mV', measure: { v: [12, 8] }, min: -0.0005, max: 0.0005 },
        { text: 'Motor current, at least 1.9 A', measure: { i: 'M1' }, min: 1.9 },
        { text: 'Current through S1, the route past the sensor, at most 1 mA', measure: { i: 'S1' }, min: -0.001, max: 0.001 },
      ],
      solution: { S1: false, S2: true },
      hint: 'Which switch keeps the motor current out of RG?',
    },
    {
      id: 'adc-grounds', kind: 'choice',
      prompt: 'An ADC chip has the pins AGND and DGND. The board also has a small microcontroller and a sensor connector. What is the best ground for a normal four-layer board?',
      options: [
        { text: 'One solid plane, both pins into it, analog and digital parts apart', correct: true, why: 'The digital returns stay under their own traces, so they do not wander into the analog area. The pin names describe where the current comes from inside the chip. They do not ask for two planes.' },
        { text: 'Two planes joined at one point far away, near the power connector', why: 'Then every signal between the two halves crosses the gap, and its return makes the longest possible detour.' },
        { text: 'Two planes that never touch, one for AGND and one for DGND', why: 'The chip needs both pins at the same potential. With separate planes the voltage between them can exceed its absolute maximum rating.' },
        { text: 'One plane, but DGND goes to it through a long and thin trace', why: 'The inductance of the thin trace lifts the digital ground inside the chip at every edge. That is ground bounce by design.' },
      ],
    },
    {
      id: 'layer-change', kind: 'match',
      prompt: 'Match each layout situation to the fix that keeps the return path short.',
      pairs: [
        ['A clock changes from the top to the bottom layer; both have a ground plane beside them', 'Put a ground via right next to the signal via'],
        ['A clock changes to a layer whose neighbour is a 3.3 V plane', 'Put a capacitor from 3.3 V to GND next to the signal via'],
        ['A row of connector vias has cut the plane into a slot', 'Move the vias apart so that copper flows between them'],
        ['A signal must cross a gap in the plane', 'Route it around the gap, or close the gap'],
      ],
      why: 'Ask the same question each time: "how does the return current get from here to there?" Between two ground planes a via does it. Between planes of different voltage only a capacitor can do it, and it does so less well.',
    },
    numeric({
      id: 'keep-away',
      hint: 'Turn the formula of the notes around: the arctan must give the wanted share of a right angle.',
      vars: { h: [0.1e-3, 0.2e-3, 0.5e-3, 1.5e-3], p: [80, 90] },
      prompt: v => r`A noisy clock runs ${mm(v.h)} above its ground plane. A sensitive trace must lie outside the zone that holds ${v.p} % of the return current. How far from the centre of the clock trace does this zone reach, on each side? Type the unit.`,
      answer: away,
      unit: 'm',
      tolerance: 0.03,
      solution: v => r`$\dfrac{2}{\pi}\arctan\dfrac{x}{h}$ = ${v.p / 100}, so $\arctan(x/h)$ = ${v.p / 100} × 90° = ${(v.p * 0.9).toFixed(0)}°

$x = h\,\tan(${(v.p * 0.9).toFixed(0)}°)$ = ${mm(v.h)} × ${Math.tan(v.p / 100 * Math.PI / 2).toFixed(2)} = **${mm(away(v))}**

The zone grows in proportion to the height. A thinner dielectric lets you place traces closer together with the same coupling. The common rule "keep three times the height away" comes from here: it covers 80 %.`,
    }),
    numeric({
      id: 'stitching',
      hint: 'Find the wavelength inside the board first. Waves are slower in FR-4 than in air.',
      vars: { f: [500e6, 1e9, 2.4e9] },
      prompt: v => r`You join the ground areas of the top and inner layers with "stitching" vias. Your rule: the spacing is at most 1/20 of the wavelength at the highest important frequency, ${si(v.f, 'Hz')}. FR-4 has $\varepsilon_r = 4.4$. Choose the maximum spacing. Type the unit.`,
      answer: v => stitch(v.f),
      unit: 'm',
      tolerance: 0.03,
      solution: v => r`Speed in the board: $v = c/\sqrt{\varepsilon_r}$ = 3.00 × 10⁸ / 2.098 = 1.43 × 10⁸ m/s

Wavelength: $\lambda = v/f$ = ${mm(20 * stitch(v.f))}

Spacing: λ/20 = **${mm(stitch(v.f))}**

At this spacing the copper between two vias is too short to work as an antenna. A dense via wall everywhere brings nothing more, and it can cut the inner planes.`,
    }),
    {
      id: 'finger-trace', kind: 'build',
      prompt: 'Review the return paths of your own layout by hand. Professionals do this with coloured pens in a design review.',
      steps: [
        'In KiCad show only the ground layer, then add the signal layer next to it at low opacity.',
        'Choose the five most important nets: the fastest clock, the USB pair, the switching node or motor output, the ADC input and the reset line.',
        'Follow each one from driver to receiver. Write down each place where the plane below is missing, and measure the length of the gap.',
        'For each via on these nets, measure the distance to the nearest ground via.',
        'Fix what you found and repeat the check.',
      ],
      checks: [
        { ask: 'After your fixes: how many times do the clock and the USB pair cross a gap in the plane?', unit: '', min: 0, max: 0.5, low: 'A count cannot be negative.', high: 'Look for a power trace on the ground layer. Move it, or let the signal go around the end of the gap.' },
        { ask: 'What is the largest distance from a signal via on these nets to the nearest ground via? Type the unit.', unit: 'm', min: 0, max: 2e-3, low: 'A distance cannot be negative.', high: 'Put a ground via beside this signal via. If there is no space, move the signal via first.' },
        {
          ask: 'Where does the current of the motor or of the largest load flow back?', options: [
            { text: 'Directly to the power connector, away from the ADC input', correct: true, why: 'Then its voltage drop does not appear in your measurement.' },
            { text: 'Through the ground under the sensor and the ADC input', why: 'The drop of this current adds to the measured signal. Move the load, or move the connector.' },
            { text: 'It has no return, because the supply trace brings it', why: 'Every current returns to its source. Look for the path in the ground copper.' },
          ],
        },
      ],
      expect: 'After the fixes, the clock and the USB pair cross no gap at all, and each of their vias has a ground via within about 2 mm. Typical first result on a two-layer board: 3 to 6 crossings, most of them made by power traces on the bottom layer. If you cannot remove them, that is a real reason to pay for four layers. Keep the list: it is an honest page for your portfolio.',
    },
  ],
} satisfies Lesson

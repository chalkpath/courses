import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const RHO = 1.72e-8
const T = 35e-6
const mm = (v: number) => `${Number((v * 1000).toPrecision(3))} mm`
const res = (l: number, w: number) => RHO * l / (w * T)
/** IPC-2221, outer layer: copper area in square mils. */
const area = (i: number, dT: number) => (i / (0.048 * dT ** 0.44)) ** (1 / 0.725)
const width = (i: number, dT: number) => area(i, dT) * 25.4e-6 ** 2 / T
const VIA = 0.84
/** IPC-2221 solved for the temperature rise. */
const rise = (i: number, w: number) => (i / (0.048 * (w * T / 25.4e-6 ** 2) ** 0.725)) ** (1 / 0.44)

export default {
  id: 'layout',
  title: 'Placement, routing and trace width',
  goal: 'After this you can place parts in a sensible order, choose trace widths and vias from the current, and pass a design rules check.',
  videos: [
    { id: 'zdieFtrvjew', focus: 'A first board in the KiCad PCB editor: rules, placement, outline and routing.' },
    { id: 'xEVntmYLARw', focus: 'What a trace really is: resistance, inductance, heating, and how to size it for power or for signals.' },
    { id: 'D0X76Kbf8fQ', focus: 'Five beginner mistakes: spacing, width, via size, decoupling and reference planes.' },
    { id: 'OeV7SZ6-QyQ', optional: true, focus: 'Where trace current ratings come from, and why heat depends on the whole board.' },
    { id: 'igQWdVGZGpI', optional: true, focus: 'A complete layout in KiCad 9, from placement to the ordered files.' },
  ],
  notes: r`Placement decides most of the result. If the ratsnest (the thin lines of unrouted nets) is short and rarely crosses, the routing is easy.

**Trace resistance:** $R = \rho L/(W t)$, with $\rho = 1.72\times10^{-8}$ Ω·m for copper at 20 °C, length $L$, width $W$ and thickness $t$. Standard "1 oz" copper is 35 µm thick, which gives about 0.5 mΩ per *square* (a piece as long as it is wide).

**Heating (IPC-2221, outer layer):**

$$I = 0.048\,\Delta T^{0.44} A^{0.725}$$

$I$ in ampere, $\Delta T$ is the temperature rise in °C, $A$ is the copper area in square mils (1 mil = 0.0254 mm). For inner layers the constant is 0.024. The newer standard IPC-2152 uses measured charts. IPC-2221 is a careful first estimate, and KiCad has it in its calculator tools.

| 1 oz, outer, 10 °C rise | Width |
|---|---|
| 1 A | 0.30 mm |
| 2 A | 0.78 mm |
| 3 A | 1.4 mm |

**Good defaults for low-cost boards:** signal trace 0.2 to 0.25 mm, spacing 0.2 mm, via 0.6 mm with a 0.3 mm hole. Go smaller only where you must.

**Common mistake:** a wide trace that ends in one small via. The current sees the narrowest point.

DRC (design rules check) tests geometry. It cannot see a bad placement.`,
  exercises: [
    {
      id: 'placement-order', kind: 'order',
      prompt: 'In which order do you place and route a motor driver board?',
      steps: [
        'Fix the outline, mounting holes and the connectors that the enclosure dictates',
        'Place the power stage and its capacitors, with the smallest possible loops',
        'Place the microcontroller, with its decoupling capacitors and crystal beside it',
        'Place the slow parts: LEDs, buttons and configuration resistors',
        'Route power, sensitive and fast nets while there is still free space',
        'Route the slow nets, check the ground plane for cuts, then run DRC',
      ],
      why: 'Start with what cannot move (mechanics), then the parts whose loops matter most. Slow signals tolerate long detours, so they get the space that is left.',
    },
    {
      id: 'route-lab', kind: 'lab', lab: 'pcb-route',
      prompt: 'Place and route a small 3.3 V supply yourself. Work in this order: move and turn the parts until the dashed lines are short, then draw the copper. Find out how much of the routing work disappears with a good placement, and what a trace that crosses another one costs.',
    },
    numeric({
      id: 'squares', reps: 3,
      hint: 'How many squares, each as long as the trace is wide, fit in a row along the trace?',
      vars: { l: [0.02, 0.03, 0.05, 0.08], w: [0.2e-3, 0.25e-3, 0.5e-3, 1e-3] },
      prompt: v => r`Estimate in your head: what is the resistance of a trace ${mm(v.l)} long and ${mm(v.w)} wide in 1 oz copper? Use 0.5 mΩ per square.`,
      answer: v => 0.5e-3 * v.l / v.w,
      unit: 'Ω',
      tolerance: 0.05,
      solution: v => r`Squares: ${mm(v.l)} / ${mm(v.w)} = ${Math.round(v.l / v.w)}

$R$ = ${Math.round(v.l / v.w)} × 0.5 mΩ = **${si(0.5e-3 * v.l / v.w, 'Ω')}**

The size of a square does not matter: a square of 0.2 mm has the same resistance as a square of 20 mm. With this number in mind you can judge a trace while you look at it.`,
    }),
    numeric({
      id: 'voltage-drop',
      hint: 'Count squares: length divided by width. Each square of 1 oz copper has about half a milliohm.',
      vars: { i: [1, 2], l: [0.05, 0.1], w: [0.25e-3, 0.5e-3, 1e-3] },
      prompt: v => r`A 3.3 V rail reaches a cellular module through a trace ${mm(v.l)} long and ${mm(v.w)} wide, in 35 µm copper. The module takes peaks of ${si(v.i, 'A')}. How much voltage is lost in this trace? (The return runs in a plane; ignore it.)`,
      answer: v => v.i * res(v.l, v.w),
      unit: 'V',
      tolerance: 0.03,
      solution: v => r`$R = \dfrac{\rho L}{W t}$ = (1.72 × 10⁻⁸ Ω·m × ${mm(v.l)}) / (${mm(v.w)} × 35 µm) = ${si(res(v.l, v.w), 'Ω')}

$V = I R$ = ${si(v.i, 'A')} × ${si(res(v.l, v.w), 'Ω')} = **${si(v.i * res(v.l, v.w), 'V')}**

That is ${Number((v.i * res(v.l, v.w) / 3.3 * 100).toPrecision(2))} % of 3.3 V. On low-voltage rails the drop often asks for a wider trace than the heating does.`,
    }),
    {
      id: 'width-lab', kind: 'lab', lab: 'trace-width',
      prompt: 'Find out what really sets the width of a trace. Change one control at a time and watch the temperature rise and the voltage drop. Before you open the inner-layer challenge, guess how many times wider the trace must be. Then find the case where the voltage drop, not the heat, decides.',
    },
    {
      id: 'heat-sketch', kind: 'sketch',
      prompt: 'An outer trace (35 µm) carries 2 A. With a width of 0.78 mm it gets 10 °C warmer than the board. Draw the temperature rise for other widths.',
      x: { label: 'Trace width', min: 0.4e-3, max: 3e-3, unit: 'm' }, y: { label: 'Temperature rise', min: 0, max: 45, unit: '°C' },
      handles: [0.4e-3, 0.55e-3, 0.78e-3, 1.2e-3, 2e-3, 3e-3], target: w => rise(2, w), tolerance: 3.5,
      given: [{ label: '10 °C', f: () => 10 }],
      hint: 'Half the width means twice the resistance, and also less surface to lose the heat.',
      why: 'The curve is steep on the left and flat on the right. From 0.78 mm to 0.4 mm the rise goes from 10 °C to 30 °C, because there is more heat and less surface. Above 1.5 mm, extra width changes only a few degrees. So a trace that is a little too thin is a real problem, and a very wide one is mainly good for the voltage drop.',
    },
    numeric({
      id: 'width-heat',
      hint: 'Solve the IPC-2221 formula for A first: raise both sides to the power 1/0.725. Then turn square mils into a width.',
      vars: { i: [1, 2, 3, 5], dT: [10, 20] },
      prompt: v => r`A trace on the outer layer (35 µm copper) feeds a motor with ${si(v.i, 'A')} continuously. It may get ${v.dT} °C warmer than the board. Which minimum width does IPC-2221 give? You may use the formula or the calculator in KiCad. Type the unit.`,
      answer: v => width(v.i, v.dT),
      unit: 'm',
      tolerance: 0.04,
      solution: v => r`$A = \left(\dfrac{I}{0.048\,\Delta T^{0.44}}\right)^{1/0.725}$ = (${v.i} / (0.048 × ${(v.dT ** 0.44).toFixed(3)})) raised to 1.379 = ${area(v.i, v.dT).toPrecision(3)} square mils

One square mil is 645 µm², so A = ${(area(v.i, v.dT) * 645.16e-6).toPrecision(3)} mm².

$W = A/t$ = that area / 0.035 mm = **${mm(width(v.i, v.dT))}**

Draw it wider when there is space. Copper costs nothing: the factory starts with a full sheet and etches the rest away.`,
    }),
    {
      id: 'hot-loop', kind: 'tap',
      prompt: 'This converter makes 5 V from 12 V. S1 is a transistor that switches 500 000 times per second. When it is on, the current comes from the input through S1. When it is off, the current comes through D1. L1 keeps its own current almost constant. Tap the **three** parts whose loop must be the smallest on the board, because the current in it jumps on and off.',
      parts: [
        { t: 'TERM', at: [0, 0], label: '12 V' }, { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'C', id: 'C1', a: [3, 0], b: [3, 4], label: 'C1' }, { t: 'DOT', at: [3, 0] },
        { t: 'SW', id: 'S1', a: [5, 0], b: [8, 0], label: 'S1' }, { t: 'W', a: [8, 0], b: [10, 0] }, { t: 'DOT', at: [8, 0] }, { t: 'D', id: 'D1', a: [8, 4], b: [8, 0], label: 'D1' },
        { t: 'L', id: 'L1', a: [10, 0], b: [13, 0], label: 'L1' }, { t: 'W', a: [13, 0], b: [18, 0] }, { t: 'CP', id: 'C2', a: [14, 0], b: [14, 4], label: 'C2' }, { t: 'DOT', at: [14, 0] },
        { t: 'R', id: 'RL', a: [18, 0], b: [18, 4], label: 'load' }, { t: 'W', a: [3, 4], b: [18, 4] }, { t: 'DOT', at: [8, 4] }, { t: 'DOT', at: [14, 4] }, { t: 'GND', at: [3, 4] },
      ],
      answer: ['C1', 'S1', 'D1'],
      hint: 'Draw the current path with S1 on, then with S1 off. Which parts are in only one of the two?',
      why: 'S1 carries the full current in one moment and nothing in the next, and D1 does the opposite. C1 delivers these jumps. The three form one loop, and every millimetre of it adds inductance that makes a voltage spike at each edge. L1, C2 and the load see a smooth current, so they may be a little further away.',
      wrong: {
        L1: 'The current in an inductor cannot jump. It flows in both halves of the cycle.', C2: 'C2 only takes the small ripple of the inductor current. It should be near, but it is not in the critical loop.', RL: 'The load gets a steady current from C2.',
      },
    },
    {
      id: 'cold-joint', kind: 'choice',
      prompt: 'On your first board, the ground pin of a through-hole connector refuses to solder. The solder makes a ball, although the other pins were easy. The iron is hot and the pin is clean. What did the layout do?',
      options: [
        { text: 'The pad joins the ground plane with solid copper on all sides', correct: true, why: 'The plane pulls the heat away faster than the iron supplies it. Thermal relief (four narrow spokes) keeps the heat in the pad while you solder. Keep solid copper for pads that carry high current or cool a chip.' },
        { text: 'The pad has thermal relief, so the spokes hold back the solder', why: 'Thermal relief makes soldering easier. It limits how fast heat leaves the pad and does not hold back solder.' },
        { text: 'The pad has too much solder mask, so the solder cannot flow in', why: 'Mask that covers the pad would affect the other pins of the same footprint too. Only the ground pin fails.' },
        { text: 'The ground net has no voltage, so the solder has no attraction', why: 'Solder wets hot, clean metal. Voltage plays no part in it.' },
      ],
    },
    numeric({
      id: 'max-length',
      hint: 'First find the resistance you can accept. Then turn it into a length.',
      vars: { i: [0.5, 1, 2], w: [0.5e-3, 1e-3, 2e-3], dv: [0.05, 0.1] },
      prompt: v => r`A sensor board needs its 5 V supply with at most ${si(v.dv, 'V')} lost in the trace. The current is ${si(v.i, 'A')} and the trace is ${mm(v.w)} wide, in 35 µm copper. How long may it be? (The return is a plane; ignore it.) Type the unit.`,
      answer: v => v.dv / v.i * v.w * T / RHO,
      unit: 'm',
      tolerance: 0.03,
      solution: v => r`Allowed resistance: $R = V/I$ = ${si(v.dv, 'V')} / ${si(v.i, 'A')} = ${si(v.dv / v.i, 'Ω')}

$L = \dfrac{R\,W\,t}{\rho}$ = ${si(v.dv / v.i, 'Ω')} × ${mm(v.w)} × 35 µm / (1.72 × 10⁻⁸ Ω·m) = **${mm(v.dv / v.i * v.w * T / RHO)}**

${v.dv / v.i * v.w * T / RHO > 0.15 ? 'That is longer than most boards, so here the drop is no problem.' : 'That is shorter than many boards, so here the drop decides the placement or the width.'}`,
    }),
    {
      id: 'sense-trace', kind: 'circuit',
      prompt: 'A regulator (drawn as an op-amp) keeps its output at 3.3 V by looking at it through the divider R1 and R2. RT is the copper between the regulator and the load, and the load takes 2 A. S1 and S2 are two possible places for the thin feedback trace. Start with S1 closed and read the load voltage. Then find the connection that gives the load its 3.3 V.',
      parts: [
        { t: 'V', id: 'REF', a: [3, 5], b: [3, 8], value: 1.65 }, { t: 'GND', at: [3, 8] }, { t: 'W', a: [3, 5], b: [5, 5] },
        { t: 'OPAMP', id: 'U1', at: [8, 4], rails: [0, 5] }, { t: 'W', a: [8, 4], b: [10, 4] }, { t: 'R', id: 'RT', a: [10, 4], b: [14, 4], value: 0.05 },
        { t: 'W', a: [14, 4], b: [17, 4] }, { t: 'R', id: 'RL', a: [17, 4], b: [17, 7], value: 1.65 }, { t: 'GND', at: [17, 7] },
        { t: 'SW', id: 'S1', a: [10, 4], b: [10, 0], closed: true }, { t: 'SW', id: 'S2', a: [14, 4], b: [14, 0] }, { t: 'W', a: [0, 0], b: [14, 0] },
        { t: 'R', id: 'R1', a: [0, 0], b: [0, 3], value: 10000 }, { t: 'W', a: [0, 3], b: [5, 3] }, { t: 'R', id: 'R2', a: [0, 3], b: [0, 6], value: 10000 }, { t: 'GND', at: [0, 6] },
        { t: 'DOT', at: [0, 3] }, { t: 'DOT', at: [10, 4] }, { t: 'DOT', at: [14, 4] }, { t: 'DOT', at: [10, 0] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [8, 4], name: 'regulator' }, { at: [17, 4], name: 'load' }],
      adjust: [],
      goals: [
        { text: 'Load voltage at 2 A, 3.27 to 3.33 V', measure: { v: [17, 4] }, min: 3.27, max: 3.33 },
        { text: 'Load voltage with almost no load, 3.27 to 3.33 V', measure: { v: [17, 4] }, when: { RL: 1e6 }, min: 3.27, max: 3.33 },
        { text: 'The feedback trace is thin: it carries at most 1 mA', measure: { i: 'S2' }, min: -0.001, max: 0.001 },
      ],
      solution: { S1: false, S2: true },
      hint: 'The regulator can only correct the voltage at the point where it looks.',
    },
    numeric({
      id: 'via-count',
      hint: 'Vias in parallel share the current. You cannot drill part of a via.',
      vars: { i: [2, 3, 5, 6] },
      prompt: v => r`The motor supply changes from the top layer to the bottom layer. It carries ${si(v.i, 'A')} continuously. A TI application note lists **0.84 A** for one via of 12 mil (0.3 mm) with a 10 °C rise. How many of these vias do you place, at least?`,
      answer: v => Math.ceil(v.i / VIA),
      unit: '',
      tolerance: 0,
      solution: v => r`${si(v.i, 'A')} / 0.84 A = ${(v.i / VIA).toFixed(2)}, so at least **${Math.ceil(v.i / VIA)} vias**.

Spread them across the width of the current path. In a single line along the flow, the first ones carry most of the current. One or two extra vias cost nothing and cover a badly plated hole.`,
    }),
    {
      id: 'broken-via', kind: 'fault',
      prompt: 'A new board has two modules on a 3.3 V supply. RA and RB stand for the modules. VIA1 and VIA2 bring 3.3 V to them, and VIA3 brings the current of module B back to ground. Something does not work. Find the via that was not plated, or whatever else is broken.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 3.3 }, { t: 'R', id: 'VIA1', a: [0, 0], b: [4, 0], value: 0.002 }, { t: 'W', a: [4, 0], b: [8, 0] },
        { t: 'R', id: 'RA', a: [6, 0], b: [6, 6], value: 33 }, { t: 'DOT', at: [6, 0] }, { t: 'R', id: 'VIA2', a: [8, 0], b: [12, 0], value: 0.002 },
        { t: 'R', id: 'RB', a: [12, 0], b: [12, 3], value: 47 }, { t: 'R', id: 'VIA3', a: [12, 3], b: [12, 6], value: 0.002 }, { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'DOT', at: [6, 6] }, { t: 'GND', at: [3, 6] },
      ],
      faults: [
        { id: 'VIA1', how: 'open', why: 'The source has 3.3 V on its side of VIA1, and there is 0 V on the other side. Both modules are dead.' },
        { id: 'VIA2', how: 'open', why: 'Module A gets 3.3 V, and module B has 0 V on its supply pin. The break is between them.' },
        { id: 'VIA3', how: 'open', why: 'Module B has 3.3 V on its supply pin and also on its ground pin. No current flows, so nothing drops. A missing ground is easy to overlook when you measure only against the ground of the supply.' },
      ],
      hint: 'Follow the current from the source and back. Measure on both sides of each via, also in the ground path.',
    },
    {
      id: 'net-classes', kind: 'match',
      prompt: 'Match each net to the way you route it.',
      pairs: [
        ['Motor supply, 3 A continuous', 'A copper area, or at least 1.4 mm wide'],
        ['Serial line to a debug connector', '0.2 mm wide, wherever there is space'],
        ['Input of a high-gain amplifier', 'As short as possible, far from switching parts'],
        ['Two lines from chip to crystal', 'A few millimetres, with the two load capacitors beside them'],
        ['Regulator feedback', 'Thin, starting at the point of the load'],
      ],
      why: 'Width is for current. Short length and distance are for sensitive nets. A net that is slow and strong, like a serial line, needs neither, so it is routed last.',
    },
    {
      id: 'drc-blind', kind: 'choice',
      prompt: 'DRC reports 0 errors and 0 unconnected items. Which problems can the board **still** have? Choose all of them.',
      options: [
        { text: 'The capacitor of a chip lies on the other side of the board', correct: true, why: 'It is connected, so DRC is happy. It does not know that this capacitor must be near its pin.' },
        { text: 'A 3 A supply runs through a trace of 0.2 mm', correct: true, why: 'DRC compares with the width in your rules. If the net is in the default class, 0.2 mm is allowed. It never sees the current.' },
        { text: 'The connector is mirrored, with pin 1 at the wrong end', correct: true, why: 'The pads agree with the netlist, so all is "correct". Only the real plug will show the error.' },
        { text: 'Two different nets touch each other on the bottom layer', why: 'A short between nets is exactly what DRC finds. It would be reported as an error.' },
        { text: 'One pin of the reset net has no copper to it', why: 'DRC lists this as an unconnected item, and the prompt says there are none.' },
      ],
    },
    {
      id: 'layout-build', kind: 'build',
      prompt: 'Lay out your schematic from lesson 1 on a two-layer board, as practice. You will throw this one away and do it again with a ground plane inside.',
      steps: [
        'In Board Setup, enter the limits: trace and spacing 0.15 mm, via 0.6 mm with 0.3 mm hole, copper to edge 0.3 mm.',
        'Make two net classes: "Default" 0.2 mm, and "Power" 0.6 mm for 5 V and 3.3 V.',
        'Draw an outline of 50 × 40 mm on Edge.Cuts. Place the USB connector so that it reaches the edge as its datasheet shows.',
        'Place everything before you route anything. Turn parts until the ratsnest is short.',
        'Route on the top layer as much as you can. Fill the bottom layer with a GND zone.',
        'Run DRC, then look at the bottom layer alone.',
      ],
      checks: [
        { ask: 'DRC errors plus unconnected items: how many are left?', unit: '', min: 0, max: 0.5, low: 'A count cannot be negative.', high: 'Open the list and double-click each line. Unconnected GND pins often need only a via or a refill of the zone (key B).' },
        { ask: 'How many vias do your signals use, without the GND vias?', unit: '', min: 0, max: 15, low: 'A count cannot be negative.', high: 'The placement makes too many crossings. Turn the microcontroller by 90° and look at the ratsnest again.' },
        { ask: 'Look at the bottom layer alone. How long is the longest cut in the ground copper? Type the unit.', unit: 'm', min: 0, max: 10e-3, low: 'A length cannot be negative.', high: 'Move this trace to the top layer, or split it into short bridges.' },
      ],
      expect: 'DRC shows 0 errors and 0 unconnected items. The bottom layer is almost one piece of copper: cuts are shorter than about 10 mm. If you needed more than 15 or so vias for signals, the placement is the problem, so rotate the microcontroller by 90° and compare. If DRC reports the USB connector pads as too close, use the 0.15 mm limit only for that footprint and leave the rest of the board at 0.2 mm.',
    },
  ],
} satisfies Lesson

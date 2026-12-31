import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const E6 = [1e-4, 2.2e-4, 3.3e-4, 4.7e-4, 6.8e-4, 1e-3, 1.5e-3, 2.2e-3, 3.3e-3, 4.7e-3]

export default {
  id: 'capacitors',
  title: 'Capacitors',
  goal: 'After this you can calculate charge, energy and voltage change of a capacitor, and choose its type and value for a job.',
  videos: [
    { id: 'rbCXKhhzBN0', focus: 'What a capacitor is made of, what the insulator does, and how its voltage and current are related.' },
    { id: 'ucEiEic-kZ4', focus: 'Worked numbers for charge and for capacitors in parallel and in series. The charging times at the end prepare the transients lesson.' },
    { id: '2v8zBj7_sxg', focus: 'How film, ceramic and electrolytic parts differ in a real circuit.' },
    { id: '2MQyQUkwmMk', optional: true, focus: 'Measurements of ceramic capacitors that lose capacitance when you put DC voltage on them.' },
  ],
  notes: r`A capacitor stores charge on two plates. More charge means more voltage, so its **voltage cannot jump**.

$$Q = CV \qquad i = C\,\frac{dv}{dt} \qquad E = \tfrac{1}{2}CV^2$$

$Q$ is charge in coulombs, $C$ capacitance in farads, $V$ voltage, $i$ current in amperes, $dv/dt$ the speed of voltage change in V/s, $E$ energy in joules. With a constant current: $\Delta V = I\,\Delta t / C$.

- Parallel: $C = C_1 + C_2$. Series: $1/C = 1/C_1 + 1/C_2$. This is the opposite of resistors.
- For steady DC a capacitor is an open circuit.

**Example.** 100 mA for 10 ms from 1000 µF: $\Delta V$ = 0.1 × 0.01 / 0.001 = 1 V.

| Type | Good for | Watch out |
|---|---|---|
| Ceramic C0G | timing, filters | small values only |
| Ceramic X5R, X7R | supply pins of chips | loses capacitance with DC voltage |
| Aluminium electrolytic | bulk storage | polarity, ageing with heat, ±20 % |
| Film | audio, timing, mains-rated parts | large |

Rated voltage: take 1.5 to 2 times the working voltage.

Common mistakes: an electrolytic connected backwards (it can burst); trusting the value printed on a small X5R part; forgetting that a charged capacitor stays charged. Everything here is 24 V or less in practice, higher voltages only on paper.`,
  exercises: [
    numeric({
      id: 'charge',
      reps: 3,
      vars: { c: [100e-9, 2.2e-6, 47e-6, 470e-6], v: [3.3, 5, 12] },
      prompt: ({ c, v }) => `A ${si(c, 'F')} capacitor is charged to ${v} V. How much charge does it hold?`,
      hint: 'One formula, but keep the prefix of the capacitance.',
      answer: ({ c, v }) => c * v,
      unit: 'C',
      solution: ({ c, v }) => r`$Q = CV$ = ${si(c, 'F')} × ${v} V = **${si(c * v, 'C')}**. At a constant 1 mA it would take ${si(c * v / 1e-3, 's')} to bring this charge in.`,
    }),
    {
      id: 'voltage-from-current', kind: 'sketch',
      prompt: 'A 10 µF capacitor starts empty. A current source pushes 1 mA into it for 20 ms, then nothing for 20 ms, then pulls 1 mA out for 10 ms, then nothing again. Draw the **voltage** on the capacitor.',
      x: { label: 'Time', min: 0, max: 60e-3, unit: 's' }, y: { label: 'Voltage', min: -1, max: 3, unit: 'V' },
      handles: [0, 10e-3, 20e-3, 30e-3, 40e-3, 50e-3, 60e-3],
      target: (t) => (Math.min(t, 0.02) - Math.min(Math.max(t - 0.04, 0), 0.01)) * 100, tolerance: 0.2,
      hint: 'How many volts per millisecond does 1 mA give? What does the voltage do when the current is zero?',
      why: r`The slope is $I/C$ = 1 mA / 10 µF = 100 V/s, or 0.1 V per ms. So it climbs to 2 V, stays there without current, and falls to 1 V. Zero current means "no change", not "zero volts".`,
    },
    numeric({
      id: 'network',
      vars: { a: [100e-9, 220e-9], b: [47e-9, 68e-9], c: [10e-9, 33e-9] },
      prompt: ({ a, b, c }) => `C1 = ${si(a, 'F')} and C2 = ${si(b, 'F')} are in series. C3 = ${si(c, 'F')} is parallel to this pair. What capacitance do you measure between the terminals?`,
      hint: 'Solve the series pair first. Its result must be smaller than each of the two.',
      schematic: ({ a, b, c }) => [
        { t: 'TERM', at: [0, 0], label: '1' }, { t: 'W', a: [0, 0], b: [7, 0] },
        { t: 'C', a: [3, 0], b: [3, 3], label: `C1 ${si(a, 'F')}` }, { t: 'C', a: [3, 3], b: [3, 6], label: `C2 ${si(b, 'F')}` },
        { t: 'C', a: [7, 0], b: [7, 6], label: `C3 ${si(c, 'F')}` },
        { t: 'W', a: [7, 6], b: [0, 6] }, { t: 'TERM', at: [0, 6], label: '2' },
        { t: 'DOT', at: [3, 0] }, { t: 'DOT', at: [3, 6] },
      ],
      answer: ({ a, b, c }) => a * b / (a + b) + c,
      unit: 'F',
      solution: ({ a, b, c }) => r`Series pair: $C_1C_2/(C_1+C_2)$ = ${si(a * b / (a + b), 'F')}. Add C3: ${si(a * b / (a + b), 'F')} + ${si(c, 'F')} = **${si(a * b / (a + b) + c, 'F')}**.`,
    }),
    {
      id: 'build-150n', kind: 'wire',
      prompt: 'You need 150 nF and your box holds only three capacitors of 100 nF. Connect all three between Vout and ground so that together they are 150 nF. The test pushes a constant 1 mA in for 1 ms and reads the voltage at the end.',
      hint: 'Two of them must give the missing 50 nF.',
      fixed: [
        { t: 'I', id: 'I1', a: [0, 6], b: [0, 0], value: 1e-3 }, { t: 'GND', at: [0, 6] }, { t: 'TERM', at: [12, 0], label: 'Vout' },
      ],
      palette: [{ t: 'C', id: 'C1', value: 100e-9 }, { t: 'C', id: 'C2', value: 100e-9 }, { t: 'C', id: 'C3', value: 100e-9 }],
      analysis: { type: 'transient', stop: 1e-3 }, probes: [{ at: [12, 0], name: 'Vout' }],
      goals: [{ text: 'Vout after 1 ms, 6.5 to 6.8 V (this is 150 nF)', measure: { v: [12, 0] }, stat: 'last', min: 6.5, max: 6.8 }],
      solution: [
        { t: 'W', a: [0, 0], b: [12, 0] }, { t: 'C', id: 'C1', a: [5, 0], b: [5, 6], value: 100e-9 },
        { t: 'C', id: 'C2', a: [9, 0], b: [9, 3], value: 100e-9 }, { t: 'C', id: 'C3', a: [9, 3], b: [9, 6], value: 100e-9 }, { t: 'W', a: [0, 6], b: [9, 6] },
      ],
    },
    {
      id: 'choose-type', kind: 'match',
      prompt: 'Match each job to the most suitable capacitor.',
      pairs: [
        ['100 nF beside the supply pin of a chip', 'Ceramic X7R, small SMD size'],
        ['100 pF in a circuit whose frequency must not drift', 'Ceramic C0G (NP0)'],
        ['2200 µF after a rectifier at 17 V', 'Aluminium electrolytic, 35 V'],
        ['Connected across the 220 V mains input of a product', 'Film capacitor with X2 safety rating'],
      ],
      why: 'Small ceramics are fast and cheap, which chips need. C0G keeps its value with temperature and voltage. Only electrolytics give thousands of microfarads at low cost, and 35 V leaves margin above 17 V. Across mains only a certified X-class part is allowed, because it is tested to fail without fire.',
    },
    {
      id: 'no-steady-current', kind: 'tap',
      prompt: 'The supply has been on for a long time and nothing changes any more. Tap every **resistor** that carries no current.',
      hint: 'Replace each capacitor by a gap and look for closed loops.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 12 }, { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], value: 1000 }, { t: 'R', id: 'R2', a: [4, 0], b: [4, 6], value: 2200 },
        { t: 'R', id: 'R3', a: [4, 0], b: [8, 0], value: 470 }, { t: 'C', a: [8, 0], b: [8, 6], label: 'C1' }, { t: 'C', a: [8, 0], b: [12, 0], label: 'C2' },
        { t: 'R', id: 'R4', a: [12, 0], b: [12, 6], value: 1000 }, { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'GND', at: [0, 6] },
        { t: 'DOT', at: [4, 0] }, { t: 'DOT', at: [8, 0] }, { t: 'DOT', at: [4, 6] }, { t: 'DOT', at: [8, 6] },
      ],
      answer: ['R3', 'R4'],
      why: 'For steady DC both capacitors are open. R3 can only feed C1 and C2, and R4 is behind C2, so both carry nothing. R3 has 0 V across it, so C1 is at the full voltage of R2: 8.25 V.',
      wrong: {
        R1: 'R1 and R2 form a loop with the supply without any capacitor. Current flows there all the time.',
        R2: 'R2 is in the loop V1, R1, R2, which contains no capacitor.',
        V1: 'V1 is not a resistor, and it feeds R1 and R2 all the time.',
      },
    },
    numeric({
      id: 'current-from-slope',
      reps: 3,
      vars: { c: [100e-12, 1e-9, 4.7e-9], v: [3.3, 5, 12], t: [20e-9, 100e-9] },
      prompt: ({ c, v, t }) => `The input of a power transistor behaves like a ${si(c, 'F')} capacitor. A driver must move it from 0 V to ${v} V in ${si(t, 's')}, at a steady speed. What current must the driver give?`,
      hint: 'The current of a capacitor depends on how fast its voltage changes.',
      answer: ({ c, v, t }) => c * v / t,
      unit: 'A',
      solution: ({ c, v, t }) => r`$dv/dt$ = ${v} V / ${si(t, 's')}. $i = C\,dv/dt$ = ${si(c, 'F')} × ${v} V / ${si(t, 's')} = **${si(c * v / t, 'A')}**. ${c * v / t > 0.02 ? 'A normal logic pin gives about 20 mA, so this needs a driver chip.' : 'A normal logic pin can do this.'} After the edge the current is zero again.`,
    }),
    {
      id: 'dc-bias', kind: 'choice',
      prompt: 'You put a 10 µF, 6.3 V, X5R, size 0402 capacitor on a 5 V rail. The ripple is about three times larger than calculated. The part is correctly soldered and measures 10 µF on your meter. What is the most likely reason?',
      hint: 'What is different between the test on your meter and the work in the circuit?',
      options: [
        { text: 'At 5 V DC its real capacitance is only a few microfarads', correct: true, why: 'X5R loses capacitance when DC voltage is applied, and tiny parts lose most, often 60 to 80 % near the rating. Your meter tests at almost 0 V DC. Use a larger case, a higher voltage rating or more parts, and read the DC bias curve.' },
        { text: 'It was soldered with reversed polarity and is damaged', why: 'Ceramic capacitors have no polarity. This is a typical fault of electrolytics.' },
        { text: 'The 6.3 V rating limits the current it can deliver', why: 'The voltage rating is about insulation. The current is set by C and by how fast the voltage changes.' },
        { text: 'A capacitor works only when its voltage is exactly the rating', why: 'The rating is a maximum. Working below it is normal and necessary.' },
      ],
    },
    {
      id: 'shorted-capacitor', kind: 'fault',
      prompt: 'Two capacitors smooth the voltage of this 12 V divider. It has been on for a while and the output on the right is wrong. Predict both healthy voltages with the capacitors as gaps, then find the broken part.',
      hint: 'A good capacitor changes nothing here. A shorted one is a wire to ground.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 6], label: '12 V', value: 12 }, { t: 'GND', at: [0, 6] }, { t: 'R', a: [0, 0], b: [4, 0], label: '10 kΩ', value: 10e3 },
        { t: 'C', id: 'C1', a: [4, 0], b: [4, 6], value: 1e-6 }, { t: 'R', id: 'R2', a: [4, 0], b: [8, 0], value: 10e3 }, { t: 'C', id: 'C2', a: [8, 0], b: [8, 6], value: 1e-6 },
        { t: 'W', a: [8, 0], b: [12, 0] }, { t: 'R', a: [12, 0], b: [12, 6], label: '10 kΩ', value: 10e3 }, { t: 'W', a: [0, 6], b: [12, 6] },
      ],
      faults: [
        { id: 'C1', how: 'short', why: 'Healthy is 8 V on C1 and 4 V on C2. Here C1 is at 0 V, so nothing reaches the rest. A ceramic capacitor that cracked because the board was bent often fails like this.' },
        { id: 'C2', how: 'short', why: 'C1 is at 6 V and C2 at 0 V. The first two resistors now share the 12 V, and their current ends in C2 as in a wire.' },
        { id: 'R2', how: 'open', why: 'C1 charged up to the full 12 V, so no current leaves that point. Behind R2 there is nothing. Compare: a shorted C2 would hold C1 at 6 V.' },
      ],
    },
    numeric({
      id: 'stored-energy',
      vars: { c: [220e-6, 330e-6, 470e-6], v: [180, 311] },
      prompt: ({ c, v }) => `On paper: the main capacitor of a power supply is ${si(c, 'F')} and charged to ${v} V. How much energy does it store?`,
      hint: 'The voltage counts twice.',
      answer: ({ c, v }) => 0.5 * c * v * v,
      unit: 'J',
      solution: ({ c, v }) => r`$E = \tfrac{1}{2}CV^2$ = 0.5 × ${si(c, 'F')} × (${v} V)² = **${si(0.5 * c * v * v, 'J')}**. The same capacitor at 12 V holds only ${si(0.5 * c * 144, 'J')}. High voltage and stored energy together can kill, even with the plug in your hand. This is why you do not open such equipment.`,
    }),
    {
      id: 'meter-check', kind: 'build',
      prompt: 'Find out how honest capacitor values are. You need a meter with a capacitance range, two 100 nF film or ceramic capacitors, one 470 µF 16 V (or higher) electrolytic, a 9 V battery and a 1 kΩ resistor.',
      steps: [
        'Measure each capacitor alone, and note the difference from the printed value.',
        'Put the two 100 nF parts in parallel, then in series. Predict, then measure.',
        'Find the minus stripe on the electrolytic. Connect battery +, then 1 kΩ, then the + leg. The minus leg goes to battery −.',
        'Wait 5 seconds, then disconnect the battery and measure the voltage on the capacitor for one minute.',
        'Connect the 1 kΩ across the capacitor for 5 seconds. Measure again. Only now touch the legs or use the capacitance range.',
      ],
      checks: [
        {
          ask: 'What do the two 100 nF parts measure in parallel?', unit: 'F', min: 165e-9, max: 235e-9,
          low: 'About 100 nF means that only one makes contact. About 50 nF means that they are in series.',
          high: 'Set the meter to zero without a part first: long leads add capacitance. Then check the printed value (104 means 100 nF).',
        },
        {
          ask: 'And in series?', unit: 'F', min: 41e-9, max: 59e-9,
          low: 'A value near 0 means an open contact between the two parts.',
          high: 'About 100 nF means that one part is bridged by the breadboard row or a clip.',
        },
        {
          ask: 'Voltage on the electrolytic right after you disconnected the battery?', unit: 'V', min: 7, max: 10,
          low: 'If it falls within seconds, check the polarity, and that the meter is on volts. Then charge for 5 seconds again.',
          high: 'Not possible with one 9 V battery: check the range of the meter.',
        },
        {
          ask: 'Voltage after 5 seconds with the 1 kΩ across it?', unit: 'V', min: 0, max: 0.15,
          low: 'A small negative reading only means swapped probes. Enter it without the sign.',
          high: 'The resistor has no contact, or it is larger than 1 kΩ. Do not use the capacitance range before this is near 0 V.',
        },
      ],
      expect: 'Parallel about 200 nF, series about 50 nF. A 100 nF X7R part may be 10 % off, an electrolytic 20 %. The charged capacitor shows about 9 V and falls slowly, because the 10 MΩ meter and its own leakage discharge it. After the resistor it is below 0.1 V. If the voltage falls within seconds, check the polarity and that the battery is disconnected but the meter is on volts.',
    },
    {
      id: 'ramp-timer', kind: 'circuit',
      prompt: 'A constant current into a capacitor makes a straight ramp: a simple timer. The next stage already adds C2 = 680 nF. Choose C1 from the E12 values so that Vout reaches **2.5 V after 10 ms**.',
      hint: 'Which total capacitance gives this ramp? C2 is already part of it.',
      parts: [
        { t: 'I', id: 'I1', a: [0, 6], b: [0, 0], value: 1e-3 }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [0, 0], b: [12, 0] }, { t: 'W', a: [0, 6], b: [9, 6] },
        { t: 'C', id: 'C1', a: [5, 0], b: [5, 6], value: 1e-6 }, { t: 'C', id: 'C2', a: [9, 0], b: [9, 6], value: 680e-9 },
        { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [9, 0] }, { t: 'DOT', at: [5, 6] }, { t: 'TERM', at: [12, 0], label: 'Vout' },
      ],
      analysis: { type: 'transient', stop: 10e-3 }, probes: [{ at: [12, 0], name: 'Vout' }],
      adjust: [{ id: 'C1', min: 100e-9, max: 100e-6, e12: true }],
      goals: [{ text: 'Vout after 10 ms, 2.4 to 2.6 V', measure: { v: [12, 0] }, stat: 'last', min: 2.4, max: 2.6 }],
      solution: { C1: 3.3e-6 },
    },
    numeric({
      id: 'hold-up',
      vars: { i: [0.05, 0.1], t: [5e-3, 10e-3], dv: [0.5, 0.8] },
      prompt: ({ i, t, dv }) => `Design decision: when the supply disappears, your microcontroller needs ${si(t, 's')} to save its data. It takes a constant ${si(i, 'A')}. Its voltage may fall by at most ${si(dv, 'V')}. What is the smallest capacitance that works?`,
      hint: 'How much charge leaves the capacitor in that time?',
      answer: ({ i, t, dv }) => i * t / dv,
      unit: 'F',
      solution: ({ i, t, dv }) => {
        const c = i * t / dv
        return r`$C = I\,\Delta t/\Delta V$ = ${si(i, 'A')} × ${si(t, 's')} / ${si(dv, 'V')} = **${si(c, 'F')}**. An electrolytic can be 20 % low, so you need at least ${si(c / 0.8, 'F')} on the label. Choose ${si(E6.find((x) => x >= c / 0.8)!, 'F')}.`
      },
    }),
  ],
} satisfies Lesson

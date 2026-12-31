import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const rad = Math.PI / 180
const iq = (v: { a: number; b: number; th: number }) => -v.a * Math.sin(v.th * rad) + v.b * Math.cos(v.th * rad)
const id = (v: { a: number; b: number; th: number }) => v.a * Math.cos(v.th * rad) + v.b * Math.sin(v.th * rad)

export default {
  id: 'bldc-foc',
  title: 'Brushless motors and field-oriented control',
  goal: 'After this you can read a brushless motor specification and follow the three phase currents through the Clarke and Park transforms.',
  videos: [
    { id: 'uOQk8SJso6Q', focus: 'How a brushless motor is built, and how a speed controller switches its three phases.' },
    { id: 'YPD1_rcXBIE', focus: 'Why keeping the stator field at 90° to the rotor field gives the most torque.' },
    { id: 'mbJOxqxLkLE', focus: 'What the Clarke and Park transforms do to the three currents, step by step.' },
    { id: 'cdiZUszYLiA', focus: 'A longer lecture on controlling permanent-magnet motors with FOC.', optional: true },
  ],
  notes: r`
**A brushless motor has magnets on the rotor and three windings on the stator. Electronics do the job of the brushes: they turn the magnetic field so that it always pulls the rotor.**

**Numbers on the label.** $K_V$ is the no-load speed per volt (rpm/V). The torque constant follows from it:

$$K_t = \frac{60}{2\pi K_V} \approx \frac{9.55}{K_V}$$

in N·m/A. A fast motor (high $K_V$) needs more current for the same torque. A 12N14P motor has 14 poles, so 7 **pole pairs** ($pp$). The electrical angle is $pp$ × the mechanical angle.

**Two ways to drive it**

- **Six-step (trapezoidal):** two phases on at a time. Simple and fast, with some torque ripple.
- **FOC:** smooth sine currents, controlled in the rotor's own frame. Quiet, efficient, full torque at zero speed. It needs current sensing and the rotor angle.

**Clarke:** three currents to two axes fixed to the stator (with $i_a+i_b+i_c=0$):

$$i_\alpha = i_a \qquad i_\beta = \frac{i_a + 2 i_b}{\sqrt3}$$

**Park:** rotate by the electrical angle $\theta$, to sit on the rotor:

$$i_d = i_\alpha\cos\theta + i_\beta\sin\theta$$
$$i_q = -i_\alpha\sin\theta + i_\beta\cos\theta$$

$i_q$ makes torque. $i_d$ only pulls along the magnet, so normally we ask for $i_d = 0$. In steady state both are plain DC, and two simple PI controllers can hold them.

**Example.** $i_\alpha$ = 1 A, $i_\beta$ = 1.73 A, $\theta$ = −30°: $i_d$ = 0, $i_q$ = 2 A. All of it is torque.

**Common mistake:** a wrong angle offset or pole-pair number. The motor gets hot, is weak, or runs away.
`,
  exercises: [
    numeric({
      id: 'kv-to-kt',
      vars: { kv: [220, 400, 920, 1750] },
      prompt: (v) => r`A brushless motor has $K_V$ = ${v.kv} rpm/V. What is its torque constant, in N·m/A?`,
      answer: (v) => 60 / (2 * Math.PI * v.kv),
      unit: 'N·m/A',
      hint: 'Turn rpm per volt into radians per second per volt. The torque constant is the inverse.',
      solution: (v) => r`${v.kv} rpm/V = ${v.kv} × 2π/60 = ${((v.kv * 2 * Math.PI) / 60).toFixed(1)} (rad/s)/V.

$K_t$ = 1 ÷ ${((v.kv * 2 * Math.PI) / 60).toFixed(1)} = **${si(60 / (2 * Math.PI * v.kv), 'N·m/A')}**.

For 0.1 N·m this motor needs about ${si(0.1 / (60 / (2 * Math.PI * v.kv)), 'A')}. ${v.kv <= 400 ? 'A low KV suits direct-drive joints and gimbals.' : 'A high KV suits propellers or a gearbox, not a slow direct-drive joint.'}`,
    }),
    numeric({
      id: 'electrical-angle', reps: 3, tolerance: 0,
      vars: { pp: [4, 7, 11], deg: [25, 40, 100, 130] },
      prompt: (v) => r`A brushless motor has ${v.pp * 2} poles. The encoder says that the rotor is at ${v.deg}° (mechanical), measured from the point where both angles are zero. What is the **electrical angle**, between 0° and 360°?`,
      answer: (v) => (v.pp * v.deg) % 360, unit: '°',
      hint: 'How many times does the magnetic pattern repeat in one turn? Take full turns of 360° away at the end.',
      solution: (v) => r`${v.pp * 2} poles are ${v.pp} pole pairs. ${v.pp} × ${v.deg}° = ${v.pp * v.deg}°.

${v.pp * v.deg >= 360 ? `Minus ${Math.floor((v.pp * v.deg) / 360)} × 360° = ` : ''}**${(v.pp * v.deg) % 360}°**.

An encoder error of 1° becomes ${v.pp}° for the controller. This is why motors with many poles need a good encoder.`,
    }),
    {
      id: 'six-step-table', kind: 'grid', look: 'timing',
      prompt: 'Six-step drive: three Hall sensors (Ha, Hb, Hc) tell the sector of the rotor. The label under each column gives the current path: **AB** means into phase A and out of phase B. Fill in the six MOSFETs. AH is the upper switch of phase A, AL the lower one.',
      columns: ['AB', 'AC', 'BC', 'BA', 'CA', 'CB'],
      rows: [
        { label: 'Ha', given: '111000' }, { label: 'Hb', given: '001110' }, { label: 'Hc', given: '100011' },
        { label: 'AH', answer: '110000' }, { label: 'BH', answer: '001100' }, { label: 'CH', answer: '000011' },
        { label: 'AL', answer: '000110' }, { label: 'BL', answer: '100001' }, { label: 'CL', answer: '011000' },
      ],
      hint: 'Current goes into a phase through its upper switch and comes out through the lower switch of the other phase.',
      why: 'In every column exactly one upper and one lower switch are on, and never both of the same phase. From one column to the next only one switch changes over, and only one Hall signal changes.',
    },
    {
      id: 'hall-to-gates', kind: 'code',
      prompt: 'Turn the six-step table into C. `gates(hall)` gets the Hall sensors as a 3 bit number (Ha = 4, Hb = 2, Hc = 1) and returns the switches to turn on. `AH`, `AL`, `BH`, `BL`, `CH`, `CL` are bit masks. Sequence of the codes 101, 100, 110, 010, 011, 001: current AB, AC, BC, BA, CA, CB. A broken sensor cable gives a code that a healthy motor never has: decide what is safe then.',
      prelude: `
#define AH 1
#define AL 2
#define BH 4
#define BL 8
#define CH 16
#define CL 32
`,
      starter: `uint8_t gates(uint8_t hall) {
  switch (hall) {
    case 0b101: return AH | BL;
    case 0b100: return AH | CL;
    case 0b110: return BH | CL;
    default:    return BH | AL;
  }
}
`,
      tests: [
        { text: 'Code 101: A to B.', call: 'gates(0b101)', expect: 9 },
        { text: 'Code 010: B to A.', call: 'gates(0b010)', expect: 6 },
        { text: 'Code 011: C to A.', call: 'gates(0b011)', expect: 18 },
        { text: 'Code 001: C to B.', call: 'gates(0b001)', expect: 24 },
        { text: 'Code 000 is impossible in a healthy motor.', call: 'gates(0)', expect: 0 },
        { text: 'Code 111 too.', call: 'gates(7)', expect: 0 },
      ],
      solution: `uint8_t gates(uint8_t hall) {
  switch (hall) {
    case 0b101: return AH | BL;
    case 0b100: return AH | CL;
    case 0b110: return BH | CL;
    case 0b010: return BH | AL;
    case 0b011: return CH | AL;
    case 0b001: return CH | BL;
    default:    return 0;
  }
}
`,
      hint: 'Six codes are good. How many can three bits make?',
      why: 'With no valid position the only safe answer is all switches off. A default that energises two phases would push a standing rotor with full current until something burns.',
    },
    {
      id: 'foc-blocks', kind: 'match',
      prompt: 'Match each block of a field-oriented controller with its job.',
      pairs: [
        ['Clarke transform', 'Turns three phase currents into two currents on fixed axes'],
        ['Park transform', 'Rotates those two currents onto the axes of the rotor'],
        ['PI controllers', 'Compare measured d and q currents with their targets'],
        ['Inverse Park', 'Rotates the wanted voltages back to the fixed axes'],
        ['Space vector PWM', 'Turns the wanted voltages into duty cycles for six MOSFETs'],
        ['Encoder', 'Tells the controller the angle of the rotor'],
      ],
      why: 'The loop goes: measure, transform to rotor axes, control two DC values, transform back, switch. The transforms exist so that the controllers see constant values instead of fast sine waves.',
    },
    numeric({
      id: 'clarke',
      vars: { a: [2, 1.5, -0.5], b: [-0.4, 0.5, 1.2] },
      prompt: (v) => r`Two current sensors read $i_a$ = ${v.a} A and $i_b$ = ${v.b} A. There is no neutral wire. Calculate $i_\beta$, in amperes.`,
      answer: (v) => (v.a + 2 * v.b) / Math.sqrt(3),
      unit: 'A',
      hint: 'The third current is not needed: it is fixed by the other two. Watch the signs.',
      solution: (v) => r`$i_\beta = (i_a + 2 i_b)/\sqrt3$ = (${v.a} + 2 × (${v.b})) ÷ 1.732 = ${(v.a + 2 * v.b).toFixed(1)} ÷ 1.732 = **${((v.a + 2 * v.b) / Math.sqrt(3)).toFixed(3)} A**.

$i_\alpha = i_a$ = ${v.a} A, and $i_c = -(i_a + i_b)$ = ${(-(v.a + v.b)).toFixed(1)} A. This is why two sensors are enough for a three-phase motor.`,
    }),
    numeric({
      id: 'park',
      vars: { a: [0.5, 1], b: [2, 3], th: [30, 45, 60] },
      prompt: (v) => r`The Clarke transform gives $i_\alpha$ = ${v.a} A and $i_\beta$ = ${v.b} A. The rotor's electrical angle is ${v.th}°. Calculate the torque-producing current $i_q$, in amperes.`,
      answer: iq,
      unit: 'A',
      hint: 'Use the Park formula for the q axis. Check that your calculator is in degrees.',
      solution: (v) => r`$i_q = -i_\alpha\sin\theta + i_\beta\cos\theta$ = −${v.a} × ${Math.sin(v.th * rad).toFixed(3)} + ${v.b} × ${Math.cos(v.th * rad).toFixed(3)} = **${iq(v).toFixed(3)} A**.

$i_d$ = ${v.a} × ${Math.cos(v.th * rad).toFixed(3)} + ${v.b} × ${Math.sin(v.th * rad).toFixed(3)} = ${id(v).toFixed(3)} A.

Here $i_d$ is not zero, so part of the current heats the winding without making torque. The d controller must drive it to zero and the q controller must hold the torque demand.`,
    }),
    {
      id: 'foc-lab', kind: 'lab', lab: 'foc',
      prompt: 'Turn the rotor and the current vector and watch the torque. Find the angle between them that gives the most torque per ampere, how a motor brakes, and what a negative $i_d$ is good for at high speed.',
    },
    {
      id: 'torque-against-angle', kind: 'sketch',
      prompt: 'A FOC drive should hold the current 90° ahead of the rotor. Its angle measurement is wrong by an **error** between 0° and 180°. The size of the current stays the same. Draw the torque in percent of the best value.',
      x: { label: 'Angle error', min: 0, max: 180, unit: '°' }, y: { label: 'Torque', min: -110, max: 110, unit: '%' },
      handles: [0, 30, 60, 90, 120, 150, 180], target: (e) => 100 * Math.cos((e * Math.PI) / 180), tolerance: 9,
      hint: 'Only the part of the current that is still at 90° to the magnet makes torque. What is left at an error of 90°?',
      why: 'The torque follows the cosine of the error. 30° costs only 13 %, so a small error is easy to miss. At 60° half is gone, at 90° everything, and beyond it the motor pushes the wrong way: the speed loop then runs away.',
    },
    {
      id: 'phase-current-fault', kind: 'fault',
      prompt: 'To test a star-connected motor, the drive sends a current into phase A and out of phase B. Phase C carries no current, so its terminal shows the voltage of the star point. Each phase should have 0.5 Ω. Find the bad phase.',
      hint: 'What should terminal C show, compared with terminals A and B?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 8], value: 12 }, { t: 'R', a: [0, 0], b: [4, 0], value: 2.2, label: 'limiter 2.2 Ω' },
        { t: 'R', id: 'RA', a: [4, 0], b: [8, 0], value: 0.5 }, { t: 'R', id: 'RB', a: [8, 0], b: [8, 4], value: 0.5 },
        { t: 'R', a: [8, 4], b: [8, 8], value: 0.1, label: 'shunt 0.1 Ω' }, { t: 'R', id: 'RC', a: [8, 0], b: [12, 0], value: 0.5 },
        { t: 'R', a: [12, 0], b: [12, 8], value: 10e3, label: 'input 10 kΩ' }, { t: 'W', a: [0, 8], b: [12, 8] }, { t: 'GND', at: [0, 8] },
      ],
      faults: [
        { id: 'RA', how: 'open', why: 'The full 12 V stand on terminal A and nothing arrives at the star point. Phase A is open.' },
        { id: 'RB', how: 'open', why: 'A, the star point and C are all at about 12 V, and the shunt shows 0 V. The current has no way out: phase B is open.' },
        { id: 'RC', how: 'open', why: 'A and B are normal, but terminal C reads 0 V instead of the star voltage. The test current does not use phase C, so only this reading shows it.' },
        { id: 'RA', how: 'short', why: 'Terminal A and the star point have the same voltage although current flows. Phase A has shorted turns or a solder bridge at its terminals.' },
      ],
    },
    {
      id: 'angle-offset', kind: 'choice',
      prompt: 'A new FOC drive reports id = 0 and iq = 3 A. But the motor makes about half the expected torque and runs hot. The phase currents really are 3 A peak. What is the most likely cause?',
      options: [
        { text: 'The encoder zero is misaligned by about 60 electrical degrees, so the controller uses wrong axes', correct: true, why: 'Real torque current is 3 × cos 60° = 1.5 A. The rest flows on the true d axis as heat. Repeat the alignment routine.' },
        { text: 'The iq controller gain is too low, so the current does not reach its target', why: 'Then the reported iq would be below its target. Here the measured current is exactly what was asked for.' },
        { text: 'The supply voltage is too low, so the back EMF limits the torque', why: 'That limits current at high speed. The current here is the full 3 A, so voltage is not the limit.' },
        { text: 'The motor has too few pole pairs, so each ampere gives less torque', why: 'Kt describes the finished motor and already includes the pole pairs. It does not change after installation.' },
      ],
    },
    {
      id: 'iq-from-sensors', kind: 'code',
      prompt: 'Write the measuring half of FOC. `iq(ia, ib, mech)` gets two phase currents in amperes and the **mechanical** angle in radians, and returns the torque current. The electrical angle is `PP * mech - OFFSET`. `PP` (7), `OFFSET` (0.35 rad) and `sin`, `cos`, `sqrt` exist.',
      prelude: `
#define PP 7
#define OFFSET 0.35f
`,
      starter: `float iq(float ia, float ib, float mech) {
  float theta = mech;
  float alpha = ia;
  float beta = ib;
  return -alpha * sin(theta) + beta * cos(theta);
}
`,
      tests: [
        { text: 'Electrical angle 0: all current is torque.', call: 'iq(0, 1.7321, 0.05)', expect: 2, tolerance: 0.01 },
        { text: 'Electrical angle 90°.', call: 'iq(-2, 1, 0.2744)', expect: 2, tolerance: 0.01 },
        { text: 'Current along the magnet makes no torque.', call: 'iq(2, -1, 0.05)', expect: 0, tolerance: 0.01 },
        { text: 'Braking: negative.', call: 'iq(0, -1.7321, 0.05)', expect: -2, tolerance: 0.01 },
      ],
      solution: `float iq(float ia, float ib, float mech) {
  float theta = PP * mech - OFFSET;
  float alpha = ia;
  float beta = (ia + 2 * ib) / sqrt(3);
  return -alpha * sin(theta) + beta * cos(theta);
}
`,
      hint: 'Two things are missing: the change from mechanical to electrical angle, and one of the Clarke formulas.',
      why: 'This runs in every PWM period, for example 20 000 times per second. A wrong pole-pair number gives an iq that looks right at angle zero and wrong everywhere else, so always test at more than one angle.',
    },
    numeric({
      id: 'pwm-frequency',
      vars: { pp: [7, 11], rpm: [1500, 3000, 6000] },
      prompt: (v) => r`Design decision. A motor with ${v.pp} pole pairs must reach ${v.rpm} rpm. You want at least 20 PWM periods in each electrical turn, so the sine currents stay smooth. What is the lowest PWM frequency, in hertz?`,
      answer: (v) => (20 * v.pp * v.rpm) / 60,
      unit: 'Hz',
      hint: 'Mechanical turns per second first, then electrical turns per second.',
      solution: (v) => r`Mechanical: ${v.rpm} ÷ 60 = ${v.rpm / 60} turns per second.

Electrical: ${v.rpm / 60} × ${v.pp} = ${si((v.pp * v.rpm) / 60, 'Hz')}.

PWM: 20 × ${si((v.pp * v.rpm) / 60, 'Hz')} = **${si((20 * v.pp * v.rpm) / 60, 'Hz')}**.

${(20 * v.pp * v.rpm) / 60 <= 20e3 ? 'Choose 20 kHz anyway: it is above what people hear.' : 'This is above 20 kHz, so check the switching losses and that the microcontroller can finish the FOC loop in each period.'}`,
    }),
    {
      id: 'foc-spreadsheet', kind: 'build',
      prompt: 'See the main trick of FOC in a spreadsheet or in Python: fast sine waves become constants. No motor is needed.',
      steps: [
        'Make a column for the electrical angle θ: 0° to 360° in steps of 10°.',
        'Three currents of 2 A peak, placed 90° ahead of the rotor: ia = 2·cos(θ + 90°), ib = 2·cos(θ + 90° − 120°), ic = 2·cos(θ + 90° + 120°).',
        'Add columns for iα and iβ (Clarke), then id and iq (Park with the same θ). Plot everything.',
        'Now make the controller use a wrong angle: replace θ in the Park columns only by θ + 20°.',
        'Find the error that makes iq fall to half.',
      ],
      checks: [
        { ask: 'iq with the correct angle, the same in every row', unit: 'A', min: 1.99, max: 2.01, low: 'If iq changes from row to row, a sign in Clarke or Park is wrong, or degrees went into a function that wants radians.', high: 'If iq swings between 2 A and 3.5 A, the division by √3 in the Clarke formula is missing.' },
        { ask: 'id with the 20° error', unit: 'A', min: 0.67, max: 0.7, low: 'A negative value means that you used θ − 20°. Zero means that the error is not in the Park columns.', high: 'Check that only the Park columns use the wrong angle, and that the error is 20° and not 20 rad.' },
        { ask: 'Angle error that makes iq fall to half, in degrees', unit: '°', min: 59, max: 61, low: 'At 45° there are still 71 % left. The loss follows a cosine, not a straight line.', high: 'Above 60° less than half is left. Look again for iq = 1.00 A.' },
      ],
      expect: 'With the correct angle: id = 0 and iq = 2.000 A in every row, although the phase currents are sine waves. With a 20° error: id = 0.684 A and iq = 1.879 A, still constant. At 60° error iq is 1 A, half of the correct value. If id or iq still oscillates, you have a sign error in Clarke or Park, or you mixed degrees and radians.',
    },
  ],
} satisfies Lesson

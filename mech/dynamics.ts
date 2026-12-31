import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
/** 0.00025 -> "2.5 × 10⁻⁴": prefixes do not read well on kg·m². */
const sci = (x: number) => {
  const [m, e] = x.toExponential(2).split('e')
  return `${Number(m)} × 10${[...String(Number(e))].map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])).join('')}`
}
const radPerSec = (rpm: number) => rpm * 2 * Math.PI / 60

export default {
  id: 'dynamics',
  title: 'Linear and rotational dynamics',
  goal: 'After this you can calculate the force, torque and power needed to accelerate a load, also through a gearbox.',
  videos: [
    { id: 'xzA6IBWUEDE', focus: 'Force, mass and acceleration: the one law behind everything in this lesson.' },
    { id: 'Z4jCfmoI_Zw', focus: 'Moment of inertia and how torque causes angular acceleration.' },
    { id: '-eflwvPJdJ0', focus: 'Why a gearbox divides the inertia that the motor feels by the ratio squared.' },
    { id: 'Ic_wFYu8xVs', focus: 'More worked explanations of inertia, torque and angular acceleration.', optional: true },
  ],
  notes: r`
**Force changes speed. Torque changes rotational speed.** Without friction you need neither to keep moving.

| Linear | Rotational |
|---|---|
| Mass $m$ (kg) | Moment of inertia $J$ (kg·m²) |
| Speed $v$ (m/s) | Angular speed $\omega$ (rad/s) |
| $F = ma$ (N) | $T = J\alpha$ (Nm) |
| $P = Fv$ (W) | $P = T\omega$ (W) |
| $E = \tfrac12 mv^2$ (J) | $E = \tfrac12 J\omega^2$ (J) |

$a$ is acceleration (m/s²) and $\alpha$ is angular acceleration (rad/s²). Convert rpm first: $\omega = 2\pi n/60$.

### Moment of inertia
It says how hard it is to change a rotation. Mass far from the axis counts with the *square* of its distance:

- Small mass at radius $r$: $J = mr^2$
- Solid disc or cylinder: $J = \tfrac12 mr^2$
- Thin ring: $J = mr^2$
- Rod turning about its end, length $L$: $J = \tfrac13 mL^2$

### Through a gearbox
With a reduction $i$ (motor turns $i$ times per output turn), the motor feels

$$J_{total} = J_{motor} + \frac{J_{load}}{i^2}$$

Inertia is to mechanics what inductance is to circuits: $T = J\,d\omega/dt$ looks like $V = L\,di/dt$, and the stored energy must go somewhere when you stop. A braking motor pushes it back into your supply.

**Common mistakes:** using diameter for radius (4 times wrong), and rpm for rad/s (about 10 times wrong).
`,
  exercises: [
    numeric({
      id: 'cart-force',
      vars: { m: [2, 5, 10], v: [0.5, 1], t: [0.2, 0.5], f: [3, 8] },
      prompt: (v) => r`A ${v.m} kg carriage must go from rest to ${v.v} m/s in ${v.t} s. Friction in the rails is ${v.f} N. What force must the belt pull with?`,
      hint: 'The net force accelerates the mass. The belt must also beat friction.',
      answer: (v) => v.m * v.v / v.t + v.f, unit: 'N',
      solution: (v) => r`Acceleration: ${v.v} / ${v.t} = ${v.v / v.t} m/s².

$F = ma$ = ${v.m} × ${v.v / v.t} = ${+(v.m * v.v / v.t).toFixed(2)} N. Add friction: **${+(v.m * v.v / v.t + v.f).toFixed(2)} N**.

At constant speed only the ${v.f} N of friction remains.`,
    }),
    {
      id: 'sketch-speed-profile', kind: 'sketch',
      prompt: 'An axis must move 0.4 m in 1 s, from rest to rest. It speeds up evenly for 0.2 s, runs at constant speed, and slows down evenly for the last 0.2 s. Draw its speed.',
      x: { label: 'Time', min: 0, max: 1, unit: 's' }, y: { label: 'Speed (m/s)', min: 0, max: 0.9 },
      handles: [0, 0.1, 0.2, 0.5, 0.8, 0.9, 1],
      target: (t) => 0.5 * Math.min(1, t / 0.2, (1 - t) / 0.2), tolerance: 0.045,
      hint: 'The distance is the area under the speed curve. The two slopes together are worth as much as one rectangle of 0.2 s.',
      why: 'The area is top speed × (1 s − 0.2 s) = 0.4 m, so the top speed is 0.5 m/s. This **trapezoidal profile** is the most common way to move a machine axis. The average speed of 0.4 m/s would not be enough, because the axis needs time to start and stop.',
    },
    numeric({
      id: 'power-torque', reps: 3,
      vars: { p: [20, 50, 120, 250], n: [300, 1500, 3000] },
      prompt: (v) => r`A motor delivers ${v.p} W at ${v.n} rpm. What torque does it give?`,
      hint: 'Power is torque times angular speed. Which unit must the speed have?',
      answer: (v) => v.p / radPerSec(v.n), unit: 'Nm',
      solution: (v) => r`$\omega$ = ${v.n} × 2π / 60 = ${radPerSec(v.n).toFixed(1)} rad/s.

$T = P/\omega$ = ${v.p} / ${radPerSec(v.n).toFixed(1)} = **${si(v.p / radPerSec(v.n), 'Nm')}**.

Quick check: $T \approx 9.55\,P/n$. The same power at a tenth of the speed gives ten times the torque.`,
    }),
    numeric({
      id: 'disc-inertia',
      vars: { m: [0.05, 0.2, 0.5], d: [0.06, 0.1] },
      prompt: (v) => r`A solid aluminium wheel has a mass of ${si(v.m * 1000, 'g')} and a diameter of ${si(v.d, 'm')}. What is its moment of inertia about its axle, in kg·m²? (You can type a result like 4.7e-5.)`,
      hint: 'Watch the difference between diameter and radius.',
      answer: (v) => 0.5 * v.m * (v.d / 2) ** 2, unit: 'kg·m²',
      solution: (v) => r`Radius: ${v.d / 2} m. Mass: ${v.m} kg.

$J = \tfrac12 mr^2$ = 0.5 × ${v.m} × ${v.d / 2}² = **${sci(0.5 * v.m * (v.d / 2) ** 2)} kg·m²**.`,
    }),
    {
      id: 'double-diameter', kind: 'choice',
      prompt: 'You double the diameter of a solid flywheel. The material and thickness stay the same. How does its moment of inertia change?',
      options: [
        { text: 'It becomes 16 times larger', correct: true, why: 'The area, and so the mass, is 4 times larger. The radius squared gives another factor of 4. Together: 16.' },
        { text: 'It becomes 4 times larger', why: 'This counts the radius squared but forgets that a wider disc of the same thickness also has 4 times the mass.' },
        { text: 'It becomes 2 times larger', why: 'Inertia is not proportional to size. The radius is squared in the formula, and the mass grows as well.' },
        { text: 'It becomes 8 times larger', why: 'This would be right if the mass only doubled. The mass depends on the area, which grows 4 times.' },
      ],
    },
    {
      id: 'build-race', kind: 'build',
      prompt: 'Show moment of inertia with two round objects and a tilted board.',
      steps: [
        'Find a solid cylinder (a metal rod or a full glue stick) and a thin ring (a short piece of pipe or an empty tape core).',
        'Tilt a board so that 1.00 m of length rises 87 mm. That is 5.0°.',
        'Predict the time to roll 1 m from rest. For rolling without slipping: a = g sin(θ) / (1 + J/(m r²)).',
        'Film each object with a phone and read the times. Repeat three times and take the average.',
      ],
      checks: [
        { ask: 'Average time of the solid cylinder over 1 m', unit: 's', min: 1.75, max: 2.25, low: 'The board is steeper than 5°, or the cylinder got a push at the start. Hold it with a ruler and lift the ruler away.', high: 'The board is flatter than 5°, or the surface is soft. A cylinder that rolls crooked also takes longer.' },
        { ask: 'Time of the ring divided by the time of the cylinder', unit: '', min: 1.04, max: 1.3, low: 'The ring should be slower. Look for a head start, a thick wall that makes the ring almost solid, or a cylinder that rubs.', high: 'The ring rubs, wobbles or slips. Choose a wider ring and a harder surface.' },
      ],
      expect: 'Solid cylinder: J/(m r²) = 0.5, a = 0.570 m/s², time 1.87 s. Thin ring: J/(m r²) = 1, a = 0.427 m/s², time 2.16 s, so the ratio is 1.15. The solid one always wins, whatever its mass or size. Times 5 to 10 % longer are normal because of rolling friction. A thick-walled ring comes closer to the solid one but never beats it.',
    },
    {
      id: 'sketch-position', kind: 'sketch',
      prompt: 'The same move: 0.4 m in 1 s, speeding up for 0.2 s to 0.5 m/s and slowing down for the last 0.2 s. Draw the **position**.',
      x: { label: 'Time', min: 0, max: 1, unit: 's' }, y: { label: 'Position', min: 0, max: 0.5, unit: 'm' },
      handles: [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1],
      target: (t) => (t < 0.2 ? 1.25 * t * t : t > 0.8 ? 0.4 - 1.25 * (1 - t) ** 2 : 0.05 + 0.5 * (t - 0.2)), tolerance: 0.025,
      hint: 'How far does the axis get during the first 0.2 s, with an average speed of half the top speed?',
      why: 'The axis covers 5 cm while it speeds up, 30 cm at constant speed and 5 cm while it slows down. Position is the integral of speed: curved where the speed changes, straight where it is constant. The move is symmetric, so at half the time it is exactly in the middle.',
    },
    numeric({
      id: 'profile-top-speed', reps: 3,
      vars: { d: [0.1, 0.3, 0.6], t: [0.5, 0.8, 1.2], ta: [0.1, 0.15] },
      prompt: (v) => r`An axis must travel ${v.d} m in ${v.t} s from rest to rest. It speeds up for ${v.ta} s and slows down for ${v.ta} s. What top speed does it need, in m/s?`,
      hint: 'Draw the speed curve. Move the triangle at the end over to the start. How wide is the rectangle you get?',
      answer: (v) => v.d / (v.t - v.ta), unit: 'm/s',
      solution: (v) => r`The area under the trapezoid is top speed × (total time − one ramp).

$v$ = ${v.d} / (${v.t} − ${v.ta}) = **${(v.d / (v.t - v.ta)).toFixed(3)} m/s**.

The acceleration is then ${(v.d / (v.t - v.ta) / v.ta).toFixed(2)} m/s². Longer ramps need more top speed but less force.`,
    }),
    {
      id: 'sketch-motor-force', kind: 'sketch',
      prompt: 'In that move (0.2 s ramps, 0.5 m/s) the carriage has a mass of 4 kg and the rails brake it with 3 N of friction. Draw the force of the drive. Positive pushes forward.',
      x: { label: 'Time', min: 0, max: 1, unit: 's' }, y: { label: 'Force of the drive', min: -16, max: 16, unit: 'N' },
      handles: [0.03, 0.17, 0.25, 0.5, 0.75, 0.83, 0.97],
      target: (t) => (t < 0.2 ? 13 : t < 0.8 ? 3 : -7), tolerance: 1.6,
      hint: 'Calculate the acceleration first. Friction always acts against the movement: does it help or disturb while the axis brakes?',
      why: 'Acceleration is 0.5 / 0.2 = 2.5 m/s², so 10 N. Speeding up needs 10 + 3 = 13 N, constant speed 3 N. Braking needs only 7 N, because friction does the other 3 N. While the drive brakes, the motor works as a generator.',
    },
    numeric({
      id: 'hoist-force',
      vars: { m: [5, 20, 50], v: [0.3, 0.6], t: [0.1, 0.3] },
      prompt: (v) => r`A small hoist lifts ${v.m} kg. It must reach ${v.v} m/s in ${v.t} s from rest. What is the force in the rope while the load speeds up?`,
      hint: 'Draw the free-body diagram of the load. The rope must hold the weight and, on top of that, accelerate the mass.',
      answer: (v) => v.m * (9.81 + v.v / v.t), unit: 'N',
      solution: (v) => r`Acceleration: ${v.v} / ${v.t} = ${(v.v / v.t).toFixed(2)} m/s².

$F = m(g+a)$ = ${v.m} × (9.81 + ${(v.v / v.t).toFixed(2)}) = **${(v.m * (9.81 + v.v / v.t)).toFixed(1)} N**.

That is ${((9.81 + v.v / v.t) / 9.81).toFixed(2)} times the weight. A jerky start loads the rope and the motor far more than the load itself.`,
    }),
    numeric({
      id: 'reflected-inertia',
      vars: { jl: [0.01, 0.02, 0.05], i: [5, 10, 20] },
      prompt: (v) => r`A turntable with $J$ = ${v.jl} kg·m² is driven through a ${v.i}:1 gearbox. The motor's own inertia is 2.0 × 10⁻⁵ kg·m². What total inertia does the motor have to accelerate, in kg·m²?`,
      hint: 'The ratio acts twice: once on torque, once on speed.',
      answer: (v) => 2e-5 + v.jl / v.i ** 2, unit: 'kg·m²',
      solution: (v) => r`Load seen by the motor: ${v.jl} / ${v.i}² = ${sci(v.jl / v.i ** 2)} kg·m².

Add the motor: **${sci(2e-5 + v.jl / v.i ** 2)} kg·m²**.

The load is ${+(v.jl / v.i ** 2 / 2e-5).toFixed(1)} times the motor inertia. ${v.jl / v.i ** 2 / 2e-5 > 10 ? 'Above about 10 a servo is hard to tune: use a higher ratio or a larger motor.' : 'Below about 10 a servo is usually easy to tune.'}`,
    }),
    {
      id: 'power-too-big', kind: 'choice',
      prompt: 'A colleague measures 0.2 Nm at 2000 rpm on a small motor and writes: "P = 0.2 × 2000 = 400 W". The motor takes only 60 W from its supply. What went wrong?',
      options: [
        { text: 'The speed must be in rad/s, so the power is about 42 W', correct: true, why: '2000 rpm = 209 rad/s, and 0.2 × 209 = 42 W. That fits an input of 60 W: about 70 % efficiency.' },
        { text: 'The torque was measured wrongly, because 60 W cannot give 0.2 Nm', why: '60 W could give much more than 0.2 Nm at a low speed. Torque alone says nothing about power.' },
        { text: 'The efficiency was forgotten, so 400 W must be multiplied by 0.15', why: 'Efficiency connects input and output power. The output itself is torque times speed, and that product already has a wrong unit.' },
        { text: 'Stored energy in the rotor delivers the missing 340 W', why: 'At constant speed the stored energy does not change, so it cannot deliver anything. No motor gives more than it takes for long.' },
      ],
    },
    numeric({
      id: 'spin-up-torque', reps: 3,
      vars: { j: [0.0005, 0.002], n: [600, 1500, 3000], t: [0.5, 2] },
      prompt: (v) => r`A rotor with $J$ = ${sci(v.j)} kg·m² must reach ${v.n} rpm in ${v.t} s. Ignoring friction, what constant torque is needed?`,
      hint: 'Convert to rad/s before anything else.',
      answer: (v) => v.j * radPerSec(v.n) / v.t, unit: 'Nm',
      solution: (v) => r`$\omega$ = ${v.n} × 2π / 60 = ${radPerSec(v.n).toFixed(1)} rad/s.

$\alpha$ = ${radPerSec(v.n).toFixed(1)} / ${v.t} = ${(radPerSec(v.n) / v.t).toFixed(1)} rad/s².

$T = J\alpha$ = **${si(v.j * radPerSec(v.n) / v.t, 'Nm')}**.

The rotor then stores ${si(0.5 * v.j * radPerSec(v.n) ** 2, 'J')}. If the driver brakes it, that energy flows back into the supply capacitors.`,
    }),
    {
      id: 'build-profile-sheet', kind: 'build',
      prompt: 'Build a motion calculator in a spreadsheet. You will use it for every motor you choose later.',
      steps: [
        'Name cells for the inputs: distance 0.4 m, total time 1 s, ramp time 0.2 s, mass 4 kg, friction 3 N.',
        'Calculate the top speed and the acceleration from these cells.',
        'Make a column for the time from 0 to 1 s in steps of 0.01 s. Next to it, calculate the speed with MIN(): the smallest of the rising line, the top speed and the falling line.',
        'Position: old position + average of old and new speed × 0.01 s.',
        'Force: mass × change of speed / 0.01 s + friction. Power: force × speed. Leave the force empty in the first row.',
        'Plot speed, position, force and power. Note the last position, the largest power and the smallest power.',
        'Change the ramp time to 0.333 s and note the largest power again.',
      ],
      checks: [
        { ask: 'Position in the last row', unit: 'm', min: 0.398, max: 0.402, low: 'Check the top speed: it is distance / (total time − ramp time), not distance / total time.', high: 'Check the falling line: (total time − t) × acceleration.' },
        { ask: 'Largest power with 0.2 s ramps', unit: 'W', min: 6.3, max: 6.7, low: 'About 5 W: friction is missing. 1.5 W is the power at constant speed.', high: 'Friction must be added once, and the force is mass × acceleration, 10 N.' },
        { ask: 'Largest power with 0.333 s ramps', unit: 'W', min: 5.85, max: 6.25, low: 'Did the top speed change with the ramp time? It must rise to 0.6 m/s.', high: 'Check that the acceleration is calculated from the new top speed and the new ramp time: 1.8 m/s².' },
      ],
      expect: 'With 0.2 s ramps: 0.5 m/s, 13 N and 6.5 W at the end of the ramp, and about −3.5 W at the start of braking, which flows back to the supply. With a third of the time for each ramp: 0.6 m/s, 10.2 N and 6.1 W in theory. Your sheet shows a little less, because no row falls exactly on the corner. The force falls more than the power: a smaller motor, but a faster one.',
    },
    numeric({
      id: 'belt-axis-torque',
      vars: { m: [0.5, 1, 2.5], a: [2, 5, 10], f: [2, 5] },
      prompt: (v) => r`A 3D printer moves a ${v.m} kg head with a belt. One turn of the motor moves the belt by 40 mm. The head must accelerate with ${v.a} m/s², and friction is ${v.f} N. What torque must the motor give, if you ignore its own inertia?`,
      hint: 'In one turn the torque does the work T × 2π. The belt does the work force × 40 mm.',
      answer: (v) => (v.m * v.a + v.f) * 0.04 / (2 * Math.PI), unit: 'Nm',
      solution: (v) => r`Force: ${v.m} × ${v.a} + ${v.f} = ${v.m * v.a + v.f} N.

The belt runs at a radius of 40 mm / 2π = 6.37 mm.

$T$ = ${v.m * v.a + v.f} N × 6.37 mm = **${si((v.m * v.a + v.f) * 0.04 / (2 * Math.PI), 'Nm')}**.

Double this for a safe choice, because the rotor of the motor must be accelerated too.`,
    }),
    numeric({
      id: 'peak-power',
      vars: { j: [0.002, 0.005], n: [300, 600], t: [0.1, 0.2] },
      prompt: (v) => r`Design decision. A pick-and-place axis has $J$ = ${v.j} kg·m² at the gearbox output and 0.1 Nm of friction. It must reach ${v.n} rpm in ${v.t} s with constant torque. What peak mechanical power is needed?`,
      hint: 'At which moment of the acceleration is the power highest?',
      answer: (v) => (v.j * radPerSec(v.n) / v.t + 0.1) * radPerSec(v.n), unit: 'W',
      solution: (v) => {
        const w = radPerSec(v.n)
        const t = v.j * w / v.t + 0.1
        const p = t * w
        return r`$\omega$ = ${w.toFixed(2)} rad/s, $\alpha$ = ${(w / v.t).toFixed(1)} rad/s².

Torque: ${v.j} × ${(w / v.t).toFixed(1)} + 0.1 = ${t.toFixed(3)} Nm.

Power is highest at the end, when the speed is highest: ${t.toFixed(3)} × ${w.toFixed(2)} = **${p.toFixed(1)} W**.

With an 80 % efficient gearbox the motor must give ${(p / 0.8).toFixed(0)} W for a moment. Doubling the time would cut the acceleration part in half: ask whether ${v.t} s is a real requirement.`
      },
    }),
  ],
} satisfies Lesson

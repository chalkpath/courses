import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const SIN = Math.sin((10 * Math.PI) / 180)
const wheel = (v: { m: number; a: number; rad: number }) => (v.m * (9.81 * SIN + v.a) * v.rad) / 2
const JM = 82e-7
const jDisc = (v: { m: number; rad: number }) => 0.5 * v.m * v.rad ** 2
const gcm2 = (j: number) => (j * 1e7).toFixed(0)
const J_ARM = 4e-3
const accelTorque = (v: { n: number; al: number }) => (JM + J_ARM / (v.n ** 2 * 0.9)) * v.al * v.n
const rms = (tDwell: number) => Math.sqrt((60 ** 2 * 0.2 + 15 ** 2 * 0.5 + 40 ** 2 * 0.2) / (0.9 + tDwell)) * 1e-3

export default {
  id: 'sizing',
  title: 'Sizing a motor and gearbox',
  goal: 'After this you can turn a motion requirement into a torque, speed and inertia, and choose a motor and gear ratio that fit.',
  videos: [
    { id: '64Ky4mJE7bU', focus: 'Practical ways to find out how much torque and speed a project really needs.' },
    { id: '4MaGqSQfYOk', focus: 'The four numbers of motor sizing: peak torque, RMS torque, inertia ratio and speed.' },
    { id: '-eflwvPJdJ0', focus: 'How a gearbox changes the inertia that the motor feels.' },
    { id: 'tWlQY4POGrM', focus: 'A bench experiment that compares many gear ratios with the calculated best one.', optional: true },
  ],
  notes: r`
**Work from the load back to the motor: what force and speed does the load need, and what does the gearbox turn that into?**

For a gear ratio $N$ (motor turns per load turn) with efficiency $\eta$:

$$T_m = \frac{T_L}{N\eta} \qquad \omega_m = N\,\omega_L \qquad J_{ref} = \frac{J_L}{N^2}$$

$T$ is torque (N·m), $\omega$ speed (rad/s), $J$ moment of inertia (kg·m²). $J_{ref}$ is the load inertia as the motor feels it.

**Check four things**

1. **Speed.** The motor reaches $\omega_m$ *under load*.
2. **Peak torque.** Acceleration plus friction plus gravity: $T_{peak} = (J_m + J_{ref}/\eta)\,\alpha_m + T_{friction} + T_{gravity}$, all as felt at the motor, with $\alpha_m$ the motor acceleration in rad/s².
3. **RMS torque.** Heat follows torque squared: $T_{rms} = \sqrt{\sum T_i^2 t_i / t_{cycle}}$. It must stay below the continuous torque.
4. **Inertia ratio** $J_{ref}/J_m$. Below about 10:1 is a common target. Near 1:1 for very dynamic axes.

The ratio that gives the fastest acceleration of a pure inertia is $N = \sqrt{J_L/J_m}$. This is **inertia matching**.

**Example.** $J_L$ = 4 × 10⁻⁴ kg·m², $J_m$ = 82 g·cm² = 8.2 × 10⁻⁶ kg·m². Direct ratio: 49:1, bad. With $N$ = 5: 2:1, good.

Units: 1 kg·m² = 10⁷ g·cm². 1 kg·cm of torque = 0.098 N·m.

**Common mistake:** sizing for steady running only. In fast machines most of the torque is for acceleration, and often the motor's own rotor takes a large part of it.

Add margin: about 1.5 to 2 on torque for a servo or DC motor, 2 for a stepper, because a stepper loses steps with no warning.
`,
  exercises: [
    {
      id: 'sizing-order', kind: 'order',
      prompt: 'Put the steps of a sizing job in a sensible order.',
      steps: [
        'Write the motion profile of the load: distance, time, cycle, mass',
        'Calculate the load torque and speed, including acceleration',
        'Choose a gear ratio so that the needed speed fits the motor speed range',
        'Add the inertia of a candidate motor and recalculate the peak torque',
        'Check RMS torque, inertia ratio and speed margin against the datasheet',
        'Choose a driver and supply for the peak current of that motor',
      ],
      why: 'The motor is chosen near the end, because its own rotor inertia changes the answer. That makes sizing a loop: if a check fails, go back to the ratio or take another motor. The driver comes last because it depends on the motor current.',
    },
    {
      id: 'speed-profile', kind: 'sketch',
      prompt: 'A slide must move **0.3 m in 0.6 s** and stand still at both ends. It speeds up for one third of the time, moves at constant speed for one third, and brakes for one third. Draw its speed.',
      x: { label: 'Time', min: 0, max: 0.6, unit: 's' }, y: { label: 'Speed', min: 0, max: 1, unit: 'm/s' },
      handles: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], target: (t) => 0.75 * Math.min(1, t / 0.2, (0.6 - t) / 0.2), tolerance: 0.06,
      hint: 'The area under the curve is the distance. How high must this shape be to have an area of 0.3 m?',
      why: 'The area of the trapezoid is top speed × 0.4 s, so the top speed is 0.75 m/s. The average is only 0.5 m/s: with this profile the top speed is always 1.5 times the average. The motor must reach the top speed, not the average.',
    },
    numeric({
      id: 'profile-acceleration', reps: 3,
      vars: { d: [0.1, 0.2, 0.3, 0.6], t: [0.3, 0.6, 0.9] },
      prompt: (v) => r`An axis moves ${si(v.d, 'm')} in ${si(v.t, 's')} from rest to rest: one third of the time speeding up, one third at constant speed, one third braking. What **acceleration** does it need?`,
      answer: (v) => (4.5 * v.d) / v.t ** 2, unit: 'm/s²',
      hint: 'First the top speed from the distance. Then: in how much time must it be reached?',
      solution: (v) => r`Top speed: 1.5 × ${v.d} ÷ ${v.t} = ${((1.5 * v.d) / v.t).toFixed(3)} m/s.

It is reached in ${v.t} ÷ 3 = ${(v.t / 3).toFixed(1)} s, so $a$ = **${((4.5 * v.d) / v.t ** 2).toFixed(2)} m/s²**.

Half the time for the same move needs four times the acceleration.`,
    }),
    numeric({
      id: 'through-the-gearbox', reps: 3,
      vars: { tl: [0.5, 1, 2, 4], n: [10, 20, 50], eta: [0.7, 0.85] },
      prompt: (v) => r`A load needs ${v.tl} N·m. The gearbox has a ratio of ${v.n}:1 and an efficiency of ${v.eta * 100} %. What **torque** must the motor give at constant speed?`,
      answer: (v) => v.tl / (v.n * v.eta), unit: 'N·m',
      hint: 'The ratio helps the motor, the losses do not.',
      solution: (v) => r`$T_m = \dfrac{T_L}{N\eta}$ = ${v.tl} ÷ (${v.n} × ${v.eta}) = **${si(v.tl / (v.n * v.eta), 'N·m')}**.

The price is speed: for 60 rpm at the load the motor must turn at ${60 * v.n} rpm.`,
    }),
    numeric({
      id: 'robot-wheel-torque',
      vars: { m: [2, 3, 5], a: [0.5, 1], rad: [0.03, 0.04] },
      prompt: (v) => r`A robot of ${v.m} kg with two driven wheels (radius ${v.rad * 1000} mm) must accelerate at ${v.a} m/s² while it climbs a 10° ramp. Ignore rolling friction. What torque must **each** wheel give, in N·m?`,
      answer: wheel,
      unit: 'N·m',
      hint: 'Total force along the ramp: gravity part plus acceleration part. Then use the wheel radius, then share between the wheels.',
      solution: (v) => r`Gravity along the ramp: ${v.m} × 9.81 × sin 10° = ${si(v.m * 9.81 * SIN, 'N')}. Acceleration: ${v.m} × ${v.a} = ${si(v.m * v.a, 'N')}. Total: ${si(v.m * (9.81 * SIN + v.a), 'N')}.

Per wheel: ${si(v.m * (9.81 * SIN + v.a), 'N')} × ${v.rad} m ÷ 2 = **${si(wheel(v), 'N·m')}**, or ${(wheel(v) / 0.0981).toFixed(2)} kg·cm.

If this may last more than a few seconds, keep it under 25 % of stall: choose a gearmotor with a stall torque of at least ${((4 * wheel(v)) / 0.0981).toFixed(1)} kg·cm.`,
    }),
    numeric({
      id: 'inertia-ratio',
      vars: { m: [0.3, 0.5, 1], rad: [0.05, 0.08], n: [1, 3, 5] },
      prompt: (v) => r`A 17HS19-2004S1 stepper (rotor inertia 82 g·cm²) turns a solid disc of ${v.m} kg and ${v.rad * 1000} mm radius ${v.n === 1 ? 'directly, with no gearbox' : `through a ${v.n}:1 belt reduction`}. What is the inertia ratio, load to motor?`,
      answer: (v) => jDisc(v) / v.n ** 2 / JM,
      unit: '',
      hint: 'A solid disc has J = ½ m r². The reduction acts squared. Use the same inertia unit for both.',
      solution: (v) => r`Disc: ½ × ${v.m} × ${v.rad}² = ${jDisc(v).toExponential(2)} kg·m² = ${gcm2(jDisc(v))} g·cm².

At the motor: ${gcm2(jDisc(v))} ÷ ${v.n}² = ${gcm2(jDisc(v) / v.n ** 2)} g·cm².

Ratio: ${gcm2(jDisc(v) / v.n ** 2)} ÷ 82 = **${(jDisc(v) / v.n ** 2 / JM).toFixed(1)} : 1**.

${jDisc(v) / v.n ** 2 / JM > 10 ? 'Too high for quick moves: the load will drive the motor, overshoot and make it lose steps. Use more reduction or accept slow ramps.' : 'Below 10:1, so it is easy to control.'}`,
    }),
    numeric({
      id: 'vertical-screw',
      vars: { m: [2, 5, 8], p: [2e-3, 5e-3, 8e-3], eta: [0.4, 0.9] },
      prompt: (v) => r`A vertical axis lifts ${v.m} kg with a ${v.eta === 0.9 ? 'ball screw' : 'sliding (trapezoidal) screw'} that moves ${v.p * 1000} mm per turn, with an efficiency of ${v.eta * 100} %. It starts upwards with 2 m/s². What **torque** goes into the screw? Ignore the inertia of the screw.`,
      answer: (v) => (v.m * 11.81 * v.p) / (2 * Math.PI * v.eta), unit: 'N·m',
      hint: 'Find the force first: weight plus acceleration. In one turn the work of the torque becomes force times lead.',
      solution: (v) => r`Force: ${v.m} × (9.81 + 2) = ${(v.m * 11.81).toFixed(1)} N.

$T = \dfrac{F\,p}{2\pi\eta}$ = ${(v.m * 11.81).toFixed(1)} × ${v.p} ÷ (2π × ${v.eta}) = **${si((v.m * 11.81 * v.p) / (2 * Math.PI * v.eta), 'N·m')}**.

${v.eta === 0.9 ? 'A ball screw runs backwards easily: without power the load falls, so this axis needs a motor with a brake.' : 'The poor efficiency has one good side: below about 50 % the screw holds the load without power.'}`,
    }),
    numeric({
      id: 'best-gear-ratio',
      vars: { jl: [2000, 5000, 12000, 30000], jm: [10.8, 54, 82] },
      prompt: (v) => r`A pure inertia load of ${v.jl} g·cm² must accelerate as fast as possible. The motor's rotor inertia is ${v.jm} g·cm². Ignore friction and gearbox inertia. What gear ratio is best?`,
      answer: (v) => Math.sqrt(v.jl / v.jm),
      unit: '',
      hint: 'At the best ratio the motor feels a load inertia equal to its own.',
      solution: (v) => r`Set $J_L/N^2 = J_m$, so $N = \sqrt{J_L/J_m}$ = √(${v.jl} ÷ ${v.jm}) = **${Math.sqrt(v.jl / v.jm).toFixed(1)}**.

Now check speed: at a load speed of 300 rpm the motor turns at ${(300 * Math.sqrt(v.jl / v.jm)).toFixed(0)} rpm. ${300 * Math.sqrt(v.jl / v.jm) > 1000 ? 'A stepper has little torque left there, so you would use a servo or a lower ratio.' : 'That is possible even for a stepper.'} The optimum is flat: a ratio 30 % away costs only a few percent of acceleration.`,
    }),
    {
      id: 'motor-sizing-lab', kind: 'lab', lab: 'motor-sizing',
      prompt: 'Choose a motor and a gear ratio for a turntable. Discover why the ratio with the lowest torque can still be wrong, and what forces you to take a larger motor: the peak torque, the heat or the speed.',
    },
    {
      id: 'torque-over-the-move', kind: 'sketch',
      prompt: 'A motor makes a move of three equal parts: speed up, constant speed, brake. Changing its speed takes 45 mN·m, and friction takes 15 mN·m all the time. Draw the **motor torque**. There are two points in each part.',
      x: { label: 'Time', min: 0, max: 0.6, unit: 's' }, y: { label: 'Motor torque', min: -0.06, max: 0.08, unit: 'N·m' },
      handles: [0.05, 0.15, 0.25, 0.35, 0.45, 0.55], target: (t) => 0.015 + (t < 0.2 ? 0.045 : t > 0.4 ? -0.045 : 0), tolerance: 0.006,
      hint: 'Which way does friction push while the axis brakes: does it help the motor or work against it?',
      why: '60 mN·m while it speeds up, 15 mN·m at constant speed, and −30 mN·m while it brakes, because friction does part of the braking. Speeding up is the worst case for the peak. All three parts heat the winding, whatever their sign.',
    },
    numeric({
      id: 'acceleration-torque',
      vars: { n: [5, 10, 20], al: [20, 50] },
      prompt: (v) => r`A robot joint has an inertia of 0.004 kg·m². A motor with a rotor inertia of 82 g·cm² drives it through a ${v.n}:1 gearbox with 90 % efficiency. The joint must accelerate at ${v.al} rad/s². There is no gravity load. What torque does the **motor** need, in N·m?`,
      answer: accelTorque,
      unit: 'N·m',
      hint: 'The motor accelerates N times faster than the joint. It must accelerate its own rotor and the reflected load.',
      solution: (v) => r`Motor acceleration: ${v.al} × ${v.n} = ${v.al * v.n} rad/s².

Reflected load, with losses: 0.004 ÷ (${v.n}² × 0.9) = ${(J_ARM / (v.n ** 2 * 0.9)).toExponential(2)} kg·m². Rotor: 8.2 × 10⁻⁶ kg·m².

$T$ = (${(J_ARM / (v.n ** 2 * 0.9)).toExponential(2)} + 8.2 × 10⁻⁶) × ${v.al * v.n} = **${si(accelTorque(v), 'N·m')}**.

The rotor itself takes ${((JM / (JM + J_ARM / (v.n ** 2 * 0.9))) * 100).toFixed(0)} % of this. As the ratio grows, this share grows, until more gearing makes the axis slower and not faster.`,
    }),
    {
      id: 'when-to-brake', kind: 'code',
      prompt: 'Make the ramp of a stepper axis. `next_speed(v, left)` is called every millisecond. It gets the speed in steps/s and the steps that are left, and returns the new speed. One call changes the speed by `TICK` (20 steps/s), up to the top speed `VMAX` (8000). The acceleration `ACC` is 20 000 steps/s². Brake as soon as the steps that are left are not more than the braking distance. The speed is never negative.',
      prelude: `
#define TICK 20L
#define ACC 20000L
#define VMAX 8000L
long next_speed(long v, long left);
long move(long steps) {
  long v = 0, pos = 0;
  int ms = 0;
  do { v = next_speed(v, steps - pos / 1000); pos += v; ms++; } while (v > 0 && ms < 8000);
  return pos / 1000;
}
`,
      starter: `long next_speed(long v, long left) {
  if (left <= 0) return 0;
  return v + TICK;
}
`,
      tests: [
        { text: 'Start of a long move.', call: 'next_speed(0, 5000)', expect: 20 },
        { text: 'It never goes above the top speed.', call: 'next_speed(7990, 5000)', expect: 8000 },
        { text: 'At 8000 steps/s the braking distance is 1600 steps.', call: 'next_speed(8000, 1600)', expect: 7980 },
        { text: 'One step earlier it still drives on.', call: 'next_speed(8000, 1601)', expect: 8000 },
        { text: 'It ends at 0, not below.', call: 'next_speed(10, 0)', expect: 0 },
        { text: 'A whole move of 6000 steps ends within 5 steps of its target.', call: 'move(6000)', expect: 6000, tolerance: 5 },
        { text: 'A short move that never reaches the top speed.', call: 'move(500)', expect: 500, tolerance: 5 },
      ],
      solution: `long next_speed(long v, long left) {
  if (v * v / (2 * ACC) >= left) {
    v -= TICK;
    return v < 0 ? 0 : v;
  }
  v += TICK;
  return v > VMAX ? VMAX : v;
}
`,
      hint: 'The braking distance is the speed squared divided by twice the acceleration. Compare it with the steps that are left, and limit the result in both cases.',
      why: 'The function needs no plan and no table: at each moment it asks if it can still stop in time. So short moves become triangles by themselves. The numbers must be long, because 8000² does not fit in 16 bits.',
    },
    numeric({
      id: 'rms-torque',
      vars: { dw: [0.3, 0.6, 1.5, 2.1] },
      prompt: (v) => r`Design check. In each cycle a motor gives 60 mN·m for 0.2 s (accelerate), 15 mN·m for 0.5 s (move), 40 mN·m for 0.2 s (brake), and then rests for ${si(v.dw, 's')}. What is the RMS torque, in N·m? Can a maxon RE 25 with 26.3 mN·m of continuous torque do this all day?`,
      answer: (v) => rms(v.dw),
      unit: 'N·m',
      hint: 'Square each torque, multiply by its time, add, divide by the whole cycle including the rest, then take the root.',
      solution: (v) => r`Sum of $T^2 t$: 60² × 0.2 + 15² × 0.5 + 40² × 0.2 = 720 + 112.5 + 320 = 1152.5 (mN·m)²·s.

Cycle: 0.9 + ${v.dw} = ${(0.9 + v.dw).toFixed(1)} s. $T_{rms}$ = √(1152.5 ÷ ${(0.9 + v.dw).toFixed(1)}) = **${si(rms(v.dw), 'N·m')}**.

${rms(v.dw) > 26.3e-3 ? 'This is above 26.3 mN·m, so the winding would slowly overheat. Rest longer, accelerate more gently, or take a bigger motor.' : 'This is below 26.3 mN·m, so it is allowed, but with little margin.'} The simple average of the torques would hide this, because heat follows the square.`,
    }),
    {
      id: 'rms-from-log', kind: 'code',
      prompt: 'A drive has logged the torque of one work cycle. Write `rms(torque, time, n)`: the RMS value of `n` parts, where part `i` had `torque[i]` for `time[i]` seconds. `sqrt` exists. The starter calculates the average and would hide an overload.',
      starter: `float rms(const float *torque, const float *time, int n) {
  float sum = 0, total = 0;
  for (int i = 0; i < n; i++) {
    sum += torque[i] * time[i];
    total += time[i];
  }
  return sum / total;
}
`,
      tests: [
        { text: 'A constant torque is its own RMS value.', setup: 'float t[] = {10, 10}; float d[] = {1, 3};', call: 'rms(t, d, 2)', expect: 10, tolerance: 0.01 },
        { text: 'The cycle with a rest of 0.6 s.', setup: 'float t[] = {60, 15, 40, 0}; float d[] = {0.2, 0.5, 0.2, 0.6};', call: 'rms(t, d, 4)', expect: 27.72, tolerance: 0.05 },
        { text: 'Braking torque is negative, but it heats too.', setup: 'float t[] = {30, -30}; float d[] = {1, 1};', call: 'rms(t, d, 2)', expect: 30, tolerance: 0.01 },
      ],
      solution: `float rms(const float *torque, const float *time, int n) {
  float sum = 0, total = 0;
  for (int i = 0; i < n; i++) {
    sum += torque[i] * torque[i] * time[i];
    total += time[i];
  }
  return sqrt(sum / total);
}
`,
      hint: 'What does heat depend on: torque or its square? And what undoes the square at the end?',
      why: 'The average of 30 and −30 is zero, although the winding gets hot in both parts. The square removes the sign and gives large torques the weight they have for the heat.',
    },
    {
      id: 'brake-resistor', kind: 'circuit',
      prompt: 'A big axis brakes, and its drive (`IM`) pushes **5 A** into the 24 V line. The supply cannot take current back, because of its diode `D1`. A chopper closes `S1` to burn the energy in `RB`, a power resistor for more than 100 W. Choose `RB` so that the line stays between 25 and 30 V while braking: above 30 V parts fail, and below 25 V the supply starts to heat the resistor too.',
      hint: 'While S1 is closed, all the braking current goes through one part.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 24 }, { t: 'D', id: 'D1', a: [0, 0], b: [4, 0], value: 0.7 }, { t: 'W', a: [4, 0], b: [12, 0] },
        { t: 'SW', id: 'S1', a: [8, 0], b: [8, 3], closed: true }, { t: 'R', id: 'RB', a: [8, 3], b: [8, 6], value: 47 },
        { t: 'I', id: 'IM', a: [12, 6], b: [12, 0], value: 5 }, { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [5, 0], name: 'Line' }],
      adjust: [{ id: 'RB', min: 1, max: 100, e12: true }],
      goals: [
        { text: 'Braking with 5 A, S1 closed: line at most 30 V', measure: { v: [12, 0] }, when: { IM: 5, S1: true }, max: 30 },
        { text: 'Braking with 5 A, S1 closed: line at least 25 V', measure: { v: [12, 0] }, when: { IM: 5, S1: true }, min: 25 },
        { text: 'Driving with 5 A, S1 open: line at least 22.5 V', measure: { v: [12, 0] }, when: { IM: -5, S1: false }, min: 22.5 },
      ],
      solution: { RB: 5.6 },
    },
    {
      id: 'size-an-axis', kind: 'build',
      prompt: 'Make a reusable sizing spreadsheet and test it on a real case: a belt axis for a small plotter or 3D printer.',
      steps: [
        'Inputs: carriage mass 1 kg, acceleration 3 m/s², speed 0.3 m/s, friction 2 N, GT2 pulley with 20 teeth (40 mm of travel per turn), motor 17HS19-2004S1 (0.59 N·m holding torque, 82 g·cm²).',
        'Calculate the pulley radius: travel per turn ÷ 2π.',
        'Calculate force, load torque, motor speed in rpm and motor acceleration in rad/s².',
        'Add the torque that the rotor needs for itself. Add a safety factor of 2.',
        'Calculate the reflected inertia of the carriage (mass × radius²) and the inertia ratio.',
        'Find the torque of this motor at your speed in its torque curve. Decide: accept or change something.',
        'Change the acceleration to 10 m/s² and see what limits you.',
      ],
      checks: [
        { ask: 'Pulley radius', unit: 'm', min: 6.3e-3, max: 6.45e-3, low: 'You probably divided by 4π or took half of the radius. Radius = 40 mm ÷ 2π.', high: '12.7 mm is the diameter. The formula travel ÷ 2π already gives the radius.' },
        { ask: 'Total torque with the safety factor of 2, at 3 m/s²', unit: 'N·m', min: 0.069, max: 0.074, low: 'Look for the missing part: friction (2 N), the torque for the rotor (about 4 mN·m) or the factor of 2.', high: 'If it is 1000 times too large, the radius is in millimetres. Otherwise check the rotor inertia: 82 g·cm² = 8.2 × 10⁻⁶ kg·m².' },
        { ask: 'Inertia ratio, carriage to rotor', unit: '', min: 4.7, max: 5.2, low: 'The reflected inertia is mass × radius², with the radius and not the diameter, and with the full mass of 1 kg.', high: 'A ratio near 20 means that you used the diameter in place of the radius.' },
      ],
      expect: 'Radius 6.37 mm. Force 5 N, load torque 31.8 mN·m. Speed 450 rpm. Motor acceleration 471 rad/s², so the rotor needs 3.9 mN·m. Total 35.7 mN·m, or 71 mN·m with the safety factor. Reflected inertia 405 g·cm², ratio 4.9:1. A 0.59 N·m NEMA 17 still has several times this torque at 450 rpm on 24 V, so it is accepted. At 10 m/s² the total is 89 mN·m, or 178 mN·m with the factor: still possible, but now read the torque curve with care. If your torque is 1000 times off, you kept the radius in millimetres.',
    },
    {
      id: 'pick-the-motor', kind: 'choice',
      prompt: 'Design decision. After the gearbox your axis asks for this at the motor, with all margins included: 3000 rpm, peak torque 0.15 N·m, RMS torque 0.04 N·m. All four motors fit the space. Which one do you order?',
      options: [
        { text: 'Continuous 0.05 N·m, peak 0.20 N·m, up to 4000 rpm', correct: true, why: 'All three numbers are covered. The margins are already in the requirement, so a bigger motor would only add weight and rotor inertia.' },
        { text: 'Continuous 0.035 N·m, peak 0.30 N·m, up to 6000 rpm', why: 'The peak and the speed look generous, but the RMS torque is above its continuous torque. The winding slowly overheats, perhaps only after half an hour.' },
        { text: 'Continuous 0.12 N·m, peak 0.14 N·m, up to 4500 rpm', why: 'It would stay cool, but it cannot give 0.15 N·m. The axis falls behind in every acceleration.' },
        { text: 'Continuous 0.08 N·m, peak 0.40 N·m, up to 2500 rpm', why: 'Torque is plentiful, but it never reaches 3000 rpm. A lower gear ratio could save it, but then all torques change and the sizing starts again.' },
      ],
    },
  ],
} satisfies Lesson

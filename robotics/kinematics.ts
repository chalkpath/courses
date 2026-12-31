import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const rad = (deg: number) => (deg * Math.PI) / 180
const cos = (deg: number) => Math.cos(rad(deg))
const sin = (deg: number) => Math.sin(rad(deg))
const f = (x: number) => x.toFixed(3)

const elbowCos = (v: { x: number; y: number }) => (v.x ** 2 + v.y ** 2 - 0.13) / 0.12
const elbow = (v: { x: number; y: number }) => (Math.acos(elbowCos(v)) * 180) / Math.PI
const reach = (deg: number) => Math.sqrt(0.13 + 0.12 * cos(deg))
const elbowSpeed = (v: { q2: number; speed: number }) => (reach(v.q2) * v.speed) / (0.06 * sin(v.q2))

export default {
  id: 'kinematics',
  title: 'Robot kinematics',
  goal: 'After this you can find where a two-link arm points, which joint angles reach a target, and how joint speeds and torques relate to the tip.',
  videos: [
    { id: 'mO7JJxaVtkE', focus: 'Forward kinematics: multiply one transformation matrix per joint to get the gripper position.' },
    { id: '1-FJhmey7vk', focus: 'Inverse kinematics: start from the target, solve for the angles, and see why two answers appear.' },
    { id: 'Wud3aCXiSm8', focus: 'The Jacobian matrix turns joint speeds into tip speed.' },
    { id: '6tj8QLF69Ok', focus: 'The same Jacobian also turns tip forces into joint torques, and shows where the arm becomes singular.', optional: true },
    { id: 'lD2HQcxeNoA', focus: 'A real six-axis robot shown at its wrist, elbow and shoulder singularities.', optional: true },
  ],
  notes: r`
**Kinematics connects joint angles with tip position, without asking about forces.** Flat arm with two links: $L_1$, $L_2$ are lengths in metres. $\theta_1$ is measured from the x axis, $\theta_2$ from the line of link 1.

**Forward** (angles to position):

$$x = L_1\cos\theta_1 + L_2\cos(\theta_1+\theta_2) \qquad y = L_1\sin\theta_1 + L_2\sin(\theta_1+\theta_2)$$

**Inverse** (position to angles):

$$\cos\theta_2 = \frac{x^2+y^2-L_1^2-L_2^2}{2L_1L_2}$$

$$\theta_1 = \text{atan2}(y,x) - \text{atan2}(L_2\sin\theta_2,\; L_1+L_2\cos\theta_2)$$

$+\theta_2$ and $-\theta_2$ both work: elbow on one side or the other. If $\cos\theta_2$ is outside −1 to 1, the target cannot be reached.

**Jacobian** (joint speeds in rad/s to tip speed in m/s), with $s_1=\sin\theta_1$, $c_{12}=\cos(\theta_1+\theta_2)$ and so on:

$$\begin{bmatrix}\dot x\\ \dot y\end{bmatrix} = \begin{bmatrix}-L_1s_1-L_2s_{12} & -L_2s_{12}\\ L_1c_1+L_2c_{12} & L_2c_{12}\end{bmatrix}\begin{bmatrix}\dot\theta_1\\ \dot\theta_2\end{bmatrix}$$

Its determinant is $L_1L_2\sin\theta_2$. It is zero when the arm is straight: a **singularity**. Near it, a small tip speed can need huge joint speeds. Static torques use the same matrix: $\tau = J^TF$, with tip force $F$ in newtons.

**Example:** $L_1$ = 0.3 m, $L_2$ = 0.2 m, 30° and 45° give x = 0.260 + 0.052 = 0.312 m, y = 0.150 + 0.193 = 0.343 m.

**Common mistake:** degrees in a sin() that wants radians.
`,
  exercises: [
    numeric({
      id: 'forward-x', reps: 3,
      vars: { l1: [0.25, 0.3], l2: [0.15, 0.2], q1: [20, 40, 60], q2: [35, 45, -30] },
      prompt: (v) => r`A two-link arm has $L_1$ = ${si(v.l1, 'm')} and $L_2$ = ${si(v.l2, 'm')}. The joints are at $\theta_1$ = ${v.q1}° and $\theta_2$ = ${v.q2}° (measured from link 1). What is the **x position** of the tip?`,
      hint: 'What angle does link 2 make with the x axis?',
      answer: (v) => v.l1 * cos(v.q1) + v.l2 * cos(v.q1 + v.q2),
      unit: 'm',
      solution: (v) => r`Link 2 points at ${v.q1}° + (${v.q2}°) = ${v.q1 + v.q2}° from the x axis.

x = ${v.l1} × cos ${v.q1}° + ${v.l2} × cos ${v.q1 + v.q2}°

x = ${f(v.l1 * cos(v.q1))} + (${f(v.l2 * cos(v.q1 + v.q2))}) = **${si(v.l1 * cos(v.q1) + v.l2 * cos(v.q1 + v.q2), 'm')}**`,
    }),
    {
      id: 'forward-in-c', kind: 'code',
      prompt: r`Write ${'`forward(d1, d2)`'}: it gets the two joint angles in **degrees** and stores the tip position in the variables ${'`x`'} and ${'`y`'}, in metres. ${'`L1`'} (0.3), ${'`L2`'} (0.2), ${'`PI`'}, ${'`sin`'} and ${'`cos`'} exist. The angle of joint 2 is measured from link 1.`,
      prelude: `
#define L1 0.3f
#define L2 0.2f
#define PI 3.14159265f
float x, y;
`,
      starter: `void forward(float d1, float d2) {
  x = L1 * cos(d1) + L2 * cos(d2);
  y = L1 * sin(d1) + L2 * sin(d2);
}
`,
      tests: [
        { text: 'Both joints at 0: the arm is straight along x.', setup: 'forward(0, 0);', call: 'x', expect: 0.5, tolerance: 0.0005 },
        { text: '30° and 45°, x.', setup: 'forward(30, 45);', call: 'x', expect: 0.3116, tolerance: 0.0005 },
        { text: '30° and 45°, y.', setup: 'forward(30, 45);', call: 'y', expect: 0.3432, tolerance: 0.0005 },
        { text: 'Shoulder up, elbow bent back by 90°.', setup: 'forward(90, -90);', call: 'x', expect: 0.2, tolerance: 0.0005 },
      ],
      solution: `void forward(float d1, float d2) {
  float a = d1 * PI / 180;
  float b = (d1 + d2) * PI / 180;
  x = L1 * cos(a) + L2 * cos(b);
  y = L1 * sin(a) + L2 * sin(b);
}
`,
      hint: 'Two mistakes: the unit that sin and cos expect, and the direction of link 2 seen from the x axis.',
      why: 'The first test passes even with both mistakes, because sin 0 and cos 0 are the same in every unit. Always test a pose where all angles are different from zero.',
    },
    numeric({
      id: 'elbow-angle',
      vars: { x: [0.3, 0.33, 0.36], y: [0.1, 0.15, 0.22] },
      prompt: (v) => r`An arm with $L_1$ = 0.3 m and $L_2$ = 0.2 m must reach x = ${v.x} m, y = ${v.y} m. Find the **elbow angle** $\theta_2$ in degrees. Give the positive solution.`,
      hint: 'Only the distance from shoulder to target matters for the elbow.',
      answer: elbow,
      unit: '°',
      solution: (v) => r`Distance squared: ${v.x}² + ${v.y}² = ${(v.x ** 2 + v.y ** 2).toFixed(4)} m².

cos θ₂ = (${(v.x ** 2 + v.y ** 2).toFixed(4)} − 0.09 − 0.04) ÷ (2 × 0.3 × 0.2) = ${elbowCos(v).toFixed(4)}

θ₂ = **${elbow(v).toFixed(1)}°**. The other solution is −${elbow(v).toFixed(1)}°, with a different shoulder angle.`,
    }),
    {
      id: 'arm-lab', kind: 'lab', lab: 'arm',
      prompt: 'Move the joints and watch the tip. Discover how two different poses can reach the same point, where the reach ends, and what happens to the arm when it becomes straight.',
    },
    {
      id: 'inverse-in-c', kind: 'code',
      prompt: r`Write ${'`inverse(x, y)`'}: it stores the joint angles in radians in ${'`q1`'} and ${'`q2`'} (positive elbow) and returns true. If the target is too far away **or too close**, it returns false and leaves both angles as they were. ${'`L1`'} (0.3), ${'`L2`'} (0.2), ${'`acos`'}, ${'`atan2`'}, ${'`sin`'}, ${'`cos`'} exist. ${'`miss(x, y)`'} calls your function and gives the distance in mm between the target and the tip.`,
      prelude: `
#define L1 0.3f
#define L2 0.2f
float q1 = 0, q2 = 0;
bool inverse(float x, float y);
float miss(float x, float y) {
  if (!inverse(x, y)) return 1000;
  float dx = L1 * cos(q1) + L2 * cos(q1 + q2) - x;
  float dy = L1 * sin(q1) + L2 * sin(q1 + q2) - y;
  return 1000 * sqrt(dx * dx + dy * dy);
}
`,
      starter: `bool inverse(float x, float y) {
  float c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  q2 = acos(c2);
  q1 = atan2(y, x);
  return true;
}
`,
      tests: [
        { text: 'The tip comes to (0.35, 0.20).', call: 'miss(0.35, 0.20)', expect: 0, tolerance: 0.1 },
        { text: 'A target on the left side.', call: 'miss(-0.2, 0.3)', expect: 0, tolerance: 0.1 },
        { text: 'The elbow angle is the positive one.', setup: 'inverse(0.35, 0.20);', call: 'q2', expect: 1.2965, tolerance: 0.001 },
        { text: '0.54 m away: out of reach.', call: 'inverse(0.45, 0.30)', expect: 0 },
        { text: '0.05 m away: too close, because the links have different lengths.', call: 'inverse(0.05, 0)', expect: 0 },
        { text: 'An unreachable target does not move the arm.', setup: 'q1 = 1; q2 = 1;\ninverse(0.6, 0);', call: 'q1 + q2', expect: 2, tolerance: 0.001 },
      ],
      solution: `bool inverse(float x, float y) {
  float c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  if (c2 > 1 || c2 < -1) return false;
  q2 = acos(c2);
  q1 = atan2(y, x) - atan2(L2 * sin(q2), L1 + L2 * cos(q2));
  return true;
}
`,
      hint: 'The cosine tells you if the target can be reached. For the shoulder, the notes subtract a second angle.',
      why: 'acos of a number outside −1 to 1 gives "not a number", and this value would travel through your code to the servos. The check must come before anything is stored. Checking inverse with forward is the cheapest good test for robot code.',
    },
    numeric({
      id: 'tip-speed',
      vars: { q2: [30, 45], w1: [0.5, 1], w2: [0.8, -0.8] },
      prompt: (v) => r`Arm: $L_1$ = 0.3 m, $L_2$ = 0.2 m, now at $\theta_1$ = 30°, $\theta_2$ = ${v.q2}°. The joints turn at $\dot\theta_1$ = ${v.w1} rad/s and $\dot\theta_2$ = ${v.w2} rad/s. What is the **vertical tip speed** $\dot y$ (up is positive)?`,
      hint: 'Use the second row of the Jacobian.',
      answer: (v) => (0.3 * cos(30) + 0.2 * cos(30 + v.q2)) * v.w1 + 0.2 * cos(30 + v.q2) * v.w2,
      unit: 'm/s',
      solution: (v) => {
        const b = 0.2 * cos(30 + v.q2)
        const a = 0.3 * cos(30) + b
        return r`Second row of J:

First entry: 0.3 × cos 30° + 0.2 × cos ${30 + v.q2}° = ${a.toFixed(4)} m.

Second entry: 0.2 × cos ${30 + v.q2}° = ${b.toFixed(4)} m.

$\dot y$ = ${a.toFixed(4)} × ${v.w1} + ${b.toFixed(4)} × (${v.w2}) = **${si(a * v.w1 + b * v.w2, 'm/s')}**`
      },
    }),
    numeric({
      id: 'torque-from-push',
      vars: { q1: [0, 30], q2: [45, 60, 90], f: [5, 10, 20] },
      prompt: (v) => r`The arm (0.3 m and 0.2 m) lies flat on a table, so gravity does not matter. It stands at $\theta_1$ = ${v.q1}°, $\theta_2$ = ${v.q2}° and presses with ${v.f} N in the **x direction** against a part. How large is the torque in the **shoulder**, without its sign?`,
      hint: r`In $\tau = J^TF$ the first row is the first **column** of the Jacobian. With a force along x only one entry is left. What length is it?`,
      answer: (v) => v.f * (0.3 * sin(v.q1) + 0.2 * sin(v.q1 + v.q2)),
      unit: 'N·m',
      solution: (v) => r`First column, first entry: $-(L_1 s_1 + L_2 s_{12})$ = −(0.3 × ${f(sin(v.q1))} + 0.2 × ${f(sin(v.q1 + v.q2))}) = −${f(0.3 * sin(v.q1) + 0.2 * sin(v.q1 + v.q2))} m. This is just the height $y$ of the tip.

Torque: ${f(0.3 * sin(v.q1) + 0.2 * sin(v.q1 + v.q2))} m × ${v.f} N = **${si(v.f * (0.3 * sin(v.q1) + 0.2 * sin(v.q1 + v.q2)), 'N·m')}**.

The arm is strongest in a direction where the line of the force passes close to the joint.`,
    }),
    {
      id: 'arm-in-python', kind: 'build',
      prompt: `Write the arm in Python and test it against itself. This is how you check real robot code: inverse, then forward, must return the target.

\`\`\`python
from math import acos, atan2, cos, sin, degrees

L1, L2 = 0.3, 0.2

def forward(q1, q2):
    return (L1 * cos(q1) + L2 * cos(q1 + q2),
            L1 * sin(q1) + L2 * sin(q1 + q2))

def inverse(x, y, side=1):
    c2 = (x*x + y*y - L1*L1 - L2*L2) / (2 * L1 * L2)
    if abs(c2) > 1:
        raise ValueError('target out of reach')
    q2 = side * acos(c2)
    q1 = atan2(y, x) - atan2(L2 * sin(q2), L1 + L2 * cos(q2))
    return q1, q2

for side in (1, -1):
    q = inverse(0.35, 0.20, side)
    print([round(degrees(a), 1) for a in q], forward(*q))
\`\`\``,
      steps: [
        'Run the code. Compare both printed positions with the target.',
        'Ask for the point (0.45, 0.30). Predict the result first from the distance to the shoulder.',
        'Check one Jacobian entry by experiment: start at 30° and 45° (in radians), add 0.001 rad to `q1` only, and divide the change of y by 0.001.',
        'Optional: print 50 points on a straight line from (0.2, 0.2) to (0.4, 0.2) and plot both angles in a spreadsheet.',
      ],
      checks: [
        { ask: 'Positive elbow angle for the target (0.35, 0.20), in degrees', unit: '°', min: 74, max: 74.6, low: 'About 1.3 means radians. The first line has degrees(a) for the output.', high: 'Check L1 = 0.3 and L2 = 0.2 and the sign of L1*L1 and L2*L2 in c2.' },
        { ask: 'Distance of the point (0.45, 0.30) from the shoulder', unit: 'm', min: 0.535, max: 0.546, low: 'Use Pythagoras: the root of x² + y².', high: 'Do not add x and y. The distance is the root of the sum of the squares.' },
        { ask: 'Jacobian entry from the experiment: change of y ÷ 0.001', unit: 'm', min: 0.308, max: 0.314, low: '0.052 means that you moved q2. Add the small step to q1 only.', high: 'Check that you converted 30° and 45° to radians and that you divided by 0.001.' },
      ],
      expect: 'The two poses are about [1.2°, 74.3°] and [58.3°, −74.3°], and both give (0.35, 0.20). The second target is 0.541 m away, more than 0.5 m, so you get "target out of reach". The Jacobian test gives about 0.311, equal to L1·cos 30° + L2·cos 75°. If forward does not return the target, look for degrees used as radians or a wrong sign on `q2`.',
    },
    {
      id: 'elbow-speed-sketch', kind: 'sketch',
      prompt: r`The tip of the same arm is pulled straight towards the shoulder with a constant 0.1 m/s. The elbow speed is $\dot\theta_2 = \dfrac{d \times 0.1}{0.06\,\sin\theta_2}$, where the distance $d$ is 0.5 m for the straight arm and 0.36 m at 90°. Draw the elbow speed against the elbow angle.`,
      x: { label: 'Elbow angle (0° = straight)', min: 0, max: 90, unit: '°' }, y: { label: 'Elbow speed', min: 0, max: 11, unit: 'rad/s' },
      handles: [5, 10, 15, 20, 30, 45, 90], target: (deg) => (reach(deg) * 0.1) / (0.06 * sin(deg)), tolerance: 0.55,
      hint: 'Calculate the two ends first: 5° and 90°. Which part of the formula changes a lot between them?',
      why: 'At 90° the elbow turns at 0.6 rad/s. At 5° it needs 9.6 rad/s for the same tip speed, 16 times more, and at 0° no speed is enough. A robot controller slows the whole path down there or refuses it.',
    },
    {
      id: 'elbow-flips', kind: 'choice',
      prompt: 'A program sends a list of close points on a smooth curve to your inverse kinematics. In the middle of the curve the real arm suddenly swings its elbow to the other side at full speed. The points are correct, and every point is reached. What is the cause?',
      options: [
        { text: 'The code picks one of the two solutions freshly for each point', correct: true, why: 'Both elbow sides reach the point. If the choice depends on something like the smaller shoulder angle, it can change between two neighbours. Take the solution that is closest to the present joint angles.' },
        { text: 'The curve passes a point outside the reach of the arm', why: 'Then the solver would find no angles at all, and the point would not be reached. Here every point is reached.' },
        { text: 'The forward kinematics uses degrees and the inverse uses radians', why: 'With such an error no point would be right. A single jump in a correct path needs another explanation.' },
        { text: 'The motors are too weak to hold the elbow at this point', why: 'A weak motor lags behind or sags. It does not move at full speed to the exact mirror position.' },
      ],
    },
    numeric({
      id: 'near-singular',
      vars: { q2: [5, 10, 40], speed: [0.1, 0.2] },
      prompt: (v) => r`The same arm (0.3 m and 0.2 m) stands at $\theta_2$ = ${v.q2}°, where 0° is a straight arm. The tip must be pulled straight towards the shoulder at ${si(v.speed, 'm/s')}. The shoulder distance is $d$, with $d^2 = 0.13 + 0.12\cos\theta_2$ in m². Taking the slope of this gives $\dot d = -0.06\,\sin\theta_2\,\dot\theta_2 / d$. How fast must the **elbow** turn, as a positive number in rad/s?`,
      hint: 'Calculate the distance first, then solve the slope formula for the elbow speed.',
      answer: elbowSpeed,
      unit: 'rad/s',
      solution: (v) => r`Distance: d = √(0.13 + 0.12 × cos ${v.q2}°) = ${reach(v.q2).toFixed(4)} m.

Elbow speed = d × speed ÷ (0.06 × sin ${v.q2}°)

= ${reach(v.q2).toFixed(4)} × ${v.speed} ÷ ${(0.06 * sin(v.q2)).toFixed(5)} = **${si(elbowSpeed(v), 'rad/s')}** (${((elbowSpeed(v) * 30) / Math.PI).toFixed(0)} rpm)

At 40° the same move at 0.1 m/s needs only 1.22 rad/s. Keep straight-line paths away from the straight arm.`,
    }),
    numeric({
      id: 'shoulder-motor',
      vars: { load: [0.2, 0.5, 1], motor: [0.3, 0.5] },
      prompt: (v) => r`Choose the shoulder gearmotor. The arm (0.3 m and 0.2 m) works in a vertical plane. The elbow motor has mass ${si(v.motor * 1000, 'g')} and sits at the end of link 1. Gripper and part together are ${si(v.load * 1000, 'g')} at the tip. The links are light, so ignore them. Use g = 9.81 m/s² and a safety factor of 2. What **continuous torque rating** must the gearmotor have at least?`,
      hint: 'In which pose is the distance from the shoulder to each weight largest?',
      answer: (v) => 2 * 9.81 * (v.motor * 0.3 + v.load * 0.5),
      unit: 'Nm',
      solution: (v) => r`The worst pose is the arm straight and horizontal. Then the lever arms are 0.3 m and 0.5 m.

Elbow motor: ${v.motor} kg × 9.81 × 0.3 m = ${(v.motor * 9.81 * 0.3).toFixed(3)} Nm.

Gripper and part: ${v.load} kg × 9.81 × 0.5 m = ${(v.load * 9.81 * 0.5).toFixed(3)} Nm.

Sum × 2 = **${si(2 * 9.81 * (v.motor * 0.3 + v.load * 0.5), 'Nm')}**

Choose the next larger gearmotor by its *continuous* torque. Hobby servo adverts give *stall* torque, which it can hold only for a moment.`,
    }),
  ],
} satisfies Lesson

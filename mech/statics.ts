import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const rad = (deg: number) => deg * Math.PI / 180

export default {
  id: 'statics',
  title: 'Forces, moments and free-body diagrams',
  goal: 'After this you can draw every force on a part at rest and calculate what its supports, joints or motors must hold.',
  videos: [
    { id: 'nDis6HbXxjg', focus: 'How to isolate one object and draw only the forces that act on it.' },
    { id: 'ZaScOeizfPw', focus: 'How to calculate a moment in two dimensions, with the short scalar method and with vectors.' },
    { id: 'bPbQeptNxEo', focus: 'A worked example of the reaction forces at the supports of a loaded structure.' },
    { id: 'jQDEOwrR4UU', focus: 'More solved equilibrium examples in two dimensions.', optional: true },
    { id: '52R61aSWHg0', focus: 'Free-body diagrams with tension, friction and slopes.', optional: true },
  ],
  notes: r`
**If a part does not accelerate, all forces on it add up to zero, and so do all moments.** It is Kirchhoff's current law for mechanics.

- **Force** $F$, in newtons (N). Weight is $F = mg$, with $m$ in kg and $g$ = 9.81 m/s². One kilogram weighs about 10 N.
- **Moment** or **torque** $M = F\,d$, in Nm. $d$ is the *perpendicular* distance (m) from the turning point to the line of the force.

$$\sum F_x = 0 \qquad \sum F_y = 0 \qquad \sum M = 0$$

### Free-body diagram (FBD)
Cut the part free from everything it touches. At each cut, draw the force that the other object puts **on this part**.

~~~text
     RA              P        RB
     ^               |        ^
     |               v        |
     A------- a -----+--------B
     |<---------- L --------->|
~~~

Take moments about A: $R_B L = P a$. Then $R_A = P - R_B$. Choosing A as the turning point removes the unknown $R_A$.

### Inside the beam
Cut it at $x$ and keep the left piece. The **shear force** $V$ is the sum of the forces on that piece, and the **bending moment** $M$ is the sum of their moments about the cut. The beam breaks where $M$ is largest.

### Supports and friction
A roller or a flat surface only pushes at 90°. A pin holds in two directions. A fixed joint (welded, or two or more bolts) also holds a moment.

Friction can resist sliding up to $F_f = \mu N$, where $N$ is the force pressing the surfaces together (N) and $\mu$ has no unit. Rubber on metal is about 0.5 to 0.8, plastic on metal about 0.2 to 0.3.

**Common mistake:** drawing forces that the part puts on *other* objects. They belong in another diagram.
`,
  exercises: [
    {
      id: 'forces-on-slope', kind: 'choice',
      prompt: 'A box rests without moving on a sloping ramp. Choose every force that belongs on the free-body diagram of the box.',
      options: [
        { text: 'Its weight, pointing straight down', correct: true, why: 'Gravity always pulls vertically, whatever the slope.' },
        { text: 'The normal force, at 90° to the ramp', correct: true, why: 'The ramp pushes on the box, always perpendicular to its surface.' },
        { text: 'Friction from the ramp, pointing up the slope', correct: true, why: 'Without it the box would slide down. Friction acts against the motion that would happen.' },
        { text: 'A sliding force, pointing down the slope', why: 'This is only one component of the weight. Drawing both counts it twice.' },
        { text: 'The push of the box, into the ramp surface', why: 'This force acts on the ramp, so it belongs on the diagram of the ramp.' },
      ],
    },
    numeric({
      id: 'moment-angle', reps: 3,
      vars: { f: [50, 80, 120], l: [0.15, 0.25], deg: [30, 60, 90] },
      prompt: (v) => r`You pull at the end of a ${v.l} m wrench with ${v.f} N. Your pull makes an angle of ${v.deg}° with the wrench. What moment turns the bolt?`,
      hint: 'Only the part of the force at 90° to the wrench turns the bolt.',
      answer: (v) => v.f * v.l * Math.sin(rad(v.deg)), unit: 'Nm',
      solution: (v) => r`Part of the force at 90° to the wrench: ${v.f} × sin(${v.deg}°) = ${(v.f * Math.sin(rad(v.deg))).toFixed(1)} N.

Moment: ${(v.f * Math.sin(rad(v.deg))).toFixed(1)} N × ${v.l} m = **${si(v.f * v.l * Math.sin(rad(v.deg)), 'Nm')}**. ${v.deg === 90 ? 'At 90° you get the most from your pull.' : `At 90° the same pull would give ${si(v.f * v.l, 'Nm')}.`}`,
    }),
    {
      id: 'fbd-steps', kind: 'order',
      prompt: 'You must find the force in one bolt of a motor bracket. Put the work in order.',
      steps: [
        'Decide which single part you will isolate',
        'Remove its surroundings and replace each contact with a force or moment',
        'Add the weight and the known loads with their distances',
        'Take moments about the point where most unknown forces act',
        'Use the sum of forces to find what is still unknown',
        'Check the result with moments about a different point',
      ],
      why: 'The choice of the part comes first, because it decides which forces are external. Taking moments where the unknowns act removes them from the equation. The last step is a free test of your arithmetic.',
    },
    {
      id: 'lab-free-body', kind: 'lab', lab: 'free-body',
      prompt: 'Set the forces by hand until the part stays at rest. Find out why "the forces add up to zero" is not enough, and when a support has to pull instead of push.',
    },
    numeric({
      id: 'shelf-reactions', reps: 3,
      vars: { p: [50, 80, 120, 200], a: [0.2, 0.3, 0.5] },
      prompt: (v) => r`A light 0.8 m rail rests on support A at its left end and support B at its right end. A ${v.p} N gearbox sits ${v.a} m from A. What force does support B carry?`,
      hint: 'Take moments about A. The force at A then has no lever arm.',
      answer: (v) => v.p * v.a / 0.8, unit: 'N',
      solution: (v) => r`Moments about A: $R_B$ × 0.8 = ${v.p} × ${v.a} = ${+(v.p * v.a).toFixed(2)} Nm.

$R_B$ = ${+(v.p * v.a).toFixed(2)} / 0.8 = **${+(v.p * v.a / 0.8).toFixed(2)} N**.

Check: A carries ${v.p} − ${+(v.p * v.a / 0.8).toFixed(2)} = ${+(v.p - v.p * v.a / 0.8).toFixed(2)} N. ${v.a < 0.4 ? 'The load is nearer to A, so A carries more. Good.' : 'The load is nearer to B, so B carries more. Good.'}`,
    }),
    {
      id: 'build-balance', kind: 'build',
      prompt: 'Weigh an object with a ruler and coins, using only moments.',
      steps: [
        'Balance an empty 30 cm ruler across a round pencil. Mark that point: it is the centre of mass, usually near 15 cm.',
        'Put one coin 12 cm from the pencil on one side. Predict where a stack of two equal coins must sit on the other side. Test it and note the distance.',
        'Look up the mass of your coin. Put an object of unknown mass 5 cm from the pencil and move coins on the other side until it balances.',
        'Calculate the mass from the two moments, then compare with a kitchen scale. Note the difference in percent.',
      ],
      checks: [
        { ask: 'Distance of the two coins from the pencil', unit: 'm', min: 0.055, max: 0.065, low: 'Measure to the centre of the coins, not to their edge. Check that the empty ruler balances at the pencil.', high: 'Measure to the centre of the coins, not to their edge. Check that the two coins are really equal to the first one.' },
        { ask: 'Difference between your calculated mass and the kitchen scale, in percent, without a sign', unit: '%', min: 0, max: 12, low: 'Enter the size of the difference, without a minus sign.', high: 'Use distances from the pencil, not from the end of the ruler. Look up the exact mass of your coin again, and move the object to a place where the coins sit further out.' },
      ],
      expect: 'Two coins balance one coin at 6 cm, within about 3 mm. Your calculated mass should agree with the kitchen scale within 5 to 10 %. The weight of the ruler does not matter, because you support it at its own centre of mass: it has no lever arm.',
    },
    {
      id: 'support-types', kind: 'match',
      prompt: 'You cut a part free from its surroundings. What do you draw at each place?',
      pairs: [
        ['It rests on a roller on a flat rail', 'One push, at 90° to the rail'],
        ['It hangs on a rope', 'One pull, along the rope'],
        ['It turns freely on a hinge pin', 'Two force components, no moment'],
        ['It is welded to the frame', 'Two force components and a moment'],
      ],
      why: 'Ask what each connection can prevent. A roller stops movement in one direction only. A pin stops two directions but lets the part turn. A weld stops everything. A rope can pull but never push. In two dimensions you have three equations, so three unknowns are the most you can solve.',
    },
    {
      id: 'sketch-shear', kind: 'sketch',
      prompt: 'A light beam of 1 m rests on A (left end) and B (right end). A load of 100 N stands 0.3 m from A. Cut the beam at $x$ and keep the left piece. The **shear force** $V$ is the sum of the forces on that piece, up is positive. Draw $V$ along the beam.',
      x: { label: 'Distance from A', min: 0, max: 1, unit: 'm' }, y: { label: 'Shear force V', min: -100, max: 100, unit: 'N' },
      handles: [0.05, 0.25, 0.35, 0.65, 0.95],
      target: (x) => (x < 0.3 ? 70 : -30), tolerance: 9,
      hint: 'Find the force at A first. What is on the left piece when you cut before the load? And after it?',
      why: 'A carries 70 N and B carries 30 N. Left of the load only the 70 N act on the piece. Right of it, 70 − 100 = −30 N. The shear force is constant between forces and jumps by the load where the load stands.',
    },
    {
      id: 'sketch-moment', kind: 'sketch',
      prompt: 'The same beam: 1 m long, 100 N at 0.3 m from A. The **bending moment** $M$ at the cut is what the beam must hold inside so that the left piece does not turn. Draw $M$ along the beam.',
      x: { label: 'Distance from A', min: 0, max: 1, unit: 'm' }, y: { label: 'Bending moment M', min: 0, max: 30, unit: 'Nm' },
      handles: [0, 0.15, 0.3, 0.5, 0.75, 1],
      target: (x) => (x < 0.3 ? 70 * x : 30 * (1 - x)), tolerance: 1.6,
      hint: 'Left of the load, only the force at A turns the piece about the cut. Its lever arm is x. What is M at a free, simply resting end?',
      why: 'The moment grows by 70 Nm per metre up to 21 Nm under the load, then it falls by 30 Nm per metre to zero at B. The slope of $M$ is the shear force. The beam breaks where $M$ is largest, so that is where you check the stress.',
    },
    {
      id: 'build-reactions', kind: 'build',
      prompt: 'Measure a support force with a kitchen scale and compare it with your calculation.',
      steps: [
        'Lay two pencils parallel, exactly 24 cm apart: pencil A on a book, pencil B on a kitchen scale. Adjust the book until both have the same height.',
        'Lay a 30 cm ruler across both pencils. Set the scale to zero.',
        'Weigh an object of about 200 g (for example a full glass jar or a stack of coins). Note its mass.',
        'Predict what the scale shows when the object stands 6 cm from A. Test it. Divide the reading by the mass of the object.',
        'Predict and test 12 cm and 18 cm from A.',
        'Let the end of the ruler stick out 5 cm past B. Put the object on that end while you hold the ruler down at A with one finger. Note the reading.',
      ],
      checks: [
        { ask: 'Reading divided by the mass, with the object 6 cm from A', unit: '', min: 0.21, max: 0.29, low: 'Measure from pencil A to the centre of the object. Pencil A must not be lower than B, and the scale must be set to zero with the ruler in place.', high: 'About 0.75: you measured the 6 cm from B. Otherwise check the distance to the centre of the object, and that the pencils are 24 cm apart.' },
        { ask: 'Reading divided by the mass, with the object 12 cm from A', unit: '', min: 0.46, max: 0.54, low: 'The object is too close to A, or the ruler touches the book.', high: 'The object is too close to B, or the ruler presses on the scale in a second place.' },
        {
          ask: 'With the object 5 cm past B, the scale shows more than the mass of the object. Why?',
          options: [
            { text: 'Your finger pushes down at A, and B carries the object and your push', correct: true, why: 'Moments about B: the object at 5 cm is balanced by a push of 5/24 of its weight at A. B carries the sum, about 1.21 times the object.' },
            { text: 'The object is heavier on the outside, because its lever is longer', why: 'The weight does not change with the place. Only its moment does.' },
            { text: 'The scale is wrong, because no support can carry more than the load', why: 'It can, when another force pushes down as well. That is why the bolts next to an overhanging load are so important.' },
          ],
        },
      ],
      expect: 'The scale carries $a/24$ of the load, with $a$ in cm from A: 25 %, 50 % and 75 %. Past the support it carries more than the load. You have just measured the reaction forces that you calculate for every shaft and every bracket.',
    },
    numeric({
      id: 'overhang-reaction',
      vars: { p: [60, 100, 150], c: [0.1, 0.15, 0.3], l: [0.3, 0.4] },
      prompt: (v) => r`A motor shaft has bearings A and B, ${v.l} m apart. A belt pulls down on the shaft with ${v.p} N, ${v.c} m **outside** of bearing B. What force does bearing A put on the shaft? Up is positive, so use a minus sign if A pulls down.`,
      hint: 'Take moments about B. On which side of B does the belt pull, and on which side is A?',
      answer: (v) => -v.p * v.c / v.l, unit: 'N',
      solution: (v) => r`Moments about B: the belt gives ${v.p} × ${v.c} = ${+(v.p * v.c).toFixed(2)} Nm. A must give the same in the other direction, with a lever arm of ${v.l} m.

$R_A$ = −${+(v.p * v.c).toFixed(2)} / ${v.l} = **${(-v.p * v.c / v.l).toFixed(1)} N**. It pulls the shaft down.

B carries both: ${v.p} + ${(v.p * v.c / v.l).toFixed(1)} = ${(v.p + v.p * v.c / v.l).toFixed(1)} N. Keep pulleys close to the bearing.`,
    }),
    {
      id: 'sketch-arm-angle', kind: 'sketch',
      prompt: 'A light robot arm of 0.5 m holds 1 kg at its end. The shoulder moves it from straight down (−90°) through horizontal (0°) to straight up (+90°). Draw the torque that the shoulder must hold.',
      x: { label: 'Angle of the arm (°)', min: -90, max: 90 }, y: { label: 'Holding torque', min: 0, max: 6, unit: 'Nm' },
      handles: [-90, -60, -30, 0, 30, 60, 90],
      target: (a) => 9.81 * 0.5 * Math.cos(rad(a)), tolerance: 0.35,
      hint: 'The lever arm is the horizontal distance between the shoulder and the weight. How long is it when the arm hangs straight down?',
      why: 'Horizontal is the worst case: 9.81 N × 0.5 m = 4.9 Nm. At ±60° half of it remains, and at the two ends the weight pulls through the joint and needs no torque. Size the motor for the horizontal arm.',
    },
    numeric({
      id: 'arm-holding-torque',
      vars: { m: [0.2, 0.5, 1], l: [0.2, 0.3], a: [0.1, 0.2] },
      prompt: (v) => r`A horizontal robot arm is ${si(v.l, 'm')} long. The arm itself has a mass of ${v.a} kg, spread evenly, and it holds a ${v.m} kg object at the end. What torque must the shoulder motor supply just to hold still?`,
      hint: 'The weight of an even bar acts at its middle.',
      answer: (v) => 9.81 * (v.m * v.l + v.a * v.l / 2), unit: 'Nm',
      solution: (v) => r`Object: ${v.m} × 9.81 × ${v.l} = ${(v.m * 9.81 * v.l).toFixed(3)} Nm.

Arm, acting at ${v.l / 2} m: ${v.a} × 9.81 × ${v.l / 2} = ${(v.a * 9.81 * v.l / 2).toFixed(3)} Nm.

Sum: **${si(9.81 * (v.m * v.l + v.a * v.l / 2), 'Nm')}**. A motor for this joint needs roughly twice that, because it must also accelerate the arm.`,
    }),
    {
      id: 'sketch-arm-moment', kind: 'sketch',
      prompt: 'A horizontal arm of 0.3 m is fixed in a wall at its left end. It carries 10 N in the middle (a motor) and 10 N at the free end (a gripper). Draw the size of the bending moment along the arm.',
      x: { label: 'Distance from the wall', min: 0, max: 0.3, unit: 'm' }, y: { label: 'Bending moment', min: 0, max: 6, unit: 'Nm' },
      handles: [0, 0.075, 0.15, 0.225, 0.3],
      target: (x) => 10 * (0.3 - x) + 10 * Math.max(0, 0.15 - x), tolerance: 0.35,
      hint: 'Cut at x and look at the piece on the right. Which loads are on it, and how far away are they?',
      why: 'Outside the motor only the gripper counts: 1.5 Nm at the middle. Further in, the motor adds its share, so the line gets steeper and reaches 4.5 Nm at the wall. This is why good arms are thick at the shoulder and thin at the hand, and why heavy motors belong near the shoulder.',
    },
    numeric({
      id: 'cable-tension',
      vars: { m: [2, 5, 10], deg: [5, 15, 30, 45] },
      prompt: (v) => r`A sensor of ${v.m} kg hangs in the middle of a cable between two walls. Both halves of the cable rise at ${v.deg}° above the horizontal. What is the tension in the cable?`,
      hint: 'Draw the free-body diagram of the point where the sensor hangs. Which part of each pull points up?',
      answer: (v) => v.m * 9.81 / (2 * Math.sin(rad(v.deg))), unit: 'N',
      solution: (v) => r`Weight: ${(v.m * 9.81).toFixed(2)} N. The two halves share it, so each must pull up with ${(v.m * 9.81 / 2).toFixed(2)} N.

$T\sin\theta$ = ${(v.m * 9.81 / 2).toFixed(2)} N, so $T$ = ${(v.m * 9.81 / 2).toFixed(2)} / sin(${v.deg}°) = **${(v.m * 9.81 / (2 * Math.sin(rad(v.deg)))).toFixed(1)} N**.

${v.deg <= 15 ? `That is ${(1 / (2 * Math.sin(rad(v.deg)))).toFixed(1)} times the weight. A nearly straight cable needs enormous force, so let it sag.` : 'A larger angle lowers the tension. At 90° each half would carry just half of the weight.'}`,
    }),
    numeric({
      id: 'conveyor-slope',
      vars: { m: [5, 10, 20], deg: [10, 20, 30], mu: [0.1, 0.3] },
      prompt: (v) => r`A drive pulls a ${v.m} kg crate up a ${v.deg}° slope at constant speed. The friction coefficient is ${v.mu}. What pulling force, parallel to the slope, is needed?`,
      hint: 'Split the weight into a part along the slope and a part at 90° to it. Constant speed means the forces balance.',
      answer: (v) => v.m * 9.81 * (Math.sin(rad(v.deg)) + v.mu * Math.cos(rad(v.deg))), unit: 'N',
      solution: (v) => {
        const w = v.m * 9.81
        const [s, c] = [w * Math.sin(rad(v.deg)), w * Math.cos(rad(v.deg))]
        return r`Weight: ${w.toFixed(2)} N.

Along the slope: $mg\sin\theta$ = ${s.toFixed(2)} N. Pressing on the slope: $mg\cos\theta$ = ${c.toFixed(2)} N.

Friction: ${v.mu} × ${c.toFixed(2)} = ${(v.mu * c).toFixed(2)} N, pointing down the slope because the crate moves up.

Pull: ${s.toFixed(2)} + ${(v.mu * c).toFixed(2)} = **${(s + v.mu * c).toFixed(1)} N**.`
      },
    }),
    numeric({
      id: 'tip-or-slide',
      vars: { m: [40, 80], h: [0.8, 1.2, 1.6], mu: [0.2, 0.3, 0.5] },
      prompt: (v) => r`A control cabinet of ${v.m} kg is 0.6 m wide, with its centre of mass in the middle. You push it sideways at a height of ${v.h} m. The friction coefficient of the floor is ${v.mu}. At what force does it start to move, by sliding **or** by tipping, whichever comes first?`,
      hint: 'Calculate both forces. Just before it tips, the cabinet stands on one edge only: take moments about that edge.',
      answer: (v) => v.m * 9.81 * Math.min(v.mu, 0.3 / v.h), unit: 'N',
      solution: (v) => {
        const w = v.m * 9.81
        const [slide, tip] = [w * v.mu, w * 0.3 / v.h]
        return r`Weight: ${w.toFixed(1)} N.

Sliding: ${v.mu} × ${w.toFixed(1)} = ${slide.toFixed(1)} N.

Tipping about the far lower edge: push × ${v.h} m = ${w.toFixed(1)} N × 0.3 m, so the push is ${tip.toFixed(1)} N.

The smaller one happens: **${Math.min(slide, tip).toFixed(1)} N**, and the cabinet ${slide <= tip ? 'slides' : 'tips over. Push lower, or bolt it to the floor'}.`
      },
    }),
    numeric({
      id: 'bracket-screw',
      vars: { p: [50, 120, 200], arm: [0.1, 0.2, 0.25], h: [0.05, 0.08, 0.12] },
      prompt: (v) => r`Design decision. A wall bracket carries ${v.p} N at ${v.arm} m from the wall. One screw holds it, ${v.h} m above the lower edge of the bracket. The bracket would turn about that lower edge. How hard does the load pull on the screw, straight out of the wall?`,
      hint: 'Take moments about the lower edge. The push of the wall acts there and drops out.',
      answer: (v) => v.p * v.arm / v.h, unit: 'N',
      solution: (v) => {
        const f = v.p * v.arm / v.h
        return r`Moment of the load: ${v.p} × ${v.arm} = ${+(v.p * v.arm).toFixed(2)} Nm.

The screw balances it with a lever arm of ${v.h} m: ${+(v.p * v.arm).toFixed(2)} / ${v.h} = **${f.toFixed(0)} N**.

${f > 250 ? 'A simple plastic wall plug for light loads may hold only about 250 N. Use a taller bracket, a load closer to the wall, or a stronger anchor.' : 'A simple plastic wall plug of about 250 N holds this, but with little margin for shocks.'} The height of the screw matters as much as the load.`
      },
    }),
    numeric({
      id: 'gripper-force',
      vars: { m: [0.2, 0.5, 1], mu: [0.3, 0.5], sf: [2, 3] },
      prompt: (v) => r`Design decision. A gripper with two flat fingers holds a ${v.m} kg part by friction only. The part hangs vertically between the fingers and $\mu$ = ${v.mu}. With a safety factor of ${v.sf}, what force must each finger press with?`,
      hint: 'How many surfaces give friction? Draw the free-body diagram of the part.',
      answer: (v) => v.sf * v.m * 9.81 / (2 * v.mu), unit: 'N',
      solution: (v) => {
        const f = v.sf * v.m * 9.81 / (2 * v.mu)
        return r`Weight: ${v.m} × 9.81 = ${(v.m * 9.81).toFixed(2)} N. Two fingers give friction, so $2\mu N = mg$ at the limit.

$N$ = ${(v.m * 9.81).toFixed(2)} / (2 × ${v.mu}) = ${(f / v.sf).toFixed(2)} N. With the safety factor: **${f.toFixed(1)} N**.

From a range of 10, 20, 50 and 100 N grippers, choose ${[10, 20, 50, 100].find((x) => x >= f)} N. Rubber pads raise $\mu$ and may allow a smaller one. A fast upward acceleration adds to the weight.`
      },
    }),
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
/** T8 brass nut, lightly greased: the shallow 2 mm lead loses far more to friction. */
const screwEff = (lead: number) => (lead === 0.008 ? 0.55 : 0.3)
const wormEff = (threads: number) => (threads === 1 ? 0.5 : 0.65)
const bearings: [name: string, c: number][] = [['625 (5 mm shaft)', 1140], ['608 (8 mm shaft)', 3450], ['6000 (10 mm shaft)', 4750]]

export default {
  id: 'gears-mechanisms',
  title: 'Gears, screws, belts and bearings',
  goal: 'After this you can choose a mechanism that turns motor speed into the force and movement a machine needs, and pick a bearing that lasts.',
  videos: [
    { id: 'JnYVz1TSmBQ', focus: 'Levers, pulleys and gears are one idea: exchange movement for force.' },
    { id: 'BstZUC4tcOA', focus: 'How torque on a screw becomes force along it, and where friction enters.' },
    { id: 'aU4CVZo3wgk', focus: 'The basics of bearings and how their life is calculated.' },
    { id: '3pMx5hIgZbU', focus: 'How to begin the choice of a timing belt.', optional: true },
    { id: 'ZhDO16FDmxA', focus: 'A tour of gear types and where each is used.', optional: true },
  ],
  notes: r`
**A transmission trades speed for torque. It never creates power.** What friction takes is counted in the efficiency $\eta$ (0 to 1).

### Gears
$$i=\frac{z_2}{z_1}=\frac{n_1}{n_2} \qquad T_2 = T_1\, i\, \eta$$

$z$ is the number of teeth, $n$ the speed, $T$ the torque; 1 is the driving gear and 2 the driven one. Ratios of stages multiply, and so do efficiencies. A spur gear pair reaches about 0.95 or better.

Tooth size is the **module** $m = d/z$ in mm ($d$ = pitch diameter). Only gears of equal module fit together. Their axes must be $a = m(z_1+z_2)/2$ apart. Below about 17 teeth, standard teeth get weak at the root.

### Lead screw
The **lead** $p$ is the movement per turn (m). The torque to push with force $F$ is

$$T = \frac{F\,p}{2\pi\eta}$$

A small lead gives high force and usually holds its load without power (**self-locking**), but wastes most of the power. A **ball screw** reaches about 0.9 and can be driven backwards by the load.

### Other parts you will meet
A **trapezoidal** screw is a lead screw whose nut slides on the thread. A **worm gear** is a screw that turns a toothed wheel. A **planetary gearbox** has small gears running around a central one. A **coupling** joins two shaft ends.

### Timing belt
One turn moves $z\cdot$ pitch. A GT2 pulley with 20 teeth moves 40 mm. Fast, clean, needs tension.

### Rolling bearings
$$L_{10} = \left(\frac{C}{P}\right)^3 \cdot 10^6 \text{ revolutions}$$

$C$ is the dynamic load rating (N) from the catalogue, $P$ the load (N). 90 % of bearings survive this life (ball bearings).

**Common mistakes:** forgetting **backlash** (the free play when direction changes), and fixing both ends of a shaft so it cannot grow when warm.
`,
  exercises: [
    {
      id: 'lab-gears', kind: 'lab', lab: 'gear-train',
      prompt: 'Change the tooth numbers and watch speed and torque. Find out what happens to the output power when you raise the ratio, and what a second stage does to the total ratio.',
    },
    {
      id: 'sketch-ratio-speed', kind: 'sketch',
      prompt: 'A motor turns at 3000 rpm. Draw the speed of the output against the gear ratio $i$, from 1 to 10.',
      x: { label: 'Ratio i', min: 1, max: 10 }, y: { label: 'Output speed (rpm)', min: 0, max: 3500 },
      handles: [1, 2, 3, 5, 7.5, 10],
      target: (i) => 3000 / i, tolerance: 170,
      hint: 'Calculate the points for a ratio of 2 and of 10 first. Is the line between them straight?',
      why: 'The speed is divided by the ratio, so the curve falls quickly at first and slowly later. The torque does the opposite: it grows in proportion to the ratio, minus the losses. Speed times torque stays almost the same.',
    },
    numeric({
      id: 'two-stage-torque', reps: 3,
      vars: { t: [0.05, 0.08, 0.12], a: [36, 54], b: [60, 80] },
      prompt: (v) => r`A motor gives ${si(v.t, 'Nm')}. Stage 1: 18 teeth drive ${v.a} teeth. Stage 2: 20 teeth drive ${v.b} teeth. Each stage has an efficiency of 0.95. What is the output torque?`,
      hint: 'Two gears on the same shaft turn together. What do you do with the two ratios?',
      answer: (v) => v.t * (v.a / 18) * (v.b / 20) * 0.95 ** 2, unit: 'Nm',
      solution: (v) => r`Ratios: ${v.a} / 18 = ${v.a / 18} and ${v.b} / 20 = ${v.b / 20}. Total: ${v.a / 18 * v.b / 20}.

Efficiency: 0.95 × 0.95 = 0.9025.

$T$ = ${v.t} × ${v.a / 18 * v.b / 20} × 0.9025 = **${si(v.t * (v.a / 18) * (v.b / 20) * 0.9025, 'Nm')}**. The output turns ${v.a / 18 * v.b / 20} times slower than the motor.`,
    }),
    {
      id: 'idler-gear', kind: 'choice',
      prompt: 'A 20-tooth gear drives a 60-tooth gear. To bridge a gap, you put a third gear with 30 teeth between them, on its own shaft. What changes at the output?',
      options: [
        { text: 'Only the direction: the ratio is still 3', correct: true, why: 'The middle gear passes on tooth by tooth what it receives: 30/20 × 60/30 = 3. Each mesh reverses the direction, and now there are two of them.' },
        { text: 'The ratio becomes 4.5, because one more stage is added', why: 'A second stage needs two gears on the same shaft. A single gear meshes on both sides with the same teeth, so its tooth number cancels.' },
        { text: 'The ratio becomes 2, because the middle gear has 30 teeth', why: '60/30 = 2 is only the second mesh. The first one contributes 30/20 = 1.5, and the product is 3.' },
        { text: 'Nothing at all: speed, torque and direction are as before', why: 'Speed and torque are the same except for some extra friction, but two outside meshes turn the output in the same direction as the input.' },
      ],
    },
    {
      id: 'build-bicycle', kind: 'build',
      prompt: 'Measure a real transmission: a bicycle. (A hand drill or a kitchen hand mixer also works: count teeth and turns.)',
      steps: [
        'Turn the bicycle upside down. Count the teeth of the front chainring and of one rear sprocket.',
        'Predict how many turns the rear wheel makes for exactly one pedal turn. Mark the tyre with tape and test it, slowly, by hand. Divide the measured turns by your prediction.',
        'Measure the crank length and the wheel radius. Predict the force at the tyre for 9.8 N at the pedal.',
        'Hang a 1 kg water bottle (9.8 N) from a horizontal pedal and measure the force at the tyre with a luggage or kitchen scale. Divide it by your prediction.',
        'Change to another sprocket and predict again.',
      ],
      checks: [
        { ask: 'Measured wheel turns divided by predicted turns', unit: '', min: 0.97, max: 1.03, low: 'Did you turn the pedal exactly once? Read the last part of a turn from the angle of the tape. Teeth cannot slip.', high: 'The wheel may have run on by itself. Turn slowly and keep the chain tight.' },
        { ask: 'Measured force at the tyre divided by predicted force', unit: '', min: 0.75, max: 1.05, low: 'The crank must be horizontal and the scale must pull at 90° to the wheel radius. A rusty chain also takes a lot.', high: 'You pulled the wheel backwards against the load, so friction was added instead of taken away. Let the scale give way slowly.' },
        {
          ask: 'You change to a larger rear sprocket. What happens?',
          options: [
            { text: 'Fewer wheel turns per pedal turn, more force at the tyre', correct: true, why: 'That is the gear for a hill. The product of force and distance stays the same.' },
            { text: 'More wheel turns per pedal turn, more force at the tyre', why: 'Then you would get more work out than you put in. A transmission can only exchange one for the other.' },
            { text: 'More wheel turns per pedal turn, less force at the tyre', why: 'That is a smaller sprocket: the gear for a flat road.' },
          ],
        },
      ],
      expect: 'Wheel turns = front teeth / rear teeth: 44 / 16 gives 2.75 turns, exact because teeth cannot slip. Force at the tyre = 9.8 N × crank / wheel radius / ratio: with a 170 mm crank and a 340 mm wheel, 9.8 × 0.5 / 2.75 = 1.8 N. A measured value 5 to 15 % lower is friction.',
    },
    numeric({
      id: 'centre-distance', reps: 3,
      vars: { m: [0.8, 1, 1.5], a: [18, 20], b: [54, 65] },
      prompt: (v) => r`You draw the plate that holds two shafts. The gears have module ${v.m} mm, with ${v.a} and ${v.b} teeth. How far apart must the shaft holes be?`,
      hint: 'The pitch circles touch. Find both pitch diameters.',
      answer: (v) => v.m * (v.a + v.b) / 2 / 1000, unit: 'm',
      solution: (v) => r`Pitch diameters: ${v.m} × ${v.a} = ${+(v.m * v.a).toFixed(1)} mm and ${v.m} × ${v.b} = ${+(v.m * v.b).toFixed(1)} mm.

Half of the sum: **${+(v.m * (v.a + v.b) / 2).toFixed(2)} mm**.

For printed gears add 0.1 to 0.2 mm, so they turn freely. Too much and the backlash grows.`,
    }),
    numeric({
      id: 'worm-drive',
      vars: { s: [1, 2], z: [30, 40, 60], t: [0.1, 0.25] },
      prompt: (v) => r`A worm gear: the worm has ${v.s} ${v.s === 1 ? 'thread' : 'threads'} and the wheel has ${v.z} teeth. One turn of the worm moves the wheel by ${v.s === 1 ? 'one tooth' : 'two teeth'}. The efficiency is ${wormEff(v.s)}. The motor gives ${si(v.t, 'Nm')}. What torque does the wheel give?`,
      hint: 'How many turns of the worm make one turn of the wheel?',
      answer: (v) => v.t * v.z / v.s * wormEff(v.s), unit: 'Nm',
      solution: (v) => r`Ratio: ${v.z} / ${v.s} = ${v.z / v.s}.

$T_2 = T_1\,i\,\eta$ = ${v.t} × ${v.z / v.s} × ${wormEff(v.s)} = **${si(v.t * v.z / v.s * wormEff(v.s), 'Nm')}**.

The rest of the power becomes heat, so worm gears for long use need oil and a metal housing. ${v.s === 1 ? 'With one thread the wheel usually cannot turn the worm, which holds a load without power.' : 'With two threads it is more efficient, but the load may turn it backwards.'}`,
    }),
    {
      id: 'sketch-backlash', kind: 'sketch',
      prompt: 'The dashed line is the angle that the input asks for: up to 60°, then back to 0°. The gears have 10° of backlash at the output. At the start the teeth touch in the forward direction. Draw the real angle of the output.',
      x: { label: 'Time', min: 0, max: 4, unit: 's' }, y: { label: 'Angle (°)', min: 0, max: 80 },
      handles: [0, 1, 2, 2.33, 3, 3.5, 4],
      target: (t) => (t <= 2 ? 30 * t : Math.max(0, Math.min(60, 130 - 30 * t))), tolerance: 4,
      given: [{ label: 'Input', f: (t) => (t <= 2 ? 30 * t : 120 - 30 * t) }],
      hint: 'What happens at the output while the driving tooth crosses the gap to the other side?',
      why: 'On the way up the output follows exactly. When the input turns back, the output stands still for 10°, until the teeth touch on the other side. After that it is always 10° behind. A sensor that measures the angle of the motor sees nothing of this. Always approach a position from the same side, or use gears with a spring that closes the gap.',
    },
    numeric({
      id: 'belt-speed', reps: 3,
      vars: { z: [16, 20, 36], p: [2, 3], n: [300, 750, 1200] },
      prompt: (v) => r`A motor turns at ${v.n} rpm. Its pulley has ${v.z} teeth and the timing belt has a pitch of ${v.p} mm. How fast does the belt move, in m/s?`,
      hint: 'How far does the belt move in one turn? How many turns are there in one second?',
      answer: (v) => v.z * v.p / 1000 * v.n / 60, unit: 'm/s',
      solution: (v) => r`One turn: ${v.z} × ${v.p} mm = ${v.z * v.p} mm.

Turns per second: ${v.n} / 60 = ${v.n / 60}.

Speed: ${v.z * v.p} mm × ${v.n / 60} = ${+(v.z * v.p * v.n / 60).toFixed(1)} mm/s = **${(v.z * v.p / 1000 * v.n / 60).toFixed(3)} m/s**.`,
    }),
    numeric({
      id: 'lift-screw',
      vars: { m: [2, 5, 10], lead: [0.002, 0.008] },
      prompt: (v) => r`A T8 lead screw with a lead of ${si(v.lead, 'm')} per turn lifts a ${v.m} kg platform at constant speed. The efficiency is ${screwEff(v.lead)}. What torque must the motor give?`,
      hint: 'In one turn, the work of the motor is torque times 2π. How much work goes into lifting?',
      answer: (v) => v.m * 9.81 * v.lead / (2 * Math.PI * screwEff(v.lead)), unit: 'Nm',
      solution: (v) => r`Force: ${v.m} × 9.81 = ${(v.m * 9.81).toFixed(1)} N.

$T = Fp/(2\pi\eta)$ = ${(v.m * 9.81).toFixed(1)} × ${v.lead} / (6.2832 × ${screwEff(v.lead)}) = **${si(v.m * 9.81 * v.lead / (2 * Math.PI * screwEff(v.lead)), 'Nm')}**.

${v.lead === 0.002 ? 'With this small lead the screw is normally self-locking: the platform stays up when the power is off.' : 'With this large lead the load can turn the screw backwards when the power is off. Add a brake if a falling platform is dangerous.'}`,
    }),
    {
      id: 'build-screw', kind: 'build',
      prompt: 'Study a screw mechanism with a normal M8 bolt and two nuts.',
      steps: [
        'Take an M8 bolt with thread over at least 30 mm, and a nut that runs freely. Mark one corner of the nut with a pen.',
        'Measure the distance from the bolt head to the nut with a caliper or a ruler.',
        'Turn the nut exactly 10 turns and measure again. The difference is the distance for 10 turns.',
        'Put one drop of oil on the thread. Hold the nut loosely, and push and pull the bolt along its axis. Watch if the nut starts to turn by itself.',
        'Hold the bolt still and wiggle the nut along the axis without turning it. Then tighten a second nut against the first one and try again.',
      ],
      checks: [
        { ask: 'Distance for 10 turns', unit: 'm', min: 0.0121, max: 0.0129, low: '10 mm belongs to a fine thread or to an M6 bolt, which has 1.0 mm per turn. Otherwise count the turns again.', high: '15 mm belongs to an M10 bolt with 1.5 mm per turn. Otherwise count the turns again.' },
        {
          ask: 'What happens when you push the bolt along its axis?',
          options: [
            { text: 'The nut never turns, however hard you push', correct: true, why: 'The slope of the thread is about 3°, and friction holds far more than that. This is self-locking: a lift with such a screw stays up without power.' },
            { text: 'The nut turns slowly, as soon as the thread is oiled', why: 'On a normal bolt that would be very unusual. Check that you did not turn it with your fingers. Only screws with a large lead do this.' },
            { text: 'The nut turns only when you pull, not when you push', why: 'The thread is the same on both sides, so there is no difference between the two directions.' },
          ],
        },
        {
          ask: 'What does the second nut do to the free play?',
          options: [
            { text: 'The play disappears, but both nuts turn with more friction', correct: true, why: 'The two nuts press on opposite sides of the thread. Preloaded nuts on machine axes use this idea, with a spring that keeps the pressure small.' },
            { text: 'The play gets twice as large, because there are two nuts', why: 'Play adds up when parts are in a row. Here the nuts press against each other and close the gap.' },
            { text: 'Nothing changes, because the play is in the bolt', why: 'The play is the gap between the two threads. It closes when the nuts are pressed apart or together.' },
          ],
        },
      ],
      expect: 'M8 moves 1.25 mm per turn, so 12.5 mm for 10 turns. With an efficiency near 0.15 a normal bolt wastes most of your work, and exactly this friction keeps it tight. A lead screw is a compromise between holding and moving, a ball screw gives up holding.',
    },
    numeric({
      id: 'screw-force',
      vars: { t: [0.1, 0.25, 0.4], lead: [0.002, 0.008] },
      prompt: (v) => r`A small press uses a T8 lead screw with a lead of ${si(v.lead, 'm')} and an efficiency of ${screwEff(v.lead)}. The motor gives ${si(v.t, 'Nm')}. With what force does the press push?`,
      hint: 'Compare the work for one turn: what the motor puts in and what comes out along the screw.',
      answer: (v) => 2 * Math.PI * screwEff(v.lead) * v.t / v.lead, unit: 'N',
      solution: (v) => {
        const f = 2 * Math.PI * screwEff(v.lead) * v.t / v.lead
        return r`$F = 2\pi\eta T/p$ = 6.2832 × ${screwEff(v.lead)} × ${v.t} / ${v.lead} = **${si(f, 'N')}**.

That is the weight of ${(f / 9.81).toFixed(0)} kg from a hand-sized motor. Fingers do not survive this: a press needs a guard and a limit for the motor current.`
      },
    }),
    {
      id: 'pick-mechanism', kind: 'match',
      prompt: 'Match each job to the mechanism that fits it best.',
      pairs: [
        ['Move a light 3D printer head quickly over 300 mm', 'Timing belt'],
        ['Raise a table slowly and hold it when power is off', 'Trapezoidal lead screw'],
        ['Position a CNC axis with high force and little friction', 'Preloaded ball screw'],
        ['Very high ratio in a short space, right-angle shafts', 'Worm gear'],
        ['High ratio in line with the motor, compact and strong', 'Planetary gearbox'],
        ['Join motor and screw shafts that are not perfectly aligned', 'Flexible coupling'],
      ],
      why: 'Speed and low mass favour belts. Holding without power favours friction: lead screws and worms. Efficiency and precision favour rolling contact: ball screws. A rigid joint between two misaligned shafts bends them on every turn and kills the bearings.',
    },
    {
      id: 'shaft-ends', kind: 'choice',
      prompt: 'A 600 mm steel shaft runs in two ball bearings in an aluminium frame. In the cold workshop it turns freely. After an hour of work it runs stiff and the bearings get hot. Both bearings are clamped tightly on the shaft and in the frame. What do you change?',
      options: [
        { text: 'Let one bearing slide along the shaft axis in its seat', correct: true, why: 'Frame and shaft grow by different amounts when they warm up. If both ends are fixed, the bearings are pushed sideways. One fixed and one floating bearing is the standard arrangement.' },
        { text: 'Use larger bearings with a higher dynamic load rating', why: 'The extra load does not come from the machine but from the two fixed ends, which work against each other. Larger bearings would only resist longer.' },
        { text: 'Clamp both bearings harder, so that nothing can move', why: 'That is the cause. Metal that wants to grow by a tenth of a millimetre produces enormous forces when you hold it.' },
        { text: 'Fill the bearings with more grease against the heat', why: 'Too much grease makes a bearing even hotter, and it does not take away the sideways force.' },
      ],
    },
    numeric({
      id: 'bearing-choice',
      vars: { p: [150, 300], n: [1500, 3000], h: [10000, 20000] },
      prompt: (v) => r`Design decision. A fan shaft puts ${v.p} N of radial load on a ball bearing at ${v.n} rpm. It must last ${v.h} hours ($L_{10}$). What dynamic load rating $C$ do you need, in newtons?`,
      hint: 'How many revolutions is that life? Then rearrange the life formula. You need a cube root.',
      answer: (v) => v.p * Math.cbrt(v.n * 60 * v.h / 1e6), unit: 'N',
      solution: (v) => {
        const l = v.n * 60 * v.h / 1e6
        const c = v.p * Math.cbrt(l)
        return r`Revolutions: ${v.n} × 60 × ${v.h} = ${l} million.

$C = P\,\sqrt[3]{L}$ = ${v.p} × ${Math.cbrt(l).toFixed(2)} = **${si(c, 'N')}**.

Typical catalogue values: ${bearings.map(([name, x]) => `${name} ${si(x, 'N')}`).join(', ')}. Choose the ${bearings.find(([, x]) => x >= c)![0]}. Real bearings often fail earlier from dust or lost grease, so choose sealed ones (suffix 2RS).`
      },
    }),
  ],
} satisfies Lesson

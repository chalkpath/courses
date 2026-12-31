import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const inertia = (b: number, h: number) => b * h ** 3 / 12

export default {
  id: 'materials-stress',
  title: 'Materials, stress and beams',
  goal: 'After this you can check whether a bracket or arm will break or bend too much, and choose its thickness.',
  videos: [
    { id: 'aQf6Q8t1FQE', focus: 'What stress and strain are and how the stress-strain curve of a material is read.' },
    { id: 'WSRqJdT2COE', focus: 'Strength, ductility and toughness are three different properties; know which one your part needs.' },
    { id: 'f08Y39UiC-o', focus: 'Where stress is highest in a bent beam, and why material in the middle does little work.' },
    { id: '7s06qpjaUJA', focus: 'The factor of safety with a worked example.', optional: true },
    { id: 'MvBqCeZllpQ', focus: 'Methods to find how far a beam bends.', optional: true },
  ],
  notes: r`
**Stress decides if a part breaks. Stiffness decides how much it moves.** They are different questions with different answers.

- **Stress** $\sigma = F/A$, in pascal. 1 MPa = 1 N/mm². $A$ is the area that carries the force.
- **Strain** $\varepsilon = \Delta L/L$, no unit. Below the yield point $\sigma = E\varepsilon$, where $E$ is **Young's modulus** (Pa). It is Ohm's law for materials.
- **Yield strength** $\sigma_y$: above it the part stays bent.

| Material | $E$ | $\sigma_y$ |
|---|---|---|
| Structural steel S235 | 200 to 210 GPa | 235 MPa |
| Aluminium 6061-T6 | 69 GPa | 276 MPa |
| PLA, printed flat | about 3 GPa | about 40 to 50 MPa |

### Beam fixed at one end, force $F$ at the free end
For a rectangle of width $b$ and height $h$ (measured in the direction of the force) and length $L$:

$$\sigma_{max} = \frac{6FL}{bh^2} \qquad \delta = \frac{FL^3}{3EI} \qquad I = \frac{bh^3}{12}$$

$\delta$ is the movement of the end (m), $I$ the **second moment of area** (m⁴). The highest stress is at the fixed end, on the top and bottom surfaces.

Resting on both ends with $F$ in the middle: $\sigma_{max} = \frac{3FL}{2bh^2}$ and $\delta = \frac{FL^3}{48EI}$.

Twice the height: 4 times stronger and 8 times stiffer. Twice the length: 8 times more bending.

### Safety factor
$SF = \sigma_y/\sigma_{max}$. Use about 2 for known static loads, 3 to 4 for shocks or printed plastic. Repeated loading causes **fatigue**: failure far below $\sigma_y$, usually at a sharp inner corner. Round it.

**Common mistake:** choosing a stronger alloy to stop a part from flexing. Alloys of one metal have almost the same $E$.
`,
  exercises: [
    numeric({
      id: 'bolt-stress',
      vars: { f: [2000, 5000, 8000], a: [14.2, 20.1, 36.6] },
      prompt: (v) => r`A bolt with a stress area of ${v.a} mm² carries a pull of ${si(v.f, 'N')}. What is the stress in it? (You can answer in MPa.)`,
      hint: 'One newton per square millimetre is one megapascal.',
      answer: (v) => v.f / (v.a * 1e-6), unit: 'Pa',
      solution: (v) => {
        const s = v.f / v.a
        return r`${v.f} N / ${v.a} mm² = **${s.toFixed(0)} MPa**.

A class 8.8 bolt yields at about 640 MPa, so the safety factor is ${(640 / s).toFixed(1)}. ${640 / s < 2 ? 'That is too small for most machines: use a larger bolt or more bolts.' : 'That is acceptable for a steady load.'}`
      },
    }),
    {
      id: 'sketch-stress-strain', kind: 'sketch',
      prompt: 'You pull a bar of S235 steel ($E$ = 210 GPa, yield strength 235 MPa) slowly longer. Draw the stress against the strain. Ignore that steel gets a little stronger later.',
      x: { label: 'Strain (%)', min: 0, max: 0.5 }, y: { label: 'Stress (MPa)', min: 0, max: 400 },
      handles: [0, 0.05, 0.112, 0.2, 0.35, 0.5],
      target: (e) => Math.min(235, 2100 * e), tolerance: 25,
      hint: 'At which strain does the straight line $\\sigma = E\\varepsilon$ reach the yield strength?',
      why: 'The line rises to 235 MPa at only 0.11 % strain: a 1 m bar has grown by 1.1 mm. Then the steel gives way at almost constant stress. Up to the corner it springs back completely. Beyond it, the part stays longer.',
    },
    numeric({
      id: 'rod-stretch',
      vars: { f: [2000, 5000, 10000], l: [0.5, 1, 2], e: [69e9, 210e9] },
      prompt: (v) => r`A tie rod with a section of 50 mm² is ${v.l} m long and made of ${v.e === 69e9 ? 'aluminium ($E$ = 69 GPa)' : 'steel ($E$ = 210 GPa)'}. It is pulled with ${si(v.f, 'N')}. How much longer does it get?`,
      hint: 'Stress first, then strain, then the change of length.',
      answer: (v) => v.f * v.l / (50e-6 * v.e), unit: 'm',
      solution: (v) => r`Stress: ${v.f} N / 50 mm² = ${v.f / 50} MPa.

Strain: ${v.f / 50} MPa / ${v.e / 1e6} MPa = ${(v.f / 50 / (v.e / 1e6) * 100).toFixed(4)} %.

Stretch: strain × ${v.l} m = **${si(v.f * v.l / (50e-6 * v.e), 'm')}**. It disappears again when the load is removed, because the stress is below the yield strength.`,
    }),
    {
      id: 'what-failed', kind: 'match',
      prompt: 'Five parts came back from the customer. Match what happened to the property that was too low.',
      pairs: [
        ['The arm stayed bent after one overload', 'Yield strength'],
        ['The arm springs back, but the camera picture shakes', 'Stiffness'],
        ['The bracket cracked after two months next to a compressor', 'Fatigue strength'],
        ['The housing shattered when it fell on a cold floor', 'Toughness'],
        ['The printed hook slowly sagged in a hot car, with a constant load', 'Creep resistance'],
      ],
      why: 'Each failure needs another cure. Stiffness comes from the shape and from $E$. Fatigue is cured by round corners and lower stress, not by a harder metal. **Creep** is slow movement under a constant load. Plastics do it, and PLA badly so above about 50 °C.',
    },
    {
      id: 'lab-beam', kind: 'lab', lab: 'beam',
      prompt: 'Change the length, width, height and material of the beam one at a time. Find which two dimensions have the strongest effect on bending, and in which direction each one acts. Then find a change that affects bending but leaves the stress the same.',
    },
    numeric({
      id: 'arm-stress',
      vars: { f: [20, 50], l: [0.1, 0.15, 0.2], h: [0.004, 0.006] },
      prompt: (v) => r`An aluminium bracket is fixed at one end. It is ${si(v.l, 'm')} long, 20 mm wide and ${si(v.h, 'm')} thick, with ${v.f} N pressing down on the free end. What is the highest bending stress?`,
      hint: 'Work in N and mm to get MPa directly.',
      answer: (v) => 6 * v.f * v.l / (0.02 * v.h ** 2), unit: 'Pa',
      solution: (v) => {
        const [L, h] = [v.l * 1000, v.h * 1000]
        const s = 6 * v.f * L / (20 * h * h)
        return r`$\sigma = 6FL/(bh^2)$ = 6 × ${v.f} × ${+L.toFixed(1)} / (20 × ${h}²) = **${s.toFixed(1)} MPa**.

Against 276 MPa for 6061-T6 the safety factor is ${(276 / s).toFixed(1)}. ${276 / s < 2 ? 'Too low: make it thicker.' : 'Strong enough. Now check how much it bends.'}`
      },
    }),
    {
      id: 'sketch-stress-height', kind: 'sketch',
      prompt: 'An arm is 10 mm high and bent downwards at its free end. At the fixed end the highest stress is 120 MPa. Draw the stress through the height of the arm, from the bottom surface (−5 mm) to the top surface (+5 mm). Pull is positive, pressure is negative.',
      x: { label: 'Height above the middle (mm)', min: -5, max: 5 }, y: { label: 'Stress (MPa)', min: -150, max: 150 },
      handles: [-5, -2.5, 0, 2.5, 5],
      target: (y) => 24 * y, tolerance: 14,
      hint: 'Which surface gets longer when the free end goes down? What happens between a side that is stretched and a side that is squeezed?',
      why: 'The top is stretched, the bottom is squeezed, and the middle feels nothing. The material near the middle does almost no work. That is why beams are tubes, I-shapes and folded sheets: they put the material on the outside.',
    },
    numeric({
      id: 'arm-deflection',
      vars: { f: [5, 10], l: [0.1, 0.15], e: [3e9, 69e9, 200e9] },
      prompt: (v) => r`A camera arm is fixed at one end: ${si(v.l, 'm')} long, 20 mm wide, 6 mm thick, with $E$ = ${v.e / 1e9} GPa. The camera pulls down with ${v.f} N at the free end. How far does the end move?`,
      hint: 'Calculate I first, in m⁴ or mm⁴, and keep all the units in the same system.',
      answer: (v) => v.f * v.l ** 3 / (3 * v.e * inertia(0.02, 0.006)), unit: 'm',
      solution: (v) => {
        const d = v.f * v.l ** 3 / (3 * v.e * inertia(0.02, 0.006))
        return r`$I = bh^3/12$ = 20 × 6³ / 12 = 360 mm⁴.

$E$ = ${v.e / 1e6} N/mm².

$\delta = FL^3/(3EI)$ = ${v.f} × ${+(v.l * 1000).toFixed(0)}³ / (3 × ${v.e / 1e6} × 360) = **${si(d, 'm')}**.

${v.e < 1e10 ? 'Plastic is about 20 times less stiff than aluminium. Printed arms need ribs or much more height.' : 'Metal keeps this small. The bolted joint may move more than the arm itself.'}`
      },
    }),
    {
      id: 'build-ruler', kind: 'build',
      prompt: 'Measure the stiffness of steel with a ruler. You need no special tool.',
      steps: [
        'Measure the width and thickness of a thin steel ruler, if possible with a caliper. Example: 25 mm × 1.0 mm.',
        'Clamp it to a table so that 200 mm hangs free. Note the height of its tip.',
        'Hang 100 g (100 mL of water in a light bag, and count the bag) at the tip. Measure how far the tip goes down. If it is more than 15 mm, your ruler is thin: use 20 g instead of 100 g and 40 g instead of 200 g everywhere.',
        'Repeat with 200 g, then with 250 mm hanging free and 100 g.',
        'Calculate E from δ = F L³ / (3 E I).',
      ],
      checks: [
        { ask: 'Movement with 200 g divided by movement with 100 g, both at 200 mm', unit: '', min: 1.85, max: 2.15, low: 'Did you measure from the height without any load both times? The bag counts as load.', high: 'The clamp is slipping, or the ruler is not held flat to the edge of the table.' },
        { ask: 'Movement at 250 mm divided by movement at 200 mm, both with 100 g', unit: '', min: 1.75, max: 2.15, low: 'Check the free length: from the edge of the table to the thread, not to the end of the ruler.', high: 'Check the free length: from the edge of the table to the thread, not to the end of the ruler. The clamp may also be slipping.' },
        { ask: 'Your value of E (you can type it like 200 GPa)', unit: 'Pa', min: 150e9, max: 250e9, low: 'Thickness enters with the third power. If the ruler is really 0.9 mm and you used 1.0 mm, E comes out 27 % too low. Also check that the clamp does not give way.', high: 'Thickness enters with the third power: measure it again with a caliper. If the result is 1000 times too large, a unit is wrong.' },
      ],
      expect: 'For 25 × 1.0 mm: 6.3 mm with 100 g, 12.6 mm with 200 g, and 12.3 mm at 250 mm with 100 g. E should come out near 200 GPa. Double load gives double movement, and 25 % more length gives almost double movement as well. With a real thickness of 0.9 mm instead of 1.0 mm the tip moves 37 % further.',
    },
    {
      id: 'arm-flexes', kind: 'choice',
      prompt: 'A 6061 aluminium arm never bends permanently, but its end moves 0.8 mm under load. You may allow 0.2 mm. Which change is enough?',
      options: [
        { text: 'Make the arm twice as high in the direction of the load', correct: true, why: 'Bending falls with the cube of the height: 0.8 / 8 = 0.1 mm. It costs only twice the material.' },
        { text: 'Use 7075 aluminium, which has about twice the yield strength', why: 'Yield strength decides when it stays bent. The stiffness E is about 71 GPa instead of 69 GPa, so the end still moves almost 0.8 mm.' },
        { text: 'Make the arm twice as wide, at 90° to the load direction', why: 'Width acts only linearly: 0.8 / 2 = 0.4 mm. Still too much, for the same extra material.' },
        { text: 'Make the same shape in steel, which is a much stiffer metal', why: 'Steel is about 2.9 times stiffer: 0.8 / 2.9 = 0.28 mm. Not enough, and the arm is almost three times heavier.' },
      ],
    },
    {
      id: 'sketch-thickness', kind: 'sketch',
      prompt: 'An arm that is 8 mm high moves 1 mm at its end under load. Draw the movement for heights from 4 to 12 mm. Everything else stays the same.',
      x: { label: 'Height (mm)', min: 4, max: 12 }, y: { label: 'Movement of the end (mm)', min: 0, max: 10 },
      handles: [4, 5, 6, 8, 10, 12],
      target: (h) => (8 / h) ** 3, tolerance: 0.5,
      hint: 'Start with half the height. By which factor does the stiffness change?',
      why: 'Movement goes with 1/h³: 8 mm at half the height, but only 0.3 mm at 12 mm. Below the working point the curve explodes. So a small saving in height can ruin a stiff design, and one more millimetre often costs almost nothing.',
    },
    numeric({
      id: 'tube-stiffness',
      vars: { b: [20, 25, 30, 40], t: [1.5, 2, 3] },
      prompt: (v) => r`You replace a solid square bar of ${v.b} × ${v.b} mm by a square tube with the same outside size and a wall of ${v.t} mm. For a tube, $I$ is the value of the outer square minus the value of the inner square. What percentage of the bending stiffness is left?`,
      hint: 'For a square, $I$ grows with the fourth power of the side. How wide is the hole inside the tube?',
      answer: (v) => 100 * (1 - ((v.b - 2 * v.t) / v.b) ** 4), unit: '%',
      solution: (v) => {
        const q = (v.b - 2 * v.t) / v.b
        return r`Inner side: ${v.b} − 2 × ${v.t} = ${v.b - 2 * v.t} mm, which is ${q.toFixed(3)} of the outer side.

Stiffness left: 1 − ${q.toFixed(3)}⁴ = **${(100 * (1 - q ** 4)).toFixed(1)} %**.

Mass left: 1 − ${q.toFixed(3)}² = ${(100 * (1 - q ** 2)).toFixed(1)} %. For its weight, the tube is ${((1 - q ** 4) / (1 - q ** 2)).toFixed(2)} times as stiff as the bar.`
      },
    }),
    {
      id: 'cracked-corner', kind: 'choice',
      prompt: 'A milled aluminium motor bracket was calculated with a safety factor of 3 against yield. After 400 hours on a vibrating machine it cracks at a sharp inner corner. What is the best change?',
      options: [
        { text: 'Give the inner corner a radius of several millimetres', correct: true, why: 'A sharp corner multiplies the local stress by 3 or more, and repeated loading starts a crack there. A radius spreads the stress, and it is also easier to mill.' },
        { text: 'Change to an alloy with twice the yield strength', why: 'The corner still multiplies the stress, and strong alloys do not gain the same amount in fatigue strength. The crack comes later but it comes.' },
        { text: 'Polish the large flat faces of the bracket', why: 'A smooth surface does help against fatigue, but only where the stress is high. The crack started in the corner.' },
        { text: 'Calculate again with a safety factor of 1.5 on fatigue', why: 'A smaller safety factor on paper does not change the part. The formula for a plain beam knows nothing about the corner.' },
      ],
    },
    {
      id: 'build-fold', kind: 'build',
      prompt: 'Make a sheet of paper ten times stronger without adding material.',
      steps: [
        'Cut two strips of 6 cm × 21 cm from normal printer paper.',
        'Lay strip 1 flat across a gap of 15 cm between two books. Put coins on the middle, one by one, until it falls. Count the coins it held.',
        'Fold strip 2 along its length into a U: 2 cm base and two sides of 2 cm, pointing up. Lay it across the same gap and load it in the same way.',
        'Watch how the U fails: look at the upper edges of its sides.',
        'Divide the two results. If the flat strip does not hold even one coin, count it as one.',
      ],
      checks: [
        { ask: 'Coins on the U divided by coins on the flat strip', unit: '', min: 5, max: 500, low: 'Fold sharp, straight edges and keep the sides upright. Put the coins on the base in the middle, not on one side.', high: 'Enter the ratio, not the mass.' },
        {
          ask: 'How does the U fail?',
          options: [
            { text: 'The upper edges of its sides bend outwards and fold', correct: true, why: 'The top is squeezed, and a thin wall under pressure escapes to the side. This is called buckling. Real sheet-metal parts get a small extra fold at the edge against it.' },
            { text: 'The paper tears apart along the bottom of the base', why: 'The bottom is stretched, but paper is quite strong in tension. It almost never gets that far.' },
            { text: 'The paper slowly gets longer until it touches the table', why: 'Paper stretches very little. What you see on the flat strip is bending, not stretching.' },
          ],
        },
      ],
      expect: 'The flat strip holds one or two coins at most, the U often 20 or more. The material is the same. The fold moved it away from the middle, and $I$ grew many times. Chassis, brackets and heat sinks use the same trick: before you choose a thicker sheet, add a fold.',
    },
    numeric({
      id: 'rail-sag', reps: 3,
      vars: { f: [50, 100, 200], l: [0.5, 0.8, 1], i: [0.7, 1.5] },
      prompt: (v) => r`An aluminium profile ($E$ = 69 GPa) lies on two supports, ${v.l} m apart. A carriage in the middle presses with ${v.f} N. The catalogue gives $I$ = ${v.i} cm⁴. How far does the profile sag in the middle?`,
      hint: 'Which formula belongs to a beam that rests on both ends? One centimetre is 0.01 m, and that goes to the fourth power.',
      answer: (v) => v.f * v.l ** 3 / (48 * 69e9 * v.i * 1e-8), unit: 'm',
      solution: (v) => r`$I$ = ${v.i} cm⁴ = ${v.i} × 10⁻⁸ m⁴.

$\delta = FL^3/(48EI)$ = ${v.f} × ${v.l}³ / (48 × 69 × 10⁹ × ${v.i} × 10⁻⁸) = **${si(v.f * v.l ** 3 / (48 * 69e9 * v.i * 1e-8), 'm')}**.

A 3D printer needs less than about 0.05 mm. Shorten the span first: half the length gives one eighth of the sag.`,
    }),
    numeric({
      id: 'bracket-thickness',
      vars: { f: [30, 60, 100], l: [0.06, 0.1], sy: [50e6, 276e6] },
      prompt: (v) => r`Design decision. A 25 mm wide bracket carries ${v.f} N at ${si(v.l, 'm')} from its fixed end. It is made of ${v.sy === 50e6 ? 'printed PLA (yield 50 MPa), safety factor 4' : '6061-T6 aluminium (yield 276 MPa), safety factor 2'}. What is the smallest thickness that is strong enough?`,
      hint: 'Find the stress you may use. Then rearrange the bending formula for h.',
      answer: (v) => Math.sqrt(6 * v.f * v.l * (v.sy === 50e6 ? 4 : 2) / (0.025 * v.sy)), unit: 'm',
      solution: (v) => {
        const sf = v.sy === 50e6 ? 4 : 2
        const h = Math.sqrt(6 * v.f * v.l * sf / (0.025 * v.sy))
        return r`Allowed stress: ${v.sy / 1e6} / ${sf} = ${v.sy / 1e6 / sf} MPa.

$h = \sqrt{6FL/(b\,\sigma)}$ = √(6 × ${v.f} × ${+(v.l * 1000).toFixed(0)} / (25 × ${v.sy / 1e6 / sf})) = **${si(h, 'm')}**.

${v.sy === 50e6 ? 'Round up to a whole millimetre and print it lying flat, so the load does not pull the layers apart.' : 'Round up to a sheet you can buy: 2, 3, 4 or 5 mm. A thin sheet may be strong enough and still bend too much, so check the deflection as well.'}`
      },
    }),
  ],
} satisfies Lesson

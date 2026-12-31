import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
/** ISO 286 deviations in µm for the size band of each diameter: [H7 upper, g6 upper, g6 lower]. */
const h7g6: Record<number, [number, number, number]> = { 8: [15, -5, -14], 12: [18, -6, -17], 20: [21, -7, -20] }
const bend = (t: number) => Math.PI / 2 * (t + 0.44 * t)

export default {
  id: 'manufacturing',
  title: 'Manufacturing processes and tolerances',
  goal: 'After this you can choose how a part is made, design it so that it can be made, and give tolerances that let the parts fit.',
  videos: [
    { id: 'wvVMs2BZdeU', focus: 'What codes such as H7 and g6 mean, and how the ISO system builds a fit from a hole and a shaft.' },
    { id: 'qx_qqVmjCc0', focus: 'Which shapes are easy and which are expensive when a part is CNC machined.' },
    { id: 'yP7_qZ_Mi78', focus: 'How to design printed parts so that they are strong where the load acts.' },
    { id: 'nsuLlW-Aby8', focus: 'The main design rules for bent sheet metal parts.', optional: true },
    { id: 'kUizKC1gkg0', focus: 'What the K-factor is and how it gives the flat length of a bent part.', optional: true },
  ],
  notes: r`
**No part has its exact size. The tolerance says how wrong it may be.** Tighter costs more, so ask for it only where parts must fit.

| Process | Typical tolerance | Design rule |
|---|---|---|
| 3D print (FDM) | ±0.2 to 0.3 mm | Load along the layers; slopes under 45° need no support |
| CNC milling | ±0.1 mm, finer if asked | Inner corners get the radius of the tool |
| Laser cutting | ±0.1 to 0.2 mm | Holes at least as wide as the sheet is thick |
| Sheet bending | ±0.3 to 0.5 mm | Holes at least $2t + r$ from a bend |
| Injection moulding | ±0.1 mm | Even walls, 1 to 2° draft; the mould is expensive |

### Fits
The letter gives the position, the number the width of the tolerance. Capital for the hole, small for the shaft.

- **H7/g6**: clearance, slides and turns.
- **H7/k6**: transition, located with almost no play.
- **H7/p6**: interference, pressed in.

### Bent sheet
A bend stretches the outside and squeezes the inside. The flat length of a 90° bend is

$$BA = \tfrac{\pi}{2}(r + K t)$$

$r$ is the inside radius, $t$ the thickness (same unit) and $K$ about 0.4 to 0.45. Flat length = the two straight parts + $BA$.

### Stack-up
When parts sit in a row, the worst case is the sum of all their tolerances.

**Common mistake:** drawing an 8.00 mm printed hole for an 8.00 mm shaft. FDM holes come out small. Draw 8.2 to 8.4 mm, or drill it.
`,
  exercises: [
    {
      id: 'choose-process', kind: 'match',
      prompt: 'Choose the process for each part.',
      pairs: [
        ['One prototype enclosure for tomorrow', 'FDM 3D printing'],
        ['20 aluminium bearing blocks with an H7 bore', 'CNC milling'],
        ['50 steel chassis with folded sides', 'Laser cutting and bending'],
        ['50 000 identical plastic housings', 'Injection moulding'],
        ['A stepped steel shaft, round everywhere', 'CNC turning'],
      ],
      why: 'Quantity and shape decide. A mould costs thousands of dollars but each part then costs cents. Round parts are turned, because the work spins and the tool is simple. Folding a sheet is far cheaper than milling a box from a solid block.',
    },
    {
      id: 'sketch-mould-cost', kind: 'sketch',
      prompt: 'An injection mould costs USD 4000. After that, each housing costs USD 0.50. Draw the cost **per housing** against the number of housings. The dashed line is the same housing, 3D printed by a service.',
      x: { label: 'Number of housings', min: 500, max: 50000, log: true }, y: { label: 'Cost per housing (USD)', min: 0, max: 11 },
      handles: [500, 1000, 2000, 5000, 20000, 50000],
      target: (n) => 4000 / n + 0.5, tolerance: 0.6,
      given: [{ label: 'Printed, USD 6 each', f: () => 6 }],
      hint: 'Share the price of the mould between all housings. What remains when the number is very large?',
      why: 'At 500 pieces the mould adds USD 8 to each one, at 20 000 only USD 0.20. The two lines cross at about 730 pieces. Left of that, printing is cheaper, and you can still change the design for free.',
    },
    numeric({
      id: 'break-even',
      vars: { tool: [2500, 4000, 9000], a: [4, 6], b: [0.5, 1] },
      prompt: (v) => r`A mould costs USD ${v.tool} and each moulded part USD ${v.b}. A 3D printed part costs USD ${v.a} and needs no mould. From how many parts on is moulding cheaper? Give the smallest whole number.`,
      hint: 'How much do you save with each moulded part? How many savings pay for the mould?',
      answer: (v) => Math.floor(v.tool / (v.a - v.b)) + 1, unit: '', tolerance: 0,
      solution: (v) => r`Saved per part: ${v.a} − ${v.b} = USD ${v.a - v.b}.

${v.tool} / ${v.a - v.b} = ${(v.tool / (v.a - v.b)).toFixed(1)}. With one more whole part the mould has paid for itself: **${Math.floor(v.tool / (v.a - v.b)) + 1} parts**.

Do not order the mould too early. A change of the design can cost as much as a new mould, so sell the first series printed.`,
    }),
    {
      id: 'square-pocket', kind: 'choice',
      prompt: 'You ask a CNC shop for a 20 mm deep pocket that holds a square-cornered module. The quote is very high. You drew sharp inside corners. What is the best change?',
      options: [
        { text: 'Add a round relief at each corner, so the module fits and a tool can cut it', correct: true, why: 'A milling tool is round. Reliefs of, say, 3 mm radius that reach past each corner leave room for the square module and let a stiff 5 or 6 mm tool do the work.' },
        { text: 'Tighten the tolerance of the pocket, so the shop cuts the corners exactly', why: 'A round tool cannot make a sharp inner corner at any tolerance. The price would rise even more.' },
        { text: 'Make the pocket deeper, so the tool has more room at the bottom', why: 'Depth makes it worse: a long thin tool bends and must cut slowly.' },
        { text: 'Change to a softer metal, so a smaller tool can form a sharp corner', why: 'Softer metal cuts faster, but the corner still has the radius of the tool.' },
      ],
    },
    {
      id: 'hook-layers', kind: 'choice',
      prompt: 'A printed wall hook snapped where the arm meets the back plate. The break is flat and smooth. It was printed with the back plate flat on the bed and the arm growing straight up. How do you print the next one?',
      options: [
        { text: 'Lying on its side, so each layer runs through plate and arm in one piece', correct: true, why: 'A flat, smooth break is a separation between layers. On its side, the plastic lines follow the bend and carry the load.' },
        { text: 'The same way again, with 100 % infill to fill the inside of the arm', why: 'More plastic helps a little, but the load still pulls the layers apart, and the bond between layers is the weak place.' },
        { text: 'The same way again, in thinner layers so there are more bonds in total', why: 'Every layer joint carries the full load, one after the other. More joints do not share it.' },
        { text: 'Standing on the tip of the arm, so the plate is printed last', why: 'It would need much support, and the joints between layers still cross the arm, where the pull is highest.' },
      ],
    },
    {
      id: 'build-fit-gauge', kind: 'build',
      prompt: 'Make a fit gauge: a small plate that tells you the real clearance of your process.',
      steps: [
        'Model a plate 100 × 25 × 6 mm with six holes: 8.0, 8.1, 8.2, 8.3, 8.4 and 8.5 mm. Emboss the size beside each hole.',
        'Print it flat, or order it from a printing service. Let it cool.',
        'Try an 8 mm steel rod, or the smooth shank of an 8 mm drill, in each hole. Note: does not enter, needs pressure, slides, or wobbles.',
        'Measure the hole diameters with a caliper and make a table of drawn against real size.',
        'No printer? Use a caliper on five parts that slide in each other at home (pen and cap, a drawer runner, plug and socket) and note each clearance. Use the smallest one for the first question.',
      ],
      checks: [
        { ask: 'Clearance of the tightest fit that still slides: drawn hole minus 8 mm, or the difference you measured', unit: 'mm', min: 0.05, max: 0.55, low: 'Check with a second rod: many "8 mm" rods are only 7.9 mm. A clearance near zero should need pressure.', high: 'If the rod enters no hole, the first layer is squashed wide: chamfer the edge or adjust the nozzle height. Then print again.' },
        {
          ask: 'You need a hole in which an 8 mm rod sits firmly and does not turn. What do you do with your table?',
          options: [
            { text: 'Take the size that needed pressure, and use it in the next model', correct: true, why: 'Your own numbers are better than any rule of thumb. They are valid for this printer, this material and this direction of printing.' },
            { text: 'Draw exactly 8.00 mm, because the rod is 8 mm', why: 'Printed holes come out smaller than drawn. The rod would not enter, or it would split the layers.' },
            { text: 'Take the size that slides, and add glue in every case', why: 'Glue in a loose fit lets the rod sit crooked. It can help, but the fit must hold the position.' },
          ],
        },
      ],
      expect: 'On a normal FDM printer real holes are 0.1 to 0.3 mm smaller than drawn. The rod typically needs pressure at 8.1 to 8.2 mm and slides at 8.3 to 8.4 mm. Write your two numbers (press and slide) on the plate and use them in every later design.',
    },
    numeric({
      id: 'sliding-fit',
      vars: { d: [8, 12, 20] },
      prompt: (v) => {
        const [H, gu, gl] = h7g6[v.d]
        return r`A shaft of ${v.d} mm slides in a bore with an H7/g6 fit. From the ISO table: bore +${H} / 0 µm, shaft ${gu} / ${gl} µm. What is the largest clearance (difference in diameter) you can get?`
      },
      hint: 'When is the gap largest: with which bore and which shaft?',
      answer: (v) => (h7g6[v.d][0] - h7g6[v.d][2]) * 1e-6, unit: 'm',
      solution: (v) => {
        const [H, gu, gl] = h7g6[v.d]
        return r`Largest bore: ${v.d} mm + ${H} µm. Smallest shaft: ${v.d} mm − ${-gl} µm.

Clearance: ${H} − (${gl}) = **${H - gl} µm**. The smallest clearance is 0 − (${gu}) = ${-gu} µm, so it always slides.

FDM printing varies by 200 µm or more, so it cannot make this fit. Press in a metal or plastic bushing instead.`
      },
    }),
    numeric({
      id: 'thermal-growth',
      vars: { l: [0.2, 0.5, 1], dt: [30, 50], a: [12e-6, 23e-6, 70e-6] },
      prompt: (v) => r`${v.a === 12e-6 ? 'A steel' : v.a === 23e-6 ? 'An aluminium' : 'A printed PLA'} part is ${v.l} m long. It gets ${v.dt} °C warmer. Each metre of the material grows by ${Math.round(v.a * 1e6)} µm per °C. How much longer does the part get?`,
      hint: 'The growth is proportional to the length and to the change of temperature.',
      answer: (v) => v.l * v.dt * v.a, unit: 'm',
      solution: (v) => r`${v.l} m × ${v.dt} °C × ${Math.round(v.a * 1e6)} µm/(m·°C) = **${si(v.l * v.dt * v.a, 'm')}**.

Compare that with your tolerances: ${v.l * v.dt * v.a > 2e-4 ? 'it is more than a milled part may be wrong. Give long parts a slot instead of a second round hole, so that they can grow.' : 'it is small, but it already matters for a bearing seat or a measuring device.'} Two materials screwed together bend when they grow by different amounts.`,
    }),
    numeric({
      id: 'flat-length',
      vars: { a: [40, 60], b: [20, 25], t: [1, 1.5, 2] },
      prompt: (v) => r`An L-bracket is bent from ${v.t} mm steel with outside legs of ${v.a} mm and ${v.b} mm. The inside bend radius equals the thickness, and K = 0.44. How long must the flat blank be?`,
      hint: 'Which length of each leg stays straight? Take away both the thickness and the radius.',
      answer: (v) => (v.a + v.b - 4 * v.t + bend(v.t)) / 1000, unit: 'm', tolerance: 0.003,
      solution: (v) => r`Straight parts: ${v.a} − ${2 * v.t} = ${v.a - 2 * v.t} mm and ${v.b} − ${2 * v.t} = ${v.b - 2 * v.t} mm (thickness and radius removed).

Bend: $\tfrac{\pi}{2}(r+Kt)$ = 1.5708 × (${v.t} + 0.44 × ${v.t}) = ${bend(v.t).toFixed(3)} mm.

Flat length: ${v.a - 2 * v.t} + ${v.b - 2 * v.t} + ${bend(v.t).toFixed(3)} = **${(v.a + v.b - 4 * v.t + bend(v.t)).toFixed(2)} mm**.

Simply adding the legs gives ${v.a + v.b} mm, which is ${(4 * v.t - bend(v.t)).toFixed(2)} mm too long. Ask the shop for its own K or bend table before the final version.`,
    }),
    {
      id: 'lab-tolerance-stack', kind: 'lab', lab: 'tolerance-stack',
      prompt: 'Fit a row of parts into a slot. Compare the worst case with what really happens in 1000 sets, and find out which tolerance is worth paying for.',
    },
    numeric({
      id: 'statistical-stack',
      vars: { a: [0.05, 0.1], b: [0.1, 0.2], c: [0.2, 0.3] },
      prompt: (v) => r`Three parts in a row have tolerances of ±${v.a}, ±${v.b} and ±${v.c} mm. In a large series it is very rare that all are at their limit together. The **statistical** tolerance of the row is the square root of the sum of the squares. How large is it?`,
      hint: 'Square each one, add, and take the root. Compare the result with the largest single tolerance.',
      answer: (v) => Math.hypot(v.a, v.b, v.c) / 1000, unit: 'm',
      solution: (v) => {
        const s = Math.hypot(v.a, v.b, v.c)
        return r`$\sqrt{${v.a}^2+${v.b}^2+${v.c}^2}$ = **±${s.toFixed(3)} mm**.

The worst case would be ±${(v.a + v.b + v.c).toFixed(2)} mm. The statistical value is close to the largest tolerance alone (±${v.c} mm), so improve that one first.

Use the statistical value only for many parts whose sizes scatter around the middle. For a single prototype, or when a failure is dangerous, use the worst case.`
      },
    }),
    numeric({
      id: 'enclosure-height',
      vars: { s: [5, 8], c: [12.5, 20], tb: [0.1, 0.3] },
      prompt: (v) => r`Design decision. Inside a box, a PCB stands on spacers. From the floor up: spacer ${v.s} ± 0.1 mm, PCB 1.6 ± 0.16 mm, tallest capacitor ${v.c} ± 0.5 mm. The box is ${v.tb === 0.1 ? 'CNC milled' : '3D printed'}: its inside height can be ${v.tb} mm off. At least 0.5 mm of air must remain in the worst case. What nominal inside height do you draw?`,
      hint: 'In the worst case, every part is as tall as allowed. And the box?',
      answer: (v) => (v.s + 1.6 + v.c + 0.5 + 0.1 + 0.16 + 0.5 + v.tb) / 1000, unit: 'm', tolerance: 0.003,
      solution: (v) => r`Nominal stack: ${v.s} + 1.6 + ${v.c} = ${+(v.s + 1.6 + v.c).toFixed(2)} mm.

Tolerances of the parts: 0.1 + 0.16 + 0.5 = 0.76 mm. The box can be ${v.tb} mm too low.

Height: ${+(v.s + 1.6 + v.c).toFixed(2)} + 0.76 + ${v.tb} + 0.5 = **${(v.s + 1.6 + v.c + 1.26 + v.tb).toFixed(2)} mm**.

The capacitor has the largest tolerance. Its maximum height is in the datasheet drawing, not in the name of the package.`,
    }),
  ],
} satisfies Lesson

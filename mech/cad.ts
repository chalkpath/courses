import { numeric } from '../../lib/numeric'
import type { Lesson } from '../../types'

const r = String.raw
const hole = Math.PI / 4

export default {
  id: 'cad',
  title: 'CAD and engineering drawings',
  goal: 'After this you can model a parametric part, check it by its mass, and read or make the drawing a workshop needs.',
  videos: [
    { id: 'E14m5hf6Pvo', focus: 'A first complete part in FreeCAD. Follow along with the program open, and pause often.' },
    { id: 'ht9GwXQMgpo', focus: 'How to read an engineering drawing: its views, sections and dimensions.' },
    { id: 'l_3k1qMq9AI', focus: 'The same skills in Onshape, which runs in the browser, if FreeCAD does not suit your computer.', optional: true },
    { id: 'G7wnGeR_69k', focus: 'GD&T: the symbols that control shape and position, not only size.', optional: true },
  ],
  notes: r`
**CAD** (computer-aided design) describes a part as a list of steps. In **parametric** CAD you change one number and the whole part follows.

### How a part is made
1. **Sketch**: a flat outline on a plane.
2. **Constraints**: rules (horizontal, equal, 20 mm) until nothing can move. The sketch is then *fully constrained*.
3. **Feature**: pad (add material), pocket (remove), hole, fillet (rounded edge).
4. Repeat. Put important sizes in a spreadsheet and refer to them by name.

Free tools: **FreeCAD** (offline, open source) and **Onshape** (browser; free plan documents are public).

### Files
| File | For |
|---|---|
| STEP | Exact shape, for other CAD programs and CNC shops |
| STL, 3MF | Triangles, for 3D printing |
| DXF | Flat outline, for laser cutting or a PCB outline |
| PDF drawing | Tolerances, threads, material, finish |

### Drawings
Views are projections of one part. In **first-angle** projection (common in Europe and Brazil) the view from the right is drawn on the left. In **third-angle** (USA) it is drawn on the right. The cone symbol in the title block says which. Solid lines are visible edges, dashed lines hidden ones, dash-dot lines are centre lines.

Dimension from a **datum**, a surface you can really measure from, and give each size once.

**Sanity check:** mass = volume × density. Aluminium 2.70, steel 7.85, PLA 1.24 g/cm³.

**Common mistake:** a STEP file without a drawing. The shop cannot see which hole is critical.
`,
  exercises: [
    {
      id: 'free-sketch', kind: 'choice',
      prompt: 'You sketch a rectangle in FreeCAD. Its sides are horizontal and vertical, and you gave it a width of 60 mm and a height of 40 mm. The program still reports 2 degrees of freedom. What is missing?',
      options: [
        { text: 'The position: tie one corner or the centre to the origin', correct: true, why: 'Shape and size are fixed, but the rectangle can still slide in x and in y. That makes exactly two free movements.' },
        { text: 'The angles: set each of the four corners to 90 degrees', why: 'Horizontal and vertical sides already make right angles. More angle constraints would be redundant.' },
        { text: 'The other two sides: give them 60 mm and 40 mm as well', why: 'Opposite sides of a rectangle follow automatically. Adding them would over-constrain the sketch.' },
        { text: 'The thickness: set how far the sketch will be extruded', why: 'Thickness belongs to the pad feature. A sketch is flat and knows nothing about it.' },
      ],
    },
    numeric({
      id: 'circle-freedom',
      vars: { n: [3, 4, 5, 6, 8] },
      prompt: (v) => r`You draw ${v.n} loose circles in a sketch. A circle has 3 degrees of freedom: x, y and its diameter. Then you make all of them **equal** and put all centres on one **horizontal** line. How many degrees of freedom does the sketch still have?`,
      hint: 'To make all circles equal, how many constraints of the type "this one equals that one" do you need?',
      answer: (v) => v.n + 2, unit: '', tolerance: 0,
      solution: (v) => r`Start: ${v.n} × 3 = ${3 * v.n}.

Equal: ${v.n - 1} constraints, because the first circle has nothing to be equal to. Horizontal: ${v.n - 1} more, for the same reason.

Left: ${3 * v.n} − 2 × ${v.n - 1} = **${v.n + 2}**. They are: one common diameter, one common height, and ${v.n} positions along the line. An "equal distance" constraint and a few dimensions remove the rest.`,
    }),
    {
      id: 'projection', kind: 'choice',
      prompt: 'A drawing from a German supplier shows the front view, and to the LEFT of it a second view with a keyway. The title block has the first-angle symbol. On which side of the real part is the keyway?',
      options: [
        { text: 'On the right side, because first-angle views land on the opposite side', correct: true, why: 'In first angle the part sits between you and the paper. What you see from the right is projected onto the left.' },
        { text: 'On the left side, because each view is placed on the side it shows', why: 'That is third-angle projection, the American convention. Mixing them up produces mirrored parts.' },
        { text: 'On the back, because side views are always drawn on the right', why: 'A back view is drawn at the far end of the row. The left place is for a view from one side.' },
        { text: 'On both sides, because a side view shows the part as symmetric', why: 'A view only shows what is seen from one direction. Features of the other side appear as dashed lines, if at all.' },
      ],
    },
    {
      id: 'build-bracket', kind: 'build',
      prompt: 'Model a parametric L-bracket in FreeCAD (Part Design) or Onshape, and check it by its volume.',
      steps: [
        'Create named values: width = 40 mm, legA = 60 mm, legB = 40 mm, t = 4 mm, hole = 5.5 mm. The legs are outside lengths.',
        'Sketch the L profile (both legs t thick), fully constrain it, and pad it by width.',
        'Put two through holes with diameter hole in each leg. Tie their positions to the named values.',
        'Read the volume (in FreeCAD, select the body and use the measure tool or `Shape.Volume` in the Python console).',
        'Change t to 6 mm. The model must rebuild without errors. Read the volume again.',
        'Add a 3 mm fillet in the inner corner. Make a drawing with two views, all dimensions, material and scale.',
      ],
      checks: [
        { ask: 'Volume at t = 4 mm, before the fillet, in mm³', unit: 'mm³', min: 14950, max: 15010, low: 'Check the width of 40 mm and that there are only four holes of 5.5 mm.', high: '15 360: the holes are missing. About 16 260: the legs were drawn as inside lengths. 15 620: the corner was counted twice.' },
        { ask: 'Volume at t = 6 mm, before the fillet, in mm³', unit: 'mm³', min: 21940, max: 22040, low: 'If a leg became shorter, its length is tied to a face that moves. Constrain the outside lengths.', high: 'Did the holes get deeper together with the leg? They must go through all of the material.' },
        {
          ask: 'What did the inner fillet do to the volume?',
          options: [
            { text: 'It became a little larger', correct: true, why: 'A fillet in an inner corner adds material: about 77 mm³ here. It also lowers the stress in the corner.' },
            { text: 'It became a little smaller', why: 'That is a fillet on an outer edge. You selected the wrong edge.' },
            { text: 'It stayed exactly the same', why: 'Then the fillet was not made. Look for an error in the model tree.' },
          ],
        },
      ],
      expect: 'Before the fillet: 14 980 mm³ at t = 4 mm and 21 990 mm³ at t = 6 mm. In solid PLA that is 18.6 g and 27.3 g. If holes move to odd places when t changes, they are attached to a face that moves: refer them to the origin planes.',
    },
    {
      id: 'which-file', kind: 'match',
      prompt: 'What do you send in each case?',
      pairs: [
        ['A CNC shop must machine your aluminium block', 'STEP file and PDF drawing'],
        ['A 3D printing service prints your enclosure', 'STL or 3MF file'],
        ['A laser cutter cuts a flat acrylic front panel', 'DXF file'],
        ['A colleague must continue your FreeCAD design', 'Native FCStd file'],
        ['You want the PCB inside the assembly in CAD', 'STEP export from KiCad'],
      ],
      why: 'STEP keeps exact surfaces but not the history of steps, so a colleague needs the native file. STL is only triangles: a round hole becomes a polygon. A drawing carries what geometry cannot: tolerance, thread, material and finish.',
    },
    numeric({
      id: 'motor-hole-circle',
      vars: { s: [16, 31, 47.14, 23] },
      prompt: (v) => r`A stepper motor has four mounting holes at the corners of a ${v.s} mm square. You want to place them with one circular pattern around the shaft. What diameter must that circle have?`,
      hint: 'The circle passes through opposite corners of the square.',
      answer: (v) => v.s * Math.SQRT2 / 1000, unit: 'm', tolerance: 0.005,
      solution: (v) => r`The diameter is the diagonal of the square: ${v.s} × √2 = **${(v.s * Math.SQRT2).toFixed(2)} mm**.

In CAD it is safer to constrain the square itself with ${v.s} mm, because that is the number in the motor datasheet.`,
    }),
    numeric({
      id: 'plate-mass',
      vars: { t: [4, 5, 8], rho: [1.24, 2.7, 7.85] },
      prompt: (v) => r`Check your CAD model by hand. A motor plate is 80 mm × 60 mm × ${v.t} mm, with one 22 mm hole and four 5.5 mm holes through it. The density is ${v.rho} g/cm³. What is its mass in grams?`,
      hint: 'Find the net area first, then the volume. 1 cm³ is 1000 mm³.',
      answer: (v) => (80 * 60 - hole * (22 ** 2 + 4 * 5.5 ** 2)) * v.t / 1000 * v.rho, unit: 'g',
      solution: (v) => {
        const [big, small] = [hole * 22 ** 2, hole * 4 * 5.5 ** 2]
        const a = 4800 - big - small
        return r`Plate: 80 × 60 = 4800 mm². Large hole: ${big.toFixed(1)} mm². Four small holes: ${small.toFixed(1)} mm².

Net area: ${a.toFixed(1)} mm². Volume: × ${v.t} mm = ${(a * v.t / 1000).toFixed(2)} cm³.

Mass: × ${v.rho} = **${(a * v.t / 1000 * v.rho).toFixed(1)} g**.

If CAD shows a value 1000 times different, a unit is wrong. If it is a little too heavy, a hole does not go all the way through.`
      },
    }),
    {
      id: 'build-motor-plate', kind: 'build',
      prompt: 'Model a plate for a NEMA 17 stepper motor and send it through the file formats that a shop would use.',
      steps: [
        'Create named values: width 80 mm, height 60 mm, t = 5 mm, holeSquare = 31 mm, boss = 22 mm, screw = 3.4 mm.',
        'Model the plate with the 22 mm hole in its centre and four 3.4 mm holes at the corners of a square with side holeSquare. Read the volume.',
        'Change holeSquare to 47.14 mm, boss to 38.1 mm and screw to 5.5 mm (a NEMA 23 motor). The model must rebuild without errors. Look at the edges of the plate. Then change back to NEMA 17.',
        'Export the plate as STEP and as STL. Use a coarse setting for the STL.',
        'Open a new, empty document and import both files. Zoom in on the large hole of each one.',
        'Read the volume of the imported STEP body.',
      ],
      checks: [
        { ask: 'Volume of the NEMA 17 plate, in mm³', unit: 'mm³', min: 21850, max: 21970, low: 'Is the plate 5 mm thick, and are there exactly four small holes of 3.4 mm?', high: '24 000 is the plate without holes. About 22 100 means that the four small holes are missing or do not go through.' },
        {
          ask: 'What happened with the NEMA 23 values?',
          options: [
            { text: 'It rebuilds, but only about 4 mm of material is left beside the screws', correct: true, why: '(60 − 47.14 − 5.5) / 2 = 3.7 mm. The model works, but the design needs a larger plate. A model that rebuilds is not automatically a good part.' },
            { text: 'The holes cut through the edges of the plate', why: 'The outer edge of the screw holes is 26.3 mm from the centre, and the plate reaches 30 mm. Check the height of 60 mm and the centring of the square.' },
            { text: 'The large hole and the screw holes run into each other', why: 'The screw holes are 33.3 mm from the centre, and the large hole has a radius of 19 mm. Check that holeSquare is the side of the square, not its diagonal.' },
          ],
        },
        {
          ask: 'What does the large hole look like in the imported STL?',
          options: [
            { text: 'A polygon with straight sides, while the STEP hole is a true circle', correct: true, why: 'STL knows only flat triangles. For a print you choose a fine setting and it does not matter. For CNC you send STEP.' },
            { text: 'A true circle in both files, because the size is the same', why: 'Zoom in closer or choose a coarser export: STL cannot describe a curve.' },
            { text: 'A true circle, but the imported STL has lost its thickness', why: 'STL does keep the full 3D shape. It loses the curves, the units and the history.' },
          ],
        },
      ],
      expect: 'By hand: 80 × 60 = 4800 mm², minus 380.1 mm² for the large hole and 36.3 mm² for the four screws, times 5 mm = 21 918 mm³. The STEP file gives the same volume again. The STL has no units either: if a printed part comes out 25.4 times too small or too large, somebody mixed inches and millimetres.',
    },
    {
      id: 'thread-missing', kind: 'choice',
      prompt: 'You send a shop only the STEP file of an aluminium block. It has four 3.3 mm holes for M4 screws. The parts come back with four smooth 3.3 mm holes, and no screw fits. Who made the mistake, and how do you avoid it?',
      options: [
        { text: 'You did: a drawing must say that the holes are M4 threads', correct: true, why: 'The STEP file only shows round holes of 3.3 mm, and that is what you got. A thread needs a note such as "4 × M4, 8 mm deep" on a drawing.' },
        { text: 'You did: the holes must be modelled as 4.0 mm for M4', why: 'Then there would be no material left for the thread. The hole before cutting an M4 thread is 3.3 mm, so your model was right.' },
        { text: 'The shop did: 3.3 mm is always the hole for an M4 thread', why: 'It is a strong hint, but 3.3 mm can also be a hole for a pin or for air. A good shop asks, but it does not have to guess.' },
        { text: 'Nobody did: threads are always cut later, by the customer', why: 'Shops cut threads every day, if you ask for them. It costs little compared with doing it by hand afterwards.' },
      ],
    },
    {
      id: 'modelling-order', kind: 'order',
      prompt: 'Put the steps for a clean parametric bracket in order.',
      steps: [
        'Write down what the part must connect to: motor holes, screws, clearances',
        'Enter the key sizes as named values in a spreadsheet',
        'Sketch the main profile from the origin and constrain it fully',
        'Pad the sketch to make the main body',
        'Add holes and pockets that refer to the named values',
        'Add fillets and chamfers to the edges',
        'Change one value to test that the whole part follows',
        'Make the drawing and export the files',
      ],
      why: 'The interfaces decide the sizes, so they come first. Fillets come late because they change edges that other features may refer to. The change test comes before the drawing: a model that breaks there would break later at a worse moment.',
    },
    numeric({
      id: 'chain-dimensions',
      vars: { n: [4, 5, 6, 8], t: [0.05, 0.1, 0.2] },
      prompt: (v) => r`Design decision. A rail has ${v.n} holes in a row for a circuit board. On drawing 1, the first hole is dimensioned from the end of the rail and every other hole from the hole before it. Each dimension has a tolerance of ±${v.t} mm. How far can the **last** hole be from its right place, measured from the end of the rail?`,
      hint: 'How many dimensions lie between the end of the rail and the last hole? In the worst case all of them are wrong in the same direction.',
      answer: (v) => v.n * v.t / 1000, unit: 'm',
      solution: (v) => r`${v.n} dimensions in a chain, each up to ${v.t} mm wrong: ${v.n} × ${v.t} = **${+(v.n * v.t).toFixed(2)} mm**.

On a better drawing 2, every hole is dimensioned from the same end of the rail (the datum). Then each hole is at most ${v.t} mm wrong, for the same price. ${v.n * v.t > 0.5 ? 'With drawing 1, the last screw would probably not go through the board.' : 'Even when drawing 1 is still good enough, the drawing from a datum is the safer habit.'}`,
    }),
  ],
} satisfies Lesson

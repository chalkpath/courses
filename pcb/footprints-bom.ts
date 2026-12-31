import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const mm = (v: number) => `${Number((v * 1000).toPrecision(4))} mm`
const RATINGS = [0.0625, 0.1, 0.125, 0.25, 0.5, 1]
const PACKAGE: Record<number, string> = { 0.0625: '0402', 0.1: '0603', 0.125: '0805', 0.25: '1206', 0.5: '1210', 1: '2512' }
const rating = (p: number) => RATINGS.find((x) => x >= 2 * p) ?? NaN

export default {
  id: 'footprints-bom',
  title: 'Footprints, part selection and the BOM',
  goal: 'After this you can check or draw a footprint from a datasheet, and choose parts that fit, survive and can be bought.',
  videos: [
    { id: '4YSZwcUSgJo', focus: 'How to assign footprints in KiCad, add part-number fields for the BOM, and draw a custom footprint.' },
    { id: 'muCWv5pqpcI', focus: 'What each layer of a good footprint is for: land, solder mask, paste, courtyard, outline and pin 1 mark.' },
    { id: 'KtuYqAZXx-8', focus: 'A repeatable way to go from a block diagram to a chosen part, with less risk.' },
  ],
  notes: r`A **footprint** is the copper, mask and drawing that one part needs on the board. The symbol says what a pin *does*. The footprint says where it *is*. The pin **number** is the only link between them.

| Footprint layer | Job |
|---|---|
| Copper pad (land) | the part is soldered here |
| Solder mask | opening in the green coat |
| Paste | opening in the steel stencil |
| Courtyard | keep-out area for other parts |
| Silkscreen | outline and pin 1 mark |

Chip sizes have two code systems. Imperial 0603 is 1.6 × 0.8 mm, and its *metric* code is 1608. A metric 0603 also exists and is far smaller, so always look at the millimetres.

**BOM** (bill of materials): one line per different part, with references, quantity, value, package and the exact **MPN** (manufacturer part number). "10 µF 0805" is not a part. The voltage rating and dielectric are missing.

### Choosing a part
1. Limits: voltage, current, power, temperature, with margin.
2. Package that you can solder and inspect.
3. In stock, active life cycle, and a second source if possible.
4. Price, last.

Resistor rule: use at most half of the rated power.

**Common mistake:** trusting a downloaded footprint. Check pitch, pad size, pin 1 and *top view or bottom view* against the datasheet, then print it 1:1 and put the real part on the paper.`,
  exercises: [
    {
      id: 'chip-sizes', kind: 'match',
      prompt: 'A drawing gives only imperial codes. Match each one to its body size.',
      pairs: [['0402', '1.0 × 0.5 mm'], ['0603', '1.6 × 0.8 mm'], ['0805', '2.0 × 1.25 mm'], ['1206', '3.2 × 1.6 mm']],
      why: 'The code gives length and width in hundredths of an inch: 0603 is about 0.06 in × 0.03 in, so 1.5 × 0.76 mm, and the real part is 1.6 × 0.8 mm. For a first board soldered by hand, 0805 or 0603 is comfortable.',
    },
    numeric({
      id: 'pad-row', reps: 3,
      hint: 'Five fingers have only four gaps between them.',
      vars: { pins: [8, 14, 16, 20], pitch: [0.5e-3, 0.65e-3, 0.8e-3, 1.27e-3] },
      prompt: v => r`You draw a footprint for a ${v.pins}-pin package with two rows of pins and a pitch of ${mm(v.pitch)}. What is the distance from the centre of the first pad to the centre of the last pad **in one row**? Type the unit too, for example 4.2 mm.`,
      answer: v => (v.pins / 2 - 1) * v.pitch,
      unit: 'm',
      tolerance: 0.005,
      solution: v => r`One row has ${v.pins} / 2 = ${v.pins / 2} pads, so there are ${v.pins / 2 - 1} gaps.

Distance = ${v.pins / 2 - 1} × ${mm(v.pitch)} = **${mm((v.pins / 2 - 1) * v.pitch)}**

This is the fastest check of a downloaded footprint. A pitch error of 0.05 mm looks harmless on one pin, but it adds up along the row until the last pins miss their pads.`,
    }),
    numeric({
      id: 'drill',
      hint: 'The plated hole may come back smaller than you ordered. Start from the lead and add both allowances.',
      vars: { lead: [0.5e-3, 0.8e-3, 1e-3, 1.3e-3] },
      prompt: v => r`A connector has round leads with a **maximum** diameter of ${mm(v.lead)}. Your house rule: the finished hole must be at least 0.20 mm larger than the largest lead. The board maker may deliver a finished hole up to 0.08 mm smaller than ordered. Which hole diameter do you put in the footprint? Type the unit.`,
      answer: v => v.lead + 0.28e-3,
      unit: 'm',
      tolerance: 0.01,
      solution: v => r`Smallest hole allowed = ${mm(v.lead)} + 0.20 mm = ${mm(v.lead + 0.2e-3)}.

The maker may take away 0.08 mm, so order ${mm(v.lead + 0.2e-3)} + 0.08 mm = **${mm(v.lead + 0.28e-3)}**.

The gap is needed so that solder can climb through the hole. For a *square* pin use its diagonal: a 0.64 mm header pin is 0.91 mm across the corners.`,
    }),
    {
      id: 'bom-lines', kind: 'match',
      prompt: 'A buyer reads five lines of your BOM and calls you about each one. Match the line to the information that is missing.',
      pairs: [
        ['10 µF ceramic, 0805', 'Voltage rating and dielectric'],
        ['Crystal, 8 MHz, 3.2 × 2.5 mm', 'Load capacitance'],
        ['Pin header, 1 × 6, through hole', 'Pitch'],
        ['Inductor, 10 µH, 4 × 4 mm', 'Saturation current and wire resistance'],
        ['Shunt resistor, 10 mΩ, 2512', 'Tolerance and temperature coefficient'],
      ],
      why: 'Each missing value is the one that decides if the part works in your circuit. The buyer cannot guess it. An exact MPN answers all these questions at once, and the description lets somebody look for a replacement.',
    },
    {
      id: 'sot23-swap', kind: 'choice',
      prompt: 'A new board has a MOSFET in a SOT-23 package. The motor never runs, and the microcontroller pin that should drive the gate stays below 1 V even when the firmware sets it high. The symbol has D = 1, G = 2, S = 3. The datasheet, top view, says G = 1, S = 2, D = 3. What is the real error?',
      options: [
        { text: 'The pin numbers of the symbol do not match this transistor', correct: true, why: 'KiCad joins symbol pin 1 to pad 1 and asks no questions. Here the drain net went to the gate pad, the gate net to the source pad and ground to the drain pad. The body diode (and the channel) then pulls the microcontroller pin to ground, and no current can flow through the motor. SOT-23 describes a body, and different transistors use different pinouts in it.' },
        { text: 'The footprint has the wrong pitch for a three-pin SOT-23', why: 'With a wrong pitch the part would not sit on its pads. Here it soldered well. The nets arrive at the wrong pads.' },
        { text: 'The part was soldered upside down by the assembler', why: 'A SOT-23 has bent leads, so an upside-down part is easy to see. The numbers in the prompt already explain the fault.' },
        { text: 'The gate needs a resistor in series before it can control', why: 'A gate resistor slows the edges. A missing one does not hold the pin near ground.' },
      ],
    },
    {
      id: 'bias-sketch', kind: 'sketch',
      prompt: 'A small 10 µF, 6.3 V, X5R capacitor (0603) is measured at different DC voltages. At 0 V it has 100 % of its value. Draw what you expect up to its rated voltage. The dashed line is what the label promises.',
      x: { label: 'DC voltage', min: 0, max: 6.3, unit: 'V' }, y: { label: 'Capacitance left', min: 0, max: 120, unit: '%' },
      handles: [0, 1.5, 3.3, 5, 6.3], target: v => 100 / (1 + (v / 3.5) ** 2), tolerance: 14,
      given: [{ label: 'Label', f: () => 100 }],
      hint: 'It is a class 2 ceramic in a small body. Do you expect more or less than half at 5 V?',
      why: 'This is the typical shape, and the exact curve differs for each MPN. The loss is small at first and then becomes steep: about half is gone at 3.3 V, and near the rated voltage only a quarter is left. The same 10 µF in a 1206 body with a 25 V rating loses far less. Always open the curve in the tool of the manufacturer.',
    },
    {
      id: 'cap-substitute', kind: 'choice',
      prompt: 'The BOM asks for 10 µF, 16 V, X5R, 0805 on a 5 V rail. It is out of stock. The buyer offers 10 µF, 6.3 V, X5R, 0402 and says "same value, and 6.3 V is more than 5 V". What do you answer?',
      options: [
        { text: 'No: at 5 V the small part keeps only a fraction of its 10 µF', correct: true, why: 'Class 2 ceramics (X5R, X7R) lose capacitance under DC voltage, and small bodies lose the most. The curve in the manufacturer\'s tool often shows less than half left near the rated voltage.' },
        { text: 'No: a 6.3 V capacitor breaks down as soon as it sees 5 V', why: '5 V is inside the rating, so it should not break down. The problem is lost capacitance and thin margin.' },
        { text: 'Yes: value and dielectric are equal, so the parts are equal', why: 'The value is measured at about 0 V DC. X5R describes the change with temperature and says nothing about the change with voltage.' },
        { text: 'Yes: a smaller body has less inductance, so it is always better', why: 'The lower inductance is real, but this part is there to store charge, and most of the capacitance is gone at 5 V.' },
      ],
    },
    {
      id: 'capacitor-rating', kind: 'tap',
      prompt: 'U1 makes 5 V from 24 V, and U2 makes 3.3 V from 5 V. Your rule for ceramic capacitors is to use at most 60 % of the rated voltage. Which capacitor must be changed on the BOM?',
      parts: [
        { t: 'TERM', at: [0, 0], label: '24 V' }, { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'C', id: 'C1', a: [2, 0], b: [2, 3], label: 'C1 25 V' }, { t: 'GND', at: [2, 3] }, { t: 'DOT', at: [2, 0] },
        { t: 'R', a: [5, 0], b: [8, 0], label: 'U1' }, { t: 'W', a: [8, 0], b: [13, 0] }, { t: 'C', id: 'C2', a: [10, 0], b: [10, 3], label: 'C2 16 V' }, { t: 'GND', at: [10, 3] }, { t: 'DOT', at: [10, 0] },
        { t: 'R', a: [13, 0], b: [16, 0], label: 'U2' }, { t: 'W', a: [16, 0], b: [20, 0] }, { t: 'C', id: 'C3', a: [18, 0], b: [18, 3], label: 'C3 6.3 V' }, { t: 'GND', at: [18, 3] }, { t: 'DOT', at: [18, 0] },
        { t: 'TERM', at: [20, 0], label: '3.3 V' },
      ],
      answer: ['C1'],
      hint: 'Divide the voltage on each capacitor by its rating.',
      why: 'C1 works at 24 / 25 = 96 % of its rating, and any spike on the input goes over it. It also keeps little of its capacitance there. Take 50 V: 24 / 50 = 48 %. The other two are at 5 / 16 = 31 % and 3.3 / 6.3 = 52 %.',
      wrong: { C2: '5 V on a 16 V part is 31 % of the rating. That is comfortable.', C3: '3.3 V on a 6.3 V part is 52 %. It is inside the rule, although you should still check how much capacitance is left.' },
    },
    {
      id: 'indicator-24v', kind: 'circuit',
      prompt: 'A power LED sits directly on the 24 V input. Choose R1 so that the LED gets at least 2 mA, and so that you can use a 0603 resistor (rated 100 mW) at no more than half of its rating.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 24 }, { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 1000 },
        { t: 'LED', id: 'D1', a: [5, 3], b: [5, 6], value: 2 }, { t: 'W', a: [5, 6], b: [0, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'dc' }, probes: [],
      adjust: [{ id: 'R1', min: 330, max: 100000, e12: true }],
      goals: [{ text: 'LED current, at least 2 mA', measure: { i: 'D1' }, min: 0.002 }, { text: 'Heat in R1, at most 50 mW', measure: { p: 'R1' }, max: 0.05 }],
      solution: { R1: 10000 },
      hint: 'R1 has about 22 V across it. Which current makes 50 mW with 22 V?',
    },
    numeric({
      id: 'order-quantity',
      hint: 'Calculate 5 % of the parts you need and compare it with 20 pieces. The larger one is the spare.',
      vars: { boards: [10, 30, 50, 100], each: [4, 9, 14] },
      prompt: v => r`You order parts for the machine assembly of ${v.boards} boards. Each board has ${v.each} capacitors of 100 nF, 0402. The assembler asks for spare parts, because the machine loses some: 5 % of the quantity, but never fewer than 20 pieces. How many capacitors do you order?`,
      answer: v => v.boards * v.each + Math.max(20, Math.ceil(v.boards * v.each * 0.05)),
      unit: '',
      tolerance: 0,
      solution: v => r`On the boards: ${v.boards} × ${v.each} = ${v.boards * v.each}

Spare: 5 % is ${(v.boards * v.each * 0.05).toFixed(1)}, so ${v.boards * v.each * 0.05 > 20 ? 'the 5 % count' : 'the minimum of 20 counts'}.

Order: ${v.boards * v.each} + ${Math.max(20, Math.ceil(v.boards * v.each * 0.05))} = **${v.boards * v.each + Math.max(20, Math.ceil(v.boards * v.each * 0.05))}**

A missing capacitor that costs less than a cent stops the whole assembly. For an expensive chip you order one or two spares and tell the assembler.`,
    }),
    {
      id: 'life-cycle', kind: 'choice',
      prompt: 'You start a product that will be built for five years. The motor driver you like has the status **NRND** (not recommended for new designs). A distributor has 12 000 pieces. A newer part from the same family is "active", but its footprint is different. What do you do?',
      options: [
        { text: 'Design with the active part now, while the footprint is still free', correct: true, why: 'NRND means that the manufacturer plans the end of the part. Before layout, the change costs an hour. After production starts, it costs a new board and new tests.' },
        { text: 'Use the NRND part, because 12 000 pieces are more than you need', why: 'The stock belongs to whoever buys first. It can be gone next month, and nobody promises a new batch.' },
        { text: 'Use the NRND part, because NRND only means that it is an old design', why: 'Old parts can stay "active" for decades. NRND is a clear warning about the future of this one.' },
        { text: 'Buy the parts for five years today, and keep the design as it is', why: 'This is an emergency measure for products that already exist. It binds money, and stored parts can age. Here you still have a free choice.' },
      ],
    },
    numeric({
      id: 'resistor-power',
      hint: 'Find the real power first. Then apply the "half of the rating" rule and go up the list.',
      vars: { v: [5, 12], r: [470, 1000, 2200] },
      prompt: v => r`A ${si(v.r, 'Ω')} resistor sits permanently across a ${si(v.v, 'V')} rail to discharge it. Your rule is to use at most 50 % of the rated power. Available ratings: 62.5 mW (0402), 100 mW (0603), 125 mW (0805), 250 mW (1206), 500 mW (1210), 1 W (2512). Which **rated power** do you put on the BOM?`,
      answer: v => rating(v.v ** 2 / v.r),
      unit: 'W',
      tolerance: 0.001,
      solution: v => {
        const p = v.v ** 2 / v.r
        return r`$P = V^2/R$ = (${si(v.v, 'V')})² / ${si(v.r, 'Ω')} = ${si(p, 'W')}

At 50 % use the rating must be at least 2 × ${si(p, 'W')} = ${si(2 * p, 'W')}.

The next one in the list is **${si(rating(p), 'W')}**, package ${PACKAGE[rating(p)]}.

The full rating is normally valid only up to 70 °C and falls after that. This is why the margin exists.`
      },
    }),
    {
      id: 'paper-test', kind: 'build',
      prompt: 'Draw one footprint from its datasheet and prove that it is right before it costs you a board.',
      steps: [
        'Choose the least common part of your project: a connector, a button or the sensor. Open the mechanical drawing and the "recommended land pattern".',
        'In the KiCad footprint editor, set the grid to a value that fits the pitch. Place the pads with the numbers of the datasheet.',
        'Add the courtyard, the body outline on the fabrication layer, and a pin 1 mark that stays visible after assembly.',
        'Measure three distances with the measurement tool: pitch, row to row, and total length over the pads.',
        'Print the footprint at 100 % scale. Measure a known length on the paper, then put the real part (or a cut-out of its drawing) on top.',
        'Add the field MPN to every symbol in your schematic and export the BOM as CSV.',
      ],
      checks: [
        { ask: 'What is the largest difference between your three measured distances and the datasheet drawing? Type the unit.', unit: 'm', min: 0, max: 0.05e-3, low: 'Give the size of the difference, without a sign.', high: 'Check if the drawing gives the distance between pad centres or between outer edges. Mixing them is the usual reason.' },
        { ask: 'Draw a line of 50 mm beside the footprint. How long is it on the printed paper? Type the unit.', unit: 'm', min: 49.5e-3, max: 50.5e-3, low: 'The printer made the page smaller. Switch off "fit to page" and set the scale to 100 %.', high: 'The printer made the page larger. Set the scale to 100 %.' },
        {
          ask: 'You put the part on the paper. What do you see?', options: [
            { text: 'Each lead lies on its pad, and pin 1 is at the mark', correct: true, why: 'This is the proof you wanted.' },
            { text: 'It fits only when I turn the paper over', why: 'You drew the bottom view. Mirror the footprint, and read the title of the drawing again.' },
            { text: 'The first leads fit, and the last ones miss', why: 'The pitch is a little wrong, and the error adds up along the row.' },
          ],
        },
      ],
      expect: 'The three distances agree with the drawing within 0.05 mm, and on paper each lead lies inside its pad with some pad visible at the toe. If the print is off by 2 to 5 %, the printer dialog used "fit to page". If the part matches only when you turn the paper over, you used the bottom view. In the BOM no line may have an empty MPN, and equal parts must share one line.',
    },
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const CELL_WH = 3 * 3.6 * 0.8 * 0.9

export default {
  id: 'batteries',
  title: 'Batteries, charging and protection',
  goal: 'After this you can charge a lithium cell correctly, check its protection, and size a pack for a given run time.',
  videos: [
    { id: 'Cq2P-Y39IXE', focus: 'Constant current first, then constant voltage: what happens to the cell in each phase.' },
    { id: 'vBIE0agqBW0', focus: 'Which protections a lithium product needs, and why one layer is not enough.' },
    { id: 'rT-1gvkFj60', focus: 'What a battery management board does in a pack with several cells in series.' },
    { id: 'A6mKd5_-abk', focus: 'A longer tutorial on lithium charging and how to select a charger chip.', optional: true },
    { id: 'f2yMs-JAyQM', focus: 'How a TP4056 decides that charging has finished, and how a connected load confuses it.', optional: true },
  ],
  notes: r`
**A lithium-ion cell stores a lot of energy and has narrow limits. The charger controls current and voltage, and a separate protection circuit disconnects the cell if anything fails.**

| Limit for a standard cell | Value |
|---|---|
| Full charge | 4.20 V ± 0.05 V, never more |
| Nominal | 3.6 to 3.7 V |
| Stop discharge | about 3.0 V (absolute limit 2.5 V for many) |
| Charging temperature | 0 to 45 °C, never below 0 °C |

**C-rate** is current relative to capacity: 0.5C on a 2000 mAh cell is 1 A, a normal charge. Follow the cell's datasheet.

**CC/CV charging.** *Constant current* until 4.2 V, then *constant voltage* while the current falls. Stop at 5 to 10 % of the set current. For the MCP73831: $I_{charge}$ = 1000 V ÷ $R_{PROG}$.

**Protection** (DW01A chip plus two MOSFETs) opens at about 4.3 V, 2.4 V or overcurrent. It is the last safety net, not a charger.

**Energy** in Wh = Ah × nominal V. Usable time in h = Wh × efficiency ÷ load in W.

### Safety rules, no exceptions

- Buy protected cells from known makers. Never use swollen, dented or salvaged cells.
- Never short, pierce, crush, heat or **solder to a bare cell**. Use holders or factory-welded tabs.
- Charge only with a lithium charger, on a non-flammable surface. Stay with it.
- Read the cell label. LiFePO₄ cells are full at 3.65 V: a 4.2 V charger overcharges them.
- Hot, swelling, hissing or smelling: do not touch it. Cut the charger's power if that is safe, leave, and call the fire service (193 in Brazil).
- Tape the terminals of old cells and take them to a collection point.

**Common mistake:** watching only the total voltage of a series pack. Cells drift apart, so each one must be monitored.
`,
  exercises: [
    numeric({
      id: 'set-charge-current',
      vars: { mah: [200, 400, 500, 800, 1000] },
      prompt: (v) => r`An MCP73831 charges a ${v.mah} mAh cell. The cell datasheet asks for a standard charge at 0.5C. $I_{charge}$ = 1000 V ÷ $R_{PROG}$. What resistor value do you calculate, in ohms, before you choose a standard part?`,
      answer: (v) => 1000 / (0.5 * v.mah * 1e-3),
      unit: 'Ω',
      hint: 'First turn 0.5C into amperes.',
      solution: (v) => r`0.5C = 0.5 × ${v.mah} mAh per hour = ${si(0.5 * v.mah * 1e-3, 'A')}.

$R_{PROG}$ = 1000 ÷ ${0.5 * v.mah * 1e-3} = **${si(1000 / (0.5 * v.mah * 1e-3), 'Ω')}**.

Choose the nearest standard value at or *above* this. A higher resistor charges more gently. The chip allows 2 kΩ (about 500 mA) to 67 kΩ (15 mA).`,
    }),
    {
      id: 'charge-lab',
      kind: 'lab',
      lab: 'cc-cv',
      prompt: 'Charge an empty 2.5 Ah cell without entering a danger zone. Discover which part of the charge fills most of the cell, which part takes most of the time, and what the voltage limit does to the final charge.',
    },
    numeric({
      id: 'c-rate',
      reps: 3,
      vars: { ah: [0.4, 1.5, 2.6, 3.5], c: [0.2, 0.5, 1, 2] },
      prompt: (v) => r`A cell holds ${v.ah * 1000} mAh. Which **current** is ${v.c}C?`,
      answer: (v) => v.ah * v.c,
      unit: 'A',
      hint: '1C is the current that would empty the cell in one hour.',
      solution: (v) => r`1C is ${si(v.ah, 'A')}. ${v.c}C = ${v.c} × ${si(v.ah, 'A')} = **${si(v.ah * v.c, 'A')}**. ${v.c > 1 ? 'Most cells accept this only for discharging. For charging it is too much.' : v.c < 1 ? 'This is a gentle current for most cells.' : 'Check the datasheet before you charge with 1C: many cells allow it, but they age faster.'}`,
    }),
    {
      id: 'sketch-charge-current',
      kind: 'sketch',
      prompt: 'A 2 Ah cell is charged with 1 A. After 90 minutes it reaches 4.2 V. From then on the current halves every 18 minutes. Draw the **charge current**.',
      x: { label: 'Time (min)', min: 0, max: 180 },
      y: { label: 'Charge current', min: 0, max: 1.4, unit: 'A' },
      handles: [0, 45, 90, 108, 126, 144, 180],
      target: (t) => (t <= 90 ? 1 : 2 ** (-(t - 90) / 18)),
      tolerance: 0.08,
      hint: 'In the first phase the charger holds the current. In the second phase it holds the voltage.',
      why: 'Constant current first: a flat line at 1 A. At 4.2 V the charger holds the voltage and the cell takes less and less: 0.5 A, 0.25 A, 0.125 A. The first phase brings 1.5 Ah in 90 minutes. The second one brings only about 0.4 Ah and takes just as long.',
    },
    {
      id: 'wrong-module', kind: 'choice',
      prompt: 'You buy a TP4056 module. Its programming resistor is 1.2 kΩ, which sets 1 A. Your cell is a 150 mAh pouch cell. What must you do?',
      options: [
        { text: 'Replace the resistor to get about 75 mA, or use a charger made for small cells', correct: true, why: '1 A into 150 mAh is 6.7C, more than ten times a standard charge. The cell would overheat. At 0.5C it needs 75 mA.' },
        { text: 'Nothing, because the cell only takes the current that it needs from the charger', why: 'That is true for a load on a voltage source. In the constant-current phase the charger decides the current and pushes the full 1 A.' },
        { text: 'Nothing, because the protection chip on the module limits the charge current', why: 'The protection acts at about 3 A or about 4.3 V. A 1 A charge looks perfectly normal to it.' },
        { text: 'Power the module from a USB port that can only deliver 500 mA', why: 'That is still 3.3C, and you depend on a weak supply as a safety device. The limit must be set in the charger.' },
      ],
    },
    numeric({
      id: 'charger-heat',
      vars: { vb: [3, 3.3, 3.7], i: [0.25, 0.4, 0.5] },
      prompt: (v) => r`A linear charger runs from 5 V USB and pushes ${si(v.i, 'A')} into a cell that is at ${si(v.vb, 'V')}. How many watts of heat are made inside the charger chip?`,
      answer: (v) => (5 - v.vb) * v.i,
      unit: 'W',
      hint: 'A linear charger is a linear regulator with a different control loop.',
      solution: (v) => r`$P = (V_{USB} - V_{cell})I$ = (5 − ${v.vb}) × ${v.i} = **${si((5 - v.vb) * v.i, 'W')}**.

The heat is greatest at the start of the constant-current phase, when the cell is lowest. Many chargers lower the current by themselves when they get hot, so a charge can take longer than you calculated. Keep the hot chip away from the cell.`,
    }),
    {
      id: 'table-protection',
      kind: 'grid',
      look: 'table',
      prompt: 'A protection board has two MOSFETs: one can block **charging**, the other can block **discharging**. The four columns are: normal, overcharged, empty, and a short circuit at the output. Which current is still allowed? 1 means allowed.',
      rows: [
        { label: 'cell above 4.3 V', given: '0100' }, { label: 'cell below 2.4 V', given: '0010' }, { label: 'output current too high', given: '0001' },
        { label: 'charging allowed', answer: '1011' }, { label: 'discharging allowed', answer: '1100' },
      ],
      hint: 'An overcharged cell should lose energy. An empty cell should get some.',
      why: 'The board blocks only the direction that does harm. An overcharged cell may still be discharged, and an empty cell may still be charged. This is why there are two MOSFETs and not one. But the board does not know the history of the cell: one that stayed below 2.5 V for a long time goes to recycling, even if the board would let you charge it.',
    },
    {
      id: 'monitor-divider',
      kind: 'circuit',
      prompt: 'A controller measures the cell voltage. Its pin accepts at most 3.3 V and has an input resistance of 10 MΩ. The divider is always connected to the cell, so it must take almost nothing. A 100 nF capacitor from the pin to ground (not drawn) keeps the voltage steady while the controller measures. Choose R1 and R2.',
      analysis: { type: 'dc' },
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 8], id: 'B1', value: 4.2 }, { t: 'W', a: [0, 0], b: [4, 0] }, { t: 'R', a: [4, 0], b: [4, 4], id: 'R1', value: 10e3 }, { t: 'DOT', at: [4, 4] }, { t: 'R', a: [4, 4], b: [4, 8], id: 'R2', value: 10e3 },
        { t: 'W', a: [4, 4], b: [9, 4] }, { t: 'TERM', at: [9, 4], label: 'pin' }, { t: 'DOT', at: [8, 4] }, { t: 'R', a: [8, 4], b: [8, 8], value: 10e6, label: 'pin 10 MΩ' }, { t: 'W', a: [0, 8], b: [8, 8] }, { t: 'GND', at: [4, 8] },
      ],
      adjust: [{ id: 'R1', min: 1000, max: 10e6, e12: true }, { id: 'R2', min: 1000, max: 10e6, e12: true }],
      probes: [{ at: [9, 4], name: 'pin' }],
      goals: [
        { text: 'Full cell (4.2 V): 2.9 V to 3.2 V at the pin', measure: { v: [9, 4] }, when: { B1: 4.2 }, min: 2.9, max: 3.2 },
        { text: 'At most 3 µA from the full cell', measure: { i: 'R1' }, when: { B1: 4.2 }, max: 3e-6 },
        { text: 'Empty cell (3.0 V): still at least 2.05 V at the pin', measure: { v: [9, 4] }, when: { B1: 3 }, min: 2.05 },
      ],
      solution: { R1: 390e3, R2: 1.2e6 },
      hint: 'The current limit gives the smallest total resistance. With values this large, count the pin in parallel with R2.',
    },
    numeric({
      id: 'protection-trip',
      vars: { vt: [0.12, 0.15, 0.18], rds: [21e-3, 25e-3, 30e-3] },
      prompt: (v) => r`A DW01A measures the voltage across two protection MOSFETs in series to detect overcurrent. Your chip trips at ${si(v.vt, 'V')} (datasheet range 120 to 180 mV). Each MOSFET has ${si(v.rds, 'Ω')}. At what current, in amperes, does it disconnect?`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: 'cell' }, { t: 'W', a: [0, 0], b: [9, 0] },
        { t: 'R', a: [0, 6], b: [4, 6], label: `Q1 ${si(v.rds, 'Ω')}` }, { t: 'R', a: [4, 6], b: [8, 6], label: `Q2 ${si(v.rds, 'Ω')}` },
        { t: 'W', a: [8, 6], b: [9, 6] }, { t: 'TERM', at: [9, 0], label: 'P+' }, { t: 'TERM', at: [9, 6], label: 'P-' },
      ],
      answer: (v) => v.vt / (2 * v.rds),
      unit: 'A',
      hint: 'Both MOSFETs carry the same current, so their resistances add.',
      solution: (v) => r`Total resistance: 2 × ${si(v.rds, 'Ω')} = ${si(2 * v.rds, 'Ω')}.

$I$ = ${si(v.vt, 'V')} ÷ ${si(2 * v.rds, 'Ω')} = **${si(v.vt / (2 * v.rds), 'A')}**.

The limit depends on chip tolerance, MOSFET resistance and temperature, so it is a coarse emergency trip. If your motor starts with more current than this, the pack switches off at every start.`,
    }),
    {
      id: 'fault-pack',
      kind: 'fault',
      prompt: 'This ready-made pack has three cells in series, 3.7 V each. The device needs 11 V, but it switches off or does not start. Measure at the balance connector (the two middle points) and at both ends of the fuse, with the load connected. (On a real pack, use insulated clips: a probe that slips between two pins shorts a cell.)',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 3], id: 'B3', value: 3.7 }, { t: 'BAT', a: [0, 3], b: [0, 6], id: 'B2', value: 3.7 }, { t: 'BAT', a: [0, 6], b: [0, 9], id: 'B1', value: 3.7 },
        { t: 'DOT', at: [0, 3] }, { t: 'W', a: [0, 3], b: [3, 3] }, { t: 'TERM', at: [3, 3], label: 'balance 2' }, { t: 'DOT', at: [0, 6] }, { t: 'W', a: [0, 6], b: [3, 6] }, { t: 'TERM', at: [3, 6], label: 'balance 1' },
        { t: 'FUSE', a: [0, 0], b: [4, 0], id: 'F1', value: 0.05, label: 'F1' }, { t: 'W', a: [4, 0], b: [8, 0] }, { t: 'R', a: [8, 0], b: [8, 9], value: 22, label: 'load 22 Ω' }, { t: 'W', a: [0, 9], b: [8, 9] }, { t: 'GND', at: [0, 9] },
      ],
      faults: [
        { id: 'B2', how: 'value', value: 2.1, why: 'The middle cell has only 2.1 V, the others are fine. The total of 9.5 V hides this. The cell is deeply discharged: the pack must go to recycling, not back to the charger.' },
        { id: 'B3', how: 'open', why: 'The two lower cells are right, but nothing arrives at the fuse. The connection of the top cell is broken.' },
        { id: 'B1', how: 'open', why: 'The connection of the bottom cell is broken. No current flows, so the load pulls the top of the pack to 0 V, and the middle points are below ground.' },
        { id: 'F1', how: 'open', why: 'All three cells are right and the full 11.1 V is before the fuse. After it there is nothing.' },
      ],
      hint: 'Subtract neighbouring readings. Each cell should give 3.7 V.',
    },
    {
      id: 'safe-or-not', kind: 'choice',
      prompt: 'Select every practice that is acceptable for a home project.',
      options: [
        { text: 'A protected cell in a holder, charged at 0.5C on a ceramic tile while you are in the room', correct: true, why: 'Protected cell, correct current, non-flammable surface, supervised. That is the standard to keep.' },
        { text: 'A fuse close to the positive terminal, in addition to the protection board', correct: true, why: 'The protection board can fail or be bypassed by a wiring fault. A fuse is a cheap independent layer.' },
        { text: 'Slowly charging a cell that was found at 1.2 V after months in a drawer', why: 'Deep discharge can dissolve copper inside the cell. It may short internally during a later charge. Recycle it.' },
        { text: 'Soldering wires quickly to a bare 18650 with a powerful iron', why: 'Heat damages the separator and the safety parts under the cap. Use a holder, or cells with factory spot-welded tabs.' },
        { text: 'Charging two cells in series to 8.4 V without watching each cell', why: 'If one cell is ahead it goes above 4.2 V while the total still looks right. Series packs need per-cell monitoring and balancing.' },
      ],
    },
    numeric({
      id: 'size-the-pack',
      vars: { p: [2, 5, 8], t: [5, 8, 12] },
      prompt: (v) => r`Design decision. A data logger uses ${si(v.p, 'W')} on average and must run ${v.t} hours. Each cell is 3000 mAh at 3.6 V nominal. You plan to use only 80 % of the capacity, for long life, and the converter is 90 % efficient. How many cells in parallel do you need? (A whole number.)`,
      answer: (v) => Math.ceil((v.p * v.t) / CELL_WH),
      unit: '', tolerance: 0,
      hint: 'Work in watt-hours. Find the energy that one cell can really deliver to the load.',
      solution: (v) => r`Energy needed: ${v.p} W × ${v.t} h = ${v.p * v.t} Wh.

One cell gives: 3 Ah × 3.6 V × 0.8 × 0.9 = 7.78 Wh.

${v.p * v.t} ÷ 7.78 = ${((v.p * v.t) / CELL_WH).toFixed(2)}, so you need **${Math.ceil((v.p * v.t) / CELL_WH)} cells**.

Parallel cells must be the same model and age, and at the same voltage before they are joined. Otherwise the fuller one charges the emptier one with a very large current. Buy such a pack ready-made.`,
    }),
    {
      id: 'code-charger-states',
      kind: 'code',
      prompt: `Write the brain of a lithium charger in C. \`next\` is called once per second with the present state, the cell voltage in **mV**, the charge current in **mA** and the temperature in **°C**. It returns the next state:

- In any state: a temperature below 0 or above 45 gives \`FAULT\`. So does a voltage below 2500 mV (the cell may be damaged) or above 4250 mV (the charger does not hold its limit). \`FAULT\` is never left.
- \`PRECHARGE\` (a small current for an empty cell) goes to \`CC\` at 3000 mV or more.
- \`CC\` goes to \`CV\` at 4200 mV or more.
- \`CV\` goes to \`DONE\` when the current is 100 mA or less.
- \`DONE\` goes back to \`CC\` below 4050 mV.

The names of the states already exist.`,
      prelude: 'enum { PRECHARGE, CC, CV, DONE, FAULT };\n',
      starter: `int next(int state, int mV, int mA, int temp) {
  switch (state) {
    case PRECHARGE:
      if (mV >= 3000) return CC;
      break;
    // the other states
  }
  return state;
}
`,
      tests: [
        { text: 'An empty cell stays in PRECHARGE.', call: 'next(PRECHARGE, 2800, 100, 25)', expect: 0 },
        { text: 'At 3000 mV the full current starts.', call: 'next(PRECHARGE, 3000, 100, 25)', expect: 1 },
        { text: 'At 4200 mV the voltage is held.', call: 'next(CC, 4200, 1000, 25)', expect: 2 },
        { text: 'CV goes on while the current is high.', call: 'next(CV, 4200, 101, 25)', expect: 2 },
        { text: 'At 100 mA the cell is full.', call: 'next(CV, 4200, 100, 25)', expect: 3 },
        { text: 'A small current in CC does not mean full.', call: 'next(CC, 3900, 50, 25)', expect: 1 },
        { text: 'A cell that lost charge is filled again.', call: 'next(DONE, 4049, 0, 25)', expect: 1 },
        { text: 'Too cold: stop.', call: 'next(CC, 3700, 1000, -1)', expect: 4 },
        { text: 'Too hot: stop, even when full.', call: 'next(DONE, 4100, 0, 46)', expect: 4 },
        { text: 'The temperature limits themselves are allowed.', call: 'next(CC, 3700, 1000, 0) + next(CC, 3700, 1000, 45)', expect: 2 },
        { text: 'Too much voltage: stop.', call: 'next(CV, 4251, 500, 25)', expect: 4 },
        { text: 'A cell that is far too empty is not charged.', call: 'next(PRECHARGE, 2499, 0, 25)', expect: 4 },
        { text: 'The voltage limits themselves are allowed.', call: 'next(CV, 4250, 500, 25) * 10 + next(PRECHARGE, 2500, 100, 25)', expect: 20 },
        { text: 'A fault stays, even when the cell is cool again.', call: 'next(FAULT, 3700, 0, 25)', expect: 4 },
      ],
      solution: `int next(int state, int mV, int mA, int temp) {
  if (temp < 0 || temp > 45 || mV < 2500 || mV > 4250) return FAULT;
  switch (state) {
    case PRECHARGE:
      if (mV >= 3000) return CC;
      break;
    case CC:
      if (mV >= 4200) return CV;
      break;
    case CV:
      if (mA <= 100) return DONE;
      break;
    case DONE:
      if (mV < 4050) return CC;
      break;
  }
  return state;
}
`,
      hint: 'The temperature and the two voltage limits count in every state, so check them once, before the `switch`.',
      why: 'Each state looks only at the condition that ends it. The current may be small in CC because the supply is weak, so only CV may decide that the cell is full. The gap between 4200 mV and 4050 mV is hysteresis: without it the charger would start again all the time. A real charger also needs a timer, and the protection board stays in place: software alone is never the only safety.',
    },
    {
      id: 'log-a-charge', kind: 'build',
      prompt: 'Record a real CC/CV curve. Do this only with a new, protected, branded cell of 1000 mAh or more in a holder, and a ready-made TP4056 module with protection (six pads: IN+, IN−, B+, B−, OUT+, OUT−). If you do not have these, plot the curve from a cell datasheet instead.',
      steps: [
        'Check that the resistor on the module gives 0.5C or less for your cell. Current = 1200 V ÷ resistor (newer datasheets say 1100 V, which gives a little less). With 1.2 kΩ (1 A) you need a cell of at least 2000 mAh.',
        'Work on a ceramic tile, with nothing flammable near it. Keep the module a few centimetres away from the cell, because its chip gets hot. Stay in the room until the end.',
        'Measure the cell before connecting it. If it is below 2.5 V, looks damaged or is swollen, stop and recycle it.',
        'With the USB unplugged, check the polarity of the holder with the multimeter, then connect it to B+ and B−. Connect nothing to OUT. Set the meter to DC volts, never amperes (that shorts the cell), and clip its leads on now so that no probe can slip.',
        'Tape a thermometer probe to the cell. Put a USB power meter between a certified USB charger and the module. Start the charge. If the current is higher than you calculated in step 1, unplug.',
        'Every 5 minutes write down the cell voltage at B+ and B−, the current from the USB meter, and the cell temperature.',
        'Stop at once if the cell goes above 45 °C, swells, hisses or smells: cut the power at the USB charger if that is safe, do not touch the cell, and follow the safety rules in the notes.',
        'When the charge LED changes, unplug the USB. The TP4056 has no safety timer, so also unplug if it has not finished after twice the time capacity ÷ current (2000 mAh at 1 A: 4 hours). Then take the cell out of the holder. Plot voltage and current against time.',
      ],
      checks: [
        {
          ask: 'What was the highest cell voltage (measured, or read from the datasheet curve)?', unit: 'V', min: 4.12, max: 4.25,
          low: 'The charge was not finished yet, or you measured at the wrong pads. Measure at B+ and B−.',
          high: 'Above 4.25 V is over the limit of the cell. Unplug the module and do not use it again.',
        },
        {
          ask: 'What did the current do after the voltage had reached its limit?',
          options: [
            { text: 'It fell slowly, first quickly and then more and more slowly', correct: true, why: 'This is the constant-voltage phase. The difference between charger and cell becomes smaller, so less current flows.' },
            { text: 'It stayed the same until the LED changed', why: 'Then the charge was still in the constant-current phase. Compare the time at which 4.2 V was reached.' },
            { text: 'It dropped to zero in one step', why: 'A charger that stops at 4.2 V at once leaves the cell only partly full. Look at the readings between 4.2 V and the end.' },
          ],
        },
        {
          ask: 'Which part became the hottest?',
          options: [
            { text: 'The charger chip', correct: true, why: 'It is a linear regulator: the difference between 5 V and the cell voltage becomes heat in it.' },
            { text: 'The cell', why: 'A healthy cell stays within about 10 °C of the room. If yours was hotter than the chip, stop using it and recycle it.' },
            { text: 'The USB cable', why: 'A cable that gets hot is damaged or much too thin. Replace it before you go on.' },
          ],
        },
      ],
      expect: 'The current is flat while the voltage climbs, then the voltage stays at 4.2 V ± 0.05 V while the current falls. The module stops at about one tenth of the set current. The input current of a linear charger is almost the same as the charge current. The cell should stay within about 10 °C of room temperature, while the chip gets much hotter. If the voltage ever passes 4.25 V, the limit of the cell, unplug and do not use that module again. If the charge had to be stopped by time or temperature, do not charge that cell again: recycle it. If the current is low from the start, the chip is limiting its own temperature or the USB supply is weak.',
    },
  ],
} satisfies Lesson

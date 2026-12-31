import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const mm = (v: number) => `${Number((v * 1000).toPrecision(3))} mm`
const ring = (v: { pad: number; hole: number }) => (v.pad - (v.hole + 0.13e-3)) / 2 - 0.075e-3
const PER_MM = 1.72e-8 / (0.5e-3 * 35e-6) / 1000
const load = (v: { mcu: number; sensor: number; leds: number }) => v.mcu + v.sensor + v.leds * 0.004 + 0.005

export default {
  id: 'fabrication-bringup',
  title: 'Fabrication, assembly and board bring-up',
  goal: 'After this you can order a board that the factory can build without questions, and power it for the first time without destroying it.',
  videos: [
    { id: 'T922aFyN6bw', focus: 'Ten practical design-for-manufacturing tips: maker limits, solder mask, vias, traces and silkscreen.' },
    { id: 'v9FglN80EMM', focus: 'How the KiCad files, BOM and position file become an assembled order; menus have moved a little since then.' },
    { id: 'M1B4t4Ukrwk', focus: 'How to power a new board safely with a meter, a current-limited supply and a thermal camera.' },
    { id: 'ljOoGyCso8s', optional: true, focus: 'A walk through a real PCB factory, to see where the limits come from.' },
    { id: 'dRKSs3wms4U', optional: true, focus: 'The first firmware on a new STM32 board: programming, GPIO, I²C and USB.' },
  ],
  notes: r`**DFM** (design for manufacturing) means that you draw only what the factory makes with good yield.

| Limit, 2 layers, 1 oz (JLCPCB, checked December 2026) | Minimum | Use |
|---|---|---|
| Trace and spacing | 0.10 mm | 0.15 mm or more |
| Via hole / pad | 0.15 / 0.25 mm | 0.3 / 0.6 mm |
| Ring of a plated part hole | 0.18 mm | 0.25 mm |
| Copper to routed edge | 0.2 mm | 0.3 mm |
| Silkscreen text height | 1.0 mm | 1.0 mm |

Limits change, so read the page of your maker before each order.

**Files:** Gerbers (one per layer, with Edge.Cuts), drill file, BOM and position file for assembly. Open them in a Gerber viewer. The factory builds the files, not your project.

### Bring-up order
1. **Look:** polarity, pin 1, solder bridges.
2. **Measure without power:** each rail to ground.
3. **Power** with a current limit slightly above the calculated current.
4. **Measure every rail,** first with a meter, then the ripple with a scope.
5. **Talk to the chip:** read its ID with the debugger.
6. **Add one function at a time,** and write down each result.

**Common mistake:** programming first and measuring later. A strange firmware bug is often a rail at 2.7 V.

Order 5 boards and assemble 2. When one fails you need another to compare with.`,
  exercises: [
    {
      id: 'bringup-order', kind: 'order',
      prompt: 'A new board has just arrived from assembly. Put the steps in a safe order.',
      steps: [
        'Check polarity, pin 1 marks and solder bridges with a magnifier',
        'Measure the resistance from each supply rail to ground, without power',
        'Apply the input voltage with a low current limit and watch the current',
        'Measure every rail, and the temperature of the regulator',
        'Connect the debugger and read the identity of the microcontroller',
        'Flash a program that only blinks an LED',
        'Test each peripheral alone, then run everything at full load',
      ],
      why: 'Each step tests only one new thing and protects the next. A short found with a meter costs nothing. The same short found with a 3 A supply costs the regulator and perhaps the trace.',
    },
    {
      id: 'reversed-parts', kind: 'tap',
      prompt: 'This is the board **as it was soldered**: a 12 V input and a small motor switch. Before you apply power, you compare the polarity of each part with the way it should work. Tap the **two** parts that are the wrong way round.',
      parts: [
        { t: 'TERM', at: [0, 0], label: '12 V' }, { t: 'W', a: [0, 0], b: [16, 0] },
        { t: 'CP', id: 'C1', a: [2, 0], b: [2, 3], label: 'C1' }, { t: 'GND', at: [2, 3] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], label: 'R1' }, { t: 'LED', id: 'D1', a: [5, 6], b: [5, 3], label: 'D1' }, { t: 'GND', at: [5, 6] },
        { t: 'M', id: 'M1', a: [12, 0], b: [12, 3], label: 'M1' }, { t: 'D', id: 'D2', a: [16, 0], b: [16, 3], label: 'D2' }, { t: 'W', a: [12, 3], b: [16, 3] },
        { t: 'NMOS', id: 'Q1', at: [11, 4], label: 'Q1' }, { t: 'GND', at: [12, 5] }, { t: 'W', a: [9, 4], b: [11, 4] }, { t: 'TERM', at: [9, 4], label: 'gate' },
        { t: 'DOT', at: [2, 0] }, { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [12, 0] }, { t: 'DOT', at: [12, 3] },
      ],
      answer: ['D1', 'D2'],
      hint: 'An LED must conduct from the supply to ground. A flyback diode must **not** conduct while the motor runs.',
      why: 'D1 blocks, so the LED stays dark. That is harmless. D2 is dangerous: when Q1 switches on, D2 connects 12 V directly to the transistor, and one of the two burns. The magnifier finds both in a minute, without any risk.',
      wrong: { C1: 'The plus side of C1 is on 12 V. That is right.', Q1: 'Drain at the motor, source to ground: this is a normal low-side switch.', R1: 'A resistor has no polarity.', M1: 'Turning a DC motor round only changes the direction.' },
    },
    {
      id: 'current-limit-hit', kind: 'choice',
      prompt: 'You set the bench supply to 5 V with a 100 mA limit. When you connect the board, the display shows **0.4 V and 100 mA**. What does it tell you?',
      options: [
        { text: 'Something almost short-circuits the input, so stop and find it', correct: true, why: 'The supply is in current limit. At 100 mA the board drops only 0.4 V, so it looks like 4 Ω. A solder bridge, a reversed part or a diode the wrong way round are the usual causes.' },
        { text: 'The limit is too low for the start, so raise it to 3 A at once', why: 'Charging the capacitors takes milliseconds. This reading is steady. With 3 A, the faulty part becomes a heater.' },
        { text: 'The supply is broken, because it was set to 5 V and gives 0.4 V', why: 'This is exactly what a good supply does in current limit: it lowers the voltage until the current is 100 mA.' },
        { text: 'The board works, but its regulator has not been enabled yet', why: 'A board that is switched off takes almost no current, and the supply would show 5 V.' },
      ],
    },
    {
      id: 'no-current', kind: 'choice',
      prompt: 'On the second board the supply is set to 5 V with a 100 mA limit, and the display shows **5.0 V and 0 mA**. You had calculated 60 mA. What do you do next?',
      options: [
        { text: 'Measure the 5 V along its path, from the connector to the regulator', correct: true, why: 'The current is zero, so the circuit is open somewhere, or the regulator is switched off. Following the voltage along the path shows on which part it stops.' },
        { text: 'Flash the firmware, since the chip needs a program to take current', why: 'Even without a program, the regulator and the chip take some milliamperes. With 0 mA the debugger would find nothing.' },
        { text: 'Raise the current limit, because 100 mA is too low for the board', why: 'The limit is not active: the voltage is the full 5.0 V. A higher limit changes nothing.' },
        { text: 'Take the next board, because this one has an internal short circuit', why: 'A short circuit takes a lot of current. Zero current is the opposite fault.' },
      ],
    },
    {
      id: 'dead-rail', kind: 'fault',
      prompt: 'The 3.3 V rail of a new board is wrong: too low or too high. F1 is the input fuse. R1, Z1 and Q1 are a simple regulator: Z1 holds the base of Q1, and the output follows about 0.7 V lower. RL stands for the rest of the board. The healthy board has about 3.1 V on RL. Find the broken part.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 5 }, { t: 'R', id: 'F1', a: [0, 0], b: [3, 0], value: 0.5 }, { t: 'W', a: [3, 0], b: [9, 0] },
        { t: 'R', id: 'R1', a: [6, 0], b: [6, 3], value: 220 }, { t: 'DOT', at: [6, 0] }, { t: 'Z', a: [6, 6], b: [6, 3], value: 3.9, label: 'Z1 3.9 V' }, { t: 'W', a: [6, 3], b: [8, 3] }, { t: 'DOT', at: [6, 3] },
        { t: 'NPN', id: 'Q1', at: [8, 3], value: 150 }, { t: 'W', a: [9, 0], b: [9, 2] }, { t: 'W', a: [9, 4], b: [13, 4] },
        { t: 'R', id: 'RL', a: [13, 4], b: [13, 7], value: 33 }, { t: 'W', a: [0, 6], b: [0, 7] }, { t: 'W', a: [6, 6], b: [6, 7] }, { t: 'W', a: [0, 7], b: [13, 7] }, { t: 'DOT', at: [6, 7] }, { t: 'GND', at: [3, 7] },
      ],
      faults: [
        { id: 'F1', how: 'open', why: 'The supply gives 5 V, and there is 0 V behind the fuse. Nothing on the board can work. Before you replace a fuse, ask why it opened.' },
        { id: 'R1', how: 'open', why: 'The collector of Q1 has 5 V, but the base has almost nothing: no current reaches Z1 and the base. Q1 stays off.' },
        { id: 'Q1', how: 'open', why: 'The base is at 3.9 V, exactly as it should be, and the emitter is at 0 V. A working transistor would never let more than about 0.8 V stand between them.' },
        { id: 'Q1', how: 'short', why: 'The base is at 3.9 V, but the output is near 5 V, higher than the base. That can only come through Q1 itself: collector and emitter are joined. This fault can destroy the other chips, so measure the rail before you connect them.' },
      ],
      hint: 'Go from left to right: before and behind the fuse, then the base, then the output.',
    },
    {
      id: 'dfm-check', kind: 'choice',
      prompt: 'Which of these features will a low-cost two-layer process (limits in the notes) refuse or build badly? Choose all of them.',
      options: [
        { text: 'Traces of 0.08 mm between two pins of a connector', correct: true, why: 'The minimum is 0.10 mm. Thinner lines can be etched away completely.' },
        { text: 'A copper zone that ends 0.10 mm from the routed edge', correct: true, why: 'The router needs 0.2 mm. It can cut into the zone, and bare copper at the edge can touch the enclosure.' },
        { text: 'Reference texts with a height of 0.6 mm', correct: true, why: 'Below 1.0 mm the letters close up. The board works, but nobody can read "R14".' },
        { text: 'Vias with a 0.3 mm hole and a 0.6 mm pad', why: 'This is the comfortable standard via, with a ring of 0.15 mm around its hole and no extra cost.' },
        { text: 'A distance of 0.2 mm between a 12 V and a ground trace', why: 'The factory makes 0.10 mm. For 12 V, 0.2 mm is also enough electrically on a normal board.' },
      ],
    },
    numeric({
      id: 'annular-ring',
      hint: 'Take the largest hole the tolerance allows. Then move it to one side by the position error.',
      vars: { pad: [1.6e-3, 1.7e-3, 1.8e-3], hole: [0.9e-3, 1e-3, 1.1e-3] },
      prompt: v => r`A connector pad has a diameter of ${mm(v.pad)} and a hole of ${mm(v.hole)}. The hole can be up to 0.13 mm larger than ordered, and its centre can be off by 0.075 mm. How wide is the copper ring at its **narrowest** point in the worst case? Type the unit.`,
      answer: ring,
      unit: 'm',
      tolerance: 0.03,
      solution: v => r`Largest hole: ${mm(v.hole)} + 0.13 mm = ${mm(v.hole + 0.13e-3)}

Ring when centred: (${mm(v.pad)} − ${mm(v.hole + 0.13e-3)}) / 2 = ${mm((v.pad - v.hole - 0.13e-3) / 2)}

Minus the position error of 0.075 mm: **${mm(ring(v))}**

As long as this stays above zero, the hole does not break out of the pad. The limit in the table (0.18 mm, better 0.25 mm) is checked on the *drawn* ring, here ${mm((v.pad - v.hole) / 2)}. It already contains these tolerances.`,
    }),
    numeric({
      id: 'find-the-short',
      hint: 'Voltage divided by current gives the resistance of the copper up to the fault. You know the resistance of each millimetre.',
      vars: { v: [5e-3, 12e-3, 20e-3], i: [0.5, 1] },
      prompt: v => r`A 3.3 V rail is shorted to ground somewhere along a trace 0.5 mm wide (35 µm copper). You feed ${si(v.i, 'A')} into the start of the trace from a supply limited to 0.5 V. The meter shows ${si(v.v, 'V')} between the start of the trace and the points after the short. How far from the start is the short? Type the unit.`,
      answer: v => v.v / v.i / PER_MM / 1000,
      unit: 'm',
      tolerance: 0.04,
      solution: v => r`Resistance of the trace per millimetre: 1.72 × 10⁻⁸ × 0.001 / (0.0005 × 0.000035) = 0.983 mΩ

Resistance up to the fault: ${si(v.v, 'V')} / ${si(v.i, 'A')} = ${si(v.v / v.i, 'Ω')}

Distance: ${si(v.v / v.i, 'Ω')} / 0.983 mΩ per mm = **${mm(v.v / v.i / PER_MM / 1000)}**

After the short no current flows in the trace, so the voltage stops changing. That is how you see that you passed the fault. A thermal camera or a drop of alcohol shows the same place.`,
    }),
    {
      id: 'symptom-match', kind: 'match',
      prompt: 'Five boards have five different symptoms on the bench. Match each one to the best first check.',
      pairs: [
        ['The debugger finds no chip, but 3.3 V is fine', 'NRST level, and SWDIO against SWCLK'],
        ['The rail falls each time the radio sends', 'Bulk capacitance and the width of the supply trace'],
        ['It works only while you press on a chip', 'The solder joints of this chip, with a magnifier'],
        ['The regulator is hot although nothing runs', 'Current of the rail, and a short behind the regulator'],
        ['All five boards show the same wrong level', 'The schematic and the footprint, not the soldering'],
      ],
      why: 'A fault on one board is usually assembly. A fault on every board is usually design. This one question saves hours, and it is the reason why you assemble at least two.',
    },
    numeric({
      id: 'expected-heat',
      hint: 'First the lost power, then the temperature rise it causes, then add the room.',
      vars: { i: [0.05, 0.1, 0.15, 0.2], ta: [25, 40] },
      prompt: v => r`Before you touch the regulator, calculate how hot it should be. An AP2112K makes 3.3 V from 5 V at ${si(v.i, 'A')}. Its SOT-23-5 package gets 184 °C hotter for each watt it loses (datasheet value, with no extra copper). The air has ${v.ta} °C. What temperature do you expect inside the chip, in °C?`,
      answer: v => v.ta + 1.7 * v.i * 184,
      unit: '°C',
      tolerance: 0.03,
      solution: v => r`Lost power: (5 − 3.3) V × ${si(v.i, 'A')} = ${si(1.7 * v.i, 'W')}

Rise: ${(1.7 * v.i).toFixed(3)} W × 184 °C/W = ${(1.7 * v.i * 184).toFixed(1)} °C

Inside the chip: ${v.ta} + ${(1.7 * v.i * 184).toFixed(1)} = **${(v.ta + 1.7 * v.i * 184).toFixed(0)} °C**

The case is a little cooler, and copper around the pins lowers the value. If you measure much more than this, the current is higher than you think. If the case is above about 60 °C, a finger is not a thermometer.`,
    }),
    {
      id: 'dummy-load', kind: 'circuit',
      prompt: 'You test the 3.3 V rail with a resistor before the expensive parts are connected. RS is the resistance of the supply and its traces. Choose the load RL so that it takes about 200 mA. You have resistors of 2 W, and you want to use at most a third of that.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 4], value: 3.3 }, { t: 'R', id: 'RS', a: [0, 0], b: [4, 0], value: 0.1 }, { t: 'W', a: [4, 0], b: [8, 0] },
        { t: 'R', id: 'RL', a: [8, 0], b: [8, 4], value: 100 }, { t: 'W', a: [0, 4], b: [8, 4] }, { t: 'GND', at: [0, 4] }, { t: 'TERM', at: [8, 0], label: '3V3' },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [8, 0], name: '3V3' }],
      adjust: [{ id: 'RL', min: 1, max: 1000, e12: true }],
      goals: [
        { text: 'Load current, 170 to 230 mA', measure: { i: 'RL' }, min: 0.17, max: 0.23 },
        { text: 'Heat in RL, at most 0.67 W', measure: { p: 'RL' }, max: 0.67 },
        { text: 'Rail at the load, at least 3.23 V', measure: { v: [8, 0] }, min: 3.23 },
      ],
      solution: { RL: 18 },
      hint: 'Start with 3.3 V / 0.2 A. Two standard values are near it. Compare their heat.',
    },
    numeric({
      id: 'set-the-limit',
      hint: 'A linear regulator passes its load current straight through, so the input current is the sum of the loads plus its own.',
      vars: { mcu: [0.02, 0.045], sensor: [0.002, 0.012], leds: [1, 3] },
      prompt: v => r`Before the first power-up you calculate the current. Behind a **linear** 3.3 V regulator are a microcontroller (${si(v.mcu, 'A')}), a sensor (${si(v.sensor, 'A')}) and ${v.leds} LED${v.leds > 1 ? 's' : ''} at 4 mA each. The regulator itself takes up to 5 mA. The input is 5 V. You set the limit at 1.5 times the expected current. Which limit do you set?`,
      answer: v => 1.5 * load(v),
      unit: 'A',
      tolerance: 0.03,
      solution: v => r`Expected: ${si(v.mcu, 'A')} + ${si(v.sensor, 'A')} + ${v.leds} × 4 mA + 5 mA = ${si(load(v), 'A')}

Limit: 1.5 × ${si(load(v), 'A')} = **${si(1.5 * load(v), 'A')}**

With a linear regulator the input current equals the output current, and the extra voltage becomes heat. With a buck converter you would first convert through the power. Write the expected value on paper *before* you switch on: then a surprise is visible.`,
    }),
    {
      id: 'order-it', kind: 'build',
      prompt: 'Order your board and bring it up with a written log.',
      steps: [
        'Enter the current limits of your maker in Board Setup and run DRC again.',
        'Plot the Gerbers and the drill file. Open them in a Gerber viewer and look at each layer alone. Check the outline and the holes.',
        'For assembly, export the BOM and the position file. In the preview of the maker, compare the rotation of each chip, diode and LED with your 3D view.',
        'Order 5 boards. While you wait, write the bring-up sheet: step, expected value, measured value, result.',
        'When the boards arrive, follow the order from the notes and fill in the sheet.',
        'Write every wiring or layout error into a list "changes for revision B".',
      ],
      checks: [
        { ask: 'Without power: what resistance do you measure from the 3.3 V rail to ground, once the reading is stable?', unit: 'Ω', min: 100, max: 10e6, low: 'Something may be shorted. Look for solder bridges at the regulator and the capacitors, and compare with a second board. Do not switch on yet.', high: 'This is an open circuit. Check that your probes touch metal, and that the chip and the capacitors are soldered.' },
        { ask: 'With power: what voltage do you measure at the 3.3 V pin of the microcontroller?', unit: 'V', min: 3.2, max: 3.4, low: 'Measure at the output of the regulator too. If it is low there, look for too much load or an input below 3.7 V. If it is good there, a trace or a joint is bad.', high: 'Switch off. The regulator may be the wrong version, or its ground pin is not soldered.' },
        { ask: 'Divide the measured input current by the calculated one. What do you get?', unit: '', min: 0.7, max: 1.3, low: 'Some part takes no current. Check that every chip has its supply, and that the LED lights.', high: 'Look for a warm part. An output that fights another one, or an LED with a resistor that is too small, is common.' },
      ],
      expect: 'A rail that measures under about 10 Ω to ground without power deserves a search before you go on. A rail with capacitors shows a rising resistance while the meter charges them, usually to more than 1 kΩ. With power, 3.3 V should be between 3.20 and 3.40 V, and the current within 30 % of your calculation. If the debugger finds no chip, check in this order: 3.3 V at the chip pin, NRST high, SWDIO and SWCLK not swapped, ground joined to the debugger. Most first boards have two or three small errors. That is normal, and the list is the result.',
    },
  ],
} satisfies Lesson

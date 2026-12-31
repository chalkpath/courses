import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const dm = (v: { a: number; i: number }) => 2.63e-14 * 1e16 * v.a * 1e-4 * v.i / 3
const cm = (v: { f: number; l: number }) => 100e-6 * 3 / (12.6e-7 * v.f * v.l)
const PER_MM = 0.8e-9 * 30 / 0.8e-9
/** Highest level of the harmonics of a clock with 100 ns pulses and 3.2 ns edges, in dB. */
const [F1, F2] = [1 / (Math.PI * 100e-9), 1 / (Math.PI * 3.2e-9)]
const envelope = (f: number) => (f < F1 ? 0 : -20 * Math.log10(f / F1)) - (f < F2 ? 0 : 20 * Math.log10(f / F2))

const lesson: Lesson = {
  id: 'emc',
  title: 'EMC, ESD protection and compliance testing',
  goal: 'After this you can predict which part of a product will radiate, protect its connectors, and find problems on your own bench before the test lab does.',
  videos: [
    { id: 'ciKnUNdzgj0', focus: 'The vocabulary: conducted and radiated, common mode and differential mode, limits and tests.' },
    { id: 'uLIr1eFjY2s', focus: 'A low-cost conducted emissions test with a LISN and a spectrum analyser, for DC-powered products only.' },
    { id: 'MmG_m4xVNfQ', focus: 'How a TVS diode works, how to choose one, and how to route it.' },
    { id: 'ctynv2klT6Q', optional: true, focus: 'How E-field and H-field probes work, with links to plans for building your own.' },
    { id: '4AoBIYx6mEI', optional: true, focus: 'A full guide to radiated pre-compliance tests with a TEM cell, an antenna and a current probe.' },
  ],
  notes: r`**EMC** (electromagnetic compatibility): the product does not disturb others (**emission**), and others do not disturb it (**immunity**). Every problem has a source, a path and a victim. Break any one of them.

**Differential mode:** the wanted current in its loop. In the far field the maximum is about

$$E = 2.63\times10^{-14}\,\frac{f^2 A\,I}{d}$$

**Common mode:** a small unwanted current that flows the same way in all wires of a cable. The cable is an antenna:

$$E = 12.6\times10^{-7}\,\frac{f\,I\,l}{d}$$

$E$ in V/m, frequency $f$ in Hz, loop area $A$ in m², current $I$ in A, cable length $l$ and distance $d$ in m. About 5 µA of common-mode current on a 1 m cable is enough to fail.

Limits are written in dBµV/m: $20\log_{10}(E/1\,\mathrm{\mu V/m})$. FCC Class B at 3 m, 30 to 88 MHz: 100 µV/m, so 40 dBµV/m.

**ESD** (electrostatic discharge): the 8 kV contact test of IEC 61000-4-2 has a first peak near 30 A with a rise time of about 0.8 ns. Put the **TVS** at the connector. The trace goes *through* its pad, and a via goes directly to ground.

### Pre-compliance on a small budget
Near-field probe (find the source), current clamp on each cable (find the antenna), LISN on the DC input (conducted noise). They compare "before and after". They do not replace the lab.

**Common mistake:** thinking about EMC after the layout.`,
  exercises: [
    numeric({
      id: 'to-decibel', reps: 3,
      hint: 'It is a voltage-like quantity, so the factor is 20.',
      vars: { e: [20, 30, 50, 80, 150, 200, 250, 300, 500, 700, 1500, 2000] },
      prompt: v => r`A field measures ${v.e} µV/m. Convert it to dBµV/m, so that you can compare it with the limit line on the analyser. Type a plain number.`,
      answer: v => 20 * Math.log10(v.e),
      unit: '',
      tolerance: 0.01,
      solution: v => r`$20\log_{10}(${v.e})$ = 20 × ${Math.log10(v.e).toFixed(3)} = **${(20 * Math.log10(v.e)).toFixed(1)} dBµV/m**

Useful steps: a factor of 2 is 6 dB and a factor of 10 is 20 dB. If you are 6 dB above the limit, you must halve the field. Aim for 6 dB *below* the limit on your own bench, because simple measurements are not that exact.`,
    }),
    {
      id: 'edge-sketch', kind: 'sketch',
      prompt: r`A 5 MHz clock contains many higher frequencies (harmonics). Their highest level follows a simple line in three parts:
- flat at 0 dB up to $f_1 = 1/(\pi\,t_{on})$, with the pulse length $t_{on}$
- then 20 dB down for each decade, up to $f_2 = 1/(\pi\,t_r)$, with the rise time $t_r$
- then 40 dB down for each decade.

The pulses are 100 ns long and the rise time is 3.2 ns. Calculate the two corners and draw the line.`,
      x: { label: 'Frequency', min: 1e6, max: 1e9, log: true, unit: 'Hz' }, y: { label: 'Highest level', min: -80, max: 10, unit: 'dB' },
      handles: [1e6, 3.2e6, 32e6, 100e6, 1e9], target: envelope, tolerance: 5,
      hint: 'f₁ is near 3 MHz and is the corner of the pulse length. How many decades is f₂ above it?',
      why: 'The corners are at 3.2 MHz and 100 MHz. The level is 0 dB, then −20 dB at 32 MHz, −30 dB at 100 MHz, and −70 dB at 1 GHz. A rise time that is three times slower moves the second corner to about 33 MHz. Then everything above 100 MHz falls by 10 dB, and the clock is still 5 MHz. This is why the output speed setting of a microcontroller is an EMC tool.',
    },
    numeric({
      id: 'loop-radiation',
      hint: 'Turn cm² into m² before you put it in the formula: 1 cm² is 10⁻⁴ m².',
      vars: { a: [1, 4, 10], i: [0.005, 0.02] },
      prompt: v => r`A clock on a board without a ground plane makes a loop of ${v.a} cm². At its 100 MHz harmonic the current is ${si(v.i, 'A')}. How strong is the field at 3 m? (Answer in V/m, for example 200 uV/m.)`,
      answer: dm,
      unit: 'V/m',
      tolerance: 0.03,
      solution: v => r`$f^2$ = (10⁸)² = 10¹⁶, and $A$ = ${v.a} × 10⁻⁴ m²

$E$ = 2.63 × 10⁻¹⁴ × 10¹⁶ × ${v.a} × 10⁻⁴ × ${v.i} / 3 = **${si(dm(v), 'V/m')}**

The FCC Class B limit at 100 MHz is 150 µV/m, so this loop alone ${dm(v) > 150e-6 ? 'fails' : 'passes, but uses part of the margin'}. With a ground plane 0.2 mm below a 50 mm trace, the area is only 0.1 cm². Area is the one factor that layout controls for free.`,
    }),
    numeric({
      id: 'cable-current',
      hint: 'Solve the common-mode formula for I.',
      vars: { f: [30e6, 50e6, 80e6], l: [0.5, 1, 1.5] },
      prompt: v => r`A ${v.l} m cable leaves your product. The limit is 100 µV/m at 3 m. Which common-mode current at ${si(v.f, 'Hz')} is enough to reach this limit?`,
      answer: cm,
      unit: 'A',
      tolerance: 0.03,
      solution: v => r`$I = \dfrac{E\,d}{12.6\times10^{-7} f\,l}$ = (100 × 10⁻⁶ × 3) / (12.6 × 10⁻⁷ × ${si(v.f, 'Hz')} × ${v.l} m) = **${si(cm(v), 'A')}**

A few microampere are enough, while the wanted currents on your board are thousands of times larger. So the first suspect in a failed test is a cable. A clamp-on current probe finds it on your bench in minutes.`,
    }),
    {
      id: 'only-with-cable', kind: 'choice',
      prompt: 'A product fails at 144 MHz, the third harmonic of its 48 MHz clock. When you unplug the USB cable, the peak falls by 15 dB. The USB data itself is clean. What is the most useful next step?',
      options: [
        { text: 'Improve the ground and shield connection where the cable enters', correct: true, why: 'The cable radiates common-mode current, driven by a noise voltage between board ground and shield. Give this current a short way back at the connector: solid plane, shield with several vias, and a common-mode choke if needed.' },
        { text: 'Put the whole board in a thicker metal box and keep the cable', why: 'The cable leaves the box and takes the noise with it. A box without a treated cable entry often changes nothing.' },
        { text: 'Add a 100 µF capacitor at the regulator, to clean the supply', why: 'At 144 MHz a large capacitor is only an inductor. The problem is on the cable.' },
        { text: 'Slow down the USB data lines with 1 kΩ series resistors', why: 'The data is clean, and 1 kΩ would break the link. The frequency points to the clock, and the cable is just its antenna.' },
      ],
    },
    {
      id: 'unprotected-input', kind: 'tap',
      prompt: 'Three inputs come from screw terminals into a 3.3 V microcontroller. An installer can connect 24 V to any of them by mistake. Z1 and Z3 are 3.3 V Zener diodes. Tap the resistor of the input that would **not** survive.',
      parts: [
        { t: 'TERM', at: [0, 0], label: 'IN1' }, { t: 'W', a: [0, 0], b: [1, 0] }, { t: 'R', id: 'R1', a: [1, 0], b: [4, 0], value: 10000 }, { t: 'W', a: [4, 0], b: [10, 0] }, { t: 'Z', id: 'Z1', a: [7, 3], b: [7, 0], label: 'Z1' }, { t: 'GND', at: [7, 3] }, { t: 'DOT', at: [7, 0] }, { t: 'TERM', at: [10, 0], label: 'PA0' },
        { t: 'TERM', at: [0, 6], label: 'IN2' }, { t: 'W', a: [0, 6], b: [1, 6] }, { t: 'R', id: 'R2', a: [1, 6], b: [4, 6], value: 4700 }, { t: 'W', a: [4, 6], b: [10, 6] }, { t: 'C', id: 'C2', a: [7, 6], b: [7, 9], value: 100e-9 }, { t: 'GND', at: [7, 9] }, { t: 'DOT', at: [7, 6] }, { t: 'TERM', at: [10, 6], label: 'PA1' },
        { t: 'TERM', at: [0, 12], label: 'IN3' }, { t: 'W', a: [0, 12], b: [1, 12] }, { t: 'R', id: 'R3', a: [1, 12], b: [4, 12], value: 6800 }, { t: 'W', a: [4, 12], b: [10, 12] }, { t: 'Z', id: 'Z3', a: [7, 15], b: [7, 12], label: 'Z3' }, { t: 'GND', at: [7, 15] }, { t: 'DOT', at: [7, 12] }, { t: 'TERM', at: [10, 12], label: 'PA2' },
      ],
      answer: ['R2'],
      hint: 'What voltage does each pin see after one second with 24 V on the terminal?',
      why: 'C2 stops a short spike, but it charges in a few milliseconds and then does nothing. The pin sees far more than its limit, and only the diodes inside the chip are left. In the other two inputs the Zener takes the extra voltage, and the resistor keeps the current at 2 to 3 mA. They survive, but a 3.3 V Zener has a weakness that the next exercise avoids.',
      wrong: {
        R1: '(24 − 3.3) V / 10 kΩ = 2.1 mA flows into Z1, and the pin stays near 3.3 V.', R3: '(24 − 3.3) V / 6.8 kΩ = 3 mA flows into Z3. That is fine too.',
        Z1: 'Z1 protects PA0. Tap the resistor of the input that has no such part.', Z3: 'Z3 protects PA2.', C2: 'You found the right line. Tap its resistor.',
      },
    },
    {
      id: 'clamp-input', kind: 'circuit',
      prompt: 'Design the input protection yourself. VIN is normally 3.3 V, and 24 V when somebody makes a mistake, possibly for days. D1 is a Schottky diode to the 3.3 V supply, and it conducts when the pin rises above the supply. (A 3.3 V Zener to ground is a poor choice here: a BZX84-C3V3 already takes 1 mA at 2.3 to 2.9 V, so it pulls a normal high down.) The board always uses more current from 3.3 V than D1 brings in. RP is the pull-down inside the circuit. Choose R1 so that it survives the mistake as a 0805 part (125 mW, used at half), and so that the pin still gets a clear high.',
      parts: [
        { t: 'V', id: 'VIN', a: [0, 4], b: [0, 8], value: 3.3 }, { t: 'R', id: 'R1', a: [0, 4], b: [4, 4], value: 1000 }, { t: 'W', a: [4, 4], b: [12, 4] },
        { t: 'D', id: 'D1', a: [6, 4], b: [6, 1], value: 0.35 }, { t: 'VCC', id: 'V33', at: [6, 1], value: 3.3 }, { t: 'DOT', at: [6, 4] },
        { t: 'R', id: 'RP', a: [9, 4], b: [9, 8], value: 100000 }, { t: 'DOT', at: [9, 4] },
        { t: 'W', a: [0, 8], b: [9, 8] }, { t: 'GND', at: [0, 8] }, { t: 'TERM', at: [12, 4], label: 'pin' },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [12, 4], name: 'pin' }],
      adjust: [{ id: 'R1', min: 100, max: 100000, e12: true }],
      goals: [
        { text: 'With 24 V: at most 3.7 V at the pin', measure: { v: [12, 4] }, when: { VIN: 24 }, max: 3.7 },
        { text: 'With 24 V: at most 62.5 mW in R1', measure: { p: 'R1' }, when: { VIN: 24 }, max: 0.0625 },
        { text: 'With 3.3 V: at least 2.9 V at the pin', measure: { v: [12, 4] }, when: { VIN: 3.3 }, min: 2.9 },
      ],
      solution: { R1: 10000 },
      hint: 'During the mistake R1 has about 20.4 V across it. The heat gives the smallest value, and RP gives the largest one.',
    },
    {
      id: 'tvs-choice', kind: 'choice',
      prompt: r`A product runs from a 12 V lead-acid battery, which is charged with up to 14.4 V. Its buck converter has an absolute maximum of 30 V at the input. Choose the TVS from this extract of a datasheet (SMBJ series, Vishay):

| Type | Stand-off $V_{WM}$ | Breakdown | Clamping $V_C$ at full pulse |
|---|---|---|---|
| SMBJ12A | 12 V | 13.3 to 14.7 V | 19.9 V |
| SMBJ15A | 15 V | 16.7 to 18.5 V | 24.4 V |
| SMBJ28A | 28 V | 31.1 to 34.4 V | 45.4 V |`,
      options: [
        { text: 'SMBJ15A: silent at 14.4 V, and it clamps below 30 V', correct: true, why: 'The stand-off voltage is above the highest normal voltage, and the clamping voltage of 24.4 V leaves 5.6 V of margin to the 30 V of the converter.' },
        { text: 'SMBJ12A: it is made for 12 V and clamps the lowest', why: 'Its breakdown can begin at 13.3 V. While the battery is charging at 14.4 V it conducts all the time, gets hot and fails.' },
        { text: 'SMBJ28A: its 28 V is just below the limit of 30 V', why: '28 V is where it does *nothing* yet. In a surge it lets up to 45.4 V pass, and the converter is destroyed first.' },
        { text: 'SMBJ12A in series with a resistor of 100 Ω', why: 'The resistor takes away the current that the TVS should carry. In a surge of some amperes, the voltage on the input would be hundreds of volts.' },
      ],
    },
    {
      id: 'tvs-place', kind: 'choice',
      prompt: 'The USB data lines have a good TVS array, but the microcontroller still dies in the 8 kV test. Which layout explains it?',
      options: [
        { text: 'The TVS sits beside the chip and hangs on a 10 mm side branch', correct: true, why: 'The pulse passes the chip and the TVS at the same time, and 10 mm of trace adds a voltage of hundreds of volts at this speed. Put the TVS at the connector, with the line running through its pad.' },
        { text: 'The TVS sits at the connector and the line runs through its pad', why: 'This is the recommended layout. The pulse meets the TVS first, without a branch.' },
        { text: 'The TVS ground pad has its own via directly into the plane', why: 'This is correct too. It gives a low inductance for the current of 30 A.' },
        { text: 'The TVS has a capacitance below 1 pF on every data line', why: 'A low capacitance protects the signal quality of USB. It does not weaken the protection by itself.' },
      ],
    },
    numeric({
      id: 'stub-length',
      hint: 'Find the extra voltage for each millimetre of trace first: V = L ΔI/Δt.',
      vars: { v: [30, 60, 90] },
      prompt: v => r`You accept at most ${v.v} V of extra voltage from the trace between the signal line and the TVS (both ends together). The ESD current rises by 30 A in 0.8 ns, and a trace has 0.8 nH per mm. Choose the maximum total trace length. Type the unit.`,
      answer: v => v.v / PER_MM / 1000,
      unit: 'm',
      tolerance: 0.03,
      solution: v => r`For each millimetre: 0.8 nH × 30 A / 0.8 ns = 30 V

Maximum length: ${v.v} V / 30 V per mm = **${si(v.v / PER_MM / 1000, 'm')}**

This voltage comes on top of the clamping voltage of the TVS. So the pad must sit *on* the line, and the ground via must touch the pad. A more expensive TVS cannot repair a 10 mm branch, which adds 300 V.`,
    }),
    {
      id: 'input-filter', kind: 'circuit',
      prompt: 'A converter sends 500 kHz noise back into its supply cable. V1 stands for this noise, and Vout is the side of the cable. Build the filter: L1 and C1 do the work. But L1 and C1 also resonate, and noise at that frequency would become **larger**. RD with the electrolytic CD damps it. Choose the three values.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 1, freq: 500e3 }, { t: 'R', id: 'RS', a: [0, 0], b: [3, 0], value: 0.05 }, { t: 'L', id: 'L1', a: [3, 0], b: [7, 0], value: 2.2e-6 }, { t: 'W', a: [7, 0], b: [17, 0] },
        { t: 'C', id: 'C1', a: [8, 0], b: [8, 6], value: 2.2e-6 }, { t: 'DOT', at: [8, 0] }, { t: 'R', id: 'RD', a: [11, 0], b: [11, 3], value: 10 }, { t: 'DOT', at: [11, 0] }, { t: 'CP', id: 'CD', a: [11, 3], b: [11, 6], value: 100e-6 },
        { t: 'R', id: 'RL', a: [14, 0], b: [14, 6], value: 24 }, { t: 'DOT', at: [14, 0] }, { t: 'W', a: [0, 6], b: [14, 6] }, { t: 'GND', at: [0, 6] }, { t: 'TERM', at: [17, 0], label: 'Vout' },
      ],
      analysis: { type: 'ac', from: 100, to: 1e6 }, probes: [{ at: [17, 0], name: 'Vout' }],
      adjust: [{ id: 'L1', min: 1e-6, max: 10e-6, e12: true }, { id: 'C1', min: 1e-6, max: 10e-6, e12: true }, { id: 'RD', min: 0.1, max: 10, e12: true }],
      goals: [
        { text: 'At 500 kHz: at most −43 dB', measure: { v: [17, 0] }, stat: 'db', freq: 500e3, max: -43 },
        { text: 'At 10 kHz: at most +2 dB', measure: { v: [17, 0] }, stat: 'db', freq: 10e3, max: 2 },
        { text: 'At 20 kHz: at most +2 dB', measure: { v: [17, 0] }, stat: 'db', freq: 20e3, max: 2 },
        { text: 'At 40 kHz: at most +2 dB', measure: { v: [17, 0] }, stat: 'db', freq: 40e3, max: 2 },
      ],
      solution: { L1: 4.7e-6, C1: 4.7e-6, RD: 1 },
      hint: 'First reach the 500 kHz goal with L1 and C1. Then look for the peak in the plot and move RD in both directions. Its best value is near √(L1/C1).',
    },
    {
      id: 'after-the-lab', kind: 'order',
      prompt: 'Your product failed the radiated test at 192 MHz, 5 dB over the limit. You are back at your own bench. Put the work in order.',
      steps: [
        'On paper, before you switch anything on: compare 192 MHz with the clocks of the board and their multiples',
        'Measure the reference value at one fixed position, with everything as in the lab',
        'Unplug the cables one by one, to find the one that radiates',
        'Follow this cable to the board and find the source with a near-field probe',
        'Make one change at a time, and measure again at the same position',
        'Keep the changes that together give 6 dB of margin or more, and book the lab again',
      ],
      why: 'The frequency names the suspect: 192 MHz is, for example, the fourth harmonic of 48 MHz. The reference value comes before any change, because without it you cannot tell what helped. With two changes at once, you never learn which one was needed.',
    },
    {
      id: 'loop-probe', kind: 'build',
      prompt: 'Build a near-field probe for almost nothing and find the loudest place on one of your own battery or USB-powered boards.',
      steps: [
        'Take an oscilloscope probe and connect its ground clip to its own tip. The lead makes a loop of a few centimetres. Better: solder a loop of 10 mm diameter to a piece of coaxial cable, and insulate it.',
        'Set the scope to 10 or 20 mV per division, full bandwidth, and trigger on the signal.',
        'Hold the loop 5 mm above a buck converter or a motor driver, flat over the board. Then turn it by 90°.',
        'Move over the board and mark the three strongest places on a photo.',
        'Hold the loop beside each cable while the board runs.',
        'Change one thing (a slower output speed in the firmware, a ceramic capacitor closer to the switch) and measure again at the same place.',
      ],
      checks: [
        { ask: 'What is the highest peak-to-peak voltage you measured over the converter?', unit: 'V', min: 0.005, max: 1, low: 'Is the loop closed and the scope at full bandwidth? Go closer, about 5 mm, and move over the switch and its input capacitor.', high: 'The loop may touch the board, or the probe is set to ×1 while the scope expects ×10. Insulate the loop and check the setting.' },
        {
          ask: 'What happens at the strongest place when you turn the loop by 90°?', options: [
            { text: 'The signal changes a lot', correct: true, why: 'The loop measures only the field that passes through it. This proves that you see the magnetic field and not noise of the cable.' },
            { text: 'Nothing changes, at any angle', why: 'Then the cable or the ground lead is the antenna. Use a coaxial cable and a small loop.' },
            { text: 'There is no signal at any angle', why: 'Check that the board is running and has a load. Many converters rest when nobody takes current.' },
          ],
        },
        { ask: 'Divide the peak after your change by the peak before it. What is the best ratio you reached?', unit: '', min: 0, max: 0.9, low: 'A ratio cannot be negative.', high: 'This change did not help. Undo it and try another one: a slower edge, or a ceramic capacitor directly at the switch.' },
      ],
      expect: 'Over a switching converter you should see short bursts at each edge, often 20 to 200 mV with a 10 mm loop, and much less a few centimetres away. The signal changes strongly when you turn the loop, because it measures only the field that passes *through* it. The strongest place is usually the loop of input capacitor and switches, not the inductor itself. If you see the same signal everywhere, also with the loop far away, the cable is picking up noise: shorten it and use coax. A change is worth keeping when it lowers the peak to about half (6 dB). Use this only on low-voltage boards.',
    },
  ],
}

export default lesson

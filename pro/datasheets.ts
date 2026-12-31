import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const RHOT = 0.68
const RTH = 41.1
/** Guaranteed on-resistance of the AO3400A at the nearest gate voltage that the table gives. */
const rdsMax = (g: number) => (g >= 4.5 ? 0.032 : 0.048)
const ldoMax = (v: { vin: number; ta: number }) => (125 - v.ta) / 184 / (v.vin - 3.3)

const lesson: Lesson = {
  id: 'datasheets',
  title: 'Reading datasheets and choosing parts',
  goal: 'After this you can find the numbers that decide a design in a datasheet, and tell a guaranteed value from an advertisement.',
  videos: [
    { id: '1EXXqWweTkI', focus: 'A tour of the sections of a datasheet, and which ones matter for hardware and for firmware.' },
    { id: 'of_cS6MF45g', focus: 'Recommended against maximum values, block diagrams, pin tables and derating curves on a real datasheet.' },
    { id: 'qkJ4MS54Jl8', focus: 'Why the large current on the first page of a MOSFET datasheet is one of its most misleading numbers.' },
    { id: 'noVu5bgYTTA', optional: true, focus: 'How to read the safe operating area graph of a MOSFET.' },
    { id: 'v2d5H5k_SAc', optional: true, focus: 'A gentler first look at datasheets, if the others go too fast.' },
  ],
  notes: r`A datasheet is a contract. Only values in the columns **MIN** and **MAX**, under the stated **test conditions**, are promised. **TYP** describes an average part at 25 °C.

### Order of reading
1. **First page:** is it the right kind of part? Do not believe the numbers yet.
2. **Absolute maximum ratings:** above these it may be damaged. They are not operating values.
3. **Recommended operating conditions:** design inside these.
4. **Electrical characteristics:** MIN and MAX, with conditions.
5. **Thermal table:** $R_{\theta JA}$, junction to air, in °C/W. It is valid only for the test board described there.
6. **Pins, application circuit, layout example.**
7. **Package drawing,** and the **errata** document for a microcontroller.

Junction temperature: $T_J = T_A + P\,R_{\theta JA}$, with air temperature $T_A$ and lost power $P$.

### Example: DRV8871 motor driver
| Value | Datasheet |
|---|---|
| Supply, recommended | 6.5 to 45 V |
| Supply, absolute maximum | 50 V |
| Resistance, both switches | 565 mΩ typ, 680 mΩ max |
| Current limit | $I = V_{ILIM}/R_{ILIM}$, $V_{ILIM}$ = 59 to 69 kV |
| $R_{\theta JA}$ | 41.1 °C/W |

The title says "3.6 A". That is a *peak*. The heat decides what you can use all day.

The exercises quote real datasheets, read in December 2026. A new revision can change a number, so open the document of your part.

**Common mistake:** designing with TYP. Half of all parts can be worse.`,
  exercises: [
    {
      id: 'where-to-look', kind: 'match',
      prompt: 'Match each design question to the section that answers it.',
      pairs: [
        ['Can it run all day from my 24 V supply?', 'Recommended operating conditions'],
        ['Does it survive a 48 V spike?', 'Absolute maximum ratings'],
        ['What is the worst offset voltage I must accept?', 'Electrical characteristics, MAX column'],
        ['How hot will it get with my losses?', 'Thermal information'],
        ['Why does the UART lose a byte on this chip revision?', 'Errata document'],
      ],
      why: 'The absolute maximum table tells you about survival, not about working correctly. Errata are published separately, so many beginners never see them.',
    },
    {
      id: 'threshold-trap', kind: 'tap',
      prompt: r`A 3.3 V microcontroller switches a 12 V, 2 A motor. The motor turns weakly, and one part gets very hot. The datasheet of Q1 (IRFZ44N, Infineon) says:

| Parameter | Condition | MIN | MAX |
|---|---|---|---|
| $V_{GS(th)}$ | $I_D$ = 250 µA | 2.0 V | 4.0 V |
| $R_{DS(on)}$ | $V_{GS}$ = 10 V, $I_D$ = 25 A | | 17.5 mΩ |

Which part was a wrong choice?`,
      parts: [
        { t: 'TERM', at: [0, 5], label: 'MCU 3.3 V' }, { t: 'W', a: [0, 5], b: [2, 5] }, { t: 'R', id: 'RG', a: [2, 5], b: [5, 5], value: 100 }, { t: 'W', a: [5, 5], b: [9, 5] },
        { t: 'R', id: 'RPD', a: [7, 5], b: [7, 8], label: 'RPD 100 kΩ' }, { t: 'DOT', at: [7, 5] }, { t: 'GND', at: [7, 8] },
        { t: 'NMOS', id: 'Q1', at: [9, 5], label: 'Q1' }, { t: 'GND', at: [10, 6] },
        { t: 'VCC', at: [10, 0], label: '12 V' }, { t: 'M', id: 'M1', a: [10, 0], b: [10, 3], label: 'M1' }, { t: 'W', a: [10, 3], b: [10, 4] },
        { t: 'W', a: [10, 0], b: [14, 0] }, { t: 'W', a: [10, 3], b: [14, 3] }, { t: 'D', id: 'D1', a: [14, 3], b: [14, 0], label: 'D1' }, { t: 'DOT', at: [10, 0] }, { t: 'DOT', at: [10, 3] },
      ],
      answer: ['Q1'],
      hint: 'How much gate voltage is there, and at which gate voltage is the low resistance promised?',
      why: 'The threshold is where the transistor only *begins* to conduct, with 250 µA. A part with 4 V never starts with a 3.3 V gate, and one with 2 V conducts only partly and becomes a heater. The 17.5 mΩ are promised at 10 V. Look for a MOSFET whose table has a row for $R_{DS(on)}$ at 2.5 V.',
      wrong: {
        RG: '100 Ω only limits the short charging current of the gate. It does not lower the final gate voltage.', RPD: '100 kΩ keeps the gate low during reset. It takes 33 µA and changes almost nothing.',
        M1: 'The motor is the given load. The other parts must be chosen for it.', D1: 'The flyback diode carries current only after switch-off.',
      },
    },
    numeric({
      id: 'logic-fet', reps: 3,
      hint: 'Which row of the table is still guaranteed when your gate voltage lies between two rows? Go down, never up.',
      vars: { g: [3.3, 5], i: [1, 1.5, 2, 2.5, 3, 3.5] },
      prompt: v => r`The AO3400A datasheet (Alpha & Omega) gives the on-resistance at 25 °C:

| $V_{GS}$ | TYP | MAX |
|---|---|---|
| 10 V | 18 mΩ | 26.5 mΩ |
| 4.5 V | 19 mΩ | 32 mΩ |
| 2.5 V | 24 mΩ | 48 mΩ |

A ${si(v.g, 'V')} logic pin drives the gate. The load takes ${si(v.i, 'A')}, always on. Which power must you design for, with the resistance that the datasheet guarantees?`,
      answer: v => v.i ** 2 * rdsMax(v.g),
      unit: 'W',
      solution: v => r`${si(v.g, 'V')} is more than ${v.g >= 4.5 ? '4.5' : '2.5'} V and less than ${v.g >= 4.5 ? '10' : '4.5'} V. Only the row of ${v.g >= 4.5 ? '4.5' : '2.5'} V is guaranteed: ${rdsMax(v.g) * 1000} mΩ max.

$P = I^2 R$ = (${v.i} A)² × ${rdsMax(v.g) * 1000} mΩ = **${si(v.i ** 2 * rdsMax(v.g), 'W')}**

With at most 125 °C/W (steady state, on the test board) this is a rise of ${(v.i ** 2 * rdsMax(v.g) * 125).toFixed(0)} °C. A hot chip has more resistance: the 10 V row grows from 26.5 to 38 mΩ at 125 °C, which is 1.4 times.`,
    }),
    {
      id: 'abs-max', kind: 'choice',
      prompt: 'You want to run the DRV8871 from a 48 V supply with ±2 % tolerance. The absolute maximum is 50 V. Is the design acceptable?',
      options: [
        { text: 'No: 48 V is above the recommended 45 V, and a motor adds spikes', correct: true, why: 'Between 45 V and 50 V nothing is promised except that it should survive. A braking motor pumps energy back and lifts the supply, so 50 V will be passed.' },
        { text: 'Yes: 48.96 V is the worst case, and this stays below 50 V', why: 'The arithmetic is right and the table is wrong. Absolute maximum values are damage limits, not a working range.' },
        { text: 'Yes, but only if the motor current stays below 1 A', why: 'A lower current reduces heat. It does not change how much voltage the silicon can take.' },
        { text: 'No: a supply must always be half of the absolute maximum', why: 'Derating rules exist, but a fixed half is not general. The recommended range is the first limit to respect.' },
      ],
    },
    {
      id: 'logic-level', kind: 'choice',
      prompt: 'A 3.3 V microcontroller drives a CMOS chip that runs from 5 V. Its datasheet says $V_{IH}$ min = 0.7 × VDD. The prototype works on your desk. What do you conclude?',
      options: [
        { text: 'It is not guaranteed: the chip asks for 3.5 V, so change the design', correct: true, why: '0.7 × 5 V = 3.5 V, which is more than the 3.3 V available. A typical chip switches near 2.5 V, so your sample works. Another batch or temperature may not. Use a part with TTL-level inputs (HCT) or a level shifter.' },
        { text: 'It is fine: the test proves that this chip accepts 3.3 V as high', why: 'You tested one part, at one temperature. The datasheet speaks for all parts under all allowed conditions.' },
        { text: 'It is fine: 3.3 V is more than half of 5 V, so it counts as high', why: 'Half of the supply is roughly the *typical* threshold. The guaranteed threshold is the one in the table.' },
        { text: 'It is dangerous: 3.3 V on a 5 V input will destroy the chip', why: 'A voltage inside the supply range does no damage. The risk is a wrong logic level.' },
      ],
    },
    {
      id: 'opamp-headroom', kind: 'circuit',
      prompt: r`An LM358 runs from 5 V. Its datasheet (TI) says that with a 5 V supply the output may stay as much as **1.5 V below the positive rail**, so only 0 to 3.5 V is guaranteed. The sensor VIN gives 0 to 0.25 V. Choose R2 so that the ADC gets as much signal as possible while the amplifier still works correctly at full scale.`,
      parts: [
        { t: 'V', id: 'VIN', a: [0, 3], b: [0, 6], value: 0.25 }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [0, 3], b: [5, 3] },
        { t: 'OPAMP', id: 'U1', at: [8, 4], flip: true, rails: [0, 3.5] }, { t: 'W', a: [8, 4], b: [13, 4] }, { t: 'TERM', at: [13, 4], label: 'ADC' },
        { t: 'R', id: 'R2', a: [11, 4], b: [11, 7], value: 22000 }, { t: 'DOT', at: [11, 4] }, { t: 'W', a: [5, 5], b: [5, 7] }, { t: 'W', a: [5, 7], b: [11, 7] },
        { t: 'R', id: 'R1', a: [8, 7], b: [8, 10], value: 1000 }, { t: 'DOT', at: [8, 7] }, { t: 'GND', at: [8, 10] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [13, 4], name: 'ADC' }],
      adjust: [{ id: 'R2', min: 1000, max: 100000, e12: true }],
      goals: [
        { text: 'Output at 0.25 V in, 2.9 to 3.4 V', measure: { v: [13, 4] }, min: 2.9, max: 3.4 },
        { text: 'Output at 0.05 V in, 0.58 to 0.68 V: the same gain', measure: { v: [13, 4] }, when: { VIN: 0.05 }, min: 0.58, max: 0.68 },
      ],
      solution: { R2: 12000 },
      hint: 'The gain is 1 + R2/R1. Divide the highest output you can trust by the highest input.',
    },
    {
      id: 'opamp-choice', kind: 'choice',
      prompt: r`Another board has the same 5 V supply, but its output must reach **4.8 V** into a 10 kΩ load. You compare two datasheets:

| | LM358 (TI) | MCP6002 (Microchip) |
|---|---|---|
| Supply, recommended | 3 to 30 V | 1.8 to 6.0 V |
| Highest output at 5 V | supply − 1.5 V | supply − 25 mV |
| Offset voltage, max at 25 °C | 7 mV | 4.5 mV |

Which part do you take?`,
      options: [
        { text: 'The MCP6002: its output reaches the rail, and 5 V is in its range', correct: true, why: 'It is guaranteed to come within 25 mV of the rail (tested at 5.5 V). Note the other side: its supply may never pass 6 V in use, so it is not a part for a 12 V board.' },
        { text: 'The LM358: it accepts 30 V, so 5 V gives it a comfortable margin', why: 'The supply range is fine. But its output is only guaranteed up to 3.5 V, and you need 4.8 V.' },
        { text: 'The LM358, with a higher gain, so that the output is pushed to 4.8 V', why: 'More gain cannot lift the output over its limit. The signal is only cut off earlier.' },
        { text: 'Either one, because both are sold as single-supply op-amps', why: '"Single supply" says that inputs and output work down to the *negative* rail. It promises nothing about the positive one.' },
      ],
    },
    numeric({
      id: 'junction',
      hint: 'Use the maximum resistance, not the typical one. The current passes through two switches in series.',
      vars: { i: [1, 1.5, 2], ta: [25, 40] },
      prompt: v => r`A DRV8871 carries ${si(v.i, 'A')} continuously. Take the maximum total resistance of 680 mΩ, $R_{\theta JA}$ = 41.1 °C/W and air at ${v.ta} °C. Ignore switching losses. What junction temperature do you expect, in °C?`,
      answer: v => v.ta + v.i ** 2 * RHOT * RTH,
      unit: '°C',
      solution: v => {
        const t = v.ta + v.i ** 2 * RHOT * RTH
        return r`$P = I^2 R$ = (${v.i} A)² × 0.68 Ω = ${si(v.i ** 2 * RHOT, 'W')}

$T_J = T_A + P\,R_{\theta JA}$ = ${v.ta} + ${(v.i ** 2 * RHOT).toFixed(3)} × 41.1 = **${t.toFixed(1)} °C**

${t > 150 ? 'This is above the usual limit of 150 °C, so the chip would enter thermal shutdown.' : t > 125 ? 'It is under the usual limit of 150 °C, but with little margin.' : 'This leaves a good margin to the usual limit of 150 °C.'} The resistance also rises when the chip is hot, and your board may cool less well than the test board. The "3.6 A" driver is really a part for 1 to 2 A.`
      },
    }),
    {
      id: 'typ-trap', kind: 'choice',
      prompt: 'A battery device must sleep for two years. It uses the STM32G030 in Stop 1 mode at 3 V. The datasheet (ST) says: 3.6 µA TYP at 25 °C, 28 µA TYP at 85 °C, and 140 µA MAX at 85 °C. The product lives in a car. Which value goes into the battery calculation?',
      options: [
        { text: 'A worst case from the MAX column, weighted by the time it is hot', correct: true, why: 'Leakage rises steeply with temperature, here about eight times from 25 to 85 °C, so the hot hours decide. Use the MAX for them, a smaller value for the cool hours, and write the assumption down. ST adds that these MAX values come from characterization and are not tested on every part.' },
        { text: '3.6 µA, since TYP describes what most of the parts will do', why: 'Most parts at 25 °C. A parked car in the sun is far above that, and part of the production is above TYP even at 25 °C.' },
        { text: '72 µA, because the average of TYP and MAX is a fair estimate', why: 'The two numbers belong to different temperatures. Their average describes no real situation.' },
        { text: '3.6 µA with 20 % added, which is the usual engineering margin', why: 'A margin must cover the real spread. Here the hot maximum is almost forty times higher.' },
      ],
    },
    {
      id: 'pin-current', kind: 'tap',
      prompt: r`Three LEDs (2 V each) hang on three pins of an STM32G030 at 3.3 V. The datasheet has these lines for one pin:

| Line | Value |
|---|---|
| Output current, absolute maximum | 15 mA |
| $V_{OH}$ ≥ supply − 0.4 V, guaranteed up to | 6 mA |

Tap the resistor that puts its pin over the **absolute maximum**.`,
      parts: [
        { t: 'TERM', at: [2, 0], label: 'PA0' }, { t: 'R', id: 'R1', a: [2, 0], b: [2, 3], value: 1000 }, { t: 'LED', a: [2, 3], b: [2, 6], label: 'D1' }, { t: 'GND', at: [2, 6] },
        { t: 'TERM', at: [7, 0], label: 'PA1' }, { t: 'R', id: 'R2', a: [7, 0], b: [7, 3], value: 150 }, { t: 'LED', a: [7, 3], b: [7, 6], label: 'D2' }, { t: 'GND', at: [7, 6] },
        { t: 'TERM', at: [12, 0], label: 'PA2' }, { t: 'R', id: 'R3', a: [12, 0], b: [12, 3], value: 47 }, { t: 'LED', a: [12, 3], b: [12, 6], label: 'D3' }, { t: 'GND', at: [12, 6] },
      ],
      answer: ['R3'],
      hint: 'Each resistor has about 3.3 V − 2 V across it.',
      why: '1.3 V / 47 Ω = 28 mA, almost twice the 15 mA. In reality the pin voltage drops and the current is a little lower, but nobody promises that the pin survives. For more light, use a transistor.',
      wrong: { R1: '1.3 V / 1 kΩ = 1.3 mA. No problem at all.', R2: '1.3 V / 150 Ω = 8.7 mA. That is above the 6 mA where the output voltage is guaranteed, so the pin may drop more than 0.4 V. But it is below the absolute maximum.' },
    },
    numeric({
      id: 'ctr-resistor',
      hint: 'Which end of the current transfer ratio gives the least collector current? The resistor must be happy with that.',
      vars: { ctr: [50, 80, 130, 200], vcc: [3.3, 5, 12] },
      prompt: v => r`An optocoupler LTV-817 (Lite-On) gets 5 mA in its LED. Its current transfer ratio (collector current divided by LED current) is at least **${v.ctr} %** for the rank you buy. A pull-up resistor goes from the output to ${si(v.vcc, 'V')}, and the output must fall to 0.4 V or less. What is the smallest pull-up that works with the weakest part?`,
      answer: v => (v.vcc - 0.4) / (v.ctr / 100 * 0.005),
      unit: 'Ω',
      solution: v => r`Weakest collector current: ${v.ctr} % × 5 mA = ${si(v.ctr / 100 * 0.005, 'A')}

At 0.4 V the resistor has ${(v.vcc - 0.4).toFixed(1)} V across it: $R \ge$ ${(v.vcc - 0.4).toFixed(1)} V / ${si(v.ctr / 100 * 0.005, 'A')} = **${si((v.vcc - 0.4) / (v.ctr / 100 * 0.005), 'Ω')}**

Take two to three times more: the ratio falls when the LED gets old and when it is hot. Do not go much higher than you need, because a large resistor makes the edge slow. The part without a rank has 50 to 600 %. If you design with a typical value, some boards will not switch.`,
    }),
    {
      id: 'driver-fault', kind: 'fault',
      prompt: 'This time the motor switch uses an AO3400A, which is right for a 3.3 V gate. PIN is the output of the microcontroller, set high. The motor does not run on one board. A good AO3400A with 3.3 V at the gate has only a few millivolts from drain to source. Find the fault.',
      parts: [
        { t: 'V', id: 'PIN', a: [0, 6], b: [0, 9], value: 3.3 }, { t: 'GND', at: [0, 9] }, { t: 'W', a: [0, 6], b: [2, 6] }, { t: 'R', id: 'RG', a: [2, 6], b: [5, 6], value: 100 }, { t: 'W', a: [5, 6], b: [9, 6] },
        { t: 'R', a: [6, 6], b: [6, 9], value: 100000, label: 'RPD 100 kΩ' }, { t: 'DOT', at: [6, 6] }, { t: 'GND', at: [6, 9] },
        { t: 'NMOS', id: 'Q1', at: [9, 6], value: 1.05, k: 30 }, { t: 'GND', at: [10, 7] }, { t: 'VCC', id: 'V12', at: [10, 2], value: 12 }, { t: 'M', a: [10, 2], b: [10, 5], value: 24, label: 'M1 24 Ω' },
        { t: 'W', a: [10, 2], b: [14, 2] }, { t: 'W', a: [10, 5], b: [14, 5] }, { t: 'D', a: [14, 5], b: [14, 2], value: 0.7, label: 'D1' },
      ],
      faults: [
        { id: 'RG', how: 'open', why: 'The pin has 3.3 V and the gate has 0 V. RPD holds the gate low, as it should, so Q1 is off and the drain sits at 12 V.' },
        { id: 'Q1', how: 'open', why: 'The gate has 3.3 V, more than twice the maximum threshold of 1.45 V, and still the drain is at 12 V. Q1 does not conduct, or it is not soldered.' },
        { id: 'PIN', how: 'open', why: 'There is no voltage at the pin itself. The firmware never made it an output, or the pin is not soldered.' },
        { id: 'V12', how: 'open', why: 'The control side is perfect. But there is no 12 V at the motor, so nothing can flow.' },
      ],
      hint: 'Divide the circuit in two halves. Is the gate voltage right? Then the fault is on the motor side.',
    },
    numeric({
      id: 'current-limit-resistor',
      hint: 'Which end of the 59 to 69 kV range gives the highest current for the same resistor?',
      vars: { imax: [1.5, 2, 2.5] },
      prompt: v => r`The motor and its connector must **never** see more than ${si(v.imax, 'A')}. The DRV8871 limits at $I = V_{ILIM}/R_{ILIM}$, where $V_{ILIM}$ is 59 kV min, 64 kV typ, 69 kV max. What is the smallest $R_{ILIM}$ you may choose? (Treat the resistor as exact.)`,
      answer: v => 69000 / v.imax,
      unit: 'Ω',
      solution: v => r`The worst case is the part with the *highest* constant, 69 kV:

$R_{ILIM} \ge$ 69 kV / ${si(v.imax, 'A')} = **${si(69000 / v.imax, 'Ω')}**

Round **up** to a standard 1 % value. Then check the other end: with the weakest part, 59 kV / ${si(69000 / v.imax, 'Ω')} = ${si(59000 / (69000 / v.imax), 'A')}. The motor must still start with that current. With the typical value you would have chosen ${si(64000 / v.imax, 'Ω')}, and some boards would exceed the limit.`,
    }),
    {
      id: 'dropout-sketch', kind: 'sketch',
      prompt: r`The AP2112K-3.3 (Diodes Inc.) is a linear regulator for 3.3 V. Its datasheet gives a *dropout voltage* of 125 mV typical at 300 mA: the least difference between input and output that it needs. A battery feeds it and falls slowly from 5.5 V to 2.5 V. Draw the output voltage at 300 mA. The dashed line is the input.`,
      x: { label: 'Input voltage', min: 2.5, max: 5.5, unit: 'V' }, y: { label: 'Output voltage', min: 2, max: 4, unit: 'V' },
      handles: [2.5, 3, 3.4, 4, 5.5], target: v => Math.min(3.3, v - 0.125), tolerance: 0.08,
      given: [{ label: 'Input', f: v => (v <= 4 ? v : NaN) }],
      hint: 'A linear regulator can only take voltage away. How much does it need at least?',
      why: 'Above about 3.43 V the output is flat at 3.3 V. Below that the regulator is fully on and the output follows the input, 125 mV lower. For the design take the MAX of 200 mV: the battery is useful down to 3.5 V. A cell of 3.0 to 4.2 V cannot be used completely with this rail.',
    },
    numeric({
      id: 'ldo-real-current', reps: 3,
      hint: 'How much power may the package lose until the chip reaches 125 °C? Then ask which current makes this power.',
      vars: { vin: [4.5, 5, 5.5], ta: [25, 40, 50, 60] },
      prompt: v => r`The first page of the AP2112K says "600 mA". Its thermal table says 184 °C/W for the SOT-23-5 package without a heatsink. You make 3.3 V from ${si(v.vin, 'V')} in a box at ${v.ta} °C, and your rule is a junction of at most 125 °C. Which continuous current may you really take?`,
      answer: v => ldoMax(v),
      unit: 'A',
      tolerance: 0.03,
      solution: v => r`Allowed power: $P = (T_J - T_A)/R_{\theta JA}$ = (125 − ${v.ta}) / 184 = ${si((125 - v.ta) / 184, 'W')}

Voltage across the regulator: ${v.vin} − 3.3 = ${(v.vin - 3.3).toFixed(1)} V

$I$ = ${si((125 - v.ta) / 184, 'W')} / ${(v.vin - 3.3).toFixed(1)} V = **${si(ldoMax(v), 'A')}**

The 600 mA are true for a short time or for a small voltage difference. The heat decides again. More copper at the pins, or a buck converter, gives you more.`,
    }),
    numeric({
      id: 'ipropi-resistor',
      hint: 'At the limit, the sense current through the resistor makes exactly the reference voltage.',
      vars: { i: [1.5, 2, 2.5, 3], vref: [2.5, 3, 3.3] },
      prompt: v => r`The DRV8874 (TI) sends a current out of its IPROPI pin: 450 µA for each ampere in the motor. A resistor to ground turns it into a voltage. When this voltage reaches VREF, the driver limits the motor current. You set VREF = ${si(v.vref, 'V')} and want a limit of ${si(v.i, 'A')}. Which resistor do you calculate?`,
      answer: v => v.vref / (v.i * 450e-6),
      unit: 'Ω',
      solution: v => r`Current out of IPROPI at the limit: ${si(v.i, 'A')} × 450 µA/A = ${si(v.i * 450e-6, 'A', 4)}

$R$ = ${si(v.vref, 'V')} / ${si(v.i * 450e-6, 'A', 4)} = **${si(v.vref / (v.i * 450e-6), 'Ω')}**

The datasheet allows an error of ±${v.i >= 2 ? '5.5' : '6'} % for the factor at this current, so the real limit lies between ${si(v.i / (v.i >= 2 ? 1.055 : 1.06), 'A')} and ${si(v.i / (v.i >= 2 ? 0.945 : 0.94), 'A')}. Check the motor, the connector and the supply with the higher one.`,
    }),
    {
      id: 'sht31-temperature', kind: 'code',
      prompt: r`A datasheet also tells you how to write the firmware. The SHT31 sensor (Sensirion) sends the temperature as two bytes, the high byte first. The formula is

$$T = -45 + 175\cdot\dfrac{S}{2^{16}-1}$$

with the 16-bit number S and T in °C. Return the temperature in **hundredths of a degree**, so 2500 means 25.00 °C. Use only integers. The starter has the right formula, but it gives nonsense for most values. Repair it.`,
      starter: `int centi_degrees(uint8_t msb, uint8_t lsb) {
  int s = msb << 8 | lsb;
  return -4500 + 17500 * s / 65535;
}
`,
      tests: [
        { text: 'S = 0 is the lowest value, −45 °C.', call: 'centi_degrees(0x00, 0x00)', expect: -4500 },
        { text: 'S = 0x6666 is 25 °C.', call: 'centi_degrees(0x66, 0x66)', expect: 2500 },
        { text: 'S = 0x8000 is 42.50 °C.', call: 'centi_degrees(0x80, 0x00)', expect: 4250 },
        { text: 'S = 0xFFFF is the highest value, 130 °C.', call: 'centi_degrees(0xFF, 0xFF)', expect: 13000 },
      ],
      solution: `int centi_degrees(uint8_t msb, uint8_t lsb) {
  uint16_t s = (uint16_t)msb << 8 | lsb;
  return -4500 + (int32_t)17500 * s / 65535;
}
`,
      hint: 'An `int` has 16 bits here. Which values can `s` have, and how large is 17500 × 65535?',
      why: 'S goes up to 65535, which does not fit in a signed 16-bit `int`. The product goes up to 1.15 × 10⁹, which needs 32 bits. Multiply first and divide last, or the integer division throws the result away.',
    },
    {
      id: 'sht31-crc', kind: 'code',
      prompt: r`After each two data bytes the SHT31 sends a checksum. Its datasheet describes it in five lines:

| Property | Value |
|---|---|
| Name | CRC-8 |
| Polynomial | 0x31 ($x^8 + x^5 + x^4 + 1$) |
| Start value | 0xFF |
| Reflect input and output, final XOR | no, 0x00 |
| Example | CRC(0xBEEF) = 0x92 |

Finish the function. For each byte: XOR it into the checksum, then do 8 times: if the top bit is 1, shift left by one and XOR with the polynomial, else only shift left.`,
      starter: `uint8_t crc8(const uint8_t *data, uint8_t n) {
  uint8_t crc = 0;
  for (uint8_t i = 0; i < n; i++) {
    crc ^= data[i];
    // 8 times: look at the top bit, then shift
  }
  return crc;
}
`,
      tests: [
        { text: 'The example of the datasheet.', setup: 'uint8_t d[2] = {0xBE, 0xEF};', call: 'crc8(d, 2)', expect: 0x92 },
        { text: 'Two zero bytes do not give zero.', setup: 'uint8_t d[2] = {0, 0};', call: 'crc8(d, 2)', expect: 0x81 },
        { text: 'Without data you get the start value.', setup: 'uint8_t d[1] = {0};', call: 'crc8(d, 0)', expect: 0xFF },
      ],
      solution: `uint8_t crc8(const uint8_t *data, uint8_t n) {
  uint8_t crc = 0xFF;
  for (uint8_t i = 0; i < n; i++) {
    crc ^= data[i];
    for (uint8_t bit = 0; bit < 8; bit++) {
      crc = crc & 0x80 ? crc << 1 ^ 0x31 : crc << 1;
    }
  }
  return crc;
}
`,
      hint: 'The start value is in the table. The top bit of a byte is `crc & 0x80`.',
      why: 'The example in the datasheet is the most useful line: it is a ready test. With the start value 0xFF, a dead bus that reads only zeros is found, because the checksum of two zero bytes is 0x81 and not 0.',
    },
    {
      id: 'one-page', kind: 'build',
      prompt: 'Write a one-page summary of a real datasheet, the way engineers do before a design review. Use the DRV8874 from Texas Instruments: it is the motor driver of the capstone project.',
      steps: [
        'Download the datasheet from ti.com. Write down its document number and revision.',
        'Fill in: recommended supply range, absolute maximum supply, peak current, total resistance of high side + low side.',
        'Find the IPROPI current-sense output: its scale in µA per A, and the formula for the current limit.',
        'Copy the thermal resistance and the description of the test board.',
        'List the external parts that the application section requires, with their values.',
        'Calculate the junction temperature for 2 A at 40 °C, with 0.2 Ω. Mark which numbers are TYP and which are MAX.',
      ],
      checks: [
        { ask: 'What is the highest **recommended** supply voltage?', unit: 'V', min: 36.9, max: 37.1, low: 'Look in the table "Recommended Operating Conditions", line VM, column MAX.', high: '40 V is the absolute maximum. Look in the table of recommended conditions.' },
        { ask: 'What is the MAX total resistance, high side plus low side, at 25 °C?', unit: 'Ω', min: 0.235, max: 0.245, low: 'This is probably the TYP value, or one transistor only. Add the two MAX values.', high: 'You may be reading a hot value from the curves, or another part of the family. Take the two MAX values at 25 °C.' },
        { ask: 'What junction temperature did you calculate for 2 A at 40 °C, with 0.2 Ω?', unit: '°C', min: 67, max: 71, low: 'The power is I² × R, so 4 × 0.2 W. Then add the 40 °C of the air.', high: 'Did you use the thermal resistance to the ambient, 36 °C/W, and square only the current?' },
      ],
      expect: 'You should find: 4.5 to 37 V recommended supply, 6 A peak, about 200 mΩ in total (typical), a current-sense scale of about 450 µA per A, and $R_{\\theta JA}$ of about 36 °C/W. At 2 A the loss is 4 × 0.2 = 0.8 W, so the junction is near 40 + 0.8 × 36 = 69 °C. With the hot MAX resistance it is higher, and that is the number for the review. If you found 700 mΩ, you read the line of the DRV8876, which shares the datasheet family.',
    },
  ],
}

export default lesson

import { numeric } from '../../lib/numeric'
import type { Lesson } from '../../types'

const r = String.raw
const life = (v: { l0: number; t: number }) => v.l0 * 2 ** ((105 - v.t) / 10)
const failures = (v: { n: number; mtbf: number }) => v.n * (1 - Math.exp(-8760 / v.mtbf))
const fit = (v: { con: number; cap: number; chips: number }) => v.con * 20 + v.cap * 50 + v.chips * 15 + 100
const LIST = [30, 40, 60, 80, 100]
const need = (v: { bus: number; spike: number }) => (v.bus + v.spike) / 0.8
const pick = (v: { bus: number; spike: number }) => LIST.find((x) => x >= need(v)) ?? NaN

export default {
  id: 'reliability-test',
  title: 'Derating, reliability and design for test',
  goal: 'After this you can choose ratings with margin, rank the ways your board can fail, and design it so that a test finds the faults.',
  videos: [
    { id: 'BQXnKpP2lrI', focus: 'Failure rate, MTBF, the bathtub curve and the exponential distribution, with worked examples.' },
    { id: '369a7z7uUio', focus: 'How to do an FMEA in ten steps, for a design or for a process.' },
    { id: 'TzADUgKH_cE', focus: 'What a test point is, which pads can serve as one, and what to do on fast signals.' },
    { id: 'k7aPb585Y6k', optional: true, focus: 'A short look at how DC voltage reduces the value of ceramic capacitors.' },
    { id: 'XQlm11fhghE', optional: true, focus: 'Long interview on mass production; the part on design for test starts at 1:36.' },
  ],
  notes: r`**Derating** means using a part below its rating, so that it lives longer and survives surprises. Typical house rules:

| Part | Use at most |
|---|---|
| Resistor | 50 % of rated power |
| Ceramic capacitor | 50 to 60 % of rated voltage |
| Aluminium electrolytic | 80 % of rated voltage |
| MOSFET | 80 % of rated voltage, spikes included |
| Junction | 25 °C or more below its limit |

**Electrolytic capacitor life** doubles for each 10 °C less: $L = L_0\,2^{(T_0-T)/10}$, with rated life $L_0$ at rated temperature $T_0$.

**MTBF** (mean time between failures) is a *rate*, not a lifetime. With a constant failure rate, the share that fails in time $t$ is $1-e^{-t/MTBF}$.

**FMEA** (failure mode and effects analysis): for each part ask how it can fail, what happens then, and how we notice. Score **S**everity, **O**ccurrence and **D**etection from 1 to 10. Many teams rank by $S\times O\times D$, but a high severity needs action whatever the product says.

### Design for test (DFT)
- Test pads on every rail, ground, reset, the debug port and key signals: about 1 mm, on one side.
- Fiducials and tooling holes for a fixture.
- A self-test in the firmware that reports over a serial port.

**Common mistake:** checking only the parts that you find interesting. Connectors, cables and electrolytic capacitors fail more often than chips.`,
  exercises: [
    {
      id: 'life-sketch', kind: 'sketch',
      prompt: r`An electrolytic capacitor is rated for 5000 h at 105 °C, which is 0.57 years. Draw its expected life in **years** of continuous use, for body temperatures from 65 to 105 °C.`,
      x: { label: 'Body temperature', min: 65, max: 105, unit: '°C' }, y: { label: 'Life in years', min: 0, max: 10 },
      handles: [65, 75, 85, 95, 105], target: t => life({ l0: 5000, t }) / 8760, tolerance: 0.6,
      given: [{ label: 'Rated life', f: () => 5000 / 8760 }],
      hint: 'Start at 105 °C and go to the left. What happens at each step of 10 °C?',
      why: 'From right to left it is 0.57, 1.1, 2.3, 4.6 and 9.1 years. The curve is an exponential, so the last few degrees of cooling give the most years. A capacitor beside a hot regulator is often the part that decides how long the product lives.',
    },
    numeric({
      id: 'capacitor-life', reps: 3,
      hint: 'How many steps of 10 °C lie between the two temperatures? Each one doubles the life.',
      vars: { l0: [2000, 5000, 10000], t: [55, 65, 75, 85] },
      prompt: v => r`An electrolytic capacitor is rated for ${v.l0} h at 105 °C. In your product its body stays at ${v.t} °C. How many hours of life do you expect?`,
      answer: life,
      unit: 'h',
      solution: v => r`Difference: 105 − ${v.t} = ${105 - v.t} °C, which is ${(105 - v.t) / 10} steps of 10 °C.

$L$ = ${v.l0} h × 2^${(105 - v.t) / 10} = **${life(v)} h**

That is ${(life(v) / 8760).toFixed(1)} years of continuous use. "End of life" means that the capacitance and ESR have drifted past a limit. Moving the capacitor 10 mm away from a hot regulator is a free doubling.`,
    }),
    {
      id: 'derated-indicator', kind: 'circuit',
      prompt: 'An indicator LED on a 24 V bus. While the battery is charging, the bus reaches 28.8 V. R1 and R2 share the heat, and both are 0805 parts with a rating of 125 mW. Your derating rule allows half of it, at the **highest** bus voltage. The LED must still be bright at 24 V.',
      parts: [
        { t: 'V', id: 'BUS', a: [0, 0], b: [0, 9], value: 24 }, { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 1000 }, { t: 'R', id: 'R2', a: [5, 3], b: [5, 6], value: 1000 },
        { t: 'LED', id: 'D1', a: [5, 6], b: [5, 9], value: 2 }, { t: 'W', a: [0, 9], b: [5, 9] }, { t: 'GND', at: [0, 9] },
      ],
      analysis: { type: 'dc' }, probes: [],
      adjust: [{ id: 'R1', min: 100, max: 47000, e12: true }, { id: 'R2', min: 100, max: 47000, e12: true }],
      goals: [
        { text: 'LED current at 24 V, at least 2.5 mA', measure: { i: 'D1' }, when: { BUS: 24 }, min: 0.0025 },
        { text: 'Heat in R1 at 28.8 V, at most 62.5 mW', measure: { p: 'R1' }, when: { BUS: 28.8 }, max: 0.0625 },
        { text: 'Heat in R2 at 28.8 V, at most 62.5 mW', measure: { p: 'R2' }, when: { BUS: 28.8 }, max: 0.0625 },
      ],
      solution: { R1: 3900, R2: 3900 },
      hint: 'With equal resistors each one gets half of the voltage. The LED takes about 2 V of the 28.8 V.',
    },
    numeric({
      id: 'field-failures',
      hint: 'One year has 8760 hours. MTBF does not mean that the units live that long.',
      vars: { n: [1000, 5000], mtbf: [200000, 500000] },
      prompt: v => r`You ship ${v.n} controllers that run all day. The calculated MTBF is ${v.mtbf} h (${(v.mtbf / 8760).toFixed(0)} years). How many units do you expect to fail in the **first year**?`,
      answer: failures,
      unit: '',
      tolerance: 0.03,
      solution: v => r`$t/MTBF$ = 8760 / ${v.mtbf} = ${(8760 / v.mtbf).toFixed(4)}

Share that fails: $1-e^{-t/MTBF}$ = ${(1 - Math.exp(-8760 / v.mtbf)).toFixed(4)}

${v.n} × ${(1 - Math.exp(-8760 / v.mtbf)).toFixed(4)} = **${failures(v).toFixed(1)} units**

An MTBF of ${(v.mtbf / 8760).toFixed(0)} years does not promise ${(v.mtbf / 8760).toFixed(0)} years of life. It is a rate during the useful life, before parts wear out. Plan spare units and a repair process for this number.`,
    }),
    numeric({
      id: 'board-mtbf',
      hint: 'If any part fails, the board fails. So the failure rates add up, not the times.',
      vars: { con: [2, 4, 6], cap: [1, 3, 5], chips: [4, 8] },
      prompt: v => r`Failure rates are given in **FIT**: failures in 10⁹ hours. A board has ${v.con} connectors with 20 FIT each, ${v.cap} electrolytic capacitor${v.cap > 1 ? 's' : ''} with 50 FIT each, ${v.chips} chips with 15 FIT each, and all resistors and ceramic capacitors together have 100 FIT. (Example values: real ones come from the manufacturers.) What is the MTBF of the board, in hours?`,
      answer: v => 1e9 / fit(v),
      unit: 'h',
      tolerance: 0.03,
      solution: v => r`Sum: ${v.con} × 20 + ${v.cap} × 50 + ${v.chips} × 15 + 100 = ${fit(v)} FIT

MTBF = 10⁹ h / ${fit(v)} = **${Math.round(1e9 / fit(v))} h**, or ${(1e9 / fit(v) / 8760).toFixed(0)} years.

The electrolytic capacitors make ${(v.cap * 5000 / fit(v)).toFixed(0)} % of the total. The sum shows where work pays: one part less of a bad kind is worth more than ten better resistors.`,
    }),
    {
      id: 'fmea-rank', kind: 'choice',
      prompt: 'Your FMEA has four rows, scored S × O × D. You can work on one of them this week. Which one comes first?',
      options: [
        { text: 'MOSFET shorts, motor runs and cannot be stopped: 10 × 2 × 4 = 80', correct: true, why: 'Severity 10 means that a person can be hurt. This needs a design change (an independent way to cut the power), even though other rows have a larger product.' },
        { text: 'Status LED is dark while the board works: 2 × 6 × 8 = 96', why: 'It has the largest product here, but nobody is hurt and nothing stops. This is the weakness of ranking only by the product.' },
        { text: 'Encoder cable breaks, firmware stops the motor: 5 × 4 × 2 = 40', why: 'A useful row, and it is already handled: the fault is detected and the reaction is safe.' },
        { text: 'Serial port loses a byte during start-up: 3 × 5 × 3 = 45', why: 'Annoying, but a retry in the software covers it. It can wait.' },
      ],
    },
    {
      id: 'failure-match', kind: 'match',
      prompt: 'Match each way of failing to the design measure that handles it best.',
      pairs: [
        ['Firmware hangs with the motor running', 'Watchdog that resets the chip, with outputs that are off during reset'],
        ['Encoder wire breaks', 'Firmware check: PWM is applied but no counts arrive'],
        ['Ceramic capacitor across the battery cracks and shorts', 'Fuse close to the input connector'],
        ['User connects the supply the wrong way round', 'Series P-channel MOSFET or diode at the input'],
        ['Motor brakes and pumps the supply voltage up', 'TVS diode and enough bulk capacitance on the motor supply'],
      ],
      why: 'A good FMEA ends in design changes, not in a spreadsheet. Each measure makes a fault less likely, less severe or easier to detect.',
    },
    {
      id: 'returned-board', kind: 'fault',
      prompt: 'A customer sends a board back: "something is wrong with it". Behind the fuse F1, the diode D1 protects against reversed polarity. R1 and R2 make a "power good" signal for the microcontroller, and D2 is the status LED. Find what failed. One of the possible faults is hidden: the product still works, but a protection is gone.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 12 }, { t: 'R', id: 'F1', a: [0, 0], b: [3, 0], value: 0.2 }, { t: 'D', id: 'D1', a: [3, 0], b: [6, 0], value: 0.7 }, { t: 'W', a: [6, 0], b: [14, 0] },
        { t: 'R', a: [9, 0], b: [9, 3], value: 10000, label: 'R1 10 kΩ' }, { t: 'R', id: 'R2', a: [9, 3], b: [9, 6], value: 3300 }, { t: 'DOT', at: [9, 0] }, { t: 'DOT', at: [9, 3] }, { t: 'W', a: [9, 3], b: [11, 3] }, { t: 'TERM', at: [11, 3], label: 'PG' },
        { t: 'R', a: [14, 0], b: [14, 3], value: 2200, label: 'R3 2.2 kΩ' }, { t: 'LED', id: 'D2', a: [14, 3], b: [14, 6], value: 2 }, { t: 'W', a: [0, 6], b: [14, 6] }, { t: 'DOT', at: [9, 6] }, { t: 'GND', at: [3, 6] },
      ],
      faults: [
        { id: 'F1', how: 'open', why: 'There are 12 V before the fuse and 0 V behind it. The fuse did its work, so look for the reason: perhaps the supply was reversed, or something was shorted.' },
        { id: 'D1', how: 'short', why: 'The rail has the full 12 V instead of about 11.3 V: D1 drops nothing. Everything seems to work, but the next reversed supply destroys the board. A production test must measure this drop, because the user cannot notice it.' },
        { id: 'R2', how: 'open', why: 'PG is at the full rail voltage. This is far above what a 3.3 V input survives, so the microcontroller is probably damaged too. One failed part can destroy another one: write that into the FMEA.' },
        { id: 'D2', how: 'short', why: 'There is 0 V on the LED, and the whole rail is across R3. The board works, only the status is dark.' },
      ],
      hint: 'Write down what you expect at each point before you measure it: 12 V, 12 V, about 11.3 V, about 2.8 V, about 2 V.',
    },
    {
      id: 'which-testpads', kind: 'choice',
      prompt: 'You have space for test pads on some nets. A fixture will test 200 boards. Which nets must have a pad? Choose all that apply.',
      options: [
        { text: 'Each supply rail, with several ground pads around the board', correct: true, why: 'Rails are the first thing every test checks, and one distant ground pad would add noise and a voltage error.' },
        { text: 'The debug port and reset, so that the fixture can program it', correct: true, why: 'Programming in the fixture saves a separate step for each board, and lets it load the self-test.' },
        { text: 'The gate or enable signal of the power stage', correct: true, why: 'With this signal you can tell a dead driver from firmware that never asked for current.' },
        { text: 'Both lines of the crystal, to measure its frequency directly', why: 'A pad and a probe add several picofarad, enough to shift or stop the oscillator. Output the clock on a spare pin instead.' },
        { text: 'The feedback pin of the switching regulator, to check its value', why: 'It is a high-impedance and noise-sensitive node. A pad with a long wire can disturb the regulator. Measure the output rail.' },
      ],
    },
    numeric({
      id: 'test-limit',
      hint: 'The meter may show too little. A bad board must still fail the test.',
      vars: { v: [3.3, 5, 12], tol: [2, 3], m: [0.5, 1] },
      prompt: v => r`A rail must stay below ${v.v} V + ${v.tol} %. The meter of your test fixture has an error of up to ±${v.m} % of the reading. No bad board may pass. Which **upper limit** do you program into the test? (Lower the allowed voltage by the error of the meter.)`,
      answer: v => v.v * (1 + v.tol / 100) * (1 - v.m / 100),
      unit: 'V',
      tolerance: 0.002,
      solution: v => r`Highest allowed: ${v.v} × ${(1 + v.tol / 100).toFixed(2)} = ${(v.v * (1 + v.tol / 100)).toFixed(3)} V

The meter can be wrong by ${v.m} % of this: ${(v.v * (1 + v.tol / 100) * v.m / 100 * 1000).toFixed(0)} mV

Test limit: **${(v.v * (1 + v.tol / 100) * (1 - v.m / 100)).toFixed(3)} V**

This is called a *guard band*. The price is that a few good boards fail the test. With a better meter the band is smaller and fewer good boards are lost.`,
    }),
    numeric({
      id: 'mosfet-voltage',
      hint: 'Add the spike to the highest bus voltage first. Then make sure this sum is only 80 % of the rating.',
      vars: { bus: [14.4, 28.8, 54], spike: [6, 12] },
      prompt: v => r`Choose the voltage rating of the bridge MOSFETs. The bus reaches ${v.bus} V while the battery is charging, and you measured switching spikes of ${v.spike} V on top. Your rule: at most 80 % of the rating, spikes included. Available ratings: 30, 40, 60, 80 and 100 V. Which one do you order?`,
      answer: pick,
      unit: 'V',
      tolerance: 0.001,
      solution: v => r`Highest voltage: ${v.bus} + ${v.spike} = ${(v.bus + v.spike).toFixed(1)} V

Needed rating: ${(v.bus + v.spike).toFixed(1)} / 0.8 = ${need(v).toFixed(1)} V

The next rating in the list is **${pick(v)} V**.

Do not simply take 100 V "to be safe". A higher rating usually means more resistance or more gate charge for the same size and price, so more heat. A better layout or a snubber that lowers the spike can allow a better transistor.`,
    }),
    {
      id: 'capstone-fmea', kind: 'build',
      prompt: 'Write the FMEA and the test plan of your capstone board.',
      steps: [
        'Make a table: part or function, how it fails, effect, S, cause, O, how we notice, D, action.',
        'Go through at least 15 rows. Include the connectors, the cables, the electrolytic capacitor and "firmware stops".',
        'Mark every row with severity 8 or more. Each of these needs an action, whatever its product is.',
        'Put the actions into the schematic: fuse, pull-downs, watchdog, stop input, test pads.',
        'Write a production test of at most 10 steps with limits, for example "3V3 rail: 3.23 to 3.37 V".',
        'On a prototype, create three of the faults on purpose with a current-limited supply: pull out the encoder, block the motor shaft, stop the firmware with the debugger.',
      ],
      checks: [
        { ask: 'You pull out the encoder while the motor runs. After what time is the motor output off?', unit: 's', min: 0, max: 0.1, low: 'A time cannot be negative.', high: 'Check how often the firmware looks for new counts, and that the reaction switches the output off directly, without waiting for the speed loop.' },
        { ask: 'You block the shaft. Divide the highest motor current by the limit you designed. What do you get?', unit: '', min: 0.5, max: 1.15, low: 'The motor may not be fully blocked, or its supply is limited by the bench supply. Raise the limit of the supply a little.', high: 'The current limit does not work as calculated. Check the sense resistor and VREF, then the tolerance of the driver.' },
        { ask: 'How many rows with severity 8 or more have **no** action?', unit: '', min: 0, max: 0.5, low: 'A count cannot be negative.', high: 'Each of these rows can hurt somebody or start a fire. Write an action, even if the fault is rare.' },
        {
          ask: 'You stop the firmware with the debugger while the motor runs. What does the motor do?', options: [
            { text: 'It stops', correct: true, why: 'The timer freezes with the core, or an independent circuit removes the enable signal.' },
            { text: 'It keeps running at the same speed', why: 'The PWM timer is still active. Freeze the timers in debug mode, and test again with a real watchdog reset.' },
            { text: 'It runs at full speed', why: 'The output froze in the "on" state. This is the most dangerous case. Make the driver switch off when it gets no more edges, or add an independent way to cut the power.' },
          ],
        },
      ],
      expect: 'In all three fault tests the motor must stop or stay inside its current limit, within the time that you wrote in the requirements (for example 100 ms for a lost encoder). A blocked motor should show the limit current on the supply, not more. If the motor keeps running when the debugger halts the chip, the PWM timer is still active: enable the option that freezes the timers in debug mode, and test again with a real watchdog reset. Expect 2 to 5 schematic changes from the first honest FMEA.',
    },
  ],
} satisfies Lesson

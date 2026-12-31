import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'steppers-servos',
  title: 'Steppers and servos',
  goal: 'After this you can set up a stepper driver, calculate step rates and holding stiffness, and choose a hobby servo.',
  videos: [
    { id: 'eyqwLiowZiU', focus: 'How energising the coils in sequence pulls the toothed rotor round in fixed steps.' },
    { id: 'X4qkWxRBTEg', focus: 'What the coil currents look like in full, half and microstepping.' },
    { id: '1WnGv-DPexc', focus: 'What is inside a servo, and how pulse width sets the position.' },
    { id: 'wcLeXXATCR4', focus: 'Wiring a NEMA 17 to an A4988 and setting the current limit. Watch it before the build.', optional: true },
  ],
  notes: r`
**A stepper moves a fixed angle for each pulse and does not check if it arrived. A servo measures its position and corrects it.**

**Steps.** A 1.8° motor has 200 full steps per turn. With microstepping $m$ and a screw or belt that moves $p$ mm per turn:

$$\text{steps/mm} = \frac{200\,m}{p}$$

**Microstepping** makes motion smooth and quiet. It gives resolution, not accuracy. One microstep of error makes only

$$T_{step} = T_{hold}\,\sin\!\left(\frac{90°}{m}\right)$$

$T_{hold}$ is the holding torque (N·m). Friction larger than this hides the microstep.

**Current limit.** Stepper drivers are current sources, so the supply (12 to 24 V) may be far above the coil rating (2.8 V).

| Driver | Setting | Practical limit |
|---|---|---|
| A4988 | $V_{REF} = 8\,I\,R_S$ | about 1 A without cooling |
| TMC2209 | $I_{rms} = \frac{0.325}{R_S+0.02}\cdot\frac{1}{\sqrt2}\cdot\frac{V_{REF}}{2.5}$ | 1.4 A rms continuous |

$R_S$ is the sense resistor in Ω: read it on your board (0.05, 0.068, 0.1 or 0.11). A4988 sets the *peak* current, the TMC2209 formula gives *RMS*. Peak is RMS × 1.41.

**Speed.** Torque falls at high speed because coil inductance and back EMF slow the current. A higher supply voltage helps.

**Hobby servo.** A pulse of about 1 to 2 ms, every 20 ms, sets the angle. Stall torque is in kg·cm: 1 kg·cm = 0.098 N·m. Use half of it at most.

**Common mistake:** unplugging a stepper while the driver is on. The coil spike destroys the driver.
`,
  exercises: [
    numeric({
      id: 'step-frequency',
      vars: { m: [8, 16, 32], lead: [2, 8], v: [20, 40] },
      prompt: (v) => r`A 1.8° stepper turns a leadscrew with ${v.lead} mm of travel per turn. The driver is set to 1/${v.m} microstepping. You want ${v.v} mm/s. What step frequency, in hertz, must the microcontroller produce?`,
      answer: (v) => (v.v / v.lead) * 200 * v.m,
      unit: 'Hz',
      hint: 'How many turns per second? How many pulses make one turn?',
      solution: (v) => r`Turns per second: ${v.v} ÷ ${v.lead} = ${v.v / v.lead}.

Pulses per turn: 200 × ${v.m} = ${200 * v.m}.

$f$ = ${v.v / v.lead} × ${200 * v.m} = **${si((v.v / v.lead) * 200 * v.m, 'Hz')}**.

The motor turns at ${(v.v / v.lead) * 60} rpm. ${(v.v / v.lead) * 60 >= 600 ? 'That is fast for a stepper, so check the torque curve at this speed.' : 'That is a comfortable speed for a stepper.'} ${(v.v / v.lead) * 200 * v.m > 40e3 ? 'Use a hardware timer: a software loop cannot make these pulses evenly.' : ''}`,
    }),
    {
      id: 'half-step-table', kind: 'grid', look: 'timing',
      prompt: 'A stepper with coils A and B moves in **half steps**. A+ and A− are the two directions of current in coil A. The sequence starts with only A+, then A+ and B+ together, then only B+, and so on around the circle until B− and A+ together. A+ is given. Fill in the other three.',
      columns: ['1', '2', '3', '4', '5', '6', '7', '8'],
      rows: [
        { label: 'A+', given: '11000001' },
        { label: 'B+', answer: '01110000' }, { label: 'A−', answer: '00011100' }, { label: 'B−', answer: '00000111' },
      ],
      hint: 'Think of a compass needle: A+ points north, B+ east, A− south, B− west. The field turns 45° in each step.',
      why: 'Each signal is on for three steps and starts two steps after the one before. Coil A never has A+ and A− together. To turn the other way, play the columns backwards.',
    },
    {
      id: 'stepper-lab', kind: 'lab', lab: 'stepper',
      prompt: 'First move the rotor by hand with the coil currents. Then use the driver and find the difference between the speed from which a stepper can **start** and the speed that it can **reach** with a ramp.',
    },
    numeric({
      id: 'a4988-vref',
      vars: { i: [0.6, 0.8, 1, 1.2], rs: [0.05, 0.068, 0.1] },
      prompt: (v) => r`Your A4988 board has ${si(v.rs, 'Ω')} sense resistors. You want a peak coil current of ${si(v.i, 'A')}. To what voltage do you set $V_{REF}$?`,
      answer: (v) => 8 * v.i * v.rs,
      unit: 'V',
      hint: 'The chip compares the sense voltage with one eighth of the reference.',
      solution: (v) => r`$V_{REF} = 8 I R_S$ = 8 × ${v.i} × ${v.rs} = **${si(8 * v.i * v.rs, 'V')}**.

If you copied a tutorial for a 0.1 Ω board onto a 0.05 Ω board, you would get twice the current. Always read the resistor marking: R050, R068, R100.`,
    }),
    {
      id: 'vref-divider', kind: 'circuit',
      prompt: 'Set the current of an A4988 with 0.1 Ω sense resistors to **0.8 A peak**. `RV` is a 10 kΩ potentiometer, used as an adjustable resistor from VREF to ground. The supply is 3.3 V. Choose the fixed resistor `R1` so that even with the potentiometer turned to its end the motor never gets more than 1.0 A.',
      hint: 'First turn both currents into reference voltages. Then choose R1 for the worst position, and after that set RV.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 8], value: 3.3 }, { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 4], value: 4.7e3 },
        { t: 'POT', id: 'RV', a: [5, 4], b: [5, 8], value: 5000 }, { t: 'W', a: [5, 4], b: [9, 4] }, { t: 'TERM', at: [9, 4], label: 'VREF' },
        { t: 'W', a: [9, 4], b: [12, 4] }, { t: 'R', a: [12, 4], b: [12, 8], value: 100e3, label: 'driver input 100 kΩ' }, { t: 'W', a: [0, 8], b: [12, 8] }, { t: 'GND', at: [0, 8] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [9, 4], name: 'VREF' }],
      adjust: [{ id: 'R1', min: 1e3, max: 100e3, e12: true }, { id: 'RV', min: 100, max: 10e3, step: 100 }],
      goals: [
        { text: 'VREF for 0.8 A peak, within 5 %', measure: { v: [9, 4] }, min: 0.608, max: 0.672 },
        { text: 'Potentiometer at 10 kΩ: VREF stays at or below the value for 1.0 A', measure: { v: [9, 4] }, when: { RV: 10e3 }, max: 0.8 },
      ],
      solution: { R1: 33e3, RV: 8600 },
    },
    numeric({
      id: 'tmc2209-vref',
      vars: { i: [0.7, 0.9, 1, 1.2, 1.4] },
      prompt: (v) => r`You change to a TMC2209 with 0.11 Ω sense resistors and set the current with the reference pin. You want ${si(v.i, 'A')} **RMS**. What $V_{REF}$ do you need, in volts?`,
      answer: (v) => (2.5 * v.i * Math.SQRT2 * 0.13) / 0.325,
      unit: 'V',
      hint: 'First find the RMS current that the maximum reference (2.5 V) gives. The rest is proportional.',
      solution: (v) => r`At 2.5 V: 0.325 ÷ (0.11 + 0.02) ÷ 1.414 = 1.77 A rms.

$V_{REF}$ = 2.5 × ${v.i} ÷ 1.768 = **${si((2.5 * v.i * Math.SQRT2 * 0.13) / 0.325, 'V')}**.

The coil peak is ${(v.i * Math.SQRT2).toFixed(2)} A. ${v.i > 1.2 ? 'You are at the continuous limit of the chip, so give it a heatsink and air flow.' : 'This is inside the 1.4 A rms continuous limit, but a heatsink is still wise.'}`,
    }),
    numeric({
      id: 'microstep-torque',
      vars: { m: [4, 8, 16, 32] },
      prompt: (v) => r`A 17HS19-2004S1 has 0.59 N·m of holding torque at its rated current. The driver uses 1/${v.m} microstepping. With what torque, in N·m, does the motor push back when the load is held one microstep away from its target?`,
      answer: (v) => 0.59 * Math.sin(Math.PI / 2 / v.m),
      unit: 'N·m',
      hint: 'One full step is 90 electrical degrees. How many electrical degrees is one microstep?',
      solution: (v) => r`One microstep is 90° ÷ ${v.m} = ${90 / v.m} electrical degrees.

$T$ = 0.59 × sin(${90 / v.m}°) = **${si(0.59 * Math.sin(Math.PI / 2 / v.m), 'N·m')}**, or ${(100 * Math.sin(Math.PI / 2 / v.m)).toFixed(1)} % of the holding torque.

If the friction of your mechanism is ${si(0.05, 'N·m')}, ${0.59 * Math.sin(Math.PI / 2 / v.m) > 0.05 ? 'one microstep is enough to move it.' : `the motor must fall behind by about ${Math.ceil(0.05 / (0.59 * Math.sin(Math.PI / 2 / v.m)))} microsteps before anything moves.`} Real positioning accuracy is therefore worse than the resolution on paper.`,
    }),
    {
      id: 'coil-current-rise', kind: 'sketch',
      prompt: 'A coil has 1.4 Ω and 3 mH. The driver connects the supply and starts to chop as soon as the current reaches 2 A, which holds it there. The dashed curve is a 12 V supply. Draw the coil current with **24 V**. Ignore the back EMF.',
      x: { label: 'Time', min: 0, max: 1e-3, unit: 's' }, y: { label: 'Coil current', min: 0, max: 2.5, unit: 'A' },
      handles: [0, 1e-4, 2e-4, 3e-4, 6e-4, 1e-3], target: (t) => Math.min(2, (24 / 1.4) * (1 - Math.exp((-t * 1.4) / 3e-3))), tolerance: 0.15,
      given: [{ label: '12 V', f: (t) => Math.min(2, (12 / 1.4) * (1 - Math.exp((-t * 1.4) / 3e-3))) }],
      hint: 'At the start the whole supply voltage is across the inductance. How does this change the slope?',
      why: 'Twice the voltage gives twice the slope, about 8 A per millisecond. The coil reaches 2 A after 0.27 ms instead of 0.57 ms, and the driver holds it there. At 700 rpm a full step lasts only 0.43 ms, so with 12 V the current never gets there.',
    },
    {
      id: 'lost-steps', kind: 'choice',
      prompt: 'A NEMA 17 (2 A, 1.4 Ω, 3 mH) on a 12 V supply works at 200 rpm but loses steps at 700 rpm, with the same light load and a gentle acceleration. The current limit is set correctly. What helps most?',
      options: [
        { text: 'Raise the supply to 24 V and keep the same current limit', correct: true, why: 'At 700 rpm a full step lasts 0.43 ms, but the coil time constant is 3 mH ÷ 1.4 Ω = 2.1 ms. A higher voltage pushes the current up faster, so the torque returns.' },
        { text: 'Raise the current limit, because more current gives more torque', why: 'The current never reaches the present limit at this speed. A higher limit changes nothing there and only heats the motor at low speed.' },
        { text: 'Change from 1/16 to 1/32 microstepping to make the steps smaller', why: 'The coils must still go through the same electrical cycle in the same time. The torque at speed is the same.' },
        { text: 'Choose a motor with a higher coil resistance, so the time constant is shorter', why: 'L/R would fall, but so would the current that 12 V can push. Low inductance and high voltage are what give torque at speed.' },
      ],
    },
    {
      id: 'step-sequencer', kind: 'code',
      prompt: 'Without a driver chip the firmware makes the sequence. `half_step(dir)` moves one half step: `dir` is 1 or −1. It must update `phase` (0 to 7) and write the pattern `TABLE[phase]` to `coils`. After phase 7 comes 0, and before 0 comes 7.',
      prelude: `
const uint8_t TABLE[8] = {0b0001, 0b0011, 0b0010, 0b0110, 0b0100, 0b1100, 0b1000, 0b1001};
int phase = 0;
uint8_t coils = 0;
`,
      starter: `void half_step(int dir) {
  phase = (phase + dir) % 8;
  coils = TABLE[phase];
}
`,
      tests: [
        { text: 'One step forward: A+ and B+.', setup: 'half_step(1);', call: 'coils', expect: 3 },
        { text: 'One step back from phase 0: B− and A+.', setup: 'half_step(-1);', call: 'coils', expect: 9 },
        { text: 'Eight steps bring it back to the start.', setup: 'for (int i = 0; i < 8; i++) half_step(1);', call: 'phase', expect: 0 },
        { text: 'Eleven steps back.', setup: 'for (int i = 0; i < 11; i++) half_step(-1);', call: 'phase', expect: 5 },
      ],
      solution: `void half_step(int dir) {
  phase = (phase + dir) & 7;
  coils = TABLE[phase];
}
`,
      hint: 'What does % give in C when the left number is negative?',
      why: 'In C, −1 % 8 is −1 and not 7, so the starter reads outside the table. `& 7` keeps the last three bits and works in both directions. `(phase + dir + 8) % 8` is right too.',
    },
    {
      id: 'servo-pulse', kind: 'code',
      prompt: 'Write `servo_us(angle)`: the pulse width in microseconds for a servo that turns 0° to 180° with pulses of 500 to 2500 µs. Limit the angle to this range. The starter works for small angles only. Find out why.',
      starter: `int servo_us(int angle) {
  return 500 + angle * 2000 / 180;
}
`,
      tests: [
        { text: '0°', call: 'servo_us(0)', expect: 500 },
        { text: '9°', call: 'servo_us(9)', expect: 600 },
        { text: 'The middle.', call: 'servo_us(90)', expect: 1500 },
        { text: '180°', call: 'servo_us(180)', expect: 2500 },
        { text: 'Too large: the servo must not push against its end stop.', call: 'servo_us(200)', expect: 2500 },
        { text: 'Negative angle.', call: 'servo_us(-20)', expect: 500 },
      ],
      solution: `int servo_us(int angle) {
  if (angle < 0) angle = 0;
  if (angle > 180) angle = 180;
  return 500 + angle * 2000L / 180;
}
`,
      hint: 'How large can an int be on this processor, and how large is 90 × 2000?',
      why: '90 × 2000 = 180 000 does not fit in 16 bits, so the product wraps. One `long` in the calculation is enough. The limits protect the gears: a servo that is sent past its end stop stalls and takes its full stall current.',
    },
    numeric({
      id: 'choose-servo',
      vars: { m: [0.05, 0.1, 0.25], l: [0.08, 0.12, 0.15] },
      prompt: (v) => r`Design decision. A servo holds a ${si(v.m * 1000, 'g')} camera at the end of a horizontal arm of ${v.l * 100} cm. Ignore the weight of the arm. You use only half of a servo's stall torque. What stall torque must the servo have, in N·m?`,
      answer: (v) => 2 * v.m * 9.81 * v.l,
      unit: 'N·m',
      hint: 'Torque is force times distance. The worst case is the arm held horizontally.',
      solution: (v) => {
        const t = 2 * v.m * 9.81 * v.l
        return r`Load: ${v.m} kg × 9.81 × ${v.l} m = ${si(t / 2, 'N·m')}. With a factor of 2: **${si(t, 'N·m')}**, which is ${(t / 0.0981).toFixed(1)} kg·cm.

An SG90 stalls at 1.8 kg·cm (0.177 N·m) at 4.8 V, an MG996R at 9.4 kg·cm (0.922 N·m) at 4.8 V. Choose the **${t <= 0.177 ? 'SG90' : 'MG996R'}**.

An MG996R takes up to 2.5 A when it stalls, so never feed it from the 5 V pin of a microcontroller board.`
      },
    }),
    {
      id: 'tune-a-stepper', kind: 'build',
      prompt: 'Run a NEMA 17 with an A4988 module and find out where it loses steps. Supply: 12 V, limited to 1.5 A. Always switch the supply off before you touch the motor plug.',
      steps: [
        'Find the two coils with the ohmmeter: a pair of wires that shows a few ohms is one coil.',
        'Wire the A4988: VMOT 12 V with 100 µF close to it, VDD to the logic supply, grounds joined, SLEEP tied to RESET, MS1 to MS3 high for 1/16 step.',
        'Before you connect the motor, power up and set VREF for 0.8 A peak with your sense resistor value. Switch off, then connect the motor.',
        'Send 3200 pulses at 1 kHz. Mark the shaft with tape and check that it makes exactly one turn.',
        'Raise the step rate without a ramp until the motor stalls or only vibrates. Note the rpm.',
        'Add a linear acceleration ramp and find the new maximum speed.',
      ],
      checks: [
        { ask: 'Turns of the shaft for 3200 pulses at 1 kHz', unit: '', min: 0.98, max: 1.02, low: 'Half a turn or less means finer microstepping than 1/16 (another driver chip), or lost steps. Check the MS pins and the VREF.', high: 'Two turns mean 1/8 step, sixteen turns full steps. One or more of the MS pins is not high.' },
        { ask: 'Highest speed without a ramp, in rpm', unit: 'rpm', min: 100, max: 900, low: 'Very weak: the current is set too low, the supply sags, or one coil has no contact. Measure VREF and the supply at the module.', high: 'More than 900 rpm from rest is unusual. Check the conversion: rpm = step rate × 60 ÷ 3200.' },
        { ask: 'Highest speed with the ramp, divided by the speed without', unit: '', min: 1.2, max: 10, low: 'The ramp is too steep to help, or the pulses are uneven at a high rate. Take one second to reach full speed, and make the pulses with a timer.', high: 'Check with the tape mark that the motor really turns at the high rate and does not only vibrate.' },
      ],
      expect: 'Exactly one turn for 3200 pulses. Without a ramp most unloaded NEMA 17 motors stall somewhere between 200 and 500 rpm. With a ramp they reach roughly double that or more. The motor is warm after ten minutes, and 50 to 60 °C is normal. If it vibrates without turning, the coil pairs are mixed. If the driver goes quiet and restarts again and again, it is overheating: lower VREF or add the heatsink. Two turns instead of one means 1/8 step: check the MS pins. Half a turn means 1/32 step, which an A4988 does not have: your board is probably a DRV8825, and its VREF formula is different, so set the current again.',
    },
  ],
} satisfies Lesson

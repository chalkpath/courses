import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'integration-safety',
  title: 'System integration and machine safety',
  goal: 'After this you can explain how a machine is made to stop safely, start up a new cabinet in the right order, and remove noise problems caused by wiring.',
  videos: [
    { id: 'IxCAOOO3fDc', focus: 'Why safety circuits use two channels, and how a safety relay checks buttons, light curtains and outputs.' },
    { id: 'tTwzJuAAf2A', focus: 'How ISO 13849 goes from a danger to a required performance level, and then to a checked design.' },
    { id: '3kJPOxTG6iQ', focus: 'The emergency stop categories and when to choose one or the other.' },
    { id: 'UgwHIpQkaK8', focus: 'The first steps of testing a control panel before it leaves the workshop.', optional: true },
    { id: 'Q54Q-Ta7_04', focus: 'How to connect motor cable shields and ground wires on variable frequency drives.', optional: true },
  ],
  notes: r`
**Where people can be badly hurt, the machine must still stop when one part of the stopping system has failed.** First remove the danger, then guard it, then warn about it.

### Stop categories (IEC 60204-1)
| Category | What happens |
|---|---|
| 0 | power off at once, the machine coasts or brakes mechanically |
| 1 | controlled braking, then power off |
| 2 | controlled braking, power stays on |

An emergency stop must be category **0 or 1**. Resetting the button must not start the machine.

### Required performance level (ISO 13849-1)
PL a is lowest, PL e highest. S = injury (1 light, 2 serious). F = exposure (1 rare, 2 often). P = avoiding it (1 possible, 2 hardly).

| | F1 P1 | F1 P2 | F2 P1 | F2 P2 |
|---|---|---|---|---|
| **S1** | a | b | b | c |
| **S2** | c | d | d | e |

PL d and e normally need two channels and monitoring. In Brazil, NR-12 covers machine safety and NR-10 electrical work. A qualified person must approve a real design.

### Cabinet noise
- Bond all metal to protective earth (PE) with short, wide connections.
- Use shielded motor cable. Clamp its shield all around, at the drive **and** the motor.
- Keep motor and signal cables about 20 cm apart. Cross them at 90°.
- Put a diode across DC coils and an RC snubber (resistor and capacitor in series) across AC coils.

### Start-up order
Check without power, then supplies, then inputs, then outputs, then safety, then slow motion, then automatic.

**Common mistake:** using a normal PLC input and program as the emergency stop. One stuck output keeps the motor on.
`,
  schematic: [
    { t: 'BAT', a: [0, 0], b: [0, 9], label: '24 V' },
    { t: 'W', a: [0, 0], b: [5, 0] },
    { t: 'SW', a: [5, 0], b: [5, 3], label: 'K1 contact' }, { t: 'SW', a: [5, 3], b: [5, 6], label: 'K2 contact' },
    { t: 'M', a: [5, 6], b: [5, 9], label: 'motor' },
    { t: 'W', a: [5, 9], b: [0, 9] }, { t: 'GND', at: [5, 9] },
  ],
  exercises: [
    {
      id: 'stop-category-match', kind: 'match',
      prompt: 'Match each machine with the stop that fits it.',
      pairs: [
        ['A small fan that stops by itself in half a second', 'Category 0: remove power at once'],
        ['A heavy spindle that would coast for 40 s without power', 'Category 1: brake with the drive, then remove power'],
        ['A robot that pauses in normal work and must hold its position', 'Category 2: stop under control, keep power on'],
      ],
      why: 'Without power a heavy spindle coasts for a long time, so braking first is safer. Category 2 keeps the motor energised, so it is allowed for normal stops but never as the emergency stop.',
    },
    {
      id: 'draw-two-contacts', kind: 'wire',
      prompt: 'Draw the power side of a two-channel stop. `K1` and `K2` are the contacts of two contactors. The motor must stop when **either** of them opens, even if the other one is welded shut.',
      hint: 'If one contact alone must be able to interrupt the current, how do the two have to stand in the circuit?',
      fixed: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 9], value: 24 }, { t: 'GND', at: [0, 9] }, { t: 'M', id: 'M1', a: [8, 6], b: [8, 9], value: 24 }, { t: 'GND', at: [8, 9] },
      ],
      palette: [{ t: 'SW', id: 'K1' }, { t: 'SW', id: 'K2' }],
      analysis: { type: 'dc' }, probes: [{ at: [8, 6], name: 'Motor' }],
      goals: [
        { text: 'Both closed: the motor gets 1 A', measure: { i: 'M1' }, when: { K1: true, K2: true }, min: 0.95, max: 1.05 },
        { text: 'K1 opens, K2 is welded shut: no current', measure: { i: 'M1' }, when: { K1: false, K2: true }, max: 1e-3 },
        { text: 'K2 opens, K1 is welded shut: no current', measure: { i: 'M1' }, when: { K1: true, K2: false }, max: 1e-3 },
      ],
      solution: [{ t: 'W', a: [0, 0], b: [8, 0] }, { t: 'SW', id: 'K1', a: [8, 0], b: [8, 3] }, { t: 'SW', id: 'K2', a: [8, 3], b: [8, 6] }],
    },
    {
      id: 'required-level', kind: 'choice',
      prompt: 'A worker enters a robot cell once per week, for ten minutes, to clean it. The robot can crush an arm. It moves so fast that nobody could get away. The door switch must prevent motion. Which performance level is required?',
      hint: 'Decide S, F and P one at a time, then use the table in the notes.',
      options: [
        { text: 'PL d, because S2, F1 and P2', correct: true, why: 'A crushed arm is serious (S2). Once per week is rare (F1). The robot is too fast to avoid (P2). The table gives d.' },
        { text: 'PL b, because S1, F1 and P2', why: 'S1 is for light injuries that heal fully, such as a bruise. A crushed arm is S2.' },
        { text: 'PL c, because S2, F1 and P1', why: 'P1 means the person has a real chance to avoid the danger. Here the robot is too fast for that.' },
        { text: 'PL e, because S2, F2 and P2', why: 'F2 means frequent or long exposure, for example loading a part in every cycle. A short visit once per week is F1.' },
      ],
    },
    numeric({
      id: 'cat1-delay',
      vars: { v: [1.5, 2, 2.4], a: [3, 4, 5] },
      prompt: (v) => r`A linear axis runs at up to ${v.v} m/s. On an emergency stop, the drive brakes at ${v.a} m/s² and then a safety relay with a delay removes the power (stop category 1). You add 25 % to the braking time. What **delay** do you set?`,
      hint: 'How long does it take to brake from full speed to zero?',
      answer: (v) => (1.25 * v.v) / v.a,
      unit: 's',
      solution: (v) => r`Braking time: ${v.v} ÷ ${v.a} = ${si(v.v / v.a, 's')}.

With 25 % extra: 1.25 × ${si(v.v / v.a, 's')} = **${si((1.25 * v.v) / v.a, 's')}**

Too short: power goes away while the axis still moves, and it coasts. Too long: if the drive fails to brake, the axis is driven for longer. Measure the real stopping time during start-up.`,
    }),
    {
      id: 'one-weak-part', kind: 'tap',
      prompt: 'Somebody used two safety relays, `K1` and `K2`, and believes that this circuit has two channels. A stop opens K1 and K2, so the coil of `K3` loses its voltage. Click the contact that keeps the motor running if **it alone** is welded shut.',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 9], label: '24 V' }, { t: 'W', a: [0, 0], b: [10, 0] }, { t: 'W', a: [0, 9], b: [10, 9] }, { t: 'GND', at: [0, 9] },
        { t: 'SW', id: 'K1', a: [5, 0], b: [5, 3], label: 'K1' }, { t: 'SW', id: 'K2', a: [5, 3], b: [5, 6], label: 'K2' }, { t: 'R', id: 'C3', a: [5, 6], b: [5, 9], label: 'coil of K3' },
        { t: 'SW', id: 'K3', a: [10, 0], b: [10, 4], label: 'K3' }, { t: 'M', id: 'M1', a: [10, 4], b: [10, 9], label: 'motor' },
      ],
      answer: ['K3'],
      hint: 'For each contact, imagine that it cannot open. Does another contact still break the path of the motor current?',
      why: 'All motor current passes one single contact. The two relays only control its coil, so a welded K3 defeats both. Two channels must go all the way from the button to the power: two contactors in series, with their feedback contacts monitored.',
      wrong: {
        K1: 'If K1 is welded, K2 still opens the coil circuit, and K3 drops out.',
        K2: 'If K2 is welded, K1 still opens the coil circuit, and K3 drops out.',
        C3: 'This is a coil, not a contact. If it burns out, K3 opens and the motor stops: a safe failure.',
      },
    },
    {
      id: 'welded-contact', kind: 'fault',
      prompt: 'The stop button is **pressed**: its contacts `S1` and `S2` are open, so both coils should have 0 V and both power contacts `K1` and `K2` should be open. The two 100 kΩ resistors only monitor the point between the power contacts, which should show 12 V. The self-test reports an error. Find the contact that did not open.',
      hint: 'Measure both coils, then the point between K1 and K2. Which contact would pull this point up, and which one down?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 9], value: 24 }, { t: 'W', a: [0, 0], b: [14, 0] }, { t: 'W', a: [0, 9], b: [14, 9] }, { t: 'GND', at: [0, 9] },
        { t: 'SW', id: 'S1', a: [3, 0], b: [3, 3], closed: false }, { t: 'R', a: [3, 3], b: [3, 9], value: 480, label: 'coil K1' },
        { t: 'SW', id: 'S2', a: [7, 0], b: [7, 3], closed: false }, { t: 'R', a: [7, 3], b: [7, 9], value: 480, label: 'coil K2' },
        { t: 'SW', id: 'K1', a: [11, 0], b: [11, 3], closed: false }, { t: 'SW', id: 'K2', a: [11, 3], b: [11, 6], closed: false }, { t: 'M', a: [11, 6], b: [11, 9], value: 24, label: 'motor' },
        { t: 'R', a: [14, 0], b: [14, 3], value: 100e3, label: '100 kΩ' }, { t: 'W', a: [11, 3], b: [14, 3] }, { t: 'R', a: [14, 3], b: [14, 9], value: 100e3, label: '100 kΩ' },
      ],
      faults: [
        { id: 'S1', how: 'short', why: 'The first coil still has 24 V although the button is pressed. The button contact or its cable is shorted. The second channel still stops the machine, but now nothing is left in reserve.' },
        { id: 'S2', how: 'short', why: 'The second coil still has 24 V. Channel 2 is stuck, and only channel 1 protects you now.' },
        { id: 'K1', how: 'short', why: 'Both coils are off, but the point between the contacts is at the full 24 V: K1 is welded. The motor is off only because K2 opened.' },
        { id: 'K2', how: 'short', why: 'Both coils are off, and the middle point is pulled to 0 V through the motor: K2 is welded. K1 alone holds the motor off.' },
      ],
    },
    {
      id: 'reset-timing', kind: 'grid', look: 'timing',
      prompt: 'After an emergency stop somebody must press reset **anew**. Reset moves nothing: it only sets **READY**, and then the separate start button works again. **OK** = 1: the stop circuit is healthy. READY turns on when RESET changes from 0 to 1 while OK is 1. READY turns off at once when OK is 0. A reset button that is held down must not count. Draw **READY**. It starts at 0.',
      rows: [
        { label: 'OK', given: '1111001111111011' }, { label: 'RESET', given: '0100011100100000' }, { label: 'READY', answer: '0111000000111000' },
      ],
      hint: 'Mark each place where RESET rises. Is OK 1 in the same column?',
      why: 'In column 6 somebody presses reset too early and keeps it pressed. When the stop is released in column 7, there is no new edge, so READY stays 0. Without this rule a reset button that is taped down would cancel every stop by itself. Many safety relays react when the button is **released** (1 to 0), which has the same effect. ISO 13849-1 asks for such a monitored change of the signal, and for a separate start command.',
    },
    {
      id: 'reset-in-c', kind: 'code',
      prompt: 'Write the same rule in C for the normal control program (the safety relay stays in hardware). `scan()` runs in every cycle and sets `run_ok` from `ok` and `reset`. `run_ok` is the READY bit: it allows a start, it does not start the motor. Use `old` for the reset value of the last cycle. All four variables exist.',
      prelude: `
bool ok = 0, reset = 0, run_ok = 0, old = 0;
void scan(void);
void cycle(bool o, bool r) { ok = o; reset = r; scan(); }
`,
      starter: `void scan(void) {
  run_ok = ok && (reset || run_ok);
}
`,
      tests: [
        { text: 'A healthy circuit alone gives no permission.', setup: 'cycle(1, 0);\ncycle(1, 0);', call: 'run_ok', expect: 0 },
        { text: 'Reset gives the permission, and it stays after the button is released.', setup: 'cycle(1, 0);\ncycle(1, 1);\ncycle(1, 0);', call: 'run_ok', expect: 1 },
        { text: 'The stop turns it off.', setup: 'cycle(1, 0);\ncycle(1, 1);\ncycle(0, 0);', call: 'run_ok', expect: 0 },
        { text: 'Releasing the stop does not bring the permission back.', setup: 'cycle(1, 0);\ncycle(1, 1);\ncycle(0, 0);\ncycle(1, 0);', call: 'run_ok', expect: 0 },
        { text: 'Reset was pressed too early and is still held.', setup: 'cycle(0, 0);\ncycle(0, 1);\ncycle(1, 1);\ncycle(1, 1);', call: 'run_ok', expect: 0 },
      ],
      solution: `void scan(void) {
  bool pressed = reset && !old;
  old = reset;
  run_ok = ok && (pressed || run_ok);
}
`,
      hint: 'The starter reacts to the level of the button. You need the moment when it changes.',
      why: 'It is the seal-in rung again, with an edge in place of the start contact. `old` must be updated in every cycle, also while the stop is active, or an early press would look new later.',
    },
    {
      id: 'startup-order', kind: 'order',
      prompt: 'A new machine cabinet arrives. It has a 24 V supply, a PLC, sensors, drives and an emergency stop. Put the start-up steps in a safe order.',
      steps: [
        'With power off: check wiring, tight screws, earth bonding and short circuits',
        'Switch on the control supply only and measure 24 V',
        'Trigger every sensor by hand and check its PLC input',
        'Switch each output one at a time, with motor power still off',
        'Test the emergency stop and guards, and confirm both channels open',
        'Enable motor power and move each axis alone at low speed',
        'Run the automatic cycle slowly without parts, then at full speed',
      ],
      why: 'Each step uses only things already proven. Inputs come before outputs because outputs depend on them. The safety functions are proven before anything can move with force.',
    },
    {
      id: 'encoder-noise', kind: 'choice',
      prompt: 'An encoder counts correctly while the machine stands still. As soon as the variable frequency drive runs, the position jumps. The motor cable is unshielded and lies in the same duct as the encoder cable for 8 m. What do you do **first**?',
      hint: 'Where does the noise start, and how does it get into the signal?',
      options: [
        { text: 'Separate the cables and use a shielded motor cable, clamped at both ends', correct: true, why: 'The drive switches hundreds of volts in less than a microsecond. Over 8 m side by side, this couples into the encoder wires. Distance and a shield that returns the noise to the drive treat the cause.' },
        { text: 'Disconnect the protective earth of the motor to break the ground loop', why: 'Never do this. If insulation fails, the motor housing becomes live and can kill. It also makes the noise worse, because the noise current loses its short return path.' },
        { text: 'Average the encoder position over 100 samples in the PLC program', why: 'False counts are added for ever, so averaging cannot remove them. It also adds delay to the position loop.' },
        { text: 'Connect the encoder shield with a long thin wire to the nearest screw', why: 'A long thin wire has a high impedance at high frequency, so the shield hardly works. It needs a clamp around the shield, and the motor cable is still the source.' },
      ],
    },
    {
      id: 'two-channel-stop', kind: 'build', sim: 'blank',
      prompt: 'Build a two-channel stop in the simulator at 24 V DC. Then weld one contact and see why the second channel matters.',
      steps: [
        'Place a 24 V DC source with its minus side on ground.',
        'Channel 1: from +24 V through a closed switch (the first contact of the stop button) to the coil of relay K1, then to ground.',
        'Channel 2: the same with a second closed switch and relay K2.',
        'Double-click K1 and choose Create New Model. Give it a name, set the coil resistance to 480 Ω and leave the on current at 20 mA. Then double-click K2 and select the same model.',
        'Load: from +24 V through the normally open contact of K1, then the normally open contact of K2, then a 100 Ω resistor (the motor) to ground.',
        'Press stop by opening both switches: click the white bar in the middle of each one. Note the load current. Close both again.',
        'Weld K1: connect a wire across its contact. Press stop again. Measure the load current and the voltage at the point between K1 and K2.',
      ],
      checks: [
        { ask: 'Load current with both switches closed', unit: 'A', min: 0.23, max: 0.25, low: 'A relay did not pull in, or the contacts are on the normally closed side. Each coil needs at least 20 mA.', high: 'The coils are probably included. Read the current of the 100 Ω resistor alone.' },
        { ask: 'Voltage between the two contacts with K1 welded and stop pressed', unit: 'V', min: 23, max: 25, low: 'The wire must bridge the contact of K1, the one next to +24 V, and not its coil.', high: 'The supply should be 24 V. Check its value.' },
        { ask: 'What does the operator notice about the welded K1?', options: [
          { text: 'Nothing: start and stop still work', correct: true, why: 'That makes the first fault dangerous. Only a monitored feedback contact brings it to light before the second fault comes.' },
          { text: 'The motor cannot be stopped any more', why: 'K2 still opens. If your load current did not go to 0, both contacts are bridged.' },
          { text: 'The motor cannot be started any more', why: 'A welded contact is closed, so it never prevents a start.' },
        ] },
      ],
      expect: 'With both switches closed, each coil takes 50 mA and the load 240 mA. Stop brings the load to 0 mA. With K1 welded, stop still gives 0 mA because K2 opens. But the point between the contacts stays at 24 V. That is the hidden fault: the machine still works, and the next failure would be dangerous. A safety relay detects this and refuses to restart, if a normally closed contact of K1 and of K2 is wired back to its feedback input. If the load never turns on, check that you used the normally open side of each contact.',
    },
    numeric({
      id: 'light-curtain-distance',
      vars: { t: [0.12, 0.15, 0.18], d: [14, 30] },
      prompt: (v) => r`A light curtain protects a press. The total time from breaking a beam to standstill is ${si(v.t, 's')}. The curtain detects objects of ${v.d} mm or larger. For a person reaching straight in, the basic formula of ISO 13855 is

$$S = K\,T + 8\,(d - 14\ \text{mm})$$

with K = 2000 mm/s, T in seconds and d in mm. How far from the danger must the curtain stand? Give the **minimum distance**.`,
      hint: 'Calculate in millimetres. The result has two parts: hand movement during the stop, and how far a finger gets in before it is seen.',
      answer: (v) => (2000 * v.t + 8 * (v.d - 14)) / 1000,
      unit: 'm',
      solution: (v) => r`Hand movement while the press stops: 2000 × ${v.t} = ${(2000 * v.t).toFixed(0)} mm.

Reach before detection: 8 × (${v.d} − 14) = ${8 * (v.d - 14)} mm.

S = **${(2000 * v.t + 8 * (v.d - 14)).toFixed(0)} mm**

Design choice: round up when you mount it, and measure the stopping time again every year, because worn brakes make it longer. ${v.d === 30 ? 'A 14 mm curtain would save 128 mm of space.' : 'A cheaper 30 mm curtain would have to stand 128 mm further away.'} A real design follows the current edition of the standard, which adds extra terms, for example for reaching over the curtain.`,
    }),
  ],
} satisfies Lesson

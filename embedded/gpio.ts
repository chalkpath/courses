import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

/** The Arduino functions, kept in arrays that the tests can read. The button on pin 2 starts released. */
const arduino = `
#define LOW 0
#define HIGH 1
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
uint8_t pin_mode[20];
uint8_t pin_level[20] = {[2] = HIGH};
unsigned long now_ms;
void pinMode(uint8_t pin, uint8_t mode) { pin_mode[pin] = mode; }
void digitalWrite(uint8_t pin, uint8_t v) { pin_level[pin] = v ? 1 : 0; }
int digitalRead(uint8_t pin) { return pin_level[pin]; }
unsigned long millis(void) { return now_ms; }
`

export default {
  id: 'gpio',
  title: 'GPIO: driving LEDs, reading buttons',
  goal: 'After this you can connect LEDs and buttons to a microcontroller safely and read a button without false presses.',
  videos: [
    { id: 'FKekzzj5844', focus: 'Your first circuit and program: wire an LED, upload the code, then change it.' },
    { id: 'AgQW81zzR18', focus: 'Why a button needs a pull-up or pull-down resistor, and what the pin reads in each case.' },
    { id: 'DfKAwrBievM', focus: 'What contact bounce looks like and how a few lines of code remove it.' },
  ],
  notes: `**GPIO** means general-purpose input/output: pins that your program controls.

An Arduino program has two functions: \`setup()\` runs once, \`loop()\` runs again and again.

### Output
\`pinMode(8, OUTPUT); digitalWrite(8, HIGH);\` connects the pin to the supply through an internal transistor. The pin is a weak source: plan for 10 mA or less, and read the absolute maximum ratings (40 mA per pin on the ATmega328P, less on most 3.3 V chips). For motors, relays and lamps use a transistor.

$$R = \\frac{V_{CC} - V_F}{I}$$

$V_F$ is the LED forward voltage in volts, $I$ the current in amperes.

### Input
An input pin only measures; it does not set a level. With nothing connected it **floats** and reads random values. The usual circuit is a pull-up resistor and a button to ground:

| Button | Pin reads |
|---|---|
| open | HIGH |
| pressed | LOW |

\`pinMode(2, INPUT_PULLUP)\` uses a resistor inside the chip, about 20 to 50 kΩ on the ATmega328P.

### Bounce
Contacts bounce for about 1 to 20 ms, so one press gives many edges. **Debounce**: accept a new level only after it has stayed the same for, say, 20 ms. \`millis()\` gives the time since start in milliseconds. Its type is \`unsigned long\`, on this chip the same as \`uint32_t\`.

### Common mistake
Using the level as the event. "Is it pressed?" is true in thousands of loops. "Did it change from open to pressed?" is true once.`,
  schematic: [
    { t: 'TERM', at: [0, 0], label: 'Pin 8' },
    { t: 'R', a: [0, 0], b: [4, 0], label: '330 Ω' },
    { t: 'LED', a: [4, 0], b: [4, 3], label: 'LED' },
    { t: 'GND', at: [4, 3] },
    { t: 'VCC', at: [10, -2], label: '5 V' },
    { t: 'R', a: [10, -2], b: [10, 1], label: '10 kΩ' },
    { t: 'SW', a: [10, 1], b: [10, 4], label: 'Button' },
    { t: 'GND', at: [10, 4] },
    { t: 'DOT', at: [10, 1] },
    { t: 'W', a: [10, 1], b: [13, 1] },
    { t: 'TERM', at: [13, 1], label: 'Pin 2' },
  ],
  exercises: [
    numeric({
      id: 'led-resistor',
      vars: { vcc: [3.3, 5], vf: [1.8, 2.1], i: [4e-3, 6e-3, 8e-3] },
      reps: 3,
      prompt: (v) => `A pin at ${v.vcc} V drives an LED to ground. The LED drops ${v.vf} V and you want ${si(v.i, 'A')}. Ignore the small drop inside the chip. What series resistor do you need?`,
      schematic: (v) => [
        { t: 'TERM', at: [0, 0], label: si(v.vcc, 'V') },
        { t: 'R', a: [0, 0], b: [4, 0], label: 'R = ?' },
        { t: 'LED', a: [4, 0], b: [4, 3], label: si(v.vf, 'V') },
        { t: 'GND', at: [4, 3] },
      ],
      hint: 'The resistor gets the voltage that the LED does not use.',
      answer: (v) => (v.vcc - v.vf) / v.i,
      unit: 'Ω',
      solution: (v) => `$R$ = (${v.vcc} − ${v.vf}) V / ${si(v.i, 'A')} = ${si(v.vcc - v.vf, 'V')} / ${si(v.i, 'A')} = **${si((v.vcc - v.vf) / v.i, 'Ω')}**. Take the next higher standard value.`,
    }),
    {
      id: 'pressed-means-on',
      kind: 'code',
      prompt: 'A button connects pin 2 to ground, with no other parts. The LED on pin 8 is on when the button is **released**, and it should be the other way round. Make the smallest correct change. The wiring stays as it is.',
      prelude: arduino,
      starter: `void setup(void) {
  pinMode(2, INPUT_PULLUP);
  pinMode(8, OUTPUT);
}

void loop(void) {
  digitalWrite(8, digitalRead(2));
}
`,
      tests: [
        { text: 'Pressed (the pin reads LOW): the LED is on.', setup: 'setup();\npin_level[2] = LOW;\nloop();', call: 'pin_level[8]', expect: 1 },
        { text: 'Released: the LED is off.', setup: 'setup();\npin_level[2] = HIGH;\nloop();', call: 'pin_level[8]', expect: 0 },
        { text: 'Pin 2 still has its pull-up, and pin 8 is still an output.', setup: 'setup();', call: 'pin_mode[2] == INPUT_PULLUP && pin_mode[8] == OUTPUT', expect: 1 },
      ],
      solution: `void setup(void) {
  pinMode(2, INPUT_PULLUP);
  pinMode(8, OUTPUT);
}

void loop(void) {
  digitalWrite(8, !digitalRead(2));
}
`,
      hint: 'What does the pin read while the button connects it to ground?',
      why: 'With a pull-up, pressed reads LOW. The `!` turns it round in one place, and the hardware is right as it is. With the mode `INPUT` nothing would hold the open pin, and the LED would flicker.',
    },
    {
      id: 'draw-the-button',
      kind: 'wire',
      prompt: 'Draw the usual button circuit for pin 2: HIGH when the button S1 is open, LOW when it is pressed. RL stands for dirt and moisture on the board: it leaks a little current to ground. Choose the resistor so that the pin still reads a clear HIGH and a pressed button wastes little current.',
      fixed: [
        { t: 'VCC', id: 'VDD', at: [5, 0], value: 5 }, { t: 'GND', at: [5, 6] }, { t: 'TERM', at: [8, 3], label: 'Pin 2' },
        { t: 'W', a: [8, 3], b: [11, 3] }, { t: 'R', id: 'RL', a: [11, 3], b: [11, 6], value: 1e6 }, { t: 'GND', at: [11, 6] },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'SW', id: 'S1' }],
      analysis: { type: 'dc' },
      probes: [{ at: [8, 3], name: 'Pin 2' }],
      goals: [
        { text: 'Button open: pin 2 at least 4.5 V', measure: { v: [8, 3] }, when: { S1: false }, min: 4.5 },
        { text: 'Button pressed: pin 2 at most 0.1 V', measure: { v: [8, 3] }, when: { S1: true }, max: 0.1 },
        { text: 'Button pressed: R1 wastes at most 6 mW (1.2 mA from 5 V)', measure: { p: 'R1' }, when: { S1: true }, max: 6e-3 },
      ],
      solution: [
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 10e3 }, { t: 'SW', id: 'S1', a: [5, 3], b: [5, 6] }, { t: 'W', a: [5, 3], b: [8, 3] },
      ],
      hint: 'One part holds the pin at the supply, gently. The other one connects it to ground, firmly.',
    },
    {
      id: 'ghost-presses',
      kind: 'choice',
      prompt: 'A button connects pin 4 to 5 V when it is pressed. The code uses `pinMode(4, INPUT)`. Sometimes the machine reacts when nobody touches the button, mostly when a motor nearby starts. What is missing?',
      hint: 'Which part holds the pin at a level while the button is open?',
      options: [
        { text: 'A 10 kΩ resistor from pin 4 to ground', correct: true, why: 'With the button open the pin is connected to nothing and picks up noise from the motor. The pull-down gives it a definite 0 V. Pressed still reads HIGH.' },
        { text: 'A 10 kΩ resistor in series with the button', why: 'It limits current but does not hold a level: with the button open the pin still floats.' },
        { text: 'A debounce delay of 20 ms in the code', why: 'Debouncing removes the edges of a real press. A floating pin can stay at a wrong level for much longer.' },
        { text: 'The setting `INPUT_PULLUP` for pin 4', why: 'The pin would then read HIGH with the button open and HIGH with it pressed, because this button goes to 5 V.' },
      ],
    },
    {
      id: 'tap-the-pull',
      kind: 'tap',
      prompt: 'Read the drawing. Which part decides what pin 4 reads while the button S1 is **open**?',
      parts: [
        { t: 'VCC', at: [0, 0], label: '5 V' }, { t: 'SW', id: 'S1', a: [0, 0], b: [0, 3] }, { t: 'R', id: 'R1', a: [0, 3], b: [0, 6], value: 10e3 }, { t: 'GND', at: [0, 6] },
        { t: 'R', id: 'R2', a: [0, 3], b: [4, 3], value: 1e3 }, { t: 'TERM', at: [4, 3], label: 'Pin 4' }, { t: 'DOT', at: [0, 3] },
        { t: 'TERM', at: [9, 0], label: 'Pin 8' }, { t: 'R', id: 'R3', a: [9, 0], b: [9, 3], value: 330 }, { t: 'LED', id: 'D1', a: [9, 3], b: [9, 6], value: 2 }, { t: 'GND', at: [9, 6] },
      ],
      answer: ['R1'],
      why: 'With S1 open, the only path from the pin leads through R2 and R1 to ground. An input takes almost no current, so nothing drops and the pin reads 0 V. R1 is the pull-down. R2 only protects the pin, for example when somebody sets it as an output by mistake.',
      wrong: {
        S1: 'An open switch is not connected to anything, so it cannot set a level.',
        R2: 'R2 is in the path, but it only joins the pin to the node at the button. Something else gives that node its voltage.',
        R3: 'R3 belongs to the LED on pin 8.', D1: 'The LED belongs to pin 8.',
      },
    },
    {
      id: 'led-stays-dark',
      kind: 'fault',
      prompt: 'Pin 8 (V1) is written HIGH and should switch on a bright LED through a transistor. The LED stays dark. Measure, starting at the pin, and find the broken part.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 6], b: [0, 9], value: 5 }, { t: 'GND', at: [0, 9] }, { t: 'R', id: 'R1', a: [0, 6], b: [4, 6], value: 1e3 }, { t: 'W', a: [4, 6], b: [7, 6] },
        { t: 'NPN', id: 'Q1', at: [7, 6], value: 200 }, { t: 'W', a: [8, 7], b: [8, 9] }, { t: 'GND', at: [8, 9] },
        { t: 'VCC', at: [8, -1], value: 5, label: '5 V' }, { t: 'R', id: 'R2', a: [8, -1], b: [8, 2], value: 150 }, { t: 'LED', id: 'D1', a: [8, 2], b: [8, 5], value: 2 },
      ],
      faults: [
        { id: 'V1', how: 'open', why: 'The pin itself has no voltage. In practice nothing is burnt: `pinMode(8, OUTPUT)` is missing, or the wire sits in the next hole.' },
        { id: 'R1', how: 'open', why: 'The pin is at 5 V but the base is at 0 V, so nothing passes R1.' },
        { id: 'Q1', how: 'open', why: 'The base is far above 0.7 V. A healthy base-emitter junction would hold it there, so the transistor is broken inside.' },
        { id: 'D1', how: 'open', why: 'The full 5 V stands before the LED and nothing behind it. The transistor pulls down, but no current comes through D1.' },
        { id: 'R2', how: 'open', why: 'The supply is there, but the anode of the LED has no voltage: R2 does not conduct.' },
      ],
      hint: 'Is the base at about 0.7 V? That tells you on which side of the transistor to search.',
    },
    {
      id: 'count-one-press',
      kind: 'code',
      prompt: 'This program counts the presses of a button with a pull-up on pin 2. This button is perfect and does not bounce, but one press still counts as 2. Make it count each press once, at the moment of pressing.',
      prelude: `${arduino}
void loop(void);
void press(void) { pin_level[2] = LOW; loop(); loop(); loop(); pin_level[2] = HIGH; loop(); loop(); loop(); }
`,
      starter: `bool last = HIGH;
int count = 0;

void loop(void) {
  bool now = digitalRead(2);
  if (now != last) {
    count++;
    last = now;
  }
}
`,
      tests: [
        { text: 'Nobody touches the button.', setup: 'pin_level[2] = HIGH;\nloop(); loop();', call: 'count', expect: 0 },
        { text: 'One press and release.', setup: 'press();', call: 'count', expect: 1 },
        { text: 'It counts while the button is still down.', setup: 'pin_level[2] = LOW;\nloop(); loop(); loop();', call: 'count', expect: 1 },
        { text: 'Ten presses.', setup: 'for (int i = 0; i < 10; i++) press();', call: 'count', expect: 10 },
      ],
      solution: `bool last = HIGH;
int count = 0;

void loop(void) {
  bool now = digitalRead(2);
  if (now == LOW && last == HIGH) count++;
  last = now;
}
`,
      hint: 'How many changes does one press and release make? Which of them do you want?',
      why: 'A press is the change from HIGH to LOW. The release is a change too, and the first version counted both. Without `last` the program would count on every pass while the button is down, which is thousands of times.',
    },
    numeric({
      id: 'pull-up-current',
      vars: { v: [3.3, 5], rp: [20e3, 40e3, 50e3] },
      prompt: (v) => `A door switch to ground uses the internal pull-up of a chip that runs at ${v.v} V. The pull-up is ${si(v.rp, 'Ω')}. The door is closed almost all day, and then the switch is closed too. What current flows through the pull-up all that time?`,
      hint: 'One end of the resistor is at the supply, the other at ground.',
      answer: (v) => v.v / v.rp,
      unit: 'A',
      solution: (v) => `$I$ = ${v.v} V / ${si(v.rp, 'Ω')} = **${si(v.v / v.rp, 'A')}**. This is nothing for a mains supply, but a sleeping battery device may use only 5 µA in total. There you would use a switch that is open most of the time, or a pull-up of 1 MΩ with a small capacitor.`,
    }),
    {
      id: 'three-equal-readings',
      kind: 'grid',
      look: 'timing',
      prompt: 'The program reads a bouncing button (with pull-up) every 5 ms; each column is one reading. STABLE takes a new level in the column where the **third equal reading in a row** arrives. It starts at 1. PRESS is 1 only in the column where STABLE goes from 1 to 0. Draw both.',
      rows: [
        { label: 'PIN', given: '1101000001011111' },
        { label: 'STABLE', answer: '1111110000000111' },
        { label: 'PRESS', answer: '0000001000000000' },
      ],
      hint: 'Count equal readings from left to right. Every change of PIN starts the count again at one.',
      why: 'The single 0 in column 3 and the single 1 in column 10 are bounce, and they never reach a count of three. The price is a delay of two readings, here 10 ms. PRESS is the event: it exists for one reading only, so one press starts one action.',
    },
    {
      id: 'rc-debounce',
      kind: 'sketch',
      prompt: 'You can also remove bounce with parts. A button to ground has a pull-up of 10 kΩ to 5 V, and a capacitor of 100 nF is connected across the button. At t = 0 the button is released. Draw the voltage at the pin.',
      x: { label: 'Time', min: 0, max: 5e-3, unit: 's' },
      y: { label: 'Pin voltage', min: 0, max: 6, unit: 'V' },
      handles: [0, 0.5e-3, 1e-3, 2e-3, 3e-3, 5e-3],
      target: (t) => 5 * (1 - Math.exp(-t / 1e-3)),
      tolerance: 0.3,
      given: [{ label: 'reads HIGH above this', f: () => 3 }],
      hint: 'Calculate the time constant first. Where is the voltage after one of them?',
      why: 'τ = 10 kΩ × 100 nF = 1 ms, so the pin is at 63 % (3.2 V) after 1 ms and full after 5 ms. Each bounce empties the capacitor again, so the pin stays LOW until the contact is quiet for about 1 ms. Many switches bounce for longer than that, so take a larger capacitor or do the rest in software. The input should have a Schmitt trigger, because the edge is slow.',
    },
    {
      id: 'debounce-in-code',
      kind: 'code',
      prompt: 'A real button now: it bounces for up to 10 ms at every press and release. Change the counter so that a new level counts only after it has stayed the same for **20 ms**. `loop()` runs once per millisecond, and `millis()` gives the time.',
      prelude: `${arduino}
void loop(void);
void hold(uint8_t level, int ms) { pin_level[2] = level; while (ms--) { now_ms++; loop(); } }
void bounce(void) { for (int i = 0; i < 5; i++) { hold(LOW, 1); hold(HIGH, 1); } }
void real_press(void) { bounce(); hold(LOW, 100); bounce(); hold(HIGH, 100); }
`,
      starter: `bool last = HIGH;
int count = 0;

void loop(void) {
  bool now = digitalRead(2);
  if (now == LOW && last == HIGH) count++;
  last = now;
}
`,
      tests: [
        { text: 'One real press.', setup: 'real_press();', call: 'count', expect: 1 },
        { text: 'Ten real presses.', setup: 'for (int i = 0; i < 10; i++) real_press();', call: 'count', expect: 10 },
        { text: 'A spike of 15 ms is not a press.', setup: 'hold(HIGH, 50);\nhold(LOW, 15);\nhold(HIGH, 50);', call: 'count', expect: 0 },
        { text: 'After 25 ms it has counted, while the button is still down.', setup: 'hold(HIGH, 50);\nhold(LOW, 25);', call: 'count', expect: 1 },
      ],
      solution: `bool last = HIGH, stable = HIGH;
unsigned long changed = 0;
int count = 0;

void loop(void) {
  bool now = digitalRead(2);
  if (now != last) {
    last = now;
    changed = millis();
  }
  if (now != stable && millis() - changed >= 20) {
    stable = now;
    if (stable == LOW) count++;
  }
}
`,
      hint: 'Remember three things: the last reading, the time when it changed, and the level that you accepted.',
      why: 'Every change of the pin starts the 20 ms again, so bounce never gets through. Only a level that differs from the accepted one and has been quiet for 20 ms is taken over, and only the change to LOW counts. The program never waits, so it can do other work.',
    },
    {
      id: 'relay-from-pin',
      kind: 'circuit',
      prompt: 'A pin of a 3.3 V chip must switch a 5 V relay (coil 70 Ω). The pin may give at most 10 mA, so a transistor does the work. Its gain differs from sample to sample, so give the base at least 3 mA. Choose `RB`.',
      parts: [
        { t: 'V', id: 'PIN', a: [0, 4], b: [0, 7], value: 3.3 }, { t: 'GND', at: [0, 7] }, { t: 'R', id: 'RB', a: [0, 4], b: [4, 4], value: 47e3 }, { t: 'W', a: [4, 4], b: [7, 4] },
        { t: 'NPN', id: 'Q1', at: [7, 4], value: 100 }, { t: 'W', a: [8, 5], b: [8, 7] }, { t: 'GND', at: [8, 7] },
        { t: 'VCC', at: [8, 0], value: 5, label: '5 V' }, { t: 'R', id: 'K1', a: [8, 0], b: [8, 3], value: 70, label: 'K1 coil 70 Ω' },
        { t: 'W', a: [8, 0], b: [12, 0] }, { t: 'W', a: [8, 3], b: [12, 3] }, { t: 'D', id: 'D1', a: [12, 3], b: [12, 0], value: 0.7 },
      ],
      analysis: { type: 'dc' },
      probes: [{ at: [8, 3], name: 'Collector' }],
      adjust: [{ id: 'RB', min: 100, max: 100e3, e12: true }],
      goals: [
        { text: 'Coil current with the pin high, at least 65 mA', measure: { i: 'K1' }, when: { PIN: 3.3 }, min: 0.065 },
        { text: 'Base current, at least 3 mA', measure: { i: 'RB' }, when: { PIN: 3.3 }, min: 3e-3 },
        { text: 'Current from the pin, at most 10 mA', measure: { i: 'RB' }, when: { PIN: 3.3 }, max: 10e-3 },
        { text: 'Coil current with the pin low, at most 10 µA', measure: { i: 'K1' }, when: { PIN: 0 }, max: 10e-6 },
      ],
      solution: { RB: 560 },
      hint: 'The base sits near 0.7 V. The rest of the 3.3 V drops across RB.',
    },
    {
      id: 'debounced-toggle',
      kind: 'build',
      prompt: `Make a button that toggles an LED: one press on, next press off. Use a real Arduino Uno or a [new Uno project in Wokwi](https://wokwi.com/projects/new/arduino-uno), a free simulator. Its push button simulates bounce.

A complete debounce looks like this. Read it before you type it:

\`\`\`c
const uint8_t BUTTON = 2, LED = 8;
bool stable = HIGH, last = HIGH;
unsigned long changed = 0;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  bool now = digitalRead(BUTTON);
  if (now != last) { last = now; changed = millis(); }
  if (now != stable && millis() - changed >= 20) {
    stable = now;
    if (stable == LOW) digitalWrite(LED, !digitalRead(LED));
  }
}
\`\`\``,
      steps: [
        'Wire the button from pin 2 to ground, and the LED with 330 Ω from pin 8 to ground.',
        'First write the simple version without debounce: toggle on every change from HIGH to LOW. Press 20 times and note how often the LED ends in the wrong state.',
        'Now use the version above. Press 20 times again.',
        'Explain in your own words what `last`, `stable` and `changed` each remember.',
        'Print the number of presses with `Serial.println` and compare it with your own count.',
      ],
      checks: [
        { ask: 'You pressed the button 20 times with the debounced version. How many presses did the program print?', unit: '', min: 19.5, max: 20.5, low: 'Some presses were too short: hold each one for more than 20 ms. In Wokwi, click and hold the button for a moment.', high: 'Bounce still gets through, or you count the release too. Check that `count` goes up only inside the `if (stable == LOW)`.' },
        {
          ask: 'With the debounced version, when does the LED change?',
          options: [
            { text: 'When I press the button', correct: true, why: 'The stable level goes to LOW about 20 ms after the last bounce. You do not notice this delay.' },
            { text: 'When I release the button', why: 'Then your code acts when `stable` becomes HIGH. Compare with LOW.' },
            { text: 'Both when I press and when I release', why: 'Then the toggle stands outside the `if (stable == LOW)`, and it runs at every accepted change.' },
          ],
        },
      ],
      expect: 'The simple version goes wrong in some of the 20 presses. The debounced version counts exactly 20 and the LED ends in the state where it started. If it reacts on release, you compare with HIGH. If nothing happens, print `digitalRead(2)`: it must be 1 when released and 0 when pressed.',
    },
    numeric({
      id: 'debounce-samples',
      vars: { b: [5, 10, 20], t: [1, 2, 4] },
      prompt: (v) => `Design decision. The datasheet of a switch says: bounce ${v.b} ms maximum. Your program reads the pin every ${v.t} ms and accepts a new level after $n$ equal readings in a row. What is the smallest $n$ for which the readings cover at least the full bounce time?`,
      hint: 'Count the gaps between readings, not only the readings.',
      answer: (v) => Math.ceil(v.b / v.t) + 1,
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const gaps = Math.ceil(v.b / v.t)
        return `$n$ readings have $n - 1$ gaps of ${v.t} ms. You need ${v.b} / ${v.t} = ${v.b / v.t}, so ${gaps} gaps, and $n$ = ${gaps} + 1 = **${gaps + 1}**. The user waits ${gaps * v.t} ms, which nobody notices: people feel a delay from about 100 ms.`
      },
    }),
    {
      id: 'short-or-long',
      kind: 'code',
      prompt: 'One button, two functions, as in many products. A press shorter than 800 ms counts as **short**, at the moment of release. A press that reaches 800 ms counts as **long** at that moment, while the button is still down, and its release then does nothing. `loop()` runs once per millisecond. The button on pin 2 has a pull-up and is already debounced.',
      prelude: `${arduino}
void loop(void);
void hold(uint8_t level, int ms) { pin_level[2] = level; while (ms--) { now_ms++; loop(); } }
`,
      starter: `int short_presses = 0;
int long_presses = 0;
bool last = HIGH;
unsigned long pressed_at = 0;

void loop(void) {
  bool now = digitalRead(2);
  if (now == LOW && last == HIGH) pressed_at = millis();
  if (now == HIGH && last == LOW) {
    if (millis() - pressed_at < 800) short_presses++;
    else                             long_presses++;
  }
  last = now;
}
`,
      tests: [
        { text: 'A tap of 100 ms is short.', setup: 'hold(HIGH, 10);\nhold(LOW, 100);\nhold(HIGH, 10);', call: 'short_presses', expect: 1 },
        { text: 'Nothing is counted before 800 ms.', setup: 'hold(HIGH, 10);\nhold(LOW, 790);', call: 'short_presses + long_presses', expect: 0 },
        { text: 'After 820 ms, still held: long.', setup: 'hold(HIGH, 10);\nhold(LOW, 820);', call: 'long_presses', expect: 1 },
        { text: 'Held for 5 s: only one long press.', setup: 'hold(HIGH, 10);\nhold(LOW, 5000);\nhold(HIGH, 10);', call: 'long_presses', expect: 1 },
        { text: 'The release of a long press is not a short press.', setup: 'hold(HIGH, 10);\nhold(LOW, 2000);\nhold(HIGH, 10);', call: 'short_presses', expect: 0 },
        { text: 'A tap after a long press works.', setup: 'hold(HIGH, 10);\nhold(LOW, 2000);\nhold(HIGH, 10);\nhold(LOW, 100);\nhold(HIGH, 10);', call: 'short_presses', expect: 1 },
      ],
      solution: `int short_presses = 0;
int long_presses = 0;
bool last = HIGH;
bool done = false;
unsigned long pressed_at = 0;

void loop(void) {
  bool now = digitalRead(2);
  if (now == LOW && last == HIGH) {
    pressed_at = millis();
    done = false;
  }
  if (now == LOW && !done && millis() - pressed_at >= 800) {
    long_presses++;
    done = true;
  }
  if (now == HIGH && last == LOW && !done) short_presses++;
  last = now;
}
`,
      hint: 'You need one more fact: whether this press has already been used.',
      why: 'The user gets an answer after 800 ms and does not have to guess how long to hold. The variable `done` remembers that this press is used up. Without it, the long press would count again on every pass, and its release would count as a short one.',
    },
  ],
} satisfies Lesson

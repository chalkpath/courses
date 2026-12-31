import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'robust-firmware',
  title: 'Watchdogs, low power and robust firmware',
  goal: 'After this you can write firmware that recovers from faults, and design a battery device that reaches its planned lifetime.',
  videos: [
    { id: 'jeWLei8C0S0', focus: 'How a watchdog works, how to choose its time, and how it helps to find bugs.' },
    { id: 'UtQhc4XV8k4', focus: 'Putting an STM32 in stop mode and waking it by a pin or by the clock.' },
    { id: 'o3eyz1gEqGU', optional: true, focus: 'Why large firmware becomes tangled, and what a main loop and an RTOS each do about it.' },
    { id: 'NTEHRjiAY2I', optional: true, focus: 'Writing a real state machine in C for a robot. The first half shows the method.' },
  ],
  notes: r`A product runs for years without you. Plan for the day when something goes wrong.

### Watchdog
A **watchdog** is a timer that resets the chip unless the program restarts it in time ("kicks" it). Kick it in **one** place, only after you know that every important part of the program still works. At start-up, read and save the reason for the reset.

For the independent watchdog of many STM32 chips, with its clock of about 32 kHz:

$$t = \frac{P \cdot (RLR + 1)}{32\,000\ \mathrm{Hz}}$$

$t$ is in seconds, $P$ is the prescaler, and RLR is the reload value (0 to 4095). This clock is not exact, so leave a margin.

### Average current
$$I_{avg} = \frac{I_{on}\,t_{on} + I_{sleep}\,(T - t_{on})}{T}$$

Battery life in hours is the capacity in mAh divided by $I_{avg}$ in mA. In most sensor nodes the sleep current matters as much as the active current.

### Habits of robust code
- Give every wait a **timeout**, and decide what happens after it.
- Check the range and the checksum of all data from outside.
- Put the outputs in a safe state before anything else. Add pull-downs on the board: pins float during a reset.
- Enable the **brown-out reset** (BOR): at low voltage a processor makes mistakes.
- Copy data shared with an ISR while interrupts are off, for a very short time.

### Common mistake
Kicking the watchdog from a timer interrupt. The interrupt still runs when the main program hangs, so the watchdog never helps.`,
  exercises: [
    numeric({
      id: 'watchdog-reload',
      vars: { t: [0.5, 1, 2, 4], p: [32, 64, 128] },
      reps: 3,
      prompt: (v) => `The independent watchdog of an STM32 has a 32 kHz clock and the prescaler ${v.p}. It must reset the chip ${v.t} s after the last kick. What reload value RLR do you write?`,
      hint: 'How many ticks per second are left after the prescaler?',
      answer: (v) => (v.t * 32000) / v.p - 1,
      unit: '',
      tolerance: 0,
      solution: (v) => `32 000 / ${v.p} = ${32000 / v.p} ticks per second. × ${v.t} s = ${(v.t * 32000) / v.p} ticks. The count includes 0, so RLR = **${(v.t * 32000) / v.p - 1}**, below the limit of 4095. If this clock runs 10 % fast, the reset comes after ${Number((v.t / 1.1).toFixed(2))} s, so your slowest loop must be clearly shorter than that.`,
    }),
    {
      id: 'when-does-it-reset',
      kind: 'grid',
      look: 'timing',
      prompt: 'A watchdog resets the chip when **4 columns** have passed since the last kick or since the last reset. So after a kick in column 1 and no other, the reset comes in column 5. Draw RESET as 1 in each column where the chip is reset. After a reset, the program needs some time to start before it kicks again.',
      rows: [
        { label: 'KICK', given: '1010010000000010' },
        { label: 'RESET', answer: '0000000001000100' },
      ],
      hint: 'Find the last kick before the long gap and count four columns. The watchdog counts again from there.',
      why: 'The last kick was in column 6, so the reset comes in column 10. But the start takes 5 columns, one longer than the watchdog allows, so a second reset comes in column 14 before the first kick in column 15. In a real product this can go on for ever. The watchdog time must be longer than the slowest start, not only longer than the slowest loop.',
    },
    {
      id: 'useless-watchdog',
      kind: 'choice',
      prompt: `A pump controller hangs in the field, although it has a watchdog of 2 s. In the hang, the display is frozen. What is wrong?

\`\`\`c
void TIM3_IRQHandler(void) {     // every 100 ms
  TIM3->SR = ~TIM_SR_UIF;        // clear the interrupt flag
  kick_watchdog();
}

int main(void) {
  init_all();
  while (1) { read_sensor(); control_pump(); update_display(); }
}
\`\`\``,
      options: [
        { text: 'The kick proves only that the timer runs: move it to the main loop', correct: true, why: 'If `read_sensor` waits for ever, TIM3 still interrupts and kicks. In the main loop, after all three jobs, the kick shows that the whole chain works.' },
        { text: 'The watchdog time is too long: make it shorter than 100 ms', why: 'The kick would then come too late in normal operation. The controller would reset all the time.' },
        { text: 'The kick comes too often: kick only once in every 2 s', why: 'Kicking often is allowed for this type of watchdog. The problem is where the kick is, not how often it comes.' },
        { text: 'The flag must be cleared last: swap the two lines in the ISR', why: 'Clearing the flag first is good practice. The order has no effect on the main program that hangs.' },
      ],
    },
    {
      id: 'all-must-report',
      kind: 'code',
      prompt: 'A pump controller has three jobs: 0 sensor, 1 pump, 2 display. Each calls `check_in(job)` when it has done its work. `watchdog_service()` runs once per second. It may call `kick()` only if **all three** have checked in since the last kick. Now it kicks even when two of them hang.',
      prelude: `
int kicks;
void kick(void) { kicks++; }
`,
      starter: `uint8_t alive = 0;

void check_in(uint8_t job) {
  alive = 1;
}

void watchdog_service(void) {
  if (alive) kick();
}
`,
      tests: [
        { text: 'All three have reported.', setup: 'check_in(0); check_in(1); check_in(2);\nwatchdog_service();', call: 'kicks', expect: 1 },
        { text: 'The display hangs.', setup: 'check_in(0); check_in(1);\nwatchdog_service();', call: 'kicks', expect: 0 },
        { text: 'One job that reports three times is not enough.', setup: 'check_in(1); check_in(1); check_in(1);\nwatchdog_service();', call: 'kicks', expect: 0 },
        { text: 'An old report does not count twice.', setup: 'check_in(0); check_in(1); check_in(2);\nwatchdog_service();\nwatchdog_service();', call: 'kicks', expect: 1 },
        { text: 'A slow job may report one second later.', setup: 'check_in(0); check_in(1);\nwatchdog_service();\ncheck_in(2);\nwatchdog_service();', call: 'kicks', expect: 1 },
      ],
      solution: `uint8_t alive = 0;

void check_in(uint8_t job) {
  alive |= 1 << job;
}

void watchdog_service(void) {
  if (alive == 0x07) {
    alive = 0;
    kick();
  }
}
`,
      hint: 'Give each job its own bit. What does the byte look like when all three have reported?',
      why: 'One bit per job shows exactly who is missing. Save this byte before the reset if you can, and you know the next morning which job was hanging. With an RTOS or with interrupts, protect `|=`, because it is a read and a write.',
    },
    {
      id: 'wait-with-timeout',
      kind: 'code',
      prompt: 'A sensor sets `ready()` to true when it has finished. If the sensor is broken, this function waits for ever. Rewrite it: return `true` as soon as the sensor is ready, or `false` after `max_ms` milliseconds. `millis()` gives the time and `wait_ms(1)` waits for 1 ms.',
      prelude: `
uint32_t now_ms, ready_at;
uint32_t millis(void) { return now_ms; }
void wait_ms(int n) { now_ms += n; }
bool ready(void) { return ready_at != 0xFFFFFFFF && now_ms >= ready_at; }
`,
      starter: `bool wait_ready(uint16_t max_ms) {
  while (!ready()) wait_ms(1);
  return true;
}
`,
      tests: [
        { text: 'Ready after 30 ms.', setup: 'ready_at = 30;', call: 'wait_ready(100)', expect: 1 },
        { text: 'It does not wait longer than needed.', setup: 'ready_at = 30;\nwait_ready(100);', call: 'now_ms <= 31', expect: 1 },
        { text: 'A broken sensor.', setup: 'ready_at = 0xFFFFFFFF;', call: 'wait_ready(100)', expect: 0 },
        { text: 'It gives up after 100 ms, not earlier and not later.', setup: 'ready_at = 0xFFFFFFFF;\nwait_ready(100);', call: 'now_ms >= 99 && now_ms <= 101', expect: 1 },
        { text: 'The same when `millis()` starts again at 0 during the wait.', setup: 'ready_at = 0xFFFFFFFF;\nnow_ms = 0xFFFFFFF0;\nwait_ready(100);', call: 'now_ms >= 83 && now_ms <= 85', expect: 1 },
        { text: 'It was ready before: true, even with a limit of 0.', setup: 'ready_at = 0;', call: 'wait_ready(0)', expect: 1 },
      ],
      solution: `bool wait_ready(uint16_t max_ms) {
  uint32_t start = millis();
  while (!ready()) {
    if (millis() - start >= max_ms) return false;
    wait_ms(1);
  }
  return true;
}
`,
      hint: 'Remember the time at the start, and look at the clock inside the loop.',
      why: 'The sensor is asked first and the clock second, so a sensor that is ready never gives a false alarm. The caller must now decide: try again, use the last value, or go to a safe state. A timeout without such a decision only moves the problem.',
    },
    {
      id: 'torn-read',
      kind: 'choice',
      prompt: `An 8-bit AVR counts encoder pulses in an interrupt. About once an hour the main loop reads a position that is wrong by exactly 256, and the next reading is right again. What is the repair?

\`\`\`c
volatile uint16_t position;            // changed in the ISR

void loop() {
  uint16_t p = position;
  move_to(p);
}
\`\`\``,
      hint: 'How many memory reads does an 8-bit processor need for 16 bits?',
      options: [
        { text: 'Switch interrupts off while you copy `position`, then on again', correct: true, why: 'The two bytes are read one after the other. If the ISR changes 0x00FF to 0x0100 in between, you get one old and one new byte: 0x0000 or 0x01FF. The copy must not be interrupted.' },
        { text: 'Remove `volatile`, so that the compiler reads it in one step', why: 'The processor has only 8-bit loads, with or without `volatile`. Without it you would also risk old values.' },
        { text: 'Filter the readings, and ignore every jump of exactly 256', why: 'This hides one symptom. The same fault can also give wrong values that look possible.' },
        { text: 'Use `int16_t`, because the position can also be negative', why: 'A signed type has the same two bytes and the same gap between the two reads.' },
      ],
    },
    numeric({
      id: 'battery-life',
      vars: { ion: [8e-3, 15e-3], ton: [50e-3, 200e-3], T: [10, 60], is: [3e-6, 20e-6] },
      prompt: (v) => `A sensor node wakes every ${v.T} s, uses ${si(v.ion, 'A')} for ${si(v.ton, 's')}, and sleeps at ${si(v.is, 'A')} for the rest of the time. What is its average current?`,
      hint: 'Add the charge of the two phases, then divide by the whole period.',
      answer: (v) => (v.ion * v.ton + v.is * (v.T - v.ton)) / v.T,
      unit: 'A',
      solution: (v) => {
        const on = (v.ion * v.ton) / v.T
        const sleep = (v.is * (v.T - v.ton)) / v.T
        const avg = on + sleep
        return `Active part: ${si(v.ion, 'A')} × ${si(v.ton, 's')} / ${v.T} s = ${si(on, 'A')}. Sleep part: ${si(v.is, 'A')} × ${v.T - v.ton} s / ${v.T} s = ${si(sleep, 'A')}. Together **${si(avg, 'A')}**. A cell with 1000 mAh would last ${Math.round(1 / avg)} hours, about ${Number((1 / avg / 8760).toPrecision(2))} years on paper. ${on > sleep ? 'The active part is larger, so shorten the awake time first.' : 'The sleep part is larger, so look for leaks: regulators, dividers and pull-ups.'}`
      },
    }),
    {
      id: 'sleep-longer',
      kind: 'sketch',
      prompt: 'A sensor node sleeps at 4 µA. Each time it wakes, it uses 10 mA for 100 ms. Draw the average current against the time between two wake-ups, from 10 s to 1000 s.',
      x: { label: 'Wake-up period', min: 10, max: 1000, log: true, unit: 's' },
      y: { label: 'Average current', min: 0, max: 120e-6, unit: 'A' },
      handles: [10, 20, 50, 100, 300, 1000],
      target: (T) => 4e-6 + 1e-3 / T,
      tolerance: 6e-6,
      given: [{ label: 'sleep current', f: () => 4e-6 }],
      hint: 'One wake-up needs a fixed charge: 10 mA × 100 ms. Spread it over the period.',
      why: 'Each wake-up costs 1 mC. Every 10 s that is 100 µA, every 100 s it is 10 µA. The curve comes down to the sleep current and stays there. From about 300 s on, waking less often gains almost nothing: then only a lower sleep current helps. Find out on which side of the curve you are before you change the code.',
    },
    {
      id: 'battery-divider',
      kind: 'circuit',
      prompt: 'A node measures its lithium cell (up to 4.2 V) with a divider by 2, which is connected all the time. Two demands fight each other: the divider may use at most 2.5 µA, but the input of the converter leaks like a 20 MΩ resistor (RL) and pulls the reading down. (On a real board, a capacitor of about 100 nF at the ADC pin gives the short current for each sample.) Choose `R1` and `R2`.',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 6], value: 4.2 }, { t: 'W', a: [0, 0], b: [4, 0] }, { t: 'R', id: 'R1', a: [4, 0], b: [4, 3], value: 100e3 }, { t: 'R', id: 'R2', a: [4, 3], b: [4, 6], value: 100e3 },
        { t: 'W', a: [0, 6], b: [9, 6] }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [4, 3], b: [9, 3] }, { t: 'R', id: 'RL', a: [9, 3], b: [9, 6], value: 20e6 }, { t: 'TERM', at: [7, 3], label: 'ADC' },
      ],
      analysis: { type: 'dc' },
      probes: [{ at: [7, 3], name: 'ADC' }],
      adjust: [{ id: 'R1', min: 10e3, max: 10e6, e12: true }, { id: 'R2', min: 10e3, max: 10e6, e12: true }],
      goals: [
        { text: 'Voltage at the converter, 2.03 to 2.17 V', measure: { v: [7, 3] }, min: 2.03, max: 2.17 },
        { text: 'Current from the cell through R1, at most 2.5 µA', measure: { i: 'R1' }, max: 2.5e-6 },
      ],
      solution: { R1: 1e6, R2: 1e6 },
      hint: 'First find the total resistance that the current allows. Then see how much RL disturbs it.',
    },
    {
      id: 'lost-settings',
      kind: 'choice',
      prompt: 'A battery device sometimes loses its calibration, which is stored in the internal flash or EEPROM. It happens only when the battery slowly runs empty, never when you pull the battery out quickly. What is the best repair?',
      hint: 'What does a processor do when its supply is below the minimum for its clock?',
      options: [
        { text: 'Enable the brown-out reset, and store the data with a checksum', correct: true, why: 'As the voltage falls slowly, the processor stays in a range where it executes wrong instructions, and some of them can write to memory. BOR holds it in reset. The checksum finds damage from any other cause.' },
        { text: 'Enable the watchdog, and choose the shortest possible time', why: 'A watchdog reacts to a program that is late. A processor with too little voltage can do damage long before that.' },
        { text: 'Add a large capacitor, so that the voltage falls more slowly', why: 'A slower fall means more time in the dangerous range. This makes the fault more likely.' },
        { text: 'Write the calibration again every minute to keep it fresh', why: 'More writes mean more chances that a write happens at low voltage, and they wear out the memory.' },
      ],
    },
    {
      id: 'load-settings',
      kind: 'code',
      prompt: `Settings in EEPROM can be damaged, or the memory can be new (all bytes 0xFF). \`load\` gets the stored bytes and fills \`s\`:

- \`check\` must be the lowest 8 bits of limit + speed + 0x5A,
- \`speed\` must be at most 100.

If something is wrong, put the safe values limit 60 and speed 0 into \`s\` and return \`false\`. Now any garbage is accepted.`,
      starter: `typedef struct {
  uint8_t limit;    // degrees
  uint8_t speed;    // percent
  uint8_t check;
} Settings;

bool load(const Settings *stored, Settings *s) {
  *s = *stored;
  return true;
}
`,
      tests: [
        { text: 'Good data.', setup: 'Settings e = {80, 50, 220}, s = {0, 0, 0};', call: 'load(&e, &s)', expect: 1 },
        { text: 'Good data is copied.', setup: 'Settings e = {80, 50, 220}, s = {0, 0, 0};\nload(&e, &s);', call: 's.limit', expect: 80 },
        { text: 'Good data whose sum is above 255.', setup: 'Settings e = {200, 100, 134}, s = {0, 0, 0};', call: 'load(&e, &s)', expect: 1 },
        { text: 'One byte is damaged.', setup: 'Settings e = {81, 50, 220}, s = {0, 0, 0};\nload(&e, &s);', call: 's.limit', expect: 60 },
        { text: 'A new, empty memory: the motor stays off.', setup: 'Settings e = {0xFF, 0xFF, 0xFF}, s = {0, 0, 0};\nload(&e, &s);', call: 's.speed', expect: 0 },
        { text: 'The checksum is right, but the speed is impossible.', setup: 'Settings e = {80, 150, 64}, s = {0, 0, 0};', call: 'load(&e, &s)', expect: 0 },
        { text: 'Then the safe values are in `s`.', setup: 'Settings e = {80, 150, 64}, s = {0, 1, 0};\nload(&e, &s);', call: 's.limit == 60 && s.speed == 0', expect: 1 },
      ],
      solution: `typedef struct {
  uint8_t limit;    // degrees
  uint8_t speed;    // percent
  uint8_t check;
} Settings;

bool load(const Settings *stored, Settings *s) {
  uint8_t sum = stored->limit + stored->speed + 0x5A;
  if (sum == stored->check && stored->speed <= 100) {
    *s = *stored;
    return true;
  }
  s->limit = 60;
  s->speed = 0;
  return false;
}
`,
      hint: 'Calculate the sum in a `uint8_t`, so that it is cut to 8 bits like the stored one.',
      why: 'The checksum finds damaged bytes. The range check finds data that was written wrong in the first place, for example by an older version of the program. The constant 0x5A makes sure that a memory full of zeros is not valid. Real products use a CRC and keep two copies.',
    },
    {
      id: 'pump-dead',
      kind: 'fault',
      prompt: 'The firmware says that the pump is on, and the pin (V1) should be at 3.3 V. The pump does not turn. Before you blame the code, measure.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 6], b: [0, 9], value: 3.3 }, { t: 'GND', at: [0, 9] }, { t: 'R', id: 'R1', a: [0, 6], b: [4, 6], value: 100 }, { t: 'W', a: [4, 6], b: [7, 6] },
        { t: 'R', a: [4, 6], b: [4, 9], value: 10e3, label: 'R2 10 kΩ' }, { t: 'GND', at: [4, 9] }, { t: 'NMOS', id: 'Q1', at: [7, 6], value: 1.5, k: 2 }, { t: 'W', a: [8, 7], b: [8, 9] }, { t: 'GND', at: [8, 9] },
        { t: 'VCC', id: 'VP', at: [8, 1], value: 12 }, { t: 'M', a: [8, 1], b: [8, 5], value: 24, label: 'Pump' },
        { t: 'W', a: [8, 1], b: [12, 1] }, { t: 'W', a: [8, 5], b: [12, 5] }, { t: 'D', a: [12, 5], b: [12, 1], value: 0.7, label: 'D1' },
      ],
      faults: [
        { id: 'V1', how: 'open', why: 'The pin gives no voltage. The chip may be in reset, or the pin is still an input. The pull-down R2 keeps the pump safely off in this case, which is exactly its job.' },
        { id: 'R1', how: 'open', why: 'The pin is at 3.3 V but the gate is at 0 V. The firmware is innocent: the signal stops at R1.' },
        { id: 'Q1', how: 'open', why: 'The gate has its 3.3 V, but the drain is at 12 V: the MOSFET does not conduct.' },
        { id: 'VP', how: 'open', why: 'Everything on the control side is right, but there is no 12 V at the pump. Check the fuse and the plug.' },
      ],
      hint: 'Follow the signal from the pin to the gate to the drain. The first wrong voltage shows the place.',
    },
    {
      id: 'force-a-hang',
      kind: 'build',
      prompt: `Let a program hang on purpose and watch the watchdog save it. Use an Arduino Uno or an [Uno in Wokwi](https://wokwi.com/projects/new/arduino-uno).

\`\`\`c
#include <avr/wdt.h>

unsigned long passes = 0;

void setup() {
  wdt_disable();
  pinMode(2, INPUT_PULLUP);
  Serial.begin(9600);
  Serial.println("start");
  wdt_enable(WDTO_2S);
}

void loop() {
  if (digitalRead(2) == LOW) while (1) { }   // the "bug"
  passes++;
  Serial.println(passes);
  delay(500);
  wdt_reset();                                // the kick
}
\`\`\``,
      steps: [
        'Run it for 10 s without pressing the button. `start` must appear only once.',
        'Hold the button on pin 2 for about 1 s, then release it. Measure the time from the press until `start` appears again.',
        'Change `delay(500)` to `delay(3000)`. Predict what happens before you run it. Then put it back.',
        'Add a second `wdt_reset();` inside the braces of the endless loop, and keep the first one. Hold the button again for 1 s and explain the result.',
        'Replace the bug with a wait that has a timeout: wait for the button to be released, but at most 1 s, then print an error and go on.',
      ],
      checks: [
        { ask: 'How many seconds passed from the moment you pressed the button until `start` appeared again?', unit: 's', min: 1.7, max: 3.1, low: 'If it came back at once, you may have pressed the reset button of the board, or `WDTO_2S` was changed to a shorter time.', high: 'The button was probably still pressed after the first reset, so the program hung again. Release it earlier.' },
        {
          ask: 'What happens with `delay(3000)`?',
          options: [
            { text: 'It starts again and again, and never gets past 1', correct: true, why: 'The loop is slower than the watchdog, so a healthy program is reset. The watchdog time must be longer than the slowest loop.' },
            { text: 'It counts more slowly, but without a reset', why: 'The kick comes only every 3 s, and the watchdog waits for 2 s. Is `wdt_enable` still in the code?' },
            { text: 'It hangs after the first number until you press reset', why: 'The watchdog ends every hang. If yours stays silent, it is not switched on.' },
          ],
        },
        {
          ask: 'What happens with a second kick inside the endless loop?',
          options: [
            { text: 'The program hangs, and no reset ever comes', correct: true, why: 'The kick no longer proves that the program works. Many real products have this fault.' },
            { text: 'The reset still comes, but after 4 s', why: 'Each kick starts the full 2 s again. There is no limit on the number of kicks.' },
            { text: 'The program goes on when you release the button', why: 'Nothing in `while (1) { }` looks at the button again.' },
          ],
        },
      ],
      expect: 'The program reads the button only once every 0.5 s, so a short press can be missed. After it sees the press the output stops, and about 2 s after the last kick you read `start` and the count begins at 1 again: 2 to 2.5 s after your press. The watchdog has its own clock, which is not exact, so 10 % more or less is normal. With `delay(3000)` it restarts about every 2 s and never gets past 1. With a kick inside the endless loop it hangs for ever, even after you release the button: the watchdog believes that all is well. If `start` comes again and again after one press, the button is still pressed. A Nano or Pro Mini with the old bootloader can also get stuck in endless resets after a watchdog reset, so use an Uno.',
    },
    numeric({
      id: 'time-budget',
      vars: { years: [2, 3, 5], ion: [10e-3, 25e-3], T: [30, 60] },
      prompt: (v) => `Design decision. A node must run ${v.years} years from a battery with 2000 mAh of usable capacity. It sleeps at 4 µA and wakes every ${v.T} s. Awake it uses ${si(v.ion, 'A')}. How long may it be awake each time, at most? Count a year as 8760 h.`,
      hint: 'First find the average current you can afford. The sleep current uses a part of it.',
      answer: (v) => (v.T * (2 / (v.years * 8760) - 4e-6)) / (v.ion - 4e-6),
      unit: 's',
      solution: (v) => {
        const avg = 2 / (v.years * 8760)
        const t = (v.T * (avg - 4e-6)) / (v.ion - 4e-6)
        return `Allowed average: 2000 mAh / (${v.years} × 8760 h) = ${si(avg, 'A')}. From $I_{avg} T = I_{on} t_{on} + I_{sleep}(T - t_{on})$: $t_{on} = T (I_{avg} - I_{sleep}) / (I_{on} - I_{sleep})$ = ${v.T} s × ${si(avg - 4e-6, 'A')} / ${si(v.ion - 4e-6, 'A', 4)} = **${si(t, 's')}**. Batteries lose charge by themselves and deliver less in the cold, so plan with half of this time.`
      },
    }),
    {
      id: 'safe-pump',
      kind: 'code',
      prompt: `Real work: a pump fills a tank. \`pump_step(low, full)\` runs once per second with the two level switches.

- IDLE: the pump is off. When \`low\` is true, go to FILLING.
- FILLING: the pump is on. When \`full\` is true, go to IDLE. If the tank is not full after 60 s, go to FAULT: a pipe is open or the switch is broken.
- \`low\` and \`full\` together are impossible, so a switch is broken: go to FAULT from every state.
- FAULT: the pump is off, until a person repairs it.
- \`state\` can be damaged by a disturbance. An unknown value also means FAULT.

\`pump\` must have its right value when the function returns.`,
      prelude: `
void pump_step(bool low, bool full);
void run(bool low, bool full, int seconds) { while (seconds--) pump_step(low, full); }
`,
      starter: `enum { IDLE, FILLING, FAULT };
uint8_t state = IDLE;
uint8_t seconds = 0;
bool pump = false;

void pump_step(bool low, bool full) {
  if (low)  pump = true;
  if (full) pump = false;
}
`,
      tests: [
        { text: 'Low level: the pump starts.', setup: 'run(true, false, 1);', call: 'pump', expect: 1 },
        { text: 'It goes on between the two switches.', setup: 'run(true, false, 5);\nrun(false, false, 20);', call: 'pump', expect: 1 },
        { text: 'Full: the pump stops.', setup: 'run(true, false, 5);\nrun(false, false, 20);\nrun(false, true, 1);', call: 'pump', expect: 0 },
        { text: 'After 55 s it still runs.', setup: 'run(true, false, 55);', call: 'pump', expect: 1 },
        { text: 'After 65 s it has given up.', setup: 'run(true, false, 65);', call: 'pump', expect: 0 },
        { text: 'A fault stays, whatever the switches do later.', setup: 'run(true, false, 3600);\nrun(false, true, 5);\nrun(false, false, 5);\nrun(true, false, 1);', call: 'state == FAULT && !pump', expect: 1 },
        { text: 'Two fills of 40 s are fine.', setup: 'run(true, false, 40);\nrun(false, true, 5);\nrun(true, false, 40);', call: 'pump', expect: 1 },
        { text: 'Both switches on: fault, and the pump is off at once.', setup: 'run(true, false, 5);\nrun(true, true, 1);', call: 'state == FAULT && !pump', expect: 1 },
        { text: 'The same when the pump was idle.', setup: 'run(true, true, 1);', call: 'state == FAULT && !pump', expect: 1 },
        { text: 'A damaged state variable is a fault.', setup: 'pump = true;\nstate = 77;\nrun(true, false, 1);', call: 'state == FAULT && !pump', expect: 1 },
      ],
      solution: `enum { IDLE, FILLING, FAULT };
uint8_t state = IDLE;
uint8_t seconds = 0;
bool pump = false;

void pump_step(bool low, bool full) {
  switch (state) {
    case IDLE:
      if (low) { state = FILLING; seconds = 0; }
      break;
    case FILLING:
      seconds++;
      if (full) state = IDLE;
      else if (seconds >= 60) state = FAULT;
      break;
    default:
      state = FAULT;
  }
  if (low && full) state = FAULT;
  pump = (state == FILLING);
}
`,
      hint: 'First decide the new state, with a `switch`. After it, write the output in one single line that depends only on the state.',
      why: 'The output is set in one place, so no path can leave the pump on by mistake. The time limit protects against a fault that no switch can report. `default` catches FAULT and every damaged value. Ask for each input: what if it lies? That question separates a product from a demo.',
    },
  ],
} satisfies Lesson

import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'timers-pwm',
  title: 'Timers, PWM and interrupts',
  goal: 'After this you can make exact time intervals and PWM signals with a hardware timer, and write interrupt code that is safe.',
  videos: [
    { id: 'BYKQ9rk0FEQ', focus: 'How to do things at certain times without stopping the program with delay().' },
    { id: 'IdL0_ZJ7V2s', focus: 'What a timer counts, what the prescaler and compare registers do, and how PWM comes out of them.' },
    { id: '2kr5A350H7E', focus: 'A timer interrupt built step by step, with the calculation of the compare value.' },
    { id: '6tIWFEzzx9I', optional: true, focus: 'What the keyword volatile tells the compiler and when you need it.' },
  ],
  notes: `A **timer** is a hardware counter fed by the system clock through a **prescaler** (a divider). It keeps counting whatever the program does.

If it counts from 0 to TOP and starts again:

$$f = \\frac{f_{clk}}{P \\cdot (TOP + 1)}$$

$f_{clk}$ is the clock in hertz and $P$ the division factor. On an STM32, $P$ = PSC + 1 and TOP is called ARR.

### PWM
Pulse-width modulation switches a pin on at the start of each period and off when the counter reaches a compare value CCR. The **duty cycle** is $D = CCR / (TOP + 1)$. LEDs and motors respond to the average. TOP + 1 is also the number of brightness steps: a higher PWM frequency gives fewer steps.

### Interrupts
An **interrupt** stops the main program, runs a short function (the **ISR**, interrupt service routine), and goes back.

\`\`\`c
volatile uint8_t tick = 0;
ISR(TIMER1_COMPA_vect) { tick = 1; }   // short: only set a flag

void loop() {
  if (tick) { tick = 0; update_display(); }
}
\`\`\`

- Mark every variable shared with an ISR \`volatile\`: it may change at any moment, so the compiler must read it from memory every time.
- No \`delay\`, no printing, no waiting inside an ISR.

### Time without waiting
\`if (millis() - start >= 1000)\` stays correct when \`millis()\` overflows after 49.7 days. \`if (millis() >= start + 1000)\` does not.`,
  exercises: [
    numeric({
      id: 'compare-value',
      vars: { p: [64, 256], f: [20, 50, 100, 125, 250, 500] },
      reps: 3,
      prompt: (v) => `An Arduino Uno has a 16 MHz clock. A 16-bit timer uses the prescaler ${v.p} and restarts after it reaches the compare value. You want ${v.f} interrupts per second. What compare value (TOP) do you write in the register?`,
      hint: 'The counter also spends one tick at 0.',
      answer: (v) => 16e6 / v.p / v.f - 1,
      unit: '',
      tolerance: 0,
      solution: (v) => `The timer counts at 16 MHz / ${v.p} = ${si(16e6 / v.p, 'Hz', 4)}. One interval has ${16e6 / v.p} / ${v.f} = ${16e6 / v.p / v.f} ticks, and the count starts at 0: TOP = **${16e6 / v.p / v.f - 1}**. It is below 65 535, so it fits in 16 bits.`,
    }),
    {
      id: 'blink-without-delay',
      kind: 'code',
      prompt: 'Make the LED on pin 13 change its state every 500 ms, without `delay()`. `loop()` is called once per millisecond. You can use `millis()` and `digitalWrite(pin, level)`.',
      prelude: `
#define LOW 0
#define HIGH 1
uint8_t level[20];
unsigned long now;
unsigned long millis(void) { return now; }
void digitalWrite(uint8_t pin, uint8_t v) { level[pin] = v; }
void loop(void);
void wait(int ms) { while (ms--) { now++; loop(); } }
`,
      starter: `bool on = false;
unsigned long last = 0;

void loop(void) {
  // Is it 500 ms since the last change?
  on = !on;
  digitalWrite(13, on);
}
`,
      tests: [
        { text: 'After 499 ms the LED is still off.', setup: 'wait(499);', call: 'level[13]', expect: 0 },
        { text: 'After 500 ms it is on.', setup: 'wait(500);', call: 'level[13]', expect: 1 },
        { text: 'After 1000 ms it is off again.', setup: 'wait(1000);', call: 'level[13]', expect: 0 },
        { text: 'After 10.5 s it is on.', setup: 'wait(10500);', call: 'level[13]', expect: 1 },
      ],
      solution: `bool on = false;
unsigned long last = 0;

void loop(void) {
  if (millis() - last >= 500) {
    last += 500;
    on = !on;
    digitalWrite(13, on);
  }
}
`,
      hint: 'Keep the time of the last change and compare how much time has passed since then.',
      why: 'The program looks at the clock and goes on when it is too early, so other jobs can run in the same loop. `last += 500` keeps the rhythm exact even when one pass comes late. `last = millis()` would add each delay to all later ones.',
    },
    {
      id: 'pwm-by-hand',
      kind: 'grid',
      look: 'timing',
      prompt: 'A timer counts 0 to 7 again and again (TOP = 7). The number under each column is its count. The output is high while the count is **less than** CCR. Draw the output for two values of CCR.',
      columns: ['0', '1', '2', '3', '4', '5', '6', '7', '0', '1', '2', '3', '4', '5', '6', '7'],
      rows: [
        { label: 'CCR=2', answer: '1100000011000000' },
        { label: 'CCR=6', answer: '1111110011111100' },
      ],
      hint: 'Ask for each column: is the count smaller than CCR?',
      why: 'CCR is the number of high ticks: 2 of 8 is 25 %, 6 of 8 is 75 %. The period is TOP + 1 = 8 ticks and does not change with CCR. CCR = 0 gives always low. To get always high, CCR must be larger than TOP.',
    },
    numeric({
      id: 'average-voltage',
      vars: { v: [5, 12, 24], arr: [999, 1199], ccr: [150, 300, 750] },
      reps: 3,
      prompt: (v) => `A transistor switches a motor to ${v.v} V with PWM. You read in the debugger: ARR = ${v.arr}, CCR = ${v.ccr}. What average voltage does the motor get?`,
      hint: 'The duty cycle comes first. How many ticks does one period have?',
      answer: (v) => (v.v * v.ccr) / (v.arr + 1),
      unit: 'V',
      solution: (v) => `$D$ = ${v.ccr} / (${v.arr} + 1) = ${Number(((100 * v.ccr) / (v.arr + 1)).toPrecision(3))} %. Average = ${v.v} V × ${v.ccr} / ${v.arr + 1} = **${si((v.v * v.ccr) / (v.arr + 1), 'V')}**. The motor still sees the full ${v.v} V in each pulse. Only the average is lower.`,
    }),
    {
      id: 'timeout-after-49-days',
      kind: 'code',
      prompt: '`expired` tells if `wait` milliseconds have passed since `start`. All times come from `millis()`, which starts again at 0 after about 49.7 days. A machine that ran for seven weeks skipped a waiting time completely. Repair the function.',
      starter: `bool expired(uint32_t start, uint32_t wait, uint32_t now) {
  return now >= start + wait;
}
`,
      tests: [
        { text: '499 of 500 ms have passed.', call: 'expired(1000, 500, 1499)', expect: 0 },
        { text: '500 ms have passed.', call: 'expired(1000, 500, 1500)', expect: 1 },
        { text: 'Started just before the overflow, 16 ms have passed.', call: 'expired(0xFFFFFF00, 500, 0xFFFFFF10)', expect: 0 },
        { text: 'The clock has started again, 500 ms have passed.', call: 'expired(0xFFFFFF00, 500, 244)', expect: 1 },
      ],
      solution: `bool expired(uint32_t start, uint32_t wait, uint32_t now) {
  return now - start >= wait;
}
`,
      hint: 'What is `start + wait` when `start` is near the end of the range?',
      why: '`start + wait` overflows to a small number, and `now` is already larger, so the wait ends at once. The difference `now - start` overflows too, but in the right way: it is always the time that has really passed. Compare durations, not moments.',
    },
    {
      id: 'flag-ignored',
      kind: 'choice',
      prompt: `This works when compiled without optimisation, but with \`-O2\` the program never leaves the \`while\`. The interrupt does run. What is wrong?

\`\`\`c
uint8_t ready = 0;

ISR(INT0_vect) { ready = 1; }

int main(void) {
  setup_interrupt();
  while (!ready) { }
  start_motor();
}
\`\`\``,
      hint: 'What does the compiler know about who changes `ready`?',
      options: [
        { text: '`ready` must be `volatile`: the loop reads it only once', correct: true, why: 'The compiler sees nothing in the loop that changes `ready`, so it reads it once and keeps the copy. `volatile` forces a new read from memory every time.' },
        { text: '`ready` must be `static`: the ISR changes a different copy', why: 'A global variable exists only once. `static` limits who can see the name; it does not change how often it is read.' },
        { text: 'The ISR is too short: it ends before the loop can see the flag', why: 'The variable keeps the value 1 after the ISR ends. The length of the ISR does not matter here.' },
        { text: 'The loop is empty: it needs a `delay(1)` to let the ISR run', why: 'Interrupts stop any code, including an empty loop. A function call may hide the problem by luck, but the repair is `volatile`.' },
      ],
    },
    {
      id: 'lab',
      kind: 'lab',
      lab: 'pwm-timer',
      prompt: 'Reach each frequency and duty cycle with the prescaler, ARR and CCR. Discover why a small prescaler gives finer steps, and when you are forced to use a larger one.',
    },
    numeric({
      id: 'pwm-compare',
      vars: { clk: [48e6, 64e6], f: [20e3, 25e3], d: [0.25, 0.4, 0.75] },
      reps: 3,
      prompt: (v) => `An STM32 timer runs at ${si(v.clk, 'Hz')} with PSC = 0. You need PWM at ${si(v.f, 'Hz')} with a duty cycle of ${v.d * 100} %. What value do you write to the compare register CCR?`,
      hint: 'First find how many ticks one PWM period has.',
      answer: (v) => (v.d * v.clk) / v.f,
      unit: '',
      tolerance: 0.002,
      solution: (v) => {
        const n = v.clk / v.f
        return r`One period has ${si(v.clk, 'Hz')} / ${si(v.f, 'Hz')} = ${n} ticks, so ARR = ${n - 1}. CCR = $D \cdot (ARR + 1)$ = ${v.d} × ${n} = **${Math.round(v.d * n)}**.`
      },
    }),
    {
      id: 'timer-from-registers',
      kind: 'code',
      prompt: `Write \`start_ticks(hz)\` for timer 1 of an Arduino Uno (16 MHz). It must give \`hz\` compare interrupts per second, for any whole number from 4 to 10 000:

- \`TCCR1A\` = 0,
- \`TCCR1B\`: restart at the compare value (\`WGM12\`) and clock / 64 (\`CS11\` and \`CS10\`), nothing else,
- \`OCR1A\`: the compare value,
- \`TIMSK1\`: set \`OCIE1A\` to enable the interrupt.

The registers and bit numbers exist. The Arduino software has already used the timer, so the registers are not empty.`,
      prelude: `
#define TCCR1A (*(volatile uint8_t *)0x80)
#define TCCR1B (*(volatile uint8_t *)0x81)
#define TCNT1  (*(volatile uint16_t *)0x84)
#define OCR1A  (*(volatile uint16_t *)0x88)
#define TIMSK1 (*(volatile uint8_t *)0x6F)
#define WGM12 3
#define CS12 2
#define CS11 1
#define CS10 0
#define OCIE1A 1
`,
      starter: `void start_ticks(uint16_t hz) {
  TCCR1B |= (1 << WGM12) | (1 << CS11) | (1 << CS10);
  OCR1A = 16000000 / 64 / hz;
}
`,
      tests: [
        { text: '1000 Hz: compare value.', setup: 'start_ticks(1000);', call: 'OCR1A', expect: 249 },
        { text: '4 Hz: compare value.', setup: 'start_ticks(4);', call: 'OCR1A', expect: 62499 },
        { text: 'The old settings are gone from `TCCR1A`.', setup: 'TCCR1A = 0x81;\nstart_ticks(1000);', call: 'TCCR1A', expect: 0 },
        { text: '`TCCR1B` has the right bits, whatever it was before.', setup: 'TCCR1B = 0x04;\nstart_ticks(1000);', call: 'TCCR1B', expect: 0x0b },
        { text: 'The interrupt is enabled.', setup: 'start_ticks(1000);', call: 'TIMSK1 & (1 << OCIE1A)', expect: 2 },
      ],
      solution: `void start_ticks(uint16_t hz) {
  TCCR1A = 0;
  TCCR1B = (1 << WGM12) | (1 << CS11) | (1 << CS10);
  TCNT1 = 0;
  OCR1A = 250000UL / hz - 1;
  TIMSK1 |= (1 << OCIE1A);
}
`,
      hint: 'Do the calculation for 1000 Hz by hand. Then look at each register: does the old content matter?',
      why: 'The control registers of this timer belong to you alone, so a plain `=` is right: `|=` would keep an old prescaler bit and the speed would be wrong. The count starts at 0, so the compare value is one less than the number of ticks. `TIMSK1` keeps `|=`, because its other bits may be in use. `TCNT1 = 0` starts the count at 0: if it is already above the new compare value, the first interval lasts up to 0.26 s.',
    },
    {
      id: 'lost-ticks',
      kind: 'grid',
      look: 'timing',
      prompt: 'A timer interrupt (TICK) sets a flag. The main loop toggles the LED and clears the flag, but only while it is not BUSY with a long job. When it is free it reacts in the same column. Draw FLAG as it is at the end of each column, and the LED. Both start at 0 before column 1.',
      rows: [
        { label: 'TICK', given: '1000100010001000' },
        { label: 'BUSY', given: '0001111111100000' },
        { label: 'FLAG', answer: '0000111111100000' },
        { label: 'LED', answer: '1111111111101111' },
      ],
      hint: 'In column 1 the loop is free: the flag is set and cleared in the same column, and the LED toggles. In column 5 nobody clears it.',
      why: 'Four ticks came, but the LED toggled only three times. The flag can remember "at least one tick", not how many. Count the ticks in the ISR (`ticks++`) if none may be lost, or make the long job shorter.',
    },
    {
      id: 'slow-isr',
      kind: 'choice',
      prompt: `An encoder disc gives 2000 pulses per second. Each pulse starts this ISR. At 9600 baud a line of 12 characters takes about 12 ms to send. The measured speed is far too low. What is the best repair?

\`\`\`c
ISR(INT0_vect) {
  count++;
  Serial.println(count);
}
\`\`\``,
      options: [
        { text: 'Only count in the ISR, and print from the main loop', correct: true, why: 'A pulse comes every 0.5 ms. While the ISR waits to print, new pulses are lost. `count++` takes about a microsecond, and printing can wait.' },
        { text: 'Print only every tenth pulse, inside the same ISR', why: 'Ten pulses last 5 ms, but one line still needs 12 ms. The ISR blocks for a time, and pulses are still lost.' },
        { text: 'Raise the baud rate to 115200 and keep the ISR', why: 'The line then takes 1 ms, which is still two pulses long. The structure is the problem, not only the speed.' },
        { text: 'Enable interrupts again at the start of the ISR', why: 'Then ISRs interrupt each other faster than they finish. The stack grows until it overwrites other data.' },
      ],
    },
    numeric({
      id: 'isr-load',
      vars: { c: [60, 120, 200], f: [10e3, 20e3, 40e3] },
      prompt: (v) => `A current controller runs inside a timer interrupt, ${v.f / 1000} 000 times per second, on a 16 MHz processor. With the way in and out, the ISR takes ${v.c} clock cycles. How much of the processor time does it use, in percent?`,
      hint: 'How many cycles does the processor have between two interrupts?',
      answer: (v) => (100 * v.c * v.f) / 16e6,
      unit: '%',
      solution: (v) => `Between two interrupts there are 16 MHz / ${si(v.f, 'Hz')} = ${16e6 / v.f} cycles. ${v.c} / ${16e6 / v.f} = **${Number(((100 * v.c * v.f) / 16e6).toPrecision(3))} %**. ${(v.c * v.f) / 16e6 > 0.3 ? 'That is a lot: everything else becomes slower, and other interrupts have to wait.' : 'That is fine. The rest is free for the main loop.'}`,
    }),
    {
      id: 'fade-up-and-down',
      kind: 'code',
      prompt: '`fade_step()` is called every 8 ms. It must move `level` up from 0 to 255, then down to 0, and so on, one step per call. Now the LED jumps from bright to dark. Repair it.',
      prelude: `
void fade_step(void);
void steps(int n) { while (n--) fade_step(); }
`,
      starter: `uint8_t level = 0;
int8_t step = 1;

void fade_step(void) {
  level += step;
  if (level > 255 || level < 0) step = -step;
}
`,
      tests: [
        { text: 'After 100 steps.', setup: 'steps(100);', call: 'level', expect: 100 },
        { text: 'After 255 steps it is at the top.', setup: 'steps(255);', call: 'level', expect: 255 },
        { text: 'The next step goes down.', setup: 'steps(256);', call: 'level', expect: 254 },
        { text: 'After 510 steps it is dark.', setup: 'steps(510);', call: 'level', expect: 0 },
        { text: 'And it goes up again.', setup: 'steps(513);', call: 'level', expect: 3 },
      ],
      solution: `uint8_t level = 0;
int8_t step = 1;

void fade_step(void) {
  level += step;
  if (level == 255 || level == 0) step = -step;
}
`,
      hint: 'Which values can `level` have at all?',
      why: 'A `uint8_t` is never above 255 and never below 0, so the condition was never true and the value wrapped round. Turn round when you **reach** the end, not after it.',
    },
    {
      id: 'filtered-pwm',
      kind: 'sketch',
      prompt: 'A 5 V pin gives PWM at 20 kHz with a duty cycle of 40 %. An RC low-pass (10 kΩ, 1 µF) makes a steady voltage from it. The PWM starts at t = 0 with an empty capacitor. Draw the voltage at the capacitor.',
      x: { label: 'Time', min: 0, max: 50e-3, unit: 's' },
      y: { label: 'Voltage', min: 0, max: 3, unit: 'V' },
      handles: [0, 5e-3, 10e-3, 20e-3, 30e-3, 50e-3],
      target: (t) => 2 * (1 - Math.exp(-t / 10e-3)),
      tolerance: 0.15,
      hint: 'Two questions: where does it end, and how long is one time constant?',
      why: 'The capacitor goes to the average, 40 % of 5 V = 2 V, with τ = 10 kΩ × 1 µF = 10 ms. After 5 τ it is there. The ripple is too small to see, because one PWM period (50 µs) is 200 times shorter than τ. This is the cheapest way to get an analog voltage from a digital pin, but it is slow.',
    },
    {
      id: 'timer-and-fade',
      kind: 'build',
      prompt: `Two jobs at once: an exact 1 s blink from a timer interrupt, and a smooth fade with PWM. Use an Arduino Uno or an [Uno in Wokwi](https://wokwi.com/projects/new/arduino-uno).

\`\`\`c
volatile uint8_t tick = 0;
ISR(TIMER1_COMPA_vect) { tick = 1; }

void setup() {
  pinMode(13, OUTPUT);
  noInterrupts();
  TCCR1A = 0;
  TCCR1B = (1 << WGM12) | (1 << CS12) | (1 << CS10);  // restart at OCR1A, clock / 1024
  TCNT1 = 0;
  OCR1A = 15624;
  TIMSK1 = (1 << OCIE1A);
  interrupts();
}

void loop() {
  if (tick) { tick = 0; digitalWrite(13, !digitalRead(13)); }
}
\`\`\``,
      steps: [
        'Show with the formula that `OCR1A = 15624` gives exactly one interrupt per second.',
        'Run it. Measure 30 changes of the LED with a stopwatch.',
        'Connect an LED with 330 Ω to pin 5. Fade it with `analogWrite(5, level)`. Change `level` by 1 every 8 ms with `millis()`, and turn round at 0 and 255.',
        'Add `delay(3000)` to the loop for a test. Watch which of the two jobs suffers. Then remove it.',
        'Move the LED write into the ISR, keep the delay, and compare.',
      ],
      checks: [
        { ask: 'How many seconds did 30 changes of the LED on pin 13 take?', unit: 's', min: 29, max: 31, low: 'The compare value or the prescaler is too small. Compare `OCR1A` and the three CS bits with the listing.', high: 'About 60 s means that you counted full blinks and not changes. Much more means that ticks are lost: is there still a `delay` in the loop?' },
        { ask: 'With `delay(3000)` in the loop and the LED write in the loop too: how many seconds are there between two changes of the LED on pin 13?', unit: 's', min: 2.7, max: 3.4, low: 'If it is still 1 s, the LED write is already inside the ISR, or the delay is not in `loop()`.', high: 'Is there more than one `delay` in the loop?' },
        {
          ask: 'With the LED write inside the ISR and the delay still in the loop, what do you see?',
          options: [
            { text: 'The blink is exact, the fade is still slow', correct: true, why: 'The interrupt stops even a `delay`, so the blink does not care about the loop. The fade still runs in the loop.' },
            { text: 'Both the blink and the fade are exact', why: 'The fade is calculated in the loop, and the loop stands still for 3 s in every pass.' },
            { text: 'Both change only every 3 s', why: 'Then the write is still in the loop. Move `digitalWrite` into `ISR(TIMER1_COMPA_vect)`.' },
          ],
        },
      ],
      expect: '16 MHz / 1024 / 15 625 = 1 Hz, so 30 changes take 30 s. The full fade up and down takes about 4 s while the blink stays exact. With the delay both jobs suffer: the fade moves one step every 3 s, and the LED on pin 13 changes every 3 s instead of every 1 s. The main loop looks at the flag only once per pass, so two of every three ticks are lost. With the write inside the ISR the blink stays exact. If pin 13 does not change at all, check that the constants are written to `TCCR1B` and not to `TCCR1A`.',
    },
    {
      id: 'best-prescaler',
      kind: 'code',
      prompt: 'Write the function that every timer library contains. A 16-bit timer runs from 16 MHz and can divide by 1, 8, 64, 256 or 1024. `best_prescaler(hz)` returns the **smallest** factor with which one period fits in 65 536 ticks. If `hz` is 0 or no factor is large enough, return 0.',
      starter: `const uint16_t factors[5] = {1, 8, 64, 256, 1024};

uint16_t best_prescaler(uint32_t hz) {
  return 1024;
}
`,
      tests: [
        { text: '1 kHz: 16 000 ticks fit without a prescaler.', call: 'best_prescaler(1000)', expect: 1 },
        { text: '100 Hz.', call: 'best_prescaler(100)', expect: 8 },
        { text: '10 Hz.', call: 'best_prescaler(10)', expect: 64 },
        { text: '1 Hz.', call: 'best_prescaler(1)', expect: 256 },
        { text: '245 Hz just fits.', call: 'best_prescaler(245)', expect: 1 },
        { text: '244 Hz does not.', call: 'best_prescaler(244)', expect: 8 },
        { text: '0 Hz is not possible.', call: 'best_prescaler(0)', expect: 0 },
      ],
      solution: `const uint16_t factors[5] = {1, 8, 64, 256, 1024};

uint16_t best_prescaler(uint32_t hz) {
  if (hz == 0) return 0;
  for (int i = 0; i < 5; i++) {
    if (16000000UL / factors[i] / hz <= 65536UL) return factors[i];
  }
  return 0;
}
`,
      hint: 'Go through the table from small to large and return the first factor that fits. Which type can hold 65 536?',
      why: 'The smallest factor gives the most ticks per period, so the finest steps for the period and for the duty cycle. The first hit in a sorted table is the smallest one. Refusing 0 at the start also avoids a division by zero.',
    },
    {
      id: 'fan-speed',
      kind: 'code',
      prompt: `Measure the speed of a fan. It gives 2 pulses per turn. At each pulse the hardware copies timer 1 into \`ICR1\` and starts the ISR. The timer runs at 250 kHz and counts from 0 to 65 535 without a stop.

The speed is right most of the time, but wrong whenever the timer has started again at 0 between two pulses. Repair the ISR. Then complete \`rpm()\`: turns per minute, and 0 as long as \`period\` is 0.`,
      prelude: `
#define ICR1 (*(volatile uint16_t *)0x86)
ISR(TIMER1_CAPT_vect);
void pulse_at(uint16_t t) { ICR1 = t; TIMER1_CAPT_vect(); }
`,
      starter: `uint32_t last = 0;
volatile uint32_t period = 0;    // ticks between two pulses

ISR(TIMER1_CAPT_vect) {
  period = ICR1 - last;
  last = ICR1;
}

uint16_t rpm(void) {
  return 0;
}
`,
      tests: [
        { text: 'Two pulses, 5000 ticks apart.', setup: 'pulse_at(1000);\npulse_at(6000);', call: 'rpm()', expect: 1500 },
        { text: 'The same distance across the overflow.', setup: 'pulse_at(64000);\npulse_at(3464);', call: 'rpm()', expect: 1500 },
        { text: 'A fast fan.', setup: 'pulse_at(100);\npulse_at(850);', call: 'rpm()', expect: 10000 },
        { text: 'No pulse yet.', call: 'rpm()', expect: 0 },
      ],
      solution: `uint16_t last = 0;
volatile uint16_t period = 0;    // ticks between two pulses

ISR(TIMER1_CAPT_vect) {
  uint16_t t = ICR1;
  period = t - last;
  last = t;
}

uint16_t rpm(void) {
  if (period == 0) return 0;
  return 7500000UL / period;
}
`,
      hint: 'The counter has 16 bits. In which type is the difference right even after an overflow? For the speed: how many ticks does a minute have, and how many pulses make one turn?',
      why: 'A minute has 60 × 250 000 = 15 million ticks and one turn is 2 pulses, so rpm = 7 500 000 / period. The difference must have the same width as the counter: then 3464 − 64 000 wraps to 5000. In 32 bits it is a huge number. The method works as long as two pulses are less than 65 536 ticks (0.26 s) apart, so not below about 115 rpm.',
    },
    numeric({
      id: 'pwm-resolution',
      vars: { clk: [16e6, 48e6, 170e6], f: [20e3, 50e3, 100e3] },
      prompt: (v) => `Design decision. A motor drive needs PWM at ${si(v.f, 'Hz')} and the timer runs at ${si(v.clk, 'Hz')}. How many **whole bits** of duty-cycle resolution can you get at best?`,
      hint: 'How many ticks fit in one period? Which power of two is not larger than that?',
      answer: (v) => Math.floor(Math.log2(v.clk / v.f)),
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const n = v.clk / v.f
        const b = Math.floor(Math.log2(n))
        return `Ticks per period: ${si(v.clk, 'Hz')} / ${si(v.f, 'Hz')} = ${n}. $2^{${b}}$ = ${2 ** b} fits and $2^{${b + 1}}$ = ${2 ** (b + 1)} does not, so **${b} bits**, or steps of ${Number((100 / n).toPrecision(2))} %. ${b < 10 ? 'For fine current control this is coarse. Choose a faster timer clock or a lower PWM frequency.' : 'This is enough for most motor control, where 10 bits is a common target.'}`
      },
    }),
  ],
} satisfies Lesson

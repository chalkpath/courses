import { numeric } from '../../lib/numeric'
import type { Lesson } from '../../types'

export default {
  id: 'c-language',
  title: 'C for microcontrollers',
  goal: 'After this you can read and write small C programs with variables, conditions, loops, functions, arrays and simple pointers.',
  videos: [
    { id: 'KJgsSFOSQv0', focus: 'C from zero. Type along with every example, over several days. You need variables, data types, arithmetic, arrays, functions, if, switch, structs, loops, memory addresses and pointers; skip the Mad Libs game and the chapters on files.' },
    { id: '2ybLD6_2gKM', focus: 'A second look at pointers, the part of C most beginners find hardest.' },
    { id: 'KQBBWvY-s0o', optional: true, focus: 'What is different when C runs on a microcontroller instead of a PC.' },
  ],
  notes: `A C program is a list of instructions that run in order. A **variable** is a named place in memory with a fixed type.

\`\`\`c
#include <stdint.h>

int16_t limit = 80;              // a variable with a first value

int16_t clamp(int16_t x) {       // a function: one input, one result
  if (x > limit) return limit;   // = stores, == compares
  return x;
}

for (int i = 0; i < 4; i++) { }  // runs with i = 0, 1, 2, 3
while (busy) { }                 // repeats while busy is not 0
\`\`\`

Join conditions with \`&&\` (and) and \`||\` (or). \`!\` in front means "not".

### Integer types
\`int\` has 16 bits on an Arduino Uno and 32 bits on an STM32, so firmware uses types with a fixed size:

| Type | Range |
|---|---|
| \`uint8_t\` | 0 to 255 |
| \`int8_t\` | −128 to 127 |
| \`int16_t\` | −32 768 to 32 767 |
| \`uint16_t\` | 0 to 65 535 |
| \`uint32_t\` | 0 to 4 294 967 295 |
| \`int32_t\` | −2 147 483 648 to 2 147 483 647 |

### Pointers
\`&x\` is the address of \`x\`. \`int *p = &x;\` stores that address, and \`*p\` is the value at that address. A function receives **copies** of its arguments, so it needs a pointer to change your variable.

### Mistakes everybody makes
- \`if (x = 5)\` stores 5. You want \`==\`.
- \`7 / 2\` is 3. Integer division drops the fraction, so multiply before you divide.
- A product can overflow before you divide it. Force a wider type: \`raw * 5000UL / 1023\`.
- An array of 4 has the indexes 0 to 3. C does not stop you from writing to index 4, and that damages another variable.`,
  exercises: [
    {
      id: 'first-variable',
      kind: 'code',
      prompt: 'Your first C. Above the function, declare an `int` (a whole number) with the name `brightness` and the first value 40. Then make `brighter()` add 10 to it. The lines between `{` and `}` run each time somebody calls the function; here the tests call it. `void` in front of the name means that the function gives nothing back. Text behind `//` is a note for people, and C ignores it.',
      starter: `// declare the variable here

void brighter(void) {
  // add 10 here
}
`,
      tests: [
        { text: 'It starts at 40.', call: 'brightness', expect: 40 },
        { text: 'One call adds 10.', setup: 'brighter();', call: 'brightness', expect: 50 },
        { text: 'Three calls add 30.', setup: 'brighter();\nbrighter();\nbrighter();', call: 'brightness', expect: 70 },
      ],
      solution: `int brightness = 40;

void brighter(void) {
  brightness = brightness + 10;
}
`,
      hint: 'A declaration is: type, name, `=`, first value, semicolon. Inside the function you use the name without the type.',
      why: '`brightness = brightness + 10` reads the old value, adds 10 and stores the result. `brightness += 10` is a shorter way to write the same. With `int` in front, the line inside the function would make a second, new variable and the outer one would never change.',
    },
    {
      id: 'power-function',
      kind: 'code',
      prompt: 'Write the body of `power_mw`. It gets a voltage in volts and a current in milliamperes, and returns the power in milliwatts.',
      starter: `int power_mw(int volts, int ma) {
  return 0;
}
`,
      tests: [
        { text: '5 V and 20 mA.', call: 'power_mw(5, 20)', expect: 100 },
        { text: '12 V and 250 mA.', call: 'power_mw(12, 250)', expect: 3000 },
        { text: 'The result can be used in a calculation.', call: 'power_mw(5, 10) + power_mw(3, 10)', expect: 80 },
      ],
      solution: `int power_mw(int volts, int ma) {
  return volts * ma;
}
`,
      hint: 'P = V · I. Which unit comes out when I is in milliamperes?',
      why: 'The names in the brackets are variables that get their values from the caller. `return` ends the function and hands one value back. Volts times milliamperes is milliwatts, so no factor is needed. Put the unit in the name: it prevents many bugs.',
    },
    numeric({
      id: 'integer-average',
      vars: { a: [20, 23], b: [21, 25], c: [22, 24] },
      prompt: (v) => `A function averages three temperatures. What does it return for \`average3(${v.a}, ${v.b}, ${v.c})\`?

\`\`\`c
int average3(int a, int b, int c) {
  return a / 3 + b / 3 + c / 3;
}
\`\`\``,
      hint: 'There are three divisions, and each one drops its own fraction.',
      answer: (v) => Math.floor(v.a / 3) + Math.floor(v.b / 3) + Math.floor(v.c / 3),
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const q = [v.a, v.b, v.c].map((x) => Math.floor(x / 3))
        const sum = v.a + v.b + v.c
        return `${v.a}/3, ${v.b}/3 and ${v.c}/3 become ${q.join(', ')}. The sum is **${q[0] + q[1] + q[2]}**. The real average is ${Number((sum / 3).toFixed(2))}. Adding first loses less: ${sum}/3 gives ${Math.floor(sum / 3)}.`
      },
    }),
    {
      id: 'heater-control',
      kind: 'code',
      prompt: 'The heater must be on below 20 degrees and off from 20 degrees up. This version leaves it on for ever. The functions `heater_on()` and `heater_off()` exist. Find the bug and repair it.',
      prelude: `
int heater;
void heater_on(void) { heater = 1; }
void heater_off(void) { heater = 0; }
`,
      starter: `void control(int temperature) {
  int cold = 0;
  if (temperature < 20) cold = 1;
  if (cold = 1) heater_on();
  else          heater_off();
}
`,
      tests: [
        { text: '15 degrees: on.', setup: 'control(15);', call: 'heater', expect: 1 },
        { text: '25 degrees: off.', setup: 'heater = 1;\ncontrol(25);', call: 'heater', expect: 0 },
        { text: 'Exactly 20 degrees: off.', setup: 'heater = 1;\ncontrol(20);', call: 'heater', expect: 0 },
      ],
      solution: `void control(int temperature) {
  if (temperature < 20) heater_on();
  else                  heater_off();
}
`,
      hint: 'Follow the value of `cold` line by line for 25 degrees.',
      why: '`cold = 1` stores 1, and the value of that expression is 1, which counts as true. A comparison is `==`. The extra variable is not needed at all: the comparison can stand directly in the `if`. The compiler option `-Wall` warns about this mistake.',
    },
    {
      id: 'battery-bars',
      kind: 'code',
      prompt: 'A battery symbol shows 0 to 3 bars: 3 bars from 3900 mV, 2 bars from 3700 mV, 1 bar from 3500 mV, otherwise 0. A full battery shows only 1 bar. Repair the function.',
      starter: `int bars(int mv) {
  if (mv >= 3500)      return 1;
  else if (mv >= 3700) return 2;
  else if (mv >= 3900) return 3;
  else                 return 0;
}
`,
      tests: [
        { text: 'Full battery.', call: 'bars(4150)', expect: 3 },
        { text: 'Exactly on the highest limit.', call: 'bars(3900)', expect: 3 },
        { text: 'Exactly on the middle limit.', call: 'bars(3700)', expect: 2 },
        { text: 'Just below the middle limit.', call: 'bars(3699)', expect: 1 },
        { text: 'Exactly on the lowest limit.', call: 'bars(3500)', expect: 1 },
        { text: 'Empty.', call: 'bars(3300)', expect: 0 },
      ],
      solution: `int bars(int mv) {
  if (mv >= 3900) return 3;
  if (mv >= 3700) return 2;
  if (mv >= 3500) return 1;
  return 0;
}
`,
      hint: 'Which line answers first for 4150?',
      why: 'The conditions are tested from top to bottom and the first true one wins. 4150 is also above 3500, so the first line caught everything. Test the strictest condition first. After a `return` the function has ended, so `else` is not needed.',
    },
    {
      id: 'supply-in-range',
      kind: 'code',
      prompt: 'A 5 V supply is good from 4750 mV to 5250 mV, both limits included. Write `supply_ok`. Its result has the type `bool`, which knows only two values: `true` (1) and `false` (0). Two conditions are joined with `&&`, which means "and".',
      starter: `bool supply_ok(int mv) {
  return true;
}
`,
      tests: [
        { text: 'A good supply.', call: 'supply_ok(5000)', expect: 1 },
        { text: 'Exactly on the lower limit.', call: 'supply_ok(4750)', expect: 1 },
        { text: 'Exactly on the upper limit.', call: 'supply_ok(5250)', expect: 1 },
        { text: 'Too low.', call: 'supply_ok(4749)', expect: 0 },
        { text: 'Too high.', call: 'supply_ok(5251)', expect: 0 },
      ],
      solution: `bool supply_ok(int mv) {
  return mv >= 4750 && mv <= 5250;
}
`,
      hint: 'Say it in words first: at least the lower limit, and at most the upper limit. Each half is a complete comparison with `mv` in it.',
      why: 'A comparison has a value itself, true or false, so it can stand directly behind `return`. The short form `4750 <= mv <= 5250` compiles but is wrong: C compares first `4750 <= mv`, gets 0 or 1, and that is always below 5250. Outside this page and Arduino, `bool` often needs `#include <stdbool.h>`.',
    },
    numeric({
      id: 'trace-loop',
      vars: { x: [37, 100, 200, 1000] },
      prompt: (v) => `Run this code on paper. What is \`n\` at the end?

\`\`\`c
int x = ${v.x};
int n = 0;
while (x > 1) {
  x = x / 2;
  n = n + 1;
}
\`\`\``,
      hint: 'Make a table with a column for `x` and one for `n`. The division drops the fraction.',
      answer: (v) => Math.floor(Math.log2(v.x)),
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const steps = [v.x]
        while (steps.at(-1)! > 1) steps.push(Math.floor(steps.at(-1)! / 2))
        return `x goes ${steps.join(' → ')}. That is **${steps.length - 1}** steps, so n = ${steps.length - 1}. The loop finds the position of the highest bit that is 1.`
      },
    }),
    {
      id: 'blink-times',
      kind: 'code',
      prompt: 'Many devices report an error by blinking a number. Write `blink(times)`: each blink is LED on, wait 200 ms, LED off, wait 300 ms. You can call `led_on()`, `led_off()` and `wait_ms(n)`.',
      prelude: `
int led, blinks, elapsed, lit;
void led_on(void) { if (!led) blinks++; led = 1; }
void led_off(void) { led = 0; }
void wait_ms(int n) { elapsed += n; if (led) lit += n; }
`,
      starter: `void blink(int times) {
  led_on();
  wait_ms(200);
}
`,
      tests: [
        { text: 'Three blinks.', setup: 'blink(3);', call: 'blinks', expect: 3 },
        { text: 'Three blinks take 1500 ms.', setup: 'blink(3);', call: 'elapsed', expect: 1500 },
        { text: 'In this time the LED is lit for 3 × 200 ms.', setup: 'blink(3);', call: 'lit', expect: 600 },
        { text: 'The LED is off at the end.', setup: 'blink(2);', call: 'led', expect: 0 },
        { text: 'Zero blinks do nothing.', setup: 'blink(0);', call: 'elapsed', expect: 0 },
      ],
      solution: `void blink(int times) {
  for (int i = 0; i < times; i++) {
    led_on();
    wait_ms(200);
    led_off();
    wait_ms(300);
  }
}
`,
      hint: 'The four lines of one blink belong inside the braces of a `for` loop.',
      why: 'With `i = 0` and `i < times` the body runs exactly `times` times, and not at all for 0. With `i <= times` it would run once too often.',
    },
    numeric({
      id: 'byte-wrap',
      vars: { x: [180, 200, 230, 250], y: [77, 90, 100, 120] },
      reps: 3,
      prompt: (v) => `What value does \`level\` hold after these lines?

\`\`\`c
uint8_t level = ${v.x};
level = level + ${v.y};
\`\`\``,
      hint: 'How many different values fit in 8 bits?',
      answer: (v) => (v.x + v.y) % 256,
      unit: '',
      tolerance: 0,
      solution: (v) => `The sum is ${v.x + v.y}, but a \`uint8_t\` keeps only the lowest 8 bits: ${v.x + v.y} − 256 = **${v.x + v.y - 256}**. A motor at high speed would suddenly slow down. Check before you add: \`if (level > 255 - ${v.y}) level = 255;\`.`,
    }),
    {
      id: 'saturating-add',
      kind: 'code',
      prompt: 'A volume knob must stop at 255. Instead, the sound jumps from loud to silent. Repair `louder`, and keep the types of the parameters.',
      starter: `uint8_t louder(uint8_t level, uint8_t step) {
  level = level + step;
  if (level > 255) level = 255;
  return level;
}
`,
      tests: [
        { text: 'Normal step.', call: 'louder(200, 20)', expect: 220 },
        { text: 'It just fits.', call: 'louder(250, 5)', expect: 255 },
        { text: 'It stops at the top.', call: 'louder(250, 10)', expect: 255 },
        { text: 'The largest step.', call: 'louder(255, 255)', expect: 255 },
      ],
      solution: `uint8_t louder(uint8_t level, uint8_t step) {
  if (level > 255 - step) return 255;
  return level + step;
}
`,
      hint: 'Can a `uint8_t` ever be larger than 255? Then when must you check?',
      why: 'After the line `level = level + step` the high bits are gone, so the check comes too late and is never true. Check before you store, or add in a wider variable: `uint16_t sum = level + step;`.',
    },
    {
      id: 'percent',
      kind: 'code',
      prompt: 'A battery reading goes from 0 (empty) to 1023 (full). `percent` must return 0 to 100, without the fraction. It returns 0 for almost every reading. Repair it, and test it up to the top of the range.',
      starter: `uint8_t percent(uint16_t raw) {
  return raw / 1023 * 100;
}
`,
      tests: [
        { text: 'Half.', call: 'percent(512)', expect: 50 },
        { text: 'A quarter.', call: 'percent(256)', expect: 25 },
        { text: 'Three quarters.', call: 'percent(768)', expect: 75 },
        { text: 'Full.', call: 'percent(1023)', expect: 100 },
      ],
      solution: `uint8_t percent(uint16_t raw) {
  return raw * 100UL / 1023;
}
`,
      hint: 'There are two traps, one behind the other: the order of the operations, and the largest product.',
      why: '`raw / 1023` is 0 until the battery is full, so multiply first. But 768 × 100 = 76 800 does not fit in 16 bits. `100UL` is an unsigned 32-bit number, and that makes the whole product 32 bits wide.',
    },
    {
      id: 'minutes-to-ms',
      kind: 'code',
      prompt: 'This function works on an STM32, where `int` has 32 bits. On an Arduino Uno, where `int` has 16 bits, a wait of one minute lasts for seven weeks. This page counts like the Uno. Repair it so that it works on both.',
      starter: `uint32_t to_ms(uint8_t minutes) {
  uint32_t ms = minutes * 60 * 1000;
  return ms;
}
`,
      tests: [
        { text: 'One minute.', call: 'to_ms(1)', expect: 60000 },
        { text: 'Five minutes.', call: 'to_ms(5)', expect: 300000 },
        { text: 'The longest time.', call: 'to_ms(255)', expect: 15300000 },
      ],
      solution: `uint32_t to_ms(uint8_t minutes) {
  return minutes * 60UL * 1000;
}
`,
      hint: 'In which type is the multiplication done? The type of `ms` does not matter for that.',
      why: 'The product is calculated as `int` and stored afterwards. Here 60 000 became −5536, and as a `uint32_t` that is more than 4 billion. A larger variable on the left does not repair a result that is already wrong. One operand of 32 bits is enough, if it comes early in the chain: `minutes * 60UL` is 32 bits wide, and so is everything after it.',
    },
    {
      id: 'smallest-type',
      kind: 'match',
      prompt: 'Memory is small. Match each quantity with the **smallest** type that always holds it.',
      pairs: [
        ['Duty cycle, 0 to 100 %', '`uint8_t`'],
        ['Outdoor temperature in whole degrees, −40 to 60', '`int8_t`'],
        ['Reading of a 12-bit converter, 0 to 4095', '`uint16_t`'],
        ['Position of a slide, −20 000 to 20 000 steps', '`int16_t`'],
        ['Milliseconds since the start, for some weeks', '`uint32_t`'],
        ['Position of a long axis, −2 000 000 to 2 000 000 steps', '`int32_t`'],
      ],
      why: 'First ask if it can be negative, then look at the largest value. 8 bits hold 0 to 255 or −128 to 127, 16 bits hold 0 to 65 535 or −32 768 to 32 767. A day has 86.4 million milliseconds, so 16 bits are full after 65 seconds.',
    },
    {
      id: 'add-currents',
      kind: 'code',
      prompt: 'An **array** is a row of variables with one name and one type. `int current[4]` makes four of them: the first is `current[0]`, the last is `current[3]`. Here each one is the current of one output in milliamperes. Write `total_ma`: it adds all four with a loop.',
      starter: `int current[4] = {120, 45, 300, 80};

int total_ma(void) {
  int sum = 0;
  // go through the array and add each element to sum
  return sum;
}
`,
      tests: [
        { text: 'The four start values.', call: 'total_ma()', expect: 545 },
        { text: 'Every element counts.', setup: 'current[0] = 1;\ncurrent[1] = 20;\ncurrent[2] = 300;\ncurrent[3] = 4000;', call: 'total_ma()', expect: 4321 },
        { text: 'A second call gives the same result.', setup: 'total_ma();', call: 'total_ma()', expect: 545 },
      ],
      solution: `int current[4] = {120, 45, 300, 80};

int total_ma(void) {
  int sum = 0;
  for (int i = 0; i < 4; i++) {
    sum = sum + current[i];
  }
  return sum;
}
`,
      hint: 'The number in the brackets may be a variable: `current[i]`. Which values must `i` have, one after the other?',
      why: '`i` runs through 0, 1, 2 and 3, and `current[i]` is another element each time. With `i <= 4` the loop would read a fifth element that does not exist. For 100 outputs only the size and the limit of the loop change.',
    },
    {
      id: 'hottest',
      kind: 'code',
      prompt: '`hottest` gets an array of `n` temperatures and must return the highest one. `const int16_t *t` is how a function receives an array that it only reads; you use it as `t[i]`. There are two bugs.',
      starter: `int16_t hottest(const int16_t *t, int n) {
  int16_t max = 0;
  for (int i = 0; i <= n; i++) {
    if (t[i] > max) max = t[i];
  }
  return max;
}
`,
      tests: [
        { text: 'The highest is in the middle.', setup: 'int16_t t[4] = {12, 31, 8, 19};', call: 'hottest(t, 4)', expect: 31 },
        { text: 'The highest is the last one.', setup: 'int16_t t[3] = {5, 6, 40};', call: 'hottest(t, 3)', expect: 40 },
        { text: 'A freezer: all below zero.', setup: 'int16_t t[3] = {-22, -18, -25};', call: 'hottest(t, 3)', expect: -18 },
        { text: 'Only one reading.', setup: 'int16_t t[1] = {-7};', call: 'hottest(t, 1)', expect: -7 },
      ],
      solution: `int16_t hottest(const int16_t *t, int n) {
  int16_t max = t[0];
  for (int i = 1; i < n; i++) {
    if (t[i] > max) max = t[i];
  }
  return max;
}
`,
      hint: 'What is the last index of an array with 4 elements? And where does the first value of `max` come from?',
      why: 'The last index is `n - 1`. A real chip would read whatever is stored behind the array, without any message. And `max = 0` is a temperature that nobody measured. Start with the first element.',
    },
    {
      id: 'history-push',
      kind: 'code',
      prompt: 'The array `history` keeps the last 4 readings, the newest at index 0. `push` must move the old ones one place up and store the new one. Now the places 1, 2 and 3 all get the same value. Repair it.',
      starter: `int16_t history[4];

void push(int16_t value) {
  for (int i = 1; i < 4; i++) {
    history[i] = history[i - 1];
  }
  history[0] = value;
}
`,
      tests: [
        { text: 'The newest is at 0.', setup: 'push(10); push(20); push(30);', call: 'history[0]', expect: 30 },
        { text: 'The one before is at 1.', setup: 'push(10); push(20); push(30);', call: 'history[1]', expect: 20 },
        { text: 'The first one has moved to 2.', setup: 'push(10); push(20); push(30);', call: 'history[2]', expect: 10 },
        { text: 'After five readings the oldest is dropped.', setup: 'push(10); push(20); push(30); push(40); push(50);', call: 'history[3]', expect: 20 },
      ],
      solution: `int16_t history[4];

void push(int16_t value) {
  for (int i = 3; i > 0; i--) {
    history[i] = history[i - 1];
  }
  history[0] = value;
}
`,
      hint: 'Do the loop on paper with 1, 2, 3, 4 in the array. Which value is overwritten before it was copied?',
      why: 'Going up, index 1 is overwritten first and then copied again and again. Going down, each value moves before its old place is needed. This decides many loops that copy inside one array.',
    },
    numeric({
      id: 'pointer-trace',
      vars: { a: [3, 5, 8, 12], b: [4, 7, 10] },
      prompt: (v) => `Follow the pointer. What is \`a + b\` after these lines?

\`\`\`c
int a = ${v.a};
int b = ${v.b};
int *p = &a;
*p = *p + b;
p = &b;
*p = *p * 2;
\`\`\``,
      hint: 'Draw two boxes for `a` and `b`, and an arrow for `p`. Only one line moves the arrow after it is made.',
      answer: (v) => v.a + 3 * v.b,
      unit: '',
      tolerance: 0,
      solution: (v) => `\`p\` points to \`a\`, so \`*p = *p + b\` makes a = ${v.a} + ${v.b} = ${v.a + v.b}. Then \`p = &b\` moves the arrow and changes no value. \`*p = *p * 2\` makes b = ${2 * v.b}. The sum is ${v.a + v.b} + ${2 * v.b} = **${v.a + 3 * v.b}**.`,
    }),
    {
      id: 'swap-by-address',
      kind: 'code',
      prompt: 'After `swap(x, y)` both variables still have their old values. Change the function so that the call `swap(&x, &y)` really exchanges them.',
      starter: `void swap(int a, int b) {
  int t = a;
  a = b;
  b = t;
}
`,
      tests: [
        { text: '`x` gets the value of `y`.', setup: 'int x = 3, y = 8;\nswap(&x, &y);', call: 'x', expect: 8 },
        { text: '`y` gets the value of `x`.', setup: 'int x = 3, y = 8;\nswap(&x, &y);', call: 'y', expect: 3 },
        { text: 'Two swaps change nothing.', setup: 'int x = 3, y = 8;\nswap(&x, &y);\nswap(&x, &y);', call: 'x', expect: 3 },
      ],
      solution: `void swap(int *a, int *b) {
  int t = *a;
  *a = *b;
  *b = t;
}
`,
      hint: 'The function now gets two addresses. How do you write "the value at this address"?',
      why: 'A function works on copies of its arguments. Copies of two addresses are fine, because they still lead to the original variables. Without the stars you would exchange the two addresses, and again only the copies.',
    },
    {
      id: 'split-time',
      kind: 'code',
      prompt: 'A function returns only one value, but it can write more through pointers. Write `split_time`: it turns seconds into minutes and seconds for a display with 4 digits. Return `true`. For more than 99 min 59 s, return `false` and write nothing. The rest of a division is `%`.',
      starter: `bool split_time(uint16_t total, uint8_t *min, uint8_t *sec) {
  return true;
}
`,
      tests: [
        { text: '125 s: minutes.', setup: 'uint8_t m = 0, s = 0;\nsplit_time(125, &m, &s);', call: 'm', expect: 2 },
        { text: '125 s: seconds.', setup: 'uint8_t m = 0, s = 0;\nsplit_time(125, &m, &s);', call: 's', expect: 5 },
        { text: 'The largest time that fits.', setup: 'uint8_t m = 0, s = 0;', call: 'split_time(5999, &m, &s)', expect: 1 },
        { text: 'One second more is refused.', setup: 'uint8_t m = 7, s = 7;', call: 'split_time(6000, &m, &s)', expect: 0 },
        { text: 'After a refusal both old values are still there.', setup: 'uint8_t m = 7, s = 7;\nsplit_time(6000, &m, &s);', call: 'm == 7 && s == 7', expect: 1 },
      ],
      solution: `bool split_time(uint16_t total, uint8_t *min, uint8_t *sec) {
  if (total > 5999) return false;
  *min = total / 60;
  *sec = total % 60;
  return true;
}
`,
      hint: 'Check first, then write. `125 / 60` and `125 % 60` give the two parts.',
      why: 'Firmware does this everywhere: the return value says if it worked, and the results go through pointers. The caller can then write `if (!split_time(...)) show_error();`.',
    },
    {
      id: 'min-max-struct',
      kind: 'code',
      prompt: 'A `struct` keeps values together that belong together. For a struct `r` you write `r.min`; for a pointer `r` to a struct you write `r->min`. Write `range_add`: it makes the range wider when `x` lies outside.',
      starter: `typedef struct {
  int16_t min;
  int16_t max;
} Range;

void range_add(Range *r, int16_t x) {
}
`,
      tests: [
        { text: 'A new maximum.', setup: 'Range r = {20, 24};\nrange_add(&r, 31);', call: 'r.max', expect: 31 },
        { text: 'The minimum did not move.', setup: 'Range r = {20, 24};\nrange_add(&r, 31);', call: 'r.min', expect: 20 },
        { text: 'A new minimum below zero.', setup: 'Range r = {20, 24};\nrange_add(&r, -5);', call: 'r.min', expect: -5 },
        { text: 'A value inside changes nothing.', setup: 'Range r = {20, 24};\nrange_add(&r, 22);', call: 'r.max - r.min', expect: 4 },
      ],
      solution: `typedef struct {
  int16_t min;
  int16_t max;
} Range;

void range_add(Range *r, int16_t x) {
  if (x < r->min) r->min = x;
  if (x > r->max) r->max = x;
}
`,
      hint: 'Two separate `if` lines are enough. Write through the pointer with `->`.',
      why: '`r->min` is short for `(*r).min`. The function changes the struct of the caller, because it got its address. You will see the same arrow in all STM32 code: `GPIOA->ODR` is a struct placed on the hardware registers.',
    },
    {
      id: 'missing-break',
      kind: 'code',
      prompt: 'A `switch` jumps to the `case` with the right value. An `enum` gives names to the numbers 0, 1, 2. This function should return the duty cycle of a fan: 0 for STOP, 40 for SLOW, 100 for FAST. For every other value the fan must run at 100, because that is safe. Now it always runs at full speed. Repair it.',
      starter: `enum { STOP, SLOW, FAST };

uint8_t fan_duty(uint8_t mode) {
  uint8_t duty;
  switch (mode) {
    case STOP: duty = 0;
    case SLOW: duty = 40;
    case FAST: duty = 100;
  }
  return duty;
}
`,
      tests: [
        { text: 'STOP.', call: 'fan_duty(STOP)', expect: 0 },
        { text: 'SLOW.', call: 'fan_duty(SLOW)', expect: 40 },
        { text: 'FAST.', call: 'fan_duty(FAST)', expect: 100 },
        { text: 'A value that does not exist.', call: 'fan_duty(7)', expect: 100 },
      ],
      solution: `enum { STOP, SLOW, FAST };

uint8_t fan_duty(uint8_t mode) {
  switch (mode) {
    case STOP: return 0;
    case SLOW: return 40;
    default:   return 100;
  }
}
`,
      hint: 'A `case` is only a place to jump to. What stops the program from running on into the next one? And where does it go for 7?',
      why: 'Without `break` (or `return`) the program falls through into the next case, so the last line always won. `default` catches all other values; without it, `duty` would hold a random number. You will write most state machines in C with `switch` and `enum`.',
    },
    {
      id: 'every-fourth',
      kind: 'code',
      prompt: 'A task runs every 25 ms, but its display should be updated only every 100 ms. Write `time_for_display()`: it returns `true` on every fourth call, so on calls 4, 8, 12. A local variable with `static` in front keeps its value between the calls.',
      starter: `bool time_for_display(void) {
  int calls = 0;
  calls++;
  return calls == 4;
}
`,
      tests: [
        { text: 'The third call: no.', setup: 'time_for_display();\ntime_for_display();', call: 'time_for_display()', expect: 0 },
        { text: 'The fourth call: yes.', setup: 'for (int i = 0; i < 3; i++) time_for_display();', call: 'time_for_display()', expect: 1 },
        { text: '100 calls give 25 updates.', setup: 'int n = 0;\nfor (int i = 0; i < 100; i++) if (time_for_display()) n++;', call: 'n', expect: 25 },
      ],
      solution: `bool time_for_display(void) {
  static uint8_t calls = 0;
  calls++;
  if (calls < 4) return false;
  calls = 0;
  return true;
}
`,
      hint: 'When does an ordinary local variable get its first value? And what must happen to the counter after the fourth call?',
      why: 'An ordinary local variable is made new in every call, so it was always 1. The first value of a `static` variable is set only once, before the program starts. It is like a global variable that only this function can see.',
    },
    {
      id: 'never-low',
      kind: 'code',
      prompt: 'This check should stop a drill before its battery is damaged. It never reports a low battery. The logic looks right. Find out why it fails, and repair it.',
      starter: `bool too_low(uint16_t battery_mv, uint16_t limit_mv) {
  return battery_mv - limit_mv < 0;
}
`,
      tests: [
        { text: 'Good battery.', call: 'too_low(3800, 3200)', expect: 0 },
        { text: 'Low battery.', call: 'too_low(3100, 3200)', expect: 1 },
        { text: 'Exactly at the limit is still allowed.', call: 'too_low(3200, 3200)', expect: 0 },
        { text: 'A large battery pack.', call: 'too_low(36000, 40000)', expect: 1 },
        { text: 'A full pack, far above its limit.', call: 'too_low(58000, 20000)', expect: 0 },
      ],
      solution: `bool too_low(uint16_t battery_mv, uint16_t limit_mv) {
  return battery_mv < limit_mv;
}
`,
      hint: 'What is 3100 − 3200 when the result has no sign?',
      why: 'On this chip the difference of two `uint16_t` is unsigned: 3100 − 3200 becomes 65 436, and an unsigned number is never below 0. Compare the two values directly. On an STM32 the same line works, because there they become a 32-bit `int` first. This is why code must be tested on its target.',
    },
    numeric({
      id: 'samples-that-fit',
      vars: { bits: [8, 10, 12], max: [32767, 65535, 4294967295] },
      prompt: (v) => `To get a quiet reading you add many readings of a ${v.bits}-bit converter (0 to ${2 ** v.bits - 1}) and divide once at the end. The sum is kept in ${v.max === 32767 ? 'an `int16_t`' : v.max === 65535 ? 'a `uint16_t`' : 'a `uint32_t`'}. How many readings can you add without any risk of overflow?`,
      hint: 'Assume that every reading is the largest possible one.',
      answer: (v) => Math.floor(v.max / (2 ** v.bits - 1)),
      unit: '',
      tolerance: 0,
      solution: (v) => `The largest value of the sum is ${v.max}. ${v.max} / ${2 ** v.bits - 1} = ${Number((v.max / (2 ** v.bits - 1)).toFixed(2))}, so **${Math.floor(v.max / (2 ** v.bits - 1))}** readings always fit. The fault would not show on your bench if the voltage there is low. It shows at the customer, when the voltage is high.`,
    }),
    {
      id: 'only-first-value',
      kind: 'choice',
      prompt: `On an Arduino Uno this sum contains only the first of the 10 readings. The array is filled correctly. Why?

\`\`\`c
int16_t sum(const int16_t *x) {
  int16_t s = 0;
  for (int i = 0; i < sizeof(x) / sizeof(x[0]); i++) s += x[i];
  return s;
}
\`\`\``,
      hint: '`sizeof` gives a size in bytes. What exactly is `x` inside the function?',
      options: [
        { text: '`x` is a pointer of 2 bytes, so the loop runs only once', correct: true, why: 'A function does not receive the array, only the address of its first element. `sizeof(x)` is the size of an address: 2 / 2 = 1. Give the length as a second parameter.' },
        { text: '`const` protects the array, so the loop may not read it', why: '`const` forbids writing. Reading is allowed, and the first element was read without a problem.' },
        { text: '`s += x[i]` overwrites the sum, so only one value stays', why: '`+=` adds. If the sum were overwritten, you would see the last value and not the first.' },
        { text: '`sizeof(x)` counts elements, so the division is too much', why: '`sizeof` always counts bytes. For a real array the division is exactly right, for example in the function where the array was declared.' },
      ],
    },
    {
      id: 'read-number',
      kind: 'code',
      prompt: "Text is an array of `char`. Each letter is stored as a number, and a 0 byte marks the end. The digits '0' to '9' have the codes 48 to 57, so `s[i] - '0'` is the value of a digit. Write `read_number`: it turns the digits at the start of the text into a number and stops at the first character that is not a digit.",
      starter: `uint16_t read_number(const char *s) {
  uint16_t n = 0;
  return n;
}
`,
      tests: [
        { text: 'One digit.', call: 'read_number("7")', expect: 7 },
        { text: 'Three digits.', call: 'read_number("150")', expect: 150 },
        { text: 'It stops at a letter, also when more digits follow.', call: 'read_number("42x17")', expect: 42 },
        { text: 'Zeros in front.', call: 'read_number("0090")', expect: 90 },
        { text: 'Empty text.', call: 'read_number("")', expect: 0 },
      ],
      solution: `uint16_t read_number(const char *s) {
  uint16_t n = 0;
  for (int i = 0; s[i] >= '0' && s[i] <= '9'; i++) {
    n = n * 10 + (s[i] - '0');
  }
  return n;
}
`,
      hint: 'After "15" you have 15. A 0 follows. What do you do with the 15 so that 150 comes out?',
      why: 'Each new digit moves the old ones one place to the left, which is a multiplication by 10. The 0 byte at the end is not a digit, so the same condition also stops at the end of the text. In a product, a number that is too large must be refused as well.',
    },
    {
      id: 'three-functions',
      kind: 'build',
      prompt: 'Write three small functions of the kind you find in all firmware. Use [OnlineGDB](https://www.onlinegdb.com/) with the language set to C, or a compiler on your computer.',
      steps: [
        'Write `uint16_t to_mv(uint16_t raw)`. It converts a reading from 0 to 1023 into 0 to 3300 millivolts, with integers only.',
        'Write `int16_t average(const int16_t *x, int n)`. It adds `n` array elements in an `int32_t` and divides once at the end.',
        'Write `int count_ones(uint8_t b)`. It counts the bits that are 1, using a loop, `& 1` (is the lowest bit 1?) and `>> 1` (move all bits one place to the right).',
        'In `main`, print the results with `printf` for the inputs given in the answer below, but calculate them by hand first: raw 0, 512 and 1023; the array 10, 20, −3, 4; the byte `0xA5`.',
        'Now make the product 16 bits wide on purpose: `(uint16_t)(raw * 3300) / 1023`. Run it again.',
      ],
      checks: [
        { ask: 'What does `to_mv(512)` give in the correct version?', unit: '', min: 1650.5, max: 1651.5, low: 'If you got 0, you divided before you multiplied. If you got 50, the product is still 16 bits wide. If you got 1650, you divided by 1024 and not by 1023.', high: 'If you got 1652, you rounded up: an integer division drops the fraction. Otherwise check the numbers 3300 and 1023.' },
        { ask: 'What does `average` give for 10, 20, −3, 4?', unit: '', min: 6.5, max: 7.5, low: 'You left out an element, or you divided by a number larger than 4. The loop must run for i = 0, 1, 2 and 3.', high: 'If you got 8, you divided each element before you added it. If you got 9, the −3 was added as 3.' },
        { ask: 'What does `count_ones(0xA5)` give?', unit: '', min: 3.5, max: 4.5, low: 'The loop stops too early. It must look at all 8 bits, or run until the byte is 0.', high: 'If you got 8, you counted every pass of the loop and not only the bits that are 1.' },
        { ask: 'What does `to_mv(512)` give after you made the product 16 bits wide?', unit: '', min: 49.5, max: 50.5, low: 'The cast must be around the product: `(uint16_t)(raw * 3300) / 1023`.', high: 'If you still get 1651, the cast has no effect: put the brackets around `raw * 3300`, before the division.' },
      ],
      expect: '`to_mv` gives 0, 1651 and 3300. `average` gives 7 (31 / 4 without the fraction). `count_ones(0xA5)` gives 4. With the 16-bit product you get 50 and 32 instead of 1651 and 3300: this is what happens on a small microcontroller when you forget the wide type. If `to_mv` always gives 0, you divided before you multiplied.',
    },
    {
      id: 'ntc-table',
      kind: 'code',
      prompt: `Real work: a temperature sensor whose curve is not straight. Its reading falls when it gets warmer. The table holds the reading at 0, 20, 40, 60 and 80 degrees.

Write \`temperature\`. It returns **tenths of a degree**, so 25.3 degrees is 253. Between two points of the table, take a straight line. Above the first reading return 0, below the last one return 800. Use integers only.`,
      starter: `const uint16_t table[5] = {789, 569, 354, 204, 115};

int16_t temperature(uint16_t raw) {
  // 1. outside the table?
  // 2. between which two points does raw lie?
  // 3. how far is it from the first of the two?
  return 0;
}
`,
      tests: [
        { text: 'Exactly on a point of the table.', call: 'temperature(354)', expect: 400 },
        { text: 'Halfway between 0 and 20 degrees.', call: 'temperature(679)', expect: 100 },
        { text: 'Just before 20 degrees.', call: 'temperature(570)', expect: 199 },
        { text: 'In the last part.', call: 'temperature(159)', expect: 701 },
        { text: 'The last point.', call: 'temperature(115)', expect: 800 },
        { text: 'Hotter than the table.', call: 'temperature(40)', expect: 800 },
        { text: 'Colder than the table.', call: 'temperature(1000)', expect: 0 },
      ],
      solution: `const uint16_t table[5] = {789, 569, 354, 204, 115};

int16_t temperature(uint16_t raw) {
  if (raw >= table[0]) return 0;
  if (raw <= table[4]) return 800;
  int i = 0;
  while (raw < table[i + 1]) i++;
  uint32_t part = table[i] - raw;
  return i * 200 + part * 200 / (table[i] - table[i + 1]);
}
`,
      hint: 'Between two points the temperature rises by 200. The share of that is (upper reading − raw) / (upper reading − lower reading). Watch the size of the product.',
      why: 'A table with straight lines needs no logarithm and only a few bytes, so small controllers read most temperature sensors of this kind (NTC resistors) this way. The product reaches 200 × 219 = 43 800, which is too large for an `int` on this chip. The checks at the start also keep the index inside the table.',
    },
  ],
} satisfies Lesson

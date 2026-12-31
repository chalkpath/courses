import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const hex = (n: number) => '0x' + n.toString(16).toUpperCase().padStart(2, '0')
const bits = (n: number) => n.toString(2).padStart(8, '0')

const avr = `
#define DDRB  (*(volatile uint8_t *)0x24)
#define PORTB (*(volatile uint8_t *)0x25)
`

export default {
  id: 'registers',
  title: 'Registers, bits and the datasheet',
  goal: 'After this you can find a register in the datasheet, and set or clear the right bits without disturbing the others.',
  videos: [
    { id: 'igIjGxF2J-w', focus: 'What AND, OR, XOR, NOT and shifts do to the bits of a number.' },
    { id: 'F9742wnBWRc', focus: 'The C patterns that set, clear and toggle one bit.' },
    { id: 'tBq3sO1Z-7o', focus: 'How the Arduino functions are replaced by direct writes to port registers.' },
    { id: 'W8REqKlGzDY', optional: true, focus: 'The same registers reached by their memory address, without any names.' },
    { id: 'V6ZF74eJDPc', optional: true, focus: 'Which document answers which question for an STM32: datasheet or reference manual.' },
  ],
  notes: `A **register** is a memory address connected to hardware. Writing to it changes pins, timers or serial ports. \`digitalWrite\` is only a friendly wrapper around such a write.

### Four patterns
A **mask** has a 1 at each bit you care about. \`1u << n\` is a mask for bit $n$.

\`\`\`c
REG |=  (1u << n);    // set bit n
REG &= ~(1u << n);    // clear bit n
REG ^=  (1u << n);    // toggle bit n
if (REG & (1u << n))  // test bit n
\`\`\`

For a field of several bits, clear it first, then write it:

\`\`\`c
REG = (REG & ~(3u << 10)) | (1u << 10);  // bits 11:10 = 01
\`\`\`

### Reading a register description
Look for four things: the **address**, the **reset value**, the **access type** (rw = read and write, r = read only, w1c = write 1 to clear), and the table with the meaning of each field.

On the ATmega328P each port has three registers. For port B: \`DDRB\` (direction, 1 = output), \`PORTB\` (output level), \`PINB\` (input level). Arduino pin 13 is bit 5 of port B.

### Common mistakes
- \`PORTB = (1 << 5)\` sets bit 5 **and clears the other seven**.
- Using \`|=\` to change a field that is not zero: old ones stay.
- On ARM chips each peripheral has a clock that is off after reset. Until you switch it on, writes have no effect.
- "Reserved" bits must keep their reset value.`,
  exercises: [
    numeric({
      id: 'clear-a-bit',
      vars: { x: [0xff, 0xb7, 0xf6, 0x7d], n: [2, 4, 5] },
      reps: 3,
      prompt: (v) => `\`CTRL\` holds ${hex(v.x)}. What does it hold after this line? Answer in decimal.

\`\`\`c
CTRL &= ~(1u << ${v.n});
\`\`\``,
      hint: 'Write the value in binary, and the bit number above each bit.',
      answer: (v) => v.x & ~(1 << v.n),
      unit: '',
      tolerance: 0,
      solution: (v) => `${hex(v.x)} is \`${bits(v.x)}\`. The mask \`1u << ${v.n}\` is \`${bits(1 << v.n)}\`; inverted it has a 0 only at bit ${v.n}. The AND clears that bit and keeps the rest: \`${bits(v.x & ~(1 << v.n))}\` = ${v.x} − ${1 << v.n} = **${v.x & ~(1 << v.n)}**.`,
    }),
    {
      id: 'four-patterns',
      kind: 'code',
      prompt: 'Write the four patterns yourself. Each function gets the address of a register and a bit number, and must leave the other seven bits alone. `test_bit` returns 1 or 0.',
      starter: `void set_bit(uint8_t *reg, uint8_t n) {
}

void clear_bit(uint8_t *reg, uint8_t n) {
}

void toggle_bit(uint8_t *reg, uint8_t n) {
}

uint8_t test_bit(const uint8_t *reg, uint8_t n) {
  return 0;
}
`,
      tests: [
        { text: 'Set bit 3.', setup: 'uint8_t r = 0x81;\nset_bit(&r, 3);', call: 'r', expect: 0x89 },
        { text: 'Setting a bit that is already 1 changes nothing.', setup: 'uint8_t r = 0x81;\nset_bit(&r, 7);', call: 'r', expect: 0x81 },
        { text: 'Clear bit 4.', setup: 'uint8_t r = 0xFF;\nclear_bit(&r, 4);', call: 'r', expect: 0xef },
        { text: 'Clearing a bit that is already 0 changes nothing.', setup: 'uint8_t r = 0x81;\nclear_bit(&r, 4);', call: 'r', expect: 0x81 },
        { text: 'Toggle bit 0, which was 1, and bit 6, which was 0.', setup: 'uint8_t r = 0x81;\ntoggle_bit(&r, 0);\ntoggle_bit(&r, 6);', call: 'r', expect: 0xc0 },
        { text: 'Test bit 6: the answer is 1, not 64.', setup: 'uint8_t r = 0x40;', call: 'test_bit(&r, 6)', expect: 1 },
        { text: 'Test bit 5 of the same register: it is 0.', setup: 'uint8_t r = 0x40;', call: 'test_bit(&r, 5)', expect: 0 },
      ],
      solution: `void set_bit(uint8_t *reg, uint8_t n) {
  *reg |= 1 << n;
}

void clear_bit(uint8_t *reg, uint8_t n) {
  *reg &= ~(1 << n);
}

void toggle_bit(uint8_t *reg, uint8_t n) {
  *reg ^= 1 << n;
}

uint8_t test_bit(const uint8_t *reg, uint8_t n) {
  return (*reg >> n) & 1;
}
`,
      hint: 'OR can only make ones, AND can only make zeros, XOR changes. `*reg` is the register itself.',
      why: 'All four start with the same mask, `1 << n`. For clearing, the mask is inverted: a 0 at the bit you want to clear and 1 everywhere else. In `test_bit`, the shift moves the bit to position 0 first, so the result is exactly 0 or 1.',
    },
    {
      id: 'operations',
      kind: 'match',
      prompt: 'Match each line of C with its effect on the 8-bit register `R`.',
      pairs: [
        ['`R |= 0x81;`', 'Bits 7 and 0 become 1, the others stay'],
        ['`R &= 0x81;`', 'Bits 6 to 1 become 0, the others stay'],
        ['`R &= ~0x81;`', 'Bits 7 and 0 become 0, the others stay'],
        ['`R ^= 0x81;`', 'Bits 7 and 0 change, the others stay'],
        ['`R = 0x81;`', 'All eight bits get a new value'],
      ],
      why: '`0x81` is `1000 0001`. OR can only add ones. AND keeps the bits where the mask is 1 and clears the rest, so clearing needs the inverted mask. XOR changes the bits where the mask is 1. A plain `=` always writes the whole register.',
    },
    {
      id: 'mask-by-hand',
      kind: 'grid',
      look: 'timing',
      prompt: 'You want to clear the bits 5 and 1 of `R` and set bit 3, with `R = (R & ~CLR) | SET;`. The columns are the bits 7 to 0. Draw the two masks and the new value of `R` (0 is low, 1 is high).',
      columns: ['7', '6', '5', '4', '3', '2', '1', '0'],
      rows: [
        { label: 'R', given: '10110110' },
        { label: 'CLR', answer: '00100010' },
        { label: 'SET', answer: '00001000' },
        { label: 'new R', answer: '10011100' },
      ],
      hint: 'A mask has a 1 at every bit that it talks about. CLR is inverted later, in the formula.',
      why: 'CLR is `0x22` and SET is `0x08`. `~CLR` has zeros only at the bits 5 and 1, so the AND keeps the other six. The OR then adds bit 3. Bits 7, 6, 4, 2 and 0 are the same as before, which is the point of the whole pattern.',
    },
    {
      id: 'relay-drops-out',
      kind: 'code',
      prompt: 'A relay hangs on bit 2 of `PORTB` and an LED on bit 5. Whenever the LED is switched, the relay changes too. Repair both functions.',
      prelude: avr,
      starter: `void led_on(void) {
  PORTB = (1 << 5);
}

void led_off(void) {
  PORTB = ~(1 << 5);
}
`,
      tests: [
        { text: 'LED on, relay stays on.', setup: 'PORTB = 0x04;\nled_on();', call: 'PORTB', expect: 0x24 },
        { text: 'LED off, relay stays off.', setup: 'PORTB = 0x20;\nled_off();', call: 'PORTB', expect: 0 },
        { text: 'LED off, all others stay on.', setup: 'PORTB = 0xFF;\nled_off();', call: 'PORTB', expect: 0xdf },
      ],
      solution: `void led_on(void) {
  PORTB |= (1 << 5);
}

void led_off(void) {
  PORTB &= ~(1 << 5);
}
`,
      hint: 'How many bits does a plain `=` write?',
      why: 'A plain assignment writes all eight bits. The first function switched the relay off, and the second one switched on everything except the LED. `|=` and `&=` read the register first and change only the bits of the mask.',
    },
    numeric({
      id: 'read-a-field',
      vars: { s: [0xb6, 0x5d, 0xe9, 0x9a], n: [2, 3, 4] },
      reps: 3,
      prompt: (v) => `The datasheet says: "Bits ${v.n + 2}:${v.n} of STATUS hold the error code." You read ${hex(v.s)}. What is the error code, in decimal?

\`\`\`c
code = (STATUS >> ${v.n}) & 0x07;
\`\`\``,
      hint: 'Write the byte in binary, throw away the lowest bits, and look at the last three.',
      answer: (v) => (v.s >> v.n) & 7,
      unit: '',
      tolerance: 0,
      solution: (v) => `${hex(v.s)} is \`${bits(v.s)}\`. Moved right by ${v.n} it is \`${(v.s >> v.n).toString(2)}\`. The mask \`111\` keeps the last three bits: \`${((v.s >> v.n) & 7).toString(2).padStart(3, '0')}\` = **${(v.s >> v.n) & 7}**.`,
    }),
    {
      id: 'port-setup',
      kind: 'code',
      prompt: `Set up port B of an ATmega328P with registers only, in \`init_pins\`:

- bits 5 and 2 are outputs and start LOW,
- bit 0 is an input with its internal pull-up on.

On this chip an input has its pull-up on when its bit in \`PORTB\` is 1. All other bits of \`DDRB\` and \`PORTB\` belong to somebody else and must not change.`,
      prelude: avr,
      starter: `void init_pins(void) {
}
`,
      tests: [
        { text: 'Bits 5 and 2 are outputs.', setup: 'init_pins();', call: 'DDRB & 0x24', expect: 0x24 },
        { text: 'Bit 0 becomes an input, bits 7 and 6 stay outputs.', setup: 'DDRB = 0xC1;\ninit_pins();', call: 'DDRB', expect: 0xe4 },
        { text: 'The pull-up of bit 0 is on.', setup: 'PORTB = 0x00;\ninit_pins();', call: 'PORTB', expect: 0x01 },
        { text: 'The two outputs start LOW, the others stay.', setup: 'PORTB = 0xFF;\ninit_pins();', call: 'PORTB', expect: 0xdb },
      ],
      solution: `void init_pins(void) {
  PORTB = (PORTB & ~((1 << 5) | (1 << 2))) | (1 << 0);
  DDRB  = (DDRB & ~(1 << 0)) | (1 << 5) | (1 << 2);
}
`,
      hint: 'You need four small steps: set two bits and clear one in one register, clear two and set one in the other.',
      why: 'The level is written before the direction. If you make the pin an output first, it can drive a wrong level for a moment, and a relay or a motor driver would react to that.',
    },
    {
      id: 'dead-writes',
      kind: 'choice',
      prompt: 'In the debugger you step over a line that writes a timer register of an STM32. The register still reads 0. You type a value by hand in the register window, and it goes back to 0. What do you check first?',
      options: [
        { text: 'If the clock of that timer is enabled in the RCC registers', correct: true, why: 'Without its clock the peripheral does not react: writes are lost and reads usually give 0. RCC (reset and clock control) holds the enable bit of each peripheral.' },
        { text: 'If the variable for the register was declared `volatile`', why: 'A missing `volatile` can make the compiler skip a write. It cannot stop the debugger from writing the register by hand.' },
        { text: 'If the interrupt of that timer is enabled in the NVIC', why: 'The interrupt controller decides if the CPU reacts to the timer. It has no influence on register writes.' },
        { text: 'If the flash memory of the chip is locked or damaged', why: 'The registers of a peripheral are not in flash. The program is running, so the flash works.' },
      ],
    },
    {
      id: 'mask-for-pin-20',
      kind: 'code',
      prompt: 'This function makes a mask for a 32-bit register. It works for small bit numbers. Repair it for all numbers from 0 to 31. On this page `int` has 16 bits, as on the Uno.',
      starter: `uint32_t mask(uint8_t n) {
  return 1 << n;
}
`,
      tests: [
        { text: 'Bit 3.', call: 'mask(3)', expect: 8 },
        { text: 'Bit 15.', call: 'mask(15)', expect: 0x8000 },
        { text: 'Bit 20.', call: 'mask(20)', expect: 0x100000 },
        { text: 'Bit 31.', call: 'mask(31)', expect: 0x80000000 },
      ],
      solution: `uint32_t mask(uint8_t n) {
  return 1UL << n;
}
`,
      hint: 'What type does the number `1` have, and how many bits?',
      why: 'The shift happens in the type of the 1, before the result becomes a `uint32_t`. In a 16-bit `int`, bit 20 falls out, and bit 15 is the sign, which then fills all the upper bits. `1UL` has 32 bits on every chip. On an STM32 `1u` is enough, because `int` has 32 bits there.',
    },
    {
      id: 'moder-output',
      kind: 'code',
      prompt: 'On an STM32, `MODER` has two bits per pin: 00 input, 01 output, 10 alternate function, 11 analog. Pin n uses the bits 2n + 1 and 2n. The function works on a new chip, where the bits are 00, but not on a chip where they are 11 after reset. Repair it. The struct `GPIO_TypeDef` exists. Write `UL` behind constants, because `int` has 16 bits on this page.',
      prelude: `
typedef struct { uint32_t MODER; } GPIO_TypeDef;
GPIO_TypeDef gpioa;
`,
      starter: `void make_output(GPIO_TypeDef *port, uint8_t pin) {
  port->MODER |= 1UL << pin;
}
`,
      tests: [
        { text: 'Pin 5, all bits were 0.', setup: 'make_output(&gpioa, 5);', call: 'gpioa.MODER', expect: 0x400 },
        { text: 'Pin 5, all bits were 1.', setup: 'gpioa.MODER = 0xFFFFFFFF;\nmake_output(&gpioa, 5);', call: 'gpioa.MODER', expect: 0xfffff7ff },
        { text: 'Pin 13 was an alternate function.', setup: 'gpioa.MODER = 0xA8000000;\nmake_output(&gpioa, 13);', call: 'gpioa.MODER', expect: 0xa4000000 },
        { text: 'Pin 0, all bits were 1.', setup: 'gpioa.MODER = 0xFFFFFFFF;\nmake_output(&gpioa, 0);', call: 'gpioa.MODER', expect: 0xfffffffd },
      ],
      solution: `void make_output(GPIO_TypeDef *port, uint8_t pin) {
  uint8_t pos = 2 * pin;
  port->MODER = (port->MODER & ~(3UL << pos)) | (1UL << pos);
}
`,
      hint: 'There are two faults: the position of the field, and what an OR does to a field that holds 11.',
      why: '11 OR 01 is still 11. A field must be cleared before it is written, with a mask as wide as the field: `3UL << pos`. The new value goes in with one single write, so the pin never passes through a wrong mode. By the way, pins 13 and 14 of port A carry the debugger. Only change them if you no longer need it.',
    },
    {
      id: 'write-field',
      kind: 'code',
      prompt: 'Now the general tool. `write_field` returns the register value `reg` with a new `value` in the field that starts at bit `pos` and is `width` bits wide (1 to 16). If `value` is too large for the field, it must not damage the neighbours: use only its lowest bits.',
      starter: `uint32_t write_field(uint32_t reg, uint8_t pos, uint8_t width, uint32_t value) {
  return reg | (value << pos);
}
`,
      tests: [
        { text: 'Into an empty register.', call: 'write_field(0, 4, 3, 5)', expect: 0x50 },
        { text: 'Over an old value.', call: 'write_field(0xFFFF, 4, 4, 0)', expect: 0xff0f },
        { text: 'The neighbours stay.', call: 'write_field(0x1234, 8, 4, 0xA)', expect: 0x1a34 },
        { text: 'A value that is too large.', call: 'write_field(0, 0, 2, 7)', expect: 3 },
        { text: 'High up in the register.', call: 'write_field(0, 28, 4, 9)', expect: 0x90000000 },
        { text: 'The widest field, 16 bits, between bits that are 1.', call: 'write_field(0xFFFFFFFF, 8, 16, 0x1234)', expect: 0xff1234ff },
      ],
      solution: `uint32_t write_field(uint32_t reg, uint8_t pos, uint8_t width, uint32_t value) {
  uint32_t mask = ((1UL << width) - 1) << pos;
  return (reg & ~mask) | ((value << pos) & mask);
}
`,
      hint: '`1UL << width` has a single 1 just above the field. What happens to it when you subtract 1?',
      why: '(1 << 3) − 1 is binary 111, a mask with three ones. The same mask clears the old field and cuts the new value, so nothing outside the field can change. Chip makers ship macros that do exactly this.',
    },
    {
      id: 'wake-a-peripheral',
      kind: 'order',
      prompt: 'You use a part of an STM32 for the first time, for example its converter for voltages. Put the steps in order.',
      steps: [
        'Find in the reference manual on which bus it sits and which bit enables its clock',
        'Enable its clock in the RCC registers',
        'Write its settings while it is still switched off',
        'Set its own enable bit',
        'Wait until its ready flag is 1',
        'Start the first job',
      ],
      why: 'Without the clock all writes are lost, so the clock comes before any setting. Many settings are locked or have no safe effect while the peripheral runs, so they come before the enable bit. Analog parts need some microseconds after that, and the ready flag tells you when they are done.',
    },
    {
      id: 'flags-lost',
      kind: 'code',
      prompt: `A status register \`FLAGS\` has three flags: bit 0 overflow, bit 1 data ready, bit 2 error. Its access type is **w1c**: writing a 1 clears that flag, writing a 0 leaves it alone.

\`clear_overflow\` should clear bit 0 only, but the program loses data-ready events. Repair it. You reach the register with \`read_FLAGS()\` and \`write_FLAGS(value)\`.`,
      prelude: `
uint8_t flag_bits;
uint8_t read_FLAGS(void) { return flag_bits; }
void write_FLAGS(uint8_t v) { flag_bits &= ~v; }
`,
      starter: `void clear_overflow(void) {
  write_FLAGS(read_FLAGS() | (1 << 0));
}
`,
      tests: [
        { text: 'Only overflow was set.', setup: 'flag_bits = 0x01;\nclear_overflow();', call: 'read_FLAGS()', expect: 0 },
        { text: 'Data ready survives.', setup: 'flag_bits = 0x03;\nclear_overflow();', call: 'read_FLAGS()', expect: 0x02 },
        { text: 'All three were set.', setup: 'flag_bits = 0x07;\nclear_overflow();', call: 'read_FLAGS()', expect: 0x06 },
      ],
      solution: `void clear_overflow(void) {
  write_FLAGS(1 << 0);
}
`,
      hint: 'Which value does the starter write when the flags are 011? What does each 1 in it do?',
      why: 'The read-change-write habit is wrong here: it writes back every 1 that it has read, and each of these clears a flag. For w1c registers use a plain `=` with only the flag you want to clear. The access type in the datasheet decides which pattern is right.',
    },
    {
      id: 'fast-pin',
      kind: 'build',
      prompt: `Blink and then race: compare \`digitalWrite\` with a direct register write. Use an Arduino Uno with an oscilloscope, or an [Uno in Wokwi](https://wokwi.com/projects/new/arduino-uno) with its [logic analyzer](https://docs.wokwi.com/guides/logic-analyzer).

\`\`\`c
void setup() {
  DDRB |= (1 << 5);          // pin 13 is an output
}

void loop() {
  PORTB |= (1 << 5);
  delay(500);
  PORTB &= ~(1 << 5);
  delay(500);
}
\`\`\``,
      steps: [
        'Run the blink above. Find `DDRB` and `PORTB` in the register summary of the ATmega328P datasheet and write down their addresses.',
        'Replace the body of `loop` with `while (1) { digitalWrite(13, HIGH); digitalWrite(13, LOW); }` and measure the frequency on pin 13.',
        'Replace the body again with `while (1) { PORTB |= (1 << 5); PORTB &= ~(1 << 5); }` and measure again.',
        'Calculate how many clock cycles of 62.5 ns one period of the fast version takes.',
      ],
      checks: [
        {
          ask: 'Which memory address does the ATmega328P datasheet give for `DDRB`?',
          options: [
            { text: '0x24', correct: true, why: 'The register summary shows 0x04 (0x24). The number in brackets is the memory address that a C pointer needs.' },
            { text: '0x04', why: 'This is the number for the special `in` and `out` instructions. The memory address is 0x20 higher.' },
            { text: '0x25', why: 'That is `PORTB`, the next register.' },
            { text: '0x23', why: 'That is `PINB`, the register for reading the pins.' },
          ],
        },
        { ask: 'What frequency do you get with `digitalWrite`?', unit: 'Hz', min: 90e3, max: 250e3, low: 'Is there still a `delay` in the loop? Or your logic analyzer samples too slowly and misses pulses: use 24 MHz.', high: 'You are probably measuring the version with registers already.' },
        { ask: 'What frequency do you get with the direct register writes?', unit: 'Hz', min: 2.4e6, max: 3.4e6, low: 'Without the `while (1)` each pass also returns from `loop()`, which costs time. A slow logic analyzer also shows too little.', high: 'Check the time scale. One period cannot be shorter than 5 clock cycles, which is 3.2 MHz.' },
      ],
      expect: 'The addresses are 0x24 for `DDRB` and 0x25 for `PORTB` (0x04 and 0x05 in the I/O numbering). `digitalWrite` gives about 150 kHz, a little more than 100 cycles per period. On a real Uno the register version gives 2.67 MHz, 6 cycles per period: 2 to set, 2 to clear, 2 to jump back. The pin is high for only 2 of the 6. Wokwi can show 3.2 MHz, because its processor model counts 1 cycle for the clear instruction where the datasheet says 2. About once per millisecond one period is longer: the timer interrupt behind `millis()` runs. If a real logic analyzer shows a much lower or irregular value, it samples too slowly.',
    },
    numeric({
      id: 'adc-prescaler',
      vars: { f: [1e6, 4e6, 8e6, 16e6, 20e6] },
      prompt: (v) => `Design decision, straight from a datasheet: "The ADC clock must be between 50 kHz and 200 kHz for full resolution. The prescaler divides the CPU clock by 2, 4, 8, 16, 32, 64 or 128." The ADC is the part that measures voltages. Your CPU clock is ${si(v.f, 'Hz')}. You want the **fastest** ADC clock that is allowed. Which division factor do you choose?`,
      hint: 'Divide the CPU clock by 200 kHz. Then look for the next factor in the list.',
      answer: (v) => [2, 4, 8, 16, 32, 64, 128].find((p) => v.f / p <= 200e3)!,
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const p = [2, 4, 8, 16, 32, 64, 128].find((k) => v.f / k <= 200e3)!
        return `${si(v.f, 'Hz')} / 200 kHz = ${v.f / 200e3}, so the factor must be at least that. The next one in the list is **${p}**, which gives ${si(v.f / p, 'Hz')}. The factor ${p / 2} would give ${si((v.f / p) * 2, 'Hz')}, above the limit.`
      },
    }),
    {
      id: 'two-bytes-signed',
      kind: 'code',
      prompt: `A temperature sensor sends two bytes. The datasheet says: "12 bits, two's complement, left-justified: byte 1 holds bits 11 to 4, the upper half of byte 2 holds bits 3 to 0. One step is 0.0625 °C."

\`centi_degrees\` must return hundredths of a degree without the fraction, so 25 °C is 2500. It is right in your room and wrong in the freezer. Repair it for the whole range.`,
      starter: `int16_t centi_degrees(uint8_t byte1, uint8_t byte2) {
  int16_t raw = (byte1 << 4) | (byte2 >> 4);
  return raw * 25 / 4;
}
`,
      tests: [
        { text: '25 °C.', call: 'centi_degrees(0x19, 0x00)', expect: 2500 },
        { text: '0.5 °C.', call: 'centi_degrees(0x00, 0x80)', expect: 50 },
        { text: '−25 °C.', call: 'centi_degrees(0xE7, 0x00)', expect: -2500 },
        { text: '−24.75 °C: the second byte counts upwards here too.', call: 'centi_degrees(0xE7, 0x40)', expect: -2475 },
        { text: '100 °C.', call: 'centi_degrees(0x64, 0x00)', expect: 10000 },
        { text: 'The top of the range, 127.93 °C.', call: 'centi_degrees(0x7F, 0xF0)', expect: 12793 },
      ],
      solution: `int16_t centi_degrees(uint8_t byte1, uint8_t byte2) {
  int16_t raw = (int16_t)(((uint16_t)byte1 << 8) | byte2) >> 4;
  return raw * 25L / 4;
}
`,
      hint: 'Put the sign bit of the sensor where C expects the sign of an `int16_t`. Then check the largest product.',
      why: 'With the 12 bits at the top of an `int16_t`, the sign bit is in the right place, and the shift to the right copies it into the free bits. The starter left four zeros above it, so −25 °C became step 3696 instead of −400. The second fault appears above 81 °C: 100 °C is 1600 steps, and 1600 × 25 = 40 000 is too large for 16 bits with a sign.',
    },
    {
      id: 'accelerometer-config',
      kind: 'code',
      prompt: `Real work: from the register table to code. \`CTRL\` of an acceleration sensor:

| Bits | Name | Meaning |
|---|---|---|
| 7:4 | RATE | 0010 = 10 Hz, 0100 = 50 Hz, 0101 = 100 Hz, 0111 = 400 Hz |
| 3:2 | RANGE | 00 = 2 g, 01 = 4 g, 10 = 8 g, 11 = 16 g |
| 1 | reserved | must be written as 1 |
| 0 | EN | 1 = measure |

Write \`accel_config(hz, g)\`. It returns the byte for a running sensor with the slowest rate that is **at least** \`hz\`. For a rate above 400 Hz or a range that does not exist, it returns 0.`,
      starter: `uint8_t accel_config(uint16_t hz, uint8_t g) {
  return 0;
}
`,
      tests: [
        { text: '100 Hz, 4 g.', call: 'accel_config(100, 4)', expect: 0x57 },
        { text: '50 Hz, 16 g.', call: 'accel_config(50, 16)', expect: 0x4f },
        { text: '60 Hz is not in the table: take 100 Hz.', call: 'accel_config(60, 2)', expect: 0x53 },
        { text: '1 Hz, 8 g.', call: 'accel_config(1, 8)', expect: 0x2b },
        { text: '400 Hz is still possible.', call: 'accel_config(400, 2)', expect: 0x73 },
        { text: '500 Hz is too fast.', call: 'accel_config(500, 2)', expect: 0 },
        { text: 'There is no range of 3 g.', call: 'accel_config(100, 3)', expect: 0 },
      ],
      solution: `uint8_t accel_config(uint16_t hz, uint8_t g) {
  uint8_t rate, range;
  if (hz <= 10)       rate = 2;
  else if (hz <= 50)  rate = 4;
  else if (hz <= 100) rate = 5;
  else if (hz <= 400) rate = 7;
  else return 0;

  switch (g) {
    case 2:  range = 0; break;
    case 4:  range = 1; break;
    case 8:  range = 2; break;
    case 16: range = 3; break;
    default: return 0;
  }
  return (rate << 4) | (range << 2) | (1 << 1) | (1 << 0);
}
`,
      hint: 'First find the two codes, then put the four fields together with shifts and `|` in the last line.',
      why: 'The codes have no simple formula, so a list of conditions or a table is the honest way. The reserved bit is written as the datasheet demands. And a wrong request gives an answer that the caller can see, instead of a sensor that quietly measures something else.',
    },
  ],
} satisfies Lesson

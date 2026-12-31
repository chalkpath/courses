import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const bits = (n: number, width = 8) => n.toString(2).padStart(width, '0')
const hex = (n: number) => `0x${n.toString(16).toUpperCase().padStart(2, '0')}`

export default {
  id: 'binary',
  title: 'Binary, hex and two\'s complement',
  goal: 'After this you can read a register value in binary or hex, convert signed bytes, and choose how many bits a counter needs.',
  videos: [
    { id: 'FFDMzbrEXaE', focus: 'How place value works in base 2 and base 16, and how to move a number between bases.' },
    { id: '4qH4unVtJkE', focus: 'Why negative numbers are stored as two\'s complement, and how to negate a number by hand.' },
    { id: 'lKTsv6iVxV4', optional: true, focus: 'A second explanation of why two\'s complement beats a separate sign bit.' },
  ],
  notes: `A digital wire has two states, so digital numbers use two digits. One digit is a **bit**; 8 bits are a **byte**.

### Place value
Bit $k$ is worth $2^k$, and we count bits from the right, **starting at 0**. The leftmost bit is the MSB (most significant bit), the rightmost is the LSB (least significant bit).

$n$ bits give $2^n$ patterns. Unsigned, they run from 0 to $2^n - 1$: 8 bits reach 255, 10 bits reach 1023, 16 bits reach 65 535.

### Hex
One hex digit is exactly 4 bits. Split the byte in two and read each half:

| Hex | 0 | 5 | 9 | A | B | C | D | E | F |
|---|---|---|---|---|---|---|---|---|---|
| Bits | 0000 | 0101 | 1001 | 1010 | 1011 | 1100 | 1101 | 1110 | 1111 |

So \`0xA5\` is \`1010 0101\` = 165. The \`0x\` in front only says "this is hex".

### Two's complement (signed)
The MSB counts as **minus** $2^{n-1}$; the other bits keep their value. An 8-bit number runs from −128 to +127.

- To negate: invert every bit, then add 1.
- To read a pattern whose MSB is 1: unsigned value minus $2^n$. \`0xFE\` = 254 − 256 = −2.

### Common mistakes
- The bits do not say if they are signed. The same byte \`0xFF\` is 255 or −1, depending on how you read it.
- A result that does not fit loses its top bits: in 8 bits, 255 + 1 = 0. This is **overflow**.
- \`10\` in hex is sixteen, not ten.`,
  exercises: [
    numeric({
      id: 'read-byte',
      reps: 3,
      vars: { n: [181, 110, 77, 203, 38, 147, 90, 229, 61, 172, 118, 211] },
      prompt: (v) => `Eight switches feed an input port. You read the pattern \`${bits(v.n)}\` (bit 7 on the left). What is its unsigned value in decimal?`,
      hint: 'Write 128, 64, 32, 16, 8, 4, 2, 1 above the bits.',
      answer: (v) => v.n,
      unit: '',
      tolerance: 0,
      solution: (v) => `Add the place value of every bit that is 1: ${[7, 6, 5, 4, 3, 2, 1, 0].filter((k) => (v.n >> k) & 1).map((k) => 2 ** k).join(' + ')} = **${v.n}**.`,
    }),
    {
      id: 'byte-on-wires',
      kind: 'grid',
      look: 'timing',
      prompt: 'Four bytes wait to be sent over a wire. Each byte is given in hex and is sent bit by bit, bit 7 first. Draw the level of the wire for each bit: high for 1, low for 0.',
      columns: ['7', '6', '5', '4', '3', '2', '1', '0'],
      rows: [
        { label: '0x3C', answer: '00111100' },
        { label: '0xA7', answer: '10100111' },
        { label: '0x5E', answer: '01011110' },
        { label: '0xD1', answer: '11010001' },
      ],
      hint: 'Each hex digit fills exactly four columns.',
      why: 'You never need the decimal value for this. Each hex digit is four bits: 3 is 0011, C is 1100, A is 1010, 7 is 0111, 5 is 0101, E is 1110, D is 1101 and 1 is 0001. This is why datasheets write registers in hex.',
    },
    {
      id: 'lab',
      kind: 'lab',
      lab: 'binary',
      prompt: 'Set bytes by hand until hex and two\'s complement feel natural. Then combine the byte with a second one, called a mask, bit by bit: OR gives 1 if either bit is 1, AND gives 1 only if both are 1. Discover how a mask changes the bits you choose and leaves the others alone.',
    },
    {
      id: 'which-bits',
      kind: 'choice',
      prompt: 'A status register reads `0x94`. Which bits are set?',
      hint: 'Turn each hex digit into 4 bits first.',
      options: [
        { text: 'Bits 7, 4 and 2', correct: true, why: '`0x94` is `1001 0100`. From the right, starting at 0, the ones are at positions 2, 4 and 7.' },
        { text: 'Bits 8, 5 and 3', why: 'The pattern is right but the count started at 1. Bit numbers start at 0, so that bit $k$ is worth $2^k$.' },
        { text: 'Bits 0, 3 and 5', why: 'These are the positions counted from the left. Bit 0 is always the rightmost, least significant bit.' },
        { text: 'Bits 6, 4, 3, 2 and 1', why: 'That is decimal 94, `0101 1110`. The `0x` says the digits are hex: nine sixteens plus four.' },
      ],
    },
    numeric({
      id: 'hex-value',
      reps: 3,
      vars: { n: [0x1f, 0x2a, 0x3c, 0x64, 0x7e, 0x80, 0x9b, 0xa0, 0xc8, 0xd4, 0xe7, 0xfa] },
      prompt: (v) => `A debugger shows that a byte in memory holds \`${hex(v.n)}\`. What is its unsigned value in decimal?`,
      hint: 'The left digit counts sixteens. The right digit counts ones.',
      answer: (v) => v.n,
      unit: '',
      tolerance: 0,
      solution: (v) => `The left digit is worth ${v.n >> 4} and the right digit ${v.n & 15}: ${v.n >> 4} × 16 + ${v.n & 15} = **${v.n}**.`,
    }),
    {
      id: 'split-digits',
      kind: 'code',
      prompt: `Now do it in C, the language of most microcontrollers. You need one operator from the lab and one new one:

- \`b & 0x03\` is AND with a mask: only bits 0 and 1 of \`b\` survive.
- \`b >> 2\` moves all bits 2 places to the right. Bits that fall off the end are lost.

Write two functions that return one hex digit of the byte \`b\` as a number from 0 to 15. For \`0xA7\`, \`high_digit\` returns 10 and \`low_digit\` returns 7. (\`uint8_t\` is an unsigned 8-bit number. \`return\` gives the result back.)`,
      starter: `uint8_t high_digit(uint8_t b) {
  return b;
}

uint8_t low_digit(uint8_t b) {
  return b;
}
`,
      tests: [
        { text: 'The high digit of `0xA7` is 10.', call: 'high_digit(0xA7)', expect: 10 },
        { text: 'The low digit of `0xA7` is 7.', call: 'low_digit(0xA7)', expect: 7 },
        { text: 'The high digit of `0x0F` is 0.', call: 'high_digit(0x0F)', expect: 0 },
        { text: 'The low digit of `0xF0` is 0.', call: 'low_digit(0xF0)', expect: 0 },
        { text: 'Both digits of `0xFF` are 15.', call: 'high_digit(0xFF) + low_digit(0xFF)', expect: 30 },
      ],
      solution: `uint8_t high_digit(uint8_t b) {
  return b >> 4;
}

uint8_t low_digit(uint8_t b) {
  return b & 0x0F;
}
`,
      hint: 'How many places must the left digit move to land where the right digit is? Which mask has a 1 in each of the low four bits?',
      why: 'The shift by 4 pushes the low digit out and leaves zeros on the left. The mask `0x0F` is `0000 1111`: it clears the high digit and keeps the low one. You will use this pair in nearly every driver you write.',
    },
    numeric({
      id: 'signed-byte',
      reps: 3,
      vars: { n: [0xe5, 0x9c, 0xf3, 0xb0, 0x80, 0xff, 0xc4, 0xda, 0x8e, 0x19, 0x4b, 0x7f] },
      prompt: (v) => `A temperature sensor sends a signed 8-bit value in whole degrees Celsius. The byte is \`${hex(v.n)}\`. What number does it mean? Include the sign if it is negative.`,
      hint: 'Look at the MSB first.',
      answer: (v) => (v.n > 127 ? v.n - 256 : v.n),
      unit: '',
      tolerance: 0,
      solution: (v) => `\`${hex(v.n)}\` is \`${bits(v.n)}\` = ${v.n} unsigned. ${v.n > 127 ? `The MSB is 1, so subtract $2^8$: ${v.n} − 256 = **${v.n - 256}** °C.` : `The MSB is 0, so the signed value is the same: **${v.n}** °C.`}`,
    }),
    {
      id: 'negate-by-hand',
      kind: 'grid',
      look: 'table',
      prompt: 'Each row holds a 4-bit number `x3 x2 x1 x0`. Write its negative, −x, as a 4-bit two\'s complement number `y3 y2 y1 y0`. The last two rows are special: look closely at what you get.',
      rows: [
        { label: 'x3', given: '00000010' },
        { label: 'x2', given: '00011100' },
        { label: 'x1', given: '01101100' },
        { label: 'x0', given: '10100100' },
        { label: 'y3', answer: '11111110' },
        { label: 'y2', answer: '11110000' },
        { label: 'y1', answer: '11001000' },
        { label: 'y0', answer: '10100100' },
      ],
      hint: 'Invert all four bits, then add 1 with carry.',
      why: 'Check any row by adding x and y: the four bits must give 0000. Row 1000 gives 1000 again. It means −8, and +8 does not fit in 4 bits, so the most negative number has no positive partner. Row 0000 gives 0000: the final carry falls off, and there is only one zero.',
    },
    {
      id: 'signed-order',
      kind: 'order',
      prompt: 'These bytes are **signed** 8-bit values. Put them in order from the lowest (most negative) to the highest.',
      hint: 'The bytes with MSB = 1 are all below zero.',
      steps: ['`0x80`', '`0xC0`', '`0xFF`', '`0x00`', '`0x40`', '`0x7F`'],
      why: 'As signed values they are −128, −64, −1, 0, 64 and 127. If a program compares them as unsigned numbers, `0xFF` is the largest instead of just below zero. A thermostat with that bug switches the heater off when it freezes.',
    },
    {
      id: 'watch-counter',
      kind: 'build',
      sim: 'counter.txt',
      prompt: 'Watch a 4-bit counter made of flip-flops (one-bit memories, explained later in this module). Your job is only to read its outputs as a binary number.',
      steps: [
        'Slow the simulation down until you can follow the four outputs on the left by eye.',
        'Find the output that changes most often. That is bit 0, the LSB.',
        'Pause it five times. Cover the box on the right, which shows the decimal value. Write the four bits in the order bit 3, 2, 1, 0, then the decimal value and the hex digit. Then check with the box.',
        'The scope at the bottom shows the four bits, with bit 3 at the top and bit 0 at the bottom. Count how many cycles of bit 0 fit in one cycle of bit 3.',
      ],
      checks: [
        { ask: 'How many cycles of bit 0 fit in one cycle of bit 3?', unit: '', min: 7.9, max: 8.1, low: 'Count on the scope from one rising edge of bit 3 to its next rising edge, not only the high half.', high: 'You may have counted every change of bit 0. One cycle is a high part and a low part together.' },
        {
          ask: 'You pause the counter and read bit 3 = 1, bit 2 = 0, bit 1 = 1, bit 0 = 1. What does the box on the right show?',
          options: [
            { text: '11, which is hex B', correct: true, why: '8 + 2 + 1 = 11.' },
            { text: '13, which is hex D', why: 'That is 1101, the same bits read from bit 0 to bit 3.' },
            { text: '4, which is hex 4', why: '4 is the weight of bit 2, the only bit that is 0 here. Add the weights of the ones.' },
          ],
        },
      ],
      expect: 'The value goes 0, 1, 2 ... 15 and then 0 again. Each output changes at half the rate of the one before it, so 8 cycles of bit 0 fit in one cycle of bit 3. If your numbers jump about, you are probably reading the bits in the reverse order.',
    },
    {
      id: 'signed-overflow',
      kind: 'choice',
      prompt: 'A program stores a motor speed in a signed 8-bit variable. The speed is 100 and the program adds 50. What does the variable hold?',
      options: [
        { text: '−106, because 150 does not fit', correct: true, why: '150 is `1001 0110`. Read as signed, that is 150 − 256 = −106. The motor would suddenly run backwards.' },
        { text: '127, because it stops at the limit', why: 'Plain binary addition does not stop at the limit. Stopping there is called saturation, and you must program it.' },
        { text: '150, because a byte goes up to 255', why: 'A byte reaches 255 only when it is unsigned. In a signed byte the largest value is 127.' },
        { text: '22, because the count restarts at 0', why: '150 − 128 = 22 drops the sign bit. The bit is not dropped: it stays, and it is worth −128.' },
      ],
    },
    {
      id: 'set-and-clear',
      kind: 'code',
      prompt: `A control register switches eight things on and off. Write \`update\`, which receives the old register value and returns the new one:

- turn bit 6 **on**
- turn bit 1 **off**
- **flip** bit 4
- leave the other five bits as they are

In C, \`|\` is OR, \`&\` is AND, \`^\` is XOR (1 where the two bits differ), and \`~\` inverts every bit: \`~0x01\` has a 1 everywhere except in bit 0. \`reg = reg | 0x80;\` changes \`reg\` and stores the result. Text after \`//\` is only a comment.`,
      starter: `uint8_t update(uint8_t reg) {
  reg = 0x40;   // bit 6 is on now, but look at the other bits
  return reg;
}
`,
      tests: [
        { text: 'From all zeros.', call: 'update(0x00)', expect: 0x50 },
        { text: 'From all ones.', call: 'update(0xFF)', expect: 0xed },
        { text: 'Only bit 1 was on.', call: 'update(0x02)', expect: 0x50 },
        { text: 'The other bits keep their pattern.', call: 'update(0xA9)', expect: 0xf9 },
        { text: 'Bit 4 was on and goes off.', call: 'update(0x10)', expect: 0x40 },
      ],
      solution: `uint8_t update(uint8_t reg) {
  reg = reg | 0x40;
  reg = reg & ~0x02;
  reg = reg ^ 0x10;
  return reg;
}
`,
      hint: 'One line for each change. Write the mask of each bit in hex first: bit 0 is `0x01`, bit 4 is `0x10`.',
      why: 'OR can only turn bits on, AND with an inverted mask can only turn bits off, XOR flips. All three leave the bits alone where the mask does nothing. Writing `reg = 0x40` would also have switched off five things you did not mean to touch.',
    },
    numeric({
      id: 'signed-width',
      vars: { p: [100, 500, 2000, 10000, 30000] },
      prompt: (v) => `A position counter on a machine axis must hold every whole number from −${v.p} to +${v.p}, in two's complement. What is the smallest number of bits that is enough?`,
      hint: 'With $n$ bits the largest positive number is $2^{n-1} - 1$.',
      answer: (v) => Math.ceil(Math.log2(v.p + 1)) + 1,
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const n = Math.ceil(Math.log2(v.p + 1)) + 1
        return `${n - 1} bits reach only $2^{${n - 2}} - 1$ = ${2 ** (n - 2) - 1}, which is less than ${v.p}. With ${n} bits the limit is $2^{${n - 1}} - 1$ = ${2 ** (n - 1) - 1}, which is enough: **${n} bits**. One bit is spent on the sign. In a program you would choose ${n <= 8 ? 8 : 16}, the next size that exists.`
      },
    }),
    {
      id: 'clock-seconds',
      kind: 'code',
      prompt: `A clock chip stores its seconds in **BCD** (binary-coded decimal): each hex digit holds one decimal digit. 59 seconds is stored as \`0x59\`, not as 59.

Bit 7 of the same byte is not part of the time. It is a flag that says "the clock is stopped", and it can be 0 or 1.

Write \`seconds\`, which returns the time as a normal number from 0 to 59. \`*\` multiplies and \`+\` adds. What stands in brackets is done first. You can store a step under a name: \`uint8_t x = b >> 2;\`.`,
      starter: `uint8_t seconds(uint8_t reg) {
  return reg;
}
`,
      tests: [
        { text: '`0x09` is 9 seconds.', call: 'seconds(0x09)', expect: 9 },
        { text: '`0x10` is 10 seconds.', call: 'seconds(0x10)', expect: 10 },
        { text: '`0x59` is 59 seconds.', call: 'seconds(0x59)', expect: 59 },
        { text: 'The flag in bit 7 changes nothing: `0xD9`.', call: 'seconds(0xD9)', expect: 59 },
        { text: 'Stopped at 0 seconds: `0x80`.', call: 'seconds(0x80)', expect: 0 },
      ],
      solution: `uint8_t seconds(uint8_t reg) {
  uint8_t tens = (reg >> 4) & 0x07;
  uint8_t ones = reg & 0x0F;
  return tens * 10 + ones;
}
`,
      hint: 'Take the two digits apart as before. How many bits does the tens digit really have, if bit 7 belongs to something else?',
      why: 'The tens digit is in bits 6 to 4, so its mask is `0x07` after the shift. Without that mask the time reads 139 when the flag is set. Real registers often put a flag next to a number, so read the bit table in the datasheet before you write the mask.',
    },
    numeric({
      id: 'choose-counter-width',
      vars: { days: [1, 30, 365], tick: [1e-3, 10e-3] },
      prompt: (v) => `Design decision. A data logger counts time in ticks of ${si(v.tick, 's')}. The unsigned counter must not overflow for ${v.days} day${v.days > 1 ? 's' : ''}. What is the smallest number of bits that is enough?`,
      hint: 'First find how many ticks there are. Then find the power of two that is just larger.',
      answer: (v) => Math.ceil(Math.log2((v.days * 86400) / v.tick)),
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const ticks = Math.round((v.days * 86400) / v.tick)
        const n = Math.ceil(Math.log2(ticks))
        return `Ticks: ${v.days} × 86 400 s / ${si(v.tick, 's')} = ${ticks}. Since $2^{${n - 1}}$ = ${2 ** (n - 1)} is too small and $2^{${n}}$ = ${2 ** n} is enough, you need **${n} bits**. Real variables come in 8, 16, 32 or 64 bits, so you would use ${n <= 32 ? 32 : 64}.`
      },
    }),
    {
      id: 'sensor-word',
      kind: 'code',
      prompt: `Work-level bug. A temperature sensor sends 16 bits as two bytes, the high byte first. Together they are one **signed** 16-bit number, in steps of 1/256 °C.

This code passed every test at room temperature. In a freezer room at −25 °C the display shows 231 °C. Find the error and repair it. \`hi << 8\` moves the high byte 8 places to the left, \`|\` puts the low byte into the free places, \`/\` divides, and \`float\` is a number with decimals. \`uint16_t\` and \`int16_t\` are the unsigned and the signed 16-bit number.`,
      starter: `float temperature(uint8_t hi, uint8_t lo) {
  uint16_t raw = (hi << 8) | lo;
  return raw / 256.0;
}
`,
      tests: [
        { text: '`0x19 0x00` is 25 °C.', call: 'temperature(0x19, 0x00)', expect: 25, tolerance: 0.001 },
        { text: '`0x19 0x80` is 25.5 °C.', call: 'temperature(0x19, 0x80)', expect: 25.5, tolerance: 0.001 },
        { text: '`0xE7 0x00` is −25 °C.', call: 'temperature(0xE7, 0x00)', expect: -25, tolerance: 0.001 },
        { text: '`0xFF 0xF0` is −0.0625 °C.', call: 'temperature(0xFF, 0xF0)', expect: -0.0625, tolerance: 0.001 },
      ],
      solution: `float temperature(uint8_t hi, uint8_t lo) {
  int16_t raw = (hi << 8) | lo;
  return raw / 256.0;
}
`,
      hint: 'The two bytes are joined correctly. What does the program believe about bit 15?',
      why: '`0xE700` is 59 136 unsigned, and 59 136 / 256 = 231. Read as signed it is 59 136 − 65 536 = −6400, and −6400 / 256 = −25. The bits were always right: only the type of the variable was wrong. Test every sensor driver with a negative value.',
    },
  ],
} satisfies Lesson

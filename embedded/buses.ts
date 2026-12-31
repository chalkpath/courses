import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'buses',
  title: 'UART, SPI and I²C',
  goal: 'After this you can choose a serial bus, calculate its speed, and find the fault when two chips do not talk.',
  videos: [
    { id: 'sTHckUyxwp8', focus: 'The shape of a UART frame, and why both sides must agree on the speed.' },
    { id: '0nVNwozXsIc', focus: 'The four SPI signals and how the clock moves data in both directions.' },
    { id: 'CAvawEcxoPU', focus: 'Start, address, acknowledge and stop on the two I²C wires.' },
    { id: 'MCi7dCBhVpQ', optional: true, focus: 'SPI explained slowly with real hardware and signals.' },
    { id: 'jocVpFqlpOo', optional: true, focus: 'Decoding UART and I²C captures with a logic analyzer.' },
  ],
  notes: `A serial bus sends bits one after another over a few wires.

| | UART | SPI | I²C |
|---|---|---|---|
| Wires | TX, RX | SCK, MOSI, MISO, one CS per chip | SDA, SCL |
| Clock wire | no | yes | yes |
| Typical speed | 9600 to 921 600 baud | 1 to 50 MHz | 100 or 400 kHz |
| Many devices | no | one CS each | 7-bit address |
| Typical use | PC, GPS, modules | displays, flash, fast ADCs | slow sensors |

Every bus also needs a **common ground**.

### UART
The line rests high. One byte = start bit (0), 8 data bits (LSB first), stop bit (1): **10 bits**. TX goes to RX. Both sides make their own clock, so the baud rates should agree within about 2 %.

### SPI
The controller pulls CS low and sends the clock. The **mode** (0 to 3) says the resting level of the clock and which edge reads the data. Take it from the timing diagram of the chip.

### I²C
Open-drain with pull-ups, often 2.2 to 10 kΩ. The first byte is the 7-bit address and a read/write bit. After each byte the receiver pulls SDA low: **ACK**. So a byte costs 9 clocks.

### Common mistakes
- Address given in 8-bit form: 0xD0 in one datasheet is 0x68 in another. Shift right by one.
- TX connected to TX.
- Two breakout boards with the same I²C address.
- 5 V UART output into a 3.3 V input that is not 5 V tolerant.`,
  schematic: [
    { t: 'VCC', at: [0, 0], label: '3.3 V' },
    { t: 'W', a: [0, 0], b: [4, 0] },
    { t: 'R', a: [0, 0], b: [0, 3], label: '4.7 kΩ' },
    { t: 'R', a: [4, 0], b: [4, 3], label: '4.7 kΩ' },
    { t: 'W', a: [0, 3], b: [0, 6] },
    { t: 'W', a: [4, 3], b: [4, 4] },
    { t: 'W', a: [-3, 4], b: [9, 4] },
    { t: 'W', a: [-3, 6], b: [9, 6] },
    { t: 'DOT', at: [4, 4] },
    { t: 'DOT', at: [0, 6] },
    { t: 'TERM', at: [-3, 4], label: 'SDA' },
    { t: 'TERM', at: [-3, 6], label: 'SCL' },
    { t: 'TERM', at: [9, 4], label: 'to chips' },
    { t: 'TERM', at: [9, 6], label: 'to chips' },
  ],
  exercises: [
    numeric({
      id: 'uart-time',
      reps: 3,
      vars: { n: [12, 24, 64, 200], baud: [9600, 38400, 115200] },
      prompt: (v) => `A device sends a message of ${v.n} bytes over UART at ${v.baud} baud, with 8 data bits, no parity and 1 stop bit. How long does the message take?`,
      hint: 'How many bits are really on the wire for one byte?',
      answer: (v) => (10 * v.n) / v.baud,
      unit: 's',
      solution: (v) => `Each byte is 10 bits with its start and stop bit: 10 × ${v.n} = ${10 * v.n} bits. ${10 * v.n} / ${v.baud} = **${si((10 * v.n) / v.baud, 's')}**. If the device sends more often than this, its buffer fills up and data is lost.`,
    }),
    {
      id: 'draw-a-frame',
      kind: 'grid',
      look: 'timing',
      prompt: 'Draw the TX line while a UART sends the byte `0x4B`: 8 data bits, no parity, 1 stop bit. Each column is one bit time. The line rests in the first and in the last column.',
      columns: ['rest', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'rest'],
      rows: [{ label: 'TX', answer: '101101001011' }],
      hint: 'Write `0x4B` in binary first. Which end of it travels first?',
      why: '`0x4B` is `0100 1011`. After the start bit (0) the lowest bit goes first: 1 1 0 1 0 0 1 0, then the stop bit (1). The line rests high, so the start bit always gives a falling edge. The receiver starts its clock at this edge.',
    },
    {
      id: 'uart-in-software',
      kind: 'code',
      prompt: 'Your chip has no free UART, so you make one from a normal pin. `tx(level)` sets the pin and waits for one bit time. Write `send_byte`: start bit, 8 data bits, stop bit.',
      prelude: `
uint16_t frame;
int sent;
void tx(uint8_t level) { if (level && sent < 16) frame |= 1U << sent; sent++; }
`,
      starter: `void send_byte(uint8_t b) {
  for (int i = 0; i < 8; i++) {
    tx(b & 0x80);
    b <<= 1;
  }
}
`,
      tests: [
        { text: 'One byte is 10 bits.', setup: "send_byte('A');", call: 'sent', expect: 10 },
        { text: '`0x00`: only the stop bit (the tenth) is 1.', setup: 'send_byte(0x00);', call: 'frame', expect: 0x200 },
        { text: '`0xFF`: only the start bit is 0.', setup: 'send_byte(0xFF);', call: 'frame', expect: 0x3fe },
        { text: '`0x4B`. The first bit on the line is bit 0 of `frame`.', setup: 'send_byte(0x4B);', call: 'frame', expect: 0x296 },
      ],
      solution: `void send_byte(uint8_t b) {
  tx(0);
  for (int i = 0; i < 8; i++) {
    tx(b & 1);
    b >>= 1;
  }
  tx(1);
}
`,
      hint: 'Take the lowest bit, send it, and move the byte one place to the right.',
      why: 'This is the frame of the last drawing, made by a loop. It works in real products for a slow debug output. Interrupts must be off while it runs, because each bit must have the right length.',
    },
    {
      id: 'lab',
      kind: 'lab',
      lab: 'bus-decoder',
      prompt: 'Decode the waveforms by hand. Discover which bit comes first on each bus, how the length of one bit gives the baud rate, and where the ACK is.',
    },
    numeric({
      id: 'i2c-read-time',
      reps: 3,
      vars: { n: [1, 2, 6, 8, 12, 14], f: [100e3, 400e3] },
      prompt: (v) => `To read ${v.n} bytes from a motion sensor over I²C you send: address (write), register number, address (read), and then the ${v.n} data bytes arrive. Ignore the short start and stop conditions. How long does it take at ${si(v.f, 'Hz')}?`,
      hint: 'Each byte has a ninth clock for ACK. Count the three bytes at the beginning too.',
      answer: (v) => (9 * (3 + v.n)) / v.f,
      unit: 's',
      solution: (v) => {
        const t = (9 * (3 + v.n)) / v.f
        return `(3 + ${v.n}) bytes × 9 clocks = ${9 * (3 + v.n)} clocks. ${9 * (3 + v.n)} / ${si(v.f, 'Hz')} = **${si(t, 's')}**. So you could read it at most about ${Math.floor(1 / t)} times per second. A control loop at 1 kHz ${t > 1e-3 ? 'is not possible with this clock' : `would spend ${Number((t * 1e5).toPrecision(2))} % of its time on this bus`}.`
      },
    }),
    {
      id: 'address-and-ack',
      kind: 'grid',
      look: 'timing',
      prompt: 'Draw SDA during the first 9 clocks after the start condition. First case: the controller **writes** to address `0x3C`, and the chip is there. Second case: it wants to **read** from `0x48`, and no chip has this address.',
      columns: ['A6', 'A5', 'A4', 'A3', 'A2', 'A1', 'A0', 'R/W', 'ACK'],
      rows: [
        { label: '0x3C', answer: '011110000' },
        { label: '0x48', answer: '100100011' },
      ],
      hint: 'The address has 7 bits and the highest one goes first. Who pulls the line low in clock 9, and what is its level when nobody does?',
      why: '`0x3C` is `011 1100`, then 0 for write, then the chip pulls SDA low: ACK. `0x48` is `100 1000`, then 1 for read. In clock 9 nobody pulls, so the pull-up keeps the line high: NACK. A bus scan tries all addresses and looks only at this ninth bit.',
    },
    {
      id: 'first-byte',
      kind: 'code',
      prompt: 'Write `first_byte`: it makes the first byte of an I²C transfer from a 7-bit address and the direction. The direction bit is 1 for read. With the version below, the sensor at `0x68` never answers.',
      starter: `uint8_t first_byte(uint8_t address, bool read) {
  return address | read;
}
`,
      tests: [
        { text: 'Write to `0x68`.', call: 'first_byte(0x68, false)', expect: 0xd0 },
        { text: 'Read from `0x68`.', call: 'first_byte(0x68, true)', expect: 0xd1 },
        { text: 'Read from `0x3C`.', call: 'first_byte(0x3C, true)', expect: 0x79 },
      ],
      solution: `uint8_t first_byte(uint8_t address, bool read) {
  return (address << 1) | read;
}
`,
      hint: 'Which bits of the byte does the address use, and which one is left for the direction?',
      why: 'The address fills the bits 7 to 1. That is why one datasheet says `0xD0` and another `0x68` for the same chip. Libraries differ too: Arduino wants the 7-bit form, the STM32 HAL wants it already shifted left.',
    },
    {
      id: 'silent-bus',
      kind: 'fault',
      prompt: 'An I²C scan finds nothing. The program stands still now, so the bus should rest: SDA (left) and SCL (right) both high. S1 and S2 are the transistors inside the sensor that pull the lines low; at rest they are open. R3 and R4 protect the sensor. Measure and find the broken part.',
      parts: [
        { t: 'VCC', id: 'VDD', at: [0, 0], value: 3.3 }, { t: 'W', a: [0, 0], b: [8, 0] },
        { t: 'R', id: 'R1', a: [0, 0], b: [0, 3], value: 4.7e3 }, { t: 'R', id: 'R3', a: [0, 3], b: [0, 6], value: 100 }, { t: 'SW', id: 'S1', a: [0, 6], b: [0, 9] }, { t: 'GND', at: [0, 9] },
        { t: 'R', id: 'R2', a: [8, 0], b: [8, 3], value: 4.7e3 }, { t: 'R', id: 'R4', a: [8, 3], b: [8, 6], value: 100 }, { t: 'SW', id: 'S2', a: [8, 6], b: [8, 9] }, { t: 'GND', at: [8, 9] },
        { t: 'W', a: [-3, 3], b: [0, 3] }, { t: 'TERM', at: [-3, 3], label: 'SDA' }, { t: 'W', a: [8, 3], b: [11, 3] }, { t: 'TERM', at: [11, 3], label: 'SCL' },
      ],
      faults: [
        { id: 'R1', how: 'open', why: 'SDA is at 0 V on both sides of R3: nothing pulls it up. I²C chips can only pull low, so a missing pull-up makes the bus dead.' },
        { id: 'R2', how: 'open', why: 'SCL has lost its pull-up and rests at 0 V. SDA is fine.' },
        { id: 'S1', how: 'short', why: 'SDA is not at 0 V but at about 70 mV, and the sensor side of R3 is lower still. A current flows through R1 and R3 into the sensor: it holds the line. A chip that was interrupted in the middle of a byte does this. Send 9 clocks, or switch its supply off and on.' },
        { id: 'S2', how: 'short', why: 'About 70 mV on SCL: a current flows through R2 and R4 into the sensor, which holds the clock line.' },
        { id: 'R3', how: 'open', why: 'The bus side of SDA is high, but the pin of the sensor is not connected to it. The sensor never sees a start condition.' },
        { id: 'VDD', how: 'open', why: 'Both lines are at 0 V because the pull-ups have no supply. A forgotten wire from the 3.3 V rail is a common reason.' },
      ],
      hint: 'Compare SDA with SCL first. Then measure on both sides of the 100 Ω resistor: even a small voltage across it tells you that a current flows.',
    },
    {
      id: 'choose-the-pull-up',
      kind: 'circuit',
      prompt: 'An I²C bus with long wires has a capacitance of 200 pF (CB) and must run at 400 kHz. The plot shows SDA after the line is released (S1 open): it must pass 2.31 V within 0.5 µs. But when a chip pulls the line low (S1 closed), it must not carry more than 3 mA. Choose `RP` for both.',
      parts: [
        { t: 'VCC', at: [0, 0], value: 3.3, label: '3.3 V' }, { t: 'R', id: 'RP', a: [0, 0], b: [0, 3], value: 10e3 }, { t: 'C', id: 'CB', a: [0, 3], b: [0, 6], value: 200e-12 }, { t: 'GND', at: [0, 6] },
        { t: 'W', a: [0, 3], b: [5, 3] }, { t: 'SW', id: 'S1', a: [5, 3], b: [5, 6] }, { t: 'GND', at: [5, 6] }, { t: 'W', a: [5, 3], b: [8, 3] }, { t: 'TERM', at: [8, 3], label: 'SDA' },
      ],
      analysis: { type: 'transient', stop: 0.5e-6 },
      probes: [{ at: [8, 3], name: 'SDA' }],
      adjust: [{ id: 'RP', min: 330, max: 100e3, e12: true }],
      goals: [
        { text: 'Released: at least 2.31 V after 0.5 µs', measure: { v: [8, 3] }, stat: 'last', when: { S1: false }, min: 2.31 },
        { text: 'Pulled low: at most 3 mA through RP', measure: { i: 'RP' }, stat: 'last', when: { S1: true }, max: 3e-3 },
      ],
      solution: { RP: 1500 },
      hint: 'Ohm\'s law gives the smallest resistor. The time constant gives the largest.',
    },
    {
      id: 'spi-mode-0',
      kind: 'grid',
      look: 'timing',
      prompt: 'Draw MOSI while the controller sends `0xA6` in SPI mode 0: the clock rests low, and the receiver reads MOSI at each **rising** edge of SCK. MOSI changes only when SCK falls, and the first bit is ready before the first rising edge. The columns before and after the transfer do not count.',
      columns: ['', '7', '7', '6', '6', '5', '5', '4', '4', '3', '3', '2', '2', '1', '1', '0', '0', ''],
      rows: [
        { label: 'CS', given: '100000000000000001' },
        { label: 'SCK', given: '001010101010101010' },
        { label: 'MOSI', answer: '-1100110000111100-' },
      ],
      hint: 'SPI normally sends the highest bit first. Each bit lasts for two columns: SCK low, then SCK high.',
      why: '`0xA6` is `1010 0110`, and SPI sends the highest bit first. Each bit is stable for half a clock before and half a clock after the edge that reads it. In mode 0 these edges are the rising ones.',
    },
    {
      id: 'spi-shifted',
      kind: 'choice',
      prompt: 'An SPI sensor has an identity register that must read `0x68`. Your program reads `0x34` every time. The wiring is short, and a slower clock gives the same result. What do you change?',
      hint: 'Write both numbers in binary and put them one above the other.',
      options: [
        { text: 'The SPI mode: data is read on the wrong clock edge', correct: true, why: '`0110 1000` became `0011 0100`: the same bits, one place late. The controller samples one edge too early, which is a wrong clock phase or polarity.' },
        { text: 'The bit order: the sensor sends the lowest bit first', why: '`0x68` in reverse order is `0001 0110`, `0x16`. The bits here are shifted, not reversed.' },
        { text: 'The wires: MOSI and MISO are connected the wrong way', why: 'Then you would read a constant 0x00 or 0xFF, not a shifted copy of the right value.' },
        { text: 'The sensor: this part is damaged or a different model', why: 'A different model gives a different number, but an exact shift by one bit has a simpler explanation.' },
      ],
    },
    {
      id: 'spi-in-software',
      kind: 'code',
      prompt: 'SPI from normal pins, mode 0. You have `sck(level)`, `mosi(level)` and `miso()`, which returns 0 or 1. `spi_transfer` sends one byte, highest bit first, and at the same time receives one. The sensor should answer `0x68`, but you get `0xD0`. Repair it.',
      prelude: `
uint8_t reply, got, clk, out_line;
void mosi(uint8_t v) { out_line = v ? 1 : 0; }
uint8_t miso(void) { return reply >> 7; }
void sck(uint8_t v) {
  if (v && !clk) got = (got << 1) | out_line;
  if (!v && clk) reply <<= 1;
  clk = v ? 1 : 0;
}
`,
      starter: `uint8_t spi_transfer(uint8_t out) {
  uint8_t in = 0;
  for (int i = 0; i < 8; i++) {
    mosi(out & 0x80);
    out <<= 1;
    sck(1);
    sck(0);
    in = (in << 1) | miso();
  }
  return in;
}
`,
      tests: [
        { text: 'The sensor answers `0x68` (`reply` is its byte).', setup: 'reply = 0x68;', call: 'spi_transfer(0x75)', expect: 0x68 },
        { text: 'The lowest bit arrives too.', setup: 'reply = 0x01;', call: 'spi_transfer(0x00)', expect: 0x01 },
        { text: 'The sensor receives your byte.', setup: 'spi_transfer(0x9F);', call: 'got', expect: 0x9f },
        { text: 'The clock rests low at the end.', setup: 'spi_transfer(0xFF);', call: 'clk', expect: 0 },
      ],
      solution: `uint8_t spi_transfer(uint8_t out) {
  uint8_t in = 0;
  for (int i = 0; i < 8; i++) {
    mosi(out & 0x80);
    out <<= 1;
    sck(1);
    in = (in << 1) | miso();
    sck(0);
  }
  return in;
}
`,
      hint: 'When does the sensor put its next bit on MISO? You must read before that.',
      why: 'In mode 0 both sides change their data when the clock falls and read when it rises. The starter read after the falling edge, when the next bit was already there: all bits came one place too early, and `0x68` became `0xD0`. In the exercise with `0x34`, the same mistake went in the other direction.',
    },
    {
      id: 'five-volt-sender',
      kind: 'wire',
      prompt: 'An old module sends UART with 5 V levels (TX, drawn here in its HIGH state). Your chip runs at 3.3 V, needs at least 2.3 V for a HIGH, and must never get more than 3.5 V, also when the 5 V supply is 5 % too high. Draw a circuit from TX to RX with two resistors. TX may give at most 3 mA. But do not make the resistors too large: with the capacitance of the input they make the edges slow.',
      fixed: [
        { t: 'V', id: 'TX', a: [0, 0], b: [0, 6], value: 5 }, { t: 'GND', at: [0, 6] }, { t: 'TERM', at: [8, 3], label: 'RX' }, { t: 'GND', at: [4, 6] },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }],
      analysis: { type: 'dc' },
      probes: [{ at: [8, 3], name: 'RX' }],
      goals: [
        { text: 'TX high (5 V): RX between 2.6 V and 3.4 V', measure: { v: [8, 3] }, when: { TX: 5 }, min: 2.6, max: 3.4 },
        { text: 'TX at its highest (5.25 V): RX at most 3.5 V', measure: { v: [8, 3] }, when: { TX: 5.25 }, max: 3.5 },
        { text: 'From TX at most 3 mA, but at least 0.1 mA for clean edges (it flows out, so it counts negative)', measure: { i: 'TX' }, when: { TX: 5 }, min: -3e-3, max: -0.1e-3 },
      ],
      solution: [
        { t: 'W', a: [0, 0], b: [4, 0] }, { t: 'R', id: 'R1', a: [4, 0], b: [4, 3], value: 1.8e3 }, { t: 'R', id: 'R2', a: [4, 3], b: [4, 6], value: 3.3e3 }, { t: 'W', a: [4, 3], b: [8, 3] },
      ],
      hint: 'RX needs about two thirds of the 5 V. Which resistor must be the larger one?',
    },
    {
      id: 'ring-buffer',
      kind: 'code',
      prompt: `The UART interrupt stores each received byte with \`put\`, and the main loop takes it out with \`get\`. The array is used in a circle: after the last place comes the first one. \`head\` is the next free place, \`tail\` the oldest byte. When both are equal, the buffer is empty.

Repair \`put\` and \`get\`: they run out of the array. \`get\` returns \`false\` when there is nothing. \`put\` returns \`false\` and throws the new byte away when the buffer is full. One place always stays free, so 8 places hold 7 bytes.`,
      starter: `#define SIZE 8
uint8_t buffer[SIZE];
volatile uint8_t head = 0;
volatile uint8_t tail = 0;

bool put(uint8_t b) {
  buffer[head] = b;
  head = head + 1;
  return true;
}

bool get(uint8_t *b) {
  *b = buffer[tail];
  tail = tail + 1;
  return true;
}
`,
      tests: [
        { text: 'An empty buffer gives nothing.', setup: 'uint8_t b = 0;', call: 'get(&b)', expect: 0 },
        { text: 'First in, first out.', setup: 'uint8_t b = 0;\nput(65); put(66); put(67);\nget(&b); get(&b);', call: 'b', expect: 66 },
        { text: 'It holds 7 bytes.', setup: 'int n = 0;\nfor (int i = 0; i < 20; i++) if (put(i)) n++;', call: 'n', expect: 7 },
        { text: 'When it is full, the old bytes survive.', setup: 'uint8_t b = 99;\nfor (int i = 0; i < 20; i++) put(i);\nget(&b);', call: 'b', expect: 0 },
        { text: '200 bytes pass through, all right.', setup: 'uint8_t b = 0;\nint wrong = 0;\nfor (int i = 0; i < 200; i++) { put(i); if (!get(&b) || b != i) wrong++; }', call: 'wrong', expect: 0 },
      ],
      solution: `#define SIZE 8
uint8_t buffer[SIZE];
volatile uint8_t head = 0;
volatile uint8_t tail = 0;

bool put(uint8_t b) {
  uint8_t next = (head + 1) % SIZE;
  if (next == tail) return false;
  buffer[head] = b;
  head = next;
  return true;
}

bool get(uint8_t *b) {
  if (head == tail) return false;
  *b = buffer[tail];
  tail = (tail + 1) % SIZE;
  return true;
}
`,
      hint: 'Calculate the next place first: 7 is followed by 0. What does it mean when the next place is `tail`?',
      why: 'The interrupt writes only `head` and the main loop writes only `tail`, and each is a single byte, so neither can disturb the other and interrupts can stay on. `head` moves after the byte is stored; the other order would let `get` see a place that is not filled yet. The free place is needed to tell "full" from "empty".',
    },
    {
      id: 'capture-uart',
      kind: 'build',
      prompt: `Look at real bytes on the wire. Use an Arduino Uno with an oscilloscope or a cheap 8-channel logic analyzer and [PulseView](https://sigrok.org/wiki/PulseView). Without hardware, use Wokwi with its [logic analyzer](https://docs.wokwi.com/guides/logic-analyzer): it saves a file that PulseView opens.

\`\`\`c
void setup() { Serial.begin(9600); }
void loop()  { Serial.write('U'); Serial.write('A'); delay(100); }
\`\`\``,
      steps: [
        'Draw on paper the levels you expect for `U` (0x55) and `A` (0x41): start bit, 8 bits with the LSB first, stop bit.',
        'Connect channel 0 to pin 1 (TX) and ground to ground. Capture one second with at least 1 million samples per second.',
        'Measure the width of one bit and calculate the baud rate.',
        'Add the UART decoder in PulseView, set 9600 baud, and compare with your drawing.',
        'Set the decoder to 19200 baud and look at what it shows now.',
      ],
      checks: [
        { ask: 'How wide is one bit in your capture?', unit: 's', min: 100e-6, max: 109e-6, low: 'You may have measured with another baud rate, or between two sample points: a cheap analyzer at a low sample rate is not exact.', high: 'About 208 µs means that you measured two bits. Use `U`: there, every edge is one bit after the last one.' },
        {
          ask: 'Which levels follow the start bit of `A`?',
          options: [
            { text: '1 0 0 0 0 0 1 0', correct: true, why: '`0x41` is `0100 0001`, and the lowest bit goes first.' },
            { text: '0 1 0 0 0 0 0 1', why: 'This is `0x41` as you write it on paper. The UART sends the other end first.' },
            { text: '1 0 1 0 1 0 1 0', why: 'This is `U`, the byte before it.' },
            { text: '0 1 1 1 1 1 0 1', why: 'All levels are inverted. Did you measure behind an RS-232 driver?' },
          ],
        },
        {
          ask: 'What does the decoder show at 19200 baud?',
          options: [
            { text: 'Wrong bytes, and frame errors', correct: true, why: 'It reads each real bit twice, and finds a 0 where the stop bit should be.' },
            { text: 'The right bytes, but at half the speed', why: 'A receiver cannot know the real speed. It samples at the times that you told it.' },
            { text: 'The right bytes, each of them twice', why: 'It reads each bit twice, not each byte. Two copies of a bit give another number.' },
          ],
        },
      ],
      expect: 'One bit lasts about 104 µs. `U` is a regular square pattern, because 0x55 changes at every bit, which makes it a good byte for measuring speed. `A` goes low (start), 1 0 0 0 0 0 1 0, high (stop). At 19200 the decoder shows wrong bytes and framing errors. If the picture is upside down, you are probably looking at an RS-232 signal, not at the pin of the chip.',
    },
    numeric({
      id: 'real-baud',
      vars: { clk: [8e6, 16e6], baud: [9600, 38400, 115200] },
      prompt: (v) => r`Design decision. The UART of a microcontroller makes its baud rate as $f_{clk} / (16 \cdot N)$, where $N$ is a whole number. The clock is ${si(v.clk, 'Hz')} and you want ${v.baud} baud. You choose the best $N$. What baud rate do you **really** get?`,
      hint: 'Calculate N as if it could have a fraction, round it, and go back.',
      answer: (v) => v.clk / (16 * Math.round(v.clk / (16 * v.baud))),
      unit: '',
      tolerance: 0.001,
      solution: (v) => {
        const ideal = v.clk / (16 * v.baud)
        const n = Math.round(ideal)
        const real = v.clk / (16 * n)
        const err = (real / v.baud - 1) * 100
        return `$N$ = ${v.clk} / (16 × ${v.baud}) = ${Number(ideal.toFixed(2))}, rounded to ${n}. Real rate: ${v.clk} / (16 × ${n}) = **${Number(real.toFixed(1))} baud**, an error of ${Number(err.toFixed(1))} %. ${Math.abs(err) > 2 ? 'This is more than 2 %, so do not use it. Take a slower baud rate, or a crystal such as 14.7456 MHz that divides exactly.' : 'This is within 2 %, so it is fine.'}`
      },
    }),
    {
      id: 'crc-16',
      kind: 'code',
      prompt: `A checksum shows if a message was damaged on the way. Modbus uses this **CRC-16**: start with \`0xFFFF\`. For each byte: XOR it into the CRC. Then do 8 times: remember the lowest bit, move the CRC one place to the right, and if the remembered bit was 1, XOR with \`0xA001\`.

Complete \`crc16\`.`,
      starter: `uint16_t crc16(const uint8_t *data, int n) {
  uint16_t crc = 0xFFFF;
  for (int i = 0; i < n; i++) {
    crc ^= data[i];
    // 8 times ...
  }
  return crc;
}
`,
      tests: [
        { text: 'No bytes: only the start value.', setup: 'uint8_t d[1] = {0};', call: 'crc16(d, 0)', expect: 0xffff },
        { text: 'One byte 0.', setup: 'uint8_t d[1] = {0};', call: 'crc16(d, 1)', expect: 0x40bf },
        { text: 'The test text of all CRC tables, "123456789".', setup: "uint8_t d[9] = {'1','2','3','4','5','6','7','8','9'};", call: 'crc16(d, 9)', expect: 0x4b37 },
        { text: 'One wrong bit gives another CRC.', setup: "uint8_t d[9] = {'1','2','3','4','5','6','7','8','8'};", call: 'crc16(d, 9) != 0x4B37', expect: 1 },
      ],
      solution: `uint16_t crc16(const uint8_t *data, int n) {
  uint16_t crc = 0xFFFF;
  for (int i = 0; i < n; i++) {
    crc ^= data[i];
    for (int k = 0; k < 8; k++) {
      bool low = crc & 1;
      crc >>= 1;
      if (low) crc ^= 0xA001;
    }
  }
  return crc;
}
`,
      hint: 'The lowest bit is lost in the shift, so look at it before.',
      why: 'A simple sum does not notice when two bytes change places or when two errors cancel. A CRC finds every single wrong bit and every damaged stretch of up to 16 bits. Test each CRC with "123456789": there are many versions with other start values, and a wrong one looks just as random.',
    },
    {
      id: 'lab-frame-builder',
      kind: 'lab',
      lab: 'frame-builder',
      prompt: 'Build a complete message byte by byte for a device on an RS-485 bus. **Modbus** is a common way for industrial devices to talk over a UART. Discover in which order the bytes of a number go, what one flipped bit does, and how a device says that it does not understand you.',
    },
    {
      id: 'set-command',
      kind: 'code',
      prompt: 'Your timer has a serial command line. Write `parse_set`: for a text like `set 90` it returns 90. The number must be from 1 to 5999, with nothing behind it. For every other text it returns −1. The text ends with a 0 byte.',
      starter: `int16_t parse_set(const char *s) {
  int16_t n = 0;
  for (int i = 4; s[i]; i++) n = n * 10 + (s[i] - '0');
  return n;
}
`,
      tests: [
        { text: 'A good command.', call: 'parse_set("set 90")', expect: 90 },
        { text: 'The largest value.', call: 'parse_set("set 5999")', expect: 5999 },
        { text: 'Zero is refused.', call: 'parse_set("set 0")', expect: -1 },
        { text: 'Too large, and it does not fit in 16 bits.', call: 'parse_set("set 70000")', expect: -1 },
        { text: 'A negative number.', call: 'parse_set("set -5")', expect: -1 },
        { text: 'Letters behind the number.', call: 'parse_set("set 12x")', expect: -1 },
        { text: 'Another command.', call: 'parse_set("sel 90")', expect: -1 },
        { text: 'A text that ends too early.', call: 'parse_set("se")', expect: -1 },
      ],
      solution: `int16_t parse_set(const char *s) {
  const char *word = "set ";
  for (int i = 0; i < 4; i++) {
    if (s[i] != word[i]) return -1;
  }
  int16_t n = 0;
  for (int i = 4; s[i]; i++) {
    if (s[i] < '0' || s[i] > '9') return -1;
    n = n * 10 + (s[i] - '0');
    if (n > 5999) return -1;
  }
  return n > 0 ? n : -1;
}
`,
      hint: 'Check the word letter by letter first, and stop at the first difference. In the number, check the range after every digit and not only at the end.',
      why: 'Everything that comes from outside is wrong until you have checked it. The range test inside the loop stops before `n` can overflow: 70000 would otherwise become 4464, which looks valid. The first loop stops at the first wrong letter, so it never reads behind the end of a short text. In the last line, `a ? b : c` is short for: b if a is true, otherwise c.',
    },
    numeric({
      id: 'display-clock',
      vars: { w: [128, 240, 320], h: [160, 240, 320], fps: [10, 25, 50] },
      prompt: (v) => `Design decision. A colour display has ${v.w} × ${v.h} pixels with 16 bits each. You want to send ${v.fps} complete pictures per second over one SPI data line. What SPI clock do you need at least?`,
      hint: 'SPI moves one bit per clock and has no start, stop or acknowledge bits.',
      answer: (v) => v.w * v.h * 16 * v.fps,
      unit: 'Hz',
      solution: (v) => {
        const f = v.w * v.h * 16 * v.fps
        return `One picture has ${v.w} × ${v.h} × 16 = ${v.w * v.h * 16} bits. × ${v.fps} = **${si(f, 'Hz')}**. Commands and gaps need more, so plan for about ${si(1.2 * f, 'Hz')}. I²C at 400 kHz would need ${Number(((v.w * v.h * 2 * 9) / 400e3).toPrecision(2))} s for one picture. ${f > 40e6 ? 'Many displays do not accept such a clock: send only the parts that change, or take a display with a parallel bus.' : 'Check in the datasheet that the display accepts this clock for writing.'}`
      },
    }),
    {
      id: 'packet-receiver',
      kind: 'code',
      prompt: `Real work: receive packets on a noisy line. A packet is \`0xAA\`, then LEN (1 to 8), then LEN data bytes, then CHECK = LEN XOR all data bytes.

\`on_byte\` gets one byte at a time and must remember where it is. After a good packet, \`good\` goes up by one and \`data[]\` holds its bytes. A wrong LEN or CHECK drops the packet, and the receiver waits for the next \`0xAA\`. The value \`0xAA\` can also appear inside the data.`,
      prelude: `
void on_byte(uint8_t b);
void feed(const uint8_t *p, int n) { for (int i = 0; i < n; i++) on_byte(p[i]); }
`,
      starter: `enum { WAIT_START, WAIT_LEN, WAIT_DATA, WAIT_CHECK };
uint8_t state = WAIT_START;
uint8_t data[8];
uint8_t len, count, check;
int good = 0;

void on_byte(uint8_t b) {
  switch (state) {
    case WAIT_START:
      if (b == 0xAA) state = WAIT_LEN;
      break;
    // the other three states
  }
}
`,
      tests: [
        { text: 'A good packet.', setup: 'uint8_t p[5] = {0xAA, 2, 0x10, 0x20, 0x32};\nfeed(p, 5);', call: 'good', expect: 1 },
        { text: 'Its data arrived.', setup: 'uint8_t p[5] = {0xAA, 2, 0x10, 0x20, 0x32};\nfeed(p, 5);', call: 'data[1]', expect: 0x20 },
        { text: 'Noise in front.', setup: 'uint8_t p[7] = {0x00, 0x7F, 0xAA, 2, 0x10, 0x20, 0x32};\nfeed(p, 7);', call: 'good', expect: 1 },
        { text: 'A wrong CHECK, then a good packet.', setup: 'uint8_t p[9] = {0xAA, 2, 0x10, 0x20, 0x33, 0xAA, 1, 5, 4};\nfeed(p, 9);', call: 'good', expect: 1 },
        { text: 'A LEN that is too large must not write outside the array.', setup: 'uint8_t p[14] = {0xAA, 200, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};\nfeed(p, 14);', call: 'good', expect: 0 },
        { text: 'A LEN of 0 is wrong too. The next good packet arrives.', setup: 'uint8_t p[7] = {0xAA, 0, 0, 0xAA, 1, 5, 4};\nfeed(p, 7);', call: 'good', expect: 1 },
        { text: 'The longest packet, 8 data bytes.', setup: 'uint8_t p[11] = {0xAA, 8, 1, 2, 3, 4, 5, 6, 7, 9, 1};\nfeed(p, 11);', call: 'good', expect: 1 },
        { text: '`0xAA` as data.', setup: 'uint8_t p[4] = {0xAA, 1, 0xAA, 0xAB};\nfeed(p, 4);', call: 'good', expect: 1 },
        { text: 'Two packets, one behind the other.', setup: 'uint8_t p[8] = {0xAA, 1, 5, 4, 0xAA, 1, 6, 7};\nfeed(p, 8);', call: 'good', expect: 2 },
      ],
      solution: `enum { WAIT_START, WAIT_LEN, WAIT_DATA, WAIT_CHECK };
uint8_t state = WAIT_START;
uint8_t data[8];
uint8_t len, count, check;
int good = 0;

void on_byte(uint8_t b) {
  switch (state) {
    case WAIT_START:
      if (b == 0xAA) state = WAIT_LEN;
      break;
    case WAIT_LEN:
      if (b < 1 || b > 8) { state = WAIT_START; break; }
      len = b;
      check = b;
      count = 0;
      state = WAIT_DATA;
      break;
    case WAIT_DATA:
      data[count++] = b;
      check ^= b;
      if (count == len) state = WAIT_CHECK;
      break;
    case WAIT_CHECK:
      if (b == check) good++;
      state = WAIT_START;
      break;
  }
}
`,
      hint: 'Draw the four states first. For each one: what do you do with the byte, and which state comes next?',
      why: 'A receiver never knows when the next byte comes, so it handles one byte and returns. That is a state machine. The check of LEN protects the memory: without it, one disturbed byte writes 200 bytes over other variables. In a product you also go back to the start state when no byte comes for some milliseconds.',
    },
  ],
} satisfies Lesson

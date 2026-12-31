import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

/** Next E12 value at or below `ohms`. */
const e12Below = (ohms: number) => {
  const decade = 10 ** Math.floor(Math.log10(ohms))
  return [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2].map((k) => k * decade).filter((x) => x <= ohms).at(-1)!
}
const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0')
const word = (n: number) => `${hex(n >> 8)} ${hex(n & 255)}`
/** Largest parallel resistor that keeps the off voltage at 3 V. */
const bleed = (v: { leak: number; rin: number }) => 1 / (v.leak / 3 - 1 / v.rin)

export default {
  id: 'industrial-io',
  title: 'Industrial I/O and fieldbuses',
  goal: 'After this you can wire 24 V sensors to a PLC, read a Modbus RTU frame, terminate a bus correctly and choose between Modbus, CAN and EtherCAT.',
  videos: [
    { id: 'B65detMhnoc', focus: 'Which way the current flows in sinking and sourcing inputs, and how PNP and NPN sensors fit them.' },
    { id: 'nug-e0OysCI', focus: 'RS-485 is the wiring and Modbus is the language on it: device addresses, function codes and registers.' },
    { id: 'oYps7vT708E', focus: 'Why CAN needs no master, and what the fields of a CAN frame are for.' },
    { id: 'bt9Px51eP6s', focus: 'The electrical side of RS-485: driver levels, receiver thresholds and unit loads.', optional: true },
    { id: 'k4KufZR6XYs', focus: 'How EtherCAT works, told by the director of its user group, so expect him to prefer it.', optional: true },
  ],
  notes: r`
**Factories use 24 V DC signals because they survive long cables and noise.** A common PLC input reads 0 below 5 V and 1 above 11 V.

| Sensor output | It connects the load to | Needs an input that is |
|---|---|---|
| PNP (sourcing) | +24 V | sinking (returns to 0 V) |
| NPN (sinking) | 0 V | sourcing (fed from +24 V) |

Three-wire colours: brown +24 V, blue 0 V, black output. PNP is usual in Europe and Brazil.

### Buses
- **RS-485** is only wiring: one twisted pair, the receiver reads the voltage *difference*. Up to about 1200 m at low speed. Put 120 Ω at the two ends only. Makers do not agree on the names A and B, so swap them if nothing answers.
- **Modbus RTU** is a language on RS-485. One master asks, one slave answers. Frame: address (1 byte), function (1), data, CRC check (2, low byte first). A silence of 3.5 characters ends a frame. Function 03 reads 16-bit holding registers. One character is 11 bits.
- **CAN**: any node may talk. If two start together, the lower identifier wins and nothing is lost. 120 Ω at both ends, so 60 Ω in total. At 1 Mbit/s keep it under 40 m.
- **EtherCAT**: Ethernet cable. One frame passes through every device, and each one reads and writes its part as the frame goes by. Shared clocks give sub-microsecond timing. Used for many servo axes with 1 ms cycles or faster.

Time on the wire: $t = \dfrac{11\,N}{baud}$ with $N$ characters and baud in bit/s. At 9600, one character takes 1.15 ms.

**Common mistake:** adding a terminator at every device. This overloads the drivers.
`,
  schematic: [
    { t: 'BAT', a: [0, 0], b: [0, 6], label: '24 V' },
    { t: 'W', a: [0, 0], b: [7, 0] }, { t: 'W', a: [7, 0], b: [7, 1] },
    { t: 'PNP', at: [6, 2], label: 'PNP sensor' }, { t: 'W', a: [4, 2], b: [6, 2] }, { t: 'TERM', at: [4, 2], label: 'detect' },
    { t: 'W', a: [7, 3], b: [12, 3] }, { t: 'R', a: [12, 3], b: [12, 6], label: 'PLC input 3.3 kΩ' },
    { t: 'W', a: [12, 6], b: [0, 6] }, { t: 'GND', at: [7, 6] },
  ],
  exercises: [
    {
      id: 'npn-on-sinking', kind: 'choice',
      prompt: 'The lamp on a new sensor lights when metal comes near, but the PLC input stays at 0 V. The PLC input is a resistor to 0 V, as drawn. What is wrong?',
      hint: 'Follow the current from +24 V through the PLC input. Is there a path?',
      schematic: [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: '24 V' },
        { t: 'W', a: [0, 0], b: [4, 0] }, { t: 'TERM', at: [4, 0], label: 'brown wire' },
        { t: 'NPN', at: [6, 4], label: 'sensor output' }, { t: 'W', a: [4, 4], b: [6, 4] }, { t: 'TERM', at: [4, 4], label: 'detect' },
        { t: 'W', a: [7, 5], b: [7, 6] }, { t: 'W', a: [7, 3], b: [12, 3] },
        { t: 'R', a: [12, 3], b: [12, 6], label: 'PLC input 3.3 kΩ' },
        { t: 'W', a: [12, 6], b: [0, 6] }, { t: 'GND', at: [7, 6] },
      ],
      options: [
        { text: 'An NPN sensor is on a sinking input, so no source feeds it', correct: true, why: 'The NPN output only connects black to 0 V, and the input also returns to 0 V. Nothing connects to +24 V, so no current can flow. Use a PNP sensor or an input group fed from +24 V.' },
        { text: 'The sensor is broken, because its output gives out no voltage', why: 'An open-collector NPN output never gives out voltage. It can only pull down. The lamp shows that the sensor detects correctly.' },
        { text: 'The input resistor is too large to let the sensor current flow', why: '3.3 kΩ is normal and gives about 7 mA at 24 V. The problem is a missing path to +24 V, not the resistor size.' },
        { text: 'The blue and brown supply wires are swapped at the terminals', why: 'With the supply reversed the sensor would not work, and its lamp would not follow the metal.' },
      ],
    },
    {
      id: 'wire-npn-sensor', kind: 'wire',
      prompt: 'Now make an **NPN** sensor work with a sourcing input. `Q1` is the output transistor inside the sensor, driven through the 10 kΩ on the board (terminal **detect**). `RIN` is the PLC input. Connect both so that about 7 mA flow through the input when the sensor detects.',
      hint: 'The NPN output can only connect its wire to 0 V. Where must the other side of the input go?',
      fixed: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 9], value: 24 }, { t: 'GND', at: [0, 9] }, { t: 'V', id: 'DET', a: [3, 6], b: [3, 9], value: 5 }, { t: 'GND', at: [3, 9] },
        { t: 'R', a: [3, 6], b: [7, 6], value: 10e3, label: '10 kΩ' }, { t: 'TERM', at: [7, 6], label: 'detect' }, { t: 'GND', at: [10, 9] },
      ],
      palette: [{ t: 'NPN', id: 'Q1', value: 100 }, { t: 'R', id: 'RIN', value: 3.3e3 }],
      analysis: { type: 'dc' }, probes: [{ at: [7, 6], name: 'Base' }],
      goals: [
        { text: 'Metal near: sensor current 6 to 8 mA', measure: { i: 'Q1' }, when: { DET: 5 }, min: 0.006, max: 0.008 },
        { text: 'Metal near: the input takes at least 150 mW, so it sees almost the full 24 V', measure: { p: 'RIN' }, when: { DET: 5 }, min: 0.15 },
        { text: 'No metal: the input gets nothing', measure: { p: 'RIN' }, when: { DET: 0 }, max: 1e-5 },
        { text: 'The sensor stays cool: at most 20 mW', measure: { p: 'Q1' }, when: { DET: 5 }, max: 0.02 },
      ],
      solution: [
        { t: 'W', a: [7, 6], b: [9, 6] }, { t: 'NPN', id: 'Q1', at: [9, 6], value: 100 }, { t: 'W', a: [10, 7], b: [10, 9] },
        { t: 'W', a: [10, 3], b: [10, 5] }, { t: 'R', id: 'RIN', a: [10, 0], b: [10, 3], value: 3.3e3 }, { t: 'W', a: [0, 0], b: [10, 0] },
      ],
    },
    {
      id: 'pnp-loop-fault', kind: 'fault',
      prompt: 'A PNP sensor should give 24 V to a PLC input while metal is near. Metal is there now, so `Q1` inside the sensor should be on. The input stays dark. `X1` is the plug of the black wire. Find the fault.',
      hint: 'Is there a supply at the sensor? Does the voltage come out of it? Does it arrive?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 8], value: 24 }, { t: 'FUSE', id: 'F1', a: [0, 0], b: [4, 0], value: 0.5 }, { t: 'W', a: [4, 0], b: [7, 0] }, { t: 'W', a: [7, 0], b: [7, 1] },
        { t: 'PNP', id: 'Q1', at: [6, 2], value: 100 }, { t: 'W', a: [4, 2], b: [6, 2] }, { t: 'R', a: [4, 2], b: [4, 8], value: 47e3, label: '47 kΩ in the sensor' },
        { t: 'W', a: [7, 3], b: [8, 3] }, { t: 'SW', id: 'X1', a: [8, 3], b: [12, 3], closed: true }, { t: 'R', a: [12, 3], b: [12, 8], value: 3.3e3, label: 'PLC input 3.3 kΩ' }, { t: 'W', a: [0, 8], b: [12, 8] }, { t: 'GND', at: [0, 8] },
      ],
      faults: [
        { id: 'F1', how: 'open', why: 'No voltage behind the fuse, so the sensor has no supply and its lamp is dark. Look for a pinched cable before you replace the fuse.' },
        { id: 'Q1', how: 'open', why: 'The sensor has its 24 V and wants to switch, but its output stays at 0 V. The output transistor is dead, often from a short to 0 V on the black wire.' },
        { id: 'X1', how: 'open', why: 'The sensor output gives almost 24 V, and the PLC terminal has 0 V. The black wire or its plug is broken between them.' },
      ],
    },
    numeric({
      id: 'register-decode',
      vars: { raw: [253, 317, 684, 1022], second: [300, 512] },
      prompt: (v) => r`You ask slave 1 for two holding registers. Without the CRC, the answer is:

~~~
01 03 04 ${word(v.raw)} ${word(v.second)}
~~~

The manual says the first register is temperature in units of 0.1 °C, high byte first. What is the **temperature** in °C?`,
      hint: 'The bytes are: address, function, number of data bytes, then the registers.',
      answer: (v) => v.raw / 10,
      unit: '°C', tolerance: 0.001,
      solution: (v) => r`01 = slave address, 03 = read holding registers, 04 = four data bytes follow.

The first register is ${word(v.raw)}: ${v.raw >> 8} × 256 + ${v.raw & 255} = ${v.raw}.

${v.raw} × 0.1 °C = **${v.raw / 10} °C**`,
    }),
    {
      id: 'frame-builder-lab', kind: 'lab', lab: 'frame-builder',
      prompt: 'Build Modbus requests byte by byte. Find out in which order the bytes of a value and of the CRC go on the wire, and how a device reacts to a damaged frame compared with a correct frame that it cannot fulfil.',
    },
    {
      id: 'decode-in-c', kind: 'code',
      prompt: 'Write `temperature(f)` for a reply to function 03 with one register. `f[0]` is the address, `f[1]` the function, `f[2]` the number of data bytes, then the register, high byte first. It holds a **signed** temperature in units of 0.1 °C. Return this number. If the device answered with an exception (the top bit of the function byte is set), return −32768.',
      starter: `int temperature(const uint8_t *f) {
  return f[4] * 256 + f[3];
}
`,
      tests: [
        { text: '25.3 °C', setup: 'uint8_t f[] = {1, 3, 2, 0x00, 0xFD};', call: 'temperature(f)', expect: 253 },
        { text: '40.0 °C needs both bytes.', setup: 'uint8_t f[] = {1, 3, 2, 0x01, 0x90};', call: 'temperature(f)', expect: 400 },
        { text: 'Frost: −5.0 °C.', setup: 'uint8_t f[] = {1, 3, 2, 0xFF, 0xCE};', call: 'temperature(f)', expect: -50 },
        { text: 'Exception 2: this register does not exist.', setup: 'uint8_t f[] = {1, 0x83, 2};', call: 'temperature(f)', expect: -32768 },
      ],
      solution: `int temperature(const uint8_t *f) {
  if (f[1] & 0x80) return -32768;
  return (int16_t)((uint16_t)f[3] << 8 | f[4]);
}
`,
      hint: 'Check the function byte first. An exception frame is shorter, so there is no register to read.',
      why: 'A negative number needs no special code: the 16 bits are the two\'s complement already. The special return value matters, because a wrong frame that looks like 0.0 °C could switch on a heater.',
    },
    numeric({
      id: 'frame-time', reps: 3,
      vars: { bytes: [8, 25, 45], baud: [9600, 19200, 38400, 115200] },
      prompt: (v) => r`How long does a Modbus RTU frame of ${v.bytes} bytes take on the wire at ${v.baud} baud? One character is 11 bits.`,
      answer: (v) => (v.bytes * 11) / v.baud, unit: 's',
      hint: 'Count all bits, then divide by the bits per second.',
      solution: (v) => r`${v.bytes} × 11 = ${v.bytes * 11} bits. ${v.bytes * 11} ÷ ${v.baud} = **${si((v.bytes * 11) / v.baud, 's')}**.`,
    }),
    numeric({
      id: 'poll-time',
      vars: { baud: [9600, 19200], regs: [2, 10, 20], slaves: [5, 12] },
      prompt: (v) => r`A master reads ${v.regs} holding registers from each of ${v.slaves} energy meters over Modbus RTU at ${v.baud} baud (11 bits per character). A request is 8 characters. A response is 5 characters plus 2 per register. There are two silent gaps of 3.5 characters per exchange, and each meter needs 10 ms to think. How long does **one round of all meters** take?`,
      hint: 'Add all characters of one exchange first, including the gaps. Then turn them into time.',
      answer: (v) => v.slaves * (((8 + 5 + 2 * v.regs + 7) * 11) / v.baud + 0.01),
      unit: 's',
      solution: (v) => {
        const n = 20 + 2 * v.regs
        const one = (n * 11) / v.baud + 0.01
        return r`Characters per exchange: 8 + (5 + 2 × ${v.regs}) + 2 × 3.5 = ${n}.

Time on the wire: ${n} × 11 ÷ ${v.baud} = ${si((n * 11) / v.baud, 's')}.

With 10 ms thinking time: ${si(one, 's')} per meter.

${v.slaves} meters: ${v.slaves} × ${si(one, 's')} = **${si(v.slaves * one, 's')}**

Good for energy meters. Much too slow for closing a motion loop.`
      },
    }),
    {
      id: 'can-ohmmeter', kind: 'choice',
      prompt: 'A CAN bus gives random errors. You switch **all power off** and measure 120 Ω between CAN-H and CAN-L. What do you conclude?',
      hint: 'What do two equal resistors in parallel give?',
      options: [
        { text: 'One of the two end terminators is missing or disconnected', correct: true, why: 'Two 120 Ω terminators in parallel measure 60 Ω. Seeing 120 Ω means only one is in circuit, so signals reflect at the other end.' },
        { text: 'The bus is healthy, because each terminator is 120 Ω', why: 'You measure both terminators in parallel, not one of them. A healthy bus shows about 60 Ω.' },
        { text: 'There is a short circuit between CAN-H and CAN-L', why: 'A short would read close to 0 Ω. The reading here is higher than normal, not lower.' },
        { text: 'There is one terminator too many along the cable', why: 'Three 120 Ω terminators in parallel would read 40 Ω. Extra terminators lower the reading.' },
      ],
    },
    {
      id: 'can-arbitration', kind: 'grid', look: 'timing',
      prompt: 'Two CAN nodes start at the same moment. Each column is one bit of the identifier. On the bus a **0 always wins** over a 1. A node that sends 1 and reads 0 has lost and goes silent, which counts as 1. Fill in the **bus**, and mark in **A on** where node A is still in the race after comparing this bit.',
      rows: [
        { label: 'node A', given: '01100101011' }, { label: 'node B', given: '01100100111' },
        { label: 'bus', answer: '01100100111' }, { label: 'A on', answer: '11111110000' },
      ],
      hint: 'Go bit by bit until the two nodes differ for the first time. After that only one of them sends.',
      why: 'The first seven bits are equal, so nobody notices anything. In the eighth, A sends 1 and reads 0: it stops, and B goes on without any damage to its frame. That is why the lower identifier has the higher priority. A tries again when the bus is free.',
    },
    {
      id: 'failsafe-bias', kind: 'circuit',
      prompt: 'When nobody sends on an RS-485 bus, the two 120 Ω terminators (60 Ω together) pull A and B to the same voltage, and receivers read random bits. The resistors `RB1` and `RB2` give the idle bus a small difference. A receiver needs 200 mV: design for 220 mV or more, but take at most 5 mA from the supply.',
      hint: 'One current flows through all three resistances. What current gives 220 mV on 60 Ω?',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 9], value: 5 }, { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'R', id: 'RB1', a: [5, 0], b: [5, 3], value: 4.7e3 },
        { t: 'R', a: [5, 3], b: [5, 6], value: 60, label: '2 × 120 Ω' }, { t: 'R', id: 'RB2', a: [5, 6], b: [5, 9], value: 4.7e3 },
        { t: 'W', a: [5, 3], b: [9, 3] }, { t: 'TERM', at: [9, 3], label: 'A' }, { t: 'W', a: [5, 6], b: [9, 6] }, { t: 'TERM', at: [9, 6], label: 'B' }, { t: 'W', a: [0, 9], b: [5, 9] }, { t: 'GND', at: [0, 9] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [9, 3], name: 'A' }, { at: [9, 6], name: 'B' }],
      adjust: [{ id: 'RB1', min: 100, max: 10e3, e12: true }, { id: 'RB2', min: 100, max: 10e3, e12: true }],
      goals: [
        { text: 'Idle difference A − B, at least 220 mV', measure: { v: [9, 3], to: [9, 6] }, min: 0.22 },
        { text: 'Current from the supply, at most 5 mA', measure: { i: 'RB1' }, max: 0.005 },
        { text: 'B stays near the middle of the supply, 2.1 to 2.6 V', measure: { v: [9, 6] }, min: 2.1, max: 2.6 },
      ],
      solution: { RB1: 560, RB2: 560 },
    },
    {
      id: 'crc-in-c', kind: 'code',
      prompt: 'Write the Modbus CRC. `crc16(data, n)` starts with 0xFFFF. For each byte: XOR it into the CRC, then eight times: if the lowest bit is 1, shift right by one and XOR with 0xA001, else only shift. The starter forgets one of these cases.',
      starter: `uint16_t crc16(const uint8_t *data, int n) {
  uint16_t crc = 0xFFFF;
  for (int i = 0; i < n; i++) {
    crc ^= data[i];
    for (int bit = 0; bit < 8; bit++) {
      crc >>= 1;
      if (crc & 1) crc ^= 0xA001;
    }
  }
  return crc;
}
`,
      tests: [
        { text: 'No bytes: the start value.', setup: 'uint8_t d[] = {0};', call: 'crc16(d, 0)', expect: 0xffff },
        { text: 'Slave 17, three registers from 107. On the wire: 76 87.', setup: 'uint8_t d[] = {17, 3, 0, 107, 0, 3};', call: 'crc16(d, 6)', expect: 0x8776 },
        { text: 'Over a good frame with its CRC the result is 0.', setup: 'uint8_t d[] = {17, 3, 0, 107, 0, 3, 0x76, 0x87};', call: 'crc16(d, 8)', expect: 0 },
      ],
      solution: `uint16_t crc16(const uint8_t *data, int n) {
  uint16_t crc = 0xFFFF;
  for (int i = 0; i < n; i++) {
    crc ^= data[i];
    for (int bit = 0; bit < 8; bit++) {
      if (crc & 1) crc = crc >> 1 ^ 0xA001;
      else crc >>= 1;
    }
  }
  return crc;
}
`,
      hint: 'When must the lowest bit be tested: before or after the shift?',
      why: 'The bit that decides is the one that falls out, so it must be read before the shift. The test with the finished frame is how every receiver checks a message: calculate over everything, and expect zero.',
    },
    {
      id: 'pick-the-bus', kind: 'match',
      prompt: 'Match each job with the best connection.',
      pairs: [
        ['Read 20 energy meters once per second over 600 m', 'Modbus RTU on RS-485'],
        ['Link battery, motor drives and display inside a vehicle', 'CAN'],
        ['Move 16 servo axes together with a 1 ms cycle', 'EtherCAT'],
        ['Tell a PLC that a cylinder has reached its end', '24 V PNP digital signal'],
      ],
      why: 'Match speed, distance and number of signals. Modbus RTU is slow, simple and long. CAN is robust and lets every node report by itself. EtherCAT gives tight timing for motion. One yes/no signal needs only one wire, not a bus.',
    },
    {
      id: 'modbus-crc', kind: 'build',
      prompt: `Build a Modbus RTU request with Python and check its CRC. No hardware needed. The request asks slave 17 for 3 holding registers from register address 107.

\`\`\`python
def crc16(data):
    crc = 0xFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            crc = (crc >> 1) ^ 0xA001 if crc & 1 else crc >> 1
    return crc

body = bytes([17, 3, 0, 107, 0, 3])
frame = body + crc16(body).to_bytes(2, 'little')
print(frame.hex(' '))
print(crc16(frame))
\`\`\``,
      steps: [
        'Before running it, write down the first six bytes in hexadecimal and name each one.',
        'Save the code as `modbus.py` and run `python3 modbus.py`. Then add `print(crc16(body))` and run it again.',
        'Damage one bit: `bad = bytearray(frame)`, then `bad[3] ^= 1`. Print `crc16(bad)`.',
        'If you have a USB to RS-485 adapter and a Modbus sensor, change address and register to the values in its manual and send the frame.',
      ],
      checks: [
        { ask: 'crc16(body), as a decimal number', unit: '', min: 34677.5, max: 34678.5, low: 'Check the six bytes: 17, 3, 0, 107, 0, 3. They are decimal numbers here.', high: 'Check the constant 0xA001 and the start value 0xFFFF.' },
        { ask: 'What does the program print for the CRC over the whole good frame, and for the damaged one?', options: [
          { text: '0 for the good frame, another number for the damaged one', correct: true, why: 'A receiver does exactly this. If the result is not 0, it stays silent and the master tries again.' },
          { text: 'The same number for both, because only one bit changed', why: 'A CRC finds every single wrong bit. If you see equal numbers, bad was built from frame but never changed.' },
          { text: 'A number other than 0 for the good frame too', why: 'Then the two CRC bytes are in the wrong order. Modbus sends the low byte first, so use little.' },
        ] },
      ],
      expect: 'The frame is `11 03 00 6b 00 03 76 87` and the CRC over the whole good frame is 0. That is how a receiver checks it. A damaged frame gives a value other than 0. If you see `87 76` at the end, the byte order is wrong: Modbus sends the CRC low byte first.',
    },
    numeric({
      id: 'leaky-sensor',
      vars: { leak: [1.7e-3, 2e-3, 2.5e-3], rin: [3.3e3, 4.7e3] },
      prompt: (v) => r`A two-wire proximity sensor leaks ${si(v.leak, 'A')} when it is off. The PLC input behaves like ${si(v.rin, 'Ω')} to 0 V, so the input sits at ${si(v.leak * v.rin, 'V')} and is not a safe 0. You add a resistor in parallel with the input to bring it down to 3 V. What is the **largest resistor** that does this?`,
      hint: 'What total resistance gives 3 V with the leakage current?',
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: '24 V' },
        { t: 'W', a: [0, 0], b: [5, 0] }, { t: 'I', a: [5, 0], b: [5, 3], label: `leakage ${si(v.leak, 'A')}` },
        { t: 'DOT', at: [5, 3] }, { t: 'R', a: [5, 3], b: [5, 6], label: 'Rp' },
        { t: 'W', a: [5, 3], b: [10, 3] }, { t: 'R', a: [10, 3], b: [10, 6], label: `input ${si(v.rin, 'Ω')}` },
        { t: 'W', a: [10, 6], b: [0, 6] }, { t: 'GND', at: [5, 6] },
      ],
      answer: bleed,
      unit: 'Ω',
      solution: (v) => {
        const total = 3 / v.leak
        const part = e12Below(bleed(v))
        return r`Total resistance needed: 3 V ÷ ${si(v.leak, 'A')} = ${si(total, 'Ω')}.

$$\frac{1}{R_p} = \frac{1}{R_{total}} - \frac{1}{R_{in}}$$

$R_p$ = 1 ÷ (1/${si(total, 'Ω')} − 1/${si(v.rin, 'Ω')}) = **${si(bleed(v), 'Ω')}**

Design choice: take the next lower E12 value, ${si(part, 'Ω')}. When the sensor is on, up to 24 V is across it: 24² ÷ ${si(part, 'Ω')} = ${si(576 / part, 'W')}. Use a resistor rated for at least twice that. A three-wire sensor avoids the problem.`
      },
    }),
  ],
} satisfies Lesson

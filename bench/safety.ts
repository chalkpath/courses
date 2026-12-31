import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'safety',
  title: 'Electrical safety, mains and ESD',
  goal: 'After this you can decide which jobs are safe for you, and set up a bench where one mistake does not hurt you or your parts.',
  videos: [
    { id: 'BGD-oSwJv3E', focus: 'Why "volts or amps" is the wrong question: voltage, body resistance, path and time act together. Watch the demonstrations, never copy them.' },
    { id: 'ILBjnZq0n8s', focus: 'How an RCD (called GFCI in the USA, DR in Brazil) compares two currents, and what it cannot detect.' },
    { id: 'pWhtyz-UFZc', focus: 'What electrostatic discharge does to parts and which simple habits prevent it.' },
    { id: 'pXZtk68B3zY', optional: true, focus: 'Why capacitors stay dangerous after the plug is out, and how a professional discharges them. Watch only: you will not work on such equipment in this course.' },
    { id: 'n3urBpFIBgY', optional: true, focus: 'What the ratings on a lithium pack mean, and where and how to charge it.' },
  ],
  notes: r`Current through the body does the harm, and voltage drives it: $I = V/R$, with $I$ in amperes, $V$ in volts and body resistance $R$ in ohms.

| 60 Hz current, hand to hand | Typical effect |
|---|---|
| about 1 mA | you feel it |
| about 10 mA | muscles lock, you may not let go |
| 30 mA and more | the heart can stop pumping |

**Course rule: never open, build or probe anything connected to mains (127 V or 220 V).** Use batteries, USB, or a certified adapter of 24 V or less. An RCD trips at 30 mA leaking to earth. It does not see current from live to neutral through you. **If someone is being shocked, do not touch them: cut the power first, then call 192 or 193 (Brazil).**

- **Capacitors** stay charged after unplugging. Never short one with a screwdriver.
- **Lithium cells**: use a charger made for that cell, watch it, charge away from things that burn. Never short, pierce, crush or solder to a cell. Swollen or damaged: stop using it. If it burns or smokes: leave, close the door, call 193 (Brazil).
- **Soldering**: flux smoke harms the lungs, so pull it away from your face. Lead stays on fingers, so wash hands before you eat. Wear eye protection.
- **ESD** (electrostatic discharge): you feel a spark at about 3000 V; chips can die below that. Use a wrist strap with a 1 MΩ resistor, only on unpowered low-voltage work. Clip it to an ESD mat or a ready-made ESD earth plug, never to a home-made wire in a socket.
- **Oscilloscope**: its ground clip is wired to mains earth.

Common mistake: "127 V is safe". It is not.`,
  exercises: [
    numeric({
      id: 'body-current',
      vars: { v: [127, 220], rb: [1000, 1300, 2000] },
      prompt: ({ v, rb }) => `On paper: a person touches a ${v} V live wire with one hand while the other hand holds an earthed metal tap. At this voltage the body path is about ${si(rb, 'Ω')}. What current flows through the person?`,
      hint: 'The body is just a resistor between live and earth.',
      answer: ({ v, rb }) => v / rb,
      unit: 'A',
      solution: ({ v, rb }) => r`$I = V/R$ = ${v} V / ${si(rb, 'Ω')} = **${si(v / rb, 'A')}**. That is ${(v / rb / 0.03).toFixed(1)} times the 30 mA level where the heart is at risk. An RCD does not make this current smaller: it only cuts it quickly.`,
    }),
    {
      id: 'rcd-blind-spot', kind: 'choice',
      prompt: 'A socket is protected by a working 30 mA RCD. In which accident does the RCD stay on while the person is being shocked?',
      hint: 'The RCD compares the current going out on live with the current coming back on neutral.',
      options: [
        { text: 'One hand on live, the other on neutral, standing on dry wood', correct: true, why: 'All the current that leaves on live returns on neutral. The two currents are equal, so the RCD sees a normal load. This is why "I have an RCD" never makes live work safe.' },
        { text: 'One hand on live, bare feet on a wet concrete floor', why: 'Part of the current returns through the floor to earth, not through neutral. The difference is far above 30 mA, so the RCD trips.' },
        { text: 'A hand on a metal case that touches live and has lost its earth wire', why: 'Current goes through the person to earth and is missing on neutral. The RCD trips. The shock is felt, but it is short.' },
        { text: 'A hand on live while the other hand holds an earthed water pipe', why: 'The current returns by the pipe, so it is missing on neutral. The RCD detects exactly this.' },
      ],
    },
    {
      id: 'missing-current', kind: 'tap',
      prompt: 'On paper: a person with bare feet on a wet floor touches the live wire while a lamp is on. Tap every part that carries **only** current that never comes back through the neutral wire. This missing current is what makes an RCD trip.',
      hint: 'Neutral is the lower wire. The floor leads to earth on its own way.',
      parts: [
        { t: 'AC', a: [0, 0], b: [0, 8], label: '127 V' }, { t: 'FUSE', id: 'F1', a: [0, 0], b: [4, 0], label: 'F1' }, { t: 'W', a: [4, 0], b: [11, 0] },
        { t: 'LAMP', id: 'H1', a: [6, 0], b: [6, 8], label: 'H1 lamp' }, { t: 'W', a: [6, 8], b: [0, 8] }, { t: 'GND', at: [0, 8], label: 'earth' },
        { t: 'R', id: 'BODY', a: [11, 0], b: [11, 4], label: 'body' }, { t: 'R', id: 'FLOOR', a: [11, 4], b: [11, 8], label: 'wet floor' }, { t: 'GND', at: [11, 8], label: 'earth' },
        { t: 'DOT', at: [6, 0] },
      ],
      answer: ['BODY', 'FLOOR'],
      why: 'The current through the body goes into the floor and returns through the earth, not through neutral. Live then carries more than neutral, and the RCD trips at a difference of 30 mA at the latest.',
      wrong: {
        H1: 'The lamp current returns on neutral. Live and neutral are equal for it, so the RCD ignores it.',
        F1: 'The fuse carries the lamp current and the body current together. It is made for many amperes and does not notice 100 mA.',
      },
    },
    {
      id: 'capacitor-order', kind: 'order',
      prompt: 'You watch a qualified technician make a large, charged capacitor safe inside an unplugged power supply. Put the actions in the correct order.',
      hint: 'A meter that reads 0 V proves something only if you know that the meter works.',
      steps: [
        'Switch off, pull the plug and keep the plug in sight',
        'With the plug out, check the meter on a known voltage source',
        'Measure the voltage on the capacitor',
        'Connect an insulated discharge resistor across the capacitor',
        'Measure the capacitor again and confirm it is near 0 V',
      ],
      why: 'First remove the source, then prove the meter, then measure so you know what you are dealing with. A resistor limits the discharge current; a screwdriver does not. The last measurement matters because a resistor can be broken or make poor contact. A capacitor can also recover some voltage by itself, so many technicians leave the resistor connected.',
    },
    numeric({
      id: 'discharge-resistor',
      vars: { v: [180, 311], rd: [2200, 4700, 10000] },
      prompt: ({ v, rd }) => `On paper: the main capacitor of a power supply holds ${v} V. The technician connects a ${si(rd, 'Ω')} discharge resistor. What power does the resistor take at the first instant?`,
      hint: 'You know the voltage across the resistor and its resistance.',
      answer: ({ v, rd }) => v * v / rd,
      unit: 'W',
      solution: ({ v, rd }) => r`$P = V^2/R$ = (${v} V)² / ${si(rd, 'Ω')} = **${si(v * v / rd, 'W')}** at the start. It then falls as the capacitor empties. The current starts at only ${si(v / rd, 'A')}. With a screwdriver of about 0.1 Ω total resistance the first current would be ${si(v / 0.1, 'A')}: a loud flash, melted metal and possible eye injury.`,
    }),
    {
      id: 'earth-wire', kind: 'circuit',
      prompt: 'On paper only: inside a metal machine the live wire of 127 V has come loose and touches the case. RLINE is the wire from the supply, RE the earth wire of the case with its way back to the supply, BODY a person who touches the case. The 16 A breaker (an automatic switch) opens at once only at 80 A or more. With the bad earth wire of 10 Ω only 12 A flow: the breaker stays on, and the case stays at 121 V. Make RE good enough. The 50 V below are **not safe to touch**: they still drive more than 30 mA through this body, and are accepted only for the instant until the breaker opens. Real earth wiring is work for an electrician.',
      hint: 'The case is the middle point of a divider made by two wires.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 7], value: 127 }, { t: 'GND', at: [0, 7] }, { t: 'R', id: 'RLINE', a: [0, 0], b: [5, 0], value: 0.5 },
        { t: 'R', id: 'RE', a: [5, 0], b: [5, 7], value: 10 }, { t: 'W', a: [5, 0], b: [11, 0] }, { t: 'R', id: 'BODY', a: [11, 0], b: [11, 7], value: 1300 },
        { t: 'W', a: [0, 7], b: [11, 7] }, { t: 'DOT', at: [5, 0] }, { t: 'DOT', at: [5, 7] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [11, 0], name: 'Case' }],
      adjust: [{ id: 'RE', min: 0.1, max: 10, step: 0.1 }],
      goals: [
        { text: 'Current in the live wire, at least 80 A so that the breaker opens at once', measure: { i: 'RLINE' }, min: 80 },
        { text: 'Voltage on the case until then, at most 50 V', measure: { v: [11, 0] }, max: 50 },
      ],
      solution: { RE: 0.3 },
    },
    {
      id: 'lithium-habits', kind: 'choice',
      prompt: 'You use a bare 18650 lithium-ion cell (3.6 V nominal) in a robot. Select every safe habit. (CC/CV means constant current, then constant voltage.)',
      options: [
        { text: 'Charge it with a CC/CV charger that stops at the 4.2 V the datasheet states', correct: true, why: 'Constant current, then constant voltage, with the limit from the datasheet. Overcharging is a main cause of lithium fires.' },
        { text: 'Add a protection circuit and a fuse close to the cell', correct: true, why: 'A bare cell can deliver tens of amperes into a short. Protection cuts overcharge, over-discharge and overcurrent, and the fuse still works if the electronics fail.' },
        { text: 'Carry spare cells in a closed plastic box', correct: true, why: 'Keys or coins can short a loose cell. A case keeps metal away from the terminals.' },
        { text: 'Solder wires quickly onto the cell with a hot, powerful iron', why: 'The heat damages the seal and the separator inside. Use a holder, or buy cells with welded tabs.' },
        { text: 'Recover a cell that has been at 0.5 V for months by charging it slowly', why: 'Deep discharge can dissolve copper inside the cell and later cause an internal short. Recycle it.' },
        { text: 'Keep using a slightly swollen cell while its voltage is normal', why: 'Swelling is gas from internal damage. Normal voltage does not prove the cell is healthy.' },
      ],
    },
    {
      id: 'strap-resistor', kind: 'choice',
      prompt: 'An ESD wrist strap has a 1 MΩ resistor in its cord. Your multimeter confirms 1 MΩ. Why is it there?',
      hint: 'Calculate the current if you touch 220 V by accident, with and without 1 MΩ.',
      options: [
        { text: 'It limits the current through you if you touch a live voltage', correct: true, why: '220 V / 1 MΩ = 0.22 mA, too small to feel for most people. Static charge is tiny, so it still drains in a fraction of a second. It is a last defence, not a permit to work on live circuits.' },
        { text: 'It must store your static charge until you leave the bench', why: 'A resistor does not store charge. It lets charge flow slowly to ground.' },
        { text: 'It shows the strap is broken, since a good strap reads 0 Ω', why: 'A direct 0 Ω connection to earth would be dangerous. About 1 MΩ is exactly what you want to measure.' },
        { text: 'It raises your body voltage to the same level as the chip', why: 'The strap brings you to the potential of the mat and the ground. The resistor changes only how fast this happens.' },
      ],
    },
    {
      id: 'bench-audit', kind: 'build',
      prompt: 'Make your own work place safe before you buy any more tools. You need no measurements inside mains equipment.',
      steps: [
        'Choose a dry table with a surface that does not burn easily. Remove drinks and metal jewellery.',
        'Find the RCD in your electrical panel. If the panel is wet, hot, damaged or shows bare metal parts or wires, do not touch it and call an electrician. With dry hands you may open the small door, but never remove the cover behind it. Make sure that nobody depends on a medical device at home, save open work on computers, then press the TEST button of the RCD.',
        'Choose one power strip with a switch you can reach without crossing the bench. Everything on the bench goes through it.',
        'Look at every adapter and cable. If you can already see damage, switch off its circuit at the panel before you touch it. Unplug each one by the plug, then check its whole length. Stop using any with cracks, bare wire, a broken plug or no certification mark.',
        'Plan the soldering corner: moving air that takes smoke away from your face, safety glasses, a stable iron stand.',
        'Choose a place for charging lithium cells: hard, non-burning surface, nothing flammable within one metre, and you nearby.',
        'Write the course rule on paper and fix it to the wall: batteries, USB or a certified adapter, 24 V or less, never mains.',
      ],
      checks: [
        {
          ask: 'Time yourself: hands at work on the bench, then switch off everything with one hand. How long does it take?', unit: 's', min: 0.1, max: 2,
          low: 'That is faster than a hand can move. Start with your hands where you really work.',
          high: 'Move the power strip or its switch to the front of the bench, on the side of your free hand, and try again.',
        },
        {
          ask: 'You pressed TEST on the RCD. Which conclusion is right?',
          options: [
            { text: 'It works if it switched off at once and could be reset. In any other case, or without an RCD, an electrician must look at it', correct: true, why: 'TEST makes a real difference between live and neutral inside the device. An RCD that stays on would also stay on during an accident.' },
            { text: 'If it stayed on, the house has no fault and everything is fine', why: 'TEST creates the fault on purpose. Staying on means that the RCD itself is broken or has no supply.' },
            { text: 'If it switched off, I may now work on live wires', why: 'An RCD does not see current from live to neutral through you, and even a detected shock hurts. The course rule stays.' },
          ],
        },
      ],
      expect: 'The RCD must switch off at once when you press TEST, and it must reset. If it does not trip, or if your home has no RCD, ask an electrician: do not repair it yourself. You should be able to cut all bench power in under 2 seconds with one hand. No damaged cable should remain on the bench.',
    },
  ],
} satisfies Lesson

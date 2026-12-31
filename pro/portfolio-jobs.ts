import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const loaded = (v: { v: number; r: number; load: number }) => {
  const p = v.r * v.load / (v.r + v.load)
  return v.v * p / (v.r + p)
}
const delay = (v: { r: number; c: number }) => v.r * v.c * Math.log(3.3 / (3.3 - 2.31))
const quote = (v: { h: number; rate: number }) => v.h * v.rate * 1.25 + 180

export default {
  id: 'portfolio-jobs',
  title: 'Portfolio, interviews and the first job',
  goal: 'After this you can present a project so that an engineer trusts it, answer typical circuit questions aloud, and price a small job.',
  videos: [
    { id: 'aODkA2mrimQ', focus: 'How a working designer learned PCB design, what he thinks of courses and certificates, and why finished boards count.' },
    { id: 't1FOc1FpCfg', focus: 'What the owner of a design company looks for in a PCB job interview.' },
    { id: 'lXSY6zxpBC4', focus: 'One op-amp interview question, solved aloud; pause it and answer first.' },
    { id: 'YlYM85tsi8o', optional: true, focus: 'Interview tips from an experienced design engineer; an old video, but the advice has aged well.' },
    { id: 'mN_YGKt_ijk', optional: true, focus: 'Five career tips for new electronics engineers.' },
  ],
  notes: r`An employer asks one thing: "can this person finish a board that works?" A portfolio answers with proof.

### One project page
1. The problem and three key requirements, with numbers.
2. Block diagram, then your *decisions*: "buck instead of LDO, because the LDO would lose 1.7 W".
3. Schematic (PDF), layout pictures, source files.
4. **Measurements:** scope pictures with scales, a table of required against measured.
5. **What went wrong** in revision A and how you found it.

Two finished and measured boards say more than ten renders. Mark clearly what you copied, and from where.

### In the interview
Think aloud: say what you assume, draw, estimate, then calculate. Check the limits ("what if the load is open?"). "I do not know, but I would measure it like this" is a good answer.

Typical basics: loaded divider, RC time, LDO against buck, MOSFET losses, op-amp with feedback, why decouple, how to debug a dead board.

### Ways in
Repair and test technician, PCB designer, firmware for small devices, design work beside your present job, open hardware. Each gives you real failures to learn from.

**Pricing:** hours × rate, plus a reserve, plus outside costs. Write down what is included, how many revisions, and who owns the files.

**Common mistake:** waiting until you feel ready. Publish revision A. Under a reserved title or a signature, the rules from the last lesson apply.`,
  exercises: [
    {
      id: 'portfolio-entry', kind: 'choice',
      prompt: 'You have space for one line about your motor controller on your CV. Which one would convince a hardware lead?',
      options: [
        { text: '12 V, 2 A motor controller: ±2 % speed, 4 layers, report online', correct: true, why: 'It has numbers, a finished result and a link to proof. It also invites a technical question that you can answer well.' },
        { text: 'Passionate about electronics, motors, robots and innovation', why: 'Everybody can write this, and nothing in it can be checked.' },
        { text: 'KiCad (expert), STM32 (expert), PID (expert), soldering (expert)', why: 'A list of tools says nothing about results. "Expert" invites the hardest question of the day.' },
        { text: 'Completed over 300 video lessons on electronics and control', why: 'This shows patience, but the reader needs to see what you can build after them.' },
      ],
    },
    numeric({
      id: 'interview-divider',
      hint: 'The load is in parallel with the lower resistor.',
      vars: { v: [5, 12], r: [10000], load: [10000, 22000, 47000] },
      prompt: v => r`Interview question: "Two ${si(v.r, 'Ω')} resistors divide ${si(v.v, 'V')} by two. Now I connect a ${si(v.load, 'Ω')} load to the output. What do I measure?" Try it in your head within one minute, then calculate.`,
      schematic: v => [
        { t: 'BAT', a: [0, 0], b: [0, 6], label: si(v.v, 'V') }, { t: 'W', a: [0, 0], b: [4, 0] },
        { t: 'R', a: [4, 0], b: [4, 3], label: `R1 ${si(v.r, 'Ω')}` }, { t: 'R', a: [4, 3], b: [4, 6], label: `R2 ${si(v.r, 'Ω')}` },
        { t: 'W', a: [4, 3], b: [9, 3] }, { t: 'R', a: [9, 3], b: [9, 6], label: `load ${si(v.load, 'Ω')}` },
        { t: 'W', a: [0, 6], b: [9, 6] }, { t: 'DOT', at: [4, 3] }, { t: 'DOT', at: [4, 6] },
      ],
      answer: loaded,
      unit: 'V',
      solution: v => {
        const p = v.r * v.load / (v.r + v.load)
        return r`R2 in parallel with the load: ${si(p, 'Ω')}

$V$ = ${si(v.v, 'V')} × ${si(p, 'Ω')} / (${si(v.r, 'Ω')} + ${si(p, 'Ω')}) = **${si(loaded(v), 'V')}**

A strong answer adds the general view: the divider is a source of ${si(v.v / 2, 'V')} with an output resistance of 5 kΩ. That gives ${si(v.v / 2, 'V')} × ${si(v.load, 'Ω')} / (${si(v.load, 'Ω')} + 5 kΩ), the same result.`
      },
    }),
    numeric({
      id: 'interview-rc',
      hint: 'The capacitor charges towards 3.3 V. Solve the charging equation for the time at which it passes the threshold.',
      vars: { r: [10000, 47000], c: [100e-9, 1e-6] },
      prompt: v => r`Interview question: "A reset pin has ${si(v.r, 'Ω')} to 3.3 V and ${si(v.c, 'F')} to ground. The chip leaves reset when the pin reaches 70 % of 3.3 V. How long after power-up does that happen?"`,
      answer: delay,
      unit: 's',
      tolerance: 0.03,
      solution: v => r`$v(t) = V(1-e^{-t/RC})$, so $t = -RC\,\ln(1-0.7)$ = 1.204 · RC

RC = ${si(v.r, 'Ω')} × ${si(v.c, 'F')} = ${si(v.r * v.c, 's')}

$t$ = 1.204 × ${si(v.r * v.c, 's')} = **${si(delay(v), 's')}**

Good extra remark: this assumes that the 3.3 V rail rises much faster than RC. With a slow rail the delay is lost, and a supervisor chip is the better solution.`,
    }),
    {
      id: 'whiteboard-amplifier', kind: 'wire',
      prompt: 'Interview question: "Here is a sensor that cannot give any current. Draw me an amplifier with a gain of **11**, without looking anything up." Draw it and choose the resistors.',
      fixed: [{ t: 'V', id: 'VIN', a: [0, 3], b: [0, 6], value: 0.2 }, { t: 'GND', at: [0, 6] }, { t: 'TERM', at: [12, 4], label: 'Vout' }],
      palette: [{ t: 'OPAMP', id: 'U1' }, { t: 'R', id: 'R1' }, { t: 'R', id: 'R2' }],
      analysis: { type: 'dc' }, probes: [{ at: [12, 4], name: 'Vout' }],
      goals: [
        { text: 'Vout for 0.2 V in, 2.16 to 2.24 V', measure: { v: [12, 4] }, min: 2.16, max: 2.24 },
        { text: 'Vout for −0.1 V in, −1.12 to −1.08 V', measure: { v: [12, 4] }, when: { VIN: -0.1 }, min: -1.12, max: -1.08 },
        { text: 'Current taken from the sensor (negative, it flows out), at most 1 µA', measure: { i: 'VIN' }, min: -1e-6 },
      ],
      solution: [
        { t: 'W', a: [0, 3], b: [6, 3] }, { t: 'OPAMP', id: 'U1', at: [9, 4], flip: true }, { t: 'W', a: [9, 4], b: [12, 4] }, { t: 'R', id: 'R2', a: [10, 4], b: [10, 7], value: 10000 },
        { t: 'W', a: [6, 5], b: [6, 7] }, { t: 'W', a: [6, 7], b: [10, 7] }, { t: 'R', id: 'R1', a: [6, 7], b: [6, 10], value: 1000 }, { t: 'GND', at: [6, 10] },
      ],
      hint: 'The signal must go directly to an input of the op-amp, so that no resistor loads the sensor. Then the gain is 1 + R2/R1.',
    },
    numeric({
      id: 'interview-ldo',
      hint: 'The linear regulator carries the full load current, and it drops the difference between the voltages.',
      vars: { vin: [5, 12, 24], i: [0.05, 0.2] },
      prompt: v => r`Interview question: "You need 3.3 V at ${si(v.i, 'A')} from ${si(v.vin, 'V')}. LDO or buck?" Calculate the power lost in a linear regulator, then give your decision.`,
      answer: v => (v.vin - 3.3) * v.i,
      unit: 'W',
      solution: v => {
        const p = (v.vin - 3.3) * v.i
        return r`$P = (V_{in}-V_{out})\,I$ = (${v.vin} − 3.3) V × ${si(v.i, 'A')} = **${si(p, 'W')}**

A SOT-23 package on a small board has roughly 200 °C/W, so this would heat it by about ${(p * 200).toFixed(0)} °C. ${p > 0.5 ? 'That is too much. Choose a buck converter, or a linear regulator in a large package if low noise is essential.' : p > 0.2 ? 'That is hot, but possible in a larger package such as SOT-223. A buck is worth it when it runs from a battery.' : 'That is fine. The linear regulator is cheaper, smaller and quieter.'}

The interviewer wants to hear this reasoning: number, heat, then the choice and its cost.`
      },
    }),
    {
      id: 'dead-board', kind: 'choice',
      prompt: 'Interview question: "I give you a board that worked yesterday. Today it does nothing. What do you do first?" Which answer is the strongest?',
      options: [
        { text: 'Ask what changed, look at it, then measure the rails from the input on', correct: true, why: 'It starts with free information, then goes along the power path. Each measurement cuts the problem in half.' },
        { text: 'Replace the microcontroller, since it is the most complex part', why: 'Complex does not mean likely. Without a measurement this is a guess, and it can destroy evidence and pads.' },
        { text: 'Flash the firmware again, because software fails most often', why: 'If a rail is missing, flashing fails too and teaches you nothing. Check the power first.' },
        { text: 'Heat the whole board with hot air, to repair any weak joints', why: 'It may hide the fault for a day. You also lose the chance to find out what was wrong.' },
      ],
    },
    {
      id: 'interview-fault', kind: 'fault',
      prompt: 'Practical test: "The input PIN is high, but the LED is dark. Here is a voltmeter. Tell me what is broken, and use as few measurements as you can." Say aloud what you expect before each measurement.',
      parts: [
        { t: 'V', id: 'PIN', a: [0, 7], b: [0, 10], value: 3.3 }, { t: 'GND', at: [0, 10] }, { t: 'R', id: 'RB', a: [0, 7], b: [4, 7], value: 2200 }, { t: 'W', a: [4, 7], b: [7, 7] },
        { t: 'NPN', id: 'Q1', at: [7, 7], value: 200 }, { t: 'GND', at: [8, 8] }, { t: 'VCC', id: 'V9', at: [8, 0], value: 9 }, { t: 'R', a: [8, 0], b: [8, 3], value: 680, label: 'RC 680 Ω' }, { t: 'LED', id: 'D1', a: [8, 3], b: [8, 6], value: 2 },
      ],
      faults: [
        { id: 'RB', how: 'open', why: 'The pin has 3.3 V and the base has 0 V. No base current, so no collector current.' },
        { id: 'Q1', how: 'open', why: 'The base stands at 3.3 V. A working transistor holds it near 0.7 V, so its base-emitter junction is not there.' },
        { id: 'V9', how: 'open', why: 'The base has its normal 0.7 V, so Q1 is ready. But there is 0 V at the top of RC: the 9 V supply does not arrive.' },
        { id: 'D1', how: 'open', why: 'The base is normal. The full 9 V stand on the anode and nearly 0 V on the cathode. No current flows through the LED.' },
      ],
      hint: 'The base voltage divides the circuit in two halves. Measure it first.',
    },
    {
      id: 'project-page', kind: 'build',
      prompt: 'Publish one project page and let a stranger test it.',
      steps: [
        'Choose your best finished build of this course. The PCB module project is a good candidate.',
        'Write the page with the five parts from the notes, in at most 600 words and 6 pictures.',
        'Add a table: requirement, limit, measured value, pass or fail. Include at least one honest failure.',
        'Put the source files, the PDF schematic and the BOM in a public repository with a licence and a README.',
        'Explain the project aloud in two minutes and record it. Listen once.',
        'Send the link to a forum or an engineer and ask one precise question: "what would you change in revision B?"',
      ],
      checks: [
        { ask: 'How long is your recording? Type seconds, for example 110 s.', unit: 's', min: 60, max: 150, low: 'Did you say the problem, one decision and one measurement? Each of them deserves about half a minute.', high: 'Cut the history. Say the problem, one decision with its reason, and one measurement.' },
        { ask: 'How many numbers with units do you say in the recording?', unit: '', min: 3, max: 30, low: 'Replace words such as "efficient" or "small" with what you measured.', high: 'Nobody can follow so many. Keep the three that show the result.' },
        {
          ask: 'What did the reviewer answer?', options: [
            { text: 'At least one remark that names a part, a net or a value', correct: true, why: 'This is a technical review. Answer it and add the result to the page.' },
            { text: 'Only general words, such as "looks nice"', why: 'Ask a narrower question, for example: "Is C7 close enough to U2?", and link the schematic directly.' },
            { text: 'Nothing yet', why: 'Ask in a second place, or ask one person directly. Come back when you have an answer.' },
          ],
        },
      ],
      expect: 'A reader should find the key numbers within 30 seconds and the schematic within two clicks. Your recording stays under 2.5 minutes and contains at least three numbers with units. Useful reviews name parts or nets ("C7 is far from U2"). If you get only "looks nice", your question was too general, or the schematic is hard to find. Two or three technical comments are a success: answer them and add the results to the page.',
    },
    numeric({
      id: 'quote',
      hint: 'The reserve covers your hours. The outside costs are added after it.',
      vars: { h: [40, 60], rate: [20, 35] },
      prompt: v => r`A small company asks for a sensor board. You estimate ${v.h} hours of work at a rate of ${v.rate} USD per hour. You add a reserve of 25 % on the work, because estimates are always too low. Prototypes and parts cost 180 USD. Which price do you quote, in USD?`,
      answer: quote,
      unit: 'USD',
      tolerance: 0.005,
      solution: v => r`Work: ${v.h} h × ${v.rate} USD = ${v.h * v.rate} USD

With reserve: ${v.h * v.rate} × 1.25 = ${v.h * v.rate * 1.25} USD

Plus outside costs: ${v.h * v.rate * 1.25} + 180 = **${quote(v)} USD**

Write into the quote: one prototype round, one correction round, what is *not* included (certification, enclosure), and payment in parts. Decide too if the job needs a registered professional who takes responsibility. If it does, that person's fee belongs in the price.`,
    }),
  ],
} satisfies Lesson

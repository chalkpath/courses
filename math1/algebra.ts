import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const n = (x: number, digits = 4) => Number(x.toPrecision(digits))

export default {
  id: 'algebra',
  title: 'Rearranging formulas',
  goal: 'After this you can turn a formula around to find any quantity in it, and solve two equations with two unknowns.',
  videos: [
    { id: 'l3XzepN03KQ', focus: 'An equation is a balance: do the same thing to both sides. Here with adding and subtracting.' },
    { id: '_BYxuxEIZqw', focus: 'Four short examples of making another letter the subject, including fractions and brackets.' },
    { id: 'ablcp1ulGwg', focus: 'More practice in changing the subject of a formula, one step per line.' },
    { id: 'oZ-k71dW6do', focus: 'Twenty minutes of extra examples, if you need more practice.', optional: true },
  ],
  notes: r`
**You may do anything to one side of an equation if you do the same to the other side.**

To get a letter alone, undo what is done to it, in reverse order:

| Done to it | Undo with |
|---|---|
| + 5 | − 5 on both sides |
| × R | ÷ R on both sides |
| ÷ R | × R on both sides |
| squared | square root of both sides |

**First circuit formulas.** $V$ is voltage in volts (V), $I$ current in amperes (A), $R$ resistance in ohms (Ω), $P$ power in watts (W). You will learn what they mean in the next module. Here they are only letters.

$$V = I R \;\Rightarrow\; I = \frac{V}{R} \;\Rightarrow\; R = \frac{V}{I}$$

**Two unknowns need two equations.** Write one unknown using the other, then put it in the second equation.

**Example.** $x + y = 10$ and $x = 4y$. Then $4y + y = 10$, so $y = 2$ and $x = 8$.

**Check every result:** put the numbers back in the *original* formula.

**Common mistakes**
- Dividing only one term: from $V = E + IR$ you must subtract $E$ first and then divide.
- Turning fractions over one by one: $\frac{1}{R} = \frac{1}{A} + \frac{1}{B}$ does **not** give $R = A + B$.
`,
  exercises: [
    numeric({
      id: 'three-ways', reps: 3,
      vars: { q: [0, 1, 2], i: [0.002, 0.015, 0.04], r: [330, 1000, 4700] },
      prompt: (v) => r`$V = I R$. ${[
        r`$I$ = ${si(v.i, 'A')} and $R$ = ${si(v.r, 'Ω')}. Find **$V$** in volts.`,
        r`$V$ = ${n(v.i * v.r)} V and $R$ = ${si(v.r, 'Ω')}. Find **$I$** in amperes.`,
        r`$V$ = ${n(v.i * v.r)} V and $I$ = ${si(v.i, 'A')}. Find **$R$** in ohms.`,
      ][v.q]} Type the number without its unit. A prefix is fine: 15m, 4.7k.`,
      answer: (v) => [v.i * v.r, v.i, v.r][v.q], unit: '',
      hint: 'Which letter is alone already? If it is not the one you want, divide both sides by its neighbour.',
      solution: (v) => [
        r`$V = I R$ = ${v.i} × ${v.r} = **${si(v.i * v.r, 'V')}**.`,
        r`$I = V/R$ = ${n(v.i * v.r)} ÷ ${v.r} = **${si(v.i, 'A')}**.`,
        r`$R = V/I$ = ${n(v.i * v.r)} ÷ ${v.i} = **${si(v.r, 'Ω')}**.`,
      ][v.q],
    }),
    {
      id: 'solve-for-r', kind: 'choice',
      prompt: r`A supply gives $V_S$. A light takes $V_D$ of it and a resistor takes the rest: $V_S = V_D + I R$. Which formula gives $R$?`,
      options: [
        { text: r`$R = \dfrac{V_S - V_D}{I}$`, correct: true, why: r`Subtract $V_D$ from both sides: $V_S - V_D = I R$. Then divide both sides by $I$.` },
        { text: r`$R = \dfrac{V_S}{I} - V_D$`, why: r`Only $V_S$ was divided by $I$. When you divide a side, every term on it is divided.` },
        { text: r`$R = I\,(V_S - V_D)$`, why: r`$R$ is multiplied by $I$, so you undo it with a division, not with another multiplication.` },
        { text: r`$R = \dfrac{V_S + V_D}{I}$`, why: r`$V_D$ is added on the right side, so it must be *subtracted* from both sides.` },
      ],
    },
    numeric({
      id: 'use-the-formula', reps: 3,
      vars: { vs: [5, 9, 12], vd: [1.8, 2.1, 3], i: [0.005, 0.01, 0.02] },
      prompt: (v) => r`Now with numbers: $V_S = V_D + I R$, with $V_S$ = ${v.vs} V, $V_D$ = ${v.vd} V and $I$ = ${si(v.i, 'A')}. Find **R** in ohms.`,
      answer: (v) => (v.vs - v.vd) / v.i, unit: 'Ω',
      hint: 'Put in the numbers only after the letter is alone. Write the current in amperes.',
      solution: (v) => r`$R = (V_S - V_D)/I$ = (${v.vs} − ${v.vd}) ÷ ${v.i} = **${si((v.vs - v.vd) / v.i, 'Ω')}**.

Check: ${v.vd} + ${v.i} × ${Number(((v.vs - v.vd) / v.i).toFixed(1))} = ${v.vs}.`,
    }),
    {
      id: 'light-resistor', kind: 'circuit',
      prompt: r`Now your formula has to work. D1 is a small light (an LED) that keeps about $V_D$ = 2 V for itself. The battery gives $V_S$ = 9 V. Choose R1 so that about **10 mA** flows. Solve $V_S = V_D + I R$ on paper first. The slider has only values that shops sell, so take the nearest one.`,
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 6], value: 9 }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 4700 }, { t: 'LED', id: 'D1', a: [5, 3], b: [5, 6], value: 2 },
        { t: 'W', a: [0, 6], b: [5, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [5, 3], name: 'VD' }],
      adjust: [{ id: 'R1', min: 100, max: 10e3, e12: true }],
      goals: [{ text: 'Current through the LED, 9.5 to 11 mA', measure: { i: 'D1' }, min: 0.0095, max: 0.011 }],
      solution: { R1: 680 },
      hint: 'How many volts are left for the resistor?',
    },
    {
      id: 'undo-in-order', kind: 'order',
      prompt: r`Rearrange $V_{out} = V_{in} - \dfrac{I}{G}$ to find $G$. Put the lines in order.`,
      steps: [
        r`$V_{out} = V_{in} - \dfrac{I}{G}$`,
        r`$V_{out} + \dfrac{I}{G} = V_{in}$`,
        r`$\dfrac{I}{G} = V_{in} - V_{out}$`,
        r`$I = G\,(V_{in} - V_{out})$`,
        r`$G = \dfrac{I}{V_{in} - V_{out}}$`,
      ],
      why: 'First get the fraction alone with a plus sign, then bring G up by multiplying, then divide by the bracket. A letter in the bottom of a fraction always needs this multiplication step.',
    },
    {
      id: 'power-curve', kind: 'sketch',
      prompt: r`A 100 Ω resistor turns $P = \dfrac{V^2}{R}$ watts into heat. Draw the **power** for voltages from 0 V to 10 V. Calculate the point at 10 V first. Then think: how much is left at half of the voltage?`,
      x: { label: 'Voltage', min: 0, max: 10, unit: 'V' }, y: { label: 'Power', min: 0, max: 1.2, unit: 'W' },
      handles: [0, 2.5, 5, 7.5, 10], target: (v) => v * v / 100, tolerance: 0.05,
      hint: 'Half of the voltage, squared, is not half of the power.',
      why: '0, 0.0625, 0.25, 0.5625 and 1 W. Half of the voltage gives a quarter of the power, because the voltage is squared. This is why a small overvoltage heats a part so much.',
    },
    numeric({
      id: 'one-over', reps: 3,
      vars: { a: [1000, 2200, 4700], b: [3300, 6800, 10000, 22000] },
      prompt: (v) => r`In a circuit you find $\dfrac{1}{R} = \dfrac{1}{A} + \dfrac{1}{B}$ with $A$ = ${si(v.a, 'Ω')} and $B$ = ${si(v.b, 'Ω')}. Find **R**.`,
      answer: (v) => (v.a * v.b) / (v.a + v.b), unit: 'Ω',
      hint: 'Calculate the whole right side first. Then turn the result over once.',
      solution: (v) => r`1/A = ${Number((1 / v.a).toPrecision(4))} and 1/B = ${Number((1 / v.b).toPrecision(4))}. The sum is ${Number((1 / v.a + 1 / v.b).toPrecision(4))}.

R = 1 ÷ ${Number((1 / v.a + 1 / v.b).toPrecision(4))} = **${si((v.a * v.b) / (v.a + v.b), 'Ω')}**. The same in one step: $R = AB/(A + B)$.`,
    }),
    numeric({
      id: 'other-branch', reps: 3,
      vars: { a: [4700, 10e3, 22e3], t: [1000, 2200, 3300, 3900] },
      prompt: (v) => r`The same formula, another unknown: $\dfrac{1}{R} = \dfrac{1}{A} + \dfrac{1}{B}$. You have $A$ = ${si(v.a, 'Ω')} and you want $R$ = ${si(v.t, 'Ω')}. Which **$B$** do you need?`,
      answer: (v) => (v.a * v.t) / (v.a - v.t), unit: 'Ω',
      hint: 'Get 1/B alone. Turn the fraction over only at the very end.',
      solution: (v) => r`$\dfrac{1}{B} = \dfrac{1}{R} - \dfrac{1}{A}$ = ${n(1 / v.t)} − ${n(1 / v.a)} = ${n(1 / v.t - 1 / v.a)}.

$B$ = **${si((v.a * v.t) / (v.a - v.t), 'Ω')}**. In one step: $B = AR/(A - R)$. Check: $B$ must be larger than $R$.`,
    }),
    {
      id: 'add-a-branch', kind: 'circuit',
      prompt: r`Two resistors side by side act like one resistor $R$ with $\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2}$. The total current $V/R$ flows through the fuse F1. With 5 V you need about **1.5 mA**, so find $R$ first, then choose R2.`,
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 4], value: 5 }, { t: 'FUSE', id: 'F1', a: [0, 0], b: [4, 0], value: 0.1, label: 'F1' },
        { t: 'W', a: [4, 0], b: [9, 0] }, { t: 'R', id: 'R1', a: [5, 0], b: [5, 4], value: 10e3 }, { t: 'R', id: 'R2', a: [9, 0], b: [9, 4], value: 47e3 },
        { t: 'W', a: [0, 4], b: [9, 4] }, { t: 'GND', at: [0, 4] },
      ],
      analysis: { type: 'dc' }, probes: [],
      adjust: [{ id: 'R2', min: 1000, max: 100e3, e12: true }],
      goals: [{ text: 'Current through F1, 1.45 to 1.6 mA', measure: { i: 'F1' }, min: 1.45e-3, max: 1.6e-3 }],
      solution: { R2: 4700 },
      hint: 'R1 alone takes 0.5 mA. The formula from the last exercise gives R2.',
    },
    {
      id: 'same-formula', kind: 'match',
      prompt: 'Match each formula with the same formula solved for another letter.',
      pairs: [
        [r`$P = \dfrac{V^2}{R}$`, r`$V = \sqrt{P R}$`],
        [r`$P = I^2 R$`, r`$I = \sqrt{P / R}$`],
        [r`$V = E - I r$`, r`$r = \dfrac{E - V}{I}$`],
        [r`$f = \dfrac{1}{T}$`, r`$T = \dfrac{1}{f}$`],
        [r`$Q = C V$`, r`$C = \dfrac{Q}{V}$`],
      ],
      why: r`Check with the original each time. Put $V = \sqrt{PR}$ back: $V^2/R = PR/R = P$. You do not have to know what the letters mean to test this.`,
    },
    numeric({
      id: 'two-unknowns',
      vars: { t: [0.012, 0.02, 0.03], a: [1000, 2000], b: [3000, 4000] },
      prompt: (v) => r`A current of ${si(v.t, 'A')} splits into two paths: $I_1 + I_2$ = ${si(v.t, 'A')}. Both paths have the same voltage: ${v.a}·$I_1$ = ${v.b}·$I_2$. Find **$I_1$**.`,
      answer: (v) => (v.t * v.b) / (v.a + v.b), unit: 'A',
      hint: 'Use the second equation to write one current as a number times the other.',
      solution: (v) => {
        const i1 = (v.t * v.b) / (v.a + v.b)
        return r`From the second equation: $I_2$ = (${v.a} ÷ ${v.b})·$I_1$ = ${Number((v.a / v.b).toFixed(4))}·$I_1$.

Put it in the first: ${Number((1 + v.a / v.b).toFixed(4))}·$I_1$ = ${si(v.t, 'A')}.

$I_1$ = **${si(i1, 'A')}**, and $I_2$ = ${si(v.t - i1, 'A')}. Check: ${v.a} × ${si(i1, 'A', 4)} = ${si(v.a * i1, 'V')} and ${v.b} × ${si(v.t - i1, 'A', 4)} = ${si(v.b * (v.t - i1), 'V')}.`
      },
    }),
    {
      id: 'share-the-current', kind: 'circuit',
      prompt: r`I1 always pushes 20 mA. It splits into R1 and R2, and both have the same voltage. You want **15 mA** in R1 and **6 V** across both. Two conditions, two unknowns: find R1 and R2 on paper, then set them.`,
      parts: [
        { t: 'I', id: 'I1', a: [0, 4], b: [0, 0], value: 0.02 }, { t: 'W', a: [0, 0], b: [9, 0] },
        { t: 'R', id: 'R1', a: [4, 0], b: [4, 4], value: 1000 }, { t: 'R', id: 'R2', a: [9, 0], b: [9, 4], value: 1000 },
        { t: 'W', a: [0, 4], b: [9, 4] }, { t: 'GND', at: [0, 4] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [9, 0], name: 'V' }],
      adjust: [{ id: 'R1', min: 100, max: 2000, step: 10 }, { id: 'R2', min: 100, max: 2000, step: 10 }],
      goals: [
        { text: 'Current through R1, 14.8 to 15.2 mA', measure: { i: 'R1' }, min: 0.0148, max: 0.0152 },
        { text: 'Voltage across both, 5.9 to 6.1 V', measure: { v: [9, 0] }, min: 5.9, max: 6.1 },
      ],
      solution: { R1: 400, R2: 1200 },
      hint: 'How much current is left for R2? Then use R = V ÷ I for each path.',
    },
    numeric({
      id: 'letter-twice', reps: 3,
      vars: { vin: [5, 9, 12], vo: [1.2, 2.5, 3.3], r1: [10e3, 22e3, 47e3] },
      prompt: (v) => r`Two resistors make a smaller voltage from a larger one: $V_{out} = V_{in}\,\dfrac{R_2}{R_1 + R_2}$. With $V_{in}$ = ${v.vin} V and $R_1$ = ${si(v.r1, 'Ω')} you want $V_{out}$ = ${v.vo} V. Find **$R_2$**.`,
      answer: (v) => (v.r1 * v.vo) / (v.vin - v.vo), unit: 'Ω',
      hint: r`Multiply by the bottom of the fraction, then bring both terms with $R_2$ to the same side.`,
      solution: (v) => r`$V_{out}(R_1 + R_2) = V_{in} R_2$, so $V_{out} R_1 = (V_{in} - V_{out}) R_2$.

$R_2 = \dfrac{V_{out} R_1}{V_{in} - V_{out}}$ = ${v.vo} × ${v.r1} ÷ ${n(v.vin - v.vo)} = **${si((v.r1 * v.vo) / (v.vin - v.vo), 'Ω')}**.`,
    }),
    {
      id: 'divider-target', kind: 'circuit',
      prompt: r`Use it: make **3.3 V** from 5 V for a small chip input. $R_1$ is 10 kΩ. Calculate $R_2$ and set it. The circuit tells you if your algebra was right.`,
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 6], value: 5 }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 10e3 }, { t: 'R', id: 'R2', a: [5, 3], b: [5, 6], value: 5000 },
        { t: 'W', a: [5, 3], b: [8, 3] }, { t: 'TERM', at: [8, 3], label: 'Vout' }, { t: 'W', a: [0, 6], b: [5, 6] }, { t: 'GND', at: [0, 6] },
      ],
      analysis: { type: 'dc' }, probes: [{ at: [8, 3], name: 'Vout' }],
      adjust: [{ id: 'R2', min: 1000, max: 50e3, step: 100 }],
      goals: [{ text: 'Vout, 3.28 to 3.32 V', measure: { v: [8, 3] }, min: 3.28, max: 3.32 }],
      solution: { R2: 19400 },
      hint: 'The rest of the 5 V stands across R1. Which of the two resistors must be larger?',
    },
    {
      id: 'spot-the-slip', kind: 'choice',
      prompt: r`A student wants $r$ from $V = E - I r$ and writes four lines:

A: $V = E - I r$

B: $V - E = -I r$

C: $V - E = I r$

D: $r = \dfrac{V - E}{I}$

With $E$ = 9 V, $V$ = 8.4 V and $I$ = 0.3 A the result is −2 Ω, which is impossible. Where is the mistake?`,
      options: [
        { text: r`From B to C, where only one side changed its sign`, correct: true, why: r`Multiplying by −1 changes *both* sides: $E - V = I r$. Then $r$ = 0.6 ÷ 0.3 = 2 Ω.` },
        { text: r`From A to B, where $E$ went to the wrong side`, why: r`Subtracting $E$ from both sides gives exactly $V - E = -Ir$. Line B is right.` },
        { text: r`From C to D, where it should be multiplied by $I$`, why: r`$r$ is multiplied by $I$, so dividing is right. The mistake was made before.` },
        { text: r`In line A, because it should be $V = E + I r$`, why: 'Line A is given and right: the battery loses some voltage inside when current flows.' },
      ],
    },
    {
      id: 'solver-sheet', kind: 'build',
      prompt: 'Make a spreadsheet that proves your rearranging is right. If you rearranged correctly, going forward and back returns the number you started with.',
      steps: [
        'In A1 to A3 type VS = 9, VD = 2 and I = 0.015.',
        'In B1 write your formula for R: `=(A1-A2)/A3`.',
        'In B2 go back to VS with the original formula: `=A2+A3*B1`.',
        'Change A1, A2 and A3 to other values. B2 must always equal A1.',
        'Now put a wrong formula in B1, `=A1/A3-A2`, and look at B2.',
      ],
      checks: [
        { ask: 'What is B1 with the right formula and the values of the first step?', unit: 'Ω', min: 466, max: 467.5, low: 'If you see about 0.1, you multiplied by I. If B1 is negative, VS and VD are swapped.', high: '598 comes from dividing only VS by I. Put the brackets back: the whole difference is divided.' },
        { ask: 'What is B2 when the wrong formula is in B1, with VS = 9, VD = 2 and I = 0.015 again?', unit: 'V', min: 10.9, max: 11.05, low: 'If it is 9, the right formula is still in B1.', high: 'Put the first values back in A1 to A3 before you read B2.' },
        {
          ask: 'With the right formula, you change A1, A2 and A3 to other values. What does B2 do?',
          options: [
            { text: 'It is always equal to A1', correct: true, why: 'Going forward and back brings you to the start, for every set of numbers. That is a real test of your algebra.' },
            { text: 'It is always equal to 9', why: 'Then B2 does not use the cells. The formula must contain A2, A3 and B1, not numbers.' },
            { text: 'It is equal to A1 only for the first values', why: 'Then the formula in B1 is wrong for the general case. Check the brackets.' },
          ],
        },
      ],
      expect: 'With the right formula B1 is 466.67 and B2 is 9. With the wrong one B1 is 598 and B2 is 10.97, not 9. If B2 is not 9 with the right formula, check the brackets.',
    },
    numeric({
      id: 'worst-case',
      vars: { vs: [5, 9, 12], tol: [5, 10], vd: [1.8, 2.1, 3], i: [0.01, 0.02] },
      prompt: (v) => r`Design for the worst case. $V_S = V_D + I R$. The supply says ${v.vs} V, but it can be up to ${v.tol}% **higher**. The light takes $V_D$ = ${v.vd} V and is damaged above ${si(v.i, 'A')}. What is the **smallest resistance** that is still safe?`,
      answer: (v) => (v.vs * (1 + v.tol / 100) - v.vd) / v.i, unit: 'Ω',
      hint: 'First find the highest supply voltage. Then use this value in the formula for R.',
      solution: (v) => r`Highest supply: ${v.vs} × ${1 + v.tol / 100} = ${n(v.vs * (1 + v.tol / 100))} V.

$R = (V_S - V_D)/I$ = (${n(v.vs * (1 + v.tol / 100))} − ${v.vd}) ÷ ${v.i} = **${si((v.vs * (1 + v.tol / 100) - v.vd) / v.i, 'Ω')}**.

The normal ${v.vs} V would give ${si((v.vs - v.vd) / v.i, 'Ω')}, too small when the supply is high. Then buy the next *larger* standard value.`,
    }),
    numeric({
      id: 'highest-voltage',
      vars: { p: [0.125, 0.25, 0.5], r: [470, 1000, 4700] },
      prompt: (v) => r`A resistor turns $P = \dfrac{V^2}{R}$ watts into heat. Yours is ${si(v.r, 'Ω')} and it survives ${si(v.p, 'W')} at most. What is the **highest voltage** you may put across it?`,
      answer: (v) => Math.sqrt(v.p * v.r), unit: 'V',
      hint: 'Get V² alone first. The square is the last thing to undo.',
      solution: (v) => r`$V^2 = P R$ = ${v.p} × ${v.r} = ${v.p * v.r}.

$V = \sqrt{P R}$ = **${si(Math.sqrt(v.p * v.r), 'V')}**. A designer stays well below this, for example at half of the power, ${si(Math.sqrt((v.p * v.r) / 2), 'V')}.`,
    }),
  ],
} satisfies Lesson as Lesson

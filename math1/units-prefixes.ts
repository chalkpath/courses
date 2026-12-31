import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part } from '../../types'

const r = String.raw
const n = (x: number, digits = 4) => String(Number(x.toPrecision(digits)))

/** Parts side by side across one battery. */
const bank = (t: 'R' | 'C', labels: [id: string, value: string][]): Part[] => [
  { t: 'BAT', a: [0, 0], b: [0, 4], label: '5 V' },
  { t: 'W', a: [0, 0], b: [labels.length * 4, 0] }, { t: 'W', a: [0, 4], b: [labels.length * 4, 4] },
  ...labels.map(([id, value], i): Part => ({ t, id, a: [4 * i + 4, 0], b: [4 * i + 4, 4], label: `${id} ${value}` })),
]

/** One capacitor value written with two prefixes. */
const caps = (v: { d: number; z: number; to: number }) => {
  const nf = v.d * 10 ** v.z
  return [
    { from: n(nf / 1000), a: 'µF', b: 'nF', answer: nf, step: '× 1000, because nano is 1000 times smaller than micro' },
    { from: n(nf), a: 'nF', b: 'µF', answer: nf / 1000, step: '÷ 1000, because micro is 1000 times larger than nano' },
    { from: n(nf), a: 'nF', b: 'pF', answer: nf * 1000, step: '× 1000, because pico is 1000 times smaller than nano' },
  ][v.to]
}
const steps = (v: { d: number; z: number; to: number }) => {
  const x = v.d * 10 ** v.z
  return [
    { from: n(x), a: 'kΩ', b: 'MΩ', answer: x / 1000, step: '÷ 1000: mega is larger, so the number gets smaller' },
    { from: n(x / 1000), a: 'MΩ', b: 'kΩ', answer: x, step: '× 1000: kilo is smaller, so the number gets larger' },
    { from: n(x), a: 'µA', b: 'mA', answer: x / 1000, step: '÷ 1000: milli is larger, so the number gets smaller' },
    { from: n(x / 1000), a: 'mA', b: 'µA', answer: x, step: '× 1000: micro is smaller, so the number gets larger' },
  ][v.to]
}

export default {
  id: 'units-prefixes',
  title: 'Units, prefixes and scientific notation',
  goal: 'After this you can read values like 4.7 kΩ, 22 µF and 8 MHz, and calculate with them without losing a zero.',
  videos: [
    { id: 'bXkewQ7WEdI', focus: 'Scientific notation: write any number as a value times a power of ten.' },
    { id: 'TY4Yoyur3X4', focus: 'Move between two prefixes by comparing their powers of ten.' },
    { id: 'lv7Fcgtp69A', focus: 'Engineering notation: use only powers that are multiples of three, because each one has a prefix.' },
  ],
  notes: r`
**A prefix is a short name for a power of ten.** Electronics uses very large and very small values, so we never write long rows of zeros.

| Prefix | Symbol | Power | Example |
|---|---|---|---|
| giga | G | $10^{9}$ | 2.4 GHz |
| mega | M | $10^{6}$ | 8 MHz |
| kilo | k | $10^{3}$ | 4.7 kΩ |
| (none) | | $10^{0}$ | 5 V |
| milli | m | $10^{-3}$ | 20 mA |
| micro | µ | $10^{-6}$ | 10 µF |
| nano | n | $10^{-9}$ | 100 nF |
| pico | p | $10^{-12}$ | 22 pF |

**Units you will see now** (each gets its own lesson later): volt V (electrical push), ampere A (flow), ohm Ω (resistance to flow), farad F (size of a capacitor, a part that stores charge), hertz Hz (times per second).

**Scientific notation:** one digit before the point, $4.7 \times 10^{-5}$. **Engineering notation:** a power that is a multiple of 3, $47 \times 10^{-6}$, so 47 µ.

**Powers of ten:** $10^3$ = 1000. A negative power is a division: $10^{-3}$ = 1 ÷ 1000 = 0.001. To multiply, add the exponents (the small raised numbers). To divide, subtract them.

**Shortcuts:** k × m = 1. 1 ÷ k = m. 1 ÷ M = µ.

**Typing answers here:** ${'`4.7k`'}, ${'`20 mA`'} and ${'`0.02`'} all work.

**Common mistakes:** m is milli and M is mega: a factor of $10^9$ apart. Micro is µ (often typed u), not m.
`,
  exercises: [
    {
      id: 'same-value', kind: 'match',
      prompt: 'Match the values that are equal.',
      pairs: [
        ['0.0047 A', '4.7 mA'],
        ['4700 Ω', '4.7 kΩ'],
        ['0.000 047 F', '47 µF'],
        ['0.047 µF', '47 nF'],
        ['4 700 000 Ω', '4.7 MΩ'],
      ],
      why: 'Move the decimal point three places for each step in the prefix table. To a smaller prefix (µ to n) the number gets larger: 0.047 µ = 47 n.',
    },
    {
      id: 'equal-capacitors', kind: 'tap',
      prompt: 'Three people wrote this drawing, each in their own style. You have a bag of **100 nF** capacitors, the most common value in electronics. Tap every capacitor in the drawing that you can take from this bag. (The two parallel lines are the symbol of a capacitor.)',
      parts: bank('C', [['C1', '0.1 µF'], ['C2', '0.01 µF'], ['C3', '100 000 pF'], ['C4', '1000 pF'], ['C5', '100 nF']]),
      answer: ['C1', 'C3', 'C5'],
      hint: 'Write all five in nF first.',
      why: '0.1 µF = 0.1 × 1000 nF = 100 nF, and 100 000 pF ÷ 1000 = 100 nF. In nF the five parts are 100, 10, 100, 1 and 100.',
      wrong: {
        C2: 'C2 is 0.01 × 1000 = 10 nF. From µ to n the point moves three places, not four.',
        C4: 'C4 is 1000 ÷ 1000 = 1 nF, one hundred times too small.',
      },
    },
    numeric({
      id: 'convert-capacitors', reps: 3,
      vars: { d: [1, 2.2, 4.7, 6.8], z: [0, 1, 2], to: [0, 1, 2] },
      prompt: (v) => `A part list says **${caps(v).from} ${caps(v).a}**. The shop sorts its capacitors in ${caps(v).b}. How many **${caps(v).b}** is that? Type only the number, without a prefix.`,
      answer: (v) => caps(v).answer, unit: '',
      hint: 'Is the new unit larger or smaller? A smaller unit needs a larger number.',
      solution: (v) => `${caps(v).step}.\n\n${caps(v).from} ${caps(v).a} = **${n(caps(v).answer)} ${caps(v).b}**.`,
    }),
    {
      id: 'largest-resistor', kind: 'tap',
      prompt: 'Less current flows through a larger resistance. (A box is the symbol of a resistor.) Tap the resistor with the **largest** resistance.',
      parts: bank('R', [['R1', '8200 Ω'], ['R2', '56 kΩ'], ['R3', '0.47 MΩ'], ['R4', '390 kΩ'], ['R5', '0.082 MΩ']]),
      answer: ['R3'],
      hint: 'Bring all five to kΩ.',
      why: 'In kΩ: 8.2, 56, 470, 390 and 82. The number in front means nothing before the prefixes are equal.',
      wrong: {
        R1: 'R1 has the largest number, but no prefix. It is only 8.2 kΩ, the smallest one here.',
        R4: 'R4 is 390 kΩ. Change R3 to kΩ too and compare again.',
        R5: 'R5 has the prefix mega, but 0.082 MΩ is only 82 kΩ.',
      },
    },
    numeric({
      id: 'convert-both-ways', reps: 3,
      vars: { d: [1.5, 3.3, 5.6, 8.2], z: [1, 2], to: [0, 1, 2, 3] },
      prompt: (v) => `Write **${steps(v).from} ${steps(v).a}** in ${steps(v).b}. Type only the number, without a prefix. Try it in your head.`,
      answer: (v) => steps(v).answer, unit: '',
      hint: 'Decide first if the number must get larger or smaller. Then move the point three places.',
      solution: (v) => `${steps(v).step}.\n\n${steps(v).from} ${steps(v).a} = **${n(steps(v).answer)} ${steps(v).b}**.`,
    }),
    {
      id: 'set-microamps', kind: 'circuit',
      prompt: 'A 5 V battery pushes a current through R1. Amperes = volts ÷ ohms. Now 5 V ÷ 10 kΩ = 0.5 mA flows. A battery sensor may use only **50 µA**. Change `R1` until the current is right. Calculate first, then move the slider only once.',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 4], value: 5 }, { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 4], value: 10e3 }, { t: 'W', a: [0, 4], b: [5, 4] }, { t: 'GND', at: [0, 4] },
      ],
      analysis: { type: 'dc' }, probes: [],
      adjust: [{ id: 'R1', min: 100, max: 10e6, e12: true }],
      goals: [{ text: 'Current through R1, 48 to 52 µA', measure: { i: 'R1' }, min: 48e-6, max: 52e-6 }],
      solution: { R1: 100e3 },
      hint: 'By which factor must the current become smaller? The resistance must become larger by the same factor.',
    },
    numeric({
      id: 'calculator-display', reps: 3,
      vars: { m: [1.5, 3.3, 4.7, 8.2], e: [-7, -5, -4, -2] },
      prompt: (v) => r`Your calculator shows a current of **${v.m}E${v.e}** ampere. E means "times ten to the power", so this is ${v.m} × $10^{${v.e}}$ A. How many **µA** is that? Type only the number, without a prefix.`,
      answer: (v) => v.m * 10 ** (v.e + 6), unit: '',
      hint: r`Micro is $10^{-6}$. How far is your exponent from −6, and in which direction?`,
      solution: (v) => r`$10^{${v.e}} = 10^{${v.e + 6}} \times 10^{-6}$, so the number in front of µ is ${v.m} × $10^{${v.e + 6}}$ = **${n(v.m * 10 ** (v.e + 6))} µA**.`,
    }),
    {
      id: 'part-markings', kind: 'match',
      prompt: 'A printed point is easy to lose. So on many parts and drawings the prefix letter stands where the point should be, and R means "ohm, no prefix". Match the markings.',
      pairs: [
        ['4k7', '4.7 kΩ'],
        ['2R2', '2.2 Ω'],
        ['1M5', '1.5 MΩ'],
        ['3n3', '3.3 nF'],
        ['6p8', '6.8 pF'],
      ],
      why: 'Read the letter twice: as the decimal point and as the prefix. You can type `4k7` as an answer in this course too.',
    },
    numeric({
      id: 'clock-period', reps: 3,
      vars: { f: [1e6, 2e6, 4e6, 8e6, 10e6, 12e6, 16e6, 20e6, 25e6, 40e6, 50e6, 80e6, 100e6] },
      prompt: (v) => r`A processor clock ticks at ${si(v.f, 'Hz')}: ${v.f / 1e6} million times per second. How much **time** passes from one tick to the next? (Divide one second by the number of ticks.)`,
      answer: (v) => 1 / v.f, unit: 's',
      hint: 'One divided by mega gives micro. Then move to the next prefix if the number is below 1.',
      solution: (v) => r`1 s ÷ (${v.f / 1e6} × $10^6$) = ${Number((1 / (v.f / 1e6)).toPrecision(4))} × $10^{-6}$ s = **${si(1 / v.f, 's')}**.`,
    }),
    numeric({
      id: 'period-to-frequency', reps: 3,
      vars: { t: [40e-9, 62.5e-9, 125e-9, 0.5e-6, 2.5e-6, 4e-6, 20e-6, 50e-6, 125e-6, 200e-6, 2e-3, 4e-3, 20e-3] },
      prompt: (v) => `The other direction. A signal repeats every ${si(v.t, 's')}. How many times per second does it repeat? This is its **frequency**, in hertz.`,
      answer: (v) => 1 / v.t, unit: 'Hz',
      hint: 'One divided by milli gives kilo, one divided by micro gives mega, one divided by nano gives giga.',
      solution: (v) => `1 ÷ ${si(v.t, 's')} = **${si(1 / v.t, 'Hz')}**.`,
    }),
    {
      id: 'current-falls', kind: 'sketch',
      prompt: 'A resistor is connected to 5 V. Amperes = volts ÷ ohms. Draw the **current** for resistances from 1 kΩ to 10 kΩ. Work out each point in your head: volts ÷ kilo-ohms gives milliamperes.',
      x: { label: 'Resistance', min: 1000, max: 10e3, unit: 'Ω' }, y: { label: 'Current', min: 0, max: 6e-3, unit: 'A' },
      handles: [1000, 2000, 4000, 5000, 10e3], target: (x) => 5 / x, tolerance: 0.25e-3,
      hint: 'Start with 5 V ÷ 1 kΩ. What happens to the current when the resistance doubles?',
      why: '5, 2.5, 1.25, 1 and 0.5 mA. Double the resistance gives half the current, so the curve falls steeply first and then slowly. It never reaches zero.',
    },
    numeric({
      id: 'kilo-times-milli', reps: 3,
      vars: { a: [1.5e-3, 2.2e-3, 350e-6, 40e-6], b: [1000, 4700, 10e3, 22e3] },
      prompt: (v) => r`Amperes times ohms gives volts. (Next module: this is Ohm's law.) A flow of ${si(v.a, 'A')} goes through ${si(v.b, 'Ω')}. How many **volts** is that?`,
      answer: (v) => v.a * v.b, unit: 'V',
      hint: 'Multiply the numbers. Then add the exponents of the two prefixes.',
      solution: (v) => r`${si(v.a, 'A')} × ${si(v.b, 'Ω')} = ${v.a < 1e-3 ? r`${Number((v.a * 1e6).toPrecision(3))} × $10^{-6}$` : r`${Number((v.a * 1e3).toPrecision(3))} × $10^{-3}$`} × ${v.b / 1000} × $10^3$ = **${si(v.a * v.b, 'V')}**.`,
    }),
    numeric({
      id: 'divide-prefixes', reps: 3,
      vars: { v: [3.3, 5, 9, 12], b: [2200, 10e3, 47e3, 1e6] },
      prompt: (v) => `Volts divided by ohms gives amperes. ${v.v} V stand across ${si(v.b, 'Ω')}. What **current** flows?`,
      answer: (v) => v.v / v.b, unit: 'A',
      hint: '1 ÷ k = m and 1 ÷ M = µ. Divide the numbers and take the prefix from this.',
      solution: (v) => v.b < 1e6
        ? `${v.v} ÷ ${v.b / 1000} = ${n(v.v / (v.b / 1000))}, and V ÷ kΩ gives mA: **${si(v.v / v.b, 'A')}**.`
        : `${v.v} ÷ ${v.b / 1e6} = ${n(v.v / (v.b / 1e6))}, and V ÷ MΩ gives µA: **${si(v.v / v.b, 'A')}**.`,
    }),
    {
      id: 'nano-and-micro', kind: 'circuit',
      prompt: 'Two resistors hang on a 3 V coin cell for years, so their currents must be tiny. Set `R1` for **2 µA** and `R2` for **300 nA**. Amperes = volts ÷ ohms, so ohms = volts ÷ amperes.',
      parts: [
        { t: 'BAT', id: 'V1', a: [0, 0], b: [0, 4], value: 3 }, { t: 'W', a: [0, 0], b: [9, 0] },
        { t: 'R', id: 'R1', a: [4, 0], b: [4, 4], value: 100e3 }, { t: 'R', id: 'R2', a: [9, 0], b: [9, 4], value: 100e3 },
        { t: 'W', a: [0, 4], b: [9, 4] }, { t: 'GND', at: [0, 4] },
      ],
      analysis: { type: 'dc' }, probes: [],
      adjust: [{ id: 'R1', min: 10e3, max: 100e6, e12: true }, { id: 'R2', min: 10e3, max: 100e6, e12: true }],
      goals: [
        { text: 'Current through R1, 1.9 to 2.1 µA', measure: { i: 'R1' }, min: 1.9e-6, max: 2.1e-6 },
        { text: 'Current through R2, 290 to 310 nA', measure: { i: 'R2' }, min: 290e-9, max: 310e-9 },
      ],
      solution: { R1: 1.5e6, R2: 10e6 },
      hint: 'Write 300 nA in µA. Then use: V ÷ µA gives MΩ.',
    },
    {
      id: 'small-to-large', kind: 'order',
      prompt: 'Put these currents in order, the smallest first.',
      steps: ['900 pA', '15 nA', '0.2 µA', '450 nA', '0.03 mA', '0.002 A'],
      why: 'In nanoamperes they are 0.9, 15, 200, 450, 30 000 and 2 000 000. Bringing all values to the same prefix is the safe way to compare them.',
    },
    numeric({
      id: 'capacitor-code', reps: 3,
      vars: { d: [10, 22, 47, 68], z: [1, 2, 3, 4] },
      prompt: (v) => `A small yellow capacitor is marked **${v.d}${v.z}**. The first two digits are a number, the third says how many zeros follow, and the result is in **pF**. What is its **capacitance**? Use the best prefix.`,
      answer: (v) => v.d * 10 ** v.z * 1e-12, unit: 'F',
      hint: 'Write the number with its zeros first. Then go from pico to a larger prefix.',
      solution: (v) => `${v.d} with ${v.z} ${v.z > 1 ? 'zeros' : 'zero'}: ${v.d}${'0'.repeat(v.z)} pF = **${si(v.d * 10 ** v.z * 1e-12, 'F')}**.`,
    }),
    {
      id: 'lost-factor', kind: 'choice',
      prompt: 'A colleague calculates the current of 3.3 V across 10 kΩ and writes **0.33 A**. A resistor of the usual size would burn at this current, but the real one stays cold. What went wrong?',
      options: [
        { text: 'The kilo was lost: V ÷ kΩ gives mA, so it is 0.33 mA', correct: true, why: '3.3 ÷ 10 = 0.33 is right. But the 10 stands for 10 000, so the result is 1000 times smaller: 0.33 mA. A result that would burn the part is a good reason to look at the prefixes.' },
        { text: 'The kilo was lost: V ÷ kΩ gives µA, so it is 0.33 µA', why: 'One divided by kilo is milli. You get micro from volts divided by *mega*-ohms.' },
        { text: 'The division was upside down, so it is 3.03 A', why: 'Amperes are volts ÷ ohms, so 3.3 ÷ 10 is the right way round. 3.03 A would be even more impossible.' },
        { text: 'It must be multiplied, so it is 33 kA', why: 'Volts × ohms does not give amperes. And 33 kA is the size of a lightning strike.' },
      ],
    },
    {
      id: 'prefix-spreadsheet', kind: 'build',
      prompt: 'Make a small spreadsheet that changes any number to engineering notation. You will use it for the rest of the course. (Google Sheets, LibreOffice or Excel.)',
      steps: [
        'In A1 type the test value 0.000047.',
        'In B1 find the exponent, a multiple of three: `=3*INT(LOG10(ABS(A1))/3)`. LOG10 finds the power of ten of a number. The last lesson of this module explains it.',
        'In C1 find the number in front: `=A1/10^B1`.',
        'Copy the row down and test 4700, 0.02, 0.0000000001 and 2400000000.',
      ],
      checks: [
        { ask: 'What does B show for 0.000047?', unit: '', min: -6.01, max: -5.99, low: 'Your exponent is too far down. The formula must divide by 3 *inside* INT and multiply by 3 outside.', high: 'Is there a minus sign? 0.000047 is smaller than 1. If B is −5 or −4, the "3*INT( ... /3)" is missing.' },
        { ask: 'What does C show for 2400000000?', unit: '', min: 2.39, max: 2.41, low: 'Below 2.4 the exponent is too large. Count the zeros you typed: eight.', high: 'If you see 24 or 240, a zero is wrong. If you see 2400000000, C does not divide by 10^B.' },
        {
          ask: 'How do you write 0.0000000001 F with a prefix, from the result in your sheet?',
          options: [
            { text: '100 pF', correct: true, why: 'C shows 100 and B shows −12, which is pico.' },
            { text: '10 pF', why: 'C shows 100, not 10. Count the zeros after the point: nine, then the 1.' },
            { text: '100 nF', why: 'B shows −12. Nano is −9, one thousand times larger.' },
            { text: '1 nF', why: '1 nF is 0.000000001 F, ten times more.' },
          ],
        },
      ],
      expect: '0.000047 gives 47 and exponent −6 (47 µ). 4700 gives 4.7 and 3. 0.02 gives 20 and −3. 0.0000000001 gives 100 and −12 (100 p). 2400000000 gives 2.4 and 9. If a value shows as 0, make the column wider or show more decimals. If your program uses a decimal comma, type 0,000047.',
    },
    numeric({
      id: 'battery-life',
      vars: { q: [160e-3, 225e-3, 620e-3], i: [5e-6, 12e-6, 25e-6, 60e-6] },
      prompt: (v) => `A coin cell holds ${si(v.q, 'Ah')}: it can give that many amperes for one hour, or less current for more hours. Your sensor takes ${si(v.i, 'A')} on average. For how many **hours** does the cell last? Then decide: is it more than two years?`,
      answer: (v) => v.q / v.i, unit: 'h',
      hint: 'Ampere-hours divided by amperes leaves hours. Milli divided by micro gives kilo.',
      solution: (v) => `${si(v.q, 'Ah')} ÷ ${si(v.i, 'A')} = **${n(v.q / v.i, 3)} h**.

One year has 8760 h, so this is ${n(v.q / v.i / 8760, 2)} years: ${v.q / v.i > 2 * 8760 ? 'more' : 'less'} than two. Above about ten years the cell's own ageing is the limit, not your circuit.`,
    }),
    numeric({
      id: 'current-budget',
      vars: { cpu: [6e-6, 8.5e-6], clk: [350e-9, 800e-9], leak: [0.0015e-3, 0.0022e-3] },
      prompt: (v) => r`You design a battery sensor that may take **20 µA** in total while it sleeps. The processor takes ${si(v.cpu, 'A')}, the clock chip ${si(v.clk, 'A')} and the other parts together ${Number((v.leak * 1e3).toPrecision(2))} mA. How much **current** is left for the sensor chip?`,
      answer: (v) => 20e-6 - v.cpu - v.clk - v.leak, unit: 'A',
      hint: 'Only add or subtract values with the same prefix. Change all of them to µA first.',
      solution: (v) => {
        const left = 20e-6 - v.cpu - v.clk - v.leak
        return r`In µA: ${Number((v.cpu * 1e6).toPrecision(3))} + ${Number((v.clk * 1e6).toPrecision(3))} + ${Number((v.leak * 1e6).toPrecision(3))} = ${Number(((20e-6 - left) * 1e6).toPrecision(4))} µA.

Left: 20 − ${Number(((20e-6 - left) * 1e6).toPrecision(4))} = **${si(left, 'A')}**. A sensor chip that sleeps at 5 µA fits. One that takes 0.05 mA (50 µA) does not.`
      },
    }),
  ],
} satisfies Lesson as Lesson

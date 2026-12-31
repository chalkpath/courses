import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson, Part, XY } from '../../types'

const r = String.raw
const w = (a: XY, b: XY): Part => ({ t: 'W', a, b })

export default {
  id: 'leds',
  title: 'LEDs, current limiting and optocouplers',
  goal: 'After this you can drive LEDs with a safe current and pass a signal between two isolated circuits.',
  videos: [
    { id: '26nW37Cy4V8', focus: 'What the forward voltage of an LED is and how to work with it.' },
    { id: '81zNcctopBI', focus: 'Why an LED needs something that limits its current.' },
    { id: '3AVHqV_xASQ', focus: 'How light carries a signal across an isolation gap, and how the phototransistor side is connected.' },
    { id: 'eHevtwPn27w', focus: 'A second explanation of the optocoupler, closer to the circuit side.', optional: true },
  ],
  notes: r`
An LED is a diode that gives light. Brightness follows the **current**, so you control the current, not the voltage.

**Series resistor.** With supply $V_S$ (V), LED forward voltage $V_F$ (V) and wanted current $I$ (A):

$$R = \frac{V_S - V_F}{I}$$

Typical $V_F$: red about 2 V, blue and white about 3 V. Modern LEDs are bright enough at 2 to 5 mA. Check the heat in the resistor: $P = I^2R$.

**Leave voltage for the resistor.** If the supply is only a little above $V_F$, small changes make large current changes. Give the resistor at least 1 V. Calculate the worst case with the *highest* supply and the *lowest* $V_F$.

**Never put LEDs in parallel on one resistor.** The one with the lowest $V_F$ takes most of the current. In series they share the same current.

### Optocoupler
An LED and a phototransistor sit in one package with an insulating gap between them. Only light crosses. The **current transfer ratio** says how much comes out:

$$\text{CTR} = \frac{I_C}{I_F} \times 100\,\%$$

A PC817 guarantees only 50 % (at $I_F$ = 5 mA). To switch a load fully on, give the LED enough current for the *minimum* CTR. Then double it, because the LED gets weaker over the years.

**Common mistake:** joining the two grounds. Then nothing is isolated any more.`,
  schematic: [
    { t: 'TERM', at: [0, 0], label: '24 V in' },
    { t: 'R', a: [0, 0], b: [4, 0], label: 'R1' },
    { t: 'LED', a: [4, 0], b: [4, 4], label: 'PC817 LED' },
    { t: 'W', a: [0, 4], b: [4, 4] },
    { t: 'TERM', at: [0, 4], label: '0 V field' },
    { t: 'NPN', at: [10, 2], label: 'PC817 output' },
    { t: 'TERM', at: [10, 2], label: 'light' },
    { t: 'VCC', at: [11, -4], label: '5 V' },
    { t: 'R', a: [11, -4], b: [11, 0], label: 'RL' },
    { t: 'W', a: [11, 0], b: [11, 1] },
    { t: 'W', a: [11, 0], b: [14, 0] },
    { t: 'TERM', at: [14, 0], label: 'Vout' },
    { t: 'W', a: [11, 3], b: [11, 4] },
    { t: 'GND', at: [11, 4] },
  ],
  exercises: [
    numeric({
      id: 'series-resistor',
      reps: 3,
      vars: { vs: [5, 12, 24], vf: [1.9, 2.1], i: [5e-3, 10e-3, 15e-3] },
      prompt: (v) => r`A red LED with a forward voltage of ${si(v.vf, 'V')} must run at ${si(v.i, 'A')} from ${si(v.vs, 'V')}. What **series resistance** do you need?`,
      schematic: (v) => [
        { t: 'BAT', a: [0, 0], b: [0, 4], label: si(v.vs, 'V') },
        { t: 'R', a: [0, 0], b: [4, 0], label: 'R = ?' },
        { t: 'LED', a: [4, 0], b: [4, 4], label: si(v.vf, 'V') },
        { t: 'W', a: [0, 4], b: [4, 4] },
        { t: 'GND', at: [0, 4] },
      ],
      answer: (v) => (v.vs - v.vf) / v.i,
      unit: 'Ω',
      hint: 'Resistor and LED carry the same current. How much voltage is left for the resistor?',
      solution: (v) => r`R = (${si(v.vs, 'V')} − ${si(v.vf, 'V')}) / ${si(v.i, 'A')} = ${si(v.vs - v.vf, 'V')} / ${si(v.i, 'A')} = **${si((v.vs - v.vf) / v.i, 'Ω')}**.

Its heat is ${si(v.vs - v.vf, 'V')} × ${si(v.i, 'A')} = ${si((v.vs - v.vf) * v.i, 'W')}. Compare this with the rating of the resistor before you buy it.`,
    }),
    {
      id: 'two-colours',
      kind: 'circuit',
      prompt: 'A status light has a red LED (2 V) and a blue LED (3 V). The 5 V supply may be 5 % low or high. Both LEDs must always get between 4 mA and 6 mA. Choose R1 and R2.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 7], value: 5 }, w([0, 0], [12, 0]),
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 1000 }, w([5, 3], [5, 4]), { t: 'LED', id: 'LED1', a: [5, 4], b: [5, 7], value: 2, label: 'LED1 red' },
        { t: 'R', id: 'R2', a: [12, 0], b: [12, 3], value: 1000 }, w([12, 3], [12, 4]), { t: 'LED', id: 'LED2', a: [12, 4], b: [12, 7], value: 3, label: 'LED2 blue' },
        w([0, 7], [12, 7]), { t: 'GND', at: [0, 7] },
      ],
      adjust: [{ id: 'R1', min: 100, max: 4700, e12: true }, { id: 'R2', min: 100, max: 4700, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [5, 4], name: 'red' }, { at: [12, 4], name: 'blue' }],
      goals: [
        { text: 'Red at 4.75 V: at least 4 mA', measure: { i: 'LED1' }, when: { V1: 4.75 }, min: 4e-3 },
        { text: 'Red at 5.25 V: at most 6 mA', measure: { i: 'LED1' }, when: { V1: 5.25 }, max: 6e-3 },
        { text: 'Blue at 4.75 V: at least 4 mA', measure: { i: 'LED2' }, when: { V1: 4.75 }, min: 4e-3 },
        { text: 'Blue at 5.25 V: at most 6 mA', measure: { i: 'LED2' }, when: { V1: 5.25 }, max: 6e-3 },
      ],
      solution: { R1: 680, R2: 390 },
      hint: 'Work out each LED alone: low supply gives the largest resistor, high supply the smallest. For which colour is the window narrower, and why?',
    },
    {
      id: 'shared-resistor',
      kind: 'choice',
      prompt: 'Three red LEDs from the same bag are connected in parallel, with one shared 100 Ω resistor. One LED is clearly brighter than the others. Why?',
      options: [
        { text: 'It has a slightly lower forward voltage than the others', correct: true, why: 'All three get the same voltage. On the steep LED curve, a few hundredths of a volt decide who takes the current.' },
        { text: 'It is the one closest to the resistor in the wiring', why: 'A few centimetres of wire have almost no resistance. The order on the wire does not matter.' },
        { text: 'It has a slightly higher forward voltage than others', why: 'It is the opposite. A higher forward voltage means less current at the same shared voltage.' },
        { text: 'The resistor is too small for a group of three LEDs', why: 'The resistor sets the total current. It cannot decide how three parallel LEDs divide it.' },
      ],
      hint: 'What is the same for all parallel parts? What can then still differ?',
    },
    {
      id: 'two-leds-one-current',
      kind: 'wire',
      prompt: 'Light two red LEDs from 9 V with 8 to 12 mA each. The battery may give at most 12 mA in total. The small fuse F1 in the battery wire is there so that you can read the total current. Draw the circuit and choose R1.',
      fixed: [
        { t: 'BAT', id: 'B1', a: [0, 0], b: [0, 7], value: 9 }, { t: 'FUSE', id: 'F1', a: [0, 0], b: [4, 0], value: 0.1, label: 'F1' },
        { t: 'TERM', at: [4, 0], label: '+' }, { t: 'GND', at: [0, 7] },
      ],
      palette: [{ t: 'R', id: 'R1' }, { t: 'LED', id: 'LED1', value: 2 }, { t: 'LED', id: 'LED2', value: 2 }],
      analysis: { type: 'dc' },
      probes: [{ at: [4, 0], name: '+' }],
      goals: [
        { text: 'LED1 gets 8 to 12 mA', measure: { i: 'LED1' }, min: 8e-3, max: 12e-3 },
        { text: 'LED2 gets 8 to 12 mA', measure: { i: 'LED2' }, min: 8e-3, max: 12e-3 },
        { text: 'The battery gives at most 12 mA', measure: { i: 'F1' }, max: 12e-3 },
      ],
      solution: [
        { t: 'R', id: 'R1', a: [4, 0], b: [8, 0], value: 470 }, { t: 'LED', id: 'LED1', a: [8, 0], b: [8, 3], value: 2 },
        { t: 'LED', id: 'LED2', a: [8, 3], b: [8, 6], value: 2 }, w([8, 6], [8, 7]), w([8, 7], [0, 7]),
      ],
      hint: 'Two currents of 8 mA would already be 16 mA. How can both LEDs use the same current?',
    },
    {
      id: 'dark-branch',
      kind: 'fault',
      prompt: 'A 12 V panel light has two branches with two red LEDs each. One branch is dark or has the wrong brightness. Measure, compare with the good branch, and find the part.',
      parts: [
        { t: 'V', a: [0, 0], b: [0, 9], value: 12, label: '12 V' }, w([0, 0], [10, 0]), w([0, 9], [10, 9]), { t: 'GND', at: [0, 9] },
        { t: 'R', id: 'R1', a: [5, 0], b: [5, 3], value: 820 }, { t: 'LED', id: 'LED1', a: [5, 3], b: [5, 6], value: 2, label: 'LED1' }, { t: 'LED', id: 'LED2', a: [5, 6], b: [5, 9], value: 2, label: 'LED2' },
        { t: 'R', id: 'R2', a: [10, 0], b: [10, 3], value: 820 }, { t: 'LED', id: 'LED3', a: [10, 3], b: [10, 6], value: 2, label: 'LED3' }, { t: 'LED', id: 'LED4', a: [10, 6], b: [10, 9], value: 2, label: 'LED4' },
      ],
      faults: [
        { id: 'LED1', how: 'open', why: 'There are about 12 V above LED1 and almost nothing below it. The full supply is across this LED, so the break is inside it. LED2 is dark too, but it is healthy.' },
        { id: 'LED4', how: 'open', why: 'Both points of the branch are far too high: no current flows, and the voltage only ends at LED4. A break pulls everything above it up to the supply.' },
        { id: 'LED3', how: 'short', why: 'Both sides of LED3 have the same voltage of about 2 V. LED4 still shines, even a little brighter, because R2 now has more voltage across it.' },
        { id: 'R2', how: 'open', why: 'The branch has 0 V everywhere below R2. The LEDs never get any voltage.' },
        { id: 'R1', how: 'value', value: 8200, why: 'Both LED voltages of the first branch are a little too low, by a similar amount. The LEDs are fine but get only about 1 mA. Somebody fitted 8.2 kΩ instead of 820 Ω: one wrong colour ring.' },
      ],
      hint: 'The two branches are identical. The first point where they differ is next to the fault.',
    },
    numeric({
      id: 'worst-case-white',
      vars: { res: [47, 68, 100] },
      prompt: (v) => r`A white LED has a forward voltage between 2.8 V and 3.4 V, depending on the sample. It runs from 5 V ±5 % through ${si(v.res, 'Ω')}. What is the **highest** current it can get?`,
      answer: (v) => (5.25 - 2.8) / v.res,
      unit: 'A',
      hint: 'Choose the end of each range that leaves the most voltage for the resistor.',
      solution: (v) => r`Highest supply: 5 V × 1.05 = 5.25 V. Lowest forward voltage: 2.8 V.

I = (5.25 V − 2.8 V) / ${si(v.res, 'Ω')} = **${si(2.45 / v.res, 'A')}**.

The other extreme is (4.75 V − 3.4 V) / ${si(v.res, 'Ω')} = ${si(1.35 / v.res, 'A')}. So two correct samples can differ almost 2 to 1 in current.`,
    }),
    {
      id: 'white-from-three-cells',
      kind: 'circuit',
      prompt: 'A torch runs a white LED (3 V) from three AA cells: 4.8 V when new, 3.6 V when nearly empty. The LED allows 20 mA. It must still get 5 mA from the old cells. Choose R1. Then compare how strongly the brightness changes with your 5 V status light.',
      parts: [
        { t: 'BAT', id: 'B1', a: [0, 0], b: [0, 4], value: 4.8 }, { t: 'R', id: 'R1', a: [0, 0], b: [5, 0], value: 330 },
        { t: 'LED', id: 'LED1', a: [5, 0], b: [5, 4], value: 3, label: 'LED1 white' }, w([0, 4], [5, 4]), { t: 'GND', at: [0, 4] },
      ],
      adjust: [{ id: 'R1', min: 10, max: 1000, e12: true }],
      analysis: { type: 'dc' },
      probes: [{ at: [5, 0], name: 'LED' }],
      goals: [
        { text: 'New cells, 4.8 V: at most 20 mA', measure: { i: 'LED1' }, max: 20e-3 },
        { text: 'Old cells, 3.6 V: at least 5 mA', measure: { i: 'LED1' }, when: { B1: 3.6 }, min: 5e-3 },
      ],
      solution: { R1: 100 },
      hint: 'With old cells only about 0.6 V is left for the resistor.',
    },
    {
      id: 'broken-isolation',
      kind: 'tap',
      prompt: 'This input card should isolate the 24 V machine side from the 5 V logic side. A test shows a direct connection between the two sides. Tap the part that must be removed.',
      parts: [
        { t: 'TERM', at: [0, 0], label: '24 V in' }, { t: 'R', id: 'R1', a: [0, 0], b: [4, 0], label: 'R1 4.7 kΩ' },
        { t: 'LED', id: 'D1', a: [4, 0], b: [4, 5], label: 'PC817 LED' }, w([0, 5], [4, 5]), { t: 'TERM', at: [0, 5], label: '0 V machine' },
        { t: 'R', id: 'R3', a: [4, 5], b: [9, 5], label: 'R3 0 Ω' }, w([9, 5], [12, 5]),
        { t: 'NPN', id: 'Q1', at: [11, 3], label: 'PC817 output' }, { t: 'TERM', at: [11, 3], label: 'light' }, w([12, 4], [12, 5]), { t: 'GND', at: [12, 5] },
        { t: 'VCC', at: [12, -3], label: '5 V' }, { t: 'R', id: 'R2', a: [12, -3], b: [12, 0], label: 'R2 10 kΩ' }, w([12, 0], [12, 2]),
        w([12, 1], [16, 1]), { t: 'TERM', at: [16, 1], label: 'logic' }, { t: 'DOT', at: [12, 1] },
      ],
      answer: ['R3'],
      wrong: {
        R1: 'R1 only sets the LED current. Both of its ends are on the machine side.',
        D1: 'The LED belongs to the machine side. Only its light crosses the gap.',
        Q1: 'The phototransistor belongs to the logic side. It has no wire to the LED.',
        R2: 'The pull-up connects the output to 5 V. Both ends are on the logic side.',
      },
      hint: 'Colour everything that belongs to the machine side. Which part has one end on each side?',
      why: 'R3 is a 0 Ω bridge between the two grounds. With it, noise and dangerous voltages from the machine have a copper path into the logic. An optocoupler isolates only when nothing else connects the two sides.',
    },
    numeric({
      id: 'measure-ctr',
      vars: { iff: [2e-3, 5e-3], rl: [470, 1000], vo: [3.2, 3.8, 4.2] },
      prompt: (v) => r`You test an optocoupler. Its LED gets ${si(v.iff, 'A')}. The output has a ${si(v.rl, 'Ω')} pull-up to 5 V, and you measure ${v.vo} V from collector to emitter, so it is not saturated. What is its **CTR**, in %?`,
      answer: (v) => ((5 - v.vo) / v.rl / v.iff) * 100,
      unit: '%',
      hint: 'The pull-up resistor tells you the collector current.',
      solution: (v) => r`Collector current: (5 V − ${v.vo} V) / ${si(v.rl, 'Ω')} = ${si((5 - v.vo) / v.rl, 'A')}.

CTR = ${si((5 - v.vo) / v.rl, 'A')} / ${si(v.iff, 'A')} × 100 % = **${si(((5 - v.vo) / v.rl / v.iff) * 100)} %**. This only works while the transistor is not saturated. In saturation the resistor limits the current, and you would measure a CTR that is too low.`,
    }),
    {
      id: 'opto-always-high',
      kind: 'choice',
      prompt: 'The output of an optocoupler circuit stays at 5 V. You measure 1.2 V across the input LED and 5 mA through it. The pull-up goes from the output pin to 5 V. What do you check next?',
      options: [
        { text: 'Whether the emitter pin is connected to ground', correct: true, why: 'The input side is healthy: 1.2 V at 5 mA. If the output still does nothing, its collector current has no way to ground.' },
        { text: 'Whether the input LED is connected backwards', why: 'A reversed LED carries no current. You measured 1.2 V and 5 mA, so it conducts correctly.' },
        { text: 'Whether both grounds are joined by a wire', why: 'They must not be joined. The light carries the signal, and a joined ground removes the isolation.' },
        { text: 'Whether the pull-up resistor has gone open', why: 'With an open pull-up, nothing would lift the output to 5 V. You would read about 0 V.' },
      ],
      hint: 'Use the measurements to clear one half of the circuit. Then look at the other half.',
    },
    numeric({
      id: 'opto-led-current',
      vars: { vcc: [3.3, 5], rl: [2200, 4700, 10000] },
      prompt: (v) => r`A PC817 must pull its output low (to about 0.2 V). The output has a ${si(v.rl, 'Ω')} pull-up to ${si(v.vcc, 'V')}. The guaranteed CTR is 50 %. Double the result for ageing. What **LED current** do you design for?`,
      answer: (v) => ((v.vcc - 0.2) / v.rl / 0.5) * 2,
      unit: 'A',
      hint: 'Find the collector current first. The LED needs more than that, because the CTR is below 100 %.',
      solution: (v) => r`Collector current: (${si(v.vcc, 'V')} − 0.2 V) / ${si(v.rl, 'Ω')} = ${si((v.vcc - 0.2) / v.rl, 'A')}.

LED current at 50 % CTR: ${si((v.vcc - 0.2) / v.rl, 'A')} / 0.5 = ${si((v.vcc - 0.2) / v.rl / 0.5, 'A')}.

Doubled for ageing: **${si(((v.vcc - 0.2) / v.rl / 0.5) * 2, 'A')}**. The 50 % is guaranteed at 5 mA. For much smaller currents, read the CTR curve in the datasheet.`,
    }),
    {
      id: 'isolated-blink',
      kind: 'build',
      prompt: 'Build an isolated switch with a PC817 and prove that the two sides share no wire.',
      steps: [
        'Input side: battery A (9 V), a push button, 1.5 kΩ, then the PC817 LED (pin 1 anode, pin 2 cathode).',
        'Output side: battery B (9 V), 1.5 kΩ, a red LED, then PC817 pin 4 (collector). Pin 3 (emitter) goes to the minus of battery B.',
        'Calculate both currents before you press the button.',
        'Press the button. Measure the input LED voltage, and the voltage between pins 4 and 3.',
        'Remove both batteries. Measure the resistance between the two minus wires with the highest range of your meter.',
        'Swap the 1.5 kΩ on the input for 47 kΩ and press again.',
      ],
      checks: [
        { ask: 'Voltage across the input LED (pins 1 and 2) with the button pressed', unit: 'V', min: 1, max: 1.4, low: 'Near 0 V: no current reaches the LED. Check the button and the battery.', high: 'Near 9 V: the LED is backwards or not connected. The dot marks pin 1, the anode.' },
        { ask: 'Voltage from pin 4 to pin 3 with the button pressed', unit: 'V', min: 0.03, max: 1, low: 'Exactly 0 V: is battery B connected? Is there a short between pins 3 and 4?', high: 'About 1 to 5 V: your sample has a low CTR and does not saturate. Use 1 kΩ at the input and try again. About 7 to 9 V: the output does not conduct at all; check the input side first.' },
        {
          ask: 'What does the meter show between the two minus wires, without batteries?',
          options: [
            { text: 'Over-range (OL), no connection at all', correct: true, why: 'Only light crosses the gap. This is what isolation means.' },
            { text: 'A few ohms, like a piece of wire', why: 'Somewhere the two sides touch. Look for a shared power rail on the breadboard.' },
            { text: 'Some kilohms, like the resistors used', why: 'The two sides are joined through a part. Check that no resistor leg sits in a row of the other side.' },
          ],
        },
        {
          ask: 'What did the output LED do with 47 kΩ at the input?',
          options: [
            { text: 'It was very dim or dark', correct: true, why: 'About 0.17 mA goes in, and the CTR is even lower at such a small current. The output has only a fraction of a milliampere to give.' },
            { text: 'It was as bright as before', why: 'Check that you changed the resistor on the input side, and that it is really 47 kΩ (yellow, violet, orange).' },
            { text: 'It was brighter than before', why: 'Less input current cannot give more output current. You probably changed the resistor on the output side.' },
          ],
        },
      ],
      expect: r`Input current: (9 − 1.2) / 1500 = 5.2 mA. The output needs at most (9 − 2) / 1500 = 4.7 mA. Expect about 1.1 to 1.2 V on the input LED, and well below 1 V between pins 4 and 3 with a typical part. A part at the 50 % minimum gives only 2.6 mA and stays above 1 V: then you have measured a low CTR.

The resistance between the two sides must show over-range. With 47 kΩ the input gets 0.17 mA and the output LED is dim or dark.`,
    },
    {
      id: 'choose-input-resistor',
      kind: 'choice',
      prompt: 'A machine input must accept anything from 15 V to 30 V as "on". It drives a PC817 (LED 1.2 V, maximum 50 mA, CTR specified at 5 mA). Which series resistor do you put before the LED?',
      options: [
        { text: '2.2 kΩ, rated 0.5 W', correct: true, why: 'It gives 6.3 mA at 15 V and 13 mA at 30 V. The heat at 30 V is 0.38 W, inside the rating.' },
        { text: '2.2 kΩ, rated 0.25 W', why: 'The currents are right, but at 30 V the resistor makes 0.38 W. It would overheat.' },
        { text: '22 kΩ, rated 0.25 W', why: 'It stays cool, but 15 V gives only 0.63 mA. The CTR is not specified there and the input may miss signals.' },
        { text: '470 Ω, rated 2 W', why: 'At 30 V the LED gets 61 mA, above its 50 mA limit. The resistor survives, the LED does not.' },
      ],
      hint: 'Check the current at 15 V. Then check current and heat at 30 V.',
    },
  ],
} satisfies Lesson as Lesson

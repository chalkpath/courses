import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'oscilloscope',
  title: 'Using an oscilloscope',
  goal: 'After this you can show a stable waveform, read its voltage and timing, and connect the ground clip without destroying anything.',
  videos: [
    { id: 't_UTV_9dpTc', focus: 'The tour of the instrument: scaling, probe calibration, measurements and triggering.' },
    { id: 'SX4HGNWBe5M', focus: 'What is inside a 10X probe, and how 1X and 10X change your circuit and your bandwidth.' },
    { id: 'xaELqAo4kkQ', focus: 'Which circuits you may clip the ground lead to. Learn the three scenarios by heart.' },
    { id: 'N2novzfmVQ0', optional: true, focus: 'What the trigger really does in analog and digital scopes.' },
  ],
  notes: r`An oscilloscope draws voltage (vertical) against time (horizontal). Count divisions, then multiply by the scale:

$$V_{pp} = \text{div} \times \text{V/div} \qquad T = \text{div} \times \text{s/div} \qquad f = \frac{1}{T}$$

$V_{pp}$ is peak-to-peak voltage in volts, $T$ the period in seconds, $f$ the frequency in hertz. The **trigger** starts each picture at the same voltage crossing, so the trace stands still. **DC coupling** shows the whole signal. **AC coupling** removes its steady (DC) part.

**Probe.** Use 10X: about 10 MΩ and only 10 to 15 pF. Set the channel to 10X too. Adjust the probe on the scope's square-wave output until the corners are square.

**Bandwidth.** A scope of bandwidth $BW$ has its own rise time $t_r = 0.35/BW$. For digital edges you want it about 3 times faster than the signal.

**The ground clip is mains earth.** All clips are joined, and through the plug to earth. Clip only to 0 V of a battery circuit or an isolated supply, or to a point that is already earth. A laptop on USB can be earthed through its charger. To measure between two other points, use two probes and the maths function A − B. **Never cut or lift the earth pin**, and never probe mains.

| Tier | Scope |
|---|---|
| Starter | small USB or handheld scope, for signals up to a few hundred kHz |
| Solid | 2 or 4 channels, 100 MHz, 1 GS/s bench scope, known brand |
| Later | more bandwidth, logic channels, differential probe |`,
  exercises: [
    numeric({
      id: 'read-frequency',
      reps: 3,
      vars: { d: [2.5, 4, 5, 8], t: [20e-6, 100e-6, 500e-6, 2e-3] },
      prompt: ({ d, t }) => `One full period covers ${d} divisions. The horizontal scale is ${si(t, 's')}/div. What is the frequency?`,
      hint: 'Find the period in seconds first.',
      answer: ({ d, t }) => 1 / (d * t),
      unit: 'Hz',
      solution: ({ d, t }) => r`$T$ = ${d} × ${si(t, 's')} = ${si(d * t, 's')}. $f = 1/T$ = **${si(1 / (d * t), 'Hz')}**. For better accuracy, measure several periods and divide.`,
    }),
    numeric({
      id: 'probe-mismatch',
      vars: { d: [2.4, 3.2, 5], s: [0.1, 0.2] },
      prompt: ({ d, s }) => `The trace is ${d} divisions high, peak to peak, at ${si(s, 'V')}/div. Then you notice: the probe switch is at 10X, but the channel menu says 1X. What is the real peak-to-peak voltage?`,
      hint: 'A 10X probe makes the signal ten times smaller. The scope was not told.',
      answer: ({ d, s }) => d * s * 10,
      unit: 'V',
      solution: ({ d, s }) => r`Screen: ${d} × ${si(s, 'V')} = ${si(d * s, 'V')}. The probe divided the signal by 10 and nobody multiplied it back, so the real value is **${si(d * s * 10, 'V')}**. When a reading is wrong by exactly 10, check this setting first.`,
    }),
    {
      id: 'ac-coupling-sketch', kind: 'sketch',
      prompt: 'The dashed trace shows a sensor signal with DC coupling: a 1 kHz sine wave that sits on a steady 2 V. You switch the channel to **AC coupling**. Draw the trace you see then.',
      x: { label: 'Time', min: 0, max: 1.5e-3, unit: 's' }, y: { label: 'Voltage', min: -2.5, max: 4, unit: 'V' },
      handles: [0, 0.25e-3, 0.5e-3, 0.75e-3, 1e-3, 1.25e-3, 1.5e-3],
      target: (t) => Math.sin(2000 * Math.PI * t), tolerance: 0.3,
      given: [{ label: 'DC coupling', f: (t) => 2 + Math.sin(2000 * Math.PI * t) }],
      hint: 'What is the average of the dashed trace?',
      why: 'AC coupling removes the average, here 2 V, and keeps the change. The wave now swings from −1 V to +1 V. This helps to see 10 mV of noise on a 12 V supply, but it hides the 12 V itself.',
    },
    {
      id: 'clip-on-node', kind: 'choice',
      prompt: 'The 12 V supply has its negative output joined to mains earth. You want to see the voltage across R1, so you put the probe tip on the top of R1 and the ground clip on the node between R1 and R2. What happens?',
      hint: 'Where does the ground clip go inside the scope? Which part is now between two earthed points?',
      schematic: [
        { t: 'V', a: [0, 0], b: [0, 6], label: '12 V' },
        { t: 'W', a: [0, 0], b: [5, 0] },
        { t: 'R', a: [5, 0], b: [5, 3], label: 'R1 100 Ω' },
        { t: 'R', a: [5, 3], b: [5, 6], label: 'R2 220 Ω' },
        { t: 'W', a: [5, 6], b: [0, 6] }, { t: 'GND', at: [0, 6], label: 'earth' },
        { t: 'DOT', at: [5, 3] }, { t: 'W', a: [5, 3], b: [9, 3] }, { t: 'TERM', at: [9, 3], label: 'ground clip' },
      ],
      options: [
        { text: 'The clip shorts R2 through earth, and R1 now gets the full 12 V', correct: true, why: 'Both ends of R2 are now at earth. R1 carries 120 mA and takes 1.44 W, about ten times what it had, so a small resistor burns. In a circuit with less resistance the clip lead itself burns.' },
        { text: 'The scope shows the correct voltage of R1, since it measures between tip and clip', why: 'It does show tip minus clip, but the clip changed the circuit. The clip is a wire to earth, not a free second probe.' },
        { text: 'Nothing flows in the clip, because a 10X probe has 10 MΩ', why: 'The 10 MΩ are between the tip and the clip. The clip itself is a direct wire to earth, far below 1 Ω.' },
        { text: 'The scope shows 0 V, because clip and supply share one earth', why: 'The tip is at 12 V and the clip is at 0 V, so the scope shows 12 V: a normal-looking but wrong result.' },
      ],
    },
    {
      id: 'make-a-10x-probe', kind: 'circuit',
      prompt: 'RIN is the input of a scope, 1 MΩ. The signal comes from a circuit with a high source resistance RS. RP is the resistor inside the probe tip. Choose RP so that the screen gets **one tenth** of the 10 V peak, and see why such a probe disturbs the circuit less.',
      hint: 'The probe and the scope input are a voltage divider. Together they load the circuit.',
      parts: [
        { t: 'AC', id: 'V1', a: [0, 0], b: [0, 6], value: 10, freq: 1000 }, { t: 'GND', at: [0, 6] }, { t: 'R', id: 'RS', a: [0, 0], b: [4, 0], value: 100e3 },
        { t: 'R', id: 'RP', a: [4, 0], b: [9, 0], value: 100e3 }, { t: 'R', id: 'RIN', a: [9, 0], b: [9, 6], value: 1e6 }, { t: 'W', a: [9, 6], b: [0, 6] },
      ],
      analysis: { type: 'transient', stop: 3e-3 }, probes: [{ at: [4, 0], name: 'Circuit' }, { at: [9, 0], name: 'Screen' }],
      adjust: [{ id: 'RP', min: 100e3, max: 20e6, step: 100e3 }],
      goals: [
        { text: 'Peak at the scope input, 0.97 to 1.03 V', measure: { v: [9, 0] }, stat: 'max', min: 0.97, max: 1.03 },
        { text: 'Peak in the circuit with the probe on it, at least 9.8 V', measure: { v: [4, 0] }, stat: 'max', min: 9.8 },
      ],
      solution: { RP: 9e6 },
    },
    {
      id: 'rounded-corners', kind: 'choice',
      prompt: 'You connect a new 10X probe to the 1 kHz calibration output of a 100 MHz scope. The square wave has slow, rounded corners. What do you do?',
      options: [
        { text: 'Turn the small trimmer on the probe until the corners are square', correct: true, why: 'The probe capacitance does not match the input of this scope. The trimmer fixes it. Repeat this when you move the probe to another scope or channel.' },
        { text: 'Get a scope with more bandwidth, since it cannot follow the edges', why: '100 MHz means a rise time of 3.5 ns. The period here is 1 ms, so bandwidth cannot round what you see at this scale.' },
        { text: 'Move the trigger level to the middle of the square wave', why: 'The trigger decides where the picture starts. It never changes the shape of the waveform.' },
        { text: 'Switch the channel to AC coupling to remove the slow part', why: 'AC coupling removes the DC level and makes flat tops slope. It hides the problem and adds a new error.' },
      ],
    },
    {
      id: 'scope-lab', kind: 'lab', lab: 'scope',
      prompt: 'Measure an unknown signal as on a real bench. Lock the trace with the trigger level, then set the vertical and time scales for a large wave with 2 to 4 periods on the screen. Read the frequency, the peak-to-peak voltage and the DC offset (the voltage of the middle of the wave) from the divisions. Discover what happens when the trigger level is outside the signal, and which coupling hides the offset.',
    },
    {
      id: 'trigger-grid', kind: 'grid', look: 'timing',
      prompt: 'The scope watches a digital signal S. Mark with a 1 each column where a trigger event happens. RISE: rising edge. FALL: falling edge. HOLD: rising edge with **holdoff**, which means that after each trigger the scope ignores the next 5 columns. An event belongs to the first column after the change.',
      rows: [
        { label: 'S', given: '0011010001101000' },
        { label: 'RISE', answer: '0010010001001000' }, { label: 'FALL', answer: '0000101000010100' }, { label: 'HOLD', answer: '0010000001000000' },
      ],
      hint: 'For HOLD, start at the first rising edge, cross out five columns, then look for the next one.',
      why: 'S is a group of pulses that repeats every 7 columns: a wide one, then a narrow one. A plain edge trigger starts sometimes on the first pulse and sometimes on the second, so two pictures lie on top of each other. With holdoff it always starts on the first pulse of the group.',
    },
    {
      id: 'wrong-picture', kind: 'match',
      prompt: 'Match each wrong picture to the control that repairs it.',
      pairs: [
        ['The wave runs sideways and never stands still', 'Trigger level, or trigger source'],
        ['The tops and bottoms are cut off by the screen', 'Volts per division, larger'],
        ['A solid band of colour, no single waves visible', 'Time per division, shorter'],
        ['A 5 V supply shows as a flat line at 0 V', 'Coupling, to DC'],
        ['All voltages are ten times too small', 'Probe factor in the channel menu'],
      ],
      why: 'Repair in this order: vertical scale and coupling until the wave is on the screen, then time scale until you see a few periods, then trigger until it stands still. The Auto button does the same, but it hides what went wrong.',
    },
    numeric({
      id: 'channel-delay',
      reps: 3,
      vars: { p: [4, 5, 8, 10], d: [0.4, 0.5, 1, 1.2] },
      prompt: ({ p, d }) => `Two sine waves of the same frequency are on channels 1 and 2. One period covers ${p} divisions. Channel 2 crosses zero ${d} divisions later than channel 1, at the same time scale. By how many degrees does channel 2 lag?`,
      hint: 'A whole period is 360°. You do not need the time scale.',
      answer: ({ p, d }) => 360 * d / p,
      unit: '°',
      solution: ({ p, d }) => r`$\varphi = 360° \times \Delta t / T$ = 360° × ${d} / ${p} = **${Number((360 * d / p).toPrecision(4))}°**. The seconds per division cancel, because both distances use the same scale.`,
    }),
    numeric({
      id: 'choose-bandwidth',
      vars: { tr: [5e-9, 10e-9, 20e-9] },
      prompt: ({ tr }) => `Design decision: your microcontroller output rises in ${si(tr, 's')}. You want a scope whose own rise time is 3 times faster than that. What is the minimum bandwidth?`,
      hint: r`Find the rise time the scope needs, then use $t_r = 0.35/BW$.`,
      answer: ({ tr }) => 0.35 / (tr / 3),
      unit: 'Hz',
      solution: ({ tr }) => r`The scope needs $t_r$ = ${si(tr, 's')} / 3 = ${si(tr / 3, 's')}. $BW = 0.35/t_r$ = **${si(0.35 / (tr / 3), 'Hz')}**. Buy the next standard size above: ${tr < 7e-9 ? '250 or 350 MHz' : tr < 15e-9 ? '200 MHz (a 100 MHz scope is just below the target and still useful)' : '70 or 100 MHz'}. The probe needs at least the same bandwidth.`,
    }),
    {
      id: 'bounce', kind: 'build',
      prompt: 'Compensate your probe, then catch an event the eye cannot see: a push-button that bounces. Use a battery box (3 AA cells, 4.5 V), a 10 kΩ resistor and a button. If you have no scope yet, do the scope lab again and come back later.',
      steps: [
        'Connect the probe at 10X to the calibration output. Set the channel to 10X. Adjust the trimmer for square corners.',
        'Check amplitude and period against the values printed beside the output.',
        'On a breadboard, connect 10 kΩ from battery + to a node, and the button from this node to battery −. The circuit is battery-powered, so the clip may go to battery −.',
        'Put the probe tip on the node. Set 1 V/div and 1 ms/div.',
        'Trigger: falling edge, level about 2 V, mode Single. Press the button once.',
        'Repeat ten times. Write down the longest time from the first edge to the last edge.',
      ],
      checks: [
        {
          ask: 'Voltage of the node while the button is open?', unit: 'V', min: 3.5, max: 5,
          low: 'A reading of about 0.45 V means that the 10X setting is missing in the channel. 0 V means that the button connects all the time: turn it by 90°.',
          high: 'About 45 V means that the channel is at 10X but the probe is at 1X.',
        },
        {
          ask: 'Longest time from the first to the last edge in ten presses (0 if it never bounced)?', unit: 's', min: 0, max: 0.02,
          low: 'Give a positive time.',
          high: 'More than 20 ms is usually a finger that pressed twice, or the release of the button. Press once, firmly, and hold it.',
        },
        {
          ask: 'A microcontroller counts falling edges of this button. What follows from your picture?',
          options: [
            { text: 'One press can count several times, so it must ignore edges for some milliseconds', correct: true, why: 'Each bounce is a real falling edge for a fast input. Waiting longer than the longest bounce solves it.' },
            { text: 'It counts correctly, because the bounces are too short to matter', why: 'A microcontroller reacts within microseconds. A bounce of 0.1 ms is very long for it.' },
            { text: 'It counts too few presses, because the bounces cancel each other', why: 'Bounces never cancel. Each one adds edges.' },
          ],
        },
      ],
      expect: 'The calibration output is usually 1 kHz: a period of 1 ms, so 1 division at 1 ms/div. The node sits at about 4.5 V and falls to 0 V when you press. Most buttons show several extra pulses during the first 0.1 to 5 ms; a few are clean. No picture: check that the mode is Single and the level is between 0 and 4.5 V. A reading of 0.45 V means that the 10X setting is missing in the channel.',
    },
  ],
} satisfies Lesson

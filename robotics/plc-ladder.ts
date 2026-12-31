import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'plc-ladder',
  title: 'PLCs and ladder logic',
  goal: 'After this you can write, simulate and fault-find a small ladder program, and work out how fast a PLC can react.',
  videos: [
    { id: 'uOtdWHMKhnw', focus: 'What a PLC is, why it replaced banks of relays, and how a simple AND rung works.' },
    { id: 'Q-JhuRxRGJU', focus: 'How to read a rung: power rails, the two kinds of contact (called XIC and XIO here), coils and addresses.' },
    { id: 'BHbOXDt5O3o', focus: 'The difference between on-delay, off-delay and retentive timers, one worked example at a time.' },
    { id: 'SMlhRSOTAsg', focus: 'A tour of OpenPLC Editor v4 on an irrigation project; watch how variables and blocks are created.', optional: true },
  ],
  notes: r`
**A PLC (programmable logic controller) is an industrial computer that repeats one loop forever: read inputs, run the program, write outputs.** One pass is a *scan*, usually 1 to 20 ms.

During the scan the program sees a frozen copy of the inputs. So an input change can miss the read and wait almost one scan:

$$t_{worst} = t_{filter} + 2\,T_{scan} + t_{output}$$

$t_{filter}$ is the input filter delay, $T_{scan}$ the scan time, $t_{output}$ the output switching time, all in seconds.

| Ladder symbol | Passes power when |
|---|---|
| Contact –\| \|– | its bit is 1 |
| Negated contact –\|/\|– | its bit is 0 |
| Coil –( )– | writes the rung result to its bit |
| TON timer | Q becomes 1 after IN stays 1 for time PT |

**Start/stop with seal-in.** The motor bit holds its own rung on:

~~~
 |  Stop_OK    Start            Motor |
 |---| |----+---| |---+----------( )--|
 |          |  Motor  |               |
 |          +---| |---+               |
~~~

A real stop button is wired **normally closed**. Healthy input = 1. Pressed or broken wire = 0, so both stop the motor. Because of this, the program uses a plain contact, not a negated one.

**Common mistakes:** negating a stop that is already wired normally closed, and driving the same coil from two rungs. The last rung wins.

**Free tools:** OpenPLC Editor (Windows, macOS, Linux) has a simulator inside. CODESYS (Windows) is closer to large industrial systems.

A stop button in the program is not a safety function. See the last lesson of this module.
`,
  exercises: [
    {
      id: 'scan-order', kind: 'order',
      prompt: 'A PLC has just started a new scan. Put its work in order.',
      steps: [
        'Copy the state of every input terminal into the input image',
        'Solve the rungs from top to bottom using that copy',
        'Copy the output image to the real output terminals',
        'Handle communication and self-checks, then restart the scan',
      ],
      why: 'The program works on a copy of the inputs, so every rung in one scan sees the same input values. Outputs change together at the end, not in the middle of the program.',
    },
    {
      id: 'stop-contact', kind: 'choice',
      prompt: 'A stop button is wired **normally closed** to input `Stop_OK`. Nobody touches it and the wire is good. Which contact goes in the start/stop rung, and why?',
      hint: 'First decide if the input bit is 0 or 1 when nobody presses the button.',
      options: [
        { text: 'A plain contact, because the healthy input bit is already 1', correct: true, why: 'Current flows through the closed button, so the bit is 1 and the plain contact passes power. A press or a cut wire makes it 0 and stops the motor.' },
        { text: 'A negated contact, because the button itself is normally closed', why: 'The input bit is 1 at rest. A negated contact then blocks power, so the motor could run only while Stop is pressed.' },
        { text: 'A negated contact, because a stop must always invert its signal', why: 'The inversion was already done by the wiring: pressing gives 0. Inverting again in the program reverses the button.' },
        { text: 'A plain contact, because the healthy input bit is normally 0', why: 'Right contact, wrong reason. If the healthy bit were 0, a plain contact would block the rung and the motor would never start.' },
      ],
    },
    {
      id: 'seal-in-timing', kind: 'grid', look: 'timing',
      prompt: 'The start/stop rung of the notes runs in a PLC. Each column is one scan. **START** is the start button, **STOP_OK** is the stop input (1 = not pressed). Draw the **MOTOR** bit. It is 0 before the first scan.',
      rows: [
        { label: 'START', given: '0110000001100000' }, { label: 'STOP_OK', given: '1111110111011111' },
        { label: 'MOTOR', answer: '0111110001000000' },
      ],
      hint: 'In each column ask: is Stop_OK 1, and is there a path through START or through the motor bit of the scan before?',
      why: 'One scan of START is enough, because the motor bit holds its own rung. When STOP_OK goes to 0 the motor stops and stays off. In column 11 both buttons are pressed: stop wins, because its contact is in series with everything.',
    },
    {
      id: 'motor-rung-logic', kind: 'logic',
      prompt: 'Write the motor rung as a logic expression. `START` is the start button, `M` the motor bit of the last scan, `STOP` the stop input (1 = healthy, normally closed wiring) and `OL` the overload input (1 = healthy). A tripped overload must also stop the motor. Use each name once.',
      inputs: ['START', 'M', 'STOP', 'OL'], target: '(START | M) & STOP & OL', maxLiterals: 4,
      hint: 'Contacts in series are AND, contacts in parallel are OR. Which two are in parallel?',
      why: 'If the brackets are missing, `START | M & STOP & OL` lets the start button run the motor even with a tripped overload. No input is negated: with fail-safe wiring a 1 always means "all is well".',
    },
    numeric({
      id: 'worst-response',
      vars: { filter: [3e-3, 6e-3, 10e-3], scan: [5e-3, 8e-3, 12e-3], out: [0.5e-3, 10e-3] },
      prompt: (v) => r`A sensor detects a jam. The PLC input filter takes ${si(v.filter, 's')}, one scan takes ${si(v.scan, 's')}, and the ${v.out > 5e-3 ? 'relay' : 'transistor'} output takes ${si(v.out, 's')} to switch. What is the **worst-case time** from the sensor signal to the output switching?`,
      hint: 'Imagine the filtered signal changes just after the inputs were read. How many scans pass before an output is written?',
      answer: (v) => v.filter + 2 * v.scan + v.out,
      unit: 's',
      solution: (v) => r`The signal passes the filter just after the input read, so it waits one full scan. The next scan reads it, solves the rungs and writes the output.

$$t = t_{filter} + 2\,T_{scan} + t_{output}$$

${si(v.filter, 's')} + 2 × ${si(v.scan, 's')} + ${si(v.out, 's')} = **${si(v.filter + 2 * v.scan + v.out, 's')}**`,
    }),
    {
      id: 'ton-timing', kind: 'grid', look: 'timing',
      prompt: 'A TON timer has PT = 30 ms, and each column is a scan of 10 ms. Q turns on when IN has already been 1 for three full columns, and it turns off at once with IN. Draw **Q**.',
      rows: [{ label: 'IN', given: '0111110110111110' }, { label: 'Q', answer: '0000110000000110' }],
      why: 'The first pulse is 5 columns long, so Q is on for its last two. The short pulse of 2 columns never reaches the time and is ignored. The timer starts from zero again each time. This makes a TON a simple filter for signals that shake.',
    },
    numeric({
      id: 'longest-scan',
      vars: { len: [0.01, 0.02, 0.03], v: [0.25, 0.5, 1] },
      prompt: (v) => r`Small parts, each ${si(v.len, 'm')} long, pass a photoelectric sensor on a belt at ${si(v.v, 'm/s')}. A normal PLC input counts them. Your design rule is: every pulse must last at least **two scans**. What is the **longest scan time** allowed? (The input filter delays both edges equally, so ignore it.)`,
      hint: 'How long is one part in front of the sensor?',
      answer: (v) => v.len / v.v / 2,
      unit: 's',
      solution: (v) => r`Pulse length = length ÷ speed = ${si(v.len, 'm')} ÷ ${si(v.v, 'm/s')} = ${si(v.len / v.v, 's')}.

Two scans must fit in it, so $T_{scan}$ ≤ ${si(v.len / v.v, 's')} ÷ 2 = **${si(v.len / v.v / 2, 's')}**.

The gap between two parts must be at least this long too, or two parts count as one.`,
    }),
    {
      id: 'ladder-lab', kind: 'lab', lab: 'ladder',
      prompt: 'Choose the contacts of a motor rung and watch where power flows. Discover what keeps the motor on after you release START, and which stop wiring still stops the motor when its wire is cut.',
    },
    {
      id: 'stop-input-dead', kind: 'fault',
      prompt: 'The motor cannot be started. The PLC shows `Stop_OK` = 0, although nobody presses the stop button `S1` (normally closed). `F1` is the fuse of the 24 V inputs and `X1` the terminal at the end of the cable. The PLC reads 1 only above 11 V. Find the cause.',
      hint: 'Measure at the PLC input first, then go back towards the supply.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 6], value: 24 }, { t: 'FUSE', id: 'F1', a: [0, 0], b: [4, 0], value: 0.5 }, { t: 'SW', id: 'S1', a: [4, 0], b: [8, 0], closed: true },
        { t: 'SW', id: 'X1', a: [8, 0], b: [12, 0], closed: true }, { t: 'R', a: [12, 0], b: [12, 6], value: 3.3e3, label: 'PLC input 3.3 kΩ' }, { t: 'W', a: [0, 6], b: [12, 6] }, { t: 'GND', at: [0, 6] },
      ],
      faults: [
        { id: 'F1', how: 'open', why: 'There are 24 V before the fuse and 0 V behind it. All inputs on this fuse are dead too, so look at the other input lamps first: that saves the measurement.' },
        { id: 'S1', how: 'open', why: 'The voltage arrives at the button and does not leave it. Its contact is broken or somebody locked the button. The fail-safe wiring did its work: the machine refuses to start.' },
        { id: 'X1', how: 'open', why: 'The button passes 24 V, but the PLC side of the terminal has nothing. A loose wire has the same effect as a pressed stop, which is exactly what you want.' },
        { id: 'V1', how: 'value', value: 9, why: 'Only 9 V everywhere. The path is healthy, but the supply is overloaded or broken, and 9 V is in the forbidden zone between 5 and 11 V, where the PLC may read anything.' },
      ],
    },
    {
      id: 'scan-in-c', kind: 'code',
      prompt: 'A small controller without a ladder editor must do the same job in C. `scan()` runs every 10 ms. Rung 1: `conveyor` with start, seal-in and `stop_ok`. Rung 2: `feeder` turns on when the conveyor has run for 200 scans, and turns off with it. Count in `timer`. All variables exist and start at 0, except `stop_ok`, which is 1.',
      prelude: `
bool start = 0, stop_ok = 1, conveyor = 0, feeder = 0;
int timer = 0;
void scan(void);
void run(int scans) { while (scans-- > 0) scan(); }
void press_start(void) { start = 1; scan(); start = 0; }
`,
      starter: `void scan(void) {
  conveyor = start && stop_ok;
  feeder = conveyor;
}
`,
      tests: [
        { text: 'One short press: the conveyor keeps running.', setup: 'press_start();\nrun(50);', call: 'conveyor', expect: 1 },
        { text: 'After 199 scans the feeder still waits.', setup: 'press_start();\nrun(198);', call: 'feeder', expect: 0 },
        { text: 'After 200 scans it runs.', setup: 'press_start();\nrun(199);', call: 'feeder', expect: 1 },
        { text: 'Stop turns both off in the same scan.', setup: 'press_start();\nrun(300);\nstop_ok = 0;\nrun(1);', call: 'conveyor + feeder', expect: 0 },
        { text: 'After stop and a new start the feeder waits again.', setup: 'press_start();\nrun(300);\nstop_ok = 0;\nrun(1);\nstop_ok = 1;\npress_start();\nrun(100);', call: 'feeder', expect: 0 },
        { text: 'The timer does not run over after hours.', setup: 'conveyor = 1;\ntimer = 32767;\nrun(2);', call: 'feeder', expect: 1 },
      ],
      solution: `void scan(void) {
  conveyor = (start || conveyor) && stop_ok;
  if (!conveyor) timer = 0;
  else if (timer < 200) timer++;
  feeder = timer >= 200;
}
`,
      hint: 'Translate rung by rung, from top to bottom. A TON is a counter that goes back to zero when its input is 0, and that stops counting at its preset.',
      why: 'The order of the lines matters, as in ladder: the feeder rung already sees the new conveyor bit. That is why both stop in the same scan. The limit on the counter is what a TON block does for you. A stop in software is for normal work only: the emergency stop needs its own hardware.',
    },
    {
      id: 'count-the-parts', kind: 'code',
      prompt: 'A sensor bit is 1 as long as a part stands in front of it, often for many scans. `count(sensor)` runs once per scan. It must add 1 to `parts` for each **part**, not for each scan. Use the variable `old` for the state of the last scan.',
      prelude: `
bool old = 0;
int parts = 0;
void count(bool sensor);
void belt(const char *s) { while (*s) count(*s++ == '1'); }
`,
      starter: `void count(bool sensor) {
  if (sensor) parts++;
}
`,
      tests: [
        { text: 'One part for four scans.', setup: 'belt("0011110");', call: 'parts', expect: 1 },
        { text: 'Three parts of different length.', setup: 'belt("0100111011110");', call: 'parts', expect: 3 },
        { text: 'A part that is still there is counted once.', setup: 'belt("0001111111");', call: 'parts', expect: 1 },
        { text: 'An empty belt.', setup: 'belt("0000");', call: 'parts', expect: 0 },
      ],
      solution: `void count(bool sensor) {
  if (sensor && !old) parts++;
  old = sensor;
}
`,
      hint: 'Something must be different between the first scan of a part and the ones that follow.',
      why: 'This is a rising edge, called R_TRIG in PLC languages. Two parts without a gap still count as one, so the mechanics must keep a gap of at least one scan between them.',
    },
    {
      id: 'openplc-start-stop', kind: 'build',
      prompt: 'Build a conveyor start/stop with a delayed second motor in **OpenPLC Editor** and run it in its simulator. The feeder must start 2 s after the conveyor, so parts never fall on a belt that is still standing.',
      steps: [
        'Install OpenPLC Editor from autonomylogic.com and create a project with a Ladder Diagram program.',
        'Declare BOOL variables `start`, `stop_ok`, `conveyor`, `feeder`. Give `stop_ok` the initial value TRUE. Declare `feeder_timer` of type TON. Tick the Debug column for all of them.',
        'Rung 1: contact `stop_ok` in series with (`start` in parallel with `conveyor`), then coil `conveyor`. Use plain contacts only.',
        'Rung 2: contact `conveyor` into input IN of the TON block, PT = `T#2s`, output Q to coil `feeder`.',
        'Choose the Simulator as target and press Start Simulator. In the Debugger, right-click `start` and force it TRUE, then FALSE.',
        'Now imitate a broken stop wire: force `stop_ok` to FALSE, then back to TRUE.',
      ],
      checks: [
        { ask: 'Time from conveyor on to feeder on, in seconds', unit: 's', min: 1.7, max: 2.6, low: 'Check the preset: T#2s, not T#2ms or T#200ms.', high: 'If it never comes, IN of the timer is not connected to the conveyor contact. Otherwise you may have timed from the wrong moment.' },
        { ask: 'You force stop_ok to FALSE and then back to TRUE. What do the two outputs do at the end?', options: [
          { text: 'Both stay FALSE until start is pressed again', correct: true, why: 'The seal-in was broken, so a returning stop wire cannot start the machine.' },
          { text: 'The conveyor starts again by itself', why: 'Then start is still forced TRUE. Release the force and repeat the test. On a real machine this would be dangerous.' },
          { text: 'The conveyor stays off, but the feeder comes back', why: 'The feeder must depend on the conveyor bit. Check that the contact before the TON is conveyor and not start.' },
        ] },
      ],
      expect: 'After the short pulse on `start`, `conveyor` stays TRUE and `feeder` follows about 2 s later. With `stop_ok` FALSE both go FALSE at once, and they stay FALSE when it returns. If `conveyor` drops when you release `start`, the seal-in contact is missing or sits in series. If it never starts, check that `stop_ok` is TRUE and its contact is not negated. If the motor restarts by itself when `stop_ok` returns, `start` is still forced TRUE.',
    },
    {
      id: 'fast-reject', kind: 'choice',
      prompt: 'A belt moves at 2 m/s. An air jet must hit a bad part within ±2 mm. The PLC scan is 10 ms and the normal input and output are used. The jet misses by a different amount each time. What is the right design change?',
      hint: 'How far does a part move during one scan?',
      options: [
        { text: 'Latch the sensor in hardware and time the output in hardware', correct: true, why: 'In one 10 ms scan the part moves 20 mm. High-speed inputs and timed outputs work without waiting for the scan, so the position error falls to the hardware jitter.' },
        { text: 'Shorten the preset of the TON timer that fires the air jet', why: 'This moves every shot earlier by the same distance. The error changes from part to part, so a fixed shift cannot remove it.' },
        { text: 'Move the sensor further upstream so there is more reaction time', why: 'More distance helps with a constant delay. The random part, up to one scan or 20 mm at each end, stays the same.' },
        { text: 'Add a longer input filter so the sensor signal is more stable', why: 'A filter removes contact bounce and noise. It adds delay and does nothing about the wait for the next scan.' },
      ],
    },
  ],
} satisfies Lesson

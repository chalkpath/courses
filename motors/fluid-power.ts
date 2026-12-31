import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const area = (mm: number) => (Math.PI * (mm / 1000) ** 2) / 4
const ROD: Record<number, number> = { 20: 8, 25: 10, 32: 12 }
const release = (l: number, vc: number) => (l / 40) * Math.log(1 + 12 / vc)
const minBore = (v: { f: number; p: number }) => Math.sqrt((4 * v.f) / (0.5 * v.p * Math.PI)) * 1000

export default {
  id: 'fluid-power',
  title: 'Solenoids, pneumatics and hydraulics',
  goal: 'After this you can drive a solenoid or valve coil safely and size an air or oil cylinder for a given force.',
  videos: [
    { id: 'ET4x6s9VBfI', focus: 'Why a coil makes a voltage spike when you switch it off, and how the diode stops it.' },
    { id: 'v6DNr2EyU9A', focus: 'The parts of an industrial air system, and how to read its symbols.' },
    { id: 'MZ6GCH2nLy0', focus: 'Pressure, area and force in worked problems: small force in, large force out.' },
    { id: 'Uz9xXEXzkxQ', focus: 'What you need to buy to build a first pneumatic setup.', optional: true },
  ],
  notes: r`
**A solenoid turns current into a short, quick pull. For more force, a small solenoid opens a valve, and compressed air or oil does the work.**

**Cylinder force** is pressure times area:

$$F_{out} = p\,\frac{\pi D^2}{4} \qquad F_{in} = p\,\frac{\pi (D^2-d^2)}{4}$$

$F$ in N, $p$ in Pa, $D$ the bore (piston diameter) and $d$ the rod diameter in m. Pulling in is weaker, because the rod takes some area. 1 bar = 0.1 MPa = 100 kPa. Factory air is about 5 to 6 bar. Handy: MPa × mm² = N.

**Load factor.** Use only about 50 % of the theoretical force for a moving pneumatic load. Friction and pressure drop take the rest.

**Air or oil?** Air is clean, fast and cheap, but it compresses, so it is springy and hard to stop half way. Oil hardly compresses: 10 to 25 MPa, very large forces, stiff, but heavy and it leaks.

**Valves.** "5/2" means 5 ports and 2 positions. A *single* solenoid valve with a spring goes back when power fails. A *double* solenoid valve stays where it was.

**Driving the coil.** A low-side MOSFET plus a clamp. With a plain diode the current dies slowly, with time constant $L/R$, so release is slow. A Zener in series with the diode clamps at a higher voltage and releases faster:

$$t_{off} = \frac{L}{R}\ln\left(1+\frac{V}{V_{clamp}}\right)$$

$V$ is the supply that drove the coil, $R$ the coil resistance in Ω, $L$ its inductance in H.

**Common mistake:** working on a machine with air still in it. A cylinder can move with the electricity off. Shut off *and vent* first.
`,
  schematic: [
    { t: 'VCC', at: [4, 0], label: '12 V' }, { t: 'L', a: [4, 0], b: [4, 4], label: 'solenoid' },
    { t: 'W', a: [4, 0], b: [8, 0] }, { t: 'Z', a: [8, 0], b: [8, 2], label: 'Zener 24 V' }, { t: 'D', a: [8, 4], b: [8, 2], label: 'diode' },
    { t: 'W', a: [4, 4], b: [8, 4] },
    { t: 'NMOS', at: [3, 5], label: 'IRLZ44N' }, { t: 'GND', at: [4, 6] },
    { t: 'TERM', at: [-1, 5], label: 'drive' }, { t: 'R', a: [-1, 5], b: [3, 5], label: '100 Ω' },
  ],
  exercises: [
    numeric({
      id: 'cylinder-push',
      vars: { d: [16, 20, 25, 32], p: [0.4, 0.5, 0.6] },
      prompt: (v) => r`An air cylinder has a bore of ${v.d} mm and works at ${v.p} MPa (${(v.p * 10).toFixed(0)} bar). What is its theoretical pushing force, in newtons?`,
      answer: (v) => v.p * 1e6 * area(v.d),
      unit: 'N',
      hint: 'Area in mm² times pressure in MPa gives newtons directly.',
      solution: (v) => r`Area: π × ${v.d}² ÷ 4 = ${(area(v.d) * 1e6).toFixed(0)} mm².

$F$ = ${v.p} × ${(area(v.d) * 1e6).toFixed(0)} = **${(v.p * 1e6 * area(v.d)).toFixed(0)} N**, about the weight of ${((v.p * 1e6 * area(v.d)) / 9.81).toFixed(0)} kg.

For a moving load plan with half of it: ${(v.p * 0.5e6 * area(v.d)).toFixed(0)} N. Note that doubling the bore gives four times the force.`,
    }),
    numeric({
      id: 'cylinder-pull',
      vars: { d: [20, 25, 32], p: [0.4, 0.5, 0.6] },
      prompt: (v) => r`A cylinder has a ${v.d} mm bore and a ${ROD[v.d]} mm rod. At ${v.p} MPa, with what theoretical force does it **pull in**, in newtons?`,
      answer: (v) => v.p * 1e6 * (area(v.d) - area(ROD[v.d])),
      unit: 'N',
      hint: 'On the rod side the air cannot push on the area that the rod occupies.',
      solution: (v) => r`Bore area ${(area(v.d) * 1e6).toFixed(0)} mm² minus rod area ${(area(ROD[v.d]) * 1e6).toFixed(0)} mm² = ${((area(v.d) - area(ROD[v.d])) * 1e6).toFixed(0)} mm².

$F$ = ${v.p} × ${((area(v.d) - area(ROD[v.d])) * 1e6).toFixed(0)} = **${(v.p * 1e6 * (area(v.d) - area(ROD[v.d]))).toFixed(0)} N**.

That is ${((1 - area(ROD[v.d]) / area(v.d)) * 100).toFixed(0)} % of the pushing force. If the hard work is in one direction, mount the cylinder so that it pushes.`,
    }),
    {
      id: 'draw-coil-driver', kind: 'wire',
      prompt: 'Finish the driver for a 12 V valve coil. The coil (40 Ω and 80 mH) hangs on +12 V. Place the MOSFET `Q1` and the clamp diode `D1`. A test generator on the left switches the gate on and off 25 times per second.',
      hint: 'The diode must do nothing while the coil is on. When the MOSFET opens, the coil current needs a way back to its own start.',
      fixed: [
        { t: 'VCC', at: [8, 0], value: 12, label: '12 V' }, { t: 'R', id: 'Y1', a: [8, 0], b: [8, 3], value: 40, label: 'coil 40 Ω' }, { t: 'L', a: [8, 3], b: [8, 6], value: 80e-3, label: 'coil 80 mH' },
        { t: 'TERM', at: [8, 6], label: 'Drain' }, { t: 'AC', id: 'G1', a: [0, 7], b: [0, 10], value: 10, freq: 25, label: 'gate test' }, { t: 'GND', at: [0, 10] }, { t: 'GND', at: [8, 10] },
      ],
      palette: [{ t: 'NMOS', id: 'Q1', value: 2, k: 5 }, { t: 'D', id: 'D1', value: 0.7 }],
      analysis: { type: 'transient', stop: 0.08 }, probes: [{ at: [8, 6], name: 'Drain' }, { at: [0, 7], name: 'Gate test' }],
      goals: [
        { text: 'The coil gets its full current, at least 280 mA', measure: { i: 'Y1' }, stat: 'max', min: 0.28 },
        { text: 'The coil also switches off: the lowest current is below 5 mA', measure: { i: 'Y1' }, stat: 'min', max: 0.005 },
        { text: 'The drain never goes above 14 V', measure: { v: [8, 6] }, stat: 'max', max: 14 },
      ],
      solution: [
        { t: 'NMOS', id: 'Q1', at: [7, 7], value: 2, k: 5 }, { t: 'W', a: [0, 7], b: [7, 7] }, { t: 'W', a: [8, 8], b: [8, 10] },
        { t: 'W', a: [8, 6], b: [11, 6] }, { t: 'D', id: 'D1', a: [11, 6], b: [11, 0], value: 0.7 }, { t: 'W', a: [8, 0], b: [11, 0] },
      ],
    },
    numeric({
      id: 'solenoid-release',
      vars: { l: [40e-3, 80e-3], vc: [12, 24, 36] },
      prompt: (v) => r`A 12 V solenoid has 40 Ω and ${si(v.l, 'H')}. When the MOSFET opens, a Zener and diode clamp the coil at ${si(v.vc, 'V')} in total. How long, in seconds, until the coil current is zero?`,
      answer: (v) => release(v.l, v.vc),
      unit: 's',
      hint: 'Use the release formula from the notes with a natural logarithm.',
      solution: (v) => r`$L/R$ = ${si(v.l, 'H')} ÷ 40 Ω = ${si(v.l / 40, 's')}.

$t$ = ${si(v.l / 40, 's')} × ln(1 + 12 ÷ ${v.vc}) = ${si(v.l / 40, 's')} × ${Math.log(1 + 12 / v.vc).toFixed(3)} = **${si(release(v.l, v.vc), 's')}**.

With only a diode (0.7 V) it takes ${si(release(v.l, 0.7), 's')}, about ${(release(v.l, 0.7) / release(v.l, v.vc)).toFixed(0)} times longer. The price: the MOSFET now sees 12 + ${v.vc} = ${12 + v.vc} V, so a 55 V type ${12 + v.vc <= 44 ? 'has enough margin' : 'is too close to its limit'}.`,
    }),
    {
      id: 'single-and-double-valve', kind: 'grid', look: 'timing',
      prompt: 'Two cylinders get the same signals. Cylinder **D** has a double solenoid valve: a pulse on Y1 sends it out, a pulse on Y2 sends it back. Cylinder **S** has a valve with one solenoid (Y1) and a spring. 1 means "out". Both start in. Draw both, and ignore the travel time.',
      rows: [
        { label: 'Y1', given: '0110000000001000' }, { label: 'Y2', given: '0000011000000000' },
        { label: 'D out', answer: '0111100000001111' }, { label: 'S out', answer: '0110000000001000' },
      ],
      why: 'The double solenoid valve remembers the last pulse, like a flip-flop with set and reset. The spring valve only knows the present. When all signals disappear, D stays where it is and S goes home. Which one is safe depends on the machine.',
    },
    {
      id: 'valve-stays-dead', kind: 'fault',
      prompt: 'A 24 V valve does not click, although the PLC output contact `K1` should be closed. `Y1` is the wire inside the coil, `X1` the plug in the return line. Find the break.',
      hint: 'Start at the supply. A point that should be near 24 V or near 0 V and is not shows you where to look.',
      parts: [
        { t: 'V', id: 'V1', a: [0, 0], b: [0, 9], value: 24 }, { t: 'FUSE', id: 'F1', a: [0, 0], b: [4, 0], value: 0.5 }, { t: 'SW', id: 'K1', a: [4, 0], b: [8, 0], closed: true },
        { t: 'R', a: [8, 0], b: [8, 3], value: 160, label: 'coil 160 Ω' }, { t: 'L', id: 'Y1', a: [8, 3], b: [8, 6], value: 0.2 },
        { t: 'SW', id: 'X1', a: [8, 6], b: [8, 9], closed: true }, { t: 'W', a: [0, 9], b: [8, 9] }, { t: 'GND', at: [0, 9] },
      ],
      faults: [
        { id: 'F1', how: 'open', why: '24 V before the fuse and nothing behind it. Before you replace it, measure the coil: a shorted coil or cable may have blown it.' },
        { id: 'K1', how: 'open', why: 'The voltage stops at the PLC contact. Either the program does not switch the output, or the contact is worn out.' },
        { id: 'Y1', how: 'open', why: 'The full 24 V stand across the broken coil wire: 24 V on its upper end, 0 V on its lower end. The electrical side is healthy, so replace the coil.' },
        { id: 'X1', how: 'open', why: 'Both ends of the coil are at 24 V. The voltage arrives, but the return line is broken at the plug. A meter from the coil to +24 V would show 0 V here, and that fools many people.' },
      ],
    },
    {
      id: 'power-loss-valve', kind: 'choice',
      prompt: 'A pneumatic gripper holds a heavy part above a work table. If the electricity fails (the air stays on), it must keep holding. Which valve arrangement do you choose?',
      options: [
        { text: 'A 5/2 valve with two solenoids, which keeps its last position without power', correct: true, why: 'With both coils off the spool stays where it was, so air keeps pressing the gripper closed. For loss of air you also need a check valve or a spring-closed gripper.' },
        { text: 'A 5/2 valve with one solenoid and a spring, energised to close the gripper', why: 'Without power the spring returns the valve, the air is swapped to the other side, and the gripper opens. The part falls.' },
        { text: 'A 3/2 valve that vents the cylinder whenever its coil has no power', why: 'Venting removes the gripping force. This is right for a machine that must go limp, not for one that holds a load.' },
        { text: 'Any valve, with a large capacitor across the coil to bridge the power cut', why: 'It holds for a fraction of a second. Power cuts last much longer, and safety must not depend on a charged capacitor.' },
      ],
    },
    numeric({
      id: 'hydraulic-pressure',
      vars: { f: [10e3, 15e3, 25e3], d: [40, 50, 63] },
      prompt: (v) => r`A small hydraulic press must give ${si(v.f, 'N')} with a cylinder bore of ${v.d} mm. Ignore friction. What oil pressure is needed, in pascals? (You can type it in MPa, for example 7.5 MPa.)`,
      answer: (v) => v.f / area(v.d),
      unit: 'Pa',
      hint: 'Rearrange force = pressure × area. Newtons divided by mm² gives MPa.',
      solution: (v) => r`Area: ${(area(v.d) * 1e6).toFixed(0)} mm².

$p$ = ${v.f} ÷ ${(area(v.d) * 1e6).toFixed(0)} = **${si(v.f / area(v.d), 'Pa')}**, or ${(v.f / area(v.d) / 1e5).toFixed(0)} bar.

At factory air pressure (0.6 MPa) the same force would need a bore of ${(Math.sqrt((4 * v.f) / (0.6e6 * Math.PI)) * 1000).toFixed(0)} mm. This is why presses and excavators use oil.`,
    }),
    numeric({
      id: 'choose-bore',
      vars: { f: [60, 100, 150, 250], p: [0.4e6, 0.5e6] },
      prompt: (v) => r`Design decision. An air cylinder must push a moving load that needs ${v.f} N. The lowest air pressure at the machine is ${si(v.p, 'Pa')}. Use a load factor of 50 %. What is the smallest bore that works, in mm? Give the calculated value, before you round up to a standard size.`,
      answer: minBore,
      unit: 'mm',
      hint: 'First find the theoretical force that the cylinder must have. Then the area, then the diameter.',
      solution: (v) => {
        const bore = [16, 20, 25, 32, 40, 50].find((b) => b >= minBore(v))!
        return r`Theoretical force: ${v.f} ÷ 0.5 = ${v.f * 2} N. Area: ${v.f * 2} N ÷ ${v.p / 1e6} MPa = ${((v.f * 2) / (v.p / 1e6)).toFixed(0)} mm².

$D = \sqrt{4A/\pi}$ = **${minBore(v).toFixed(1)} mm**.

Standard bores are 16, 20, 25, 32, 40 and 50 mm, so order **${bore} mm**. It gives ${((v.p * area(bore))).toFixed(0)} N theoretical. Do not go much larger: air use grows with the area.`
      },
    }),
    {
      id: 'solenoid-driver', kind: 'build',
      prompt: 'Drive a small 12 V solenoid (about 0.3 A) from a microcontroller, and see the difference between a slow and a fast release. Supply: 12 V bench supply, 1 A limit. No compressed air is needed.',
      steps: [
        'Build the low-side switch from the notes: IRLZ44N, 100 Ω gate resistor, 100 kΩ from gate to ground. For the first test use only a 1N4007 across the coil, cathode at +12 V.',
        'Measure the coil resistance and calculate the expected current before you connect it.',
        'Switch it on for 0.5 s and off for 1.5 s. Limit the on time: many small solenoids are not made for continuous use.',
        'Scope the drain with a ×10 probe. Note the voltage just after switch-off and how long it stays there.',
        'Switch the supply off. Add a 24 V, 1 W Zener in series with the diode: diode anode at the drain, both cathodes together, Zener anode at +12 V.',
        'Measure again. Listen to the click of the return.',
      ],
      checks: [
        { ask: 'Drain voltage just after switch-off, with the diode alone', unit: 'V', min: 12.3, max: 14.5, low: 'If it stays at 12 V or less, the MOSFET did not carry any coil current before. Check the gate voltage and the coil connection.', high: 'A higher spike means that the diode path is long, open or the wrong way round. Switch off and check the cathode at +12 V.' },
        { ask: 'Drain voltage just after switch-off, with the Zener', unit: 'V', min: 33, max: 42, low: 'About 12.7 V: the Zener is reversed and only works as a second diode. Turn it round.', high: 'The clamp does not conduct. Check the solder joints or the breadboard contacts now: the MOSFET breaks at 55 V.' },
        { ask: 'Release time with the diode, divided by release time with the Zener', unit: '', min: 2, max: 15, low: 'Look at how long the drain stays at the clamp voltage, not at the ringing that follows.', high: 'The ratio cannot be this large with 24 V. Check the time scale of the two pictures.' },
      ],
      expect: 'With the diode alone the drain goes to about 12.7 V and stays there for several milliseconds. With the Zener it goes to about 37 V and falls back in roughly a quarter of the time or less. The current should match 12 V ÷ R within about 10 %, and it drops as the coil warms. If the drain rises far above 40 V, the diode path is open or the Zener is not where you think: switch off, because the MOSFET is rated for 55 V. If the solenoid never pulls, check that the gate really gets the full voltage of the pin, at least 3 V.',
    },
  ],
} satisfies Lesson

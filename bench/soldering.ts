import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'soldering',
  title: 'Soldering through-hole and SMD',
  goal: 'After this you can make reliable through-hole and surface-mount joints, recognise a bad one and repair it, without harming your lungs.',
  videos: [
    { id: 'vIT4ra6Mo0s', focus: 'The classic lesson on what solder and flux do, what wetting is, and how to control heat.' },
    { id: 'EW9Y8rDm4kE', focus: 'Watch the order of actions for 0805 parts first, then small chips. The 100-pin chip is for later.' },
    { id: 'Z38WsZFmq8E', focus: 'How wick and pump remove solder, and why joints on large copper areas are difficult.' },
    { id: 'EGdlM48eDbA', optional: true, focus: 'What is in solder smoke and cheap ways to keep it away from you.' },
  ],
  notes: r`Solder is not glue. It must **wet** hot, clean metal: it flows and joins with the surface. Flux is the chemical that removes oxide so this can happen.

**Through-hole joint, 1 to 3 seconds:** heat pad *and* lead together, feed solder into the joint (not onto the tip), remove the solder, then the iron. Good: a smooth hollow cone that covers the pad. Bad: a ball.

**SMD part:** tin one pad, hold the part with tweezers, melt that pad, let it cool, solder the other end, then return to the first.

| Alloy | Melts at | Tip setting to start with |
|---|---|---|
| Sn63Pb37 (leaded) | 183 °C | 320 to 350 °C |
| SAC305 (lead-free) | 217 to 220 °C | 350 to 380 °C |

If the solder does not flow, use a wider tip or more flux before you use more heat. Heat lifts pads.

**Safety.** Smoke is mostly flux, and it can cause asthma: use an extractor, or a fan that pulls smoke away. Leaded solder does not boil at these temperatures, but it stays on skin: wash your hands, no food on the bench. Wear glasses: cut leads and hot flux fly. Never solder a powered circuit or a lithium cell.

| Tier | Tools |
|---|---|
| Starter | temperature-controlled iron, chisel tip 2 mm, 0.6 mm rosin-core solder, brass wool, wick |
| Solid | known-brand station with quick tips, flux pen, fine tweezers, magnifier, smoke extractor |
| Later | hot air, microscope |`,
  exercises: [
    {
      id: 'through-hole-order', kind: 'order',
      prompt: 'Order the actions for one through-hole joint.',
      steps: [
        'Clean the tip and put a little fresh solder on it',
        'Touch the pad and the lead at the same time with the tip',
        'Feed solder into the joint until it flows around the lead',
        'Take the solder wire away',
        'Take the iron away and keep the part still until the joint is solid',
      ],
      why: 'A clean, tinned tip transfers heat well. The metal must be hot before the solder arrives, or the solder only sits on top. If the iron leaves before the wire, the wire freezes into the joint. Movement during cooling makes a weak, disturbed joint.',
    },
    {
      id: 'smd-order', kind: 'order',
      prompt: 'Order the actions to fit one 0805 resistor by hand.',
      hint: 'You have only two hands: one for the iron and one for the tweezers.',
      steps: [
        'Put flux on both bare pads',
        'Put a small amount of solder on one pad only',
        'Melt that solder while you slide the part in with tweezers',
        'Remove the iron, wait, and check that the part is flat and straight',
        'Solder the second end with fresh solder',
        'Go back and add fresh solder to the first end',
      ],
      why: 'If both pads get solder first, the part cannot lie flat. The first end only holds the part, and its flux is burnt after the move, so it needs a refresh at the end. Never pull on the part before the first joint is solid: it can take the pad with it.',
    },
    {
      id: 'ball-on-pin', kind: 'choice',
      prompt: 'The circuit works only when you press on a connector. Under a magnifier one pin has a round solder ball around it, with a thin dark ring between the ball and the pad. What is the correct repair?',
      hint: 'Which of the two metal parts did the solder not wet?',
      options: [
        { text: 'Add flux, then heat the pad and the pin together until it flows', correct: true, why: 'The solder wetted the pin but not the pad. The dark ring is the gap. Flux removes the oxide, and heat on the pad lets the solder spread.' },
        { text: 'Add more solder on top until the ball covers the ring', why: 'This hides the gap. The solder still does not join the pad, so the fault comes back.' },
        { text: 'Raise the tip to 450 °C and hold it on the pin for 10 s', why: 'The pin was already hot enough. Too much heat burns the flux and can lift the pad from the board.' },
        { text: 'Press the connector down and fix it with hot glue', why: 'Glue can hold a part, but it makes no electrical joint. The contact will fail again with temperature or vibration.' },
      ],
    },
    {
      id: 'defect-causes', kind: 'match',
      prompt: 'Match what you see to the most likely cause.',
      pairs: [
        ['Solder joins two neighbouring pins of a chip', 'Too much solder and not enough flux'],
        ['Rough, cracked surface on one joint', 'The part moved while the solder was cooling'],
        ['Copper pad comes off the board', 'Too much heat for too long, or force on the part'],
        ['Small resistor stands up on one end', 'One end melted first and pulled the part up'],
        ['Solder will not stick to the tip, which is black', 'Oxidised tip that was left hot without solder on it'],
      ],
      why: 'Each defect points to one of four causes: heat, flux, amount of solder, or movement. Note that lead-free joints often look a little dull even when they are good, so judge the shape (smooth, concave, no gap) before the shine.',
    },
    {
      id: 'solder-safety', kind: 'choice',
      prompt: 'Select every correct statement about soldering safely.',
      options: [
        { text: 'The smoke is mostly from flux and can cause asthma over time', correct: true, why: 'Rosin smoke is a known cause of occupational asthma. Lead-free solder makes this smoke too.' },
        { text: 'With leaded solder the main lead risk is eating it from dirty hands', correct: true, why: 'Lead boils far above 1000 °C, so there is very little vapour at 350 °C. It gets into the body from fingers and dust. Wash hands, and keep children away from the bench.' },
        { text: 'A fan that blows the smoke into your face is enough ventilation', why: 'It moves the smoke through your breathing zone. The air must carry it away from you, ideally through a filter or outside.' },
        { text: 'Lead-free solder needs no extraction because the lead is gone', why: 'The harmful part of the smoke is the flux, and lead-free work is hotter, which often makes more smoke.' },
        { text: 'You need no glasses because the board is at low voltage', why: 'The risk is not voltage. Cut leads and drops of hot flux or solder can hit an eye.' },
      ],
    },
    numeric({
      id: 'bad-joint-heat',
      vars: { i: [1, 2, 3], rj: [0.2, 0.5] },
      prompt: ({ i, rj }) => `A cold joint on a motor connector has ${si(rj, 'Ω')} instead of a few milliohms. The motor takes ${i} A. How much power heats this single joint?`,
      hint: 'You know current and resistance.',
      answer: ({ i, rj }) => i * i * rj,
      unit: 'W',
      solution: ({ i, rj }) => r`$P = I^2R$ = (${i} A)² × ${si(rj, 'Ω')} = **${si(i * i * rj, 'W')}**. A good joint of 5 mΩ would take ${si(i * i * 0.005, 'W')}. ${i * i * rj >= 1 ? 'More than 1 W in one small joint can melt solder or brown the board.' : 'The joint gets warm, its resistance rises with time, and it slowly fails.'} It also loses ${si(i * rj, 'V')}. On a powered low-voltage board, a millivolt reading across a connector finds such a joint.`,
    }),
    {
      id: 'dry-joint-hunt', kind: 'fault',
      prompt: 'A lamp module comes back from a customer: dark, or much too weak. J1 and J2 are its two solder joints, drawn as resistors because a joint is one: 10 mΩ when it is good. Measure while it is powered with 6 V, and find the bad joint and what is wrong with it.',
      hint: 'A good joint has almost the same voltage on both sides, whatever current flows.',
      parts: [
        { t: 'BAT', a: [0, 0], b: [0, 8], label: '6 V', value: 6 }, { t: 'GND', at: [0, 8] }, { t: 'R', id: 'J1', a: [0, 0], b: [5, 0], value: 0.01 }, { t: 'W', a: [5, 0], b: [8, 0] },
        { t: 'LAMP', id: 'H1', a: [8, 0], b: [8, 4], value: 12 }, { t: 'R', id: 'J2', a: [8, 4], b: [8, 8], value: 0.01 }, { t: 'W', a: [8, 8], b: [0, 8] },
      ],
      faults: [
        { id: 'J1', how: 'value', value: 4, why: 'J1 takes 1.5 V, so its resistance is far above 10 mΩ. A cold joint still conducts, but it steals voltage from the lamp and gets warm.' },
        { id: 'J2', how: 'value', value: 4, why: 'The lower side of the lamp should be at 0 V, and it is at 1.5 V. The bad joint is in the return path, which many people forget to measure.' },
        { id: 'J1', how: 'open', why: 'There are 6 V before J1 and nothing after it. The solder never joined the pad.' },
        { id: 'J2', how: 'open', why: 'Both sides of the lamp are at 6 V: no current flows, and the break is between the lamp and 0 V.' },
      ],
    },
    {
      id: 'practice-board', kind: 'build',
      prompt: 'Solder a practice board: 20 through-hole joints and 10 SMD resistors (0805 or 1206) from a cheap practice kit or on perforated board.',
      steps: [
        'Set up smoke removal, glasses and the iron stand. Set the tip for your alloy from the table in the notes.',
        'Fit ten through-hole resistors, for example 1 kΩ. Bend the leads, solder, then cut them. Hold the lead while you cut.',
        'Look at every joint under a magnifier. Mark each one: good, too much, too little, not wetted. Repair the bad ones with flux.',
        'Fit ten SMD resistors in the order from the exercise above.',
        'Measure each resistor on its pads. Then measure from pad to lead of each through-hole joint.',
        'Remove two through-hole parts with wick and refit them without damage to the pads.',
      ],
      checks: [
        {
          ask: 'What is the lowest reading among your 1 kΩ (5 %) resistors, measured on the pads?', unit: 'Ω', min: 945, max: 1050,
          low: 'Near 0 Ω is a solder bridge under or beside the part. If you used another value, scale the reading to 1 kΩ first.',
          high: 'The lowest one is already too high: suspect the value, not the joint. Check the colour bands or the printed code.',
        },
        {
          ask: 'Largest resistance from pad to lead, after you subtract the reading with the probes touching each other?', unit: 'Ω', min: 0, max: 0.3,
          low: 'Press the probes together harder when you take the reading that you subtract.',
          high: 'Scratch through old flux with the probe tip and measure again. If it stays high, add flux and heat pad and lead together.',
        },
        {
          ask: 'How many of the 40 joints are good now, after your repairs?', unit: '', min: 38, max: 40,
          low: 'Repair the rest: flux, heat on pad and lead together, then a little fresh solder. Repairing is the skill you are training.',
          high: 'There are 20 through-hole and 20 SMD joints on the board. Count again.',
        },
      ],
      expect: 'Every resistor reads its value within its tolerance, for example 0.95 to 1.05 kΩ for a 5 % part. Pad to lead reads the same as touching the two probes together, usually 0.1 to 0.5 Ω. No beep between neighbours that should be separate. Each SMD resistor has two joints, so the board has 40 joints. Aim for 37 of 40 good at first look. A resistor that reads open has one end without wetting; a reading near 0 Ω means a solder bridge.',
    },
  ],
} satisfies Lesson

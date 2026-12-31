import type { Module } from '../../types'
import batteries from './batteries'
import boostIsolated from './boost-isolated'
import buck from './buck'
import linearRegulators from './linear-regulators'
import switchingLosses from './switching-losses'

export default {
  id: 'power',
  title: 'Power electronics',
  requires: ['semis', 'embedded'],
  why: 'Every board needs clean supply rails, and most field failures start in the power stage. A designer who can size a converter and its heat is useful from the first week.',
  lessons: [linearRegulators, buck, boostIsolated, switchingLosses, batteries],
  project: {
    title: 'A 5 V and 3.3 V bench supply from a 12 V adapter',
    brief: 'Build a small supply on perfboard: an LM2596 buck makes 5 V at up to 1.5 A, and an AMS1117 makes a quieter 3.3 V from it. You design it, predict its losses, and then prove the numbers. The mains part is a closed, certified adapter that you never open.',
    parts: [
      '12 V, 2 A certified plug-in adapter and a matching DC jack',
      'LM2596T-5.0 (TO-220, 150 kHz fixed 5 V buck) with a small heatsink',
      '33 µH power inductor, saturation current 4 A or more',
      '1N5822 Schottky diode (3 A, 40 V)',
      '680 µF 35 V low-ESR electrolytic (input) and 330 µF 25 V low-ESR electrolytic (output)',
      'AMS1117-3.3 on a breakout board, with 10 µF at the input and 22 µF at the output',
      '1 A slow fuse and holder (the input needs at most about 0.8 A, and a fuse opens reliably only well above its rating: here at the 2 A of the adapter), two LEDs, 1 kΩ and 470 Ω resistors',
      'Load resistors: 5 Ω 10 W and 22 Ω 2 W',
      'Perfboard, screw terminals, thick wire for the switching loop',
    ],
    steps: [
      'Draw the schematic. Fuse first, then the input capacitor. Read the layout section of the LM2596 datasheet.',
      'Calculate duty cycle, ripple current, peak inductor current, diode loss and AMS1117 heat at 150 mA. Write the predictions down.',
      'Solder the buck first. Keep the loop of input capacitor, chip and diode as short as you can.',
      'Check the polarity of the electrolytic capacitors and of the input: a reversed electrolytic can burst. Then power it from a bench supply at 12 V with a 300 mA limit and no load. Check 5 V before you connect anything else.',
      'Add the AMS1117. Check 3.3 V.',
      'Raise the bench supply limit to 1 A, because the input now needs about 0.5 A. Load the 5 V rail with 5 Ω (1 A). This resistor makes 5 W and gets hot enough to burn you: put it on a ceramic tile, away from wires and plastic. Measure input and output voltage and current, then the temperatures after 10 minutes.',
      'Look at the 5 V ripple with the oscilloscope: AC coupling, 20 MHz bandwidth limit, very short ground spring instead of the long clip.',
      'Measure the polarity of the adapter plug before you connect it. Move to the 12 V adapter and repeat the main measurements. Put it in a ventilated box, and stay with it during the first hours of use.',
    ],
    done: [
      '5 V rail stays between 4.80 V and 5.20 V from no load to 1 A',
      '3.3 V rail stays between 3.20 V and 3.40 V at 150 mA',
      'Efficiency of the buck at 1 A is 75 % or better',
      'Ripple on the 5 V rail is below 100 mV peak to peak at 1 A',
      'After 10 minutes at 1 A the LM2596 tab is below 80 °C at room temperature',
      'Each measured loss is within 30 % of your prediction, or you can explain why it is not',
    ],
  },
  resources: [
    { title: 'Power Electronics (6.622)', by: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/', use: 'Full free university course with videos and problem sets. Use it when you want the derivations.' },
    { title: 'Basic Calculation of a Buck Converter\'s Power Stage (SLVA477)', by: 'Texas Instruments', url: 'https://www.ti.com/lit/an/slva477b/slva477b.pdf', use: 'All buck formulas on a few pages. Keep it open when you design one.' },
    { title: 'Basic Calculation of a Boost Converter\'s Power Stage (SLVA372)', by: 'Texas Instruments', url: 'https://www.ti.com/lit/an/slva372d/slva372d.pdf', use: 'The same for the boost converter.' },
    { title: 'Fundamentals of MOSFET and IGBT Gate Driver Circuits (SLUA618)', by: 'Texas Instruments', url: 'https://www.ti.com/lit/ml/slua618a/slua618a.pdf', use: 'The classic reference on gate drive, bootstrap and isolation.' },
    { title: 'Charging Lithium-ion (BU-409)', by: 'Battery University', url: 'https://batteryuniversity.com/article/bu-409-charging-lithium-ion', use: 'Charge voltages, stages and their effect on cell life, in plain words.' },
  ],
} satisfies Module

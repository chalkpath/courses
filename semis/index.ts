import type { Module } from '../../types'
import bjtAmplifier from './bjt-amplifier'
import bjtSwitch from './bjt-switch'
import diodes from './diodes'
import leds from './leds'
import mosfets from './mosfets'
import rectifiersZeners from './rectifiers-zeners'

export default {
  id: 'semis',
  title: 'Diodes and transistors',
  requires: ['ac'],
  why: 'Every supply, motor driver, sensor interface and chip input is built around diodes and transistors. If you can choose and drive them, you can connect a microcontroller to the real world.',
  lessons: [diodes, rectifiersZeners, leds, bjtSwitch, bjtAmplifier, mosfets],
  project: {
    title: 'Isolated 12 V load switch',
    brief: 'Build a module that lets a 5 V signal switch a 12 V motor or lamp up to 0.8 A. It survives a reversed supply, isolates the signal side, and shows its state with an LED. It is made for on/off use, not for fast PWM.',
    parts: [
      'Closed 12 V DC wall adapter, 1 A, with a safety mark (you never open it)',
      '5 V source for the signal side, separate from the 12 V side: a USB charger with a safety mark (many power banks switch off at such a small current)',
      'IRLZ44N MOSFET',
      'PC817 optocoupler',
      '2 × 1N5819 Schottky diodes (reverse protection, flyback)',
      'BZX55C12 Zener diode (gate protection)',
      'Red LED for the state',
      'Resistors: 680 Ω, 1 kΩ, 2.2 kΩ, 10 kΩ',
      '100 µF, 25 V electrolytic capacitor',
      '12 V LED lamp up to 0.8 A, or a small 12 V DC motor with a stall current (shaft blocked) of at most 1 A. A filament lamp or a larger motor draws many times its normal current at the start, and the adapter may shut down',
      'Breadboard or stripboard',
    ],
    steps: [
      'Draw the full schematic first. Calculate every current: input LED (5 V through 680 Ω), gate voltage, state LED, and the heat in both main parts.',
      'Put one 1N5819 in series with the +12 V input, band towards the circuit. Put the 100 µF after it, minus side to ground.',
      'Connect the load from the protected +12 V to the drain. The source goes to ground. Put the second 1N5819 across the load, band to plus.',
      'Connect 10 kΩ from gate to source, and the 12 V Zener with its band at the gate and the other end at the source.',
      'Connect the PC817 output: collector through 1 kΩ to the protected +12 V, emitter to the gate.',
      'Connect the PC817 input: 5 V signal through 680 Ω to pin 1, signal ground to pin 2. Do not join the two grounds.',
      'Connect the state LED with 2.2 kΩ in parallel with the load.',
      'Test with a 1 kΩ resistor as load before you connect the motor. Then do the acceptance checks.',
    ],
    done: [
      'Input LED current is between 5 and 6 mA with a 5 V signal.',
      'Gate-source voltage is above 9 V when on and below 0.2 V when off.',
      'Drain-source voltage is below 50 mV at 0.5 A.',
      'With the 12 V input reversed, the supply current is below 1 mA and everything still works afterwards.',
      'With all supplies disconnected, a multimeter shows over-range between the two grounds.',
      'After 10 minutes at full load, you can keep a finger on the MOSFET.',
      'If you have an oscilloscope: the drain rises less than 1 V above the supply when the motor switches off.',
    ],
  },
  resources: [
    { title: 'Lessons in Electric Circuits, Volume III: Semiconductors', by: 'Tony R. Kuphaldt', url: 'https://www.ibiblio.org/kuphaldt/electricCircuits/Semi/index.html', use: 'Free textbook. Read the chapter on the part you are working with when a video was too fast.' },
    { title: '6.012 Microelectronic Devices and Circuits', by: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2009/', use: 'Free university course for the physics and models behind diodes and transistors.' },
    { title: 'Fundamentals of MOSFET and IGBT Gate Driver Circuits (SLUA618)', by: 'Texas Instruments', url: 'https://www.ti.com/lit/pdf/slua618', use: 'The standard application report on gate drive. Come back to it in the power module.' },
    { title: '1N4148 datasheet', by: 'Vishay', url: 'https://www.vishay.com/docs/81857/1n4148.pdf', use: 'A short datasheet to practise on: find every number that the first lesson uses.' },
    { title: 'The Art of Electronics', by: 'Paul Horowitz and Winfield Hill', url: 'https://artofelectronics.net/', use: 'Paid book. The best single reference for practical transistor design.' },
  ],
} satisfies Module

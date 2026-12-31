import type { Module } from '../../types'
import breadboards from './breadboards'
import multimeter from './multimeter'
import oscilloscope from './oscilloscope'
import safety from './safety'
import simulation from './simulation'
import soldering from './soldering'

export default {
  id: 'bench',
  title: 'Bench skills',
  requires: ['dc'],
  why: 'A design is only an idea until you can build it, measure it and find out why it does not work. Employers notice within an hour whether you can use a bench, and safe habits keep you alive to do it.',
  lessons: [safety, multimeter, breadboards, soldering, oscilloscope, simulation],
  project: {
    title: 'A soldered fault-finding trainer',
    brief: 'Build a small battery-powered board with seven known voltages and four jumpers that create faults. Then let another person set the faults, and find them by measuring. You use every skill of this module: schematic, breadboard, solder, meter and simulation.',
    parts: [
      '9 V alkaline battery and clip (no lithium cells, no mains adapter)',
      'Slide switch',
      'Resettable fuse (PPTC), about 100 mA hold current, 16 V or more',
      'Perforated board, about 5 × 7 cm',
      '4 resistors 1 kΩ, 1 resistor 2.2 kΩ, 1 resistor 4.7 kΩ, 1 resistor 10 kΩ, all 0.25 W',
      '1 red LED, 5 mm',
      'Pin header strip and 4 jumper caps',
      '8 test points: loops of bare wire or header pins, one of them for 0 V',
      'Solder, wire, multimeter. Oscilloscope optional',
    ],
    steps: [
      'Draw the schematic. Battery +, switch, fuse, then a node called VIN. Branch 1: VIN to 0 V through 1 kΩ, 1 kΩ and 1 kΩ in series. Branch 2: VIN through 1 kΩ and the LED to 0 V. Branch 3: VIN through 2.2 kΩ and 4.7 kΩ to 0 V, with 10 kΩ parallel to the 4.7 kΩ.',
      'Add the jumpers. J1 in series with the middle resistor of branch 1 (remove it: open). J2 across the bottom resistor of branch 1 (fit it: short). J3 in series with the LED. J4 in series with the 10 kΩ load.',
      'Put test points on: VIN, both inner nodes of branch 1, the LED anode, the output of branch 3, the point before the fuse, the battery + before the switch, and 0 V.',
      'Calculate every test-point voltage for the healthy board, with 9.0 V and 2.0 V for the LED. Check them in Falstad or LTspice.',
      'Build it on a breadboard and measure. Correct your schematic if needed.',
      'Solder it. Inspect each joint with a magnifier. Measure the resistance from VIN to 0 V before you connect the battery.',
      'Measure all test points and make a table: calculated, simulated, measured, difference in percent.',
      'Predict the table again for each of the four faults. Then let a friend set one or two jumpers out of your sight. Find them by voltage measurements only, and write down each measurement and what it excluded.',
    ],
    done: [
      'Healthy board: every resistor node is within 5 % of the value calculated from your real battery voltage. With 9.0 V this means 6.0 V and 3.0 V on branch 1, and 5.33 V on branch 3 with its load.',
      'Total current is within 10 % of 11.6 mA at 9.0 V (3.0 + 7.0 + 1.7 mA; the red LED voltage changes this a little).',
      'The voltage drop from the battery to VIN (switch and fuse) is below 0.2 V.',
      'You find five hidden faults in a row, each with four voltage measurements or fewer.',
      'The table and a clean schematic are on one page that another person can follow without asking you.',
    ],
  },
  resources: [
    { title: 'How to Use a Multimeter', by: 'SparkFun', url: 'https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter', use: 'A short illustrated guide. Keep it open during your first measurements.' },
    { title: 'Adafruit Guide to Excellent Soldering', by: 'Adafruit', url: 'https://learn.adafruit.com/adafruit-guide-excellent-soldering', use: 'Photographs of good and bad joints, and how to repair each one.' },
    { title: 'BU-304a: Safety Concerns with Li-ion', by: 'Battery University', url: 'https://www.batteryuniversity.com/article/bu-304a-safety-concerns-with-li-ion/', use: 'Read it before you buy or charge your first lithium cell.' },
    { title: 'Electricity at Work: Safe Working Practices (HSG85)', by: 'UK Health and Safety Executive', url: 'https://www.hse.gov.uk/pubns/books/hsg85.htm', use: 'How professionals make a circuit dead and prove it. In Brazil the matching rule for workers is NR-10.' },
    { title: 'Circuit Simulator', by: 'Paul Falstad and Iain Sharp', url: 'https://www.falstad.com/circuit/', use: 'The browser simulator used in the exercises. Free, nothing to install.' },
  ],
} satisfies Module

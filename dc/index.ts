import type { Module } from '../../types'
import chargeVoltageCurrent from './charge-voltage-current'
import dividers from './dividers'
import kirchhoff from './kirchhoff'
import nodalMesh from './nodal-mesh'
import ohmsLaw from './ohms-law'
import seriesParallel from './series-parallel'
import thevenin from './thevenin'

export default {
  id: 'dc',
  title: 'Direct-current circuits',
  requires: ['math1'],
  why: 'Every circuit, from a sensor input to a motor driver, is checked with these few laws. Designers use them daily to choose values, predict loading and find faults.',
  symbols: {
    V: { name: 'Voltage', unit: 'V', about: 'Energy per charge between two points. It is across a part, never through it.' },
    I: { name: 'Current', unit: 'A', about: 'The charge that passes each second. It goes through a part.' },
    R: { name: 'Resistance', unit: 'Ω', about: 'How many volts are needed for each ampere.' },
    P: { name: 'Power', unit: 'W', about: 'Energy per second. A resistor turns all of it into heat.' },
    R_1: { name: 'Resistance of R1', unit: 'Ω' },
    R_2: { name: 'Resistance of R2', unit: 'Ω' },
    R_3: { name: 'Resistance of R3', unit: 'Ω' },
    R_L: { name: 'Load resistance', unit: 'Ω', about: 'What is connected to the output.' },
    V_A: { name: 'Voltage of point A', unit: 'V', about: 'Measured from ground.' },
    V_B: { name: 'Voltage of point B', unit: 'V', about: 'Measured from ground.' },
    'V_{AB}': { name: 'Voltage from A to B', unit: 'V', about: 'What a voltmeter shows with the red lead on A and the black lead on B.' },
  },
  lessons: [chargeVoltageCurrent, ohmsLaw, seriesParallel, kirchhoff, dividers, nodalMesh, thevenin],
  project: {
    title: 'Two batteries, one answer',
    brief: 'Two batteries feed one load through two resistors. Predict every voltage and current on paper, confirm them in the simulator, then build the circuit and measure it. At the end you find the Thévenin equivalent from measurements alone. If you have never used a multimeter or a breadboard, do the lessons "Using a multimeter" and "Reading schematics and building on a breadboard" of the next module before step 4.',
    parts: [
      '9 V alkaline battery with clip',
      'Two AA cells in a holder (3 V)',
      'Two 1 kΩ resistors, ¼ W, 1% (R1 and R2)',
      'One 330 Ω and one 220 Ω resistor, ¼ W, 1% (loads)',
      'Breadboard and a few jumper wires',
      'Multimeter',
    ],
    steps: [
      'Draw the schematic: 9 V through R1 to node A, 3 V through R2 to node A, load from A to ground. Both battery minus terminals go to ground.',
      'Calculate node A by nodal analysis for a 330 Ω load and for a 220 Ω load. With exactly 9 V and 3 V you get 2.39 V and 1.83 V. Calculate the three currents too.',
      'Build it in the Falstad simulator and correct your paper work until both agree.',
      'Measure both batteries and all four resistors. Repeat the calculation with the measured values.',
      'Build the circuit with the 330 Ω load. Connect the batteries last. Keep a load fitted while they are connected: without one, the 9 V battery pushes current into the AA cells, and they are not rechargeable.',
      'Measure node A, then the voltage across every resistor. Calculate each current from its voltage.',
      'Disconnect the batteries, change the load to 220 Ω, connect again and measure node A.',
      'From the two pairs of load voltage and load current, calculate Rth (change of voltage ÷ change of current) and Vth. Compare with 500 Ω and 6 V.',
    ],
    done: [
      'Node A is within 3% of the value calculated from measured parts, for both loads',
      'The current in R1 plus the current in R2 equals the load current within 3%',
      'The voltages around each of the two loops add up to zero within 50 mV',
      'Rth from measurement is within 10% of R1 in parallel with R2',
      'One page shows schematic, prediction, simulation, measurement and error in percent',
    ],
  },
  resources: [
    { title: 'DC Electrical Circuit Analysis: A Practical Approach', by: 'James M. Fiore', url: 'https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/DC_Electrical_Circuit_Analysis_-_A_Practical_Approach_(Fiore)', use: 'Free textbook in the same order as this module, with many exercises. Use it when you want more practice.' },
    { title: 'Ultimate Electronics: Practical Circuit Design and Analysis', by: 'Michael F. Robbins', url: 'https://ultimateelectronicsbook.com/', use: 'Free online book with circuits you can simulate in the page. Good second explanation of nodes, loops and Thévenin.' },
    { title: '6.002 Circuits and Electronics', by: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/', use: 'Full university course with lectures and problem sets. The first weeks cover this module at a higher level.' },
    { title: 'Falstad Circuit Simulator', by: 'Paul Falstad and Iain Sharp', url: 'https://www.falstad.com/circuit/', use: 'The simulator used in the exercises, full screen. Test every paper result here.' },
    { title: 'Voltage Dividers', by: 'SparkFun', url: 'https://learn.sparkfun.com/tutorials/voltage-dividers', use: 'Short reference with typical uses: potentiometers, sensors and level shifting.' },
  ],
} satisfies Module

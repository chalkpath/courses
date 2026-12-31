import type { Module } from '../../types'
import decoupling from './decoupling'
import fabricationBringup from './fabrication-bringup'
import footprintsBom from './footprints-bom'
import highSpeed from './high-speed'
import layout from './layout'
import returnPaths from './return-paths'
import schematicCapture from './schematic-capture'

export default {
  id: 'pcb',
  title: 'PCB design',
  requires: ['analog', 'digital'],
  why: 'The board is part of the circuit: its copper adds resistance, inductance and antennas that no schematic shows. This is also the skill that employers and clients can see at once, because a finished board is proof.',
  lessons: [schematicCapture, footprintsBom, layout, returnPaths, decoupling, highSpeed, fabricationBringup],
  project: {
    title: 'A USB-C microcontroller sensor board, from empty sheet to measured board',
    brief: 'Design, order and bring up a four-layer board of about 50 × 40 mm. It takes 5 V from USB-C, makes 3.3 V, reads a temperature and humidity sensor over I²C and sends the values to a computer over a serial port. It is small enough to finish and contains every step of a professional board.',
    parts: [
      'USB-C receptacle (16 pins, USB 2.0) and 2 × 5.1 kΩ for CC1 and CC2',
      'ESD protection array for the USB lines and a 500 mA resettable fuse',
      '3.3 V, 600 mA linear regulator in SOT-23-5 (for example AP2112K-3.3) with 2 × 1 µF or as its datasheet asks',
      'STM32G0 microcontroller in an easy package, TSSOP-20 or LQFP-32, with 100 nF per supply pin and 4.7 µF bulk',
      'I²C temperature and humidity sensor (for example SHT31) with 100 nF and 2 × 4.7 kΩ pull-ups',
      'USB to serial converter chip, or a 3-pin header for an external 3.3 V converter',
      'Push button, LED with 1 kΩ, 5-pin debug header (3V3, SWDIO, SWCLK, NRST, GND)',
      'Test points for 5V, 3V3, GND, SDA and SCL, and 4 mounting holes of 3.2 mm',
      'Tools: KiCad, a current-limited bench supply, a multimeter, an oscilloscope, an ST-Link debugger',
    ],
    steps: [
      'Write one page of requirements and a block diagram, with the current of each block.',
      'Capture the schematic, clean the ERC and get one other person to read the PDF.',
      'Choose real parts with MPN and stock. Check every footprint against its datasheet and on paper.',
      'Use the stack-up signal + power / GND / GND / signal + power. Enter the maker limits before you place anything.',
      'Place connectors, regulator, microcontroller and sensor in that order. Keep the sensor away from the regulator, because heat falsifies the temperature.',
      'Route, pour ground, check return paths and decoupling loops, and run DRC.',
      'Check the Gerbers in a viewer, order 5 boards with assembly of at least 2.',
      'Bring the board up with a written log. Then flash firmware that prints one reading per second.',
      'Write the list of changes for revision B, and publish the project with photos and measurements.',
    ],
    done: [
      'ERC and DRC show 0 errors, and each remaining warning has a written reason',
      '3.3 V rail between 3.23 and 3.37 V at 5 mA and at 200 mA load, measured at the microcontroller pin',
      'Ripple and noise on 3.3 V below 50 mV peak to peak, measured with a short ground spring',
      'Input current within 30 % of the value you calculated before power-up',
      'The sensor answers at its I²C address 100 times out of 100, at 400 kHz',
      'No net of the USB pair or of a clock crosses a gap in the ground plane',
      'The regulator stays below 85 °C at 200 mA after 10 minutes in a 25 °C room (it loses 0.34 W, and the AP2112K datasheet gives 184 °C/W without extra copper, so the copper around it matters)',
      'A bring-up log with expected and measured values, and a list of changes for revision B',
    ],
  },
  resources: [
    { title: 'Getting Started in KiCad 10', by: 'KiCad documentation team', url: 'https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html', use: 'The official tutorial. Keep it open during your first board, and use the PCB Editor manual for details.' },
    { title: 'PCB manufacturing capabilities', by: 'JLCPCB', url: 'https://jlcpcb.com/capabilities/pcb-capabilities', use: 'The real limits of a common low-cost maker. Copy them into Board Setup, and compare with the page of the maker you choose.' },
    { title: 'High-Speed Layout Guidelines (SCAA082)', by: 'Texas Instruments', url: 'https://www.ti.com/lit/pdf/scaa082', use: 'Short application note on transmission lines, planes, decoupling and vias. Read it after lesson 6.' },
    { title: 'SimSurfing', by: 'Murata', url: 'https://ds.murata.co.jp/simsurfing/index.html', use: 'Free tool with measured curves of real capacitors: impedance, and capacitance against DC voltage.' },
  ],
} satisfies Module

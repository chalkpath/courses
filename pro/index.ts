import type { Module } from '../../types'
import datasheets from './datasheets'
import emc from './emc'
import portfolioJobs from './portfolio-jobs'
import reliabilityTest from './reliability-test'
import requirementsReview from './requirements-review'
import standardsProfession from './standards-profession'

export default {
  id: 'pro',
  title: 'Professional practice',
  requires: ['pcb', 'power', 'embedded'],
  why: 'A circuit that works once on a desk is a hobby result. A profession begins where you can say what it must do, prove that it does, and answer for it when it fails.',
  lessons: [datasheets, requirementsReview, emc, reliabilityTest, standardsProfession, portfolioJobs],
  project: {
    title: 'Capstone: a closed-loop motor controller, from requirement to test report',
    brief: 'Design and build a complete product: a 12 V controller that holds the speed of a brushed DC gear motor under changing load. It has a microcontroller, a power stage, current and speed sensing, firmware with a watchdog, an enclosure and a test report. It uses every module of this course, and it is the first page of your portfolio.',
    parts: [
      '12 V, 3 A certified desktop power supply (closed unit; you never open the mains side)',
      'Brushed 12 V DC gear motor with quadrature encoder, rated current about 1 A, stall current below 5 A',
      'Motor driver with current-sense output, for example DRV8874 (4.5 to 37 V, 6 A peak). Its thermal pad is under the chip, so order the board with this part assembled or solder it with hot air',
      'STM32G4 or STM32G0 microcontroller, with encoder timer, ADC and serial port',
      'Buck converter from 12 V to 3.3 V, 500 mA or more, with an input rating of at least 28 V',
      'Input protection, in this order: 3 A fuse, P-channel MOSFET against reverse polarity (30 V or more, with 100 kΩ from gate to ground and a 15 V Zener between gate and source, cathode at the source), then TVS SMBJ15A, 470 µF 35 V electrolytic and 2 × 10 µF 50 V ceramic',
      'Resistor for IPROPI, 1 %: with 450 µA/A, a value of 2.2 kΩ gives about 0.99 V per ampere. A divider from 3.3 V with 10 kΩ on top and 30 kΩ to ground puts 2.48 V on VREF, so the driver itself limits the motor to about 2.5 A',
      'Stop input with a normally closed button (3.3 V through the button to nSLEEP of the driver, 10 kΩ from nSLEEP to ground), start button, potentiometer, two LEDs, debug header, serial header',
      'Four-layer PCB, 3D-printed or bought enclosure, screw terminals, strain relief for the cables',
      'Tools: current-limited bench supply, oscilloscope, multimeter, thermometer or thermal camera, near-field loop',
    ],
    steps: [
      'Requirements: write R-01 to R-15 with verification methods. Hold the first review.',
      'Model: measure the resistance, speed constant and time constant of the motor. Simulate the speed loop, and choose first PI gains.',
      'Prove the risk: run the motor from an evaluation board, and read the current-sense output and the encoder.',
      'Schematic: design protection, power stage, sensing and stop circuit. The outputs must be off during reset. The stop button must switch the driver off by hardware, and the firmware reads it too, so that the motor waits for the start button afterwards. This is a normal stop, not a certified emergency stop. Hold the schematic review with the checklist.',
      'Write the FMEA and add the changes that it asks for.',
      'Layout: power stage beside the input connector, solid ground planes, driver pad with thermal vias, test pads. Hold the layout review, then order.',
      'Bring-up: follow the log. Use the current limit of the bench supply until the driver is proven.',
      'Firmware: PWM at 20 kHz, current limit, speed loop at 1 kHz, watchdog, stall and lost-encoder detection, serial log.',
      'Enclosure: draw it in CAD with the STEP model of the board, with cable exits and space for air.',
      'Verify every requirement. Measure noise with the near-field loop before and after one improvement.',
      'Write the test report and the user page. Freeze everything as revision A and publish it.',
    ],
    done: [
      'Speed error at most ±2 % from 20 % to 90 % of rated speed, with load from zero to rated torque (at 100 % the controller has no voltage left to correct with)',
      'After a step from no load to rated load, the speed is back within ±2 % in less than 0.5 s, shown in a plot',
      'After calibration at two currents, the measured current agrees with an external meter within 5 % from 0.5 A to 2 A (without calibration the DRV8874 alone may be 7.5 % off)',
      'With the shaft blocked, the current stays below the limit and the firmware switches off within 1 s',
      'With the encoder pulled out, the motor stops within 100 ms',
      'With the stop input open, the output is off within 10 ms, also when the firmware is halted',
      'Reverse polarity at the input does no damage and takes less than 1 mA',
      'After 30 minutes at rated current in a 25 °C room, the driver case is below 85 °C and the enclosure below 50 °C',
      'The supply voltage never exceeds 24 V while the motor brakes from full speed, shown on a scope picture',
      'The report has one row for each requirement: limit, measured value, instrument, date, pass or fail',
    ],
  },
  resources: [
    { title: 'Systems Engineering Handbook', by: 'NASA', url: 'https://www.nasa.gov/reference/systems-engineering-handbook/', use: 'Free. Use the parts on requirements, verification and technical reviews, and scale them down to your project.' },
    { title: 'Best Practices for Board Layout of Motor Drivers (SLVA959)', by: 'Texas Instruments', url: 'https://www.ti.com/lit/pdf/slva959', use: 'Read it before the capstone layout: grounding, thermal vias, capacitors and current-sense routing.' },
    { title: 'EEE-INST-002: Instructions for EEE Parts Selection, Screening, Qualification, and Derating', by: 'NASA Goddard', url: 'https://nepp.nasa.gov/docuploads/FFB52B88-36AE-4378-A05B2C084B5EE2CC/EEE-INST-002_add1.pdf', use: 'Free derating tables for each kind of part. They are strict, because they are for space, and they show how a rule is written.' },
    { title: 'Confea: frequently asked questions', by: 'Conselho Federal de Engenharia e Agronomia', url: 'https://www.confea.org.br/transparencia/perguntas-frequentes', use: 'Official answers in Portuguese about registration with CREA and the ART.' },
    { title: 'CFT: perguntas frequentes', by: 'Conselho Federal dos Técnicos Industriais', url: 'https://cft.org.br/perguntas-e-respostas/', use: 'Official answers in Portuguese about who can register as a technician, and what a TRT is.' },
  ],
} satisfies Module

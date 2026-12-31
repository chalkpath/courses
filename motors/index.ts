import type { Module } from '../../types'
import bldcFoc from './bldc-foc'
import dcMotors from './dc-motors'
import fluidPower from './fluid-power'
import hBridges from './h-bridges'
import sizing from './sizing'
import steppersServos from './steppers-servos'

export default {
  id: 'motors',
  title: 'Motors and actuators',
  requires: ['power', 'mech', 'embedded'],
  why: 'Machines move because someone chose the right motor, gearbox and driver. A mechatronics engineer must size them from numbers, and protect the electronics from what motors do to a supply.',
  lessons: [dcMotors, hBridges, steppersServos, bldcFoc, sizing, fluidPower],
  project: {
    title: 'A test bench that measures a gearmotor',
    brief: 'Build a small dynamometer: a gearmotor winds up a string and lifts known weights while a microcontroller logs voltage, current and speed. From the data you draw the torque-speed line, find the motor constants, and check them against the datasheet.',
    parts: [
      '12 V brushed gearmotor with quadrature encoder, about 100 to 200 rpm no load (for example Pololu 37D 50:1)',
      'DRV8871 breakout board, with a 33 kΩ current-limit resistor (about 1.9 A)',
      'INA219 current and voltage sensor board',
      'Arduino, ESP32 or STM32 board',
      '470 µF 35 V capacitor for the motor supply',
      'Spool of 20 mm radius (printed or turned), strong string, a pulley at the table edge',
      'Weights of 0.25, 0.5, 1, 1.5 and 2 kg (water bottles on a kitchen scale are fine)',
      'Bench supply: 12 V, 2.5 A current limit. An emergency switch in the motor supply line',
    ],
    steps: [
      'Predict first: from the datasheet, calculate speed and current for each weight. Torque = mass × 9.81 × spool radius.',
      'Screw the motor to a board and clamp the board to the table. Keep the space under the weight clear, and wear closed shoes.',
      'Wire supply, switch, INA219, DRV8871 and motor. Add the capacitor at the driver. Test the switch before the first lift.',
      'Write firmware: PWM out, encoder counting by interrupt or timer, INA219 readings, one CSV line every 50 ms.',
      'Stop automatically at a set height, and also when the PWM is on but the encoder shows less than 10 rpm for 0.3 s. Do not detect a jam by current: when the DRV8871 limits the motor current, the supply current that the INA219 sees falls to about 1 A.',
      'Stop with brake (both inputs high), not coast. In coast the weight falls freely, and even in brake it sinks slowly. The emergency switch also lets it fall, so nobody puts a hand or foot below it.',
      'Lift each weight three times at 100 % duty. Use only the part with constant speed.',
      'Measure the winding resistance at low voltage with the shaft held for less than 3 s.',
      'Plot speed and current against torque. Fit straight lines. Find Kt at the gearbox output, no-load speed and predicted stall torque.',
      'Lift a weight that you did not use for the fit, and compare it with the prediction.',
    ],
    done: [
      'At least five torque points with three repeats each, and repeats within 5 % of each other',
      'Speed for the unused weight is within 10 % of the value your line predicts',
      'Extrapolated no-load speed is within 20 % of the datasheet value',
      'A blocked spool switches the motor off in less than 0.5 s, ten times out of ten',
      'The motor supply never goes above 14 V when the motor brakes with the largest weight',
      'A one-page report with the plot, the constants and one explained difference from the datasheet',
    ],
  },
  resources: [
    { title: 'Adafruit Motor Selection Guide', by: 'Adafruit', url: 'https://learn.adafruit.com/adafruit-motor-selection-guide', use: 'A short overview of motor types and what each is good for.' },
    { title: 'All About Stepper Motors', by: 'Adafruit', url: 'https://learn.adafruit.com/all-about-stepper-motors', use: 'Wiring, coil types and driving, for the stepper lesson.' },
    { title: 'SimpleFOC documentation', by: 'SimpleFOC community', url: 'https://docs.simplefoc.com/', use: 'Open-source FOC library with clear theory pages. Start here when you want to run a real brushless motor.' },
    { title: '37D Metal Gearmotors datasheet', by: 'Pololu', url: 'https://www.pololu.com/file/0J1736/pololu-37d-metal-gearmotors-rev-1-2.pdf', use: 'Measured torque, speed, current and efficiency curves. Good practice for reading motor data.' },
    { title: 'DRV8871 datasheet', by: 'Texas Instruments', url: 'https://www.ti.com/lit/ds/symlink/drv8871.pdf', use: 'Read the sections on current regulation, decay modes and thermal design.' },
  ],
} satisfies Module

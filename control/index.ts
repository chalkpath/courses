import type { Module } from '../../types'
import digitalControl from './digital-control'
import feedbackModelling from './feedback-modelling'
import laplace from './laplace'
import pid from './pid'
import secondOrder from './second-order'
import stability from './stability'
import stateSpace from './state-space'

export default {
  id: 'control',
  title: 'Control systems',
  requires: ['ac', 'mech', 'embedded'],
  why: 'A motor, a heater or a power supply only does what you want when something measures it and corrects it. Control theory tells you how strongly to correct without making it oscillate.',
  lessons: [feedbackModelling, laplace, secondOrder, pid, stability, stateSpace, digitalControl],
  project: {
    title: 'A position servo you tuned yourself',
    brief: 'Turn a cheap gear motor with an encoder into a servo that goes to an angle and stays there. You measure the motor, calculate the gains, write the controller in C, and compare the real response with your simulation.',
    parts: [
      '12 V DC gear motor with quadrature encoder, no-load current below 0.3 A and stall current below 3 A',
      'Motor driver module for that current, for example DRV8871 (up to 3.6 A peak)',
      'STM32 Nucleo or another microcontroller board with an encoder timer input and PWM',
      '12 V, 3 A power supply and a 3 A fuse in the motor supply line',
      'Electrolytic capacitor 470 µF, 25 V, across the driver supply',
      'A disc or arm on the shaft, with a mark to see the angle, and a firm clamp for the motor',
      'Switch in the motor supply line as an emergency stop',
    ],
    steps: [
      'Clamp the motor so that nothing can hit your hand. Check that the encoder outputs fit the logic voltage of the board, and that the count goes up when the shaft turns in the positive direction.',
      'Step test: apply 6 V by PWM, record the speed every 1 ms (every 5 ms for a slow encoder) and send it to the PC. Find the gain K and the time constant τ. Repeat with 3 V and 9 V.',
      'Simulate the motor with these numbers in Python and put the measurement and the model in one plot.',
      'Write the PI speed controller with anti-windup in C and test it on the PC first. Then run it at 1 kHz from a timer interrupt, with the output limited to 3 V for the first try.',
      'Add the position loop outside the speed loop: the position error times a gain is the speed reference. Limit this reference to a safe speed. The speed loop must be about 5 times faster than the position loop.',
      'Record steps of 90° with and without the disc. Measure overshoot, settling time and final error.',
      'Load test: push the disc gently by hand, or hang a small weight on the arm, and record how the servo reacts.',
      'Unplug the encoder signal while the motor runs at low speed. Your firmware must notice it and switch the motor off.',
    ],
    done: [
      'The simulated and the measured speed step differ by less than 10% of the final speed after the first 20 ms.',
      'A 90° step has less than 5% overshoot and stays within ±2° in less than 0.5 s.',
      'The final position error without load is below 1°.',
      'A step of several turns gives no more overshoot than the 90° step, which shows that anti-windup works.',
      'With the encoder unplugged the motor stops within 0.2 s and stays off until a reset.',
      'You can show the calculation of your gains, and the final gains differ from it by no more than a factor of 2.',
    ],
  },
  resources: [
    { title: 'Feedback Systems: An Introduction for Scientists and Engineers', by: 'Karl Åström and Richard Murray', url: 'https://fbswiki.org/wiki/index.php/Main_Page', use: 'The standard free textbook, as PDF. Read the chapters on PID control and on frequency domain design.' },
    { title: 'Control Tutorials for MATLAB and Simulink', by: 'University of Michigan', url: 'https://ctms.engin.umich.edu/CTMS/index.php?aux=Home', use: 'Complete worked designs. Start with the motor speed and motor position examples.' },
    { title: 'Python Control Systems Library', by: 'python-control developers', url: 'https://python-control.readthedocs.io/en/latest/', use: 'Reference for the library used in the builds: transfer functions, margins, step responses and LQR.' },
    { title: 'MIT OCW 2.004 Dynamics and Control II', by: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/2-004-dynamics-and-control-ii-spring-2008/', use: 'University lecture notes and problem sets for more practice with Laplace and root locus.' },
    { title: 'Temperature Control Lab', by: 'APMonitor', url: 'https://apmonitor.com/pdc/index.php/Main/ArduinoTemperatureControl', use: 'Heater experiments with models and PID tuning, if you want a second project with a slow plant.' },
  ],
} satisfies Module

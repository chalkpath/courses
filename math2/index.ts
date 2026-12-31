import type { Module } from '../../types'
import complexNumbers from './complex-numbers'
import derivatives from './derivatives'
import differentialEquations from './differential-equations'
import integrals from './integrals'
import linearAlgebra from './linear-algebra'

const r = String.raw

export default {
  id: 'math2',
  title: 'Calculus, complex numbers and linear algebra',
  requires: ['dc'],
  why: 'Capacitors, coils, motors and controllers all react to how fast something changes. This maths lets you predict what they will do before you build them.',
  lessons: [derivatives, integrals, complexNumbers, differentialEquations, linearAlgebra],
  project: {
    title: 'Predict a real circuit with your own simulator',
    brief: 'Build an RC circuit so slow that you can measure it with a multimeter and a clock. Write a small program that predicts the curve, then find out how good your prediction is and why it is not perfect.',
    parts: [
      '9 V battery with clip, or a 5 V USB supply with breakout',
      '2 resistors of 100 kΩ (1% if possible)',
      '2 electrolytic capacitors of 470 µF, 16 V or more',
      '1 resistor of 1 kΩ, to discharge the capacitors',
      'Breadboard, wires, digital multimeter, and a phone that films or a stopwatch',
      'A computer with a browser for Google Colab or a spreadsheet',
    ],
    steps: [
      'Measure and write down the real values: supply voltage and resistance. Measure the capacitance too if your meter can do it.',
      'Calculate the time constant. The nominal value is 100 kΩ × 470 µF = 47 s.',
      'Discharge the capacitor through the 1 kΩ resistor for 5 s. Build the circuit: supply, 100 kΩ, capacitor to ground. The stripe on the capacitor marks the negative side.',
      'Film the multimeter across the capacitor while you connect the supply. Write down the voltage every 10 s for 4 minutes, and once more after 8 minutes. That last value is the final voltage.',
      'Write an Euler simulation of the same circuit with a step of 0.5 s. Plot it together with your measurements.',
      r`Find the real time constant from your data. The multimeter (about 10 MΩ) and the capacitor leakage lower the final voltage a little, so use the measured final voltage $V_f$: plot $\ln(1 - v/V_f)$ against time for the first 2 minutes. It is a straight line with the slope $-1/\tau$.`,
      'Add a second identical RC stage. Write the 2×2 matrix equation, simulate both voltages in Python, and find the eigenvalues with numpy.linalg.eigvals.',
      'Measure the second capacitor the same way. Compare it with the simulation.',
    ],
    done: [
      'At least 20 measured points and the simulated curve are in the same plot.',
      'With the time constant found from your data, the simulation is within 3% of the supply voltage at every point.',
      'You can explain the difference between 47 s and your measured time constant with the tolerance of the parts (electrolytic capacitors: often ±20%).',
      'The slowest time constant of the two-stage circuit, from the eigenvalues, is about 2.6 times the time constant of one stage.',
      'The measured voltage of the second stage after 2 minutes is within 10% of your simulation when you use measured part values.',
    ],
  },
  resources: [
    { title: 'OpenStax Calculus Volume 1', by: 'OpenStax', url: 'https://openstax.org/details/books/calculus-volume-1', use: 'Free textbook with many exercises. Chapters 3 and 5 cover derivatives and integrals.' },
    { title: "Paul's Online Notes: Differential Equations", by: 'Paul Dawkins, Lamar University', url: 'https://tutorial.math.lamar.edu/Classes/DE/DE.aspx', use: 'Clear worked examples. Read the first order and second order chapters.' },
    { title: 'MIT OCW 18.03SC Differential Equations', by: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/', use: 'A full university course with problems and solutions, for when you want more depth.' },
    { title: 'MIT OCW 18.06SC Linear Algebra', by: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/', use: "Gilbert Strang's course with lecture videos and exams with solutions." },
    { title: 'Google Colab', by: 'Google', url: 'https://colab.research.google.com/', use: 'Runs Python in the browser with numpy and matplotlib already installed. Used in the builds of this module.' },
  ],
} satisfies Module

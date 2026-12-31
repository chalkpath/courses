import type { Module } from '../../types'
import algebra from './algebra'
import graphsSlopes from './graphs-slopes'
import logsDb from './logs-db'
import trigSine from './trig-sine'
import unitsPrefixes from './units-prefixes'

export default {
  id: 'math1',
  title: 'Maths for circuits',
  requires: [],
  why: 'Circuit design is choosing numbers. This is the small part of school maths that you will use every day: prefixes, formulas, graphs, sine waves and decibels.',
  lessons: [unitsPrefixes, algebra, graphsSlopes, trigSine, logsDb],
  project: {
    title: 'How much current does your phone take?',
    brief: 'Find the average current of your own phone without opening it or connecting anything. You need only a clock, the battery percentage and the maths of this module: prefixes, formulas, slope, and decibels to compare two uses.',
    parts: [
      'A phone (or laptop) that shows its battery percentage',
      'Its battery capacity in mAh and voltage, from the maker\'s data (often about 4000 to 5000 mAh and 3.85 V)',
      'A clock or timer',
      'A spreadsheet or Desmos',
    ],
    steps: [
      'Charge the phone to between 80% and 95% and unplug it.',
      'Run 1: play a video with fixed brightness. Write down the time and the percentage every 10 minutes for 90 minutes.',
      'Run 2: do the same with the screen off and music playing.',
      'Plot percentage against time in hours for both runs. Fit a straight line to each.',
      'Take the slope in % per hour. Current in mA = slope ÷ 100 × capacity in mAh. Check the units: mAh ÷ h = mA.',
      'Calculate the power: volts × amperes = watts. Then rearrange the line to predict the time at which each run reaches 0%.',
      'Compare the two powers with 10 log of their ratio, in dB.',
    ],
    done: [
      'Each run has at least 10 points in one graph with units on both axes',
      'Every point is within 2 percentage points of its fitted line, or you can explain why not',
      'Both currents are written with a prefix (for example 620 mA), with the calculation shown',
      'The predicted percentage 30 minutes after the end of run 1, with the same use, is within 3 points of what you then read',
      'The difference between the two runs is given as a ratio and in dB, and both agree',
    ],
  },
  resources: [
    { title: 'Algebra Basics', by: 'Khan Academy', url: 'https://www.khanacademy.org/math/algebra-basics', use: 'Free practice with instant feedback. Go here if rearranging formulas still feels slow.' },
    { title: 'Algebra and Trigonometry 2e', by: 'OpenStax', url: 'https://openstax.org/details/books/algebra-and-trigonometry-2e', use: 'Free full textbook. Look up lines, trigonometric functions and logarithms.' },
    { title: 'Desmos Graphing Calculator', by: 'Desmos', url: 'https://www.desmos.com/calculator', use: 'Free graphing tool for the build exercises. Sliders show what each number in a formula does.' },
    { title: 'Metric (SI) Prefixes', by: 'NIST', url: 'https://www.nist.gov/pml/owm/metric-si-prefixes', use: 'The official table of prefixes with symbols and powers of ten.' },
    { title: 'Using Logarithms in the Real World', by: 'BetterExplained', url: 'https://betterexplained.com/articles/using-logs-in-the-real-world/', use: 'A short article that builds a feeling for logs before the formulas.' },
  ],
} satisfies Module

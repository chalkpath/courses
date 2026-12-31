import type { Module } from '../../types'
import acRms from './ac-rms'
import capacitors from './capacitors'
import filtersBode from './filters-bode'
import impedance from './impedance'
import inductors from './inductors'
import resonance from './resonance'
import transformers from './transformers'
import transients from './transients'

export default {
  id: 'ac',
  title: 'Capacitors, inductors and AC',
  requires: ['bench', 'math2'],
  why: 'Every supply, filter, sensor input and motor drive depends on parts that store energy. When you can think in time constants and in frequency, most circuits stop being mysterious.',
  lessons: [capacitors, inductors, transients, acRms, impedance, filtersBode, resonance, transformers],
  project: {
    title: 'Measure the Bode plot of your own filter',
    brief: 'Build an RC low-pass, feed it from the headphone output of a phone or computer, and measure its gain at ten frequencies. Then compare theory, simulation and reality on one plot. Filter designers do the same work with more expensive tools.',
    parts: [
      'Phone or computer with a free tone generator app, and a cable from a 3.5 mm plug to bare wires',
      'Resistor 1 kΩ, 1 %',
      'Film capacitor 1 µF, 50 V or more, not polarised',
      'Resistor 47 Ω',
      'Inductor 10 mH with a wire resistance below 40 Ω (part two)',
      'Breadboard and wires',
      'Oscilloscope, or a multimeter with an AC range that reads below 1 V',
      'Spreadsheet, and LTspice or Falstad',
    ],
    steps: [
      'Use battery power for the phone or laptop, with no charger connected. Start with the volume at zero.',
      'Measure R and C. Calculate the corner frequency from the measured values.',
      'Build the low-pass: audio signal, 1 kΩ, then 1 µF to audio ground. Output across the capacitor.',
      'Set a sine wave of 100 Hz and raise the volume until you read 0.3 to 0.5 V RMS at the input.',
      'At 20, 40, 80, 120, 160, 240, 400, 800, 1200 and 1600 Hz, measure the input and then the output with the same instrument. Measure both each time: this removes most of the frequency error of a multimeter.',
      'Calculate the gain in dB for each point. Plot it on a log frequency axis together with the exact formula.',
      'With a scope, also measure the phase at the corner and at ten times the corner.',
      'Simulate the filter with .ac dec 50 10 10k and add the curve.',
      'Part two: build a series circuit of 47 Ω, 10 mH and 1 µF. Keep the volume low. Find the frequency where the voltage across the 47 Ω, divided by the input voltage, is highest. Compare it with the calculated resonance.',
      'Write one page: circuit, table, plot, and an explanation of every difference above 1 dB.',
    ],
    done: [
      'The measured corner (gain −3 dB against the 20 Hz value) is within 10 % of the value calculated from your measured R and C. With nominal parts it is 159 Hz.',
      'Every point from 20 Hz to 800 Hz is within 1 dB of the formula.',
      'Between 400 Hz and 1600 Hz the gain falls by 11 to 13 dB (theory: 11.5 dB). Explain why it is not exactly 12 dB.',
      'With a scope: the phase at the corner is −45° within 5°.',
      'Part two: the measured resonance is within 15 % of 1.59 kHz, and you can name the part whose tolerance explains the difference.',
    ],
  },
  resources: [
    { title: 'Lessons in Electric Circuits, Volume II: AC', by: 'Tony R. Kuphaldt', url: 'https://www.ibiblio.org/kuphaldt/electricCircuits/AC/index.html', use: 'A free, patient textbook. Read the chapter that matches the lesson when a video was too fast.' },
    { title: 'Circuits and Electronics (6.002)', by: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/', use: 'Full lectures with problem sets and exams. Use the parts on first-order circuits and the sinusoidal steady state.' },
    { title: 'Ultimate Electronics Book', by: 'CircuitLab', url: 'https://ultimateelectronicsbook.com/', use: 'An online textbook with circuits you can simulate in the page.' },
    { title: 'Filter Wizard', by: 'Analog Devices', url: 'https://tools.analog.com/en/filterwizard/', use: 'Enter pass band and stop band and see how filter order changes the Bode plot. You will use it again for active filters.' },
    { title: 'SimSurfing', by: 'Murata', url: 'https://ds.murata.com/simserve/', use: 'Curves of real ceramic capacitors and inductors: DC bias, impedance against frequency, saturation.' },
  ],
} satisfies Module

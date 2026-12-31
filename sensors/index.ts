import type { Module } from '../../types'
import adcDac from './adc-dac'
import digitalFilters from './digital-filters'
import encodersFusion from './encoders-fusion'
import fourier from './fourier'
import sensorTypes from './sensor-types'
import signalConditioning from './signal-conditioning'

export default {
  id: 'sensors',
  title: 'Sensors and signals',
  requires: ['analog', 'embedded'],
  why: 'A machine can only control what it can measure. This module takes you from a physical quantity to a number in firmware that you can trust, with its error written next to it.',
  lessons: [sensorTypes, signalConditioning, adcDac, fourier, digitalFilters, encodersFusion],
  project: {
    title: 'A kitchen scale with a known error',
    brief: 'Build a digital scale from a load cell, calibrate it, filter it, and measure how good it really is. The scale is easy; the error report is the real work.',
    parts: [
      '5 kg bar load cell (4 wires, about 1 to 2 mV/V)',
      'HX711 load cell amplifier module (24-bit ADC)',
      'NTC thermistor 10 kΩ at 25 °C, B = 3950 K, and a 10 kΩ 1 % resistor',
      'Microcontroller board: STM32 Nucleo, ESP32 or Arduino Nano, powered from USB',
      '16x2 or OLED display (or use the serial monitor)',
      'Push button for tare',
      'Two stiff plates (wood or 3D print) and screws; the cell must be fixed at one end only',
      'Reference weights: calibration weights, or bottles of water weighed on a trusted scale with 1 g resolution (a measuring jug alone can be 20 g or more wrong)',
    ],
    steps: [
      'Calculate the full-load output of your cell at your supply voltage, and the weight of one HX711 step. Write both down before you wire anything.',
      'Mount the cell between the plates so that it bends freely. The arrow on its end shows the direction of the load.',
      'Read raw values with nothing on the scale. Record 200 samples and calculate the average and the peak-to-peak noise.',
      'Calibrate with two points: empty and about 2 kg of water. Store offset and slope.',
      'Add an EMA filter. Choose alpha from the settling time you want, then measure the settling time.',
      'Add tare, and the NTC so that every log line has weight and temperature.',
      'Test at 0, 0.5, 1, 2 and 3 kg, going up and then down. Plot the error at each point.',
      'Log the empty scale for 30 minutes with a temperature change (sun, or a warm lamp nearby). Plot drift against temperature.',
      'Write one page: range, resolution, repeatability, worst-case error, and what causes most of it.',
    ],
    done: [
      'Error at each of the five test loads is 3 g or less compared with your reference weights',
      'Noise with a constant 1 kg load is below 1 g peak-to-peak after filtering',
      'The display is within 1 g of its final value less than 2 s after a load is placed',
      'Ten placements of the same object agree within 2 g',
      'Your report states drift in g/°C from your own data and names the largest error source',
    ],
  },
  resources: [
    { title: 'The Scientist and Engineer\'s Guide to Digital Signal Processing', by: 'Steven W. Smith', url: 'https://www.dspguide.com/', use: 'Free book in plain language. Chapters 3, 8, 9, 14 and 15 match this module.' },
    { title: 'Think DSP', by: 'Allen B. Downey', url: 'https://greenteapress.com/wp/think-dsp/', use: 'Free book that teaches spectra and filters with short Python programs.' },
    { title: 'Biquad calculator', by: 'Nigel Redmon, EarLevel Engineering', url: 'https://www.earlevel.com/main/2021/09/02/biquad-calculator-v3/', use: 'Choose a filter type, sampling rate and cutoff, see the curve and copy the coefficients. Careful: here the a values belong to the inputs and the b values to the old outputs, the other way round from this course.' },
    { title: 'NTCLE100 thermistor datasheet', by: 'Vishay', url: 'https://www.vishay.com/docs/29049/ntcle100.pdf', use: 'Practise on a real NTC datasheet: find B, tolerance and dissipation factor.' },
    { title: 'HX711 datasheet', by: 'Avia Semiconductor', url: 'https://cdn.sparkfun.com/datasheets/Sensors/ForceFlex/hx711_english.pdf', use: 'Gain, data rate and timing for the project.' },
  ],
} satisfies Module

import type { Module } from '../../types'
import activeFilters from './active-filters'
import comparators from './comparators'
import instrumentationNoise from './instrumentation-noise'
import opampCircuits from './opamp-circuits'
import opampIdeal from './opamp-ideal'
import opampReal from './opamp-real'
import oscillators from './oscillators'

export default {
  id: 'analog',
  title: 'Op-amps and analog design',
  requires: ['semis'],
  why: 'Sensors speak in millivolts, and the real world is noisy. Analog design is what turns their signals into something a microcontroller can trust, and it is the skill that employers find hardest to hire.',
  lessons: [opampIdeal, opampCircuits, opampReal, comparators, activeFilters, instrumentationNoise, oscillators],
  project: {
    title: 'Clap alarm: microphone to clean logic pulse',
    brief: 'Build a complete analog signal chain on 5 V. A microphone signal is amplified, filtered, measured, compared and stretched into one clean 2 second pulse per clap. Every block comes from a lesson of this module.',
    parts: [
      'Electret microphone capsule, 2.2 kΩ bias resistor, 1 kΩ and 100 µF to filter its supply',
      'MCP6002 (amplifier and filter), LM393 (comparator), NE555 (pulse)',
      'Bias and gain: 2 × 10 kΩ, 100 kΩ, 1 kΩ, 100 kΩ, 1 µF, 2 × 10 µF',
      'Filter: 2 × 6.8 kΩ, 10 nF, 4.7 nF (film or C0G)',
      'Level detector: 1N4148, 220 kΩ, 1 µF',
      'Comparator: 10 kΩ potentiometer, 100 kΩ, 4.7 kΩ',
      'Pulse: 180 kΩ, 10 µF, 10 nF, 330 Ω, LED',
      '100 nF for each chip, a 5 V supply, a breadboard, an oscilloscope',
    ],
    steps: [
      'Make a 2.5 V reference with two 10 kΩ resistors and 10 µF. Filter the microphone supply: 1 kΩ from 5 V to a 100 µF capacitor to ground. Bias the microphone from that capacitor through 2.2 kΩ. Without this filter, the supply step of the LED can trigger the alarm again.',
      'First op-amp: couple the microphone through 1 µF to the + input, which also gets 2.5 V through 100 kΩ. Use 100 kΩ from output to − input, and 1 kΩ in series with 10 µF from − input to ground. The gain is 101 for sound and 1 for DC.',
      'Before you build, check the bandwidth: 1 MHz / 101. Is it enough for a 3.4 kHz filter?',
      'Second op-amp: a gain-1 Sallen-Key low-pass with 6.8 kΩ, 6.8 kΩ, 10 nF to the output and 4.7 nF to ground. Calculate its cutoff and Q.',
      'Level detector: 1N4148 from the filter output (anode) to 1 µF and 220 kΩ in parallel to ground.',
      'Comparator: the level goes to the − input, the potentiometer (across 5 V) to the + input. Add 100 kΩ from output to + input and a 4.7 kΩ pull-up to 5 V. In a quiet room the level rests near 2 V. Set the threshold about 0.5 V above it, and below 3 V to stay in the input range of the LM393.',
      'Connect the comparator output to pin 2 of a monostable 555: pins 4 and 8 to 5 V, pin 1 to ground, 180 kΩ from 5 V to pins 6 and 7, 10 µF from there to ground, 10 nF from pin 5 to ground. Pin 3 drives the LED through 330 Ω.',
      'Test each block alone before you connect the next one. Write down measured and calculated values side by side.',
    ],
    done: [
      'Both op-amp outputs rest between 2.3 V and 2.7 V in a quiet room.',
      'The gain of the first stage at 1 kHz is 101 within ±10 %. Feed in about 5 mV through a divider to measure it.',
      'The filter is 3 dB down between 3.0 and 3.8 kHz, and at least 17 dB down at 10 kHz, compared with 500 Hz.',
      'The comparator shows a hysteresis between 50 and 200 mV and gives one edge per clap on the oscilloscope.',
      'The LED stays on for 1.6 to 2.4 s after a clap.',
      'Ten claps from 2 m give ten pulses. Normal talking at 2 m gives none.',
    ],
  },
  resources: [
    { title: 'Op Amps for Everyone', by: 'Ron Mancini, Texas Instruments (hosted by MIT)', url: 'https://web.mit.edu/6.101/www/reference/op_amps_everyone.pdf', use: 'Free book. The main reference for this module, from ideal circuits to stability and filters.' },
    { title: 'TI Precision Labs: Op amps', by: 'Texas Instruments', url: 'https://www.ti.com/video/series/precision-labs/ti-precision-labs-op-amps.html', use: 'Free video course. Go here for more depth on offset, noise, stability and input limits.' },
    { title: 'Active Low-Pass Filter Design (SLOA049)', by: 'Jim Karki, Texas Instruments', url: 'https://www.ti.com/lit/an/sloa049/sloa049.pdf', use: 'Filter tables and formulas for Sallen-Key and multiple feedback filters.' },
    { title: 'Comparator with Hysteresis Reference Design (TIDU020)', by: 'Art Kay and Timothy Claycomb, Texas Instruments', url: 'https://www.ti.com/lit/ug/tidu020a/tidu020a.pdf', use: 'A complete worked design with theory, simulation and measurements.' },
    { title: 'Filter Design Tool', by: 'Analog Devices', url: 'https://tools.analog.com/en/filterwizard/', use: 'Free online tool. Design your filter by hand first, then compare.' },
  ],
} satisfies Module

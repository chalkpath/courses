import type { Module } from '../../types'
import cad from './cad'
import dynamics from './dynamics'
import gearsMechanisms from './gears-mechanisms'
import manufacturing from './manufacturing'
import materialsStress from './materials-stress'
import statics from './statics'

export default {
  id: 'mech',
  title: 'Mechanics',
  requires: ['math2'],
  why: 'Your circuits will sit in, move and measure mechanical things. This module gives you the mechanics to size them, draw them, have them made, and speak with mechanical engineers as an equal.',
  lessons: [statics, dynamics, materialsStress, gearsMechanisms, cad, manufacturing],
  project: {
    title: 'A geared winch that lifts 1 kg',
    brief: 'Design, model, make and test a small hand-cranked winch with a 4:1 gear pair. You predict every number first and then measure it. In the next module you can replace the crank with a motor.',
    parts: [
      'FreeCAD or Onshape',
      'Gears, module 1.5 mm: 18 and 72 teeth, 10 mm wide (print them, or have them cut from 6 mm acrylic)',
      'Two side plates, 6 mm thick (print, plywood or acrylic)',
      '8 mm steel rod, about 300 mm, cut into two shafts',
      'Four 608-2RS ball bearings (8 × 22 × 7 mm)',
      'Drum, 20 mm diameter, and a crank with a 50 mm arm',
      '1 mm cord, M4 screws and nuts, four spacers',
      '1 kg load (a 1 L water bottle), luggage or kitchen scale, caliper, clamp',
    ],
    steps: [
      'Draw the free-body diagram of the drum shaft with the 1 kg load. Calculate the torque on it and the forces on both bearings.',
      'Calculate the torque and the hand force at the crank for a gear efficiency of 0.9.',
      'Calculate the shaft distance (67.5 mm) and the number of crank turns needed to lift 300 mm.',
      'Model the parts from named values: module, tooth numbers, plate thickness, bearing size. Assemble them and check that nothing collides.',
      'Check the thickness of the plate where it is clamped: bending stress with a safety factor of 4, and movement under load.',
      'Print a small test piece first: one bearing seat and one shaft hole. Correct the clearances.',
      'Make the parts and assemble. Clamp the winch to a table edge. Keep hands and feet out from under the load.',
      'Measure crank turns, crank force and deflection, and compare them with your predictions.',
      'Make a drawing of the side plate, with the tolerance of the bearing seats and of the shaft distance.',
    ],
    done: [
      'Four crank turns give exactly one drum turn, with no skipped tooth under load',
      'The winch lifts 1 kg by 300 mm; the number of crank turns is within 5 % of your calculation (about 18 with the 1 mm cord)',
      'Measured crank force at 50 mm is below 0.7 N plus the force needed without load',
      'The loaded side plate moves less than 0.5 mm at the drum shaft',
      'Changing the plate thickness from 6 to 8 mm in the model rebuilds everything without errors',
      'A person who has not seen the part can list its critical dimensions from your drawing alone',
    ],
  },
  resources: [
    { title: 'Engineering Statics: Open and Interactive', by: 'Daniel Baker and William Haynes', url: 'https://engineeringstatics.org/', use: 'Free textbook with interactive diagrams for forces, moments and equilibrium.' },
    { title: 'Mechanics Map', by: 'Jacob Moore and contributors', url: 'https://mechanicsmap.org/', use: 'Free text, short videos and worked problems for statics and dynamics.' },
    { title: 'Gears', by: 'Bartosz Ciechanowski', url: 'https://ciechanow.ski/gears/', use: 'Interactive explanation of why gear teeth have their shape.' },
    { title: 'How to design parts for CNC machining', by: 'Hubs (Protolabs Network)', url: 'https://www.hubs.com/knowledge-base/how-design-parts-cnc-machining/', use: 'Design rules with numbers. The same site has guides for 3D printing and sheet metal.' },
    { title: 'Elements of Mechanical Design (2.72)', by: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/2-72-elements-of-mechanical-design-spring-2009/', use: 'Lecture notes on shafts, bearings and screws when you want more depth.' },
  ],
} satisfies Module

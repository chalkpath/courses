import type { Manifest } from '../types'
import channels from './channels'
import professor from './professor.md?raw'

/** The graduation. Each course is a folder here with the same name. The version comes from package.json. */
export default {
  id: 'mechatronics',
  title: 'Electronics and mechatronics',
  description: 'From zero to a working circuit designer, with the breadth of a mechatronics engineer: electronics, firmware, power, boards, mechanics, motors, control and robotics.',
  authors: ['Jamillo Santos'],
  subject: { name: 'electronics and mechatronics', professor },
  channels,
  stages: [
    {
      title: 'Foundations',
      outcome: 'You can analyse any resistor, capacitor and inductor circuit on paper and confirm it on a bench.',
      courses: ['math1', 'dc', 'bench', 'math2', 'ac'],
    },
    {
      title: 'Circuit design',
      outcome: 'You can design, lay out, order and bring up a board with analog, digital, power and firmware on it.',
      courses: ['semis', 'analog', 'digital', 'embedded', 'power', 'pcb'],
    },
    {
      title: 'Mechatronics',
      outcome: 'You can make a machine move: sense it, size its motors and mechanics, and close the loop.',
      courses: ['sensors', 'mech', 'motors', 'control', 'robotics'],
    },
    {
      title: 'Professional practice',
      outcome: 'You can take a product from requirements to a tested, documented design, and show it to an employer.',
      courses: ['pro'],
    },
  ],
} satisfies Omit<Manifest, 'format' | 'version'>

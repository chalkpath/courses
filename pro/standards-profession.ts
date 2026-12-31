import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'standards-profession',
  title: 'Standards, documentation and the profession',
  goal: 'After this you can name the rules a product must meet in Brazil, Europe and the USA, keep documents under control, and describe legally what you may call yourself and sign.',
  videos: [
    { id: 'A3jngDXShWE', focus: 'What IEC standards are, and when a voluntary standard becomes a practical duty.' },
    { id: 'weI2_qVxums', focus: 'An overview of the certifications an electronic product may need: FCC, CE, UL and others.' },
    { id: 'djs7Jza62ng', focus: 'The quality classes that IPC uses for electronic assemblies, with examples.' },
    { id: 'CTPb7etzOmA', optional: true, focus: 'A long and practical interview about FCC and CE: modules, self-declaration, documents and costs.' },
    { id: 'afp4ES0_lYk', optional: true, focus: 'In Portuguese: the roles of engineer and technician in Brazil, seen from electrical installations (2021).' },
  ],
  notes: r`A **standard** is an agreed method or limit. A **regulation** is law. Regulations often point to standards.

| Mark | In outline |
|---|---|
| **ANATEL** (Brazil) | Homologation before sale or use of telecom products, including Wi-Fi and Bluetooth |
| **INMETRO** (Brazil) | Compulsory certification for *listed* products, such as plugs and many household appliances |
| **CE** (EU) | The manufacturer assesses, documents and declares conformity; some products need a notified body |
| **FCC** (USA) | Transmitters: certification. Most other digital devices: supplier's declaration (SDoC) |

### The profession in Brazil (checked December 2026)
- **Engineer:** the title is reserved. It needs a recognised engineering degree *and* registration with the regional council, CREA ([Lei 5.194/1966](https://www.planalto.gov.br/ccivil_03/leis/l5194.htm), arts. 2, 3 and 55; [Confea](https://www.confea.org.br/)). Contracts for engineering services need an [ART](https://www.planalto.gov.br/ccivil_03/leis/l6496.htm), a record of who is responsible.
- **Industrial technician** (*técnico*): a technical course diploma and registration with [CFT](https://www.cft.org.br/)/CRT ([Lei 13.639/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13639.htm)). May take responsibility for projects *compatible with the training* ([Decreto 90.922/1985](https://www.planalto.gov.br/ccivil_03/decreto/antigos/d90922.htm)) and signs a TRT.
- **Without registration:** people do work as PCB designers or assistants in companies where a registered professional is responsible. Do not use a reserved title or sign as responsible. Before you sell design services, ask the CREA or CRT of your state.

Rules differ by country. This is a summary, not legal advice.

**Documents:** every file has a number, a revision and a date. A released revision never changes. A correction becomes a new revision.`,
  exercises: [
    {
      id: 'title-engineer', kind: 'choice',
      prompt: 'After this course you design boards well, but you have no degree. You live in Brazil and write your online profile. Which headline is correct?',
      options: [
        { text: '"PCB and embedded hardware designer", with links to your boards', correct: true, why: 'It describes what you do and shows proof. It uses no reserved title.' },
        { text: '"Electronics engineer", because you do the work of an engineer', why: 'Lei 5.194 reserves the title for people with a recognised degree, and the profession may be practised only after registration with CREA. Skill does not replace either of them.' },
        { text: '"Self-taught electronics engineer", since this is honest', why: 'The added words do not free the reserved word. The title still needs the degree and the registration.' },
        { text: '"Technician registered with CFT", as you passed this course', why: 'Registration with CFT needs a diploma from a technical course at a recognised school. An online course does not give one.' },
      ],
    },
    {
      id: 'technician-route', kind: 'choice',
      prompt: 'A friend has a diploma as *técnico em eletrônica* from a recognised school in Brazil. She wants to be formally responsible for small electronic projects. Which route is right?',
      options: [
        { text: 'Register with CFT/CRT, and sign a TRT for work within her training', correct: true, why: 'Lei 13.639/2018 gave industrial technicians their own councils. Decreto 90.922/1985 lets them take responsibility for projects compatible with their training, and the TRT records it.' },
        { text: 'Register with CREA as an engineer, after five years of practice', why: 'Years of practice do not turn into the title. CREA registers engineers on the basis of an engineering degree.' },
        { text: 'Sign an ART, because every project needs an ART and nothing else', why: 'The ART belongs to the Confea/CREA system. For technicians the matching document is the TRT.' },
        { text: 'Nothing: a diploma alone lets her sign any electronic project', why: 'The decree says that technicians may practise only after registration, and within the limits of their training.' },
      ],
    },
    {
      id: 'marks-match', kind: 'match',
      prompt: 'Match each situation to what it needs.',
      pairs: [
        ['A Bluetooth speaker will be sold in São Paulo', 'ANATEL homologation'],
        ['A new mains plug will be sold in Brazil', 'INMETRO certification'],
        ['A USB data logger without radio will be sold in Germany', 'CE marking based on your own technical file'],
        ['A USB data logger without radio will be sold in the USA', 'FCC supplier\'s declaration (SDoC)'],
        ['A Wi-Fi transmitter of your own design will be sold in the USA', 'FCC certification'],
      ],
      why: 'The radio is the great divider: an intentional transmitter normally needs approval by a third party. A digital device without radio can often follow a declaration route, but it must still pass the tests.',
    },
    {
      id: 'marks-table', kind: 'grid', look: 'table',
      prompt: r`Fill in a decision table for a **battery-powered electronic product**. It has no cable connection to a telecom network, and it is not a phone accessory. RADIO = 1 means that it has Wi-Fi or Bluetooth. BR = 1 means that it is sold in Brazil, EU = 1 that it is sold in the EU. In the EU, a radio product follows the Radio Equipment Directive (RED), and a product without radio follows the EMC Directive.`,
      rows: [
        { label: 'RADIO', given: '00001111' }, { label: 'BR', given: '00110011' }, { label: 'EU', given: '01010101' },
        { label: 'ANATEL', answer: '00000011' }, { label: 'CE mark', answer: '01010101' }, { label: 'RED', answer: '00000101' }, { label: 'EMC Dir.', answer: '01010000' },
      ],
      hint: 'The CE mark does not depend on the radio. The rule behind it does.',
      why: 'ANATEL needs a radio **and** Brazil. The CE mark is needed for every such product in the EU, and the radio only decides which directive stands behind it. The RED contains the EMC and safety demands itself, so the EMC Directive does not apply on top. The table is a first filter: a product with a mains plug, or a toy, or a medical device has more rows. INMETRO has no row, because it depends on a list of products and not on the radio. Always check that list: it also has battery products, such as robot vacuum cleaners.',
    },
    {
      id: 'wifi-thermostat', kind: 'choice',
      prompt: 'You design a Wi-Fi thermostat for the Brazilian market. The Wi-Fi module on it is already homologated by ANATEL. What do you do next?',
      options: [
        { text: 'Ask a designated certification body what the final product still needs', correct: true, why: 'A homologated module helps, but the product with the module inside has its own duties. Also check the INMETRO lists for a mains-connected product. Asking early costs little. Asking after production costs a redesign.' },
        { text: 'Nothing: the homologation of the module covers all products with it', why: 'The homologation belongs to its holder and to the tested product. Your antenna position, enclosure and supply are different.' },
        { text: 'Put the ANATEL number of the module on your label and start selling', why: 'The code belongs to its holder and cannot stand for your product. The sentence "Incorpora produto homologado pela Anatel sob número ..." is for products that need no homologation themselves, and you must first find out if yours is one.' },
        { text: 'Obtain the CE marking, which Brazil accepts instead of ANATEL', why: 'CE is a European declaration. Test reports can sometimes be useful, but the mark does not replace homologation in Brazil.' },
      ],
    },
    {
      id: 'ce-steps', kind: 'order',
      prompt: 'Put the way to a CE marking for a simple product in order.',
      steps: [
        'Find out which EU directives and regulations apply to the product',
        'Choose the harmonised standards and make a risk assessment',
        'Test the product, and involve a notified body if the rules ask for it',
        'Complete the technical documentation with design, risks and results',
        'Sign the EU declaration of conformity',
        'Put the CE marking on the product and start selling',
      ],
      why: 'The mark comes last, because it stands for everything before it. By signing, the manufacturer takes the full legal responsibility. As a general rule the documentation is kept for 10 years.',
    },
    {
      id: 'revision-control', kind: 'choice',
      prompt: 'Revision B of a board is in production. You find that R14 should be 4.7 kΩ and not 47 kΩ. What do you do with the documents?',
      options: [
        { text: 'Write a change note, release revision C, and list which units have it', correct: true, why: 'Everybody can see what changed, why, and in which serial numbers. In two years a repair technician will need exactly this.' },
        { text: 'Correct the value in the revision B files, since it is only one part', why: 'Then two different boards exist with the name "revision B", and nobody can know which one is on the table.' },
        { text: 'Tell the assembly company by phone, and update the files next year', why: 'The next order will use the old files and repeat the error. The knowledge exists only in a phone call.' },
        { text: 'Keep the files, and add the correct value in a comment in the firmware', why: 'The firmware is not where the assembly company or the buyer looks. The BOM must be right.' },
      ],
    },
    {
      id: 'compliance-plan', kind: 'build',
      prompt: 'Write a one-page compliance and documentation plan for your capstone controller, as if you wanted to sell it in Brazil and in the EU. (You are practising. Do not sell it.)',
      steps: [
        'Describe the product in three lines: supply voltage, radio or no radio, who uses it and where.',
        'For ANATEL and INMETRO, open the official pages. Write "applies", "does not apply" or "must ask", with the link and the date.',
        'For the EU, do the same with the EMC, RoHS, Low Voltage, Radio Equipment and Machinery rules.',
        'List the documents you already have and those that are missing: schematic, BOM, risk assessment, test reports, manual.',
        'Give each document a number and a revision. Create a release folder "Rev A" and make it read-only.',
        'Write one sentence about who is technically responsible, and with which registration.',
      ],
      checks: [
        {
          ask: 'What did you write for the EU rules on EMC and RoHS?', options: [
            { text: 'Both apply', correct: true, why: 'It is an electronic product with switching power stages, and RoHS limits substances in nearly all electronic equipment.' },
            { text: 'Neither applies, because it is only 12 V', why: 'EMC and RoHS have no lower voltage limit. The Low Voltage Directive has one.' },
            { text: 'Only RoHS applies, because it has no radio', why: 'The EMC Directive is exactly for products without radio. PWM edges make noise too.' },
          ],
        },
        {
          ask: 'And for the Low Voltage Directive?', options: [
            { text: 'It does not apply, because it starts at 75 V DC', correct: true, why: 'Its range is 50 to 1000 V AC and 75 to 1500 V DC. The product must still be safe under the general rules.' },
            { text: 'It applies, because 12 V is a low voltage', why: 'The name is misleading. "Low voltage" here means 75 V to 1500 V DC.' },
            { text: 'It applies, because the supply is connected to the mains', why: 'The certified supply has its own declaration. Your board starts at its 12 V output.' },
          ],
        },
        { ask: 'How many of your answers have a link to an official page and a date?', unit: '', min: 5, max: 100, low: 'An answer without a source cannot be checked next year. Add the link and the date to each one: ANATEL, INMETRO and the EU rules.', high: 'Check the number.' },
      ],
      expect: 'For a 12 V controller without radio, the likely result is: ANATEL does not apply. INMETRO: must check the list. EU: EMC and RoHS apply. The Low Voltage Directive starts at 75 V DC, so it does not apply. The Machinery rules may apply to the complete machine that contains your board. If you add Wi-Fi, ANATEL and the Radio Equipment Directive become the main topics. The last sentence is honest if it says "none yet". Each "must ask" needs a name and an address to ask. If all your answers are "does not apply", read the list again.',
    },
  ],
} satisfies Lesson

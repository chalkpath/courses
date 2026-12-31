import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

export default {
  id: 'stm32',
  title: 'STM32: toolchain, clocks and debugging',
  goal: 'After this you can create an STM32 project, set its clocks, and use a debugger to find a fault instead of guessing.',
  videos: [
    { id: 'rLtWj2y9niM', focus: 'A first project with CubeMX and CubeIDE, from pin setup to a blinking LED.' },
    { id: 'CUgPXt4JE_c', focus: 'How the clock sources, the PLL and the bus dividers fit together.' },
    { id: 'wgoxaknslw8', focus: 'Breakpoints, stepping, and watching variables and registers while the chip is stopped.' },
    { id: 'Hffw-m9fuxc', optional: true, focus: 'Registers and the HAL library side by side, then a blink on two boards.' },
    { id: 'txnViYePocg', optional: true, focus: 'What the generated code does, and how HAL and bare-metal code compare.' },
  ],
  notes: `Arduino hides the chip. In industry you usually work with the vendor tools and see everything. A good first board is a **Nucleo**: an STM32 with a built-in programmer and debugger, the ST-LINK.

### Toolchain
- **STM32CubeMX**: choose pins, peripherals and clocks; it generates start code.
- **STM32CubeIDE**: edit, compile, load, debug.
- **HAL**: ST's C library, for example \`HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5)\`.

Write your code only between \`/* USER CODE BEGIN */\` and \`/* USER CODE END */\`. Everything else is replaced when you generate again.

### Clock tree
A source (internal **HSI** or crystal **HSE**) goes through a **PLL**, which multiplies it, and then to buses that divide it. In many STM32F4 chips:

$$f_{sys} = \\frac{f_{in}}{M} \\cdot \\frac{N}{P}$$

$M$, $N$ and $P$ are whole numbers set in registers. Use a crystal when timing must be exact (USB, CAN, long UART messages).

If a bus divider is not 1, the timers on that bus run at **twice** the bus clock.

### Atomic pin writes
\`GPIOA->BSRR = 1u << 5\` sets PA5. \`1u << (5 + 16)\` clears it. It is one write, so an interrupt cannot disturb it.

### Debugging
SWD needs SWDIO, SWCLK and ground. Set a breakpoint, look at the variables, look at the peripheral registers, and compare with the reference manual.

### Common mistake
Changing code at random. First find the last line that did what you expected.`,
  exercises: [
    {
      id: 'first-project',
      kind: 'order',
      prompt: 'Put the steps for a first blinking LED on a Nucleo board in order.',
      steps: [
        'Select the exact board or chip in CubeMX',
        'Set the LED pin as an output and check the clock settings',
        'Generate the code and open the project in CubeIDE',
        'Write the toggle and the delay between the USER CODE marks',
        'Build, and load the program through the ST-LINK',
        'Set a breakpoint on the toggle line and step over it',
      ],
      why: 'CubeMX must know the chip before it can offer pins. Code written before the USER CODE marks exist, or outside them, is lost at the next generation. The breakpoint at the end proves that the debugger works before you need it for a real fault.',
    },
    numeric({
      id: 'pll-output',
      vars: { m: [4, 8], n: [100, 120, 180], p: [2, 4] },
      prompt: (v) => `An STM32F446 uses an 8 MHz source. The PLL is set to M = ${v.m}, N = ${v.n}, P = ${v.p}. What is the system clock?`,
      reps: 3,
      hint: 'Divide by M first, then multiply, then divide by P.',
      answer: (v) => ((8e6 / v.m) * v.n) / v.p,
      unit: 'Hz',
      solution: (v) => `8 MHz / ${v.m} = ${si(8e6 / v.m, 'Hz')} enters the PLL. × ${v.n} = ${si((8e6 / v.m) * v.n, 'Hz')} inside it. / ${v.p} = **${si(((8e6 / v.m) * v.n) / v.p, 'Hz')}**. The limit for this chip is 180 MHz, and fast clocks also need more flash wait states. CubeMX sets those for you.`,
    }),
    {
      id: 'code-disappears',
      kind: 'choice',
      prompt: 'You added a function call inside the main loop and it worked. A colleague then switched on a UART in CubeMX and generated the code again. Your function call is gone. How do you prevent this?',
      options: [
        { text: 'Write it between USER CODE BEGIN and USER CODE END', correct: true, why: 'The generator keeps only the text between these marks and writes everything else again. Version control such as git would also have shown the loss at once.' },
        { text: 'Configure the UART by hand and never use CubeMX again', why: 'This works, but it gives up the tool for one small rule. The marks exist so that you can generate at any time.' },
        { text: 'Mark the file main.c as read-only before you generate', why: 'Then the generator fails or leaves out the UART code, and the project is only half updated.' },
        { text: 'Put the call before the main loop, next to the other init code', why: 'The position in the program is not what protects it. Outside the marks it is deleted there too, and it would run only once.' },
      ],
    },
    {
      id: 'find-n',
      kind: 'code',
      prompt: `CubeMX finds the PLL numbers for you. Write the core of that search. \`pll_n(source, m, p, wanted)\` returns the N that gives exactly the wanted system clock, all in hertz.

Return 0 if there is no such whole number, or if the frequency inside the PLL (after the multiplication) is outside 100 MHz to 432 MHz. \`source / m\` is always a whole number.`,
      starter: `uint16_t pll_n(uint32_t source, uint8_t m, uint8_t p, uint32_t wanted) {
  return wanted / source * m * p;
}
`,
      tests: [
        { text: '180 MHz from 8 MHz.', call: 'pll_n(8000000, 8, 2, 180000000)', expect: 360 },
        { text: '84 MHz from 8 MHz.', call: 'pll_n(8000000, 4, 4, 84000000)', expect: 168 },
        { text: '168 MHz from 25 MHz.', call: 'pll_n(25000000, 25, 2, 168000000)', expect: 336 },
        { text: '40 MHz needs only 80 MHz inside the PLL: too slow.', call: 'pll_n(8000000, 8, 2, 40000000)', expect: 0 },
        { text: '120 MHz with P = 4 needs 480 MHz inside the PLL: too fast.', call: 'pll_n(8000000, 8, 4, 120000000)', expect: 0 },
        { text: '83.5 MHz does not give a whole N here.', call: 'pll_n(8000000, 4, 2, 83500000)', expect: 0 },
      ],
      solution: `uint16_t pll_n(uint32_t source, uint8_t m, uint8_t p, uint32_t wanted) {
  uint32_t in = source / m;
  uint32_t inside = wanted * p;
  if (inside < 100000000 || inside > 432000000) return 0;
  if (inside % in != 0) return 0;
  return inside / in;
}
`,
      hint: 'Work backwards from the wanted clock: what is the frequency before the division by P? And what goes into the PLL?',
      why: 'The starter divided first and lost the fraction: 180 / 8 became 22. Going backwards keeps all numbers whole. `%` tells you if a division has a rest. The limits inside the PLL are the part that people forget: with 80 MHz it may work on your desk and fail in the cold.',
    },
    numeric({
      id: 'which-crystal',
      vars: { x: [8, 12, 16], b: [4800, 9600, 19200] },
      prompt: (v) => `The terminal shows only wrong characters. The project was made for a board with a 25 MHz crystal, and the code asks for ${v.b} baud. You measure one bit on the TX pin: ${si(25 / (v.x * v.b), 's', 4)}. All clocks in the chip come from the crystal. Which crystal is really on the board?`,
      hint: 'How long should one bit be? Compare it with what you measured.',
      answer: (v) => v.x * 1e6,
      unit: 'Hz',
      solution: (v) => `One bit at ${v.b} baud should last ${si(1 / v.b, 's', 4)}. It is ${Number((25 / v.x).toPrecision(4))} times longer, so everything in the chip runs ${Number((25 / v.x).toPrecision(4))} times slower than the code believes: 25 MHz / ${Number((25 / v.x).toPrecision(4))} = **${v.x} MHz**. Correct the crystal value in CubeMX. One measurement on a pin is faster than an hour of reading code.`,
    }),
    {
      id: 'chip-does-not-start',
      kind: 'fault',
      prompt: 'Your own first STM32 board does not run its program. For a normal start NRST (left) must be high, so that the chip is not in reset, and BOOT0 (middle) must be low, so that it starts from its flash and not from the loader in its ROM. The chip has a weak pull-up of its own on NRST, drawn next to R1. JP1 is a jumper that should be open. D1 shows that the supply is there. Find the fault.',
      parts: [
        { t: 'VCC', id: 'VDD', at: [0, 0], value: 3.3 }, { t: 'W', a: [0, 0], b: [14, 0] },
        { t: 'R', id: 'R1', a: [0, 0], b: [0, 3], value: 10e3 }, { t: 'SW', id: 'S1', a: [0, 3], b: [0, 6], label: 'S1 Reset' }, { t: 'R', a: [3, 0], b: [3, 3], value: 40e3, label: 'in the chip' }, { t: 'GND', at: [0, 6] }, { t: 'W', a: [0, 3], b: [3, 3] }, { t: 'TERM', at: [3, 3], label: 'NRST' },
        { t: 'SW', id: 'JP1', a: [7, 0], b: [7, 3] }, { t: 'R', id: 'R2', a: [7, 3], b: [7, 6], value: 10e3 }, { t: 'GND', at: [7, 6] }, { t: 'W', a: [7, 3], b: [10, 3] }, { t: 'TERM', at: [10, 3], label: 'BOOT0' },
        { t: 'R', a: [14, 0], b: [14, 3], value: 680, label: '680 Ω' }, { t: 'LED', id: 'D1', a: [14, 3], b: [14, 6], value: 2 }, { t: 'GND', at: [14, 6] },
      ],
      faults: [
        { id: 'S1', how: 'short', why: 'NRST is at 0 V, so the chip stays in reset for ever. The two pull-ups cannot lift it, because S1 connects it to ground: the button is stuck, is turned by 90 degrees, or has a solder bridge. If only R1 were missing, the pull-up in the chip would still hold NRST high.' },
        { id: 'JP1', how: 'short', why: 'BOOT0 is at 3.3 V: the chip starts its built-in loader and waits for a new program over UART or USB. Your program is in the flash and never runs. Look for a solder bridge on the jumper.' },
        { id: 'VDD', how: 'open', why: 'There is no 3.3 V anywhere, so the search goes on at the regulator.' },
        { id: 'D1', how: 'short', why: 'The LED is dark because it is shorted, but NRST and BOOT0 have the right levels. The chip can start: here the fault that you see is not the fault that stops the program. Look at the program next.' },
      ],
      hint: 'Check in the order in which the chip needs things: supply, reset, boot pin.',
    },
    {
      id: 'bsrr-line',
      kind: 'choice',
      prompt: `In \`BSRR\`, bits 0 to 15 set the pins 0 to 15, bits 16 to 31 reset the pins 0 to 15, and writing 0 does nothing. What does this line do?

\`\`\`c
GPIOA->BSRR = (1u << 21) | (1u << 3);
\`\`\``,
      options: [
        { text: 'PA5 goes low and PA3 goes high, the others stay', correct: true, why: '21 − 16 = 5, so bit 21 resets PA5. Bit 3 sets PA3. Zeros have no effect, so `=` is safe here and no `|=` is needed.' },
        { text: 'PA5 goes low, PA3 goes high, and the others go low', why: 'That would be true for a plain write to `ODR`. In `BSRR` a 0 means "no change".' },
        { text: 'PA21 and PA3 go high, and the others stay', why: 'A port has only 16 pins. The upper half of the register is for resetting pins 0 to 15.' },
        { text: 'PA5 and PA3 go low, and the others stay', why: 'Bit 3 is in the lower half of the register, and that half sets pins.' },
      ],
    },
    {
      id: 'atomic-write',
      kind: 'code',
      prompt: 'An interrupt changes other pins of the same port, and now and then one of its changes is lost. The reason is the `|=` and `&=` in this function: they read and write in separate steps. Write it with **one** write to `BSRR`. Bits 0 to 15 set a pin, bits 16 to 31 reset a pin. Use `1UL`, because `int` has 16 bits on this page.',
      prelude: `
typedef struct { uint32_t ODR, BSRR; } GPIO_TypeDef;
GPIO_TypeDef gpioa;
`,
      starter: `void write_pin(GPIO_TypeDef *port, uint8_t pin, bool on) {
  if (on) port->ODR |= (1UL << pin);
  else    port->ODR &= ~(1UL << pin);
}
`,
      tests: [
        { text: 'Pin 5 on.', setup: 'write_pin(&gpioa, 5, true);', call: 'gpioa.BSRR', expect: 0x20 },
        { text: 'Pin 5 off.', setup: 'write_pin(&gpioa, 5, false);', call: 'gpioa.BSRR', expect: 0x200000 },
        { text: 'Pin 15 off.', setup: 'write_pin(&gpioa, 15, false);', call: 'gpioa.BSRR', expect: 0x80000000 },
        { text: 'It writes only what it was asked, not old bits.', setup: 'write_pin(&gpioa, 0, true);\nwrite_pin(&gpioa, 1, true);', call: 'gpioa.BSRR', expect: 2 },
      ],
      solution: `void write_pin(GPIO_TypeDef *port, uint8_t pin, bool on) {
  port->BSRR = on ? 1UL << pin : 1UL << (pin + 16);
}
`,
      hint: 'A 0 in `BSRR` changes nothing. So do you need to know the old value?',
      why: 'With `|=` the processor reads ODR, changes the copy and writes it back. If the interrupt changes another pin in between, the old copy overwrites it. A single write cannot be interrupted. `HAL_GPIO_WritePin` does exactly this.',
    },
    numeric({
      id: 'timer-clock',
      vars: { h: [80e6, 84e6, 120e6, 160e6, 168e6, 180e6], pre: [4], f: [1e3, 10e3] },
      reps: 3,
      prompt: (v) => `The processor of an STM32F4 runs at ${si(v.h, 'Hz')}. The bus APB1 divides this by ${v.pre}. A timer on APB1 has PSC = 0 and must overflow at ${si(v.f, 'Hz')}. How many timer ticks are there in one period?`,
      hint: 'The timers do not run at the bus clock when the bus divider is not 1.',
      answer: (v) => (2 * v.h) / v.pre / v.f,
      unit: '',
      tolerance: 0.002,
      solution: (v) => {
        const n = (2 * v.h) / v.pre / v.f
        return `APB1 = ${si(v.h / v.pre, 'Hz')}. The divider is not 1, so the timer runs at twice that: ${si((2 * v.h) / v.pre, 'Hz')}. Divided by ${si(v.f, 'Hz')} this is **${n}** ticks. ${n > 65536 ? 'That is more than 65 536, so a 16-bit timer needs a prescaler, or you use a 32-bit timer (TIM2 or TIM5).' : `It fits in 16 bits: ARR = ${n - 1}.`} A timer that runs exactly twice too fast or too slow almost always means this factor was forgotten.`
      },
    }),
    {
      id: 'alternate-function',
      kind: 'code',
      prompt: `To give a pin to a timer or a UART you need two registers of its port. In \`MODER\` (2 bits per pin) the pin gets the value 10. In \`AFR\` (4 bits per pin) you write the number of the function: \`AFR[0]\` belongs to the pins 0 to 7, \`AFR[1]\` to the pins 8 to 15.

Write \`set_alternate\`. Other pins must keep their settings. Use \`UL\` behind constants.`,
      prelude: `
typedef struct { uint32_t MODER; uint32_t AFR[2]; } GPIO_TypeDef;
GPIO_TypeDef gpioa;
`,
      starter: `void set_alternate(GPIO_TypeDef *port, uint8_t pin, uint8_t af) {
}
`,
      tests: [
        { text: 'Pin 5, function 1: the mode.', setup: 'set_alternate(&gpioa, 5, 1);', call: 'gpioa.MODER', expect: 0x800 },
        { text: 'Pin 5, function 1: the number.', setup: 'set_alternate(&gpioa, 5, 1);', call: 'gpioa.AFR[0]', expect: 0x100000 },
        { text: 'Pin 9, function 7, goes into the second register.', setup: 'set_alternate(&gpioa, 9, 7);', call: 'gpioa.AFR[1]', expect: 0x70 },
        { text: 'An old number is replaced.', setup: 'gpioa.AFR[0] = 0xFFFFFFFF;\nset_alternate(&gpioa, 3, 7);', call: 'gpioa.AFR[0]', expect: 0xffff7fff },
        { text: 'An old mode is replaced.', setup: 'gpioa.MODER = 0xFFFFFFFF;\nset_alternate(&gpioa, 0, 7);', call: 'gpioa.MODER', expect: 0xfffffffe },
      ],
      solution: `void set_alternate(GPIO_TypeDef *port, uint8_t pin, uint8_t af) {
  uint8_t pos = 4 * (pin % 8);
  uint32_t old = port->AFR[pin / 8];
  port->AFR[pin / 8] = (old & ~(15UL << pos)) | ((uint32_t)af << pos);
  port->MODER = (port->MODER & ~(3UL << (2 * pin))) | (2UL << (2 * pin));
}
`,
      hint: '`pin / 8` chooses the register and `pin % 8` the place inside it. Clear each field before you write it.',
      why: 'The number of the function comes from the table "alternate function mapping" in the datasheet, not from the reference manual. The number is written before the mode, so the pin never belongs to a wrong peripheral. If a UART is silent although its settings are right, check these two registers first.',
    },
    {
      id: 'hal-delay-hangs',
      kind: 'choice',
      prompt: `The program stops for ever after a button press. You pause the debugger: it is inside \`HAL_Delay\`, called from this interrupt callback. \`HAL_Delay\` waits until a counter, increased by the SysTick interrupt, is high enough. Why does it never end?

\`\`\`c
void HAL_GPIO_EXTI_Callback(uint16_t pin) {
  HAL_Delay(20);          // debounce
  presses++;
}
\`\`\``,
      hint: 'Which code must run for the counter to change, and may it run now?',
      options: [
        { text: 'SysTick cannot interrupt this ISR, so the counter stands still', correct: true, why: 'An interrupt can stop another one only if its priority is higher. SysTick normally has the lowest. Save the time or set a flag in the ISR, and debounce in the main loop.' },
        { text: 'The button bounces, so the callback starts again and again', why: 'Each call would end after its delay if the counter moved. The debugger shows that the first delay never ends.' },
        { text: '`presses` is not volatile, so the loop condition never changes', why: 'The program hangs inside the delay function, before it reaches `presses`. That variable has no part in the waiting.' },
        { text: 'The system clock is wrong, so 20 ms becomes extremely long', why: 'A wrong clock makes delays longer by a factor of 2 or 10. It would hang in the same way outside the ISR too.' },
      ],
    },
    {
      id: 'callback-without-waiting',
      kind: 'code',
      prompt: 'Repair the callback of the last exercise. It must count one press for each group of bouncing edges and return at once: ignore every edge that comes less than 20 ms after the last **counted** press. `HAL_GetTick()` gives the time in milliseconds. In this simulation, `HAL_Delay` hangs inside an interrupt, as on the real chip.',
      prelude: `
uint32_t tick;
bool in_isr;
uint32_t HAL_GetTick(void) { return tick; }
void HAL_Delay(uint32_t ms) { uint32_t t = tick; while (tick - t < ms) { if (!in_isr) tick++; } }
void HAL_GPIO_EXTI_Callback(uint16_t pin);
void edge_at(uint32_t t) { tick = t; in_isr = true; HAL_GPIO_EXTI_Callback(1 << 13); in_isr = false; }
`,
      starter: `volatile int presses = 0;

void HAL_GPIO_EXTI_Callback(uint16_t pin) {
  HAL_Delay(20);          // debounce
  presses++;
}
`,
      tests: [
        { text: 'One edge.', setup: 'edge_at(100);', call: 'presses', expect: 1 },
        { text: 'One press that bounces.', setup: 'edge_at(100); edge_at(101); edge_at(103); edge_at(109);', call: 'presses', expect: 1 },
        { text: 'Two presses.', setup: 'edge_at(100); edge_at(102); edge_at(400); edge_at(401);', call: 'presses', expect: 2 },
        { text: 'The 20 ms count from the last counted press, not from the last edge.', setup: 'edge_at(100); edge_at(115); edge_at(125);', call: 'presses', expect: 2 },
        { text: 'The counter overflows between two presses.', setup: 'edge_at(0xFFFFFFF0); edge_at(10);', call: 'presses', expect: 2 },
      ],
      solution: `volatile int presses = 0;
uint32_t last = 0;

void HAL_GPIO_EXTI_Callback(uint16_t pin) {
  uint32_t now = HAL_GetTick();
  if (now - last < 20) return;
  last = now;
  presses++;
}
`,
      hint: 'You do not have to wait for the time to pass. You only have to know how much has passed.',
      why: 'The callback now takes less than a microsecond. It counts the first edge and ignores the bounce behind it. One weakness is left: a single disturbance also counts, because nobody checks that the level stays. If that matters, read the pin in the main loop as in the GPIO lesson.',
    },
    {
      id: 'nucleo-debug',
      kind: 'build',
      prompt: `Blink the LED of a Nucleo board, then use the debugger to prove how it works. Without a board, do the register part in Wokwi with a [Nucleo C031C6](https://wokwi.com/projects/new/st-nucleo-c031c6), which compiles Arduino-style code:

\`\`\`c
void setup() {
  RCC->IOPENR |= RCC_IOPENR_GPIOAEN;                              // clock for port A
  GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);      // PA5 = output
}

void loop() {
  GPIOA->BSRR = 1u << 5;
  delay(500);
  GPIOA->BSRR = 1u << 21;
  delay(500);
}
\`\`\``,
      steps: [
        'With the board: create the project in CubeMX, generate it, and toggle the green LED every 500 ms with HAL. On many Nucleo-64 boards it is on PA5; check the user manual of yours.',
        'Add a variable `count` that goes up at each toggle. Set a breakpoint on that line and watch it with the debugger.',
        'Stop the program. Open the registers of GPIOA and find the MODER field and the ODR bit of the LED.',
        'Change the ODR bit by hand in the register window and watch the LED.',
        'Remove the line that enables the clock of port A. With HAL it is `__HAL_RCC_GPIOA_CLK_ENABLE()`; delete it everywhere, because the UART setup of a default board project calls it too. Predict what happens, then run it.',
      ],
      checks: [
        { ask: 'How many seconds do 20 full blinks (on and off) take?', unit: 's', min: 19, max: 21, low: 'The chip runs faster than the code believes, or you counted changes and not full blinks. Compare the clock settings with the source on your board.', high: 'The chip runs slower than the code believes: check the clock settings. Is a breakpoint still active?' },
        {
          ask: 'Which value does the MODER field of the LED pin show?',
          options: [
            { text: '01', correct: true, why: 'Output. The CubeMX code or your own line wrote it at the start.' },
            { text: '00', why: 'This is an input. You may be looking at another pin or port, or the program has not reached the setup yet.' },
            { text: '10', why: 'This is an alternate function: the pin then belongs to a peripheral and not to your code.' },
            { text: '11', why: 'This is analog, the state after reset on many chips. The setup has not run, or it is for another pin.' },
          ],
        },
        {
          ask: 'What happens without the clock of port A?',
          options: [
            { text: 'The program runs, but the LED stays dark', correct: true, why: 'The writes go nowhere and nothing reports an error. That is why this fault is so common and so hard to see.' },
            { text: 'The program stops at the first write to the port', why: 'The bus accepts the write, and the program goes on. If yours stopped, look for a breakpoint.' },
            { text: 'The LED blinks more slowly', why: 'The port has no clock at all, so it does not react. If it still blinks, the clock is enabled somewhere else, for example by the UART setup.' },
          ],
        },
      ],
      expect: 'The MODER field of the pin is 01 and the ODR bit changes at each stop. Editing ODR by hand switches the LED while the processor stands still: the hardware listens to the register, not to the program. Without the port clock the LED stays dark and the port registers do not accept writes. If the debugger does not connect, check that the ST-LINK jumpers are in place and that no other program is using the ST-LINK.',
    },
    {
      id: 'baud-register',
      kind: 'code',
      prompt: 'Design decision in code. On many STM32 chips the baud rate register is simply BRR = clock / baud, **rounded to the nearest** whole number. Write `baud_register`. It returns 0 if the real baud rate would be more than 2 % away from the wanted one, or if BRR is below 16, which the hardware does not accept.',
      starter: `uint16_t baud_register(uint32_t clock, uint32_t baud) {
  return clock / baud;
}
`,
      tests: [
        { text: '45 MHz, 115200 baud: 390.6.', call: 'baud_register(45000000, 115200)', expect: 391 },
        { text: '42 MHz, 115200 baud: 364.6.', call: 'baud_register(42000000, 115200)', expect: 365 },
        { text: '16 MHz, 38400 baud: 416.7.', call: 'baud_register(16000000, 38400)', expect: 417 },
        { text: '8 MHz, 9600 baud: 833.3.', call: 'baud_register(8000000, 9600)', expect: 833 },
        { text: '8 MHz, 460800 baud: 17.4 is too far from 17.', call: 'baud_register(8000000, 460800)', expect: 0 },
        { text: '8 MHz, 921600 baud: below 16.', call: 'baud_register(8000000, 921600)', expect: 0 },
      ],
      solution: `uint16_t baud_register(uint32_t clock, uint32_t baud) {
  uint32_t brr = (clock + baud / 2) / baud;
  if (brr < 16) return 0;
  uint32_t real = clock / brr;
  uint32_t error = real > baud ? real - baud : baud - real;
  if (error > baud / 50) return 0;
  return brr;
}
`,
      hint: 'A division drops the fraction. What can you add before it, so that .5 and more goes up? 2 % is one part in 50.',
      why: 'Adding half of the divisor before the division rounds to the nearest number, without floats. The larger BRR is, the smaller is the error from rounding. That is why high baud rates need a fast clock. An honest 0 in the setup is better than a link that loses one byte in a thousand.',
    },
  ],
} satisfies Lesson

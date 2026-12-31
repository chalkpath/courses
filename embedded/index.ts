import type { Module } from '../../types'
import buses from './buses'
import cLanguage from './c-language'
import gpio from './gpio'
import registers from './registers'
import robustFirmware from './robust-firmware'
import rtos from './rtos'
import stm32 from './stm32'
import timersPwm from './timers-pwm'

export default {
  id: 'embedded',
  title: 'Microcontrollers and firmware',
  requires: ['digital', 'semis'],
  why: 'Almost every circuit you design will contain a microcontroller. If you can write and debug its firmware, you can test your own boards and choose the right split between hardware and software.',
  lessons: [cLanguage, gpio, registers, timersPwm, buses, stm32, rtos, robustFirmware],
  project: {
    title: 'A workshop timer that you can trust',
    brief: 'Build a countdown timer on a Nucleo board: two buttons, a small I²C display, a buzzer and a serial command line. It must keep exact time, never miss or double a press, and recover by itself from a hang. You can develop the first version on an Arduino or in Wokwi and then move it to the STM32.',
    parts: [
      'STM32 Nucleo-64 board, for example NUCLEO-F446RE (the ST-LINK debugger is on the board)',
      'OLED display 128 × 64, SSD1306, I²C, 3.3 V',
      '2 push buttons',
      'Passive piezo buzzer, 100 Ω series resistor',
      'LED with 330 Ω',
      '2 × 4.7 kΩ pull-ups, only if the display board has none',
      'Breadboard, wires, USB cable, multimeter. A cheap 8-channel logic analyzer helps a lot',
    ],
    steps: [
      'Draw the state diagram on paper: SET, RUN, PAUSE, ALARM. Write down what each button does in each state.',
      'Create the project in CubeMX: a timer interrupt every 1 ms, PWM for the buzzer, I²C, UART, two inputs with pull-ups, and the independent watchdog. Take the system clock from HSE (on most Nucleo-64 boards the ST-LINK supplies it, "bypass" mode), not from HSI: an error of 1 % is 6 s in 10 minutes.',
      'Write the debounce for both buttons, called every 1 ms. Print each press on the UART and test it before you go on.',
      'Write the state machine as one function with a `switch`. It gets an event and changes the state. It must not wait anywhere.',
      'Calculate the remaining time from the 1 ms counter, never by adding up delays.',
      'Show the time on the display, and give every I²C transfer a timeout.',
      'Add UART commands: `set 90`, `start`, `stop`, `status`. Reject numbers that are out of range.',
      'Kick the watchdog once per main loop. Save the reset reason at start-up and show it with `status`. Add a hidden command `hang` that stops the program in an endless loop.',
      'Measure the current with the IDD jumper of the board, running and in stop mode, and write both in your report. Leave the watchdog off in this test: once started it also counts in stop mode, and it would reset the chip.',
    ],
    done: [
      'A countdown of 10 minutes is within 1 s of a phone stopwatch.',
      '50 fast presses of a button give exactly 50 events on the UART.',
      'The buzzer frequency is within 1 % of your calculated value, measured with a scope, a logic analyzer or a tuner app.',
      'With the display unplugged while it runs, the countdown and the buzzer still work.',
      'After the command `hang`, the timer restarts by itself within 3 s and reports "watchdog" as the reason.',
      '`set 0`, `set -5`, `set 99999` and `set abc` each give an error message and change nothing.',
    ],
  },
  resources: [
    { title: 'Beej\'s Guide to C Programming', by: 'Brian "Beej" Hall', url: 'https://beej.us/guide/bgc/', use: 'A free, friendly book. Read the chapters on types, functions and pointers after the first lesson.' },
    { title: 'Wokwi', by: 'Wokwi', url: 'https://wokwi.com/', use: 'Free simulator for Arduino, ESP32 and some STM32 boards in the browser.' },
    { title: 'A bare metal programming guide', by: 'Sergey Lyubka', url: 'https://github.com/cpq/bare-metal-programming-guide', use: 'STM32 from an empty file: startup, linker script, registers, UART. Read it after the STM32 lesson.' },
    { title: 'Debounce Your Noisy Buttons', by: 'Elliot Williams, Hackaday', url: 'https://hackaday.com/2015/12/09/embed-with-elliot-debounce-your-noisy-buttons-part-i/', use: 'Bounce of a real button on an oscilloscope, then the repair with parts (RC and Schmitt trigger) and in code. Read it after the GPIO lesson.' },
    { title: 'Mastering the FreeRTOS Real Time Kernel', by: 'FreeRTOS', url: 'https://www.freertos.org/Documentation/02-Kernel/07-Books-and-manual/01-RTOS_book', use: 'The official free book. Use the chapters on tasks, queues and resource management.' },
  ],
} satisfies Module

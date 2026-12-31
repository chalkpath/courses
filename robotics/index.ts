import type { Module } from '../../types'
import industrialIo from './industrial-io'
import integrationSafety from './integration-safety'
import kinematics from './kinematics'
import plcLadder from './plc-ladder'
import ros2 from './ros2'
import vision from './vision'

export default {
  id: 'robotics',
  title: 'Robotics and industrial automation',
  requires: ['motors', 'control', 'sensors'],
  why: 'Your circuits will live inside machines, next to PLCs, drives, cameras and people. This module shows how those parts talk to each other, how a robot finds its position, and how a machine is made safe.',
  lessons: [plcLadder, industrialIo, kinematics, ros2, vision, integrationSafety],
  project: {
    title: 'Camera-guided pointing arm',
    brief: 'A flat two-link arm looks at a table through a webcam, finds metal washers with OpenCV, calculates its joint angles and points at each washer in turn. It joins vision, inverse kinematics, serial communication and a real stop circuit in one small machine.',
    parts: [
      '2 metal-gear hobby servos, about 1 Nm (MG996R size)',
      'Arduino Uno or ESP32 board',
      'Power supply 6 V, 5 A for the servos, with a 5 A fuse',
      'Electrolytic capacitor 1000 µF, 16 V, across the servo supply',
      'Normally closed emergency stop button with contacts for at least 5 A DC',
      'Two 10 kΩ resistors, so the board can measure the servo supply',
      'USB webcam with fixed focus, or with focus you can lock, on a stand above the table',
      'Two links of plywood or 3D print, 150 mm and 120 mm between axes, and a light pointer tip',
      'Matt black card 300 mm × 300 mm, 10 steel washers of 20 mm, desk lamp',
      'Computer with Python and OpenCV',
    ],
    steps: [
      'Build the arm. Clamp the base to the table. Measure both link lengths from axis to axis, to 0.5 mm.',
      'Wire the servo supply through the fuse and the stop button. Join the grounds of the supply and the board. Feed the board from USB, never the servos.',
      'Test the stop button first: pressing it must remove the servo voltage while the board stays on.',
      'Connect the servo supply, after the stop button, to an analogue input through the two 10 kΩ resistors as a divider (6 V gives 3 V). When the supply is missing, the firmware must stop the servo pulses and wait for a new start command. Without this, the arm jumps when you release the button.',
      'Write firmware that accepts two angles over serial, limits them to the safe range and moves at no more than 60° per second. Stop moving if no command arrives for 0.5 s.',
      'Calibrate each servo: find the pulse width for two known angles and calculate the rest from a straight line.',
      'Calibrate the camera: mark 4 points with known table positions, find their pixels and use cv2.getPerspectiveTransform to turn pixels into millimetres.',
      'Find the washers with a threshold and cv2.findContours. Print their centres in millimetres.',
      'Turn each centre into two angles with your inverse kinematics. Reject targets outside the reach, then point at each washer for 1 s.',
      'Measure the error at 10 washers with a ruler. Write down the largest cause: servo play, link length or camera calibration.',
    ],
    done: [
      'All 10 washers on the black card are found in 10 pictures in a row, with no false detections.',
      'The average distance between pointer tip and washer centre is 5 mm or less, and the worst is 10 mm or less.',
      'A washer outside the reach is reported, and the arm does not move towards it.',
      'Pressing the stop button brings the servo supply to 0 V, and releasing it causes no movement until you send a new start command.',
      'Stopping the Python program during a move leaves the arm still within 0.5 s.',
      'The servo supply stays above 5 V while both servos move (measured with a multimeter or oscilloscope).',
    ],
  },
  resources: [
    { title: 'Modern Robotics', by: 'Kevin Lynch and Frank Park', url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics', use: 'Free textbook with videos and Python code. Read chapters 4 to 6 after the kinematics lesson.' },
    { title: 'ROS 2 Lyrical tutorials', by: 'Open Robotics', url: 'https://docs.ros.org/en/lyrical/Tutorials.html', use: 'The official step-by-step tutorials. Do the beginner sections in order.' },
    { title: 'OpenPLC Editor', by: 'Autonomy', url: 'https://autonomylogic.com/products/openplc', use: 'Free PLC programming with a built-in simulator, for Windows, macOS and Linux.' },
    { title: 'The RS-485 Design Guide (SLLA272)', by: 'Texas Instruments', url: 'https://www.ti.com/lit/an/slla272d/slla272d.pdf', use: 'Ten pages on termination, stub length, fail-safe resistors and grounding, for when you design your own RS-485 port.' },
    { title: 'SISTEMA', by: 'IFA (German Social Accident Insurance)', url: 'https://www.dguv.de/ifa/praxishilfen/practical-solutions-machine-safety/software-sistema/index.jsp', use: 'Free Windows tool to calculate the performance level of a safety function according to ISO 13849-1.' },
  ],
} satisfies Module

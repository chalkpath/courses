import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw
const cos = (deg: number) => Math.cos((deg * Math.PI) / 180)
const timeout = (v: { v: number; a: number; d: number }) => (v.d - v.v ** 2 / (2 * v.a)) / v.v

export default {
  id: 'ros2',
  title: 'ROS 2',
  goal: 'After this you can split a robot program into ROS 2 nodes, connect them with the right kind of message, and find out why two nodes do not hear each other.',
  videos: [
    { id: '8aoFndU7jos', focus: 'What ROS 2 is for, how nodes pass messages, and what packages and tools you get with it.' },
    { id: 'nsbgIys0_oc', focus: 'Topics on their own: one node publishes, any number of nodes subscribe.' },
    { id: 'QyvHhY4Y_Y8', focus: 'How tf2 keeps track of where every part of the robot is, with static and moving transforms.' },
    { id: 'WUBjfYnp_bM', focus: 'Installing Lyrical Luth on Ubuntu 26.04 and testing it with the turtlesim simulation.', optional: true },
    { id: 'jkoGkAd0GYk', focus: 'What becomes possible once the basics work: a robot that maps a room and drives through it.', optional: true },
  ],
  notes: `
**ROS 2 (Robot Operating System 2) is a set of libraries and tools that lets many small programs, called nodes, work as one robot.** It runs on top of Linux or Windows. It is not an operating system.

Use a long-term support (LTS) release. **Lyrical Luth** (May 2026) runs on Ubuntu 26.04 and is supported until May 2031. The previous LTS, Jazzy Jalisco, runs on Ubuntu 24.04 until 2029. Older tutorials work if you change the release name in the commands.

| Connection | Pattern | Example |
|---|---|---|
| Topic | continuous stream, many to many | laser scans |
| Service | question and quick answer | reset a counter |
| Action | long job with feedback, can be cancelled | drive to the door |
| Parameter | setting of one node | maximum speed |

**QoS** (quality of service) sets how messages are delivered. *Reliable* sends again if a message is lost. *Best effort* does not. A reliable subscriber gets **nothing** from a best-effort publisher.

**tf2** stores coordinate frames as a tree. Usual chain: \`map\` → \`odom\` → \`base_link\` → sensors. Units are metres, radians and seconds.

Useful commands: \`ros2 node list\`, \`ros2 topic echo /name\`, \`ros2 topic hz /name\`, \`ros2 topic info -v /name\`.

**What stays outside ROS:** current loops, motor speed loops and safety. A PC can pause for milliseconds. Put fast loops in a microcontroller or drive, and let it stop the motors when commands stop arriving.

**Common mistake:** opening a new terminal and forgetting \`source /opt/ros/lyrical/setup.bash\`. The shell then says "ros2: command not found".
`,
  exercises: [
    {
      id: 'topic-service-action', kind: 'match',
      prompt: 'Match each need with the right ROS 2 connection.',
      pairs: [
        ['Send wheel speeds to every node that wants them, 50 times per second', 'Topic'],
        ['Ask the gripper node once if it holds a part, and get the answer', 'Service'],
        ['Drive to the loading dock, report progress, allow cancelling', 'Action'],
        ['Set the camera exposure value used by the camera node', 'Parameter'],
      ],
      why: 'Streams go on topics. Short question and answer is a service. Anything that takes seconds and may be cancelled is an action, because a service would leave the caller waiting without news. A stored setting is a parameter.',
    },
    numeric({
      id: 'image-bandwidth',
      vars: { px: [307200, 921600, 2073600], fps: [10, 30] },
      prompt: (v) => r`A camera node publishes raw colour images of ${v.px === 307200 ? '640 × 480' : v.px === 921600 ? '1280 × 720' : '1920 × 1080'} pixels, 3 bytes per pixel, ${v.fps} times per second. How many **bytes per second** go over this topic to one subscriber? (Ignore headers.)`,
      hint: 'Bytes in one image, times images per second.',
      answer: (v) => v.px * 3 * v.fps,
      unit: 'B/s',
      solution: (v) => r`One image: ${v.px} pixels × 3 = ${si(v.px * 3, 'B')}.

× ${v.fps} per second = **${si(v.px * 3 * v.fps, 'B/s')}**

Gigabit Ethernet carries at most 125 MB/s. ${v.px * 3 * v.fps > 125e6 ? 'This stream does not fit.' : `This stream uses ${((v.px * 3 * v.fps) / 1.25e6).toFixed(0)} % of it.`} Over a network, send compressed images or process them on the robot.`,
    }),
    numeric({
      id: 'laser-to-map',
      vars: { d: [1.2, 1.5, 2], yaw: [30, 45, 60] },
      prompt: (v) => `A robot is at x = 2 m, y = 1 m in the \`map\` frame and points ${v.yaw}° from the map x axis. Its laser sits 0.2 m ahead of \`base_link\` and looks straight ahead. It sees a wall at ${v.d} m. What is the **x position** of the seen point in \`map\`?`,
      hint: 'First find the distance from base_link to the point, then rotate, then shift.',
      answer: (v) => 2 + (v.d + 0.2) * cos(v.yaw),
      unit: 'm',
      solution: (v) => r`In base_link the point is ${v.d} + 0.2 = ${(v.d + 0.2).toFixed(1)} m straight ahead.

Rotate into the map: ${(v.d + 0.2).toFixed(1)} × cos ${v.yaw}° = ${((v.d + 0.2) * cos(v.yaw)).toFixed(3)} m.

Add the robot position: 2 + ${((v.d + 0.2) * cos(v.yaw)).toFixed(3)} = **${si(2 + (v.d + 0.2) * cos(v.yaw), 'm')}**

tf2 does exactly this for you, in 3D and at the right moment in time.`,
    }),
    {
      id: 'workspace-order', kind: 'order',
      prompt: 'You open a fresh terminal and want to create and run your own Python package. Put the steps in order.',
      steps: [
        'Source the ROS 2 installation so the ros2 command exists',
        'Create the package inside the src folder of the workspace',
        'Write the node and register it as an entry point in setup.py',
        'Build the workspace with colcon build',
        'Source install/setup.bash of your workspace',
        'Start the node with ros2 run',
      ],
      why: 'The installation must be sourced before any ros2 or colcon work. The build creates the install folder, so you can only source that folder afterwards. Without the second source, ros2 run says it cannot find your package.',
    },
    {
      id: 'qos-table', kind: 'grid', look: 'table',
      prompt: 'Fill in when messages arrive. **pub rel** = 1: the publisher offers reliable, 0: best effort. **sub rel** = 1: the subscriber asks for reliable, 0: best effort is enough. **works** = 1 if they connect.',
      rows: [{ label: 'pub rel', given: '0011' }, { label: 'sub rel', given: '0101' }, { label: 'works', answer: '1011' }],
      hint: 'The publisher makes an offer, the subscriber a demand. When is the offer not enough?',
      why: 'Only one combination fails: the subscriber demands more than the publisher offers. A reliable publisher also serves a modest subscriber. So best effort is the safe choice for a subscriber that can live with a lost message.',
    },
    {
      id: 'silent-subscriber', kind: 'choice',
      prompt: 'A laser driver publishes `/scan` as **best effort**. Your node subscribes to `/scan` as **reliable**. `ros2 topic list` shows the topic and both nodes run, but your callback is never called. What do you do?',
      options: [
        { text: 'Set the subscriber to best effort so both sides are compatible', correct: true, why: 'A reliable subscriber asks for more than the publisher offers, so they are never connected. For fast sensor data, best effort is the normal choice. `ros2 topic info -v` shows both settings.' },
        { text: 'Increase the queue depth of the subscriber from 10 to 1000', why: 'The queue stores messages that arrive. Here no connection exists, so nothing arrives to be stored.' },
        { text: 'Publish more often, so that some of the scans get through', why: 'The problem is not random loss. The two QoS settings do not match, so zero messages pass at any rate.' },
        { text: 'Restart both nodes in the other order so that they connect', why: 'Nodes find each other in any order. The mismatch is still there after a restart.' },
      ],
    },
    {
      id: 'first-nodes', kind: 'build',
      prompt: `Run two nodes that talk. One pretends to be a distance sensor, the other raises an alarm. You can use Ubuntu 26.04 with ROS 2 Lyrical, or Docker on macOS or Windows (the official \`ros:lyrical\` image runs on Intel and ARM).

\`\`\`python
# sensor.py
from math import sin
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float32

class Sensor(Node):
    def __init__(self):
        super().__init__('distance_sensor')
        self.pub = self.create_publisher(Float32, 'distance', 10)
        self.create_timer(0.1, self.tick)
        self.n = 0

    def tick(self):
        self.n += 1
        self.pub.publish(Float32(data=1.0 + 0.5 * sin(self.n / 10)))

rclpy.init()
rclpy.spin(Sensor())
\`\`\`

\`\`\`python
# alarm.py
import rclpy
from rclpy.node import Node
from std_msgs.msg import Bool, Float32

class Alarm(Node):
    def __init__(self):
        super().__init__('alarm')
        self.pub = self.create_publisher(Bool, 'too_close', 10)
        self.create_subscription(Float32, 'distance', self.on_distance, 10)

    def on_distance(self, msg):
        self.pub.publish(Bool(data=msg.data < 0.7))

rclpy.init()
rclpy.spin(Alarm())
\`\`\``,
      steps: [
        'Save both files in one folder. With Docker, open a terminal in that folder and run `docker run -it --rm --name ros -v .:/ws -w /ws ros:lyrical bash`.',
        'Open two more terminals with `docker exec -it ros bash`. In every terminal run `source /opt/ros/lyrical/setup.bash`.',
        'Run `python3 sensor.py` in the first and `python3 alarm.py` in the second.',
        'In the third, run `ros2 topic hz /distance`, then `ros2 topic echo /too_close`.',
        'Stop `sensor.py` with Ctrl+C. Watch `/too_close`. Decide if this behaviour is safe.',
        'Change `alarm.py`: publish True as well if no distance arrived for 0.5 s. Use a timer.',
      ],
      checks: [
        { ask: 'Rate of /distance shown by ros2 topic hz', unit: 'Hz', min: 9, max: 11, low: 'Check the timer period of 0.1 s. A very busy or virtual computer can be a little slower.', high: 'Two copies of sensor.py are probably running. Stop one of them.' },
        { ask: 'Time from the stop of sensor.py to too_close = true, with your changed alarm.py', unit: 's', min: 0.4, max: 1.1, low: 'It was probably already true because of the distance. Stop the sensor while too_close is false.', high: 'Your timer runs too rarely. Check the age every 0.1 s.' },
        { ask: 'What does the first version of alarm.py publish after the sensor stops?', options: [
          { text: 'Nothing, so a reader keeps the last value', correct: true, why: 'The callback only runs when a message arrives. No message, no alarm: silence looks like safety.' },
          { text: 'True, because no distance is a danger', why: 'That is what it should do, and what your change adds. The first version has no code for a missing message.' },
          { text: 'False, once every 0.1 s', why: 'The first version has no timer. It publishes only inside the callback.' },
        ] },
      ],
      expect: '`/distance` runs at about 10 Hz. `/too_close` is true for about 1.9 s in every 6.3 s. When the sensor node stops, the first version simply goes silent, so whoever reads it keeps the last value. That is dangerous. After your change it must report true about 0.5 s after the sensor stops. If a topic is missing, check that all terminals are inside the same container and were sourced.',
    },
    {
      id: 'command-watchdog', kind: 'code',
      prompt: 'The motor controller gets speed commands from ROS. `on_command(v)` is called when one arrives. `output()` is called every millisecond and returns the speed for the motor loop: the last command, or 0 if it is **older than 200 ms**. `millis()`, `command` and `last` exist. The starter would drive on forever when the PC crashes.',
      prelude: `
unsigned long now = 0, last = 0;
float command = 0;
unsigned long millis(void) { return now; }
`,
      starter: `void on_command(float v) {
  command = v;
}

float output(void) {
  return command;
}
`,
      tests: [
        { text: 'A fresh command is used.', setup: 'now = 1000;\non_command(0.5);\nnow += 50;', call: 'output()', expect: 0.5, tolerance: 0.001 },
        { text: 'After 200 ms it is still valid.', setup: 'now = 1000;\non_command(0.5);\nnow += 200;', call: 'output()', expect: 0.5, tolerance: 0.001 },
        { text: 'After 201 ms the robot must stop.', setup: 'now = 1000;\non_command(0.5);\nnow += 201;', call: 'output()', expect: 0, tolerance: 0.001 },
        { text: 'A new command starts it again.', setup: 'now = 1000;\non_command(0.5);\nnow += 900;\non_command(0.3);', call: 'output()', expect: 0.3, tolerance: 0.001 },
        { text: 'The clock runs over between command and check.', setup: 'now = 0xFFFFFFF0;\non_command(0.5);\nnow += 100;', call: 'output()', expect: 0.5, tolerance: 0.001 },
        { text: 'The same just before the clock runs over.', setup: 'now = 0xFFFFFFF0;\non_command(0.5);\nnow += 5;', call: 'output()', expect: 0.5, tolerance: 0.001 },
      ],
      solution: `void on_command(float v) {
  command = v;
  last = millis();
}

float output(void) {
  return millis() - last > 200 ? 0 : command;
}
`,
      hint: 'Store when the command came. Compare the age of the command, not two points in time.',
      why: 'This small function belongs in the microcontroller, because it must work exactly when the PC does not. The time difference stays right when the clock runs over. In a real robot, 0 goes through a ramp so that the robot brakes softly.',
    },
    numeric({
      id: 'command-timeout',
      vars: { v: [0.5, 0.8, 1], a: [1, 1.5], d: [0.8, 1] },
      prompt: (v) => r`A mobile robot drives at ${si(v.v, 'm/s')}. The motor controller brakes at ${v.a} m/s². If the ROS computer crashes, the robot must stand still within ${si(v.d, 'm')} of the last good command. The motor controller starts braking when no command has arrived for a set time. What is the **longest timeout** you may program?`,
      hint: 'Subtract the braking distance first. What is left may be driven at full speed.',
      answer: timeout,
      unit: 's',
      solution: (v) => r`Braking distance: v² ÷ (2a) = ${v.v}² ÷ (2 × ${v.a}) = ${si(v.v ** 2 / (2 * v.a), 'm')}.

Distance left at full speed: ${v.d} − ${(v.v ** 2 / (2 * v.a)).toFixed(3)} = ${si(v.d - v.v ** 2 / (2 * v.a), 'm')}.

Timeout: that ÷ ${v.v} m/s = **${si(timeout(v), 's')}**

Design choice: commands usually come at 20 to 50 Hz, so a timeout of 0.2 s already allows several lost messages and stays below this limit. This is a function for normal faults. Protecting people needs safety-rated hardware.`,
    }),
  ],
} satisfies Lesson

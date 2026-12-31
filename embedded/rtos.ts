import { numeric } from '../../lib/numeric'
import type { Lesson } from '../../types'

export default {
  id: 'rtos',
  title: 'Real-time operating systems',
  goal: 'After this you can decide when an RTOS helps, split a program into tasks, and share data between them safely.',
  videos: [
    { id: 'F321087yYy4', focus: 'What an RTOS adds compared with one big loop, and when you do not need it.' },
    { id: '95yUbClyf3E', focus: 'How the scheduler chooses a task. Note the correction in the description: a ready task with higher priority starts at once, not at the next tick.' },
    { id: 'I55auRpbiTs', focus: 'What a race condition is and how a mutex prevents it.' },
    { id: 'pHJ3lxOoWeI', optional: true, focus: 'Sending data between tasks with a queue.' },
    { id: 'C2xKhxROmhA', optional: true, focus: 'Priority inversion: how a low-priority task can block a high-priority one.' },
  ],
  notes: `An **RTOS** (real-time operating system) lets you write several **tasks**, each with its own loop. The **scheduler** always runs the ready task with the highest priority. "Real time" means **on time**, not "fast".

\`\`\`c
void sensor_task(void *arg) {
  TickType_t next = xTaskGetTickCount();
  for (;;) {
    read_sensor();
    vTaskDelayUntil(&next, pdMS_TO_TICKS(10));   // every 10 ms, no drift
  }
}
\`\`\`

A waiting task uses no processor time. That is the main gain over loops full of \`delay\`.

### Load
If task $i$ runs for $C_i$ seconds every $T_i$ seconds, the processor load is

$$U = \\sum \\frac{C_i}{T_i}$$

Keep it well below 100 %. Give shorter periods higher priority.

### Tools for sharing
| Tool | Use |
|---|---|
| Queue | Send data from one task to another |
| Binary semaphore | An ISR wakes a task |
| Mutex | Only one task at a time uses a shared thing |

### Three classic faults
- **Race condition**: \`count++\` is read, add, write. Another task can come in between, and one count is lost.
- **Deadlock**: A holds lock 1 and waits for 2, while B holds 2 and waits for 1. Always take locks in the same order.
- **Priority inversion**: a low-priority task holds a lock that a high-priority task needs, and a medium one keeps the low one from running. A FreeRTOS mutex has **priority inheritance** to limit this; a binary semaphore does not.

### When not to use one
A blinking sensor node with one job is simpler with a state machine and \`millis()\`. Each task also needs its own stack in RAM.`,
  exercises: [
    {
      id: 'which-tool',
      kind: 'match',
      prompt: 'Match each problem with the FreeRTOS tool that solves it.',
      pairs: [
        ['A measuring task sends readings to a slower display task', 'Queue'],
        ['Two tasks write to the same I²C display', 'Mutex'],
        ['An interrupt must wake one waiting task', 'Binary semaphore'],
        ['A control task must start exactly every 5 ms', '`vTaskDelayUntil`'],
        ['The processor should save power when all tasks wait', 'Idle task hook'],
      ],
      why: 'A queue carries data and stores it for a while. A mutex protects a thing that has one user at a time, and it must be given back by the task that took it. A semaphore only says "it happened", so an ISR may give it. `vTaskDelayUntil` counts from the last planned start, so the working time does not add drift.',
    },
    {
      id: 'who-runs',
      kind: 'grid',
      look: 'timing',
      prompt: 'Be the scheduler. Each column is 1 ms. A has the highest priority: 1 ms of work every 4 ms. B: 2 ms every 6 ms. C, the lowest: 3 ms every 12 ms. All three become ready at time 0. The ready task with the highest priority always runs, and it can stop a lower one. Draw 1 where a task runs.',
      columns: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
      rows: [
        { label: 'A', answer: '100010001000' },
        { label: 'B', answer: '011000110000' },
        { label: 'C', answer: '000101000100' },
      ],
      hint: 'Fill in A completely first. Then put B into the free places from time 0 and from time 6. C gets what is left.',
      why: 'C needs only 3 ms, but it is done after 10 ms, because A and B stop it again and again. Nothing is wrong with that: its deadline is 12 ms. In each column only one task runs. In the columns 10 and 11 nobody has work, so the processor can sleep. The load is 1/4 + 2/6 + 3/12 = 83 %.',
    },
    numeric({
      id: 'cpu-load',
      vars: { c1: [0.5, 1], c2: [2, 5], c3: [10, 20, 30] },
      reps: 3,
      prompt: (v) => `A drive runs three tasks: control, ${v.c1} ms of work every 5 ms; communication, ${v.c2} ms every 20 ms; display, ${v.c3} ms every 100 ms. What is the total processor load in percent?`,
      hint: 'Calculate the share of each task separately.',
      answer: (v) => 100 * (v.c1 / 5 + v.c2 / 20 + v.c3 / 100),
      unit: '%',
      solution: (v) => {
        const p = [(100 * v.c1) / 5, (100 * v.c2) / 20, v.c3]
        return `${v.c1}/5 = ${p[0]} %, ${v.c2}/20 = ${p[1]} %, ${v.c3}/100 = ${p[2]} %. Together **${p[0] + p[1] + p[2]} %**. For three independent tasks with priorities by period, theory guarantees that every deadline is met up to 78 %.`
      },
    }),
    {
      id: 'pick-the-task',
      kind: 'code',
      prompt: 'Write the heart of a scheduler. `pick` returns the index of the task that must run now: the **ready** one with the highest priority. If no task is ready, it returns −1. Priority 0 is allowed.',
      starter: `typedef struct {
  uint8_t priority;
  bool ready;
} Task;

int pick(const Task *t, int n) {
  int best = 0;
  for (int i = 1; i < n; i++) {
    if (t[i].priority > t[best].priority) best = i;
  }
  return best;
}
`,
      tests: [
        { text: 'All ready.', setup: 'Task t[3] = {{1, true}, {3, true}, {2, true}};', call: 'pick(t, 3)', expect: 1 },
        { text: 'The most important one is waiting.', setup: 'Task t[3] = {{1, true}, {3, false}, {2, true}};', call: 'pick(t, 3)', expect: 2 },
        { text: 'The first task is not ready but has the highest priority.', setup: 'Task t[3] = {{9, false}, {3, false}, {2, true}};', call: 'pick(t, 3)', expect: 2 },
        { text: 'Only a task with priority 0 is ready.', setup: 'Task t[2] = {{5, false}, {0, true}};', call: 'pick(t, 2)', expect: 1 },
        { text: 'All wait.', setup: 'Task t[2] = {{5, false}, {4, false}};', call: 'pick(t, 2)', expect: -1 },
      ],
      solution: `typedef struct {
  uint8_t priority;
  bool ready;
} Task;

int pick(const Task *t, int n) {
  int best = -1;
  for (int i = 0; i < n; i++) {
    if (t[i].ready && (best < 0 || t[i].priority > t[best].priority)) best = i;
  }
  return best;
}
`,
      hint: 'Start with "nobody" and not with the first task. Then a ready task is better when there is nobody yet, or when its priority is higher.',
      why: 'The RTOS does this at every event: a tick, an interrupt, a new message. If the answer is another task than before, it saves the registers of the old one and loads those of the new one. When nobody is ready, the idle task runs.',
    },
    {
      id: 'lab-scheduler',
      kind: 'lab',
      lab: 'scheduler',
      prompt: 'Three tasks share one processor. Discover which order of priorities meets all deadlines, who suffers first when there is too much work, and how a task with medium priority can stop the most important one.',
    },
    numeric({
      id: 'delay-drift',
      vars: { w: [0.5, 1, 2], T: [10, 20, 50] },
      prompt: (v) => `A logging task should measure every ${v.T} ms. It works for ${v.w} ms and then calls \`vTaskDelay\` with ${v.T} ms. \`vTaskDelay\` counts from the moment of the call. How many measurements are missing after one hour?`,
      hint: 'What is the real time from one measurement to the next?',
      answer: (v) => 3.6e6 / v.T - 3.6e6 / (v.T + v.w),
      unit: '',
      solution: (v) => `The real period is ${v.T} + ${v.w} = ${v.T + v.w} ms. In one hour you get 3 600 000 / ${v.T + v.w} = ${Math.round(3.6e6 / (v.T + v.w))} measurements and not ${3.6e6 / v.T}. **${Math.round(3.6e6 / v.T - 3.6e6 / (v.T + v.w))}** are missing. A frequency calculated from this data would be wrong by ${Number(((100 * v.w) / v.T).toPrecision(2))} %. \`vTaskDelayUntil\` counts from the last planned start and has no such error.`,
    }),
    {
      id: 'lost-counts',
      kind: 'choice',
      prompt: `Two tasks with the same priority each run \`total++\` 100 000 times. At the end \`total\` is sometimes 200 000 and sometimes 199 987. \`total\` is \`volatile\`. What is the cause?`,
      options: [
        { text: '`total++` has three steps, and a task switch falls between them', correct: true, why: 'Both tasks read the same old value, both add 1, both write the same result: one count is lost. `volatile` does not make the three steps one. Use a mutex or an atomic operation.' },
        { text: '`total` is `volatile`, so some of the writes are delayed', why: '`volatile` does the opposite: it forces every read and write to happen in memory. The gap between them remains.' },
        { text: 'The scheduler skips a task when the processor is too busy', why: 'A task that is stopped continues later exactly where it was. No loop pass is skipped.' },
        { text: 'The stack of one task is too small for the loop counter', why: 'A stack overflow causes crashes and strange values, not a total that is a little too low.' },
      ],
    },
    {
      id: 'protect-the-count',
      kind: 'code',
      prompt: 'Here the task switch happens at the worst moment, every time: `task_switch()` lets another task run, and that task also adds 1 to `total`. Each call of `count_one` must make `total` 2 higher. Use `take()` and `give()` of the mutex. The other task waits when the mutex is taken, and does its work when you give it back.',
      prelude: `
volatile int total;
int locked, waiting;
bool early;    // the other task runs just before the mutex is taken, and not in task_switch()
void take(void) { if (early) total++; locked = 1; }
void give(void) { locked = 0; total += waiting; waiting = 0; }
void task_switch(void) { if (early) return; if (locked) waiting++; else total++; }
`,
      starter: `void count_one(void) {
  int copy = total;       // read
  task_switch();          // the other task runs here
  total = copy + 1;       // write
}
`,
      tests: [
        { text: 'One count from each task.', setup: 'count_one();', call: 'total', expect: 2 },
        { text: '100 counts from each task.', setup: 'for (int i = 0; i < 100; i++) count_one();', call: 'total', expect: 200 },
        { text: 'The other task runs just before you get the mutex.', setup: 'early = true;\ncount_one();', call: 'total', expect: 2 },
        { text: 'The mutex is free at the end.', setup: 'count_one();', call: 'locked', expect: 0 },
      ],
      solution: `void count_one(void) {
  take();
  int copy = total;       // read
  task_switch();          // the other task runs here
  total = copy + 1;       // write
  give();
}
`,
      hint: 'Which lines must happen without anybody else touching `total`? The protection must include the read.',
      why: 'The read and the write belong together, so the mutex goes around both. If you take it after the read, the old copy is already in your hand and the count of the other task is still lost. Keep such a protected part short, because everybody else waits.',
    },
    {
      id: 'lock-never-returned',
      kind: 'code',
      prompt: 'The device runs for days. Then somebody pulls out the SD card, and a moment later the display task stands still too. Both tasks use the same SPI bus, protected by a mutex. Find the mistake in the logging function and repair it. It must still return `false` without a card.',
      prelude: `
int locked, written;
bool card = true;
void take(void) { while (locked) { } locked = 1; }
void give(void) { locked = 0; }
bool card_ready(void) { return card; }
void write_card(int v) { if (locked) written = v; }
`,
      starter: `bool log_value(int value) {
  take();
  if (!card_ready()) return false;
  write_card(value);
  give();
  return true;
}
`,
      tests: [
        { text: 'With a card the value is written.', setup: 'log_value(42);', call: 'written', expect: 42 },
        { text: 'With a card it returns true.', call: 'log_value(42)', expect: 1 },
        { text: 'Without a card it returns false.', setup: 'card = false;', call: 'log_value(42)', expect: 0 },
        { text: 'Without a card the bus is free afterwards.', setup: 'card = false;\nlog_value(42);', call: 'locked', expect: 0 },
        { text: 'After the card is back, logging works again.', setup: 'card = false;\nlog_value(1);\ncard = true;\nlog_value(7);', call: 'written', expect: 7 },
      ],
      solution: `bool log_value(int value) {
  take();
  bool ok = card_ready();
  if (ok) write_card(value);
  give();
  return ok;
}
`,
      hint: 'Follow both ways through the function. Does each of them pass `give()`?',
      why: 'The early `return` jumped over `give()`, so the bus stayed locked for ever. The mistake hides in the path for errors, which nobody tests. Write such functions with one way out, and test them with the card removed. In FreeRTOS, also give `xSemaphoreTake` a time limit.',
    },
    {
      id: 'mars-reset',
      kind: 'choice',
      prompt: 'A high-priority task uses a data bus protected by a **binary semaphore**. A low-priority logging task uses the same bus. A medium-priority task sometimes calculates for a long time. Rarely, the high-priority task misses its deadline and the watchdog resets the system. What is the best repair?',
      hint: 'Imagine that the low task holds the semaphore when the medium task becomes ready.',
      options: [
        { text: 'Use a mutex with priority inheritance for the bus', correct: true, why: 'While the high task waits, the low task gets its priority, so the medium task cannot hold it up. The low task finishes quickly and gives the bus back. The Mars Pathfinder had this fault in 1997.' },
        { text: 'Raise the priority of the high-priority task further', why: 'It is already above the others. It waits for the semaphore, not for the processor.' },
        { text: 'Make the watchdog time longer until the resets stop', why: 'This hides the symptom. The deadline is still missed, only without a reset.' },
        { text: 'Remove the semaphore and let both tasks use the bus', why: 'Then two transfers can mix on the bus, and the data is wrong. The protection is necessary.' },
      ],
    },
    {
      id: 'inversion-timeline',
      kind: 'grid',
      look: 'timing',
      prompt: `Draw the Mars fault. Priorities: H high, M medium, L low. Each column is 1 ms.

- L becomes ready at 0 and needs the shared bus for 3 ms.
- H becomes ready at 1 and needs the bus for 2 ms. It cannot start without it.
- M becomes ready at 2 and works for 4 ms, without the bus.

The first three rows are with a plain **semaphore**. The last three are with a **mutex** with priority inheritance.`,
      columns: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
      rows: [
        { label: 'H sem', answer: '0000000110' },
        { label: 'M sem', answer: '0011110000' },
        { label: 'L sem', answer: '1100001000' },
        { label: 'H mtx', answer: '0001100000' },
        { label: 'M mtx', answer: '0000011110' },
        { label: 'L mtx', answer: '1110000000' },
      ],
      hint: 'At time 2: H waits for the bus, L holds it, and M is ready. With the semaphore, who has the highest priority among those who can run? With the mutex, whose priority does L have?',
      why: 'With the semaphore, H is done at 9 ms, although it has the highest priority: it waits for L, and L waits for M. If M worked for 100 ms, H would wait for all of it. With inheritance L finishes its 3 ms first, and H is done at 5 ms. The wait is never longer than the time for which L holds the bus.',
    },
    {
      id: 'stuck-pair',
      kind: 'choice',
      prompt: `After some hours both of these tasks stop, while the others go on. Which change repairs the cause?

\`\`\`c
// task A
take(bus);  take(log);  work();  give(log);  give(bus);

// task B
take(log);  take(bus);  work();  give(bus);  give(log);
\`\`\``,
      options: [
        { text: 'Take `bus` first and then `log` in both tasks', correct: true, why: 'A deadlock needs a circle of waiting. If everybody takes the locks in the same order, no circle can form.' },
        { text: 'Give `bus` first and then `log` in both tasks', why: 'The order of giving back does not matter. The tasks are already stuck while they take the locks.' },
        { text: 'Give task A a higher priority than task B', why: 'A can still wait for the lock that B holds, and B for the one that A holds. Priority does not free a lock.' },
        { text: 'Add a delay of 1 ms between the two takes', why: 'This makes it worse: the time in which each task holds only one lock becomes longer.' },
      ],
    },
    {
      id: 'without-an-rtos',
      kind: 'code',
      prompt: `Often you do not need an RTOS. Write a small cooperative scheduler: \`run_due(now)\` is called again and again from the main loop. For each job \`i\` whose time \`next\` has come, call \`run(i)\` and plan its next start one period after the **planned** one.

The version below misses jobs when the loop is slow and does not hit the exact millisecond. The clock can overflow, so compare with a difference.`,
      prelude: `
int runs[3];
void run(uint8_t i) { runs[i]++; }
`,
      starter: `typedef struct {
  uint16_t period;    // ms
  uint32_t next;      // time of the next start
} Job;

Job jobs[3] = {{5, 0}, {20, 0}, {100, 0}};

void run_due(uint32_t now) {
  for (int i = 0; i < 3; i++) {
    if (now % jobs[i].period == 0) run(i);
  }
}
`,
      tests: [
        { text: 'A fast loop, 100 ms: the first job runs 20 times.', setup: 'for (int t = 0; t < 100; t++) run_due(t);', call: 'runs[0]', expect: 20 },
        { text: 'A slow loop, one pass every 7 ms for 1 s: the 20 ms job still runs 50 times.', setup: 'for (int t = 0; t < 1000; t += 7) run_due(t);', call: 'runs[1]', expect: 50 },
        { text: 'The 100 ms job too: 10 times.', setup: 'for (int t = 0; t < 1000; t += 7) run_due(t);', call: 'runs[2]', expect: 10 },
        { text: 'Just before the overflow it is not yet time.', setup: 'jobs[0].next = 3;\nrun_due(0xFFFFFFFE);', call: 'runs[0]', expect: 0 },
        { text: 'After the overflow it is.', setup: 'jobs[0].next = 0xFFFFFFFE;\nrun_due(1);', call: 'runs[0]', expect: 1 },
      ],
      solution: `typedef struct {
  uint16_t period;    // ms
  uint32_t next;      // time of the next start
} Job;

Job jobs[3] = {{5, 0}, {20, 0}, {100, 0}};

void run_due(uint32_t now) {
  for (int i = 0; i < 3; i++) {
    if ((int32_t)(now - jobs[i].next) >= 0) {
      jobs[i].next += jobs[i].period;
      run(i);
    }
  }
}
`,
      hint: '`now - next` is a small positive number when the job is late. When it is too early, it is a huge unsigned number, or a negative one if you read it as `int32_t`.',
      why: '`next += period` keeps the average rate exact, like `vTaskDelayUntil`. With `next = now + period`, every delay would add up. This scheduler needs a few bytes and no extra stacks. Its limit: a job that works for 50 ms makes all others wait, because nobody can interrupt it. When that hurts, you need the RTOS.',
    },
    {
      id: 'race-and-mutex',
      kind: 'build',
      prompt: `Make a race condition visible, then repair it. The ESP32 is a microcontroller whose Arduino package already contains FreeRTOS. Use a real one or an [ESP32 in Wokwi](https://wokwi.com/projects/new/esp32).

\`\`\`c
#include <Arduino.h>

const int N = 500;
int total = 0;
SemaphoreHandle_t finished;

void worker(void *arg) {
  for (int i = 0; i < N; i++) {
    int copy = total;        // read
    vTaskDelay(1);           // on purpose: let the other task in
    total = copy + 1;        // write
  }
  xSemaphoreGive(finished);
  vTaskDelete(NULL);
}

void setup() {
  Serial.begin(115200);
  finished = xSemaphoreCreateCounting(2, 0);
  xTaskCreate(worker, "one", 2048, NULL, 1, NULL);
  xTaskCreate(worker, "two", 2048, NULL, 1, NULL);
  xSemaphoreTake(finished, portMAX_DELAY);
  xSemaphoreTake(finished, portMAX_DELAY);
  Serial.println(total);
}

void loop() { }
\`\`\``,
      steps: [
        'Predict the printed number for a correct program, and for a race in which both tasks read the same old value every time.',
        'Run it three times and write down the results.',
        'Create a mutex with `xSemaphoreCreateMutex()`. Take it before the read and give it back after the write, in both tasks.',
        'Run again, and compare the total and the time it takes.',
        'Replace the shared variable with a queue: both tasks send a 1, and a third task adds them up. No mutex is needed now. Explain why.',
      ],
      checks: [
        { ask: 'What total did you get with the race?', unit: '', min: 450, max: 750, low: 'Did both tasks finish? `setup` must take `finished` twice before it prints.', high: 'If you got exactly 1000, there was no race: is `vTaskDelay(1)` still between the read and the write?' },
        { ask: 'What total did you get with the mutex?', unit: '', min: 999.5, max: 1000.5, low: 'The mutex must cover the read, the wait and the write, and both tasks must use the same one.', high: 'Did you change `N`, or start a third task?' },
        {
          ask: 'Why does the version with the queue need no mutex?',
          options: [
            { text: 'Only one task still reads and writes the total', correct: true, why: 'The others only send messages. What is not shared does not need protection.' },
            { text: 'The queue is faster than a task switch', why: 'Speed does not remove a race. It only makes it rarer and harder to find.' },
            { text: 'The queue switches all interrupts off while it is used', why: 'It does that only for a few instructions, to protect itself. That would not protect your variable.' },
          ],
        },
      ],
      expect: 'Correct is 1000. With the race you get about 500, because both tasks wake on the same 1 ms tick, so they read the same old value almost every time. With the mutex you get exactly 1000, and it takes about 1 s instead of 0.5 s, because the 1 ms waits of the two tasks no longer overlap. With the queue, only one task touches the total, so nothing is shared. If the program restarts again and again, you probably used the mutex before you created it.',
    },
    numeric({
      id: 'queue-length',
      vars: { rate: [500, 1000, 2000], block: [20, 35, 50] },
      prompt: (v) => `Design decision. A sampling task puts ${v.rate} readings per second into a queue. The task that empties the queue writes to an SD card, and the card can block it for up to ${v.block} ms. What is the shortest queue, in readings, that loses nothing during that time?`,
      hint: 'How many readings arrive while nobody takes them out?',
      answer: (v) => Math.ceil((v.rate * v.block) / 1000),
      unit: '',
      tolerance: 0,
      solution: (v) => {
        const n = (v.rate * v.block) / 1000
        return `${v.rate} per second × ${v.block} ms = ${n}, so the queue needs at least **${Math.ceil(n)}** places. In practice take about twice that, and count how often the queue is full: a lost reading should leave a trace.`
      },
    }),
  ],
} satisfies Lesson

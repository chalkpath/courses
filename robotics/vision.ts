import { numeric } from '../../lib/numeric'
import { si } from '../../lib/si'
import type { Lesson } from '../../types'

const r = String.raw

export default {
  id: 'vision',
  title: 'Machine vision',
  goal: 'After this you can choose camera, lens, exposure and lighting for an inspection job, and measure parts in an image with OpenCV.',
  videos: [
    { id: '_EhY31MSbNM', focus: 'The pinhole model: how a point in space lands on the image, and why far things look small.' },
    { id: 'xz_KYfrtrQ0', focus: 'Bright field, dark field, coaxial, diffuse and back lighting, and when each one is used.' },
    { id: 'BA00xTv5-Z4', focus: 'Turning a grey image into black and white in OpenCV, including automatic levels with Otsu.' },
    { id: 'R848PB8SucA', focus: 'The steps a lens supplier follows to choose a lens for a given camera and distance.', optional: true },
    { id: 'nWxbEmhCunI', focus: 'An hour on lighting only: surfaces, wavelengths and filters.', optional: true },
  ],
  notes: r`
**A camera measures light, not objects. If good lighting makes the part clear, the software becomes easy.**

**Pinhole model.** A point at sideways distance $X$ and depth $Z$ lands on the sensor at

$$x = f\,\frac{X}{Z}$$

$f$ is the focal length. All lengths in the same unit. So for a field of view (FOV) of width $W$ on a sensor of width $w$: $f \approx w\,Z/W$. This holds when $Z$ is much larger than $f$.

**Resolution on the part:** $\text{mm per pixel} = W / N$, with $N$ pixels across.
- To *find* a defect, it should cover at least 3 to 4 pixels.
- Check width **and** height of the sensor.

**Motion blur** in pixels = speed × exposure time ÷ (mm per pixel). Keep it below about 0.5 to 1 pixel.

| Light | What it shows |
|---|---|
| Backlight, behind the part | outline, holes, size |
| Low-angle (dark field) | scratches, engraved text |
| Dome, diffuse | print on shiny or curved surfaces |
| Coaxial, along the lens axis | flat mirror-like surfaces |

**Thresholding** makes each pixel black or white: above the level = 255, else 0. *Otsu* picks the level from the histogram. It works when part and background form two clear groups. Uneven light breaks it: fix the light first, then try an adaptive threshold.

**Rule of thumb:** cover the station, use your own light, and lock exposure, gain and focus.

**Common mistake:** buying more megapixels to fix a bad picture. More pixels of a reflection are still a reflection.
`,
  exercises: [
    numeric({
      id: 'smallest-defect',
      vars: { w: [0.1, 0.16, 0.32], n: [1280, 1920, 2448] },
      prompt: (v) => r`A camera with ${v.n} pixels across looks at a field of view ${si(v.w, 'm')} wide. Your rule is: a defect must cover at least 4 pixels to be found. What is the **smallest defect width** you can promise?`,
      hint: 'How wide is one pixel on the part?',
      answer: (v) => (4 * v.w) / v.n,
      unit: 'm',
      solution: (v) => r`One pixel covers ${si(v.w, 'm')} ÷ ${v.n} = ${si(v.w / v.n, 'm')}.

4 pixels: **${si((4 * v.w) / v.n, 'm')}**

This assumes a sharp image with good contrast. A blurred or weak defect needs more.`,
    }),
    numeric({
      id: 'size-from-pixels', reps: 3,
      vars: { w: [0.12, 0.2, 0.3], n: [1280, 1920], px: [48, 160, 325] },
      prompt: (v) => r`A picture is ${v.n} pixels wide and shows ${si(v.w, 'm')} of the belt. A part in it is ${v.px} pixels wide. How **wide** is the part really?`,
      hint: 'First find how much one pixel covers.',
      answer: (v) => (v.px * v.w) / v.n,
      unit: 'm',
      solution: (v) => r`One pixel: ${si(v.w, 'm')} ÷ ${v.n} = ${si(v.w / v.n, 'm')}. The part: ${v.px} × ${si(v.w / v.n, 'm')} = **${si((v.px * v.w) / v.n, 'm')}**.

An error of one pixel at each edge is ${si((2 * v.w) / v.n, 'm')}, or ${((200) / v.px).toFixed(1)} % of this part. Small parts need more pixels for the same accuracy.`,
    }),
    numeric({
      id: 'focal-length',
      vars: { sensor: [4.8e-3, 7.2e-3, 8.8e-3], z: [0.3, 0.4, 0.5], w: [0.12, 0.15] },
      prompt: (v) => r`The sensor is ${si(v.sensor, 'm')} wide. The lens is ${si(v.z, 'm')} above the belt and must see a width of ${si(v.w, 'm')}. Which **focal length** does the pinhole model give?`,
      hint: 'The two triangles on each side of the pinhole have the same shape.',
      answer: (v) => (v.sensor * v.z) / v.w,
      unit: 'm',
      solution: (v) => {
        const mm = (v.sensor * v.z * 1000) / v.w
        const stock = [6, 8, 12, 16, 25, 35, 50].filter((x) => x <= mm).at(-1)!
        return r`f = w × Z ÷ W = ${si(v.sensor, 'm')} × ${si(v.z, 'm')} ÷ ${si(v.w, 'm')} = **${si(mm / 1000, 'm')}**

Common lenses are 6, 8, 12, 16, 25, 35 and 50 mm. The ${stock} mm lens shows the full width. ${stock === mm ? 'It fits exactly.' : 'A shorter lens sees a little more than you need, a longer one would cut off the edges.'}`
      },
    }),
    numeric({
      id: 'exposure-limit',
      vars: { v: [0.2, 0.5, 1], res: [0.05e-3, 0.1e-3, 0.2e-3] },
      prompt: (v) => r`Parts move under the camera at ${si(v.v, 'm/s')}. One pixel covers ${si(v.res, 'm')} on the part. The motion blur may be at most half a pixel. What is the **longest exposure time**?`,
      hint: 'How far may the part move while the shutter is open?',
      answer: (v) => (0.5 * v.res) / v.v,
      unit: 's',
      solution: (v) => r`Allowed movement: 0.5 × ${si(v.res, 'm')} = ${si(0.5 * v.res, 'm')}.

Time = distance ÷ speed = ${si(0.5 * v.res, 'm')} ÷ ${si(v.v, 'm/s')} = **${si((0.5 * v.res) / v.v, 's')}**

Such a short exposure needs a lot of light. Use a strong LED that flashes together with the shutter, and a *global shutter* camera, which exposes all rows at once.`,
    }),
    {
      id: 'uneven-light', kind: 'sketch',
      prompt: 'In even light the background has the grey value 60 and the two parts have 190. The parts cover the pixels **100 to 200** and **400 to 500**. Now the light falls from 100 % at the right edge to 30 % at the left edge (dashed, in percent). Every grey value shrinks with it. Draw the grey values along this line.',
      x: { label: 'Pixel', min: 0, max: 640 }, y: { label: 'Grey value', min: 0, max: 255 },
      handles: [50, 150, 300, 450, 600], target: (p) => ((p >= 100 && p <= 200) || (p >= 400 && p <= 500) ? 190 : 60) * (0.3 + (0.7 * p) / 640), tolerance: 14,
      given: [{ label: 'light in %', f: (p) => 100 * (0.3 + (0.7 * p) / 640) }],
      hint: 'For each point: which value would it have in even light, and what part of the light is left there?',
      why: 'The left part has only 88, the right one 151. The background goes from 21 to 57. A fixed threshold of 125 from the even picture loses the left part completely. A lower one of about 70 would still work here, but with little room. Better light is worth more than a clever threshold.',
    },
    {
      id: 'threshold-lab', kind: 'lab', lab: 'threshold',
      prompt: 'Find 8 parts in a grey picture. Compare a lamp from above with a backlight, see how the threshold moves the edges of a part, and find out how few pixels are enough.',
    },
    {
      id: 'match-light', kind: 'match',
      prompt: 'Match each inspection with the light that makes it easy.',
      pairs: [
        ['Measure the diameter of a hole through a metal plate', 'Backlight behind the part'],
        ['Find fine scratches on a smooth dark surface', 'Low-angle light from the side'],
        ['Read print on a shiny, curved can', 'Dome light from all directions'],
        ['See marks on a flat silicon wafer that acts like a mirror', 'Coaxial light along the lens axis'],
      ],
      why: 'A backlight gives a pure black and white outline. Low-angle light misses the lens except where a scratch throws it upwards. A dome removes bright spots on curved, shiny parts. Coaxial light comes straight back from a flat mirror surface, so marks look dark.',
    },
    {
      id: 'count-in-a-row', kind: 'code',
      prompt: 'A line camera gives one row of grey values. Write `count_parts(row, n, level)`. A part is a group of neighbouring pixels **above** `level`. Groups of 1 or 2 pixels are noise and do not count. A part may touch the end of the row.',
      starter: `int count_parts(const uint8_t *row, int n, uint8_t level) {
  int parts = 0;
  for (int i = 0; i < n; i++) {
    if (row[i] > level) parts++;
  }
  return parts;
}
`,
      tests: [
        { text: 'Two parts.', setup: 'uint8_t r[] = {20, 200, 210, 205, 20, 22, 199, 201, 200, 202, 21};', call: 'count_parts(r, 11, 120)', expect: 2 },
        { text: 'A bright speck of two pixels is ignored.', setup: 'uint8_t r[] = {20, 200, 210, 205, 20, 250, 250, 20, 20};', call: 'count_parts(r, 9, 120)', expect: 1 },
        { text: 'The last part touches the edge.', setup: 'uint8_t r[] = {20, 20, 20, 200, 210, 205};', call: 'count_parts(r, 6, 120)', expect: 1 },
        { text: 'The level itself is not above the level.', setup: 'uint8_t r[] = {120, 120, 120, 120};', call: 'count_parts(r, 4, 120)', expect: 0 },
        { text: 'A white row is one part.', setup: 'uint8_t r[] = {255, 255, 255, 255, 255};', call: 'count_parts(r, 5, 120)', expect: 1 },
      ],
      solution: `int count_parts(const uint8_t *row, int n, uint8_t level) {
  int parts = 0, width = 0;
  for (int i = 0; i < n; i++) {
    if (row[i] > level) width++;
    else width = 0;
    if (width == 3) parts++;
  }
  return parts;
}
`,
      hint: 'Count how many bright pixels in a row you have seen. At which width do you know that it is a real part?',
      why: 'Counting at the moment when the width reaches 3 needs no special case for the end of the row. The minimum size is the simplest noise filter in vision, and in OpenCV it is the check of the contour area.',
    },
    {
      id: 'remove-the-specks', kind: 'grid', look: 'timing',
      prompt: 'Another way to remove noise from a black and white row. **Erode**: a pixel stays 1 only if it and both neighbours are 1. **Dilate** the result: a pixel becomes 1 if it or a neighbour is 1. Outside the row everything is 0.',
      rows: [
        { label: 'image', given: '0001111110001000' }, { label: 'eroded', answer: '0000111100000000' }, { label: 'dilated', answer: '0001111110000000' },
      ],
      hint: 'Erosion takes one pixel away at each edge. What is left of a group that is only one pixel wide?',
      why: 'The speck has no pixel with two bright neighbours, so it disappears and cannot come back. The large part loses one pixel at each side and gets it back. In OpenCV this pair is called "opening", and its size must be smaller than your smallest part.',
    },
    {
      id: 'find-the-centre', kind: 'code',
      prompt: 'A robot must grip a part in the middle. Write `centre(row, n, level)`: the average **position** of all pixels above `level`, as a float. Pixel 0 is the first one. Return −1 if there is no bright pixel. The starter gives whole numbers only, and it crashes on an empty belt.',
      starter: `float centre(const uint8_t *row, int n, uint8_t level) {
  int sum = 0, count = 0;
  for (int i = 0; i < n; i++) {
    if (row[i] > level) { sum += i; count++; }
  }
  return sum / count;
}
`,
      tests: [
        { text: 'A part on the pixels 2, 3 and 4.', setup: 'uint8_t r[] = {0, 0, 200, 200, 200, 0};', call: 'centre(r, 6, 100)', expect: 3, tolerance: 0.001 },
        { text: 'On 2 to 5 the middle lies between two pixels.', setup: 'uint8_t r[] = {0, 0, 200, 200, 200, 200};', call: 'centre(r, 6, 100)', expect: 3.5, tolerance: 0.001 },
        { text: 'An empty belt.', setup: 'uint8_t r[] = {0, 0, 0};', call: 'centre(r, 3, 100)', expect: -1, tolerance: 0.001 },
        { text: 'A long part on a row of 400 pixels.', setup: 'uint8_t r[400];\nfor (int i = 0; i < 400; i++) r[i] = i >= 100 ? 200 : 0;', call: 'centre(r, 400, 100)', expect: 249.5, tolerance: 0.01 },
      ],
      solution: `float centre(const uint8_t *row, int n, uint8_t level) {
  long sum = 0;
  int count = 0;
  for (int i = 0; i < n; i++) {
    if (row[i] > level) { sum += i; count++; }
  }
  if (count == 0) return -1;
  return (float)sum / count;
}
`,
      hint: 'Three things to repair: the kind of division, the case without pixels, and the largest number that fits into the sum.',
      why: 'The average of many pixels is finer than one pixel: with a clean edge a tenth of a pixel is realistic. The sum of positions grows fast, 74 850 in the last test, so it needs a long.',
    },
    {
      id: 'afternoon-fault', kind: 'choice',
      prompt: 'An inspection with a fixed threshold works every morning. On sunny afternoons it rejects good parts near the window side of the image. The camera uses automatic exposure. What is the best repair?',
      hint: 'What changed between morning and afternoon: the parts, the code, or the light?',
      options: [
        { text: 'Cover the station, use its own light and lock the exposure', correct: true, why: 'Sunlight changes the picture from one side. Shielding it and fixing the camera settings removes the cause, so the old threshold is right all day.' },
        { text: 'Raise the fixed threshold until the afternoon parts pass', why: 'Then the morning parts fail. One level cannot suit two different lighting conditions.' },
        { text: 'Replace the camera with one that has twice the pixels', why: 'The part is large enough already, because it works in the morning. More pixels show the same uneven light.' },
        { text: 'Use Otsu, since it finds the right level for any picture', why: 'Otsu picks one level for the whole image. With light falling from one side, no single level separates part and background everywhere.' },
      ],
    },
    {
      id: 'measure-discs', kind: 'build',
      prompt: `Measure five discs in a test image that the script draws itself. One disc is the wrong size. The scale is 0.1 mm per pixel.

\`\`\`python
import cv2
import numpy as np

img = np.full((480, 640), 60, np.uint8)
for x, y, radius in [(120, 120, 40), (320, 120, 40), (520, 120, 40), (220, 320, 40), (420, 320, 25)]:
    cv2.circle(img, (x, y), radius, 190, -1)
noise = np.random.default_rng(1).normal(0, 12, img.shape)
img = np.clip(img + noise, 0, 255).astype(np.uint8)

# Step 3: img = np.clip(img * np.linspace(0.3, 1, 640), 0, 255).astype(np.uint8)

level, mask = cv2.threshold(img, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
print('level', level)
for c in contours:
    if cv2.contourArea(c) > 200:
        (x, y), radius = cv2.minEnclosingCircle(c)
        print(round(x), round(y), f'{2 * radius * 0.1:.1f} mm', cv2.contourArea(c))
cv2.imwrite('mask.png', mask)
\`\`\``,
      steps: [
        'Install the library with `python3 -m pip install opencv-python` (inside a virtual environment) and run the script.',
        'Which disc is wrong? Open `mask.png` and find it there.',
        'Remove the text `# Step 3: ` to add light that is weak on the left. Run again and compare the areas.',
        'Replace the threshold line by a fixed level: `level, mask = cv2.threshold(img, 125, 255, cv2.THRESH_BINARY)`. Try it with and without the uneven light.',
        'Optional: photograph coins on dark paper from above, with a ruler in the picture. Find your own mm per pixel and measure the coins.',
      ],
      checks: [
        { ask: 'Diameter of the wrong disc', unit: 'm', min: 4.7e-3, max: 5.3e-3, low: 'The script prints the diameter already. Do not divide by two again.', high: '8.0 mm is the good size. Look for the one line that is different. Type the unit too, for example 7 mm.' },
        { ask: 'Area of the disc at (120, 120) with the uneven light and Otsu, in square pixels', unit: '', min: 1700, max: 3000, low: 'If the disc is missing, the fixed level is active. Put the Otsu line back.', high: 'About 4900 is the value in even light. Check that the line of step 3 runs before the threshold.' },
        { ask: 'What does the fixed level of 125 do in the uneven light?', options: [
          { text: 'It loses the discs on the left and keeps those on the right', correct: true, why: 'On the left even a bright disc stays below 125, because less than half of the light is left there.' },
          { text: 'It finds all discs, because the level does not change', why: 'The level is the same, but the picture is not. Check that the light line is active in this run.' },
          { text: 'It makes all discs smaller by the same amount', why: 'The error depends on the place. The right side has almost full light and stays correct.' },
        ] },
      ],
      expect: 'First run: level 112, four discs of 8.0 mm and one of 5.0 mm at (420, 320). With uneven light, Otsu picks about 81 and the left disc at (120, 120) loses about half its area (roughly 2300 instead of 4900 square pixels), while the others stay correct. The part did not change, only the light. Fixed level 125 works in even light and fails on the left side in uneven light. With real coins, expect errors of a few percent if the camera is not exactly above them.',
    },
    {
      id: 'choose-camera', kind: 'choice',
      prompt: 'You must find holes of 0.5 mm in plates. The field of view is 240 mm × 180 mm, and each hole must cover at least 4 pixels. All cameras are fast enough, and price rises with resolution. Which sensor do you order?',
      hint: 'Calculate the needed pixels for the long side and also for the short side.',
      options: [
        { text: '2448 × 2048 pixels', correct: true, why: 'One pixel may cover 0.5 ÷ 4 = 0.125 mm. So you need 240 ÷ 0.125 = 1920 across and 180 ÷ 0.125 = 1440 down. This sensor passes both with some margin.' },
        { text: '1920 × 1200 pixels', why: 'The width is just enough, but the height needs 1440 pixels. Seeing 180 mm with 1200 rows gives 0.15 mm per pixel, so a hole covers only 3.3 pixels.' },
        { text: '1280 × 1024 pixels', why: 'At 240 mm wide, one pixel covers 0.19 mm. A 0.5 mm hole is then only 2.7 pixels wide.' },
        { text: '5120 × 5120 pixels', why: 'It would find the holes, but it has about nine times the pixels you need. You pay for the sensor, a larger lens and more computing without a benefit.' },
      ],
    },
  ],
} satisfies Lesson

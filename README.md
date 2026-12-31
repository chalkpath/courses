# Chalkpath courses

The courses of [Chalkpath](https://github.com/chalkpath/app). The first graduation is **Electronics and mechatronics**: from zero to circuit designer, 17 courses in four stages.

One folder per course, one file per lesson. `index.ts` puts the courses in stages; each course's own `index.ts` names what it requires.

The lessons are TypeScript today and will move to Chalkpath's own course language. Until then this repository is used from inside the app: clone it into `src/content` there, then

```bash
bun run check        # all courses, or: bun run check dc
```

works out every formula, solves every circuit, runs every program and looks for every video.

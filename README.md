# Chalkpath courses

The courses of [Chalkpath](https://github.com/chalkpath/app). The first graduation is **Electronics and mechatronics**: from zero to circuit designer, 17 courses in four stages.

```text
courses.yaml                    which courses there are, in which order, and what each one needs
courses/ELE101/course.html      a course: its lessons, project, resources and symbols
courses/ELE101/dividers.html    a lesson: videos, notes and exercises
channels.yaml                   YouTube channels worth following
professor.md                    what the AI teacher has to know about this field
videos.yaml                     titles and lengths of the videos, written by the checker
```

A lesson is a text file with tags, like a web page. The [guide](https://github.com/chalkpath/app/blob/main/docs/language.md) explains them all, and `courses/ELE101/ohms-law.html` is a good one to look at first.

## Change a lesson

1. Clone the app, and this repository into its folder `courses`.
2. In the app, `bun install` and `bun run dev`: the page follows every save.
3. `bun run check --offline` proves everything: it works out every formula with all its numbers, solves every circuit, runs every program and tries the goals of every lab. `bun run check ELE101` does it for one course and also looks for its videos and links.

Never change the code of a course, the name of a lesson file or the `id` of an exercise or a skill: the progress of the learners hangs on them.

Our own courses promise more than the language asks for. A lesson has 3 to 6 skills and at least two exercises for each, a question has at least three options, and every wrong option says which mistake leads to it.

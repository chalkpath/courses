# Chalkpath courses

The courses of [Chalkpath](https://github.com/chalkpath/app): electronics, programming, mechanics and control, from zero. Every course stands alone. Two learning paths collect them towards a goal: **Electronics and mechatronics** (`EMEC-01`) and **Embedded developer** (`EMBD-01`).

```text
repository.yaml                 title, authors, and what the courses are about
paths/EMEC-01.yaml              a learning path: its goal, and its courses in stages
courses/ELE101/course.html      a course: what it needs, its lessons, project, resources and symbols
courses/ELE101/dividers.html    a lesson: videos, notes and exercises
courses/ELE101/videos.yaml      titles and lengths of its videos, written by the checker
channels.yaml                   YouTube channels worth following
professor.md                    what the AI teacher has to know about this field
NEWS.md                         what is new, for the learners
```

A lesson is a text file with tags, like a web page. The [guide](https://github.com/chalkpath/app/blob/main/docs/language.md) explains them all, and `courses/ELE101/ohms-law.html` is a good one to look at first.

## Change a lesson

1. Clone the app, and this repository into its folder `courses`.
2. In the app, `bun install` and `bun run dev`: the page follows every save.
3. `bun run check --offline` proves everything: it works out every formula with all its numbers, solves every circuit, runs every program and tries the goals of every lab. `bun run check ELE101` does it for one course and also looks for its videos and links.

## Add a course or a path

A course is a new folder in `courses/`, named by its code: 2 to 4 letters and 3 digits, the first digit is the level. There is no list to add it to. Say in its `requires` which courses come before it.

A path is a new file in `paths/`. It names courses that exist, also those of other repositories, and never copies anything: what somebody has done in a course counts in every path that has it.

## Tell the learners

Write what you did into `NEWS.md`, commit, push. Learners get both with the next sync: the app looks for a new version of these courses when it starts and every six hours. The newest stands on top and is the first thing that they see on Home, so begin with a heading and the few lines that matter most. A link names the file, such as `courses/ELE101/ohms-law.html`, so it works here and in the app.

## Keep the names

Never change the code of a course, the name of a lesson file or the `id` of an exercise or a skill: the progress of the learners hangs on them.

Our own courses promise more than the language asks for. A lesson has 3 to 6 skills and at least two exercises for each, a question has at least three options, and every wrong option says which mistake leads to it.

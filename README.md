# Chalkpath courses

The courses of [Chalkpath](https://github.com/chalkpath/app): electronics, programming, mechanics and control, from zero. Every course stands alone. Two learning paths collect them towards a goal: **Electronics and mechatronics** (`EMEC-01`) and **Embedded developer** (`EMBD-01`).

```text
repository.yaml                 title, authors, and what the courses are about
paths/EMEC-01.yaml              a learning path: its goal, and its courses in stages
courses/ELE101/course.html      a course: what it needs, its lessons, project, resources and symbols
courses/ELE101/dividers.html    a lesson: videos, notes and exercises
courses/ELE101/videos.yaml      titles, channels and lengths of its videos, written by the checker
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

Write what you did into `NEWS.md`, commit, push. Learners get both with the next sync: the app looks for a new version of these courses when it starts and every six hours. The newest stands on top and is the first thing that they see on the start screen, so begin with a heading and the few lines that matter most. `bun run translate names pt-BR` in the folder of the app translates what is new in it into `NEWS.pt-BR.md`; until then it is shown in English above the older ones. A link names the file, such as `courses/ELE101/ohms-law.html`, so it works here and in the app.

## Videos of other people

Many lessons use videos from YouTube. They are the work of the people who made them, and we always say whose: the app names the channel under every video, in every list and on the page of the course, and invites the learners to subscribe. `bun run check` writes the name and the address of the channel into `videos.yaml`, and says when one is missing.

A course shows these videos through YouTube's own player and in no other way. No copies, no downloads, no pictures cut out of them. When your notes speak about a video, name its channel.

Is a video yours, and you do not want it here? Open an issue at https://github.com/chalkpath/courses/issues with its address, and we take it out.

## Keep the names

Never change the code of a course, the name of a lesson file or the `id` of an exercise or a skill: the progress of the learners hangs on them.

Our own courses promise more than the language asks for. A lesson has 3 to 6 skills and at least two exercises for each, a question has at least three options, and every wrong option says which mistake leads to it.

## Other languages

`courses/ELE101/pt-BR/` has the texts of ELE101 in Brazilian Portuguese, `glossary.pt-BR.yaml` the words that are fixed. Corrections by hand are welcome there: they stay when the course is translated again.

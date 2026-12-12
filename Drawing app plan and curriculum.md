# Drawing app: plan and curriculum

Dec 12, 2026 · @Jayaprakash

## Product overview

The app takes a learner from first lines to professional work through short lessons, deliberate practice and specific feedback. It launches on the web, then moves to Android and later other platforms.

Every lesson follows one loop:

1. **Watch:** a short demonstration of one skill.
2. **Trace:** follow step-by-step guides that fade out.
3. **Draw:** repeat it unaided, on screen or on paper.
4. **Get feedback:** see what worked and one or two things to fix.
5. **Redraw:** apply the fix and compare both attempts.

Learners share a common foundation, then choose realism and portraits, anime and manga, or digital illustration. Sketching fundamentals sit underneath all three.

## Curriculum

Six levels run from motor control to portfolio work, with the style track chosen at level 4. A learner advances by passing a checkpoint drawing, not by finishing lessons. Durations are estimates at about 30 minutes of practice a day.

| Level | Skills | Checkpoint drawing | Estimate |
| --- | --- | --- | --- |
| 1. First marks | Line control, ellipses, basic shapes, pressure | A page of clean lines, ellipses and boxes | 3–4 weeks |
| 2. Seeing | Proportion, angles, negative space, contour | A still life in accurate outline | 6 weeks |
| 3. Form and light | 1–3 point perspective, volumes, values, shading | A shaded interior or object study | 8–10 weeks |
| 4. Figure and face | Gesture, anatomy basics, head construction, hands | A posed figure and a head study | 12 weeks |
| 5. Style and colour | Track work, composition, colour, digital tools | A finished illustration | 12–16 weeks |
| 6. Professional | Character or client briefs, speed, critique, portfolio | Five portfolio pieces to a brief | 6 months or more |

Style tracks at levels 4–6:

- **Realism and portraits:** likeness, skin and hair values, edges, lighting setups.
- **Anime and manga:** stylised proportions, expressions, clothing folds, panels and inking.
- **Digital illustration:** layers, brushes, colour and light, backgrounds, rendering.

## Practice and feedback

All four practice modes share the same lessons, so learners can switch between screen and paper.

| Mode | How it works | Ships in |
| --- | --- | --- |
| On-screen canvas | Pressure-aware brushes, undo, layers added later | First version |
| Tracing guides | Stroke-by-stroke overlays that fade with each attempt | First version |
| Paper upload | Photo is cropped and straightened before review | Second stage |
| AI feedback | A vision model reviews the drawing against a lesson rubric | Second stage |

Feedback has two layers. Simple geometry checks (line smoothness, closeness to a guide) run in the app instantly and at no cost. The AI model handles judgement calls such as proportion, values and composition.

Each AI review should name one strength and at most two fixes, tied to the rubric. It should not give a single score out of 100, which discourages beginners and is hard to make consistent. Test it on real beginner drawings before trusting it at higher levels.

## Screens

Nine screens cover the whole app, designed for a phone first so the Android version needs little rework.

&#91;embedded content: screen flow · 9 screens\]

| Screen | What is on it | Main action | Stage |
| --- | --- | --- | --- |
| Welcome and sign-in | Short intro, sign-in, try as guest | Start | Guest first, accounts in 3 |
| Skill check | Three quick drawing tasks, skippable | Place at a level | 4 |
| Home: lesson path | Levels, next lesson, daily streak | Continue | 2 |
| Lesson demo | Animated strokes, short tips, replay | Practise | 2 |
| Canvas and tracing | Brush, size, eraser, undo, guide opacity | Submit | 1–2 |
| Paper photo upload | Camera or file, crop, straighten | Send for review | 3 |
| Feedback and compare | One strength, up to two fixes, before and after | Redraw or next | 3 |
| Progress and gallery | Past drawings, skills completed | Compare attempts | 2 |
| Profile and settings | Track choice, daily goal, privacy, delete data | Save | 3 |

Stages refer to the roadmap steps. The canvas gets the most space: tools sit in one bottom bar on phones and a side bar on wider screens.

## Tech stack

Build one web app and package it for Android later, so lessons and canvas code are written once.

| Part | Suggested choice | Why |
| --- | --- | --- |
| Web app | React, TypeScript, Vite | Common, well supported by AI coding tools |
| Canvas | HTML Canvas with Pointer Events, perfect-freehand for strokes | Handles mouse, finger and stylus pressure |
| Lessons | JSON files with SVG stroke guides | Add lessons without changing code |
| Accounts and storage | Supabase or Firebase | Login, progress and drawing uploads |
| AI feedback | A vision model API called from a server function | Keeps the API key off the device |
| Android | Capacitor wrapper | Reuses the web code; iOS possible later |

Stylus feel on low-end Android phones is the main unknown. Test the canvas on a real device in the first stage, before committing to the wrapper.

## Roadmap and risks

Ship a small version with level 1 only, then grow once people finish it.

1. **Canvas:** brushes, undo, save, tested on phone and desktop.
2. **Level 1:** 10–12 lessons with tracing guides and progress tracking.
3. **Feedback:** accounts, photo upload and AI review.
4. **Levels 2–3:** then try them with 10–20 beginners.
5. **Android:** wrap, test and publish.
6. **Levels 4–6:** add style tracks one at a time.

Main risks:

- **Lesson content:** this is likely more work than the code. Draw it yourself or hire an artist, and use only material you have rights to.
- **AI cost:** cap reviews per user per day.
- **Children using it:** uploads and accounts bring extra privacy duties.
- **Drop-off:** keep lessons to 10–15 minutes and show before-and-after progress.

**English** | [العربية](README.ar.md)

# Digital Safety Lab

A 3D browser game about keeping your own things safe. Every account is a locker door, and every password is its key. Set things up, let a week pass, and see which doors hold. English and Arabic.

**[Play it in your browser](https://bouazizfortas95.github.io/digital-safety-lab/)**

The game only shows how to protect yourself. It never explains how somebody breaks in, and the player is always the owner of the home. It never asks for a password: the words in it are drawn from a list of its own, and nobody should use them. Nothing you do is sent anywhere.

## Screenshots

![The main menu: a cabinet of six doors, each with a key, and a desk with devices](docs/screenshots/home.jpg)

| | |
| --- | --- |
| ![Three open doors with the same red key](docs/screenshots/week.jpg) One key for three doors: one stolen list opens all of them | ![A posted picture that shows a house number and travel dates](docs/screenshots/repair.jpg) A repair: what does this picture tell 340 contacts? |
| ![A false message with its full address and its link](docs/screenshots/letters.jpg) Real or false? The full address and the link say more than the name | ![Two words as a password, found after five minutes](docs/screenshots/academy.jpg) The academy: how long does a password hold? |

<img src="docs/screenshots/mobile.jpg" width="280" alt="Phone layout"> <img src="docs/screenshots/ar/mobile.jpg" width="280" alt="Phone layout in Arabic">

## What you can do

| Mode | Content |
| --- | --- |
| Learning ladder | 6 levels for a class, from a lost key to the exam |
| Missions | 10 guided lessons: one password for each door, passwords that cannot be guessed, the second step, a lost phone, photos in three places, what a picture tells, false messages, guests in the Wi-Fi, the password manager, and winning an account back |
| Repairs | 10 homes with a weak spot: a birthday as a password, a copy that is always plugged in, a curious torch app, or a stranger who keeps coming back |
| Exam | 3 homes to protect with as few changes as possible: a family, a youth club, and a trip. There is a grade at the end |
| Free lab | A home of your own and a week that you make up day by day, or one of two finished examples. It is saved in your browser |
| Academy | 14 short topics and two experiments: how long a password holds, and who may know what |

Two doors with the same password carry a key of the same colour and shape, so shared passwords can be seen before anything happens.

The strip below the picture is the week. Each day brings one event or none, and the report says what was lost, and also what held and why. The same home and the same week always give the same result, so two weeks can be compared that differ in one setting.

Everything you can do in the 3D view also works from the panel with the keyboard.

## Learning ladder

![The learning ladder with level 2 open](docs/screenshots/ladder.jpg)

Six levels lead through the same missions, repairs and exams that the main menu offers. Nothing is locked, and a result counts in both places.

| Level | Name | Content |
| --- | --- | --- |
| 0 | A first look | Four small tasks: find the doors that a lost key opens, make a password that lasts 100 years, sort what is for everybody and what is for nobody, and say why the photos are not gone |
| 1 | Good keys | A password for each door, and none that can be guessed |
| 2 | A second bolt | The second step, the screen lock and printed codes, and three repairs |
| 3 | What is yours | Copies, pictures and curious apps, and three repairs |
| 4 | Friend or stranger? | False messages, guests in the Wi-Fi and updates, and two repairs |
| 5 | Everything together | The password manager, winning an account back, two repairs, the three exams and the free lab |

- Every level can be opened directly, also with a link: add `?tier=3` to the address. The button "Copy the link to this level" does it for you.
- In levels 0 to 4 neither time nor mistakes are counted.
- "What now?" first says what to do. Only the second press makes a move, and only one, and that costs a star.
- After each mission there is one question. Every answer gets a reply, and the next task opens after the right one.
- Each level has a note for the leader of the group, such as how to draw words with dice, and that nobody says a real password aloud.
- The panel shows only the settings that the level needs. "Show all settings" lifts this.

## Run

    npm install
    npm run dev        # development server
    npm run build      # production files in dist/
    npm run preview    # serve the production build
    npm test           # week, guessing, mission, repair, exam, ladder, question, save and translation tests

The production build must be opened through a web server, not as a local file.

## What is simulated

Modelled:

- a stolen list of passwords, and every other door that the same password opens
- the mailbox as the master key: whoever is in it can have new passwords sent for the other accounts
- the second step, the printed codes for a lost phone, and that a code given away opens the door all the same
- a lost device with and without a screen lock
- copies of photos on devices, on a drive that is plugged in or lies in a drawer, and in the cloud
- updates, a guest network, and the password on the sticker of the router
- what a posted picture shows and who can see it, and what an app may use
- the right order when an account was taken: a clean device, a new password, everybody else signed out, and the address for new passwords

Simplified:

- The week leaves nothing to chance. In real life a weak password may hold for years, and a good one can be stolen all the same.
- The guessing times count on 100,000 tries a second. Against a badly protected list there are far more, and against a sign-in page far fewer.
- The time for words counts on a list of 7,776 words, as used for drawing words with dice. The game itself shows only a few words of its own.
- A person in this game can remember three passwords. Real people differ.
- An update closes every known hole, and a harmful program always gets in where one is open.
- The second step always stops a stranger who has only the password. Real ones differ in strength.

All addresses in the messages end in `.example`, which belongs to nobody. No real company, website or app appears.

This game does not replace help. If an account was really taken, or somebody threatens you, talk to an adult you trust.

The sounds are made by the program and were not checked by ear. The phone layout was checked in a browser at phone size, not on a real phone.

## Structure

| Folder | Purpose |
| --- | --- |
| `src/engine` | Pure logic. `parts.ts` (accounts, devices, places, apps), `board.ts` (a home and the actions on it), `sim.ts` (lets a week pass), `guess.ts` (how long a password holds), `letters.ts` (the messages), `goals.ts` (mission steps and tests), `content.ts` (missions, faults, exams), `tiers.ts` (the learning ladder), `score.ts` |
| `src/scene` | 3D cabinet, desk, wall, camera |
| `src/ui` | Menus, settings, the week, academy, learning ladder |
| `src/i18n` | All text, `en.ts` and `ar.ts` |
| `src/store` | Game state, saved in the browser |
| `src/audio` | Synthesised sounds |

`apply(board, action)` never changes its input. The game, the "Show me" button and the tests all use it.

## Adding a fault

Add an entry to `FAULTS` in `src/engine/content.ts`: `make` builds the home with the weak spot, `checks` lists what must hold and `cure` is the repair. Then add its text to `en.ts` and `ar.ts`. The tests check that the home fails before the cure and passes after it.

New content should stay on the side of the owner: say what protects, and not how an attack is done.

## License

[MIT](LICENSE)

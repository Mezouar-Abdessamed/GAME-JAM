# PASS OR PERISH

> *Students either PASS... or PERISH.*

PASS OR PERISH is a 2D fantasy exam-battler that runs in the browser. The player explores a haunted Computer Science department, answers exam questions set by three cursed professors, and fights them in side-scrolling duels when the exam is lost.

Made for a Game Jam with the theme **"2D Fantasy Games"**.

## Trailer

[![PASS OR PERISH - Official Trailer](https://img.youtube.com/vi/ft8W9pAXb8g/hqdefault.jpg)](https://youtu.be/ft8W9pAXb8g)

[▶ Watch the trailer on YouTube](https://youtu.be/ft8W9pAXb8g)

## Table of contents

- [Trailer](#trailer)
- [Overview](#overview)
- [Features](#features)
- [Story](#story)
- [Playable characters](#playable-characters)
- [Bosses and encounters](#bosses-and-encounters)
- [Game mechanics](#game-mechanics)
- [Implementation status](#implementation-status)
- [Controls](#controls)
- [Installation and running locally](#installation-and-running-locally)
- [Developer workspace](#developer-workspace)
- [Map geometry notes](#map-geometry-notes)
- [Project structure](#project-structure)
- [Technologies](#technologies)
- [Credits](#credits)
- [Game Jam information](#game-jam-information)

## Overview

The game has two modes:

- **Exploration mode:** the player walks through a university campus and a three-floor department in a top-down view, talks to a guard, and chooses which boss to face.
- **Duel mode:** the player fights a boss in a side view. Each boss has an exam that is played first, and the duel starts only when the player runs out of exam chances.

A run follows this order:

1. **Tutorial:** the player starts outside the department and talks to the Guard, who explains the story, the rules and the controls. The Guard can be consulted again at any time.
2. **Main challenge:** the player enters the department and faces the three bosses in any order.
3. **Ending:** after the third boss is defeated, a finale screen shows the result.

## Features

- Four playable heroes, each with a distinct element and two magic skills.
- Three bosses, each with an exam encounter and a side-scrolling duel.
- A campus and a three-floor department with doors, staircases, an in-game map and inspectable objects.
- A Guard character who provides the tutorial.
- Statistics (HP, EC, LP) and a choice of one reward after each boss.
- Title screen, hero selection, loading screen, options panel, pause menu, death screen and finale screen.
- Separate music for the menu, the campus, the department, each boss fight and the ending, with volume control.

## Story

Students at the university have started to disappear. No trace is left behind, and the university's records are erased as well: names, photos, grades and accounts. Some students and teachers behave as if the missing people never existed.

The player receives a message from a missing friend:

> "Something is wrong in the Computer Science department. Whoever goes in never comes out. The corridors are empty and strange. The guard keeps talking about curses and magic. I'm going to find him and talk to him."

The friend does not answer again, so the player goes to the university.

At the entrance, the Guard explains what happened. One night a strange energy passed through the department building and the computer screens began to flicker. The darkest feelings of three professors became three curses, and the department turned into a prison. The curses hunt students who cannot pass their trials. The same aura grants magical powers to anyone who approaches it.

> "Once you enter, there's no turning back."
> "Then I'll just have to survive."
> "Welcome to the Department of Computer Science, where students either PASS... or PERISH."

## Playable characters

The player chooses one of four students. Each awakens a different power at the entrance of the department.

| Hero | Element | Skills (Q / E) | Background |
| --- | --- | --- | --- |
| **CORAZON** | Ice | Ice Crown, Hollow Dream | A lonely student who spent years chasing the secret of ice in order to protect the people he loved. When he mastered it, he had lost everything. |
| **ASTRAEA** | Roses | Crimson Petals, Rose's Embrace | A quiet girl who found her own language in roses. Her thorns become swords and her petals become healing. |
| **AZEAL** | Sound | Sonic Break, Last Echo | He heard the echoes of the past that others ignore and shapes them into waves of sound to survive what is coming. |
| **MEL** | Lightning and wind | Void Lightning, Eternal Wind | A strange girl who drifted between worlds in search of a forgotten truth. She carries violet lightning and a restless wind. |

## Bosses and encounters

Each boss is a professor twisted by a negative feeling. The player chooses the order in which to face them. All three must be defeated to reach the ending.

| Boss | Title | Subject | Origin of the curse | Fight music |
| --- | --- | --- | --- | --- |
| **LINUS** | The OS Lord | Operating Systems | The belief that students are irresponsible and not worth his effort. He wants a world of endless fun without stress or exams. | `LINUS_fight.mp3` |
| **AL-KHWARIZMI** | The King of Algorithms | Algorithms | Indifference: the success or failure of students no longer matters to him. | `AL-KHAWARIZMI_fight.mp3` |
| **AKASHA** | The Queen of Pain | English | The conviction that humiliation and fear are the best way to enforce discipline and obedience. | `AKASHA_fight.mp3` |

Each encounter proceeds as follows:

1. The player answers the boss's exam questions.
2. If every question is answered correctly, the boss is defeated and the player chooses a reward.
3. Each wrong answer uses up one Exam Chance (EC). A wrong answer when no EC is left turns the encounter into a side-scrolling duel.
4. If the player wins the duel, the boss is defeated and the player chooses a reward.
5. If the player's HP reaches 0, the duel is lost. If the player has a Life Point (LP) left, one is spent and the encounter is attempted again. With no LP left, the death screen is shown.

## Game mechanics

### Statistics

| Statistic | Name | Initial value | Description |
| --- | --- | --- | --- |
| HP | Health Points | 100 | Health during a boss duel. At 0 the duel is lost. The maximum can be increased by a reward. |
| EC | Exam Chances | 0 | Number of mistakes allowed in an exam. With 0 EC, a wrong answer starts the duel. |
| LP | Life Points | 0 | Number of extra lives. Losing a duel costs 1 LP. With 0 LP, losing a duel ends the run. |

### Rewards

After each boss, the player chooses one of three rewards.

| Reward | Effect |
| --- | --- |
| HP | Maximum HP increases by 50. |
| EC | EC increases by 1. |
| LP | LP increases by 1. |

### Losing

When the duel is lost and the player has LP left, a defeat screen is shown and the encounter can be attempted again. When the duel is lost with no LP left, the death screen is shown, with the options **Restart** and **Main Menu**.

### Magic skills

The original design gives each hero two magic skills at the start and allows three more to be unlocked through optional quests, for a maximum of five. See [Implementation status](#implementation-status) for what is currently in the game.

## Implementation status

The following points differ between the original design and the current code and are not yet resolved.

| Item | Original design | Current code |
| --- | --- | --- |
| HP reward | Maximum HP +50 | Heals up to 30 HP, capped at 100 |
| Optional quests and three additional magic skills | Included | Not implemented. Each hero has two skills. |

The mechanics sections above describe the original design.

## Controls

### Exploration

| Action | Key |
| --- | --- |
| Move | `W` `A` `S` `D` or arrow keys |
| Run | `Shift` |
| Interact, enter, inspect | `E` |
| Map | `M` |
| Pause menu | `Esc` |

### Duel

| Action | Key |
| --- | --- |
| Move | `A` `D` |
| Jump | `W` |
| Attack | `Space` |
| Magic skills | `Q` `E` |
| Pause | `Esc` or `P` |
| Toggle audio / motion | `M` / `V` |

The pause menu provides volume, zoom, fullscreen and restart options. The main menu has an options panel for menu music and game volume.

### Keyboard layouts

Controls are bound to physical key positions, so they work on any layout. On an AZERTY keyboard, use the keys in the same positions as the QWERTY keys listed above.

| Action | QWERTY | AZERTY |
| --- | --- | --- |
| Move up | `W` | `Z` |
| Move left | `A` | `Q` |
| Move down / right | `S` / `D` | `S` / `D` |
| Magic skill 1 | `Q` | `A` |
| Magic skill 2 | `E` | `E` |
| Map (exploration) / audio toggle (duel) | `M` | `,` (comma) |

Arrow keys can be used for movement in exploration mode on any layout.

## Installation and running locally

The game consists of static files and requires no build step. It must be served over HTTP, because it uses ES modules and will not load from a `file://` URL. The repository is private, so cloning requires an account with access to it.

```bash
git clone https://github.com/Mezouar-Abdessamed/GAME-JAM.git
cd "GAME-JAM/game jam"
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/` in a browser. [`index.html`](game%20jam/index.html) redirects to the main menu. Any other static file server can be used in place of the Python command.

### Tests

The geometry and schema regression tests use the Node.js built-in test runner. Run them from the project folder:

```bash
cd "GAME-JAM/game jam"
node --test department.test.mjs department-campus.test.mjs
```

## Developer workspace

Open the [geometry workspace](http://127.0.0.1:8765/developer/) directly when authoring maps. It is a development tool and is not part of the public game, which has no developer controls or wing jumps.

The workspace supports:

- All four maps (campus and the three department floors)
- Native coordinate inspection
- Layer toggles
- Editing, local drafts and explicit exports

**Testing movement in isolated rooms:** select an `east-wing` spawn from the Spawns layer and choose **Test movement** to walk the isolated rooms.

| Key | Action in preview |
| --- | --- |
| `F3` | Toggle preview telemetry and overlays |
| `E` | Use a valid test transition |

**Shipping edits:** browser drafts are local to the developer workspace. To ship edits, review the exported JSON and update the appropriate floor data in `departement map`. Campus geometry lives in `department-campus.js`; the workspace can import or export an equivalent JSON draft.

## Map geometry notes

The following points about the department maps are still open and need confirmation from the artwork or an approved design decision.

### Unresolved connections

| Area | Status |
| --- | --- |
| **East wings** (all three floors) | Separate components. At the right edge of the circular hall and balconies, roughly `x = 1050–1135` in the native artworks, the painted divider, cylindrical towers and railings contain no credible passage. A player route into the wings needs an approved connection. |
| **Small ground-floor room** beside the near-west computer lab | No verified entrance. |
| **Eight northern classroom thresholds** | These remain the intended room entrances, at the painted wood inserts. Their open or closed appearance is ambiguous and needs art confirmation. |
| **First-floor stair pairings** | The two pairings remain reciprocal with the adjacent floors and follow the existing inferred layout. |

### Masks and artwork

- Foreground masks follow the painted silhouettes, with curved depth along the atrium rims and bookshelf runs.
- The JPEGs bake the lower floors into the ironwork gaps and the floor into fine furniture gaps, so some thin openings cannot be extracted reliably.
- Source artwork stays at its original dimensions and hashes.

## Project structure

All game files are in the [`game jam`](game%20jam) directory.

```text
GAME-JAM/
├── README.md
└── game jam/
    ├── index.html                  redirects to the main menu
    ├── menu/                       title screen, options, hero selection, loading
    ├── department-walk.html        exploration mode (campus and three floors)
    ├── department-*.js             map, camera, movement, rendering, exams, guard, finale
    ├── side-fight.html, .js        side-scrolling duel
    ├── fighters.js, rivals.js      heroes and bosses
    ├── death-menu.js, .css         death screen
    ├── departement map/            floor artwork and geometry data (JSON)
    ├── game-audio/                 sound effects and music
    ├── developer/                  map geometry workspace, not part of the game
    ├── archive/                    older prototypes and reference assets
    ├── department.test.mjs         geometry and schema tests
    └── department-campus.test.mjs  campus geometry tests
```

Older prototypes and reference assets are documented in [archive](game%20jam/archive/README.md).

## Technologies

- HTML and JavaScript using ES modules, with no build step.
- Node.js built-in test runner (`node --test`) for the tests.
- Cormorant Garamond, loaded from Google Fonts.

## Credits

### Artwork

The playable characters and their designs were created by the project team.

### Music

| File | Used for | Source | Rights |
| --- | --- | --- | --- |
| `AKASHA_fight.mp3` | AKASHA fight | "Epic Boss Battle" by Juhani Junkala (SubspaceAudio), [OpenGameArt](https://opengameart.org/node/55649) | CC0 |
| `AL-KHAWARIZMI_fight.mp3` | AL-KHWARIZMI fight | "Mantis Lords", Hollow Knight, Christopher Larkin, Team Cherry | See note |
| `LINUS_fight.mp3` | LINUS fight | "Lord of Ashes", Arknights, Lappy, Hypergryph | See note |
| `menu/assets/Sea_of_Sorrow.mp3` | Main menu | "Sea of Sorrow", Hollow Knight: Silksong, Christopher Larkin, Team Cherry | See note |

> **Note:** the project team has confirmed that it has the right to use the three tracks marked "See note" in this project. All rights to these recordings remain with their owners.

### Sound effects

The effects in [`game-audio`](game%20jam/game-audio) are listed as CC0 in [`credits.txt`](game%20jam/game-audio/credits.txt). Individual authors are named on the source pages.

| Files | Source |
| --- | --- |
| `spell.ogg`, `bloom.ogg`, `ice.ogg` | [Magic Spell SFX](https://opengameart.org/content/magic-spell-sfx) |
| `heal.ogg`, `warp.ogg`, `shock.ogg` | [Spell Sounds](https://opengameart.org/content/spell-sounds) |

### Fonts

Cormorant Garamond, designed by Christian Thalmann (Catharsis Fonts), is licensed under the SIL Open Font License.

## Game Jam information

| Item | Detail |
| --- | --- |
| Theme | 2D Fantasy Games |
| Required structure | Tutorial, main challenge, ending |
| Playtime | The rules limit a complete playthrough to four minutes. The game is designed to be completed within that limit. |
| Preview video | [Trailer on YouTube](https://youtu.be/ft8W9pAXb8g) |
| Institution | Hassiba Ben Bouali University of Chlef (UHBC) |

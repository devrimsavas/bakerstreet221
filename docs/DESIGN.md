# 221B Baker Street — Design Document

A remake of Datasoft's *221B Baker St.* (1986), the computer version of Jay Moriarty's
detective board game. The skeleton of the original is kept — a dice-driven race across a
Victorian London street map, collecting clues to solve a case before the other detectives —
but the clue system, deduction tools, opponents and presentation are rebuilt with modern
design.

---

## 1. Design pillars

1. **Simple loop, deep reasoning.** Roll, walk, enter, read a clue, deduce. Depth comes from
   the cases, not from extra rules.
2. **Every case is fair.** Each case is a model of facts. A validator proves that the
   collected clues lead to exactly one answer per question. No guess-only cases.
3. **A race, not a puzzle book.** Opponents (human or AI) chase the same solution. Badges,
   keys, locks and tunnels create interaction between players.
4. **16-bit VGA look.** Early-1990s adventure-game pixel art, gaslight and fog.

---

## 2. Game modes

| Mode | Players | Notes |
|---|---|---|
| Solo | 1 human + 1–3 AI detectives | AI uses the same engine and solver as the validator. |
| Hot seat | 2–4 humans (+ optional AI) | One device; a "pass the device" screen hides private clues. |
| Online | 2–4, host/guest rooms | Later milestone. Server is authoritative and runs the same engine. |

The engine never knows whether a player is human, AI or remote. A *controller* produces
actions for each seat; the engine only validates and applies actions.

---

## 3. The map

### 3.1 Layout

The street layout follows the original map: a grid of horizontal main streets and
diagonal cross streets drawn in an oblique projection, with blocks between them. The
Thames runs along the east side with a single bridge.

The map is a logical grid of cells. The renderer projects the grid to the screen with an
oblique transform that matches the building sprites. The camera follows the active
player.

### 3.2 Cell types

| Type | Walkable | Notes |
|---|---|---|
| `street` | yes | Cobblestones. Each cell is one step. |
| `grass` | no | Block filler, trees, lamps. |
| `water` | no | The Thames. |
| `bridge` | yes | Street cells over water. |
| `door` | yes | Entry cell of a location. Has a direction (the arrow). Stepping *through* it in that direction enters the location. |
| `manhole` | yes | Tunnel entrance (see 6). |

### 3.3 Locations

| Id | Name | Lockable | Special |
|---|---|---|---|
| `bakerstreet` | 221B Baker Street | no | Start. No clue. Solve the case here. |
| `scotlandyard` | Scotland Yard | no | Badge **or** clue. Manhole nearby. |
| `locksmith` | Locksmith | no | Key **or** clue. Manhole nearby. |
| `carriagedepot` | Carriage Depot | yes | Cab to any location, clue, or change code. |
| `park` | Hyde Park | yes | Two ends, slippery. Pass-through. |
| `dock` | The Dock | yes | Slippery. |
| `pub` | Pub | yes | |
| `museum` | Museum | yes | |
| `apothecary` | Apothecary | yes | |
| `pawnbroker` | Pawnbroker | yes | |
| `hotel` | Hotel | yes | |
| `bank` | Bank | yes | |
| `playhouse` | Playhouse | yes | |
| `newspaper` | Newspaper (Herald) | yes | |
| `tobacconist` | Tobacconist | yes | |

Landmarks with no entrance: **Post Office** and **Railway Station** (decoration only), plus
three filler building types reused with palette swaps.

---

## 4. Turn structure

1. **Roll** one die (1–6).
2. **Move** up to that many steps along walkable cells. Players may step back over their own
   path while steps remain. When the last step is used, the position is fixed.
3. **Enter** a location by stepping through its door. Entering ends the turn immediately;
   unused steps are lost.
4. **Resolve** the location (clue, badge, key, cab, tunnel, solving).
5. Next player.

Players do not block each other on streets.

### 4.1 Slipping

Hyde Park and the Dock are slippery. When a player passes a door cell of either with
**2 or more steps still unused**, there is a 1-in-3 chance to slip in and enter the
location. The UI warns with a puddle effect on those door cells. (The original's
"momentum" rule, made explicit and predictable.)

### 4.2 Hyde Park

Entering the park from one end ends the turn and places the player at the opposite end's
door when they leave. Arriving by cab always exits through the lower door.

---

## 5. Badges and keys

### Badge
- Obtained at Scotland Yard (choose *badge* instead of *clue*).
- A player holds **at most one**.
- Placing a badge **locks** a lockable location the player is standing in, after they take
  the clue. Others cannot enter it without a key. The badge is spent.
- A badge is **required** to attempt a solution at 221B.
- Locked locations show a badge marker on the map.

### Key
- Every player **starts with one**. A player holds **at most one**.
- Obtained at the Locksmith (choose *key* instead of *clue*).
- Spent when used to: enter a locked location, open a manhole, or take a cab to a locked
  location.

---

## 6. Secret tunnels

- Two manholes: one near the Locksmith, one near Scotland Yard.
- Entering costs a key and ends movement.
- Each manhole has its own table of **7 destinations**. The destination is random and may be
  a locked location (the player enters it anyway; the lock stays).
- 221B Baker Street is never a tunnel destination.

---

## 7. Carriage Depot

Entering the depot offers:
- **Cab** to any of the 14 other locations. A locked destination needs a key.
  The player enters the destination immediately and resolves it.
- **Clue** of the Carriage Depot itself.
- **Change code** (coded-clue mode only).

---

## 8. Cases

### 8.1 Source material

Each case keeps the original's premise (title, introduction, cast, questions and solution).
Location clues are **written new** for every case on top of a fact model, so the clue set
is consistent and verifiably solvable. The original clues that are known are reused where
they fit.

### 8.2 Data model

```ts
type LocationId = 'bakerstreet' | 'scotlandyard' | 'locksmith' | 'carriagedepot'
  | 'park' | 'dock' | 'pub' | 'museum' | 'apothecary' | 'pawnbroker' | 'hotel'
  | 'bank' | 'playhouse' | 'newspaper' | 'tobacconist';

interface Case {
  id: string;                 // "cb1-01"
  book: 1 | 2;
  number: number;
  title: string;              // "The Unholy Man"
  intro: string[];            // paragraphs shown at case start and in the notebook
  cast: Person[];             // suspects, victims, witnesses
  questions: Question[];      // 1–5 questions, e.g. killer, weapon, motive
  clues: Partial<Record<LocationId, Clue[]>>;
  explanation: string[];      // shown after a correct solution
}

interface Person { id: string; name: string; role: string; }

interface Question {
  id: string;                 // "killer"
  prompt: string;             // "Who killed the preacher?"
  options: Option[];          // shown as a multiple-choice list
  answer: string;             // option id
}

interface Option { id: string; label: string; }

interface Clue {
  id: string;
  kind: 'fact' | 'testimony' | 'evidence' | 'part' | 'herring';
  text: string;
  part?: { group: string; index: number; of: number }; // "KILLER CLUE (2 parts)"
  eliminates: Elimination[];  // logical effect, used by the validator and the AI
  tags?: ('medical' | 'detail')[]; // used by character abilities
  detail?: string;            // extra line shown to Holmes
}

interface Elimination {
  question: string;           // question id
  options: string[];          // option ids this clue rules out
  requires?: string[];        // other clue ids that must also be known (combined clues)
}
```

A location may hold more than one clue; the player receives them in order on repeat
visits. Every entry still counts as a clue for rating.

### 8.3 Clue kinds

| Kind | Purpose | Example |
|---|---|---|
| `fact` | Plain information that narrows options. | "Longworth does not smoke." |
| `testimony` | A person in the scene speaks. | The barmaid on who left early. |
| `evidence` | A physical object or trace. | "A packet of aspirin was bought at the Apothecary by an actor." |
| `part` | Meaningful only when combined with its other parts. | "KILLER CLUE 2/2: Value." |
| `herring` | True but misleading. Never a lie. | "The Bishop smokes German-made cigarettes." |

Rule: **no clue may be false.** Misdirection comes only from emphasis and incomplete
information.

### 8.4 Solvability validator

A build-time script checks every case:

1. Start with all options open for every question.
2. Apply the eliminations of all clues (respecting `requires`).
3. **Pass** if exactly one option remains for every question and it equals `answer`.
4. Compute the **minimum number of locations** needed to reach a unique answer
   (breadth-first search over location subsets, capped at 14). This sets the case's
   difficulty and calibrates the rating.
5. Fail the build on contradictions, unreachable answers or orphan option ids.

The same elimination model is the AI's knowledge state (see 12).

---

## 9. Solving a case

- Go to 221B Baker Street **with a badge**.
- Answer every question from a multiple-choice list.
- **All correct:** the player wins. The explanation screen is shown to everyone, then the
  rating screen.
- **Any wrong:** the badge is lost, the turn ends, and the game continues. Other players
  are told an attempt failed, but not which answer was wrong.

---

## 10. Rating

Each case has a minimum number of locations that solves it, computed by the validator.
The rank compares the clues a player took with that minimum:

| Clues taken | Rating |
|---|---|
| up to minimum + 2 | Inspector |
| up to minimum + 5 | Sergeant |
| more | Constable |

The result screen shows both numbers.

---

## 11. Characters and abilities

All four are playable by humans and AI. Abilities are on by default and can be switched off
in options for a classic game.

| Character | Ability |
|---|---|
| **Sherlock Holmes** | *Observation:* clues tagged `detail` show an extra line. |
| **Dr. Watson** | *Medical eye:* clues tagged `medical` (poison, wounds, cause of death) are shown in full; others see a vaguer version. |
| **Inspector Lestrade** | *Official business:* once per game, enter a locked location without a key. Takes a badge **and** a clue at Scotland Yard in the same visit. |
| **Irene Adler** | *Disguise:* once per game, read the last clue another player received. |

---

## 12. AI detectives

- **Knowledge:** the set of open options per question, updated from received clues with the
  validator's elimination logic.
- **Goal choice each turn:**
  1. If every question is solved and it holds a badge → go to 221B.
  2. If solved without a badge → Scotland Yard.
  3. Otherwise pick the reachable location with the best value of
     *expected eliminations ÷ distance*, considering locks, keys, cab and tunnels.
- **Badge use:** lock a location once it has taken its clue, preferring locations whose
  clues eliminate the most options.
- **Difficulty:** Easy (random picks, forgets parts), Normal, Hard (full memory, optimal
  routing). AI turns are animated at a readable speed and can be skipped.

---

## 13. Coded clues (optional)

When enabled at game start, clue texts are enciphered per player using the original
substitution tables (code groups A–D, code numbers 1–5). Each player is assigned a group
for the whole game and a starting number. The number can be changed at the Carriage Depot.
The notebook stores the deciphered text once the player decodes it.

---

## 14. Detective's notebook

Always available, per player, private.

- **Case:** introduction and cast.
- **Clues:** every received clue by location, with part groups combined automatically.
- **Board:** one column per question; options can be crossed out or starred by the player
  (manual, not automatic — deduction stays with the player).
- **Map:** overview map with all players (initials and shapes), locked locations, key and
  badge status.

---

## 15. Hot seat privacy

Between turns a full-screen "Pass to <player>" card hides the board. Clue screens can only
be opened by the active player. AI turns play out openly but do not reveal clue texts.

---

## 16. Screens

1. Title
2. New game: mode, players, character selection, AI difficulty, options (abilities, coded
   clues)
3. Case selection: Casebook 1 / Casebook 2
4. Case introduction
5. Map (main game) with HUD: player, die, steps, key, badge, portrait
6. Location scene: interior image on top, text panel below (location name, clue, choices)
7. Carriage Depot menu
8. Notebook
9. Solution (multiple choice)
10. Explanation
11. Rating
12. Pass-device card (hot seat)
13. Options / pause

All on-screen text is rendered by code. Images contain no text.

---

## 17. Accessibility

- Players are never identified by colour alone: each has initials and a marker shape.
- Locked/unlocked, key and badge states use icons as well as colour.
- Text size option, keyboard and mouse/touch control.

---

## 18. Architecture

TypeScript monorepo:

```
packages/
  engine/   Pure TypeScript game rules. No DOM. Deterministic with a seeded RNG.
  cases/    Case data (JSON or TS) + validator script.
  client/   Vite + Canvas 2D renderer, UI, audio, controllers (human, AI).
  server/   Node + ws for online rooms (later milestone).
public/assets/  buildings, interiors, portraits, sprites, screens
```

Engine API:

```ts
createGame(config: GameConfig, seed: number): GameState
applyAction(state: GameState, action: Action): { state: GameState; events: GameEvent[] }
legalActions(state: GameState): Action[]
```

Actions: `roll`, `step(dir)`, `undoStep`, `endMove`, `choose(option)` (badge/clue/key/
cab destination), `placeBadge`, `useKey`, `enterTunnel`, `solve(answers)`, `useAbility`.

The client animates `events`. Online play sends actions to the server, which applies them and
broadcasts events. Saves are the action log plus the seed.

---

## 19. Assets

| Folder | Content |
|---|---|
| `buildings/` | 16 location/landmark sprites + 3 fillers, transparent PNG, common scale |
| `interiors/` | 15 location scenes, 1280×549 |
| `portraits/` | Holmes, Watson, Lestrade, Adler |
| `sprites/` | Walk sheets, 3×4 frames of 40×64 (down, up, left, right) |
| `screens/` | Title background, character selection reference |

Drawn by code: streets, grass, water, bridge, door arrows, manholes, badge and key icons,
all UI and text.

---

## 20. Milestones

1. **Engine core:** map grid, movement, dice, entering, turn order. Unit tests.
2. **Map rendering:** oblique grid, buildings, camera, walk animation.
3. **Locations:** scenes, badge, key, locks, cab, tunnels, park, slipping.
4. **Cases:** data model, validator, first 5 cases, solving, explanation, rating.
5. **Notebook** and hot seat.
6. **AI detectives.**
7. **All Casebook 1 cases**, then Casebook 2.
8. Coded clues, abilities, audio, polish.
9. **Online** rooms on the VPS.

---

## 21. Open questions

- Exact grid size and door positions (taken from the original map during milestone 2).
- Number of AI opponents allowed with humans in hot seat.
- Whether to add a short in-game tutorial case.

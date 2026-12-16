# Baker Street 221

A remake of Datasoft's *221B Baker St.* (1986): a Sherlock Holmes detective race across
Victorian London for 1–4 players, with AI detectives, hot seat and (later) online play.

See [docs/DESIGN.md](docs/DESIGN.md) for the full design.

## Structure

```
packages/engine   Game rules in pure TypeScript (no DOM, deterministic, seeded RNG)
packages/cases    Casebooks: case data, clues and the solvability validator
packages/client   Vite + Canvas 2D client: map, walking, location scenes, hot seat
public/assets     Buildings, interiors, portraits, walk sprites, title screen
docs              Design document
```

## Development

```bash
npm install
npm run dev       # play in the browser (http://localhost:5173)
npm test          # engine unit tests
npm run typecheck
```

Controls: Space roll · arrow keys walk · step through a red arrow to enter · Enter end move · T tunnel · N notebook · M map · C CRT effect.

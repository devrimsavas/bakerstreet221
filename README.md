# Baker Street 221

A remake of Datasoft's *221B Baker St.* (1986): a Sherlock Holmes detective race across
Victorian London for 1–4 players, with AI detectives, hot seat and (later) online play.

See [docs/DESIGN.md](docs/DESIGN.md) for the full design.

## Structure

```
packages/engine   Game rules in pure TypeScript (no DOM, deterministic, seeded RNG)
public/assets     Buildings, interiors, portraits, walk sprites, title screen
docs              Design document
```

## Development

```bash
npm install
npm test          # engine unit tests
npm run typecheck
```

# Lessons

Each page of a lesson is one file: `content/<unit>/<chapter>/1.mdx`, then `2.mdx`, and so on. The text goes in the file and the question goes in the block at the top. Right answers stay out, because this repo is public.

Units, chapters and labs are listed in `units.yaml`. Quiz questions are in `quiz.yaml`.

These pictures work in any lesson without an import:

| Write this | You get |
|---|---|
| `<MoveMap />` | One move, and a wall in the way. It changes with the answer picked |
| `<SightMap />` | You, four players and who the server sends. `walk` lets people drag you, `sendEveryone` turns the filter off |
| `<Message title="" lines={[['name', 'value', 'note']]} />` | What a game sent the server |
| `<AccuracyDots />` and `<ReactionDots />` | One dot per player, and one dot per shot |

# Art

Small pieces for the browser. Each folder is one piece.

- `piece.json` has its title, text, picture, licence and version.
- `index.html` is its page. `<folder>/?embed` shows the piece alone, for an `<iframe>`.
- `source/` has what it is made from, with a README and the credits.

`node front.mjs` writes the front page from the `piece.json` files.

[piece.d.ts](piece.d.ts) says what each module exports and what it promises, so a page can hold any piece in the same way.

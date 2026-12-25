# Credits

"States none" means: the source names no licence and no terms. It does not mean that the use is free. Sources were read on 2026-12-25.

| What | Author and source | What is used | State of the licence |
| --- | --- | --- | --- |
| Program, shaders, room, cat, city, sounds, letters on the monitor, default palette, "Two inks" | made for this project | everything not named below | MIT, see LICENSE |
| Tree: mesh, bark and leaf pictures | the owner of this project, from a game of their own | the shape and the textures of two trees, packed in `tree.bin` | the owner's own work |
| Yale Bright Star Catalogue, 5th revised edition (preliminary), 1991, catalogue V/50 | D. Hoffleit and W. H. Warren Jr. | place, brightness and colour of the bright stars that can stand in the window, in `src/stars.js` | states none. NASA's [HEASARC page](https://heasarc.gsfc.nasa.gov/W3Browse/star-catalog/bsc5p.html) offers its copy for scientific research, says that HEASARC does not own the copyright, and that Yale or the authors may still hold rights |
| Palette Apollo | AdamCYounis, [Lospec](https://lospec.com/palette-list/apollo) | the list of colours | states none |
| Palette Endesga 32 | ENDESGA, [Lospec](https://lospec.com/palette-list/endesga-32) | the list of colours | states none |
| Palette Sweetie 16 | GrafxKid, [Lospec](https://lospec.com/palette-list/sweetie-16) | the list of colours | states none |
| Palette PICO-8 | Lexaloffle Games, [PICO-8 FAQ](https://www.lexaloffle.com/pico-8.php?page=faq) | the list of colours | CC-0: "The palette and font are both available under a CC-0 license." |

## Take something out

- A palette: delete its line in `alone/looks.js`.
- The star catalogue: make the text in `src/stars.js` empty (`export const STARS='';`). The night then has no stars.

Build again after that.

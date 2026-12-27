# Desk

A desk by a window in Singapore. A cat sleeps, a glass of kopi steams, and a computer works while nobody is there. The day goes by in five minutes, or at the real hour.

The room is a path-traced 3D model. The page mixes its light live, adds sky, sea, city, tree, rain and dust, and shows the result as pixel art. There is no library, no request to another server, no cookie and no storage.

## Use the page

- The button at the lower right, or the key `O`, opens the controls. `H` hides every control.
- The address keeps the choices, so a link shows the same picture. Example: `#t=18.8&w=rain&p=apollo`, or `#clock=singapore`.
- Add `?embed` to the address for the scene without any control: `<iframe src="desk/?embed" title="A desk by a window"></iframe>`. Options work there too: `desk/?embed#w=rain`.
- Many things in the picture react to a click or a tap: the sun and the moon, the cat (stroke it, and it gives way under the hand; drag it, and all of it squishes), the glass, the lamp, the curtains, the calendar, the monitor, the switches of the socket under the desk, the ships.
- Outside, too: the shutters of the shophouses swing open and shut, the cranes of the port work faster, and a ship on the water sounds its horn and fires a flare. Green buses drive on the street, on the expressway of the port and on the highway behind Marina Bay Sands.
- The view turns with the mouse, wherever it is on the page: far left shows the orchid, far right the lamp and the curtain. A finger and a page with reduced motion do not turn it.
- The three drawers of the desk open and shut with a click. The left one is for writing things, the middle one for paper, the right one for odds and ends. Each new opening shows another arrangement (`src/drawers.js`). The things are a small relief seen from above (`src/things.js`), so they all have the view and the scale of the room. What is loose slides or rolls when a drawer moves, and stays where it stops (`src/loose.js`). Some of them answer to a click.
- Add `?measure` to the address to see what the scene costs on your computer. It sends nothing anywhere.
- While the scene is built, the page says how far it is. When only the still can stand there, it says why.
- A system that asks for less motion gets a picture that stands still.
- A view that turns has 60 pictures a second, or as many as the option `fps` says: 30, 60, 72, 120, 144 or `screen`. The screen shows them at its own steps, so the nearest even rate counts. Anything else has 30. A machine that is too slow for more than 60 has 60, then 30, and one that has no 30 gets a picture that stands still. The scene tries again after 5, 15, 45 and 120 seconds, then every five minutes, and at once after a click.
- `node --test src/pace.test.mjs` tests these decisions on a clock that is made up.
- `node --test start.test.mjs` starts the built page with graphics drivers that are made up: one that says late that a program is done, one that says it only when asked, and one that never says it.

| Address | Meaning |
| --- | --- |
| `t` | hour, 0 to 24; the hour stays |
| `clock` | `cycle`, `hold`, `singapore` or `local` |
| `speed` | speed of the fast day, 0.25 to 10; at 1 a day takes five minutes |
| `w` | `fair`, `shower`, `after`, `rain`, `storm`, `haze`, `snow`, or a number from 0 (haze) to 4 (storm) |
| `v` | what lies outside the window: `port`, or nothing for Marina Bay |
| `wind` | 0 to 1 |
| `o` | the occasion: `none`, `national`, `labour` or `newyear`; without it the date decides |
| `c` | left and right curtain, 0 to 1: `c=0.5,0` |
| `lamp` | `0` is off |
| `metal` | `silver` gives a silver desk lamp; it is bronze otherwise |
| `p`, `d` | palette and dither |
| `px` | `0` shows the picture without the pixel step |
| `m` | the monitor: `expired`, `refused`, `down`, `busy` or `boost` |

## Build

```bash
npm install
npm run build
```

`dist/` is the finished page. All its addresses are relative, so it works from any path of any web server. It does not start from `file://`, because browsers do not load modules from there.

## Use the piece in another page

```js
import { mount } from './desk.js';

const piece = mount(document.querySelector('#place'), {
  options: { weather: 'rain', lamp: false },
  on: (event) => console.log(event),
});
await piece.ready;
piece.set({ clock: 'singapore' });
piece.show('busy');
piece.destroy();
```

The piece fills the element and follows its size. Take the files that `files.json` names. Without `files` the module looks for its pictures beside itself; a bundler that moves files gives their addresses in `files`.

[piece.d.ts](piece.d.ts) is the contract: what each piece exports, does and never does. `about.options` lists the options of this one. The page must say in words what the monitor only shows, because the piece is a picture and screen readers do not see it.

| Option | Value |
| --- | --- |
| `palette` | 2 to 52 colours, `['#1a1c2c', '#f4f4f4']` |
| `safe` | the part of the place that words leave free: `[left, top, right, bottom]`, 0 to 1. Monitor, glass, cat, newspaper and lamp go there |
| `view` | `bay` (Marina Bay) or `port` (Pasir Panjang). In the address: `v` |
| `views` | `false`: the photo on the desk and the picture on the wall do not change the view when somebody clicks them |
| `plug` | `false`: the socket under the desk is only drawn. For a page whose words lie over it and let clicks through |
| `texts` | words on the monitor, 15 capital letters, digits or spaces at most: `expired`, `refused`, `down`, `welcome`, `playedRefused`, `playedDown` |
| `opening` | 0 to 7: one of eight chosen moments at the start. Give `still-<n>.webp` as `still.webp`, so that the still and the first picture agree |
| `intro` | What stands there while the scene is built. `plain`: nothing, and the still after 3 seconds. `fade`: the still at once, and the scene fades in over it. `dark`: only the background, and the scene fades in; the still comes only when the scene cannot run. `ready` then comes with the scene, or with the still when the scene cannot run. Without effect for a person who asks for less motion |
| `start` | `gentle`: the still stands at once, and the scene fades in when all of its first picture is there. A worker (`warm.js`, in `about.files`) builds the programs first, so the page is not held. The first visit takes longer; later visits find the programs in the cache of the browser. Without a worker the page builds them itself, in small steps. For a page that people already use while the scene starts. On a Mac the gaps between frames are shorter and the first visit takes some seconds more. In Chrome on Windows the first visit takes about 7 s in place of 4, with gaps about as long as with the usual start. In Firefox on Windows both visits take longer than the usual start, so there it is not worth it |
| `still` | `true`: only the still, with the words of the monitor. The scene asks for no WebGL, fetches only the still, and never starts by itself. For example for a person who asks for less motion |
| `room` | size and light of a wider bake; `dist/room.js` has it. It goes with the pictures in `wide/`, `still.webp` too |

Without a graphics card the still stands in at once, because the browser would hold the page for seconds. The scene asks for a context with `failIfMajorPerformanceCaveat`, and the browser refuses before it makes one; the name of the card is never read. The monitor on the still shows the same words as the scene. The page of the scene alone offers `Play anyway`. A test that needs the live scene there gives `test: {lite: false}` to `mount`.

## How it works

```mermaid
flowchart LR
  M[Room model<br>bake/room.h] --> P[Path tracer<br>bake/trace.metal]
  P --> G[geo.webp<br>colour, normal, depth]
  P --> L[light.webp<br>one layer per light]
  G --> R[Room, live]
  L --> R
  S[Sky, city, tree, rain] --> R
  R --> B[Bloom, light shafts] --> X[Dither and palette]
```

_The room is traced once for each light; the browser mixes the layers and draws everything that moves._

1. **Bake.** The path tracer lights the room once for each light: parts of the sky, places of the sun, the lamp, the monitor. Each layer has soft shadows and several bounces.
2. **Light.** The browser multiplies each layer by the live colour of its light. Direct sun, lamp light and the rim on the fur of the cat are worked out live. A change of the hour, the weather or the lamp needs no new bake.
3. **Outside.** Clouds, sea, city, tree and rain are drawn each time. The stars are the real ones over Singapore, looking south, for the date of the visitor. Without `time`, each visit opens at one of eight good moments of the day. About three days in a hundred it snows: the snow settles, takes the light, and melts.
4. **Things that move.** Tail, lamp, curtains, leaves and kopi are small simulations with springs, cloth and a water surface.
5. **Pixels.** The last step puts an ordered dither only where there is a gradient, and takes each colour from a small palette.

## Fireworks

On some days there are fireworks over the bay after dark. The day is the day in Singapore, worked out from the clock of the visitor.

| Day | Occasion |
| --- | --- |
| 9 August | National Day, red and white first |
| 1 May | Labour Day, jade, amber and sea blue |
| 31 December and 1 January | New Year, gold and mixed. The monitor counts the last ten seconds, and a longer show starts at midnight |

`DAYS` in `src/fire.js` is the list. A new day is one row there, with colours in `SETS`. Rain and haze make the show weaker, and a storm stops it. On other days nothing of it is drawn.

## Sound

Sounds are made in the browser from noise and simple tones. They are off until somebody turns them on.

## Bake again

This needs a Mac with Metal, the Xcode command line tools and `cwebp`.

```bash
bash bake/bake.sh 4096          # the usual picture, and the second layer behind it
WIDE=1 bash bake/bake.sh 4096   # the wide room of the page
npm run build
```

The view turns with the pointer, as a camera does. Then it shows points that a near thing covers at rest. `BEHIND=1` bakes them: each ray goes on through the nearest thing. `bake/pack2.mjs` keeps only a narrow band of them, in `geo2.webp` and `light2.webp`. Without these two files the scene works, but a turned view fills the gap with what stands beside it.

The stills are pictures of the scene itself: `still.webp`, and `still-0.webp` to `still-7.webp` for the eight moments of the option `opening`. `wide/` has the same nine for the wide room. A page that shows the still first picks the number itself, gives `still-<n>.webp` as `still.webp` and `opening: n`; then the still and the first picture agree. `alone/index.html` does so before the scene has arrived, and a visitor loads one still.

`bake/cat.mjs` draws the last points of the cat (eyelids, nose, mouth, toes) and shows the cat alone in a few seconds: `node bake/cat.mjs`. The shader has the same places for the open eyes.

`tree.bin` is packed from tree models that are not in this repository. The bake leaves the file as it is when the models are not given. The rain trees and palms in front of the houses are grown in `src/grove.js`. `bake/plants.h` has the plants in the room.

## Licence

The MIT licence in [LICENSE](LICENSE) covers only our own code and pictures. The star catalogue and some palettes come from other people, and most of them state no licence. [CREDITS.md](CREDITS.md) lists each one, and how to take it out.

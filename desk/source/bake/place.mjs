// Writes place.h: the numbers of PLACE in src/look.js for the bake
import fs from 'node:fs';import {PLACE as P} from '../src/look.js';const f=v=>{const s=String(v);return(s.includes('.')?s:s+'.')+'f'},m=P.mouse||[0,0,0];
fs.writeFileSync(new URL('place.h',import.meta.url),`static const float KBX=${f(P.kb[0])},KBZ=${f(P.kb[1])},KBA=${f(P.kb[2])},MOX=${f(m[0])},MOZ=${f(m[1])},MOA=${f(m[2])},TIX=${f(P.tissue[0])},TIZ=${f(P.tissue[1])},TIA=${f(P.tissue[2])},NOX=${f(P.note[0])},NOZ=${f(P.note[1])},NOA=${f(P.note[2])};static const int STICKY=${P.sticky};static const bool MOUSE=${!!P.mouse};\n`);

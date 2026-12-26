// The constants of the look, in one place: the size of the picture, its palette, the weathers, the clouds of each hour
const W=656,H=576,F=460,CX=328,CY=178,EYE=[.12,1.42,2.95],PI=Math.PI;
// a point of the room in the picture
const PX3=p=>{const k=F/(EYE[2]-p[2]);return[CX+(p[0]-EYE[0])*k,CY-(p[1]-EYE[1])*k]};
const SCALE=[0.2736,0.266,1.1746,0.0592,0.2319,0.1354,0.0673,0.0701,0.0682,0.1193,0.1859,0.0408,0.0926,0.0915,0.0743,0.0934,0.0769,0.2895];
// where the things on the desk stand: x, z and turn. bake/place.mjs hands the same numbers to the bake
const PLACE={mug:[.205,.665],kb:[-.215,.75,-.12],mouse:null,news:[.405,.808,-.36],tissue:[.60,.835,.55],note:[-.735,.62,.26],sticky:1};
const PAL='09090b 100d18 191327 261b44 372768 4c3082 6a409c 8a5ab8 3a1a34 5a2650 7e3568 9e468c c25c94 e48cae 54201f 86302f b8483c ea6854 f4895a fba45c ffc47c ffdca4 ffefc8 3a1f1c 5e3426 86502f b07842 c8683a 4a3450 80587c a8929e d8c4c0 1c2a54 34508e 6284bc a8c4e4 1b3a2c 3e7448 86efac 7dd3fc 47552b 98984a 6b4c40 94735c bb9a80 10261f 2a5a40 74a04a 2c3444 4b586c 7c8a9c b3bfcb'.split(' ').map(h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255));
const CAL=[204,284],PHOTO=[180,289],SOCK=[[384.5,367],[400.5,367]],BTN=[299,293];
const DIAL=['haze','sun','cloud','rain','storm'],WX=[[.80,0,0,1,.05,0],[.565,0,0,0,.25,0],[.40,.26,0,0,.45,0],[.30,.74,.55,0,.60,0],[.235,1,1,0,1,1]]; // cloud limit, dark base, rain, haze, wind, lightning
// odds for each month: storm in the afternoon, squall before dawn, sun shower, haze
const ODDS=m=>m>=10||m==0?[.25,.03,.14,0]:m<3?[.12,.02,.12,0]:m<7?[.15,.16,.12,0]:[.12,.13,.10,.07];
// which clouds stand over the strait at which hour: height of the towers, how much more sky is free, anvil, high ice cloud
const TYP=[[0,.75,.010,0,.10],[6.5,.70,.055,0,.35],[8.5,.95,.050,0,.40],[11,1.7,.052,0,.15],[13.5,2.6,.046,0,.10],[15.2,1.0,.115,1,.10],[17.0,1.0,.110,1,.45],[18.5,1.25,.045,.25,1],[19.4,.75,.045,0,.9],[20.5,.70,.015,0,.2],[24,.75,.010,0,.10]];
// The sun lingers at the horizon and hurries over noon, and the clock says what one sees: hours of scene time after sunrise -> hours after 7:00.
// Twilight 25 minutes, plain day an hour after sunrise
const HX=[-1.8,0,4.6,7.4,12,13.8,22.2],HY=[-.42,0,1,11,12,12.42,23.58];
// the six tones of the leaves, from the heart of the crown to its bright tops, and the four of the bark, in each light; warm: the sun through a leaf
const hex=s=>s.split(' ').map(h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255));
const LEAF={noon:hex('10201c 1b3a2c 2b5034 4b7038 7d9a44 b4c464'),low:hex('100d18 10201c 1b3a2c 2b5034 5d6c30 a08c3c'),dusk:hex('100d18 10201c 10261f 1b3a2c 2a5a40 3e7448'),night:hex('100d18 10201c 10261f 1b3a2c 2c4c54 5a7488'),grey:hex('10201c 10261f 1b3a2c 2a5a40 3e7448 6f9070')};
// the sun through a thin leaf, in three steps
const GLOW={noon:hex('5f8a34 98b044 cdd45c'),low:hex('76802c c0a83a f0cc50'),dusk:hex('6a6430 b88a3c e0a050'),night:hex('10261f 3a3a26 5e4a2c'),grey:hex('2a5a40 3e7448 6f9070')};
const BARK={noon:hex('241c20 41302c 63503f 8f7a5e'),low:hex('241c20 41302c 7a4a30 d8804a'),dusk:hex('100d18 241c20 41302c 7a4a30'),night:hex('100d18 1b1826 2c2a3a 4b586c'),grey:hex('1b1826 302c30 4a443e 6a6c66')};
const PALE={noon:hex('c8cc7c'),low:hex('d8c890'),dusk:hex('5d6c30'),night:hex('4b586c'),grey:hex('9aa88a')};
const LEAFP=hex('100d18 10201c 10261f 1b3a2c 2a5a40 3e7448 47602f 5f8a34 86983f 2b5034 4b7038 7d9a44 b4c464 5d6c30 a08c3c 86b058 98b044 cdd45c f0cc50 6f9070 c8cc7c d8c890 9aa88a ffefc8 2c4c54 5a7488 100d18 1b1826 241c20 2c2a3a 302c30 41302c 4a443e 63503f 6a6c66 7a4a30 8f7a5e d8804a 4b586c 2b5034 47602f');
// how far to the left the sun and the moon rise: so that the first sun stands behind the open edge of the crown
const DAWN=[.205,.215];
export {PLACE,PX3,W,H,F,CX,CY,EYE,PI,SCALE,PAL,CAL,PHOTO,SOCK,BTN,DIAL,WX,ODDS,TYP,HX,HY,LEAF,BARK,GLOW,PALE,LEAFP,DAWN};

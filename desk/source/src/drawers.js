// Three drawers in the front of the desk. A click pulls one out or pushes it in, and at each new opening something else lies in it.
// Sizes in metres, as in bake/room.h: the front is .65 wide and .076 high, its face stands at z = .887
import {cl} from './maths.js';import {lay,bare,copy,size,MW,MH,Q} from './things.js';import {loose,STEP} from './loose.js';
const D={x:[-.69,.01,.71],w:.325,y:.648,h:.038,z:.887,floor:.634,out:.30};
// Each drawer has one use: to write with, paper, odds and ends. Each arrangement is laid out by hand as one picture: something large, things that lean on it, small ones in a tin or a corner, and one quiet place.
// A thing: name, centimetres from the left (0 to 61) and from the front board (0 to 37; the board hides the first ten), degrees. What stands later lies on top. {of}: one of these, by chance
// The back of the chair stands before the left two thirds of the middle drawer, so what matters there lies on the right
const of=(...a)=>({of:a});
const SETS=[
 [// the tray on the left, a tin beside it
  [['tray',22,20.5,-1],['ruler',46.4,20,83],['tin',54,23.6],['penBlue',21.5,29.6,1],['pencilY',23.6,27.2,-2],['penBlack',18,22.4,3],['pencilG',19.6,20,-2],['penRed',21.4,17.8,2],['pencilR',14.6,15.6,-5],['marker',22,13.4,4],['eraser',36.6,27,12],['sharpener',38.6,22.6,-30],['bandB',37,14.6,20],['bandR',53,24.4,10],['bandG',55,23.4,70],['clipB',55,25.6,30],of(['clipS',53.4,22.4,20],['clipR',55,22.6,-40]),of(['clipR',8,13.6,58],['clipS',8.4,14,40])],
  // the tray on the right with the scissors across its edge, a small book under it
  [['noteR',9.4,24,95],['tray',38.5,20.5,1],['steel',12,15,8],['pencilY',39.6,30,-1],['pencilG',37.4,27.4,3],['fountain',32.4,22.4,-3],['penBlack',34,20,1],['penBlue',31,17.6,-2],['pencilR',30.6,14.8,5],['bandB',53.6,14.4],['clipS',52.6,24,30],['clipS',55.6,27,-50],['clipR',54.8,22.6,80],['clipB',52.6,28,10],['scissors',45,20,27],of(['tape',9.4,25,0],['eraser',9,25,24])],
  // the pencil case leans on the tray, stapler, squared paper
  [['noteR',49,24,82],['tray',21,20.5,-2],['penBlue',21.4,30,-3],['penBlack',18,27.8,0],['pencilY',18.8,22.6,-4],['pencilG',16.4,20.2,-1],['penRed',19.4,17.8,3],['ruler',20,15.4,3],['clipB',35.4,28,30],['clipS',37.8,25.6,-20],['clipS',36,23,70],['clipR',38,28.6,10],['bandB',35.6,14.6,40],['case_',46.5,24,-20],['stapler',53,14.6,9],of(['pencilR',50,18.6,-14],['sharpener',44.6,15,-9])],
  // full to the edge: the tin beside the tray, the glass lies on a book
  [['noteP',52,21.6,4],['tin',6.4,17],['clipS',5.4,16.2,15],['clipB',7.4,18.2,-50],['clipR',6.8,15.2,80],['clipS',5,18.8,40],['tray',31,20.5,0],['pencilY',28,29.8,1],['pencilG',30.2,27.4,-4],['penRed',27.8,22.6,2],['penBlue',26.6,20.4,-2],['penBlack',28.4,18,1],['pencilR',23.8,15.6,6],['marker',30,13.6,3],['sharpener',44.6,28,20],['bandR',45.6,23.6,80],['eraser',46,15,-8],['glass',51.6,19,-34],of(['bandG',6,27,10],['bandB',6.4,27,-35])]],
 [// a notebook on loose sheets, an open letter
  [['folder',15,21.5,4],['paperB',33,23.5,84],['paper',47,20.5,-7],['airmail',21,16.1,-10],['noteG',48,22.1,82],['envelope',29,25.5,14],of(['penBlue',49,21.5,17],['fountain',47,21.1,-12]),of(['clipS',35.4,14.5,30],['clipR',34.6,15.5,65])],
  // cards from journeys on a map
  [['kraft',47,27.5,3],['map',17,21.5,4],['paperB',40,21.5,92],['cardHill',31.4,23.5,-9],['cardCity',53,25.9,11],['cardSea',44.6,18.9,-7],['photo',34.6,14.1,14],['cardHill',14,14.9,8],of(['glass',50,13.9,-22],['stamps',56,14.5,-16])],
  // a clipboard, letters with a band round them
  [['paper',14,21.5,3],['folder',30,24.5,92],['clipboard',46,22.5,88],['envelope',16,16.5,-5],['envelope',15.4,18.7,3],['airmail',15.8,18.5,-2],['bandR',15.6,18.9],['stamps',31.4,13.9,9],['cardSea',28,25.5,-14],of(['penBlack',46,19.5,21],['pencilY',46.6,19.9,14])],
  // red packets that wait for the new year, a book below them
  [['paperB',13,21.5,86],['noteK',33,23.5,87],['envelope',12.6,15.9,7],['kraft',50.4,27.1,-4],['red',52,19.1,101],['red',50.4,21.1,84],['red',48.8,23.3,93],['case_',30.6,22.9,-12],['photo',18,25.5,-20],of(['stamps',39.6,12.9,-8],['key',40,13.5,24])]],
 [// the biscuit tin that holds the sewing things
  [['cloth',46,28.5,4],['biscuit',16.5,22.5],['spoolR',12.4,27.1],['spoolB',16,28.5],['spoolY',19.8,26.9],['spoolW',22,23.5],['spoolG',11,23.1],['cushion',16.6,22.7],['button',12.2,18.1],['buttonB',14.6,16.5],['button',17.4,15.9],['buttonB',20.6,17.7],['button',21.8,19.9],['needle',45,27.4,-8],['needle',45.4,25.8,7],['wool',43,24],['cable',36.6,15.1,12],of(['cassette',54,14.9,-16],['cards',53,15.1,13]),of(['spoolL',47.4,15,80],['marbleO',47,15,0])],
  // the camera, and a carton of small things
  [['kraft',48,24,86],['folder',37,24,84],['carton',15,22.5,3],['film',10,26.1,24],['film',10.4,21.9,-14],['cell',18.6,26.3,6],['cell',18.2,24.5,2],['five',20.4,19.9],['fiveG',17.8,18.3,20],['key',13.4,18.3,-20],['cards',53,26.5,82],['strap',36,18.9,-8],['camera',38,22.9,-11],['cableW',53.6,16.1,30],of(['film',28.4,14.9,38],['marbleO',28.8,15.1,0]),of(['card',50,27.1,68],['tag',52,26.5,30])],
  // the torch across the cable; a lid full of toys
  [['folder',47,24,3],['noteR',12.6,28.5,88],['cable',17,24.5,-14],['lid',44,24.5,-5],['five',39.8,27.1],['fiveG',42.6,27.9,25],['five',45,26.1,50],['fiveG',40.4,23.7,70],['buttonB',47.6,27.5],['marbleB',49,23.1],['marbleP',46.6,22.1],['marbleG',44.2,22.5],['charger',56.6,28.5,10],['torch',22,18.1,-13],of(['mouse',55.4,17.1,28],['mouse',34,16.5,-20]),of(['marbleO',33,24.1,0],['cell',33.6,25.5,40])],
  // tapes in a pile, the old mouse with its lead
  [['cloth',19,27.5,3],['kraft',46,19.5,-5],['lid',49.6,25.5,4],['cassette',11,21.1,6],['cassette',12.4,20.5,-7],['cassette',10.8,21.5,14],['cableW',30.4,22.9,-20],['mouse',31.4,19.1,-24],['cell',46,28.5,3],['cell',45.6,26.7,-4],['key',51.6,24.1,24],['tag',54.6,26.1,70],['film',47,22.9,30],['spoolY',54.4,29.1],of(['card',21.6,15.1,28],['cassette',22.4,15.3,-21]),of(['torch',46,15.1,-8],['cards',47,14.9,9])]]];
// the find that comes about once in 15 openings, and at the latest at the 25th
const RARE=[['folder',13,24,5],['cloth',42,20.5,-3],['cushion',19,18],['spoolR',25,15.4],['kitten',43,20.5,0],['spoolL',57,14.4,70]],ODDS=.06,LATEST=25;
function drawers(seed){
 // its own row of chances, so that the same seed gives the same order
 let r=(seed*2654435761+77)>>>0;const rnd=()=>{r=(r+0x6D2B79F5)>>>0;let t=r;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const s=[0,1,2].map(i=>({i,x:0,X:0,v:0,to:0,t:0,bag:[],last:-1,set:[],on:false,L:null,m:null,b:null,rev:0,key:'',wake:0})),ev=[];let since=0,count=0;
 const load=d=>{if(d.of==d.set)return;d.m??=bare();
  // which thing is under the middle of each
  const on=d.set.map(([,x,y],j)=>{for(let k=j-1;k>=0;k--){const[n,u,v,a=0]=d.set[k],c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),p=x-u,q=y-v;if(size(n)[2](p*c+q*s,q*c-p*s)>=0)return k}return -1});
  d.L=loose(d.set,size,j=>on[j]);
  // what never moves is laid once; the rest again when something has moved
  d.q=d.L.P.findIndex(b=>b.im||b.ride>=0||b.n=='kitten');if(d.q<0)d.q=d.set.length;d.b?copy(d.b,bare()):d.b=bare();for(let j=0;j<d.q;j++)put(d,d.b,j);d.of=d.set;d.key=''};
 const put=(d,m,j)=>{const b=d.L.P[j];lay(m,j+1,b.n,b.x,b.y,b.a,b.hop,b.n=='kitten'&&d.wake>0,b.p)};
 // a shuffled row: all of a set come before one comes again, and never the same one twice
 const next=d=>{since++;count++;if(since>3&&rnd()<ODDS||since>=LATEST){since=0;return RARE}if(!d.bag.length){d.bag=SETS[d.i].map((_,k)=>k);for(let k=d.bag.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));[d.bag[k],d.bag[j]]=[d.bag[j],d.bag[k]]}if(d.bag.at(-1)==d.last)d.bag.unshift(d.bag.pop())}d.last=d.bag.pop();return SETS[d.i][d.last]};
 return{D,s,ev,get count(){return count},open:()=>s.some(d=>d.x>.0005||d.to>0),
  // the empty drawer takes a few milliseconds to make, once: before somebody clicks
  warm(){bare()},
  // calm: without sliding, for people who want no movement
  pull(i,calm=false){const d=s[i];if(!d.to&&d.x<.002){d.set=next(d).map(v=>v.of?v.of[Math.floor(rnd()*v.of.length)]:v);d.on=false;d.wake=0;d.t=0}d.to=d.to?0:D.out;if(calm){d.x=d.X=d.to;d.v=0}ev.push({k:'slide',i,v:d.to?1:.8});return d.to>0},
  // a thing answers: a round one rolls a little, another one hops
  touch(i,j,calm=false){const d=s[i],n=d.set[j]?.[0];if(!n)return null;load(d);if(!calm)d.L.nudge(j);if(n=='torch')d.on=!d.on;if(n=='kitten')d.wake=3;return n},
  // always in the same small steps, whatever the pace of the pictures, so that the same pull gives the same drawer. What is left of a step is added to the place of the drawer only
  step(dt){let moves=false;for(const d of s){const still_=d.X==d.to&&!d.v;if(still_&&!d.wake&&!d.L?.busy)continue;moves=true;d.wake=Math.max(0,d.wake-dt);load(d);
   for(d.t+=dt;d.t>=STEP;d.t-=STEP){let dv=0;if(d.X!=d.to||d.v){const v0=d.v;for(let k=0;k<2;k++){const h=STEP/2;
     // a heavy box on wood: it starts slowly, runs, goes a little too far, and comes back. Closing, it meets the desk
     const a=70*(d.to-d.X)-(d.to?12.2:13.5)*d.v;d.v+=a*h;d.X+=d.v*h;if(d.X<0){d.X=0;if(d.v<-.06)ev.push({k:'knock',v:Math.min(1,-d.v)});d.v*=-.16}if(d.X>D.out+.020){d.X=D.out+.020;d.v*=-.2}
     if(Math.abs(d.X-d.to)<.0006&&Math.abs(d.v)<.006){d.X=d.to;d.v=0;break}}
     dv=(d.v-v0)*100}
    d.L.step(dv,ev)}
   d.x=d.X==d.to&&!d.v?d.to:Math.max(0,d.X+d.v*d.t)}return moves},
  // the relief of what lies in a drawer
  relief(i){const d=s[i];load(d);let k=d.wake>0?'w':'';for(let j=d.q;j<d.set.length;j++){const b=d.L.P[j];if(b.im||b.ride>=0)k+=(b.x*8|0)+','+(b.y*8|0)+','+(b.a*40|0)+','+(b.hop*6|0)+','+(b.p*6|0)+';'}if(d.key==k&&d.rev)return d;
   copy(d.m,d.b);for(let j=d.q;j<d.set.length;j++)put(d,d.m,j);d.key=k;d.rev++;return d}}}
export {drawers,D as DRAWER,SETS,RARE};

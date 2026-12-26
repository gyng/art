// The baked pictures
// an address, or the promise of a blob when the page asked for the file already
// A picture inside the page (data:) is unpacked here and not fetched: a strict content policy forbids that
const FILE_WAIT=3e4;
const file=async(u,signal)=>{if(typeof u!='string')return u;const m=/^data:([^;,]*);base64,/.exec(u);if(m){const s=atob(u.slice(m[0].length)),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:m[1]})}
 // a download from which nothing comes for 30 s ends as an error; the scene then tries once more
 const c=new AbortController(),end=()=>c.abort(signal.reason);let slow=0;const news=()=>{clearTimeout(slow);slow=setTimeout(()=>c.abort(Error('a picture did not arrive')),FILE_WAIT)};if(signal){if(signal.aborted)end();signal.addEventListener('abort',end)}
 try{news();const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error('desk: '+r.status);const d=r.body.getReader(),l=[];for(let x;!(x=await d.read()).done;){l.push(x.value);news()}return new Blob(l,{type:r.headers.get('content-type')||''})}finally{clearTimeout(slow);if(signal)signal.removeEventListener('abort',end)}};
// the strips are cut out of the picture that is unpacked already: cut out of the file, each strip would unpack all of it again
const load=async(u,signal)=>{const b=await file(u,signal);const o={colorSpaceConversion:'none',premultiplyAlpha:'none'},m=await createImageBitmap(b,o),w=m.width,h=m.height,n=Math.ceil(h/256);try{return{w,h,s:await Promise.all(Array.from({length:n},(_,i)=>createImageBitmap(m,0,i*256,w,Math.min(256,h-i*256),o)))}}finally{m.close()}};
export {load,file};

// The baked pictures
// an address, or the promise of a blob when the page asked for the file already
// A picture inside the page (data:) is unpacked here and not fetched: a strict content policy forbids that
const file=async(u,signal)=>{if(typeof u!='string')return u;const m=/^data:([^;,]*);base64,/.exec(u);if(m){const s=atob(u.slice(m[0].length)),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:m[1]})}const r=await fetch(u,{signal});if(!r.ok)throw Error('desk: '+r.status);return r.blob()};
const load=async(u,signal)=>{const b=await file(u,signal);const o={colorSpaceConversion:'none',premultiplyAlpha:'none'},m=await createImageBitmap(b,o),w=m.width,h=m.height,n=Math.ceil(h/256);m.close();return{w,h,s:await Promise.all(Array.from({length:n},(_,i)=>createImageBitmap(b,0,i*256,w,Math.min(256,h-i*256),o)))}};
export {load,file};

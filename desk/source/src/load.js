// The baked pictures
// an address, or the promise of a blob when the page asked for the file already
// A picture inside the page (data:) is unpacked here and not fetched: a strict content policy forbids that
const FILE_WAIT=3e4;
const file=async(u,signal)=>{if(typeof u!='string')return u;const m=/^data:([^;,]*);base64,/.exec(u);if(m){const s=atob(u.slice(m[0].length)),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:m[1]})}
 // a download from which nothing comes for 30 s ends as an error; the scene then tries once more
 const c=new AbortController(),end=()=>c.abort(signal.reason);let slow=0;const news=()=>{clearTimeout(slow);slow=setTimeout(()=>c.abort(Error('a picture did not arrive')),FILE_WAIT)};if(signal){if(signal.aborted)end();signal.addEventListener('abort',end)}
 try{news();const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error('desk: '+r.status);const d=r.body.getReader(),l=[];for(let x;!(x=await d.read()).done;){l.push(x.value);news()}return new Blob(l,{type:r.headers.get('content-type')||''})}finally{clearTimeout(slow);if(signal)signal.removeEventListener('abort',end)}};
// The picture is unpacked once and goes to the graphics card in strips of 256 rows, one at a time: all of them at once hold the page
const O={colorSpaceConversion:'none',premultiplyAlpha:'none'};
const load=async(u,signal)=>open_(await file(u,signal)),open_=async b=>{const m=await createImageBitmap(b,O);return{w:m.width,h:m.height,n:Math.ceil(m.height/256),b,m}};
// Three ways to send some rows of it. The first is the best one, but Firefox sends the whole picture for a strip that was cut out of an unpacked one. The last unpacks the file again for each strip, and works everywhere
const strip=async(way,p,y,h)=>{const s=way==1?p.m:await createImageBitmap(way?p.b:p.m,0,y,p.w,h,O);return(gl,at)=>{gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 if(way==1){gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);gl.texSubImage2D(gl.TEXTURE_2D,0,0,at,p.w,h,gl.RGB,gl.UNSIGNED_BYTE,s);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0)}else{gl.texSubImage2D(gl.TEXTURE_2D,0,0,at,gl.RGB,gl.UNSIGNED_BYTE,s);s.close()}}};
// The first way that is right here: the two middle rows of a picture of four go to the rows 3 and 4 of eight, and nothing else may change. Asked while the graphics card has nothing else to do
const SMALL='iVBORw0KGgoAAAANSUhEUgAAAAEAAAAECAIAAADAusJtAAAAFElEQVR4nGMQYQACDRBhwxAQEAAABdgBaZOTBQYAAAAASUVORK5CYII=',WANT=[0,0,0,0,40,0,0,0,60,0,0,0];
const wayOf=async gl=>{const t=gl.createTexture(),f=gl.createFramebuffer(),a=new Uint8Array(32);let way=0;try{const p=await open_(new Blob([Uint8Array.from(atob(SMALL),c=>c.charCodeAt(0))],{type:'image/png'}));for(;way<2;way++){const send=await strip(way,p,1,2);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,1,8,0,gl.RGB,gl.UNSIGNED_BYTE,null);while(gl.getError()&&!gl.isContextLost());send(gl,3);const e=gl.getError();
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.readPixels(0,0,1,8,gl.RGBA,gl.UNSIGNED_BYTE,a);if(!e&&WANT.every((v,i)=>a[(i/3+2|0)*4+i%3]==v)&&!a[0]&&!a[4]&&!a[25]&&!a[29])break}p.m.close()}catch{way=2}
 gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(t);return way};
export {load,file,strip,wayOf};

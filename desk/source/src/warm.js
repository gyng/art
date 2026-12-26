// The worker of the gentle start (option `start`). It builds the programs of the scene on a canvas that nobody sees and draws each one once.
// The browser keeps what the driver made, by the text of the program, so the page then has the same programs within a few milliseconds.
// In: {attributes, programs:[[name, vertex shader, fragment shader, target, points?]]}. Out: the name of each program that is done, then true; or false when there is no WebGL2 here
onmessage=({data:{attributes,programs}})=>{
 const gl=new OffscreenCanvas(256,256).getContext('webgl2',attributes);if(!gl)return postMessage(false);
 for(const e of ['EXT_color_buffer_float','EXT_color_buffer_half_float','OES_texture_float_linear'])gl.getExtension(e);const par=gl.getExtension('KHR_parallel_shader_compile');
 const T=gl.TEXTURE_2D,tex=(k,f)=>{const t=gl.createTexture();gl.bindTexture(k,t);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(k,p,gl.NEAREST);if(k==T)gl.texStorage2D(k,1,f,4,4);else gl.texStorage3D(k,1,f,4,4,4);return t};
 // one empty texture for each kind of sampler, on a unit of its own
 const UNIT={};[[gl.SAMPLER_2D,T,gl.RGBA8],[gl.SAMPLER_2D_SHADOW,T,gl.DEPTH_COMPONENT24],[gl.SAMPLER_3D,gl.TEXTURE_3D,gl.R8],[gl.INT_SAMPLER_2D,T,gl.RG32I],[gl.UNSIGNED_INT_SAMPLER_2D,T,gl.RGBA32UI]].forEach(([s,k,f],i)=>{gl.activeTexture(gl.TEXTURE0+i);tex(k,f);if(s==gl.SAMPLER_2D_SHADOW)gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);UNIT[s]=i});gl.activeTexture(gl.TEXTURE7);
 // the targets, by the numbers that scene.js has for them; 24 is depth alone
 const F={},target=k=>{if(!F[k]){const f=F[k]=gl.createFramebuffer(),t=tex(T,{8:gl.RGBA8,16:gl.RGBA16F,24:gl.DEPTH_COMPONENT24,32:gl.RG32I,33:gl.RGBA32UI,35:gl.R32I}[k]);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,k==24?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,T,t,0);if(k==24)gl.drawBuffers([gl.NONE])}gl.bindFramebuffer(gl.FRAMEBUFFER,F[k])};
 const link=([,vs,fs])=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}gl.linkProgram(p);return p};
 // The driver gets all of them at once and works on them in its own threads. Only one that it says is done is asked for its result: to ask earlier holds the graphics process, which the page needs too.
 // A driver that says nothing for 3 s is asked all the same. Where the browser cannot tell (Firefox) a few are on their way at a time
 gl.viewport(0,0,4,4);const px=new Uint8Array(4),todo=[...programs],open=[];let heard=performance.now();
 const next=()=>{while(todo.length&&(par||open.length<3)){const o=todo.shift();open.push([link(o),o])}if(!open.length)return postMessage(true);
  let i=par?open.findIndex(([p])=>gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR)):0;if(i<0){if(performance.now()-heard<3000)return setTimeout(next,8);i=0}else heard=performance.now();
  const [[p,[name,,,kind,points]]]=open.splice(i,1);
  if(gl.getProgramParameter(p,gl.LINK_STATUS)){target(kind);gl.useProgram(p);for(let k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);k--;){const u=gl.getActiveUniform(p,k);if(u.type in UNIT){const l=gl.getUniformLocation(p,u.name);if(u.size>1)gl.uniform1iv(l,Array(u.size).fill(UNIT[u.type]));else gl.uniform1i(l,UNIT[u.type])}}
   gl.drawArrays(points?gl.POINTS:gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)/* waits until it is drawn */}
  gl.deleteProgram(p);postMessage(name);setTimeout(next)};next()};

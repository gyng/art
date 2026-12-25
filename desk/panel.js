// Rows of controls from about.options. A page puts them where it likes and adds what is special to its piece
export function row(name,o,change){const id='o-'+name,el=(t,x={})=>Object.assign(document.createElement(t),x);let e,out=null,box;
 if(o.type=='switch'){box=el('label',{className:'c'});e=el('input',{type:'checkbox',id});box.append(e,' '+o.label);e.onchange=()=>change(name,e.checked)}
 else{box=el('div',{className:'r'});box.append(el('label',{htmlFor:id,textContent:o.label}));if(o.type=='choice'){e=el('select',{id});if(o.nullable)e.append(new Option('By itself',''));for(const k in o.choices)e.append(new Option(o.choices[k],k));e.onchange=()=>change(name,e.value||null)}
  else if(o.type=='number'){e=el('input',{type:'range',id,min:o.min,max:o.max,step:o.step});out=el('output');e.oninput=()=>change(name,+e.value)}else throw Error(`"${name}" needs a control of its own`);box.append(e);if(out)box.append(out)}
 let held=false;e.addEventListener('pointerdown',()=>held=true);for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>held=false);
 return{box,input:e,show(v,text){if(o.type=='switch')e.checked=!!v;else if(!held)e.value=v??'';if(out)out.textContent=text??(v===null?'Auto':String(+(+v).toFixed(2)))}}}

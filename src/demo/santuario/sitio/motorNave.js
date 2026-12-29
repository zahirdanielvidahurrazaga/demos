// EL MOTOR DE LA NAVE: dos renders de la misma nave vistos desde el mismo punto (scripts/santuario/templo.py) y una línea de luz que los separa.
// Con el mapa de profundidad de cada uno la cámara se asoma con el mouse y camina hacia adentro al bajar. WebGL a mano, sin librería.
const V = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const F = `precision highp float;
uniform sampler2D A,B,ZA,ZB; uniform vec2 res,tam,mira; uniform float p,t,anda,abre,dpr,vivo;
float az(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float ru(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(az(vec2(i,1.)),az(vec2(i+1.,1.)),f);}
const vec2 FUGA=vec2(.5,.463);
vec3 ve(sampler2D im,sampler2D z,vec2 q){vec2 o=q;for(int i=0;i<7;i++){float d=texture2D(z,o).r;o=FUGA+(q-FUGA)*(1.-anda*d*.4545)+mira*(d-.12);}return texture2D(im,clamp(o,.002,.998)).rgb;}
float polvo(vec2 u,float cap){float s=0.;for(int k=0;k<3;k++){float f=float(k);float e=7.+f*6.;vec2 g=u*e;g.y-=t*(.10+.05*f);g.x+=sin(t*.17+f*2.)*.5;vec2 c=floor(g);vec2 r=vec2(az(c+f*17.),az(c+f*31.+5.));float d=length(fract(g)-.2-.6*r);float par=.5+.5*sin(t*(.6+r.x)+r.y*6.28);s+=smoothstep(.030+.012*f,0.,d)*par*step(.55,r.y);}return s*cap;}
void main(){
  vec2 u=gl_FragCoord.xy/res; float ra=res.x/res.y,ri=tam.x/tam.y;
  vec2 s=ra>ri?vec2(1.,ri/ra):vec2(ra/ri,1.); vec2 q=(u-.5)*s*.955+vec2(.5,.5-(1.-s.y)*.04);
  float x=u.x-p; float px=1./res.x*dpr;
  vec3 a=vec3(0.),b=vec3(0.);
  if(x<px*2.)a=ve(A,ZA,q); if(x>-px*2.)b=ve(B,ZB,q);
  float ca=dot(a,vec3(.6,.3,.1));
  float tiem=mix(1.,.93+.10*ru(t*1.7)+.05*ru(t*9.),vivo);
  a*=mix(1.,tiem,smoothstep(.15,.7,ca));
  vec2 pu=vec2(u.x*ra,u.y);
  a+=vec3(1.,.46,.2)*polvo(pu,.55)*smoothstep(.10,.55,ca)*vivo;
  b+=vec3(.8,.9,1.)*polvo(pu+3.,.30)*smoothstep(.15,.7,dot(b,vec3(.333)))*vivo;
  vec3 c=mix(a,b,smoothstep(-px,px,x));
  float en=smoothstep(0.,.012,p)*smoothstep(1.,.988,p);
  float d=abs(x)/px;
  float al=.55+.45*exp(-pow((u.y-.50)*2.1,2.)); float te=mix(1.,.9+.1*ru(t*3.+u.y*4.),vivo);
  float halo=exp(-d*.030)*.55+exp(-d*.0075)*.30;
  c+=c*halo*1.5*en*al*te*(1.-.35*step(0.,x));
  c+=mix(vec3(1.,.30,.08),vec3(1.,.72,.62),smoothstep(-40.,60.,x/px))*exp(-d*.10)*.50*en*al*te;
  c+=vec3(1.,.93,.86)*exp(-d*d*.55)*en*al*te*1.15;
  float vela=smoothstep(abre*1.15-.12,abre*1.15,abs(x)); c*=1.-vela*step(abre,.999);
  c+=(az(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;
  gl_FragColor=vec4(c,1.);
}`;
const compila = (gl, tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; };
const imagen = (src) => new Promise((ok, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = src; });

export async function crearNave(lienzo, base, forma) {
  const gl = lienzo.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('sin webgl');
  const [a, b, za, zb] = await Promise.all([`s-${forma}`, `e-${forma}`, `zs-${forma}`, `ze-${forma}`].map((n) => imagen(`${base}/${n}.webp`)));
  const pr = gl.createProgram(); gl.attachShader(pr, compila(gl, gl.VERTEX_SHADER, V)); gl.attachShader(pr, compila(gl, gl.FRAGMENT_SHADER, F)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('programa');
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['A', 'B', 'ZA', 'ZB', 'res', 'tam', 'mira', 'p', 't', 'anda', 'abre', 'dpr', 'vivo'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  [[a, 'A'], [b, 'B'], [za, 'ZA'], [zb, 'ZB']].forEach(([im, n], i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(u[n], i);
  });
  gl.uniform2f(u.tam, a.naturalWidth, a.naturalHeight);
  let w = 0; let h = 0; let muerto = false;
  const alPerder = (e) => { e.preventDefault(); muerto = true; }; lienzo.addEventListener('webglcontextlost', alPerder);
  return {
    pinta({ p, t, mira, anda, abre, vivo }) {
      if (muerto) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75); const W = Math.round(lienzo.clientWidth * dpr); const H = Math.round(lienzo.clientHeight * dpr);
      if (W !== w || H !== h) { w = W; h = H; lienzo.width = W; lienzo.height = H; gl.viewport(0, 0, W, H); }
      gl.uniform2f(u.res, W, H); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.p, p); gl.uniform1f(u.t, t % 600); gl.uniform2f(u.mira, mira[0], mira[1]);
      gl.uniform1f(u.anda, anda); gl.uniform1f(u.abre, abre); gl.uniform1f(u.vivo, vivo ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    },
    cierra() { lienzo.removeEventListener('webglcontextlost', alPerder); },
  };
}

/* Surface finish: weathered metal, concrete, tread plate and cladding made in the shader. No image files. */
(function (root) {
'use strict';
const T = THREE;
const NOISE = `
varying vec3 vGP; varying vec3 vGN;
uniform highp sampler3D uNz;
float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/64.,0.).r;}
float gf(vec3 p){return gn(p)*.55+gn(p*2.3+7.)*.3+gn(p*5.1+3.)*.15;}
float seam(float v,float w){float d=abs(fract(v)-.5);return smoothstep(.5-w,.5,d);}
`;
/* mode: metal 0, concrete 1, tread plate 2, cladding 3, welded steel lining 4 */
const BODY = {
  0: `float gA=gf(vGP*.55),gB=gf(vGP*4.),gC=gn(vGP*19.),gW=1.-abs(vGN.y),gS=gn(vec3(vGP.x*3.1,vGP.y*.3,vGP.z*3.1)),gK=smoothstep(110.,25.,length(vViewPosition));
      diffuseColor.rgb*=.74+.36*gA+.16*(gB-.5)+.08*gK*(gC-.5);
      float gD=smoothstep(.56,.86,gS*(.45+.55*gW)+.25*gB);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.43,.35),gD*.7);
      float gT=smoothstep(.605,.655,gA*.55+gB*.33+gC*.12+.05*gD);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.09,.035,.014),vec3(.21,.085,.03),gC),gT*.75);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.235,.19),smoothstep(.55,1.,vGN.y)*(.12+.3*gB));gM=gT*.9+gD*.3;gR=.3*(gB-.4)+.22*(gA-.5)+.3*gT+.15*gD;`,
  1: `float gA=gf(vGP*vec3(.13,.3,.13)),gB=gf(vGP*2.4),gC=gn(vGP*22.);float gJ=max(seam(vGP.x/6.,.006),seam(vGP.z/6.,.006))*step(.5,vGN.y)+seam(vGP.y/3.,.006)*step(vGN.y,.5);
      diffuseColor.rgb*=.66+.42*gA+.20*(gB-.5)+.10*(gC-.5);diffuseColor.rgb*=1.-.45*gJ;float gO=smoothstep(.66,.8,gf(vGP*.33+11.));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.52,.50,.47),gO*.6);gR=-.34*smoothstep(.45,.75,gA)-.2*gO;`,
  2: `vec2 gq=vGP.xz*2.4;vec2 gi=floor(gq);vec2 gc=fract(gq)-.5;if(mod(gi.x+gi.y,2.)>.5)gc=gc.yx;float gD=1.-smoothstep(.05,.11,abs(gc.x)*1.0+max(0.,abs(gc.y)-.24));float gA=gf(vGP*.4),gB=gf(vGP*3.);float gJ=max(seam(vGP.x/2.75,.008),seam(vGP.z/3.,.008));float gK=smoothstep(60.,18.,length(vViewPosition));
      diffuseColor.rgb*=.70+.34*gA+.14*(gB-.5);diffuseColor.rgb*=1.+gK*(.34*gD-.05);diffuseColor.rgb*=1.-.5*gJ;gR=.2*(gB-.5)-.16*gD*gK;`,
  3: `float gh1=abs(vGN.z)>.5?vGP.x:vGP.z;float gfd=1.-smoothstep(.5,2.2,fwidth(gh1*7.)),gr=sin(gh1*7.)*gfd;float gA=gf(vGP*.3),gS=gn(vec3(vGP.x*1.6,vGP.y*.12,vGP.z*1.6));diffuseColor.rgb*=(.80+.16*gr)*(.74+.4*gA);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.54,.46),smoothstep(.6,.92,gS)*.5);diffuseColor.rgb*=1.-.4*seam(vGP.y/7.,.004);gR=.1*gA;`,
  4: `float ga=atan(vGP.x,vGP.z)*4.5;float gJ=max(seam(vGP.y/3.6,.010),seam(ga+floor(vGP.y/3.6+.5)*.5,.006));float gA=gf(vGP*.35),gB=gf(vGP*3.);diffuseColor.rgb*=.74+.34*gA+.10*(gB-.5);diffuseColor.rgb*=1.-.38*gJ;gR=.25*(gA-.5);`,
  /* machines in service for years: faded and chipped paint, rust, run marks, oil and dust */
  6: `float gA=gf(vGP*.9),gB=gf(vGP*4.6),gC=gn(vGP*24.),gE=gn(vGP*61.),gW=1.-abs(vGN.y),gS=gn(vec3(vGP.x*6.5,vGP.y*.55,vGP.z*6.5)),gL=gn(vec3(vGP.x*1.7+5.,vGP.y*.8,vGP.z*1.7)),gK=smoothstep(70.,12.,length(vViewPosition));
      vec3 gP=diffuseColor.rgb;float gY=dot(gP,vec3(.3,.6,.1));diffuseColor.rgb=mix(gP,vec3(gY),.16+.2*gA)*(.70+.42*gA+.14*(gB-.5)+.16*gK*(gC-.5));
      float gQ=gA*.42+gB*.36+gC*.16+gE*.06,gT=smoothstep(WT,WT+.02,gQ),gH=smoothstep(WT-.02,WT-.005,gQ)-gT;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.30,.27),gH*.75);
      vec3 gU=mix(vec3(.085,.03,.012),vec3(.235,.088,.03),clamp(gC*.7+gE*.4,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,gU,gT*.93);
      float gD=smoothstep(.55,.82,gS*(.35+.65*gW)+.16*(gB-.3))*gW;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.40,.27,.18)+vec3(.03,.012,.004),gD*.68);
      float gO=smoothstep(.60,.78,gL+.12*(gB-.5))*(1.-gT);diffuseColor.rgb*=1.-.62*gO;
      float gJ=smoothstep(.45,.95,vGN.y)*(.25+.65*gB);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.21,.165),gJ*.6);
      diffuseColor.rgb*=1.-.35*smoothstep(-.3,-.95,vGN.y);
      gM=clamp(gT+gJ*.7+gD*.5,0.,1.);gR=.26*(gB-.4)+.42*gT+.25*gJ+.12*gD-.30*gO+.1*gK*(gC-.5);`
};
BODY[7] = BODY[6].replace(/WT/g, '.71'); /* the same dirt on metal that does not rust: copper, bronze, aluminium, lacquered plates */
BODY[6] = BODY[6].replace(/WT/g, '.597');
/* value noise held in a small 3D texture: one lookup replaces eight hashes per sample */
const NZ = (() => { const d = new Uint8Array(64 * 64 * 64); let a = 20011; for (let i = 0; i < d.length; i++) { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; d[i] = a >>> 24; } const t = new T.Data3DTexture(d, 64, 64, 64); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return { value: t }; })();
function finish(mat, mode) {
  mat.onBeforeCompile = s => {
    s.uniforms.uNz = NZ;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP; varying vec3 vGN;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvec4 gpp=vec4(transformed,1.);vec3 gnn=objectNormal;\n#ifdef USE_INSTANCING\ngpp=instanceMatrix*gpp;gnn=mat3(instanceMatrix)*gnn;\n#endif\n${mode && mode < 6 ? 'vGP=(modelMatrix*gpp).xyz;' : 'vGP=gpp.xyz+modelMatrix[3].xyz;'}vGN=normalize(mat3(modelMatrix)*gnn);`);
    if (mode === 4) s.vertexShader = s.vertexShader.replace('vGP=(modelMatrix*gpp).xyz;', 'vGP=gpp.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE).replace('#include <color_fragment>', '#include <color_fragment>\nfloat gR=0.,gM=0.;\n' + BODY[mode]).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+gR,.12,1.);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-gM;');
    /* relief: cast skin, blistered paint and scale */ if (mode >= 6) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', (mode === 7 ? '#define RL .07\n' : '#define RL .2\n') + '#include <normal_fragment_maps>\nif(gK>.02){vec3 gp=vGP*24.;float g0=gC;vec3 gg=vec3(gn(gp+vec3(.45,0.,0.)),gn(gp+vec3(0.,.45,0.)),gn(gp+vec3(0.,0.,.45)))-g0;normal=normalize(normal-(viewMatrix*vec4(gg,0.)).xyz*gK*(RL+.6*gT));}');
    if (mode === 3) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec3 gt3=abs(vGN.z)>.5?vec3(1.,0.,0.):vec3(0.,0.,1.);normal=normalize(normal-(viewMatrix*vec4(gt3,0.)).xyz*cos(gh1*7.)*.42*gfd);');
  };
  mat.customProgramCacheKey = () => 'grit' + mode; return mat;
}
function sign(txt, w, h, bg, fg, sub) { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = fg; x.lineWidth = 10; x.strokeRect(14, 14, c.width - 28, c.height - 28); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = c.height * (sub ? 0.42 : 0.55); do { x.font = `700 ${z}px "Plex Cond","Arial Narrow",sans-serif`; z *= 0.94; } while (x.measureText(txt).width > c.width - 90); x.fillText(txt, 512, c.height * (sub ? 0.4 : 0.52)); if (sub) { x.font = `600 ${c.height * 0.2}px "Plex Cond","Arial Narrow",sans-serif`; x.fillText(sub, 512, c.height * 0.76); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.6 })); }

/* reflections: open sky with a sun, a pale horizon and dark ground, prefiltered once */
function reflections(v) {
  const s = new T.Scene(), g = new T.SphereGeometry(50, 48, 32), p = g.attributes.position, C = new Float32Array(p.count * 3), d = new T.Vector3(), sun = new T.Vector3(45, 90, 70).normalize(), a = new T.Color(), z = new T.Color(0x2f6bab), h = new T.Color(0xc9dbe4), e = new T.Color(0x6d6e62), f = new T.Color(0x3c3d36);
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); if (d.y > 0) a.copy(h).lerp(z, Math.pow(d.y, 0.5)).multiplyScalar(1.25); else a.copy(e).lerp(f, Math.min(1, -d.y * 2)).multiplyScalar(0.8); const q = Math.max(0, d.dot(sun)); const k = Math.pow(q, 60) * 9 + Math.pow(q, 6) * 0.35; a.r += k; a.g += k * 0.93; a.b += k * 0.8; const cl = Math.max(0, Math.sin(d.x * 7 + 1) * Math.sin(d.z * 6 + d.y * 5)) * (d.y > 0.08 ? 0.3 : 0); a.r += cl; a.g += cl; a.b += cl; a.toArray(C, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, toneMapped: false })));
  const m = new T.PMREMGenerator(v.r); v.sc.environment = m.fromScene(s, 0.02).texture; m.dispose();
}
root.Realism = { finish, sign, reflections };
})(self);

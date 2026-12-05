import{WebGLRenderer as Ht,ACESFilmicToneMapping as Vt,Scene as Yt,Color as Ie,FogExp2 as Nt,PerspectiveCamera as Ot,AmbientLight as _t,DirectionalLight as yt,PointLight as Mt,MeshStandardMaterial as X,Mesh as d,BoxGeometry as we,GridHelper as Wt,BufferGeometry as Le,Vector3 as Fe,LineDashedMaterial as Xt,Line as jt,Group as ge,CylinderGeometry as L,TorusGeometry as xt,SphereGeometry as Zt,MeshBasicMaterial as $t,PlaneGeometry as Kt,EdgesGeometry as Jt,LineBasicMaterial as Qt,ShaderMaterial as Ue,NormalBlending as eo,DoubleSide as Ge,Vector2 as St,LineSegments as to,CircleGeometry as oo,BufferAttribute as Q,PointsMaterial as no,AdditiveBlending as Ct,Points as io}from"./three.module.DDguy-kI.js";function ee(r,F){return .55*Math.sin(r*1.65+F*12.9)+.3*Math.sin(r*3.85+F*78.2)+.15*Math.sin(r*8.1+F*37.7)}const ao=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,ro=`
  precision highp float;

  uniform float uTime;
  uniform float uTurb;
  uniform float uSeed;
  uniform vec2 uHit;       // beam intersection in plane local [-1, 1] coords
  uniform float uControl;  // 0 = open-loop, 1 = closed-loop active
  uniform float uScint;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  // Multi-scale Kolmogorov-style turbulent phase screen with Taylor wind drift
  float phaseField(vec2 p, float t, float seed) {
    vec2 wind = vec2(t * (0.34 + 0.14 * seed), -t * (0.18 - 0.06 * seed));
    float f = 0.0;
    f += 0.54 * (vnoise(p * 2.1 + wind + seed * 7.3) - 0.5);
    f += 0.28 * (vnoise(p * 4.5 + wind * 1.6 + seed * 19.1) - 0.5);
    f += 0.14 * (vnoise(p * 9.2 + wind * 2.3 + seed * 31.7) - 0.5);
    f += 0.06 * (vnoise(p * 17.0 - wind * 1.8 + seed * 47.0) - 0.5);
    return f;
  }

  void main() {
    vec2 q = vUv * 2.0 - 1.0; // [-1, 1]
    float edge = max(abs(q.x), abs(q.y));
    float frameMask = smoothstep(0.955, 0.995, edge);

    // Phase distortion field scaled by turbulence slider
    float phi = phaseField(q * 1.45, uTime, uSeed) * (0.12 + 2.35 * uTurb);

    // Subtle topographic iso-phase contour lines (signature wave-optics visualization!)
    float contourWave = abs(fract(phi * 2.6 + 0.5) - 0.5);
    float contour = (1.0 - smoothstep(0.04, 0.14, contourWave)) * smoothstep(0.04, 0.35, uTurb);

    // Iridescent violet / indigo / cool-cyan phase tint
    vec3 colNeg = vec3(0.28, 0.42, 0.78);
    vec3 colPos = vec3(0.58, 0.30, 0.92);
    vec3 phaseCol = mix(colNeg, colPos, smoothstep(-0.65, 0.65, phi));

    // Optical glass interior sheen + subtle calibration grid hairlines
    float gridX = 1.0 - smoothstep(0.008, 0.018, abs(fract(vUv.x * 4.0) - 0.5) * 0.25);
    float gridY = 1.0 - smoothstep(0.008, 0.018, abs(fract(vUv.y * 4.0) - 0.5) * 0.25);
    float subGrid = max(gridX, gridY) * 0.06;

    // Live beam piercing cross-section bloom on this phase screen!
    vec2 dh = q - uHit;
    float rHit = length(dh);
    // Beam cross-section subtly speckles/widens with turbulence
    float spotR = 0.085 + 0.075 * uTurb * (0.6 + 0.4 * uScint);
    float hitCore = exp(-(rHit * rHit) / (2.0 * spotR * spotR * 0.22));
    float hitHalo = exp(-rHit / (spotR * 1.85)) * 0.52;
    vec3 beamTint = mix(vec3(0.96, 0.58, 0.32), vec3(1.0, 0.72, 0.46), uControl);

    // Radial vignette so phase contours fade softly before frame edge
    float innerMask = 1.0 - smoothstep(0.86, 0.99, edge);

    vec3 col = vec3(0.08, 0.10, 0.14) * 0.45
             + phaseCol * (0.14 + 0.46 * abs(phi)) * uTurb * innerMask
             + phaseCol * contour * 0.36 * innerMask
             + vec3(0.65, 0.70, 0.78) * subGrid * innerMask
             + beamTint * (hitCore * 1.45 + hitHalo)
             + vec3(0.58, 0.62, 0.70) * frameMask * 0.35;

    float alpha = 0.07
                + (0.11 + 0.20 * abs(phi)) * uTurb * innerMask
                + contour * 0.18 * innerMask
                + subGrid * 0.5
                + (hitCore * 0.85 + hitHalo * 0.45)
                + frameMask * 0.45;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.94));
  }
`,so=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,co=`
  precision highp float;

  uniform float uTime;
  uniform float uTurb;
  uniform float uControl;
  uniform float uScint;
  uniform vec2 uSpot; // normalized residual offset in [-0.75, 0.75]

  varying vec2 vUv;

  float airy(float x) {
    x = abs(x);
    if (x < 0.002) return 1.0;
    float s = sin(x) / x;
    return s * s;
  }

  float speckle(vec2 q, float t) {
    vec2 acc = vec2(0.0);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float a = fi * 2.39996 + 0.4 * sin(t * 0.9 + fi * 1.5);
      vec2 k = vec2(cos(a), sin(a)) * (13.0 + 3.2 * fi);
      float ph = dot(k, q) + t * (2.2 + 0.55 * fi) + fi * 1.9;
      acc += vec2(cos(ph), sin(ph));
    }
    return dot(acc, acc) / 6.0;
  }

  void main() {
    vec2 q = vUv * 2.0 - 1.0; // circular aperture disk [-1, 1]
    float r = length(q);
    if (r > 1.0) discard;

    // Dark silicon quadrant photodiode wafer base
    vec3 base = vec3(0.045, 0.052, 0.068);
    // Subtle silicon sheen across wafer
    base += vec3(0.015, 0.020, 0.032) * (1.0 - r * r);

    // 4-quadrant gap lines & concentric calibration reticle rings
    float crossHair = (1.0 - smoothstep(0.006, 0.016, abs(q.x)))
                    + (1.0 - smoothstep(0.006, 0.016, abs(q.y)));
    float ringInner = 1.0 - smoothstep(0.007, 0.017, abs(r - 0.24));
    float ringMid   = 1.0 - smoothstep(0.006, 0.016, abs(r - 0.56));
    float ringOuter = 1.0 - smoothstep(0.010, 0.025, abs(r - 0.96));

    // Residual spot irradiance: tight locked Airy core when control ON,
    // widened boiling speckle cloud when control OFF + high turbulence!
    vec2 dq = q - uSpot;
    float dr = length(dq);
    float aberr = uTurb * (1.0 - 0.68 * uControl);
    float strehl = exp(-aberr * aberr * 1.55);

    float coreSigma = 0.075 + 0.085 * aberr;
    float core = exp(-(dr * dr) / (2.0 * coreSigma * coreSigma));
    float airyRing = airy(dr * 26.0) * 0.28 * strehl;
    float halo = exp(-dr / (0.18 + 0.20 * aberr)) * 0.34;

    float spkEnv = exp(-(dr * dr) / (2.0 * (0.14 + 0.22 * aberr) * (0.14 + 0.22 * aberr)));
    float spk = speckle(dq, uTime) * spkEnv * (1.0 - strehl) * 0.95;

    float scintMod = 1.0 - 0.32 * uScint * (1.0 - 0.55 * uControl);
    float intensity = (core * (0.65 + 0.85 * strehl) + airyRing + halo + spk) * scintMod;

    // Color shifts subtly from diffused amber-violet aberration to crisp golden-amber lock
    vec3 hotCore = vec3(1.0, 0.92, 0.78);
    vec3 amber = vec3(0.95, 0.56, 0.28);
    vec3 aberrViolet = vec3(0.66, 0.42, 0.96);
    vec3 spotCol = mix(mix(amber, aberrViolet, 0.38 * aberr), hotCore, smoothstep(0.45, 1.35, intensity));

    // Center lock ring softly glows amber when beam is tightly locked inside inner quadrant circle
    float locked = smoothstep(0.26, 0.10, length(uSpot)) * uControl;
    vec3 reticleCol = mix(vec3(0.55, 0.60, 0.66), amber, locked * 0.85);

    vec3 col = base
             + reticleCol * (crossHair * 0.22 + ringInner * (0.30 + 0.45 * locked) + ringMid * 0.16 + ringOuter * 0.35)
             + spotCol * intensity * 1.35;

    // Filmic rolloff so bright lock core never clips harshly
    col = 1.0 - exp(-col * 1.15);
    gl_FragColor = vec4(col, 1.0);
  }
`,lo=`
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,uo=`
  precision highp float;

  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;
  uniform float uTime;
  uniform float uScint;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float profile = pow(clamp(ndv, 0.0, 1.0), uPower);
    // Subtle axial coherence flow from emitter to receiver
    float flow = 0.94 + 0.06 * sin(vUv.x * 28.0 - uTime * 5.0);
    float fadeEnds = smoothstep(0.0, 0.03, vUv.x) * (1.0 - smoothstep(0.97, 1.0, vUv.x));
    float alpha = profile * uIntensity * flow * fadeEnds * (1.0 - 0.24 * uScint);
    gl_FragColor = vec4(uColor * (0.85 + 0.55 * profile), clamp(alpha, 0.0, 1.0));
  }
`;function fo(r){const{canvas:F,stage:n,reducedMotion:U,coarsePointer:E,onMetrics:j}=r;let M;try{M=new Ht({canvas:F,antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch{return null}if(!M.getContext())return null;M.setPixelRatio(Math.min(window.devicePixelRatio||1,E?1.5:2)),M.setClearColor(1316378,1),M.toneMapping=Vt,M.toneMappingExposure=1.08;const s=new Yt;s.background=new Ie(1316378),s.fog=new Nt(1316378,.032);const x=new Ot(34,16/9,.1,60),Z=11.4,C=-.35,w=.22;let A=C,u=w,v=C,f=w;const te=new Fe(.08,-.05,0);s.add(new _t(14213360,.55));const Be=new yt(16054271,1.85);Be.position.set(-2.5,6.5,5.5),s.add(Be);const Re=new yt(11058943,1.25);Re.position.set(5.5,4.5,-5),s.add(Re);const De=new Mt(14716248,1.4,14);De.position.set(-4.2,.8,1.6),s.add(De);const oe=new Mt(14257762,1.2,8);oe.position.set(4.1,.2,.4),s.add(oe);const D=new X({color:1974826,metalness:.82,roughness:.34}),Pt=new X({color:1382431,metalness:.75,roughness:.44}),He=new X({color:13663306,metalness:.92,roughness:.26}),Ve=new X({color:9213088,metalness:.94,roughness:.24}),qt=new X({color:14476532,metalness:.98,roughness:.06}),Ye=new X({color:14257762,emissive:14257762,emissiveIntensity:.15,metalness:.85,roughness:.25}),P=-1.55,Ne=new d(new we(11.6,.16,4.2),Pt);Ne.position.set(0,P-.08,0),s.add(Ne);const be=new Wt(11.4,24,2896446,2040878);be.position.set(0,P+.003,0),be.scale.set(1,1,.36),s.add(be);const Tt=new Le().setFromPoints([new Fe(-4.2,0,0),new Fe(4.35,0,0)]),kt=new Xt({color:7239300,dashSize:.14,gapSize:.18,transparent:!0,opacity:.45}),Oe=new jt(Tt,kt);Oe.computeLineDistances(),s.add(Oe);const H=new ge;H.position.set(-4.45,0,0),s.add(H);const _e=new d(new L(.08,.08,-P-.55,24),Ve);_e.position.set(-.18,P+(-P-.55)/2,0),H.add(_e);const We=new d(new L(.32,.34,.09,32),D);We.position.set(-.18,P+.045,0),H.add(We);const ye=new d(new L(.42,.46,.85,40),D);ye.rotation.z=Math.PI/2,ye.position.set(-.22,0,0),H.add(ye);const Me=new d(new xt(.42,.045,16,48),He);Me.rotation.y=Math.PI/2,Me.position.set(.2,0,0),H.add(Me);const G=new ge;G.position.set(.24,0,0),H.add(G);const zt=new d(new we(.1,.62,.62),D);G.add(zt);const Xe=new d(new we(.04,.66,.66),Ye);Xe.position.set(.02,0,0),G.add(Xe);const xe=new d(new L(.24,.24,.03,36),qt);xe.rotation.z=Math.PI/2,xe.position.set(.055,0,0),G.add(xe);const je=new d(new Zt(.065,20,20),new $t({color:16762516}));je.position.set(.07,0,0),G.add(je);const Se=[-2.25,-.75,.75,2.25],V=2.05,Ze=[],Et=new Kt(V,V),At=new Jt(new we(.03,V+.04,V+.04)),It=new Qt({color:5134445,transparent:!0,opacity:.65});Se.forEach((e,t)=>{const a={uTime:{value:0},uTurb:{value:.55},uSeed:{value:1+t*1.37},uHit:{value:new St(0,0)},uControl:{value:0},uScint:{value:0}};Ze.push(a);const b=new Ue({vertexShader:ao,fragmentShader:ro,uniforms:a,transparent:!0,depthWrite:!1,side:Ge,blending:eo}),i=new ge;i.position.set(e,0,0),s.add(i);const h=new d(Et,b);h.rotation.y=Math.PI/2,i.add(h);const k=new to(At,It);i.add(k);const S=-P-V*.5-.02,z=new d(new L(.028,.028,S,16),D);z.position.set(0,P+S/2,0),i.add(z);const c=new d(new L(.11,.12,.045,20),D);c.position.set(0,P+.022,0),i.add(c)});const Y=new ge;Y.position.set(4.45,0,0),s.add(Y);const N=.96,Ce=new d(new L(N+.14,N+.18,.34,48),D);Ce.rotation.z=Math.PI/2,Ce.position.set(.18,0,0),Y.add(Ce);const Pe=new d(new xt(N+.04,.048,16,56),He);Pe.rotation.y=Math.PI/2,Pe.position.set(.01,0,0),Y.add(Pe);const $e=-P-(N+.12),Ke=new d(new L(.085,.085,$e,24),Ve);Ke.position.set(.18,P+$e/2,0),Y.add(Ke);const Je=new d(new L(.34,.36,.09,32),D);Je.position.set(.18,P+.045,0),Y.add(Je);const _={uTime:{value:0},uTurb:{value:.55},uControl:{value:0},uScint:{value:0},uSpot:{value:new St(0,0)}},Lt=new Ue({vertexShader:so,fragmentShader:co,uniforms:_,side:Ge}),qe=new d(new oo(N,64),Lt);qe.rotation.y=-Math.PI/2,qe.position.set(-.005,0,0),Y.add(qe);const W=36,ne=new Float32Array(W*3),ie=new Float32Array(W*3),$=new Le;$.setAttribute("position",new Q(ne,3)),$.setAttribute("color",new Q(ie,3));const Ft=new no({size:.065,vertexColors:!0,transparent:!0,opacity:.85,blending:Ct,depthWrite:!1}),Qe=new io($,Ft);Qe.position.set(4.43,0,0),s.add(Qe);const q=48,T=14,ae=-4.16,et=4.44;function tt(e,t){const a=(q+1)*(T+1),b=new Float32Array(a*3),i=new Float32Array(a*3),h=new Float32Array(a*2),k=[];for(let c=0;c<=q;c++){const p=c/q;for(let o=0;o<=T;o++){const l=o/T,y=c*(T+1)+o;h[y*2]=p,h[y*2+1]=l}}for(let c=0;c<q;c++)for(let p=0;p<T;p++){const o=c*(T+1)+p,l=(c+1)*(T+1)+p,y=(c+1)*(T+1)+(p+1),m=c*(T+1)+(p+1);k.push(o,l,m,l,y,m)}const S=new Le;S.setAttribute("position",new Q(b,3)),S.setAttribute("normal",new Q(i,3)),S.setAttribute("uv",new Q(h,2)),S.setIndex(k);const z=new d(S,t);return z.frustumCulled=!1,s.add(z),{geo:S,positions:b,normals:i,baseRadius:e,mesh:z}}const Te={uColor:{value:new Ie(16760456)},uIntensity:{value:1.05},uPower:{value:1.35},uTime:{value:0},uScint:{value:0}},ke={uColor:{value:new Ie(14252614)},uIntensity:{value:.42},uPower:{value:2.6},uTime:{value:0},uScint:{value:0}},ot=e=>new Ue({vertexShader:lo,fragmentShader:uo,uniforms:e,transparent:!0,depthWrite:!1,blending:Ct,side:Ge}),Ut=tt(.032,ot(Te)),Gt=tt(.115,ot(ke)),ze=new Float32Array(q+1),Ee=new Float32Array(q+1);function nt(e,t){const a=e.positions,b=e.normals;for(let i=0;i<=q;i++){const h=i/q,k=ae+(et-ae)*h,S=ze[i],z=Ee[i],c=e.baseRadius*(.85+.55*h*t);for(let p=0;p<=T;p++){const o=p/T*Math.PI*2,l=Math.cos(o),y=Math.sin(o),m=(i*(T+1)+p)*3;a[m]=k,a[m+1]=S+l*c,a[m+2]=z+y*c,b[m]=0,b[m+1]=l,b[m+2]=y}}e.geo.attributes.position.needsUpdate=!0,e.geo.attributes.normal.needsUpdate=!0}let I=.55,re=!1,B=0,it=8;const g={y:0,z:0};let se=0,ce=0,le=1;const K=[],Ae=.62;function at(e){it+=e;const t=it;B+=((re?1:0)-B)*Math.min(1,e*6.5);const a=ee(t*.92,1.1)*Ae*I,b=ee(t*.88,2.7)*Ae*I;re?(g.y+=(a-g.y)*Math.min(1,e*5.6),g.z+=(b-g.z)*Math.min(1,e*5.6)):(g.y+=(0-g.y)*Math.min(1,e*3.2),g.z+=(0-g.z)*Math.min(1,e*3.2));const i=a-g.y,h=b-g.z,k=(.5+.5*ee(t*2.5,3.4))*I,S=Math.hypot(i,h)/Ae,z=Math.min(1,e*2.4);se+=(Math.min(1,S)-se)*z,ce+=(k-ce)*z;const c=Math.max(0,Math.min(1,1-.65*se-.35*ce*(re?.72:1)));le+=(c-le)*z,K.push({y:i,z:h}),K.length>W&&K.shift(),G.rotation.z=-g.y*.42,G.rotation.y=g.z*.42,Ye.emissiveIntensity=.14+1.05*B;for(let o=0;o<=q;o++){const l=o/q,y=-g.y*l,m=-g.z*l,R=Math.pow(l,1.65),he=Math.sin(Math.PI*l)*Math.sin(Math.PI*l),O=ee(l*6.5-t*1.45,5.1)*.14*I*he,Dt=ee(l*6.5-t*1.35,8.9)*.14*I*he;ze[o]=y+a*R+O,Ee[o]=m+b*R+Dt}const p=1+I*(1-.55*B)*.9;nt(Ut,p),nt(Gt,p),Te.uTime.value=t,Te.uScint.value=k*(1-.45*B),ke.uTime.value=t,ke.uScint.value=k*(1-.45*B);for(let o=0;o<Se.length;o++){const l=Se[o],y=Math.min(1,Math.max(0,(l-ae)/(et-ae))),m=Math.min(q,Math.round(y*q)),R=ze[m],he=Ee[m],O=Ze[o];O.uTime.value=t,O.uTurb.value=I,O.uControl.value=B,O.uScint.value=k,O.uHit.value.set(-he/(V*.5),R/(V*.5))}_.uTime.value=t,_.uTurb.value=I,_.uControl.value=B,_.uScint.value=k,_.uSpot.value.set(h/N,i/N),oe.position.set(4.1,i*.5,h*.5),oe.intensity=.8+.9*le;for(let o=0;o<W;o++){const l=Math.max(0,K.length-W+o),y=K[l]??{y:i,z:h},m=(o+1)/W,R=m*m*.85;ne[o*3]=0,ne[o*3+1]=y.y,ne[o*3+2]=y.z,ie[o*3]=.95*R,ie[o*3+1]=.58*R,ie[o*3+2]=.34*R}$.attributes.position.needsUpdate=!0,$.attributes.color.needsUpdate=!0}function rt(e){A+=(v-A)*Math.min(1,e*6.5),u+=(f-u)*Math.min(1,e*6.5);const t=Math.cos(u);x.position.set(te.x+Math.sin(A)*t*Z,te.y+Math.sin(u)*Z,te.z+Math.cos(A)*t*Z),x.lookAt(te)}let J=!1,ue=-1,st=0,ct=0,lt=C,ut=w,de=!1;function dt(e){if(!(U||e.pointerType==="touch")){J=!0,ue=e.pointerId,st=e.clientX,ct=e.clientY,lt=v,ut=f,n.classList.add("is-dragging");try{n.setPointerCapture(e.pointerId)}catch{}}}function ft(e){if(!(U||e.pointerType==="touch")){if(J&&e.pointerId===ue){const t=(e.clientX-st)/Math.max(1,n.clientWidth),a=(e.clientY-ct)/Math.max(1,n.clientHeight);v=Math.max(-.55,Math.min(.68,lt-t*1.4)),f=Math.max(.06,Math.min(.58,ut+a*1)),de=!0;return}if(!de){const t=n.getBoundingClientRect(),a=(e.clientX-t.left)/Math.max(1,t.width)*2-1,b=(e.clientY-t.top)/Math.max(1,t.height)*2-1;v=C-a*.14,f=w-b*.08}}}function fe(e){if(!(!J||e.pointerId!==ue)){J=!1,ue=-1,n.classList.remove("is-dragging");try{n.releasePointerCapture(e.pointerId)}catch{}}}function mt(){!J&&!de&&(v=C,f=w)}function pt(){de=!1,v=C,f=w}n.addEventListener("pointerdown",dt,{passive:!0}),n.addEventListener("pointermove",ft,{passive:!0}),n.addEventListener("pointerup",fe,{passive:!0}),n.addEventListener("pointercancel",fe,{passive:!0}),n.addEventListener("pointerleave",mt),n.addEventListener("dblclick",pt);function vt(){const e=n.getBoundingClientRect(),t=Math.max(1,e.width),a=Math.max(1,e.height);x.aspect=t/a,x.fov=t<640?45:34,x.updateProjectionMatrix(),M.setSize(t,a,!1)}let me=0,pe=!1,ve=0,ht=0;function wt(e,t=!1){!t&&e-ht<120||(ht=e,j({wander:Math.round(se*100),scint:Math.round(ce*100),quality:Math.round(le*100)}))}function gt(e){if(me=requestAnimationFrame(gt),E&&e-ve<15)return;const t=Math.min(.05,Math.max(.001,(e-ve)/1e3||.016));ve=e,at(t),rt(t),M.render(s,x),wt(e)}function Bt(){!pe&&!U&&(pe=!0,ve=performance.now(),me=requestAnimationFrame(gt))}function bt(){pe&&(pe=!1,cancelAnimationFrame(me),me=0)}function Rt(){for(let e=0;e<30;e++)at(.016);rt(1),M.render(s,x),wt(performance.now(),!0)}return vt(),{setTurbulence(e){I=Math.max(0,Math.min(1,e))},setControl(e){re=e},start:Bt,stop:bt,renderStatic:Rt,resize:vt,destroy(){bt(),n.removeEventListener("pointerdown",dt),n.removeEventListener("pointermove",ft),n.removeEventListener("pointerup",fe),n.removeEventListener("pointercancel",fe),n.removeEventListener("pointerleave",mt),n.removeEventListener("dblclick",pt),M.dispose()}}}function mo(r){const F=r.querySelector(".bench-canvas"),n=r.querySelector(".bench-stage"),U=r.querySelector("#bench-turb"),E=r.querySelector("#bench-ctl"),j=r.querySelector(".bench-status");if(!F||!n||!U||!E)return;const M={wander:r.querySelector('[data-metric="wander"]'),scint:r.querySelector('[data-metric="scint"]'),quality:r.querySelector('[data-metric="quality"]')},s={wander:r.querySelector('[data-value="wander"]'),scint:r.querySelector('[data-value="scint"]'),quality:r.querySelector('[data-value="quality"]')},x=window.matchMedia("(prefers-reduced-motion: reduce)").matches,Z=window.matchMedia("(pointer: coarse)").matches;let C=Number(U.value)/100,w=!1;function A(){if(!j)return;const v=C<.34?"low":C<.67?"mid":"high",f=`${w?"on":"off"}${v[0].toUpperCase()}${v.slice(1)}`;j.textContent=j.dataset[f]??""}const u=fo({canvas:F,stage:n,reducedMotion:x,coarsePointer:Z,onMetrics:v=>{Object.keys(v).forEach(f=>{M[f]&&(M[f].style.width=`${v[f]}%`),s[f]&&(s[f].textContent=String(v[f]))})}});if(!u){A();return}u.setTurbulence(C),u.setControl(w),U.addEventListener("input",()=>{C=Number(U.value)/100,u.setTurbulence(C),A(),x&&u.renderStatic()}),E.addEventListener("click",()=>{w=!w,u.setControl(w),E.setAttribute("aria-checked",String(w)),E.textContent=w?E.dataset.on||"ON":E.dataset.off||"OFF",A(),x&&u.renderStatic()}),A(),new ResizeObserver(()=>{u.resize(),x&&u.renderStatic()}).observe(n),x?u.renderStatic():(new IntersectionObserver(v=>v.forEach(f=>f.isIntersecting?u.start():u.stop()),{threshold:0}).observe(r),u.start())}document.querySelectorAll(".bench-demo").forEach(r=>{try{mo(r)}catch{}});

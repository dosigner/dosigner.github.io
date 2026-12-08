import{WebGLRenderer as Zo,SRGBColorSpace as Po,ACESFilmicToneMapping as Qo,Scene as vo,Color as ho,PerspectiveCamera as $o,HemisphereLight as Ko,DirectionalLight as we,PointLight as fo,BufferGeometry as ut,BufferAttribute as H,PointsMaterial as go,Points as wo,Mesh as O,SphereGeometry as Me,ShaderMaterial as yt,Vector3 as r,FrontSide as Jo,AdditiveBlending as xt,LineDashedMaterial as be,Line as ye,Group as _t,MeshBasicMaterial as Mo,DoubleSide as xe,RingGeometry as bo,NormalBlending as tn,Vector2 as yo,PlaneGeometry as xo,OrthographicCamera as en,DataTexture as on,RGBAFormat as nn,EquirectangularReflectionMapping as an,LinearFilter as So,Matrix4 as rn,Quaternion as sn}from"./three.module.DDguy-kI.js";import{GLTFLoader as cn}from"./GLTFLoader.D1E--Z4U.js";function ln(){const n=new Uint8Array(8192);for(let q=0;q<32;q++){const St=(q/31-.5)*Math.PI,c=Math.cos(St),s=Math.sin(St);for(let j=0;j<64;j++){const T=j/64*Math.PI*2,Y=Math.cos(T)*c,b=s,A=Math.sin(T)*c;let X=.08+.14*Math.max(0,b+.3),Z=.1+.16*Math.max(0,b+.3),L=.14+.22*Math.max(0,b+.3);const R=Math.pow(Math.max(0,Y*.55+b*.65+A*.52),10),N=Math.pow(Math.max(0,-Y*.72+b*.35+A*.58),8),rt=Math.pow(Math.max(0,-Y*.28+b*.22-A*.92),10);X+=R*1.15+N*.42+rt*.85,Z+=R*1.18+N*.54+rt*.52,L+=R*1.25+N*.76+rt*.32;const Q=(q*64+j)*4;n[Q]=Math.min(255,Math.round(Math.pow(Math.min(1,X),1/2.2)*255)),n[Q+1]=Math.min(255,Math.round(Math.pow(Math.min(1,Z),1/2.2)*255)),n[Q+2]=Math.min(255,Math.round(Math.pow(Math.min(1,L),1/2.2)*255)),n[Q+3]=255}}const y=new on(n,64,32,nn);return y.mapping=an,y.colorSpace=Po,y.magFilter=So,y.minFilter=So,y.needsUpdate=!0,y}function ot(nt,at){return .55*Math.sin(nt*1.65+at*12.9)+.3*Math.sin(nt*3.85+at*78.2)+.15*Math.sin(nt*8.1+at*37.7)}const dn=`
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosWorld = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,un=`
  precision highp float;

  uniform vec3 uCamPos;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(uCamPos - vPosWorld);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float rim = pow(1.0 - ndv, 4.0);

    // Subtle whisper-thin observatory coordinate hairlines around the ground station pad
    float gX = 1.0 - smoothstep(0.008, 0.022, abs(fract(vPosWorld.x * 0.75) - 0.5));
    float gZ = 1.0 - smoothstep(0.008, 0.022, abs(fract(vPosWorld.z * 0.75) - 0.5));
    float distPad = length(vPosWorld.xz - vec2(-3.72, 0.20));
    float gridFade = exp(-distPad * 0.34);
    float grid = max(gX, gZ) * 0.075 * gridFade;

    // Subtle warm observatory deck bounce around the OGS dome base
    float padGlow = exp(-distPad * distPad * 0.42) * 0.14;

    // Deep night-side Earth basalt-navy crust with crisp blue-cyan Rayleigh limb scattering
    vec3 crust = vec3(0.032, 0.042, 0.062);
    vec3 limbCol = vec3(0.24, 0.50, 0.94);
    vec3 col = crust
             + vec3(0.42, 0.52, 0.70) * grid
             + vec3(0.90, 0.58, 0.36) * padGlow
             + limbCol * rim * 0.85;

    gl_FragColor = vec4(col, 1.0);
  }
`,pn=`
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosWorld = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,mn=`
  precision highp float;

  uniform vec3 uCamPos;
  uniform float uTurb;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(uCamPos - vPosWorld);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    // Zero-hard-edge Rayleigh atmosphere halo: fades cleanly to 0 at outer silhouette (ndv -> 0)
    // and peaks softly just above Earth's curved horizon limb!
    float outerFade = smoothstep(0.0, 0.30, ndv);
    float limbPeak = pow(1.0 - ndv, 3.4);
    float band = outerFade * limbPeak * 2.1;

    vec3 rayleigh = mix(vec3(0.20, 0.48, 0.96), vec3(0.48, 0.38, 0.92), 0.28 + 0.36 * uTurb);
    float alpha = clamp(band * (0.42 + 0.16 * uTurb), 0.0, 0.62);
    gl_FragColor = vec4(rayleigh * 1.15, alpha);
  }
`,vn=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,hn=`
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
    vec2 wind = vec2(t * (0.36 + 0.14 * seed), -t * (0.16 - 0.06 * seed));
    float f = 0.0;
    f += 0.54 * (vnoise(p * 2.1 + wind + seed * 7.3) - 0.5);
    f += 0.28 * (vnoise(p * 4.5 + wind * 1.6 + seed * 19.1) - 0.5);
    f += 0.14 * (vnoise(p * 9.2 + wind * 2.3 + seed * 31.7) - 0.5);
    f += 0.06 * (vnoise(p * 17.0 - wind * 1.8 + seed * 47.0) - 0.5);
    return f;
  }

  void main() {
    vec2 q = vUv * 2.0 - 1.0; // [-1, 1] square FFT phase screen coords
    float ax = abs(q.x);
    float ay = abs(q.y);
    float edgeDist = max(ax, ay);
    if (edgeDist > 1.0) discard;

    // Crisp rectilinear square frame border + subtle L-shaped optical corner fiducial ticks
    float rimFrame = 1.0 - smoothstep(0.008, 0.024, abs(edgeDist - 0.978));
    float cornerBoost = rimFrame * step(0.76, min(ax, ay)) * 0.45;
    float innerMask = 1.0 - smoothstep(0.955, 0.992, edgeDist);
    float edgeSoft = 1.0 - smoothstep(0.84, 0.985, edgeDist);

    // Phase distortion field scaled by turbulence slider
    float phi = phaseField(q * 1.55, uTime, uSeed) * (0.14 + 2.45 * uTurb);

    // Topographic iso-phase contour lines (signature wave-optics visualization)
    float contourWave = abs(fract(phi * 2.6 + 0.5) - 0.5);
    float contour = (1.0 - smoothstep(0.04, 0.14, contourWave)) * smoothstep(0.04, 0.34, uTurb);

    // Cool Rayleigh indigo / coherent violet phase tint
    vec3 colNeg = vec3(0.24, 0.46, 0.86);
    vec3 colPos = vec3(0.58, 0.32, 0.94);
    vec3 phaseCol = mix(colNeg, colPos, smoothstep(-0.62, 0.62, phi));

    // Faint Cartesian FFT sample grid (4x4 divisions) & center optical crosshairs
    vec2 gridUv = abs(fract(q * 2.0 + 0.5) - 0.5);
    float cartGrid = ((1.0 - smoothstep(0.006, 0.017, gridUv.x))
                    + (1.0 - smoothstep(0.006, 0.017, gridUv.y))) * 0.048
                   + ((1.0 - smoothstep(0.006, 0.015, ax))
                    + (1.0 - smoothstep(0.006, 0.015, ay))) * 0.042;

    // Live laser beam piercing cross-section bloom on this phase screen
    vec2 dh = q - uHit;
    float rHit = length(dh);
    float spotR = 0.088 + 0.075 * uTurb * (0.6 + 0.4 * uScint);
    float hitCore = exp(-(rHit * rHit) / (2.0 * spotR * spotR * 0.22));
    float hitHalo = exp(-rHit / (spotR * 1.9)) * 0.56;
    vec3 beamTint = mix(vec3(0.96, 0.58, 0.32), vec3(1.0, 0.74, 0.46), uControl);

    vec3 rimCol = mix(vec3(0.50, 0.62, 0.82), vec3(0.72, 0.60, 0.98), uTurb);
    vec3 col = vec3(0.09, 0.13, 0.22) * 0.46 * innerMask
             + phaseCol * (0.24 + 0.66 * abs(phi)) * uTurb * edgeSoft
             + phaseCol * contour * 0.55 * edgeSoft
             + vec3(0.66, 0.76, 0.92) * cartGrid * innerMask
             + beamTint * (hitCore * 1.65 + hitHalo) * innerMask
             + rimCol * (rimFrame * 0.72 + cornerBoost);

    float alpha = 0.085 * innerMask
                + (0.14 + 0.28 * abs(phi)) * uTurb * edgeSoft
                + contour * 0.28 * edgeSoft
                + cartGrid * 0.70 * innerMask
                + (hitCore * 0.90 + hitHalo * 0.52) * innerMask
                + rimFrame * 0.70 + cornerBoost * 0.35;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.94));
  }
`,fn=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,gn=`
  precision highp float;

  uniform float uTime;
  uniform float uTurb;
  uniform float uControl;
  uniform float uScint;
  uniform vec2 uSpot; // normalized residual offset in [-0.85, 0.85]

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
    vec2 q = vUv * 2.0 - 1.0;
    float r = length(q);

    // Dark instrument chamber backdrop outside circular silicon wafer
    vec3 chamber = vec3(0.068, 0.076, 0.094);
    if (r > 0.98) {
      gl_FragColor = vec4(chamber, 1.0);
      return;
    }

    // Silicon quadrant photodiode wafer base
    vec3 base = vec3(0.042, 0.050, 0.068) + vec3(0.016, 0.022, 0.036) * (1.0 - r * r);

    // 4-quadrant gap hairlines & concentric calibration reticle rings
    float crossHair = (1.0 - smoothstep(0.008, 0.020, abs(q.x)))
                    + (1.0 - smoothstep(0.008, 0.020, abs(q.y)));
    float ringInner = 1.0 - smoothstep(0.009, 0.022, abs(r - 0.25));
    float ringMid   = 1.0 - smoothstep(0.008, 0.020, abs(r - 0.58));
    float ringOuter = 1.0 - smoothstep(0.012, 0.030, abs(r - 0.95));

    vec2 dq = q - uSpot;
    float dr = length(dq);
    float aberr = uTurb * (1.0 - 0.68 * uControl);
    float strehl = exp(-aberr * aberr * 1.55);

    float coreSigma = 0.08 + 0.09 * aberr;
    float core = exp(-(dr * dr) / (2.0 * coreSigma * coreSigma));
    float airyRing = airy(dr * 25.0) * 0.30 * strehl;
    float halo = exp(-dr / (0.19 + 0.21 * aberr)) * 0.36;

    float spkEnv = exp(-(dr * dr) / (2.0 * (0.15 + 0.23 * aberr) * (0.15 + 0.23 * aberr)));
    float spk = speckle(dq, uTime) * spkEnv * (1.0 - strehl) * 0.95;

    float scintMod = 1.0 - 0.32 * uScint * (1.0 - 0.55 * uControl);
    float intensity = (core * (0.68 + 0.88 * strehl) + airyRing + halo + spk) * scintMod;

    vec3 hotCore = vec3(1.0, 0.93, 0.80);
    vec3 amber = vec3(0.95, 0.58, 0.30);
    vec3 aberrViolet = vec3(0.66, 0.42, 0.96);
    vec3 spotCol = mix(mix(amber, aberrViolet, 0.38 * aberr), hotCore, smoothstep(0.45, 1.35, intensity));

    float locked = smoothstep(0.28, 0.11, length(uSpot)) * uControl;
    vec3 reticleCol = mix(vec3(0.54, 0.60, 0.68), amber, locked * 0.88);

    vec3 col = base
             + reticleCol * (crossHair * 0.24 + ringInner * (0.32 + 0.48 * locked) + ringMid * 0.17 + ringOuter * 0.40)
             + spotCol * intensity * 1.4;

    col = 1.0 - exp(-col * 1.18);
    gl_FragColor = vec4(col, 1.0);
  }
`,wn=`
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
`,Mn=`
  precision highp float;

  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;
  uniform float uTime;
  uniform float uScint;
  uniform float uFlowDir;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float profile = pow(clamp(ndv, 0.0, 1.0), uPower);
    float flow = 0.93 + 0.07 * sin(vUv.x * 32.0 - uTime * 5.5 * uFlowDir);
    float fadeEnds = smoothstep(0.0, 0.025, vUv.x) * (1.0 - smoothstep(0.975, 1.0, vUv.x));
    float alpha = profile * uIntensity * flow * fadeEnds * (1.0 - 0.24 * uScint);
    gl_FragColor = vec4(uColor * (0.85 + 0.55 * profile), clamp(alpha, 0.0, 1.0));
  }
`;function xn(nt){const{canvas:at,stage:n,reducedMotion:y,coarsePointer:q,onMetrics:Se,onModelsReady:St}=nt;let c;try{c=new Zo({canvas:at,antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch{return null}if(!c.getContext())return null;c.setPixelRatio(Math.min(window.devicePixelRatio||1,q?1.5:2)),c.setClearColor(1316378,1),c.outputColorSpace=Po,c.toneMapping=Qo,c.toneMappingExposure=1.12,c.autoClear=!1;const s=new vo;s.background=new ho(1316378);const j=ln();s.environment=j,s.environmentIntensity=.82;const T=new $o(34,16/9,.1,140),Y=11.4,b=-.24,A=.11;let X=b,Z=A,L=b,R=A;const N=new r(-.08,.04,0);s.add(new Ko(14477050,1711656,.65));const rt=new we(16317183,2.2);rt.position.set(6.5,7.5,8),s.add(rt);const Q=new we(10010101,1.18);Q.position.set(-7.5,3.2,6.5),s.add(Q);const Pe=new we(14719598,1.15);Pe.position.set(-2.5,-2,-7.5),s.add(Pe);const Ht=new fo(15111520,1.4,9);Ht.position.set(-3.1,-.8,1.1),s.add(Ht);const Pt=new fo(14719598,1.1,8);Pt.position.set(3.2,1.5,.5),s.add(Pt);const Ot=q?520:880,Ct=new Float32Array(Ot*3),Tt=new Float32Array(Ot*3);let jt=1337;const pt=()=>(jt=jt*16807%2147483647,(jt-1)/2147483646);for(let t=0;t<Ot;t++){const e=(pt()-.5)*Math.PI*1.45,o=-.18+pt()*1.25,l=26+pt()*34;Ct[t*3]=Math.sin(e)*Math.cos(o)*l,Ct[t*3+1]=Math.sin(o)*l-1.5,Ct[t*3+2]=-Math.cos(e)*Math.cos(o)*l-4;const g=.32+Math.pow(pt(),2.2)*.68,d=pt();Tt[t*3]=g*(d>.72?1:.84),Tt[t*3+1]=g*(d>.72,.9),Tt[t*3+2]=g*(d<.35?1:.88)}const Yt=new ut;Yt.setAttribute("position",new H(Ct,3)),Yt.setAttribute("color",new H(Tt,3));const Co=new go({size:.11,vertexColors:!0,transparent:!0,opacity:.78,sizeAttenuation:!0,depthWrite:!1}),To=new wo(Yt,Co);s.add(To);const Xt=26,zt=new r(-2.4,-28.28,-.6),Ce={uCamPos:{value:new r}},Te=new O(new Me(Xt,72,48),new yt({vertexShader:dn,fragmentShader:un,uniforms:Ce}));Te.position.copy(zt),s.add(Te);const Zt={uCamPos:{value:new r},uTurb:{value:.55}},ze=new O(new Me(Xt+2.35,72,48),new yt({vertexShader:pn,fragmentShader:mn,uniforms:Zt,transparent:!0,depthWrite:!1,blending:xt,side:Jo}));ze.position.copy(zt),s.add(ze);const ke=[],Fe=Xt+3.85;for(let t=0;t<=64;t++){const e=-.34+t/64*.68;ke.push(new r(zt.x+Math.sin(e)*Fe,zt.y+Math.cos(e)*Fe,-.55))}const zo=new ut().setFromPoints(ke),ko=new be({color:6322344,dashSize:.16,gapSize:.2,transparent:!0,opacity:.3}),Ae=new ye(zo,ko);Ae.computeLineDistances(),s.add(Ae);const $=new r(3.18,1.48,-1.05),Re=[],it=new r(-.2,-16.5,-.22),Ve=$.distanceTo(it),Ee=Math.atan2($.x-it.x,$.y-it.y);for(let t=0;t<=72;t++){const e=Ee-.42+t/72*.68;Re.push(new r(it.x+Math.sin(e)*Ve,it.y+Math.cos(e)*Ve,it.z+(e-Ee)*1.4))}const Fo=new ut().setFromPoints(Re),Ao=new be({color:10463420,dashSize:.14,gapSize:.18,transparent:!0,opacity:.28}),Ue=new ye(Fo,Ao);Ue.computeLineDistances(),s.add(Ue);const Ro=new r(-3.74,-2.34,.2),mt=new _t;mt.position.copy(Ro),mt.scale.setScalar(.94),s.add(mt);const D=new _t;D.position.copy($),D.scale.setScalar(.86),s.add(D);let Qt=null,kt=null,$t=null,Kt=null,Jt=null,te=null,We=0;const Vo=new r(-2.58,-.34,.2),Eo=new r(3.02,1.4,-.84),vt=new _t;s.add(vt);const Ft=new Mo({color:14719598,transparent:!0,opacity:.45,side:xe,depthWrite:!1,blending:xt}),Uo=new O(new bo(.22,.242,48),Ft);vt.add(Uo);const Wo=new O(new bo(.098,.112,36),Ft);vt.add(Wo);const Le=new Mo({color:16765604,transparent:!0,opacity:.92,blending:xt,depthWrite:!1}),qe=new O(new Me(.055,16,16),Le);s.add(qe);const Ne=new cn;function At(){We+=1,We>=2&&St?.(),y&&ge()}Ne.load("/models/fsoc-ogs-telescope.glb",t=>{const e=t.scene;mt.add(e),Qt=e.getObjectByName("AzimuthRig")??null,kt=e.getObjectByName("ElevationRig")??null,$t=e.getObjectByName("ApertureMarker")??null;const o=e.getObjectByName("FsmStatusRing");o&&o.material&&"emissiveIntensity"in o.material&&(Kt=o.material),At()},void 0,()=>{At()}),Ne.load("/models/fsoc-leo-satellite.glb",t=>{const e=t.scene;D.add(e),Jt=e.getObjectByName("RxApertureMarker")??null;const o=e.getObjectByName("SatLockRing");o&&o.material&&"emissiveIntensity"in o.material&&(te=o.material),At()},void 0,()=>{At()});const ee=[.2,.37,.54],De=[1.36,1.5,1.64],Ie=[],Be=[];ee.forEach((t,e)=>{const o=De[e],l={uTime:{value:0},uTurb:{value:.55},uSeed:{value:1.15+e*1.43},uHit:{value:new yo(0,0)},uControl:{value:0},uScint:{value:0}};Ie.push(l);const g=new yt({vertexShader:vn,fragmentShader:hn,uniforms:l,transparent:!0,depthWrite:!1,side:xe,blending:tn}),d=new _t,w=new O(new xo(o,o),g);d.add(w),s.add(d),Be.push(d)});const K=new Float32Array(6),oe=new ut;oe.setAttribute("position",new H(K,3));const Lo=new be({color:8161180,dashSize:.14,gapSize:.18,transparent:!0,opacity:.38}),Ge=new ye(oe,Lo);s.add(Ge);const h=52,x=14;function ne(t,e){const o=(h+1)*(x+1),l=new Float32Array(o*3),g=new Float32Array(o*3),d=new Float32Array(o*2),w=[];for(let p=0;p<=h;p++){const M=p/h;for(let m=0;m<=x;m++){const W=m/x,P=p*(x+1)+m;d[P*2]=M,d[P*2+1]=W}}for(let p=0;p<h;p++)for(let M=0;M<x;M++){const m=p*(x+1)+M,W=(p+1)*(x+1)+M,P=(p+1)*(x+1)+(M+1),k=p*(x+1)+(M+1);w.push(m,W,k,W,P,k)}const u=new ut;u.setAttribute("position",new H(l,3)),u.setAttribute("normal",new H(g,3)),u.setAttribute("uv",new H(d,2)),u.setIndex(w);const J=new O(u,e);return J.frustumCulled=!1,s.add(J),{geo:u,positions:l,normals:g,baseRadius:t,mesh:J}}const ae=(t,e,o,l)=>({uColor:{value:new ho(t)},uIntensity:{value:e},uPower:{value:o},uTime:{value:0},uScint:{value:0},uFlowDir:{value:l}}),re=t=>new yt({vertexShader:wn,fragmentShader:Mn,uniforms:t,transparent:!0,depthWrite:!1,blending:xt,side:xe}),ie=ae(16761740,1.15,1.3,1),se=ae(14252614,.46,2.55,1),ce=ae(10458856,.3,1.8,-1),qo=ne(.032,re(ie)),No=ne(.118,re(se)),Do=ne(.02,re(ce)),st=Array.from({length:h+1},()=>new r),_e=Array.from({length:h+1},()=>new r);function le(t,e,o,l,g){const d=t.positions,w=t.normals;for(let u=0;u<=h;u++){const J=u/h,p=e[u],M=t.baseRadius*(.86+.62*J*g);for(let m=0;m<=x;m++){const W=m/x*Math.PI*2,P=Math.cos(W),k=Math.sin(W),a=o.x*P+l.x*k,i=o.y*P+l.y*k,C=o.z*P+l.z*k,v=(u*(x+1)+m)*3;d[v]=p.x+a*M,d[v+1]=p.y+i*M,d[v+2]=p.z+C*M,w[v]=a,w[v+1]=i,w[v+2]=C}}t.geo.attributes.position.needsUpdate=!0,t.geo.attributes.normal.needsUpdate=!0}const de=new vo,He=new en(-1,1,1,-1,.1,10);He.position.set(0,0,2);const ct={uTime:{value:0},uTurb:{value:.55},uControl:{value:0},uScint:{value:0},uSpot:{value:new yo(0,0)}},Io=new O(new xo(2,2),new yt({vertexShader:fn,fragmentShader:gn,uniforms:ct}));de.add(Io);const lt=32,Rt=new Float32Array(lt*3),Vt=new Float32Array(lt*3),ht=new ut;ht.setAttribute("position",new H(Rt,3)),ht.setAttribute("color",new H(Vt,3));const Bo=new go({size:4.5,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:.85,blending:xt,depthWrite:!1}),Oe=new wo(ht,Bo);Oe.position.set(0,0,.05),de.add(Oe);let S=.55,ft=!1,V=0,je=8;const f={u:0,v:0};let gt=0,Et=0,Ut=1;const wt=[],Mt=.78,z=.58,E=new r,I=new r,ue=new r,U=new r,B=new r,G=new r,Go=new r(0,1,0),Ye=new r,pe=new sn,Xe=new rn,me=new r,ve=new r,he=new r,Ze=new r,Qe=new r;function $e(t){je+=t;const e=je;V+=((ft?1:0)-V)*Math.min(1,t*6.2);const o=Math.sin(e*.24)*.16;Ye.set($.x+o*.85,$.y+Math.cos(e*.24)*.08,$.z-o*.28),D.position.copy(Ye),D.rotation.order="YXZ",D.rotation.set(-.18+.022*Math.sin(e*.32),-.08+.032*Math.sin(e*.21),-.16+.018*Math.cos(e*.28));const l=ot(e*.92,1.1)*Mt*S,g=ot(e*.88,2.7)*Mt*S;ft?(f.u+=(l-f.u)*Math.min(1,t*5.6),f.v+=(g-f.v)*Math.min(1,t*5.6)):(f.u+=(0-f.u)*Math.min(1,t*3.2),f.v+=(0-f.v)*Math.min(1,t*3.2));const d=l-f.u,w=g-f.v,u=(.5+.5*ot(e*2.5,3.4))*S,J=Math.hypot(d,w)/Mt,p=Math.min(1,t*2.4);gt+=(Math.min(1,J)-gt)*p,Et+=(u-Et)*p;const M=Math.max(0,Math.min(1,1-.65*gt-.35*Et*(ft?.72:1)));if(Ut+=(M-Ut)*p,wt.push({u:d,v:w}),wt.length>lt&&wt.shift(),D.updateMatrixWorld(!0),Jt?Jt.getWorldPosition(I):I.copy(Eo).addScaledVector(new r(o*.85,0,0),1),Qt&&kt){const a=new r;kt.getWorldPosition(a);const i=new r().subVectors(I,a),C=Math.hypot(i.x,i.z),v=Math.atan2(i.y,Math.max(.001,C)),F=Math.atan2(-i.z,i.x),tt=.145;Qt.rotation.y=F+f.u*tt,kt.rotation.z=v-f.v*tt}Kt&&(Kt.emissiveIntensity=.04+2.35*V),mt.updateMatrixWorld(!0),$t?$t.getWorldPosition(E):E.copy(Vo),ue.subVectors(I,E);const m=Math.max(.1,ue.length());U.copy(ue).divideScalar(m),B.crossVectors(U,Go).normalize(),G.crossVectors(B,U).normalize(),K[0]=E.x,K[1]=E.y,K[2]=E.z,K[3]=I.x,K[4]=I.y,K[5]=I.z,oe.attributes.position.needsUpdate=!0,Ge.computeLineDistances();for(let a=0;a<=h;a++){const i=a/h,C=-f.u*i,v=-f.v*i;let F;if(i<=z){const Gt=i/z;F=Gt*Gt*z*.55}else{const Gt=2*z*.55/z;F=z*.55+Gt*(i-z)}const tt=F/(z*.55+1.1*(1-z)),dt=i<z?Math.sin(Math.PI*i/z):0,et=ot(i*7-e*1.5,5.1)*.11*S*dt,Ho=ot(i*7-e*1.4,8.9)*.11*S*dt,Oo=C+l*tt+et,jo=v+g*tt+Ho;st[a].copy(E).addScaledVector(U,i*m).addScaledVector(B,Oo).addScaledVector(G,jo);const Yo=ot(i*6+e*1.2,11.4)*.03*S*dt,Xo=ot(i*6+e*1.1,14.7)*.03*S*dt;_e[a].copy(E).addScaledVector(U,i*m).addScaledVector(B,Yo).addScaledVector(G,Xo)}const W=1+S*(1-.55*V)*.92;le(qo,st,B,G,W),le(No,st,B,G,W),le(Do,_e,B,G,.75),ie.uTime.value=e,ie.uScint.value=u*(1-.45*V),se.uTime.value=e,se.uScint.value=u*(1-.45*V),ce.uTime.value=e,ce.uIntensity.value=.22+.24*V,me.copy(B).negate(),Xe.makeBasis(me,G,U),pe.setFromRotationMatrix(Xe),Ze.copy(me),Qe.copy(G);for(let a=0;a<ee.length;a++){const i=ee[a],C=De[a]*.5;ve.copy(E).addScaledVector(U,i*m);const v=Be[a];v.position.copy(ve),v.quaternion.copy(pe);const F=Math.min(h,Math.round(i*h));he.subVectors(st[F],ve);const tt=he.dot(Ze)/C,dt=he.dot(Qe)/C,et=Ie[a];et.uTime.value=e,et.uTurb.value=S,et.uControl.value=V,et.uScint.value=u,et.uHit.value.set(tt,dt)}vt.position.copy(I).addScaledVector(U,-.04),vt.quaternion.copy(pe);const P=Math.max(0,1-Math.hypot(d,w)/(Mt*.42))*V;Ft.color.setHex(P>.45?16758906:10920152),Ft.opacity=.28+.48*P,te&&(te.emissiveIntensity=.14+1.95*P),qe.position.copy(st[h]),Le.opacity=.72+.26*(1-u*.4),Pt.position.copy(st[h]).addScaledVector(U,-.4),Pt.intensity=.7+1.1*Ut,Ht.position.copy(E).addScaledVector(U,.35),Zt.uTurb.value=S;const k=Mt*1.18;ct.uTime.value=e,ct.uTurb.value=S,ct.uControl.value=V,ct.uScint.value=u,ct.uSpot.value.set(Math.max(-.88,Math.min(.88,d/k)),Math.max(-.88,Math.min(.88,w/k)));for(let a=0;a<lt;a++){const i=Math.max(0,wt.length-lt+a),C=wt[i]??{u:d,v:w},v=(a+1)/lt,F=v*v*.85;Rt[a*3]=Math.max(-.88,Math.min(.88,C.u/k)),Rt[a*3+1]=Math.max(-.88,Math.min(.88,C.v/k)),Rt[a*3+2]=0,Vt[a*3]=.96*F,Vt[a*3+1]=.6*F,Vt[a*3+2]=.34*F}ht.attributes.position.needsUpdate=!0,ht.attributes.color.needsUpdate=!0}function Ke(t){X+=(L-X)*Math.min(1,t*6.5),Z+=(R-Z)*Math.min(1,t*6.5);const e=Math.cos(Z);T.position.set(N.x+Math.sin(X)*e*Y,N.y+Math.sin(Z)*Y,N.z+Math.cos(X)*e*Y),T.lookAt(N),Ce.uCamPos.value.copy(T.position),Zt.uCamPos.value.copy(T.position)}let _=1,Wt=1;function Je(t){return t<480?{size:68,right:10,bottom:30}:t<640?{size:86,right:12,bottom:34}:{size:114,right:18,bottom:42}}function to(){c.setScissorTest(!1),c.setViewport(0,0,_,Wt),c.clear(!0,!0,!0),c.render(s,T);const t=Je(_),e=Math.max(0,Math.round(_-t.size-t.right)),o=Math.max(0,Math.round(t.bottom));c.setScissorTest(!0),c.setViewport(e,o,t.size,t.size),c.setScissor(e,o,t.size,t.size),c.clearDepth(),c.render(de,He),c.setScissorTest(!1)}let bt=!1,Lt=-1,eo=0,oo=0,no=b,ao=A,qt=!1;function ro(t){if(!(y||t.pointerType==="touch")){bt=!0,Lt=t.pointerId,eo=t.clientX,oo=t.clientY,no=L,ao=R,n.classList.add("is-dragging");try{n.setPointerCapture(t.pointerId)}catch{}}}function io(t){if(!(y||t.pointerType==="touch")){if(bt&&t.pointerId===Lt){const e=(t.clientX-eo)/Math.max(1,n.clientWidth),o=(t.clientY-oo)/Math.max(1,n.clientHeight);L=Math.max(-.62,Math.min(.62,no-e*1.45)),R=Math.max(-.14,Math.min(.56,ao+o*1.05)),qt=!0;return}if(!qt){const e=n.getBoundingClientRect(),o=(t.clientX-e.left)/Math.max(1,e.width)*2-1,l=(t.clientY-e.top)/Math.max(1,e.height)*2-1;L=b-o*.12,R=A-l*.07}}}function Nt(t){if(!(!bt||t.pointerId!==Lt)){bt=!1,Lt=-1,n.classList.remove("is-dragging");try{n.releasePointerCapture(t.pointerId)}catch{}}}function so(){!bt&&!qt&&(L=b,R=A)}function fe(){qt=!1,L=b,R=A,y&&ge()}n.addEventListener("pointerdown",ro,{passive:!0}),n.addEventListener("pointermove",io,{passive:!0}),n.addEventListener("pointerup",Nt,{passive:!0}),n.addEventListener("pointercancel",Nt,{passive:!0}),n.addEventListener("pointerleave",so),n.addEventListener("dblclick",fe);function co(){const t=n.getBoundingClientRect();_=Math.max(1,t.width),Wt=Math.max(1,t.height);const e=Je(_);n.style.setProperty("--pip-size",`${e.size}px`),n.style.setProperty("--pip-right",`${e.right}px`),n.style.setProperty("--pip-bottom",`${e.bottom}px`),T.aspect=_/Wt,T.fov=_<640?44:34,T.updateProjectionMatrix(),c.setSize(_,Wt,!1)}let Dt=0,It=!1,Bt=0,lo=0;function uo(t,e=!1){!e&&t-lo<120||(lo=t,Se({wander:Math.round(gt*100),scint:Math.round(Et*100),quality:Math.round(Ut*100),locked:ft&&gt<.24}))}function po(t){if(Dt=requestAnimationFrame(po),q&&t-Bt<15)return;const e=Math.min(.05,Math.max(.001,(t-Bt)/1e3||.016));Bt=t,$e(e),Ke(e),to(),uo(t)}function _o(){!It&&!y&&(It=!0,Bt=performance.now(),Dt=requestAnimationFrame(po))}function mo(){It&&(It=!1,cancelAnimationFrame(Dt),Dt=0)}function ge(){for(let t=0;t<30;t++)$e(.016);Ke(1),to(),uo(performance.now(),!0)}return co(),{setTurbulence(t){S=Math.max(0,Math.min(1,t))},setControl(t){ft=t},resetView:fe,start:_o,stop:mo,renderStatic:ge,resize:co,destroy(){mo(),n.removeEventListener("pointerdown",ro),n.removeEventListener("pointermove",io),n.removeEventListener("pointerup",Nt),n.removeEventListener("pointercancel",Nt),n.removeEventListener("pointerleave",so),n.removeEventListener("dblclick",fe),j.dispose(),c.dispose()}}}export{xn as createBenchWaveOptics3D};

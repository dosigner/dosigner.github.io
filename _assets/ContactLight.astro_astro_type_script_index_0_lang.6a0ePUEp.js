import{c as pt,a as tt}from"./rawWebgl.dDKdxola.js";const l={pool:18e3,mobilePool:12e3,seed:19,baseRate:.11,hoverRate:4.8,holdRate:7,exposure:.042,distNear:.56,distFar:2.9,tanHalfY:.44,incNear:26*Math.PI/180,incFar:53*Math.PI/180,rollNear:16*Math.PI/180,rollFar:22*Math.PI/180,restAngle:.65,reducedZoom:.88,magLimit:5,cyclePeriod:24},$={speed:260,width:30,spot:60,life:.9},it={slop:10,maxMs:320,holdMs:220};function dt(t){let s=t;return()=>{s=s+1831565813|0;let e=Math.imul(s^s>>>15,1|s);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function B(t){return t<0?0:t>1?1:t}function st(t,s,e){const c=B((e-t)/(s-t));return c*c*c*(c*(c*6-15)+10)}function b(t){const s=Math.max(1e-7,t()),e=t();return Math.sqrt(-2*Math.log(s))*Math.cos(Math.PI*2*e)}function vt(){const t=dt(l.seed),s=l.pool,e=new Float32Array(s*3),c=new Float32Array(s),M=new Float32Array(s),P=new Float32Array(s),A=new Float32Array(s),D=10**(.45*l.magLimit)-1,C=(o=1)=>10**(-.4*(Math.log10(1+t()*D)/.45))*o,L=.24,T=Math.cos(L),R=Math.sin(L),V=2.65,F=(o,n,a,r,f,m,d,h)=>{e[o*3]=n,e[o*3+1]=a,e[o*3+2]=r,c[o]=f,M[o]=B(m),P[o]=B(d),A[o]=h},j=Math.floor(s*.1),Z=Math.floor(s*.1),k=Math.floor(s*.38),_=Math.floor(s*.21),I=Math.floor(s*.09),y=64;let u=0;for(let o=0;o<j;o++,u++){const n=t(),a=.15*Math.pow(n,1.45),r=t()*Math.PI*2,f=a*Math.cos(r)*1.38,m=a*Math.sin(r)*.85,d=f*T-m*R,h=f*R+m*T,g=b(t)*(.036*(1-.45*(a/.15))+.008),x=1-a/.15,Y=C(.18+.14*x),q=.62+.34*Math.pow(x,.8)+(t()-.5)*.16,H=.24+.7*t();F(u,d,h,g,Y,q,H,0)}for(let o=0;o<Z;o++,u++){const n=(t()*2-1)*.26,a=1-.46*(Math.abs(n)/.26),r=b(t)*.034*a,f=n*T-r*R,m=n*R+r*T,d=b(t)*.02*a,h=C(.24),g=.56+.34*a+(t()-.5)*.16,x=.2+.74*t();F(u,f,m,d,h,g,x,0)}const O=(o,n,a,r,f,m,d,h)=>{let g=t();g=B(g+.038*Math.sin(g*Math.PI*6+o*1.7));const x=a+(r-a)*Math.pow(g,1.15),Y=n+V*Math.log(x/a),q=b(t),H=(f+m*x)*(q<0?.62:1.06),W=x+q*H,G=b(t)*.048/(.35+x),K=Y+G,et=W*Math.cos(K),ot=W*Math.sin(K),at=b(t)*(.013+.013*x),nt=1-.48*B((x-a)/(r-a)),J=C(d*(.58+.52*nt)),E=t()<.1+.14*(1-g)?.74+.26*t():.03+.22*t()+.28*Math.max(0,1-x/.36),v=t()<h&&J>.15?0:.1+.82*t();return{x:et,y:ot,z:at,f:J,t:E,d:v}};for(let o=0;o<k;o++,u++){const n=o&1,a=O(n,L+n*Math.PI,.22,1.12,.02,.052,.74,.1);F(u,a.x,a.y,a.z,a.f,a.t,a.d,0)}const p=Math.floor(_*.14);for(let o=0;o<_-p;o++,u++){const n=o&1,a=O(n+2,L+n*Math.PI+Math.PI*.52,.26,1.02,.024,.058,.52,.06);F(u,a.x,a.y,a.z,a.f,a.t,a.d,0)}for(let o=0;o<p;o++,u++){const n=O(4,L+Math.PI*.76,.46,.76,.018,.034,.58,.09);F(u,n.x,n.y,n.z,n.f,n.t,n.d,0)}for(let o=0;o<I;o++,u++){const n=Math.min(1.22,-.4*Math.log(Math.max(1e-4,1-t()*.96))),a=t()*Math.PI*2,r=n*Math.cos(a),f=n*Math.sin(a),m=b(t)*(.02+.018*n),d=C(.28),h=.18+.48*Math.exp(-n*2.2)+(t()-.5)*.22,g=.22+.74*t();F(u,r,f,m,d,h,g,0)}for(let o=0;o<y;o++,u++)if(o<36){const n=b(t)*.13,a=b(t)*.045,r=n*T-a*R,f=n*R+a*T,m=b(t)*.018,d=B(Math.hypot(r,f)/.26),h=.45+.45*(1-d),g=.76+.24*(1-d);F(u,r,f,m,h,g,.35+.35*d,1)}else{const n=o&1,a=Math.pow(t(),1.15),r=.25+.72*a,f=L+n*Math.PI+V*Math.log(r/.22),m=r*Math.cos(f)+b(t)*.03,d=r*Math.sin(f)+b(t)*.03,h=b(t)*.012,g=.26+.32*(1-a),x=.14+.18*(1-a);F(u,m,d,h,g,x,.4+.4*a,1)}for(;u<s;u++){const o=1.7*Math.sqrt(t()),n=t()*Math.PI*2,a=o*Math.cos(n),r=o*Math.sin(n),f=b(t)*.22,m=C(1),h=t()<.07+.26*Math.sqrt(m)?.85+.15*t():.05+.22*t();F(u,a,r,f,m,h,0,0)}for(let o=s-1;o>0;o--){const n=Math.floor(t()*(o+1));if(o===n)continue;for(let r=0;r<3;r++){const f=e[o*3+r];e[o*3+r]=e[n*3+r],e[n*3+r]=f}let a=c[o];c[o]=c[n],c[n]=a,a=M[o],M[o]=M[n],M[n]=a,a=P[o],P[o]=P[n],P[n]=a,a=A[o],A[o]=A[n],A[n]=a}return{position:e,flux:c,tint:M,deep:P,soft:A}}const rt=t=>t.toFixed(5),ht=`
    uniform float uAngle;
    uniform float uTrail;
    uniform float uZoom;
    uniform float uCamDist;
    uniform vec3 uCamPos;
    uniform vec3 uCamRight;
    uniform vec3 uCamUp;
    uniform vec3 uCamFwd;
    uniform float uFocalPx;
    uniform vec2 uScreenOffset;
    uniform vec2 uViewport;
    uniform float uPixelRatio;
    uniform float uMaxPoint;
    uniform float uLuminanceScale;
    uniform vec3 uPulse;
    uniform float uOpacity;

    attribute vec3 position;
    attribute float aFlux;
    attribute float aTint;
    attribute float aDeep;
    attribute float aSoft;

    varying vec2 vStreak;
    varying float vSize;
    varying float vSigma;
    varying float vPeak;
    varying vec3 vTint;
    varying float vSoft;

    const vec3 COOL = vec3(0.84, 0.90, 0.99);
    const vec3 IVORY = vec3(0.95, 0.87, 0.77);
    const vec3 AMBER = vec3(0.376, 0.647, 0.980); // --stage-amber #60A5FA

    vec3 spin(vec3 p, float a) {
      float c = cos(a);
      float s = sin(a);
      return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z);
    }

    vec3 toCam(vec3 p) {
      vec3 d = p - uCamPos;
      return vec3(dot(d, uCamRight), dot(d, uCamUp), dot(d, uCamFwd));
    }

    vec2 proj(vec3 c) {
      return (c.xy / c.z) * uFocalPx + uScreenOffset;
    }

    void main() {
      float vis = 1.0;
      if (aSoft > 0.5) {
        vis = smoothstep(0.24, 0.92, uZoom);
      } else if (aDeep > 0.001) {
        float start = aDeep * 0.58;
        vis = smoothstep(start, min(1.0, start + 0.38), uZoom);
      }

      if (vis < 0.004) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        return;
      }

      vec3 pHead = spin(position, uAngle);
      vec3 cHead = toCam(pHead);
      if (cHead.z <= 0.08) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        return;
      }

      vec2 head = proj(cHead);
      float margin = aSoft > 0.5 ? 160.0 : 80.0;
      if (abs(head.x) > uViewport.x * 0.5 + margin || abs(head.y) > uViewport.y * 0.5 + margin) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        return;
      }

      vec2 tail = head;
      if (aSoft < 0.5 && uTrail > 1e-5) {
        vec3 cTail = toCam(spin(position, uAngle - uTrail));
        if (cTail.z > 0.08) {
          tail = proj(cTail);
        }
      }

      gl_Position = vec4((head + tail) / uViewport, 0.0, 1.0);

      float persp = clamp(uCamDist / cHead.z, 0.45, 2.0);
      float rGalaxy = length(position.xy);
      float sigma;
      float peak;

      if (aSoft > 0.5) {
        float refScale = clamp(min(uViewport.x, uViewport.y) / 760.0, 0.55, 1.2);
        sigma = persp * (16.0 + 20.0 * aFlux) * refScale;
        peak = (0.007 + 0.009 * aFlux) * vis * uLuminanceScale;
      } else {
        float isDeep = step(0.001, aDeep);
        float apparent = aFlux * persp * persp;
        // Keep core/bar stars delicate so additive stacking forms a translucent warm core,
        // never a clipped white disc
        float coreDamp = mix(0.24, 1.0, smoothstep(0.0, 0.28, rGalaxy));
        float sizeZoom = mix(
          mix(1.0, 0.70, uZoom),
          mix(0.82, 0.45, uZoom),
          isDeep
        );
        sigma = persp * (0.48 + 1.18 * pow(aFlux, 0.42)) * sizeZoom;
        float basePeak = mix(1.48, 0.96, isDeep) * pow(apparent, 0.4);
        float fgDim = mix(1.0, 0.72, uZoom * (1.0 - isDeep));
        float deepMod = mix(1.0, coreDamp * uLuminanceScale, isDeep);
        peak = basePeak * fgDim * deepMod * vis;

        if (uPulse.z >= 0.0) {
          float d = length(head - uPulse.xy);
          float fromRing = (d - uPulse.z * ${rt($.speed)}) / ${rt($.width)};
          float fade = 1.0 - uPulse.z / ${rt($.life)};
          float ring = exp(-fromRing * fromRing) * fade * fade;
          float spot = exp(-d * d / ${rt($.spot*$.spot)}) * exp(-uPulse.z / 0.2);
          float w = max(ring, spot);
          peak *= 1.0 + 3.0 * w;
          sigma *= 1.0 + 0.35 * w;
        }
      }

      vec3 warmMix = aTint < 0.5
        ? mix(COOL, IVORY, aTint * 2.0)
        : mix(IVORY, AMBER, (aTint - 0.5) * 2.0);

      vSigma = max(sigma * uPixelRatio, aSoft > 0.5 ? 6.0 : 0.65);
      vStreak = aSoft > 0.5 ? vec2(0.0) : (head - tail) * uPixelRatio;
      vSize = min(length(vStreak) + 6.0 * vSigma + 2.0, uMaxPoint);
      vPeak = peak * uOpacity;
      vTint = warmMix;
      vSoft = aSoft;
      gl_PointSize = vSize;
    }
  `,gt=`
    precision highp float;

    varying vec2 vStreak;
    varying float vSize;
    varying float vSigma;
    varying float vPeak;
    varying vec3 vTint;
    varying float vSoft;

    void main() {
      vec2 local = (vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y) - 0.5) * vSize;

      if (vSoft > 0.5) {
        float core = exp(-dot(local, local) / (2.0 * vSigma * vSigma));
        float light = vPeak * core;
        if (light < 0.0012) discard;
        float a = min(light, 1.0);
        gl_FragColor = vec4(vTint * a, a);
        return;
      }

      vec2 fromTail = local + 0.5 * vStreak;
      float len2 = dot(vStreak, vStreak);
      float t = len2 > 1e-4 ? clamp(dot(fromTail, vStreak) / len2, 0.0, 1.0) : 1.0;
      vec2 off = fromTail - vStreak * t;
      float core = exp(-dot(off, off) / (2.0 * vSigma * vSigma));

      float len = sqrt(len2);
      float spread = sqrt(2.5 * vSigma / (2.5 * vSigma + len));
      float ramp = mix(1.0, mix(0.52, 1.0, t), clamp(len / (2.0 * vSigma), 0.0, 1.0));
      float light = vPeak * core * spread * ramp;
      if (light < 0.0035) discard;

      vec3 color = mix(vTint, vec3(1.0), smoothstep(1.15, 2.2, light));
      float a = min(light, 1.0);
      gl_FragColor = vec4(color * a, a);
    }
  `;function xt(t){const s=(t%l.cyclePeriod+l.cyclePeriod)%l.cyclePeriod,e=st(5.2,11.4,s),c=1-st(17.6,22.8,s),M=e*c,P=st(4.2,8.2,s),A=1-st(8.2,12.6,s),D=P*A,C=1+1.35*M+3.4*D;return{zoom:M,rate:C}}function Mt(t){const s=t.querySelector(".contact-light-canvas");if(!s)return null;let e;try{e=pt(s,ht,gt,{alpha:!0,antialias:!1,premultipliedAlpha:!0,powerPreference:"low-power",blend:"additive"})}catch{return t.classList.add("canvas-failed"),null}const c=e.gl,M=Math.min(window.devicePixelRatio||1,window.innerWidth<768?1.5:2);e.setPixelRatio(M);const P=vt(),A=[tt(c,e.program,"position",P.position,3),tt(c,e.program,"aFlux",P.flux,1),tt(c,e.program,"aTint",P.tint,1),tt(c,e.program,"aDeep",P.deep,1),tt(c,e.program,"aSoft",P.soft,1)],D=window.matchMedia("(prefers-reduced-motion: reduce)").matches,C=window.matchMedia("(pointer: coarse)").matches,L=window.matchMedia("(hover: hover) and (pointer: fine)"),T=C?l.mobilePool:l.pool;let R=0,V=0;e.u1f("uAngle",l.restAngle),e.u1f("uTrail",0),e.u1f("uZoom",0),e.u1f("uCamDist",l.distNear),e.u3f("uCamPos",0,0,0),e.u3f("uCamRight",1,0,0),e.u3f("uCamUp",0,1,0),e.u3f("uCamFwd",0,0,-1),e.u1f("uFocalPx",500),e.u2f("uScreenOffset",0,0),e.u2f("uViewport",1,1),e.u1f("uPixelRatio",M),e.u1f("uMaxPoint",c.getParameter(c.ALIASED_POINT_SIZE_RANGE)[1]),e.u1f("uLuminanceScale",1),e.u3f("uPulse",0,0,-1),e.u1f("uOpacity",0);const F=()=>{e.clear(),c.drawArrays(c.POINTS,0,T)};let j=l.restAngle,Z=1,k=0,_=0,I=!1,y=!1,u=0,O=-1,p=null,o=0,n=!1,a=!1,r=-1,f=1,m=1;function d(i){const v=l.distNear*Math.pow(l.distFar/l.distNear,i),z=l.incNear+(l.incFar-l.incNear)*i,S=l.rollNear+(l.rollFar-l.rollNear)*i,w=Math.sin(z),U=Math.cos(z),Q=Math.sin(S),N=Math.cos(S);e.u1f("uCamDist",v),e.u3f("uCamPos",0,-w*v,U*v),e.u3f("uCamFwd",0,w,-U),e.u3f("uCamRight",N,-Q*U,-Q*w),e.u3f("uCamUp",Q,N*U,N*w);const lt=f/m,X=B((lt-.72)/.58),ft=(.06+.16*X)*f,ut=(.02+.04*X)*m;e.u2f("uScreenOffset",ft,ut),e.u1f("uLuminanceScale",.68+.32*X);const mt=Math.min(m,f*1.1);e.u1f("uFocalPx",.5*mt/l.tanHalfY),e.u1f("uZoom",i)}function h(){d(l.reducedZoom),e.u1f("uAngle",l.restAngle),e.u1f("uTrail",0),e.u1f("uOpacity",1),e.u3f("uPulse",0,0,-1),F()}function g(i,v){const z=Math.max(1,i),S=Math.max(1,v);f===z&&m===S&&s.width>1||(f=z,m=S,e.setSize(z,S),e.u2f("uViewport",z,S),d(D?l.reducedZoom:k),D&&h())}const x=new ResizeObserver(([i])=>{g(i.contentRect.width,i.contentRect.height)});x.observe(t),g(t.clientWidth,t.clientHeight);function Y(i){if(o=requestAnimationFrame(Y),C&&r>=0&&i-r<15)return;const v=r<0?0:Math.min(.05,(i-r)/1e3);r=i,u+=v,p&&!y&&performance.now()-p.t>=it.holdMs&&(y=!0);const z=I||y;z||(_=(_+v)%l.cyclePeriod);let S,w;if(y)S=1,w=l.holdRate;else if(I)S=1,w=l.hoverRate;else{const X=xt(_);S=X.zoom,w=X.rate}const U=z?.85:S>k?1:1.15,Q=w>Z?.5:.95;k+=(S-k)*(1-Math.exp(-v/U)),Z+=(w-Z)*(1-Math.exp(-v/Q)),j=(j+l.baseRate*Z*v)%(Math.PI*2);let N=O>=0?u-O:-1;N>$.life&&(O=-1,N=-1),d(k),e.u1f("uAngle",j);const lt=1-.42*k;e.u1f("uTrail",l.baseRate*Z*l.exposure*lt),e.u1f("uOpacity",Math.min(1,u/1.2)),e.u3f("uPulse",R,V,N),F()}function q(){n||a||(n=!0,r=-1,o=requestAnimationFrame(Y))}function H(){n&&(n=!1,cancelAnimationFrame(o),o=0)}D&&(a=!0,h());const W=new IntersectionObserver(i=>{i.forEach(v=>v.isIntersecting?q():H())},{threshold:0});W.observe(t);function G(){k>.65&&(_=13.5)}function K(i){i.pointerType==="mouse"&&L.matches&&(I=!0)}function et(){const i=I||y;I=!1,y=!1,p=null,i&&G()}function ot(i){!i.isPrimary||i.button!==0||(p={id:i.pointerId,x:i.clientX,y:i.clientY,t:performance.now()})}function at(i){if(!(!p||i.pointerId!==p.id)&&Math.hypot(i.clientX-p.x,i.clientY-p.y)>it.slop){const v=y;y=!1,p=null,v&&!I&&G()}}function nt(i){if(!p||i.pointerId!==p.id)return;const v=Math.hypot(i.clientX-p.x,i.clientY-p.y)<=it.slop,z=performance.now()-p.t,S=y;if(y=!1,v&&!S&&z<=it.maxMs&&n){const w=t.getBoundingClientRect();R=p.x-w.left-w.width/2,V=w.height/2-(p.y-w.top),e.u3f("uPulse",R,V,0),O=u}else S&&!I&&G();p=null}function J(){const i=y;y=!1,p=null,i&&!I&&G()}function ct(i){i.preventDefault(),H(),a=!0,t.classList.add("canvas-failed")}const E={passive:!0};return t.addEventListener("pointerenter",K,E),t.addEventListener("pointerleave",et,E),t.addEventListener("pointerdown",ot,E),t.addEventListener("pointermove",at,E),t.addEventListener("pointerup",nt,E),t.addEventListener("pointercancel",J,E),s.addEventListener("webglcontextlost",ct),{cleanup(){H(),x.disconnect(),W.disconnect(),t.removeEventListener("pointerenter",K),t.removeEventListener("pointerleave",et),t.removeEventListener("pointerdown",ot),t.removeEventListener("pointermove",at),t.removeEventListener("pointerup",nt),t.removeEventListener("pointercancel",J),s.removeEventListener("webglcontextlost",ct),A.forEach(i=>{i&&c.deleteBuffer(i)}),e.dispose()}}}function Pt(t){const s=t.parentElement,e=document.querySelector("[data-night-tail]");if(!s||!e)return;const c=()=>{const M=e.getBoundingClientRect().bottom-s.getBoundingClientRect().bottom;t.style.setProperty("--night-tail",`${Math.max(0,Math.floor(M))}px`)};new ResizeObserver(c).observe(e),c()}document.querySelectorAll(".contact-light").forEach(t=>{Pt(t);let s=!1;const e=()=>{if(!s){s=!0;try{Mt(t)}catch{t.classList.add("canvas-failed")}}};if(!("IntersectionObserver"in window)){e();return}const c=new IntersectionObserver(M=>{M.some(P=>P.isIntersecting)&&(e(),c.disconnect())},{rootMargin:"200px 0px"});c.observe(t)});

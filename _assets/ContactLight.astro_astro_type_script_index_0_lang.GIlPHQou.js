import{WebGLRenderer as pt,Scene as ht,Camera as gt,Vector3 as tt,Vector2 as ft,ShaderMaterial as xt,AdditiveBlending as Mt,Points as wt,BufferGeometry as yt,BufferAttribute as et}from"./three.module.DDguy-kI.js";const c={pool:18e3,mobilePool:12e3,seed:19,baseRate:.11,hoverRate:4.8,holdRate:7,exposure:.042,distNear:.56,distFar:2.9,tanHalfY:.44,incNear:26*Math.PI/180,incFar:53*Math.PI/180,rollNear:16*Math.PI/180,rollFar:22*Math.PI/180,restAngle:.65,reducedZoom:.88,magLimit:5,cyclePeriod:24},W={speed:260,width:30,spot:60,life:.9},rt={slop:10,maxMs:320,holdMs:220};function Pt(t){let i=t;return()=>{i=i+1831565813|0;let n=Math.imul(i^i>>>15,1|i);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function q(t){return t<0?0:t>1?1:t}function ct(t,i,n){const f=q((n-t)/(i-t));return f*f*f*(f*(f*6-15)+10)}function z(t){const i=Math.max(1e-7,t()),n=t();return Math.sqrt(-2*Math.log(i))*Math.cos(Math.PI*2*n)}function St(){const t=Pt(c.seed),i=c.pool,n=new Float32Array(i*3),f=new Float32Array(i),y=new Float32Array(i),S=new Float32Array(i),A=new Float32Array(i),Z=10**(.45*c.magLimit)-1,l=(e=1)=>10**(-.4*(Math.log10(1+t()*Z)/.45))*e,L=.24,T=Math.cos(L),k=Math.sin(L),$=2.65,R=(e,o,a,r,u,v,p,g)=>{n[e*3]=o,n[e*3+1]=a,n[e*3+2]=r,f[e]=u,y[e]=q(v),S[e]=q(p),A[e]=g},j=Math.floor(i*.1),_=Math.floor(i*.1),O=Math.floor(i*.38),B=Math.floor(i*.21),I=Math.floor(i*.09),b=64;let m=0;for(let e=0;e<j;e++,m++){const o=t(),a=.15*Math.pow(o,1.45),r=t()*Math.PI*2,u=a*Math.cos(r)*1.38,v=a*Math.sin(r)*.85,p=u*T-v*k,g=u*k+v*T,x=z(t)*(.036*(1-.45*(a/.15))+.008),w=1-a/.15,X=l(.18+.14*w),D=.62+.34*Math.pow(w,.8)+(t()-.5)*.16,Y=.24+.7*t();R(m,p,g,x,X,D,Y,0)}for(let e=0;e<_;e++,m++){const o=(t()*2-1)*.26,a=1-.46*(Math.abs(o)/.26),r=z(t)*.034*a,u=o*T-r*k,v=o*k+r*T,p=z(t)*.02*a,g=l(.24),x=.56+.34*a+(t()-.5)*.16,w=.2+.74*t();R(m,u,v,p,g,x,w,0)}const E=(e,o,a,r,u,v,p,g)=>{let x=t();x=q(x+.038*Math.sin(x*Math.PI*6+e*1.7));const w=a+(r-a)*Math.pow(x,1.15),X=o+$*Math.log(w/a),D=z(t),Y=(u+v*w)*(D<0?.62:1.06),H=w+D*Y,at=z(t)*.048/(.35+w),K=X+at,ot=H*Math.cos(K),nt=H*Math.sin(K),st=z(t)*(.013+.013*w),it=1-.48*q((w-a)/(r-a)),J=l(p*(.58+.52*it)),s=t()<.1+.14*(1-x)?.74+.26*t():.03+.22*t()+.28*Math.max(0,1-w/.36),C=t()<g&&J>.15?0:.1+.82*t();return{x:ot,y:nt,z:st,f:J,t:s,d:C}};for(let e=0;e<O;e++,m++){const o=e&1,a=E(o,L+o*Math.PI,.22,1.12,.02,.052,.74,.1);R(m,a.x,a.y,a.z,a.f,a.t,a.d,0)}const d=Math.floor(B*.14);for(let e=0;e<B-d;e++,m++){const o=e&1,a=E(o+2,L+o*Math.PI+Math.PI*.52,.26,1.02,.024,.058,.52,.06);R(m,a.x,a.y,a.z,a.f,a.t,a.d,0)}for(let e=0;e<d;e++,m++){const o=E(4,L+Math.PI*.76,.46,.76,.018,.034,.58,.09);R(m,o.x,o.y,o.z,o.f,o.t,o.d,0)}for(let e=0;e<I;e++,m++){const o=Math.min(1.22,-.4*Math.log(Math.max(1e-4,1-t()*.96))),a=t()*Math.PI*2,r=o*Math.cos(a),u=o*Math.sin(a),v=z(t)*(.02+.018*o),p=l(.28),g=.18+.48*Math.exp(-o*2.2)+(t()-.5)*.22,x=.22+.74*t();R(m,r,u,v,p,g,x,0)}for(let e=0;e<b;e++,m++)if(e<36){const o=z(t)*.13,a=z(t)*.045,r=o*T-a*k,u=o*k+a*T,v=z(t)*.018,p=q(Math.hypot(r,u)/.26),g=.45+.45*(1-p),x=.76+.24*(1-p);R(m,r,u,v,g,x,.35+.35*p,1)}else{const o=e&1,a=Math.pow(t(),1.15),r=.25+.72*a,u=L+o*Math.PI+$*Math.log(r/.22),v=r*Math.cos(u)+z(t)*.03,p=r*Math.sin(u)+z(t)*.03,g=z(t)*.012,x=.26+.32*(1-a),w=.14+.18*(1-a);R(m,v,p,g,x,w,.4+.4*a,1)}for(;m<i;m++){const e=1.7*Math.sqrt(t()),o=t()*Math.PI*2,a=e*Math.cos(o),r=e*Math.sin(o),u=z(t)*.22,v=l(1),g=t()<.07+.26*Math.sqrt(v)?.85+.15*t():.05+.22*t();R(m,a,r,u,v,g,0,0)}for(let e=i-1;e>0;e--){const o=Math.floor(t()*(e+1));if(e===o)continue;for(let r=0;r<3;r++){const u=n[e*3+r];n[e*3+r]=n[o*3+r],n[o*3+r]=u}let a=f[e];f[e]=f[o],f[o]=a,a=y[e],y[e]=y[o],y[o]=a,a=S[e],S[e]=S[o],S[o]=a,a=A[e],A[e]=A[o],A[o]=a}const F=new yt;return F.setAttribute("position",new et(n,3)),F.setAttribute("aFlux",new et(f,1)),F.setAttribute("aTint",new et(y,1)),F.setAttribute("aDeep",new et(S,1)),F.setAttribute("aSoft",new et(A,1)),F}const lt=t=>t.toFixed(5),bt=`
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
    const vec3 AMBER = vec3(0.851, 0.557, 0.384); // --stage-amber #D98E62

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
          float fromRing = (d - uPulse.z * ${lt(W.speed)}) / ${lt(W.width)};
          float fade = 1.0 - uPulse.z / ${lt(W.life)};
          float ring = exp(-fromRing * fromRing) * fade * fade;
          float spot = exp(-d * d / ${lt(W.spot*W.spot)}) * exp(-uPulse.z / 0.2);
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
  `,Ct=`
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
  `;function zt(t){const i=(t%c.cyclePeriod+c.cyclePeriod)%c.cyclePeriod,n=ct(5.2,11.4,i),f=1-ct(17.6,22.8,i),y=n*f,S=ct(4.2,8.2,i),A=1-ct(8.2,12.6,i),Z=S*A,l=1+1.35*y+3.4*Z;return{zoom:y,rate:l}}function At(t){const i=t.querySelector(".contact-light-canvas");if(!i)return null;let n;try{n=new pt({canvas:i,alpha:!0,antialias:!1,powerPreference:"low-power"})}catch{return t.classList.add("canvas-failed"),null}const f=n.getContext();if(!f)return t.classList.add("canvas-failed"),null;const y=Math.min(window.devicePixelRatio,window.innerWidth<768?1.5:2);n.setPixelRatio(y),n.setClearColor(0,0);const S=new ht,A=new gt,Z=St(),l={uAngle:{value:c.restAngle},uTrail:{value:0},uZoom:{value:0},uCamDist:{value:c.distNear},uCamPos:{value:new tt},uCamRight:{value:new tt(1,0,0)},uCamUp:{value:new tt(0,1,0)},uCamFwd:{value:new tt(0,0,-1)},uFocalPx:{value:500},uScreenOffset:{value:new ft(0,0)},uViewport:{value:new ft(1,1)},uPixelRatio:{value:y},uMaxPoint:{value:f.getParameter(f.ALIASED_POINT_SIZE_RANGE)[1]},uLuminanceScale:{value:1},uPulse:{value:new tt(0,0,-1)},uOpacity:{value:0}},L=new xt({vertexShader:bt,fragmentShader:Ct,uniforms:l,transparent:!0,premultipliedAlpha:!0,blending:Mt,depthWrite:!1,depthTest:!1}),T=new wt(Z,L);T.frustumCulled=!1,S.add(T);const k=window.matchMedia("(prefers-reduced-motion: reduce)").matches,$=window.matchMedia("(pointer: coarse)").matches,R=window.matchMedia("(hover: hover) and (pointer: fine)");Z.setDrawRange(0,$?c.mobilePool:c.pool);let j=c.restAngle,_=1,O=0,B=0,I=!1,b=!1,m=0,E=-1,d=null,F=0,e=!1,o=!1,a=-1,r=1,u=1;function v(s){const M=c.distNear*Math.pow(c.distFar/c.distNear,s),C=c.incNear+(c.incFar-c.incNear)*s,P=c.rollNear+(c.rollFar-c.rollNear)*s,h=Math.sin(C),G=Math.cos(C),Q=Math.sin(P),V=Math.cos(P);l.uCamDist.value=M,l.uCamPos.value.set(0,-h*M,G*M),l.uCamFwd.value.set(0,h,-G),l.uCamRight.value.set(V,-Q*G,-Q*h),l.uCamUp.value.set(Q,V*G,V*h);const ut=r/u,U=q((ut-.72)/.58),mt=(.06+.16*U)*r,dt=(.02+.04*U)*u;l.uScreenOffset.value.set(mt,dt),l.uLuminanceScale.value=.68+.32*U;const vt=Math.min(u,r*1.1);l.uFocalPx.value=.5*vt/c.tanHalfY,l.uZoom.value=s}function p(){v(c.reducedZoom),l.uAngle.value=c.restAngle,l.uTrail.value=0,l.uOpacity.value=1,l.uPulse.value.z=-1,n.render(S,A)}function g(s,M){const C=Math.max(1,s),P=Math.max(1,M),h=l.uViewport.value;h.x===C&&h.y===P||(r=C,u=P,n.setSize(C,P,!1),h.set(C,P),v(k?c.reducedZoom:O),k&&p())}const x=new ResizeObserver(([s])=>{g(s.contentRect.width,s.contentRect.height)});x.observe(t),g(t.clientWidth,t.clientHeight);function w(s){if(F=requestAnimationFrame(w),$&&a>=0&&s-a<15)return;const M=a<0?0:Math.min(.05,(s-a)/1e3);a=s,m+=M,d&&!b&&performance.now()-d.t>=rt.holdMs&&(b=!0);const C=I||b;C||(B=(B+M)%c.cyclePeriod);let P,h;if(b)P=1,h=c.holdRate;else if(I)P=1,h=c.hoverRate;else{const U=zt(B);P=U.zoom,h=U.rate}const G=C?.85:P>O?1:1.15,Q=h>_?.5:.95;O+=(P-O)*(1-Math.exp(-M/G)),_+=(h-_)*(1-Math.exp(-M/Q)),j=(j+c.baseRate*_*M)%(Math.PI*2);let V=E>=0?m-E:-1;V>W.life&&(E=-1,V=-1),v(O),l.uAngle.value=j;const ut=1-.42*O;l.uTrail.value=c.baseRate*_*c.exposure*ut,l.uOpacity.value=Math.min(1,m/1.2),l.uPulse.value.z=V,n.render(S,A)}function X(){e||o||(e=!0,a=-1,F=requestAnimationFrame(w))}function D(){e&&(e=!1,cancelAnimationFrame(F),F=0)}k&&(o=!0,p());const Y=new IntersectionObserver(s=>{s.forEach(M=>M.isIntersecting?X():D())},{threshold:0});Y.observe(t);function H(){O>.65&&(B=13.5)}function at(s){s.pointerType==="mouse"&&R.matches&&(I=!0)}function K(){const s=I||b;I=!1,b=!1,d=null,s&&H()}function ot(s){!s.isPrimary||s.button!==0||(d={id:s.pointerId,x:s.clientX,y:s.clientY,t:performance.now()})}function nt(s){if(!(!d||s.pointerId!==d.id)&&Math.hypot(s.clientX-d.x,s.clientY-d.y)>rt.slop){const M=b;b=!1,d=null,M&&!I&&H()}}function st(s){if(!d||s.pointerId!==d.id)return;const M=Math.hypot(s.clientX-d.x,s.clientY-d.y)<=rt.slop,C=performance.now()-d.t,P=b;if(b=!1,M&&!P&&C<=rt.maxMs&&e){const h=t.getBoundingClientRect();l.uPulse.value.set(d.x-h.left-h.width/2,h.height/2-(d.y-h.top),0),E=m}else P&&!I&&H();d=null}function it(){const s=b;b=!1,d=null,s&&!I&&H()}function J(s){s.preventDefault(),D(),o=!0,t.classList.add("canvas-failed")}const N={passive:!0};return t.addEventListener("pointerenter",at,N),t.addEventListener("pointerleave",K,N),t.addEventListener("pointerdown",ot,N),t.addEventListener("pointermove",nt,N),t.addEventListener("pointerup",st,N),t.addEventListener("pointercancel",it,N),i.addEventListener("webglcontextlost",J),{cleanup(){D(),x.disconnect(),Y.disconnect(),t.removeEventListener("pointerenter",at),t.removeEventListener("pointerleave",K),t.removeEventListener("pointerdown",ot),t.removeEventListener("pointermove",nt),t.removeEventListener("pointerup",st),t.removeEventListener("pointercancel",it),i.removeEventListener("webglcontextlost",J),n.dispose(),L.dispose(),Z.dispose()}}}function Rt(t){const i=t.parentElement,n=document.querySelector("[data-night-tail]");if(!i||!n)return;const f=()=>{const y=n.getBoundingClientRect().bottom-i.getBoundingClientRect().bottom;t.style.setProperty("--night-tail",`${Math.max(0,Math.floor(y))}px`)};new ResizeObserver(f).observe(n),f()}document.querySelectorAll(".contact-light").forEach(t=>{Rt(t);let i=!1;const n=()=>{if(!i){i=!0;try{At(t)}catch{t.classList.add("canvas-failed")}}};if(!("IntersectionObserver"in window)){n();return}const f=new IntersectionObserver(y=>{y.some(S=>S.isIntersecting)&&(n(),f.disconnect())},{rootMargin:"200px 0px"});f.observe(t)});

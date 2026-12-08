import{c as je,b as Qe}from"./rawWebgl.dDKdxola.js";import{S as I,D as W,H as D,b as He,r as Xe,a as Ge,s as te,t as $e,B as Je,L as Ke}from"./heroOptics.CWAy6Ew0.js";const Ze=`
    attribute vec2 position;
    attribute vec2 uv;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `,et=`
  precision highp float;

  const int SPEC_N = ${I};
  const int DET_N = ${W};

  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uOpacity;
  uniform float uWell;
  uniform float uResidual;
  uniform float uLocal;
  uniform vec2 uProbe;
  uniform vec3 uPulse;

  // Prism geometry (p-space: x in [0, aspect], y in [0, 1])
  uniform vec2 uPrismCenter;
  uniform float uPrismRadius;
  uniform vec2 uV0;
  uniform vec2 uV1;
  uniform vec2 uV2;

  // Incident collimated white beam & primary Fresnel reflection
  uniform vec2 uBeamStart;
  uniform vec2 uEntry;
  uniform vec2 uFresnelDir;
  uniform float uFresnelR;

  // 20 Snell-traced spectral rays
  // uSpecExit[i]  = (exitX, exitY, dirX, dirY)
  // uSpecMeta[i]  = (maxDist, transmittance, bouncePower, nm)
  // uSpecBounce[i]= (bounceX, bounceY, bounceDirX, bounceDirY)
  // uSpecCol[i]   = (r, g, b, _)
  uniform vec4 uSpecExit[SPEC_N];
  uniform vec4 uSpecMeta[SPEC_N];
  uniform vec4 uSpecBounce[SPEC_N];
  uniform vec4 uSpecCol[SPEC_N];

  // Right vertical optical rail & 4 physical detector housings
  // uDetSlot[k] = (apertureX, centerY, width, height)
  uniform float uRailX;
  uniform vec4 uDetSlot[DET_N];
  uniform vec4 uDetPower;
  // uBand = (targetNm, highlightStrength)
  uniform vec2 uBand;
  uniform float uHoverPrism;

  varying vec2 vUv;

  const vec3 STAGE = vec3(0.0, 0.0, 0.0); // --stage-bg #000000
  const vec3 LAB_METAL = vec3(0.024, 0.029, 0.038);
  const vec3 BEAM_WHITE = vec3(0.97, 0.96, 0.93);
  const vec3 BEAM_WARM = vec3(1.00, 0.91, 0.78);

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  // Exact signed distance to a 2D triangle (negative inside).
  float sdTriangle(vec2 p, vec2 a, vec2 b, vec2 c) {
    vec2 e0 = b - a, e1 = c - b, e2 = a - c;
    vec2 v0 = p - a, v1 = p - b, v2 = p - c;
    vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
    vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
    vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
    float s = sign(e0.x * e2.y - e0.y * e2.x);
    vec2 d = min(
      min(
        vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)),
        vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))
      ),
      vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x))
    );
    return -sqrt(d.x) * sign(d.y);
  }

  float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h);
  }

  float sdBox(vec2 p, vec2 b) {
    vec2 d = abs(p) - b;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  }

  // Airy spot [2 J1(x)/x]^2 for the optical focus at the prism entry face
  float airyPattern(float x) {
    x = abs(x);
    if (x < 1e-3) return 1.0;
    float j1;
    if (x < 8.0) {
      float y = x * x;
      float n = x * (72362614232.0 + y * (-7895059235.0 + y * (242396853.1
              + y * (-2972611.439 + y * (15704.4826 + y * -30.16036606)))));
      float d = 144725228442.0 + y * (2300535178.0 + y * (18583304.74
              + y * (99447.43394 + y * (376.9991397 + y))));
      j1 = n / d;
    } else {
      j1 = sqrt(0.63662 / x) * cos(x - 2.35619);
    }
    float a = 2.0 * j1 / x;
    return a * a;
  }

  float speckle(vec2 q, float t) {
    vec2 acc = vec2(0.0);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float a = fi * 2.39996 + 0.35 * sin(t * 0.6 + fi * 1.3);
      vec2 k = vec2(cos(a), sin(a)) * (190.0 + 42.0 * fi);
      float ph = dot(k, q) + t * (1.8 + 0.45 * fi) + fi * 1.7;
      acc += vec2(cos(ph), sin(ph));
    }
    return dot(acc, acc) / 6.0;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2(uv.x * aspect, uv.y);
    float pxSize = 1.0 / max(uResolution.y, 1.0);
    float t = uTime;
    float res = uResidual;
    float S = exp(-pow(1.45 * res, 2.0)); // Strehl ratio (1 = locked)

    // Caption protection well on left side: covers the full left hero card
    // cleanly so the incident laser emerges crisply right as it clears the copy.
    float wellEdge = max(0.46, (uPrismCenter.x / aspect) - 0.055);
    float well = uWell
      * (1.0 - smoothstep(wellEdge - 0.06, wellEdge + 0.025, uv.x))
      * smoothstep(0.10, 0.22, uv.y)
      * (1.0 - smoothstep(0.76, 0.88, uv.y));

    // Local wavefront disturbance (pointer crossing beam + click pulse)
    vec2 dp = p - uProbe;
    float loc = uLocal * exp(-dot(dp, dp) / (2.0 * 0.075 * 0.075));
    float ring = 0.0;
    vec2 ringDir = vec2(0.0);
    if (uPulse.z >= 0.0) {
      vec2 dq = p - uPulse.xy;
      float age = uPulse.z;
      float rw = 0.012 + age * 0.026;
      float rx = (length(dq) - age * 0.78) / rw;
      ring = exp(-rx * rx) * exp(-age * 2.1);
      ringDir = normalize(dq + 1e-4);
    }
    loc = clamp(loc + ring * 0.7, 0.0, 1.0);

    // ── 1. Geometry SDFs: Prism, Optical Rail, 3 Detectors ──
    float sdTri = sdTriangle(p, uV0, uV1, uV2);
    float inPrism = 1.0 - smoothstep(-pxSize * 0.8, pxSize * 0.8, sdTri);
    vec2 pc = p - uPrismCenter;

    // Vertical anodized optical rail bar (spans slightly past top & bottom detectors)
    float railTop = uDetSlot[0].y + uDetSlot[0].w * 1.15;
    float railBot = uDetSlot[DET_N - 1].y - uDetSlot[DET_N - 1].w * 1.15;
    vec2 railCenter = vec2(uRailX + 0.015, 0.5 * (railTop + railBot));
    vec2 railHalf = vec2(0.0085, 0.5 * (railTop - railBot));
    float sdRail = sdBox(p - railCenter, railHalf);
    float inRail = 1.0 - smoothstep(-pxSize, pxSize, sdRail);

    // 4 compact physical photodiode detector heads mounted on the rail
    // (labels beside them stay clean flat typography on the breadboard)
    float headW = max(0.020, 12.0 * pxSize);
    float sdDetMin = 10.0;
    float detFrontMask = 0.0;
    vec3 detSlitGlow = vec3(0.0);
    for (int k = 0; k < DET_N; k++) {
      vec4 ds = uDetSlot[k]; // (apertureX, centerY, width, height)
      vec2 dc = vec2(ds.x + headW * 0.5, ds.y);
      vec2 dh = vec2(headW * 0.5, ds.w * 0.39);
      float sdD = sdBox(p - dc, dh) - 0.002;
      sdDetMin = min(sdDetMin, sdD);
      // Front quartz entrance slit region on the left edge of each detector
      float slitX = abs(p.x - ds.x);
      float slitY = abs(p.y - ds.y);
      float slit = exp(-pow(slitX / 0.0035, 2.0)) * smoothstep(ds.w * 0.34, ds.w * 0.16, slitY);
      float power = (k == 0) ? uDetPower.x : ((k == 1) ? uDetPower.y : ((k == 2) ? uDetPower.z : uDetPower.w));
      detFrontMask = max(detFrontMask, slit * (0.25 + 0.75 * power));
    }
    float inDet = 1.0 - smoothstep(-pxSize, pxSize, sdDetMin);

    // ── 2. Collimated White Supercontinuum Beam & Fresnel Reflection ──
    vec3 beamLight = vec3(0.0);
    vec3 tableLight = vec3(0.0);
    vec2 lightDirAcc = vec2(0.0);

    {
      vec2 ab = uEntry - uBeamStart;
      float len = max(length(ab), 1e-4);
      vec2 dir = ab / len;
      float s = dot(p - uBeamStart, dir) / len;
      float d = dot(p - uBeamStart, vec2(-dir.y, dir.x));

      if (s > -0.02 && s < 1.015 && abs(d) < 0.24) {
        float k = clamp(s, 0.0, 1.0);
        float screen = noise(vec2(s * 5.0 - t * 0.28, 1.7)) * 0.65
                     + noise(vec2(s * 11.0 - t * 0.52, 9.3)) * 0.35 - 0.5;
        float wander = screen * (0.0012 + 0.022 * res) * pow(k, 1.6);
        wander += (noise(vec2(s * 24.0 - t * 2.8, 3.0)) - 0.5) * 0.032 * loc;
        float e = d - wander;

        // Tight collimated Gaussian beam core + realistic volumetric lab-haze sheath
        float wCore = 0.0020 * (1.0 + 0.9 * loc + 0.5 * res);
        float core = exp(-(e * e) / (2.0 * wCore * wCore));
        float sheath = exp(-abs(e) / (wCore * 4.2)) * 0.16;
        float haze = exp(-abs(e) / 0.032) * 0.032;

        // Subtle real-lab laser coherence shimmer (whisper-fine at rest, sharper under turbulence)
        float microBreath = 0.985 + 0.015 * sin(t * 1.15 - s * 5.0);
        float scint = mix(
          (0.96 + 0.05 * noise(vec2(s * 14.0 - t * 0.55, 2.0))) * microBreath,
          0.55 + 0.90 * noise(vec2(s * 28.0 - t * 5.0, 4.0)),
          clamp(loc + res * 0.6, 0.0, 1.0)
        );
        float span = smoothstep(-0.02, 0.04, s) * (1.0 - smoothstep(0.992, 1.006, s));
        float entryBoost = 0.72 + 0.38 * smoothstep(0.35, 1.0, k);
        vec3 col = mix(BEAM_WHITE, BEAM_WARM, 0.25 * k);
        vec3 contrib = col * (core * 1.15 + sheath + haze) * scint * span * entryBoost;
        // Attenuate strongly behind left copy card so hero typography stays razor legible
        contrib *= (1.0 - 0.89 * well);
        beamLight += contrib;

        // Metallic anodized table scatter directly beneath the beam
        float floorSpill = exp(-abs(e) / 0.055) * 0.12 * span * (1.0 - 0.86 * well);
        tableLight += col * floorSpill;
        lightDirAcc += vec2(-dir.y, dir.x) * (-sign(e)) * floorSpill * 2.0;
      }
    }

    // Primary Fresnel surface reflection ray off entry face (signature ray-traced detail!)
    {
      vec2 q = p - uEntry;
      float s = dot(q, uFresnelDir);
      float d = dot(q, vec2(-uFresnelDir.y, uFresnelDir.x));
      if (s > -0.004 && s < 1.2 && abs(d) < 0.12) {
        float w = 0.0019 + max(s, 0.0) * 0.0045;
        float core = exp(-(d * d) / (2.0 * w * w));
        float halo = exp(-abs(d) / (w * 4.5)) * 0.18;
        float emerge = smoothstep(-0.002, 0.008, s);
        float falloff = exp(-max(s, 0.0) * 1.95);
        float fresnelGain = clamp(uFresnelR * 2.4, 0.10, 0.30);
        vec3 rCol = BEAM_WHITE * (core * 0.68 + halo) * emerge * falloff * fresnelGain * (1.0 - 0.75 * well);
        beamLight += rCol;
        float rSpill = exp(-abs(d) / 0.036) * 0.032 * emerge * falloff * fresnelGain;
        tableLight += BEAM_WHITE * rSpill;
      }
    }

    // ── 3. 20-Ray Snell-Traced Internal Cone & Dispersed Spectral Fan ──
    vec3 internalLight = vec3(0.0);
    vec3 fanLight = vec3(0.0);
    vec3 fanTable = vec3(0.0);
    vec3 tirLight = vec3(0.0);

    float fanBreath = 0.988 + 0.012 * noise(vec2(length(p - uEntry) * 5.5 - t * 0.42, 1.9));
    float scintFan = mix(
      fanBreath,
      0.65 + 0.7 * noise(vec2(length(p - uEntry) * 9.0 - t * 3.0, 5.1)),
      clamp(res * 0.75 + loc * 0.55, 0.0, 1.0)
    );

    for (int i = 0; i < SPEC_N; i++) {
      vec4 ex = uSpecExit[i];     // exitX, exitY, dirX, dirY
      vec4 meta = uSpecMeta[i];   // maxDist, transmittance, bouncePower, nm
      vec4 bnc = uSpecBounce[i];  // bounceX, bounceY, bounceDirX, bounceDirY
      vec3 sc = uSpecCol[i].rgb;

      // Active detector channel emphasis (gentle, physical — never kills other colors)
      float bandMatch = exp(-pow((meta.w - uBand.x) / 30.0, 2.0));
      float bandGain = mix(1.0, 0.42 + 0.92 * bandMatch, uBand.y);

      // (a) Internal refracted ray inside the flint glass (uEntry -> exitPt)
      if (inPrism > 0.01) {
        vec2 ePt = ex.xy;
        vec2 seg = ePt - uEntry;
        float segLen = max(length(seg), 1e-4);
        vec2 sDir = seg / segLen;
        float along = dot(p - uEntry, sDir);
        float perp = abs(dot(p - uEntry, vec2(-sDir.y, sDir.x)));
        if (along > -0.004 && along < segLen + 0.004 && perp < 0.03) {
          float wIn = 0.0022 + max(along, 0.0) * 0.022;
          float gIn = exp(-(perp * perp) / (2.0 * wIn * wIn));
          float spanIn = smoothstep(-0.003, 0.004, along) * (1.0 - smoothstep(segLen - 0.003, segLen + 0.004, along));
          internalLight += sc * gIn * spanIn * 0.125 * bandGain;
        }
      }

      // (b) Secondary internal reflection off exit face (subtle normally, bright on TIR!)
      if (meta.z > 0.02) {
        float dSeg = sdSegment(p, ex.xy, bnc.xy);
        if (inPrism > 0.01 && dSeg < 0.025) {
          float gB = exp(-(dSeg * dSeg) / (2.0 * 0.0028 * 0.0028));
          internalLight += sc * gB * meta.z * 0.22 * bandGain;
        }
        // Exited TIR / internal bounce ray below prism base
        if (meta.z > 0.25) {
          vec2 qb = p - bnc.xy;
          float sb = dot(qb, bnc.zw);
          float db = abs(dot(qb, vec2(-bnc.w, bnc.z)));
          if (sb > -0.003 && sb < 0.7 && db < 0.08) {
            float wb = 0.0035 + max(sb, 0.0) * 0.028;
            float gb = exp(-(db * db) / (2.0 * wb * wb));
            float eb = smoothstep(-0.002, 0.012, sb) * exp(-max(sb, 0.0) * 2.2);
            tirLight += sc * gb * eb * meta.z * 0.20;
          }
        }
      }

      // (c) Primary refracted exit ray (exitPt along dir, physically occluded at maxDist!)
      if (meta.y > 0.005) {
        vec2 q = p - ex.xy;
        float s = dot(q, ex.zw);
        if (s > -0.004 && s < meta.x + 0.035) {
          float d = dot(q, vec2(-ex.w, ex.z));
          float ad = abs(d);
          // Smooth angular expansion eliminates any striping between the 20 traced wavelengths
          float w = 0.0034 + max(s, 0.0) * 0.0235;
          if (ad < w * 4.5 + 0.04) {
            float core = exp(-(d * d) / (2.0 * w * w));
            float haze = exp(-ad / (w * 2.8)) * 0.09;
            float emerge = smoothstep(-0.002, 0.009, s);
            // Crisp physical occlusion at detector housing / vertical optical rail!
            float occ = 1.0 - smoothstep(meta.x - 0.003, meta.x + 0.0035, s);
            // Inverse-spread energy conservation (scaled for 24 spectral rays)
            float energy = 0.122 / (1.0 + max(s, 0.0) * 3.15);
            vec3 rayVal = sc * (core + haze) * emerge * occ * energy * meta.y * bandGain;
            fanLight += rayVal;

            // Physical table caustic reflection right underneath the beam
            float caustW = 0.016 + max(s, 0.0) * 0.055;
            float caust = exp(-(d * d) / (2.0 * caustW * caustW)) * emerge * occ * 0.027 * meta.y * bandGain;
            fanTable += sc * caust;
            lightDirAcc += vec2(-ex.w, ex.z) * (-sign(d)) * caust * 1.4;

            // Aperture scatter glow right where the ray terminates on the rail/detector front face!
            if (meta.x < 1.8) {
              float dHit = length(p - (ex.xy + ex.zw * meta.x));
              if (dHit < 0.045) {
                float spot = exp(-(dHit * dHit) / (2.0 * 0.0065 * 0.0065)) * 0.20
                           + exp(-dHit / 0.018) * 0.045;
                detSlitGlow += sc * spot * meta.y * bandGain;
              }
            }
          }
        }
      }
    }

    fanLight *= scintFan * mix(0.65, 1.0, S);
    beamLight += tirLight;

    // ── 4. Physical Breadboard (Dark Brushed Anodized Aluminum + Chamfered M6 Holes) ──
    vec2 px = uv * uResolution;
    vec2 hazeOff = vec2(
      noise(p * 18.0 + vec2(t * 1.7, 0.0)) - 0.5,
      noise(p * 18.0 + vec2(40.0, -t * 1.5)) - 0.5
    ) * 10.0 * loc + ringDir * ring * 6.0;

    // M6 tapped hole grid on 34px pitch, registered to prism mount center
    float pitch = 34.0;
    vec2 gridOrigin = vec2(uPrismCenter.x / aspect, uPrismCenter.y) * uResolution;
    vec2 g = (fract((px + hazeOff - gridOrigin) / pitch + 0.5) - 0.5) * pitch;
    float rHole = length(g);
    float bore = 1.0 - smoothstep(1.35, 2.05, rHole);
    float chamfer = smoothstep(1.55, 2.25, rHole) * (1.0 - smoothstep(2.65, 3.45, rHole));
    vec2 holeNorm = g / max(rHole, 1e-4);

    // Subtle horizontal brushed-aluminum anisotropic grain
    float brush = (noise(vec2(px.x * 0.035, px.y * 0.72)) - 0.5) * 0.014
                + (noise(vec2(px.x * 0.14, px.y * 1.9)) - 0.5) * 0.008;

    // Entry hotspot ambient illumination for the breadboard & stage
    vec2 qEntry = p - uEntry;
    float rEntry = length(qEntry);
    vec3 entrySpill = BEAM_WARM * exp(-rEntry / 0.16) * 0.095 * mix(0.6, 1.0, S);
    lightDirAcc += normalize(-qEntry + 1e-4) * exp(-rEntry / 0.18) * 0.65;

    vec3 totalTableLight = tableLight + fanTable + entrySpill;
    vec2 mainLightDir = normalize(lightDirAcc + vec2(-0.6, 0.5) * 0.05);

    // Breadboard base color with brushed sheen & specular reflection of beams
    vec3 surface = mix(STAGE, LAB_METAL + vec3(brush), 0.72 * (1.0 - 0.55 * well));
    // Soft ambient shadow cast behind the optical rail and detectors
    float behindRail = smoothstep(uRailX + 0.012, uRailX + 0.035, p.x)
                     * smoothstep(railBot - 0.04, railBot + 0.02, p.y)
                     * (1.0 - smoothstep(railTop - 0.02, railTop + 0.04, p.y));
    float tableSpec = (0.72 + 12.0 * abs(brush)) * (1.0 - 0.65 * behindRail);
    surface += totalTableLight * tableSpec * (1.0 - 0.85 * bore);

    // Chamfered M6 tapped hole rim catches directional colored specular light!
    float rimFacing = max(0.0, dot(holeNorm, mainLightDir));
    float ambientRim = 0.028 * (1.0 - 0.55 * well);
    vec3 holeBevel = vec3(0.62, 0.66, 0.72) * (ambientRim + 0.12 * ring)
                   + totalTableLight * (0.45 + 1.85 * pow(rimFacing, 2.0));
    surface = mix(surface, vec3(0.022, 0.025, 0.031), bore * 0.88);
    surface += holeBevel * chamfer * (1.0 - inPrism) * (1.0 - inRail) * (1.0 - inDet);

    // ── 5. Thick Optical Flint-Glass Prism Body & Chamfered Bevels ──
    // Soft ambient contact shadow directly under the glass prism on the breadboard
    float prismShadow = exp(-max(0.0, sdTri) / 0.013) * 0.42 * (1.0 - inPrism);
    surface *= (1.0 - prismShadow);

    if (inPrism > 0.001) {
      // Optical glass absorption tint (deeper toward center, clearer chamfered rim)
      float edgeDist = abs(sdTri);
      float glassDepth = smoothstep(0.0, uPrismRadius * 0.42, edgeDist);
      vec3 glassBody = mix(vec3(0.11, 0.13, 0.16), vec3(0.065, 0.078, 0.098), glassDepth);
      // Subtle specular reflection across the top polished glass facet
      float topSheen = smoothstep(0.08, -0.08, dot(pc, vec2(0.55, -0.83))) * 0.045;
      // Internal caustic glow from the refracted cone & internal reflections
      vec3 glassCol = glassBody + vec3(topSheen) + internalLight * 1.35 + totalTableLight * 0.35;
      // Crisp double-bevel glass edge reflection
      float innerBevel = exp(-edgeDist / 0.0022) * (0.48 + 0.25 * uHoverPrism);
      float outerRim = exp(-edgeDist / 0.00095) * 0.42;
      vec3 rimTint = mix(vec3(0.76, 0.83, 0.92), vec3(0.98, 0.94, 0.86), exp(-rEntry / 0.055));
      glassCol += rimTint * (innerBevel + outerRim);
      surface = mix(surface, glassCol, inPrism * 0.92);
    }

    // Crisp outer glass edge catch-light (anti-aliased perimeter)
    float glassEdge = exp(-abs(sdTri) / max(pxSize * 1.35, 0.0011)) * (0.34 + 0.16 * uHoverPrism);
    surface += vec3(0.78, 0.85, 0.94) * glassEdge;

    // ── 7. Vertical Optical Rail & Detector Bevel Highlights ──
    if (inRail > 0.001) {
      float tSlot = 1.0 - smoothstep(0.0016, 0.0032, abs(p.x - railCenter.x));
      float railEdge = exp(-abs(p.x - (railCenter.x - railHalf.x)) / 0.0018);
      vec3 railCol = vec3(0.042, 0.047, 0.056) * (1.0 - 0.55 * tSlot)
                   + vec3(0.28, 0.31, 0.36) * railEdge * 0.35
                   + fanTable * 1.8 * railEdge;
      surface = mix(surface, railCol, inRail * 0.94);
    }

    // Compact anodized photodiode sensor heads on the rail + soft contact shadow
    float detShadow = exp(-max(0.0, sdDetMin) / 0.010) * 0.42 * (1.0 - inDet);
    surface *= (1.0 - detShadow);
    if (inDet > 0.001) {
      float detRim = exp(-abs(sdDetMin) / max(pxSize * 1.4, 0.0012)) * 0.24;
      vec3 headCol = vec3(0.055, 0.061, 0.073) + vec3(0.32, 0.36, 0.42) * detRim;
      surface = mix(surface, headCol, inDet * 0.94);
    }

    // ── 8. Entry Face Optical Focal Spot (Airy Glint + Turbulence Speckle) ──
    vec3 focalGlow = vec3(0.0);
    float airy = airyPattern(rEntry * 390.0);
    float spotCore = exp(-(rEntry * rEntry) / (2.0 * 0.0036 * 0.0036)) * 1.35;
    float spotBloom = exp(-rEntry / 0.022) * 0.32 + exp(-rEntry / 0.095) * 0.045;
    focalGlow += BEAM_WARM * spotBloom * mix(0.6, 1.0, S)
               + vec3(1.0, 0.97, 0.92) * (spotCore + airy * 2.2) * S;

    float R0 = 0.008 + 0.055 * res;
    float env = exp(-(rEntry * rEntry) / (2.0 * R0 * R0));
    if (res > 0.005 && env > 0.003) {
      focalGlow += BEAM_WARM * env * speckle(qEntry, t) * (1.0 - S) * 0.95 * (0.018 / R0);
    }

    // ── 9. Composite & Filmic Tonemap ──
    vec3 light = beamLight + fanLight * 1.12 + focalGlow + detSlitGlow * (0.45 + 0.95 * detFrontMask);
    light += vec3(0.78, 0.84, 0.90) * ring * 0.085;

    // Gentle frame edge fade so the stage integrates into --stage-bg seamlessly
    float vFade = smoothstep(0.0, 0.045, uv.y) * smoothstep(1.0, 0.955, uv.y);
    float vig = 1.0 - 0.28 * smoothstep(0.62, 1.45, length((uv - vec2(uPrismCenter.x / aspect, uPrismCenter.y)) * vec2(aspect, 1.0)));
    light *= vFade * vig;

    // Physical exposure curve (preserves chromatic saturation while blooming highlights cleanly)
    vec3 col = surface + (1.0 - exp(-light * 1.18)) * (1.0 - surface * 0.82);
    // Subtle edge blend back to exact --stage-bg
    float edgeBlend = smoothstep(0.0, 0.03, uv.y) * smoothstep(1.0, 0.97, uv.y);
    col = mix(STAGE, col, edgeBlend);
    // 8-bit dither to prevent banding on dark anodized aluminum
    col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

    gl_FragColor = vec4(col, uOpacity);
  }
`,Oe=(r,v,t)=>{const g=Math.min(1,Math.max(0,(t-r)/(v-r)));return g*g*(3-2*g)};function tt(r,v,t,g,Y,R){const x=Y-t,b=R-g,y=x*x+b*b;if(y<1e-8)return Math.hypot(r-t,v-g);const w=Math.min(1,Math.max(0,((r-t)*x+(v-g)*b)/y));return Math.hypot(r-t-x*w,v-g-b*w)}function at(r){const v=r.querySelector(".hero-prism-canvas");if(!v)return null;let t;try{t=je(v,Ze,et,{alpha:!0,antialias:!1,premultipliedAlpha:!1,powerPreference:"low-power",blend:"normal"})}catch{return r.classList.add("canvas-failed"),null}const g=window.innerWidth<768?1.5:2;t.setPixelRatio(Math.min(window.devicePixelRatio||1,g));const Y=Qe(t.gl,t.program),R=new Float32Array(I*4),x=new Float32Array(I*4),b=new Float32Array(I*4),y=new Float32Array(I*4),w=new Float32Array(W*4);let N=D.spectrum.bandNm[1],me=0,he=0;t.u1f("uTime",0),t.u2f("uResolution",1,1),t.u1f("uOpacity",0),t.u1f("uWell",1),t.u1f("uResidual",0),t.u1f("uLocal",0),t.u2f("uProbe",-9,-9),t.u3f("uPulse",0,0,-1),t.u2f("uPrismCenter",.9,.62),t.u1f("uPrismRadius",D.prism.radius),t.u2f("uFresnelDir",-.3,.95),t.u1f("uFresnelR",.06),t.u1f("uRailX",1.3),t.u4f("uDetPower",.8,.8,.8,.8),t.u2f("uBand",N,0),t.u1f("uHoverPrism",0);const ve=()=>{t.clear(),t.gl.drawArrays(t.gl.TRIANGLE_STRIP,0,4)},A=window.matchMedia("(prefers-reduced-motion: reduce)").matches,Ye=window.matchMedia("(pointer: coarse)").matches,u=r.closest("[data-prism-surface]")??r,V=r.closest(".hero-stage")??r,Ve=performance.now();let S=0,q=!1,_=!1,ge=!1,U=0,p=0,m=1.6,n=He(1440,900,!1),B=Xe(n,m),j=[0,0,0,0],F=0,Q=0,H=0,ae=0,oe=0,$=-1,E=0,L=0,re=0,ie=0,ne=0,le=0,xe=1,C=null,X=null,z=0,se=0,J=0,M=!1,K=-1,be=0,ye=0,Z=0,we="radial",T={x:0,y:0,t:-1},Se=0,Ee=NaN,G=[NaN,NaN,NaN,NaN],ce={x:.85,y:.62},ue={x:0,y:.25};function Me(a){ge=a,r.classList.toggle("is-live",a),r.dispatchEvent(new CustomEvent(Ke,{bubbles:!0,detail:a}))}function fe(a){const e=$e(n,m,E,ae,oe,B);ce=e.entry,ue=e.beamStart,t.u2f("uPrismCenter",e.centerX,e.centerY),t.u1f("uPrismRadius",n.prismRadius),t.u2f("uV0",e.verts[0].x,e.verts[0].y),t.u2f("uV1",e.verts[1].x,e.verts[1].y),t.u2f("uV2",e.verts[2].x,e.verts[2].y),t.u2f("uBeamStart",e.beamStart.x,e.beamStart.y),t.u2f("uEntry",e.entry.x,e.entry.y),t.u2f("uFresnelDir",e.fresnelDir.x,e.fresnelDir.y),t.u1f("uFresnelR",e.fresnelR),t.u1f("uRailX",n.railX);for(let d=0;d<W;d++){const i=B[d],o=d*4;w[o]=i.x,w[o+1]=i.y,w[o+2]=i.w,w[o+3]=i.h}t.u4fv("uDetSlot[0]",w);const l=Math.exp(-((1.45*a)**2)),s=e.detectorPower[0]*(.65+.35*l),c=e.detectorPower[1]*(.65+.35*l),f=e.detectorPower[2]*(.65+.35*l),h=e.detectorPower[3]*(.65+.35*l);t.u4f("uDetPower",s,c,f,h);for(let d=0;d<I;d++){const i=e.rays[d],o=d*4;R[o]=i.exitX,R[o+1]=i.exitY,R[o+2]=i.dirX,R[o+3]=i.dirY,x[o]=i.maxDist,x[o+1]=i.transmittance,x[o+2]=i.bouncePower,x[o+3]=i.nm,b[o]=i.bounceX,b[o+1]=i.bounceY,b[o+2]=i.bounceDirX,b[o+3]=i.bounceDirY,y[o]=i.r,y[o+1]=i.g,y[o+2]=i.b,y[o+3]=i.tir?1:0}t.u4fv("uSpecExit[0]",R),t.u4fv("uSpecMeta[0]",x),t.u4fv("uSpecBounce[0]",b),t.u4fv("uSpecCol[0]",y);const k=Math.abs(s-G[0])>.004||Math.abs(c-G[1])>.004||Math.abs(f-G[2])>.004||Math.abs(h-G[3])>.004;(Math.abs(E-Ee)>4e-4||k||p-Se>.25)&&(Ee=E,G=[s,c,f,h],Se=p,r.dispatchEvent(new CustomEvent(Je,{bubbles:!0,detail:{tilt:{x:ae,y:oe},spread:1,swing:0,rotation:E,incidenceDeg:e.incidenceRad*180/Math.PI,detectorPower:[s,c,f,h],detectorPeakNm:e.detectorPeakNm,dragging:M}})))}function de(){t.u1f("uOpacity",1),t.u1f("uTime",3),t.u1f("uResidual",0),fe(0),ve()}function pe(){const a=Math.min(1,Math.max(0,window.scrollY/xe));Math.abs(a-le)>.002&&(C=null),le=a}function Pe(){const a=r.getBoundingClientRect(),e=Math.max(1,a.width),l=Math.max(1,a.height);m=e/l,xe=Math.max(1,a.bottom+window.scrollY),t.setSize(e,l),t.u2f("uResolution",e,l);const s=Number(getComputedStyle(r).getPropertyValue("--prism-well").trim()||1),c=Number.isFinite(s)?s:1;t.u1f("uWell",c),n=He(e,l,c<.5),B=Xe(n,m),j=[te(n,m,B[0]),te(n,m,B[1]),te(n,m,B[2]),te(n,m,B[3])],pe(),fe(0),_&&de()}const De=new ResizeObserver(()=>Pe());De.observe(r),Pe();function Re(a){const e=r.getBoundingClientRect();return{x:(a.clientX-e.left)/Math.max(1,e.height),y:1-(a.clientY-e.top)/Math.max(1,e.height)}}function Be(a,e){const l=n.focal.x*m,s=n.focal.y;return Math.hypot(a-l,e-s)<=n.prismRadius*1.2}function Le(a){if(S=requestAnimationFrame(Le),Ye&&a-U<15)return;const e=Math.min(.1,Math.max(.001,(a-U)/1e3));if(U=a,p=(a-Ve)/1e3,t.u1f("uTime",p),t.u1f("uOpacity",A?1:Math.min(1,p/1.1)),!A){F=Math.min(1,F+Q*D.loop.drive*e),F*=Math.exp(-e/D.loop.tau),Q*=Math.exp(-e/.06),H*=Math.exp(-e/.36);const l=1-Oe(.25,1.55,p),s=Math.max(F,l*.65),c=D.loop.tiltAmp*s;ae=c*(.62*Math.sin(p*2.5+.4)+.38*Math.sin(p*5.2+1.9)),oe=c*(.58*Math.sin(p*3+2.1)+.42*Math.sin(p*4.5+.7)),ne+=(le-ne)*(1-Math.exp(-e/.09)),re+=(ie-re)*(1-Math.exp(-e/.24));const f=ne*(10.5*Math.PI/180);M||(X!==null?L=j[X]:C!==null?L=C:L=Fe(f+re));const h=M?.032:X!==null?.13:.12;E+=(L-E)*(1-Math.exp(-e/h)),z+=((X!==null?1:0)-z)*(1-Math.exp(-e/.11)),t.u2f("uBand",N,z),se+=(J-se)*(1-Math.exp(-e/.12)),t.u1f("uHoverPrism",se);let P=$>=0?p-$:-1;P>2&&($=-1,P=-1),t.u1f("uResidual",s),t.u1f("uLocal",H),t.u3f("uPulse",me,he,P),fe(s)}ve(),ge||Me(!0),A&&p>.1&&(de(),cancelAnimationFrame(S),S=0,q=!1,_=!0)}function Ce(){q||_||(q=!0,U=performance.now(),S=requestAnimationFrame(Le))}function Te(){q&&(q=!1,cancelAnimationFrame(S),S=0)}Ce();const Ae=new IntersectionObserver(a=>{a.forEach(e=>{e.isIntersecting?Ce():Te()})},{threshold:0});Ae.observe(r);function Fe(a){const e=D.prism.maxRotation;return Math.max(-e,Math.min(e,a))}function Ue(a){const e=1.6*Math.PI/180,l=[0,...j];let s=a;for(const c of l){const f=a-c;if(Math.abs(f)<e){const h=f/e,k=(1-h*h)**2;s=a-f*.42*k;break}}return Fe(s)}function ze(a){if(A)return;const e=Re(a);if(M&&a.pointerId===K){const d=n.focal.x*m,i=n.focal.y;let o=Z;if(we==="radial"){let O=Math.atan2(e.y-i,e.x-d)-be;O>Math.PI&&(O-=2*Math.PI),O<-Math.PI&&(O+=2*Math.PI),o=Z+O*.85}else o=Z+(e.y-ye)*1.1;L=Ue(o),C=L;return}if(a.pointerType==="touch")return;const l=Be(e.x,e.y);J=l?1:0,V.classList.toggle("is-prism-hover",l);const s=n.focal.x*m,c=n.focal.y,f=n.isStacked?1:Oe(s-n.mountRadius*2.1,s-n.mountRadius*.3,e.x),h=Math.max(-1,Math.min(1,(e.y-c)/.38)),k=2.2*Math.PI/180;ie=-h*k*f;const P=a.timeStamp/1e3;if(T.t>=0&&P-T.t<.2){const d=Math.min(7,Math.hypot(e.x-T.x,e.y-T.y)/Math.max(.004166666666666667,P-T.t)),i=tt(e.x,e.y,ue.x,ue.y,ce.x,ce.y),o=Math.exp(-((i/D.loop.reach)**2));Q=Math.max(Q,d*o*(l?.2:1)),H=Math.max(H,Math.min(1,d*.28*o))}t.u2f("uProbe",e.x,e.y),T={x:e.x,y:e.y,t:P}}function ke(a){if(A||a.target?.closest("a, button"))return;const e=Re(a);if(e.y<0||e.y>1)return;const l=Be(e.x,e.y);if(l||a.pointerType!=="touch"){const s=n.focal.x*m,c=n.focal.y,f=Math.hypot(e.x-s,e.y-c);if(l){M=!0,K=a.pointerId,Z=E,we=f>n.prismRadius*.35?"radial":"vertical",be=Math.atan2(e.y-c,e.x-s),ye=e.y,J=1,V.classList.add("is-dragging");try{u.setPointerCapture(a.pointerId)}catch{}return}}$=p,F=Math.max(F,.72),H=.85,C=null,me=e.x,he=e.y,t.u3f("uPulse",e.x,e.y,0),t.u2f("uProbe",e.x,e.y)}function ee(a){if(!(!M||a.pointerId!==K)){M=!1,K=-1,V.classList.remove("is-dragging");try{u.releasePointerCapture(a.pointerId)}catch{}}}function Ie(a){a.target?.closest("a, button")||(C=null,L=0)}function Ne(){T.t=-1,ie=0,M||(J=0,V.classList.remove("is-prism-hover"))}function qe(a){const e=a.detail;X=e,e!==null&&e>=0&&e<W&&(N=D.spectrum.bandNm[e],t.u2f("uBand",N,z),C=null),A&&(z=e===null?0:1,t.u2f("uBand",N,z),E=e!==null&&e>=0&&e<W?j[e]:0,_&&de())}function _e(a){a.preventDefault(),Te(),_=!0,Me(!1),r.classList.add("canvas-failed")}return u.addEventListener("pointermove",ze,{passive:!0}),u.addEventListener("pointerdown",ke,{passive:!0}),u.addEventListener("pointerup",ee,{passive:!0}),u.addEventListener("pointercancel",ee,{passive:!0}),u.addEventListener("dblclick",Ie),u.addEventListener("pointerleave",Ne),u.addEventListener(Ge,qe),window.addEventListener("scroll",pe,{passive:!0}),v.addEventListener("webglcontextlost",_e),{cleanup(){S&&cancelAnimationFrame(S),De.disconnect(),Ae.disconnect(),u.removeEventListener("pointermove",ze),u.removeEventListener("pointerdown",ke),u.removeEventListener("pointerup",ee),u.removeEventListener("pointercancel",ee),u.removeEventListener("dblclick",Ie),u.removeEventListener("pointerleave",Ne),u.removeEventListener(Ge,qe),window.removeEventListener("scroll",pe),v.removeEventListener("webglcontextlost",_e),Y&&t.gl.deleteBuffer(Y),t.dispose()}}}function We(){document.querySelectorAll(".hero-prism").forEach(r=>{try{at(r)}catch{r.classList.add("canvas-failed")}})}"requestIdleCallback"in window?window.requestIdleCallback(We,{timeout:200}):setTimeout(We,0);

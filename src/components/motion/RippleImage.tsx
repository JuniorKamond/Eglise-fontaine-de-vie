"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { canUseRichMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Props = {
  src: StaticImageData;
  alt: string;
  priority?: boolean;
  sizes?: string;
  /** Position de recadrage, comme object-position (0 à 1) */
  position?: [number, number];
  className?: string;
};

// Effet « eau » en WebGL pur : reflets concentriques à la surface sans déformer l'image ni les visages.
const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;
uniform vec2 res;uniform vec2 m;uniform float time;uniform float s;
varying vec2 v;
void main(){
  vec2 uv=vec2(v.x,1.-v.y);
  vec2 asp=vec2(res.x/res.y,1.);
  float dist=length((uv-m)*asp);
  float ripple=sin(dist*32.-time*3.4);
  float crest=smoothstep(0.15,1.0,ripple)*exp(-dist*4.8)*s;
  float halo=exp(-dist*5.5)*s*0.12;
  vec3 tint=mix(vec3(0.70,0.86,1.0),vec3(0.95,0.88,0.68),0.32);
  float alpha=clamp(crest*0.24+halo,0.0,0.32);
  gl_FragColor=vec4(tint*alpha,alpha);
}`;

export function RippleImage({ src, alt, priority, sizes = "100vw", position = [0.5, 0.5], className }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (canUseRichMotion()) setActive(true);
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current!;
    const box = wrap.current!;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;

    const compile = (type: number, code: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, code);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.clearColor(0, 0, 0, 0);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("res"), uM = u("m"), uTime = u("time"), uS = u("s");

    const resize = () => {
      const r = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();

    // État de l'animation — la boucle s'arrête dès que l'eau est calme (aucun calcul inutile)
    let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, strength = 0, target = 0, time = 0;
    let raf = 0, running = false, visible = true, lastMove = 0;

    const draw = () => {
      mx += (tx - mx) * 0.08;
      my += (ty - my) * 0.08;
      if (performance.now() - lastMove > 400) target = 0;
      strength += (target - strength) * 0.05;
      time += 0.016;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uM, mx, my);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uS, strength);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (strength < 0.002 && target === 0) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        running = false;
        return;
      }
      raf = requestAnimationFrame(draw);
    };
    const start = () => {
      if (!running && visible) { running = true; raf = requestAnimationFrame(draw); }
    };

    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) return;
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      target = 1;
      lastMove = performance.now();
      start();
    };

    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && (target > 0 || strength >= 0.002)) start(); });
    io.observe(box);
    const ro = new ResizeObserver(() => resize());
    ro.observe(box);

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [active]);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        placeholder="blur"
        sizes={sizes}
        quality={80}
        className={className}
        style={{ objectPosition: `${position[0] * 100}% ${position[1] * 100}%` }}
      />
      {active && (
        <canvas
          ref={canvasRef}
          aria-hidden
          className={cn("pointer-events-none absolute inset-0 h-full w-full")}
        />
      )}
    </div>
  );
}

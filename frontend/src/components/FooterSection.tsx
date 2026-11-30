"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import Image from "next/image";

// ─── Crowd Canvas ─────────────────────────────────────────────────────────────

function CrowdCanvas({ src, rows = 15, cols = 7 }: { src: string; rows?: number; cols?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const randomRange = (min: number, max: number) => min + Math.random() * (max - min);
    const randomIndex = (array: any[]) => (randomRange(0, array.length) | 0);
    const removeFromArray = (array: any[], i: number) => array.splice(i, 1)[0];
    const removeItemFromArray = (array: any[], item: any) => removeFromArray(array, array.indexOf(item));
    const removeRandomFromArray = (array: any[]) => removeFromArray(array, randomIndex(array));

    const resetPeep = ({ stage, peep }: { stage: any; peep: any }) => {
      const direction = Math.random() > 0.5 ? 1 : -1;
      const offsetY = 100 - 250 * gsap.parseEase("power2.in")(Math.random());
      const startY = stage.height - peep.height + offsetY;
      let startX: number, endX: number;
      if (direction === 1) { startX = -peep.width; endX = stage.width; peep.scaleX = 1; }
      else { startX = stage.width + peep.width; endX = 0; peep.scaleX = -1; }
      peep.x = startX; peep.y = startY; peep.anchorY = startY;
      return { startX, startY, endX };
    };

    const normalWalk = ({ peep, props }: { peep: any; props: any }) => {
      const { startX, startY, endX } = props;
      const xDuration = 10, yDuration = 0.25;
      const tl = gsap.timeline();
      tl.timeScale(randomRange(0.5, 1.5));
      tl.to(peep, { duration: xDuration, x: endX, ease: "none" }, 0);
      tl.to(peep, { duration: yDuration, repeat: xDuration / yDuration, yoyo: true, y: startY - 10 }, 0);
      return tl;
    };

    type Peep = {
      image: HTMLImageElement; rect: number[]; width: number; height: number;
      x: number; y: number; anchorY: number; scaleX: number; walk: any;
      setRect: (r: number[]) => void; render: (c: CanvasRenderingContext2D) => void;
    };

    const createPeep = ({ image, rect }: { image: HTMLImageElement; rect: number[] }): Peep => {
      const p: Peep = {
        image, rect: [], width: 0, height: 0, x: 0, y: 0, anchorY: 0, scaleX: 1, walk: null,
        setRect(r) { p.rect = r; p.width = r[2]; p.height = r[3]; },
        render(ctx) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.scale(p.scaleX, 1);
          ctx.drawImage(p.image, p.rect[0], p.rect[1], p.rect[2], p.rect[3], 0, 0, p.width, p.height);
          ctx.restore();
        },
      };
      p.setRect(rect);
      return p;
    };

    const img = document.createElement("img");
    const stage = { width: 0, height: 0 };
    const allPeeps: Peep[] = [];
    const availablePeeps: Peep[] = [];
    const crowd: Peep[] = [];

    const createPeeps = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      const rw = w / rows, rh = h / cols;
      for (let i = 0; i < rows * cols; i++) {
        allPeeps.push(createPeep({
          image: img,
          rect: [(i % rows) * rw, ((i / rows) | 0) * rh, rw, rh],
        }));
      }
    };

    const addPeepToCrowd = (): Peep => {
      const peep = removeRandomFromArray(availablePeeps);
      const walk = normalWalk({ peep, props: resetPeep({ peep, stage }) })
        .eventCallback("onComplete", () => { removePeepFromCrowd(peep); addPeepToCrowd(); });
      peep.walk = walk;
      crowd.push(peep);
      crowd.sort((a, b) => a.anchorY - b.anchorY);
      return peep;
    };

    const removePeepFromCrowd = (peep: Peep) => {
      removeItemFromArray(crowd, peep);
      availablePeeps.push(peep);
    };

    const render = () => {
      if (!canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(devicePixelRatio, devicePixelRatio);
      crowd.forEach((p) => p.render(ctx));
      ctx.restore();
    };

    const resize = () => {
      if (!canvas) return;
      stage.width = canvas.clientWidth;
      stage.height = canvas.clientHeight;
      canvas.width = stage.width * devicePixelRatio;
      canvas.height = stage.height * devicePixelRatio;
      crowd.forEach((p) => p.walk?.kill());
      crowd.length = 0;
      availablePeeps.length = 0;
      availablePeeps.push(...allPeeps);
      while (availablePeeps.length) addPeepToCrowd().walk.progress(Math.random());
    };

    img.onload = () => {
      createPeeps();
      resize();
      const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) gsap.ticker.add(render);
        else gsap.ticker.remove(render);
      }, { threshold: 0 });
      if (canvas) observer.observe(canvas);
      (canvas as any)._observer = observer;
    };

    img.src = src;

    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      gsap.ticker.remove(render);
      if (canvas && (canvas as any)._observer) (canvas as any)._observer.disconnect();
      crowd.forEach((p) => p.walk?.kill());
    };
  }, [src, rows, cols]);

  return <canvas ref={canvasRef} className="absolute bottom-0 w-full h-full" />;
}

// ─── Footer ───────────────────────────────────────────────────────────────────

export function FooterSection() {
  return (
    <footer className="w-full bg-background flex flex-col items-center justify-center z-20 relative overflow-hidden mt-16">
      {/* Crowd canvas */}
      <div className="relative w-full h-[28vh] overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-[40vh]">
          <CrowdCanvas src="/student_teacher_sprite_sheet.svg" rows={15} cols={7} />
        </div>
        {/* RULC text - large, covering full width, partially visible */}
        <h1 className="absolute inset-0 flex items-center justify-center text-[35vw] md:text-[30vw] font-black text-primary/40 whitespace-nowrap tracking-[0.2em] leading-none pointer-events-none select-none z-0 overflow-hidden">
          RULC
        </h1>
      </div>
    </footer>
  );
}

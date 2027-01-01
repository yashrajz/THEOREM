"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Instrument_Serif } from "next/font/google";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Play } from "lucide-react";
import { LaptopBase } from "./laptop-base";
import "./nexora-hero.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--nx-serif" });
const VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260319_015952_e1deeb12-8fb7-4071-a42a-60779fc64ab6.mp4";

const up = (y: number, delay: number) => ({ initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay } });

function Dashboard() {
  return (
    <div className="nx-dash" aria-hidden>
      <div className="nx-top">
        <b>◆ THEOREM</b>
        <span className="nx-search">Search problems <kbd>⌘K</kbd></span>
        <span className="nx-pill">Sample view</span>
      </div>
      <div className="nx-body">
        <nav>
          {["Home", "DSA sheet", "Core CS", "Roadmaps", "Interviews", "My lists", "Notes"].map((item, i) => (
            <span key={item} className={i ? "" : "nx-on"}>{item}</span>
          ))}
        </nav>
        <main>
          <strong>Welcome back</strong>
          <div className="nx-row">
            {["Solve next", "Revisit", "Bookmarks", "Notes"].map((a, i) => (
              <span key={a} className={`nx-pill ${i ? "nx-ghost" : ""}`}>{a}</span>
            ))}
          </div>
          <div className="nx-cards">
            <section>
              <small>Problems solved</small>
              <p className="nx-big">128 <small>/ 502</small></p>
              <svg viewBox="0 0 300 70" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="nx-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#6366f1" stopOpacity=".18" />
                    <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 62C35 58 50 40 85 44S135 56 170 34S225 34 250 20S285 14 300 6V70H0Z" fill="url(#nx-fill)" />
                <path d="M0 62C35 58 50 40 85 44S135 56 170 34S225 34 250 20S285 14 300 6" fill="none" stroke="#6366f1" strokeWidth="1.5" />
              </svg>
            </section>
            <section>
              <small>By difficulty</small>
              {[["Easy", "64"], ["Medium", "49"], ["Hard", "15"]].map(([k, v]) => (
                <p key={k} className="nx-line"><span>{k}</span><b>{v}</b></p>
              ))}
            </section>
          </div>
          <small>Recent problems</small>
          {[["Min and Max in Array", "Solved"], ["Two Sum", "Revisit"], ["Binary Search", "Solved"], ["Merge Intervals", "Solved"]].map(([name, state]) => (
            <p key={name} className="nx-line"><span>{name}</span><em className={state === "Solved" ? "nx-ok" : "nx-wait"}>{state}</em></p>
          ))}
        </main>
      </div>
    </div>
  );
}

export function NexoraHero() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const tilt = useTransform(p, [0, 0.45], [22, -12]);
  const scale = useTransform(p, [0, 0.45], [0.9, 1]);
  const stage = useRef<HTMLDivElement>(null);
  const laptop = useRef<HTMLDivElement>(null);
  // First lift the screen to the top, then keep panning until the keyboard is fully in view.
  const rise = useTransform(p, (v) => {
    const start = stage.current?.offsetTop ?? 0;
    const view = stage.current?.parentElement?.clientHeight ?? 0;
    const hidden = Math.max(0, (laptop.current?.offsetHeight ?? 0) + 24 - view);
    const lift = Math.max(0, start - 10) * Math.min(v / 0.45, 1);
    const pan = (hidden + 10) * Math.min(Math.max((v - 0.55) / 0.35, 0), 1);
    return -(lift + pan);
  });
  const fade = useTransform(p, [0, 0.35], [1, 0]);
  const hidden = useTransform(p, (v) => (v > 0.34 ? "hidden" : "visible"));
  const mx = useMotionValue(0);
  const turn = useSpring(mx, { stiffness: 80, damping: 18 });

  return (
    <section ref={ref} className={`nx ${serif.variable} ${still ? "nx-still" : ""}`}>
      <div
        className="nx-stick"
        onPointerMove={(e) => !still && e.pointerType === "mouse" && mx.set((e.clientX / window.innerWidth - 0.5) * 12)}
        onPointerLeave={() => mx.set(0)}
      >
        <video src={VIDEO} autoPlay={!still} muted loop playsInline aria-hidden />
        <motion.div className="nx-copy" style={still ? undefined : { opacity: fade, visibility: hidden }}>
          <motion.span {...up(10, 0)} className="nx-badge">{"502 DSA problems, one sheet ✨"}</motion.span>
          <motion.h1 {...up(16, 0.1)}>The <i>Smarter</i> Way to Crack Placements</motion.h1>
          <motion.p {...up(16, 0.2)}>Practice DSA, learn core CS and follow clear roadmaps, so you can focus on what matters most.</motion.p>
          <motion.div {...up(16, 0.3)} className="nx-cta">
            <Link href="/dsa">Start practicing</Link>
            <Link href="/roadmaps" aria-label="See roadmaps" className="nx-play"><Play size={16} fill="currentColor" /></Link>
          </motion.div>
        </motion.div>

        <div className="nx-night" aria-hidden><i /></div>
        <motion.div ref={stage} {...up(30, 0.5)} className="nx-stage">
          <motion.div ref={laptop} className="nx-laptop" style={still ? undefined : { y: rise, scale, rotateY: turn, transformPerspective: 2200 }}>
            <motion.div className="nx-lid" style={still ? undefined : { rotateX: tilt, transformPerspective: 2200 }}>
              <Dashboard />
            </motion.div>
            <div className="nx-hinge"><LaptopBase /></div>
            <div className="nx-float nx-f1">🔥 12 day streak</div>
            <div className="nx-float nx-f2">✓ Two Sum solved</div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/* -------------------------------------------------------------------------- */
/* Top scroll progress hairline                                               */
/* -------------------------------------------------------------------------- */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-black pointer-events-none"
      aria-hidden="true"
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Viewport scroll-triggered reveal                                           */
/* -------------------------------------------------------------------------- */

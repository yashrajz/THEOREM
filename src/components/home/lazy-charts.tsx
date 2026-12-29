"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from "recharts";

export function HeroDifficultyChart({
  data,
}: {
  data: { name: string; count: number; level: number }[];
}) {
  return (
    <div className="h-[180px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis
            dataKey="name"
            tick={{ fill: "#888", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            contentStyle={{
              backgroundColor: "#0a0a0a",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              fontSize: "12px",
              color: "#fff",
            }}
          />
          <Bar
            dataKey="count"
            fill="#ffffff"
            radius={[6, 6, 0, 0]}
            barSize={38}
            isAnimationActive={true}
            animationDuration={900}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AnalyticsMiniChart({
  type,
  data,
  dataKey = "count",
  xKey = "name",
  color = "#ffffff",
}: {
  type: "bar" | "area";
  data: Record<string, string | number>[];
  dataKey?: string;
  xKey?: string;
  color?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={130}>
      {type === "area" ? (
        <AreaChart data={data}>
          <XAxis
            dataKey={xKey}
            tick={{ fill: "#777", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={1.5}
            fill="rgba(255,255,255,0.12)"
            isAnimationActive={true}
            animationDuration={900}
          />
        </AreaChart>
      ) : (
        <BarChart data={data}>
          <XAxis
            dataKey={xKey}
            tick={{ fill: "#777", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Bar
            dataKey={dataKey}
            fill={color}
            radius={[4, 4, 0, 0]}
            isAnimationActive={true}
            animationDuration={900}
          />
        </BarChart>
      )}
    </ResponsiveContainer>
  );
}

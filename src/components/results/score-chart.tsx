"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { YearScore } from "@/types";

export function ScoreChart({ data }: { data: YearScore[] }) {
  return (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.15)" />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 11 }}
            stroke="rgba(128,128,128,0.4)"
          />
          <YAxis
            domain={["dataMin - 5", "dataMax + 5"]}
            tick={{ fontSize: 11 }}
            stroke="rgba(128,128,128,0.4)"
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "none",
              boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
              fontSize: 12,
            }}
            formatter={(value) => [`${value}`, "O‘tish ball"]}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#0071E3"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#0071E3" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

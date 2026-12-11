"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getPriceHistory } from "@/app/actions";
import { Loader2 } from "lucide-react";

export default function PriceChart({ productId }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  async function loadData() {
    try {
      setLoading(true);

      const history = await getPriceHistory(productId);

      const chartData = history.map((item) => ({
        date: new Date(item.checked_at).toLocaleDateString(),
        price: Number(item.price),
      }));

      setData(chartData);
    } catch (error) {
      console.error("Failed to load price history:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  }

  loadData();
}, [productId]);

  if (loading) {
    return (
      <div className="flex w-full items-center justify-center py-8 text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading chart...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full border-2 border-dashed border-foreground/30 px-4 py-8 text-center text-muted-foreground">
        No price history yet. Check back after the first daily update!
      </div>
    );
  }

  return (
    <div className="w-full text-muted-foreground">
      <h4 className="font-display mb-4 text-2xl leading-none text-foreground">
        Price History
      </h4>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data}>
          <CartesianGrid
            strokeDasharray="2 4"
            stroke="currentColor"
            strokeOpacity={0.35}
            vertical={false}
          />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: "currentColor" }}
            stroke="currentColor"
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "currentColor" }}
            stroke="currentColor"
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ stroke: "currentColor", strokeOpacity: 0.4 }}
            contentStyle={{
              backgroundColor: "var(--card)",
              color: "var(--card-foreground)",
              border: "2px solid var(--foreground)",
              borderRadius: "2px",
              boxShadow: "3px 3px 0 var(--foreground)",
            }}
          />
          <Line
            type="stepAfter"
            dataKey="price"
            stroke="#FF5A1F"
            strokeWidth={3}
            dot={{ fill: "#FF5A1F", stroke: "#FF5A1F", r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
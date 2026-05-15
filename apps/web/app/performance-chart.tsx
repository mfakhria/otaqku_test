'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function PerformanceChart({ data }: { data: { category: string; percentage: number }[] }) {
  return (
    <div className="neo bg-white p-4 h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#111" />
          <XAxis dataKey="category" stroke="#111" />
          <YAxis domain={[0, 100]} stroke="#111" />
          <Tooltip />
          <Bar dataKey="percentage" fill="#ff5c8a" stroke="#111" strokeWidth={2} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

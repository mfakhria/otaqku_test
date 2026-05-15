'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function PerformanceChart({ data }: { data: { category: string; percentage: number }[] }) {
  return (
    <div className="neo bg-white p-2 sm:p-4 h-64 sm:h-72 overflow-hidden">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -24, bottom: 28 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#111" />
          <XAxis dataKey="category" stroke="#111" interval={0} angle={-25} textAnchor="end" height={54} tick={{ fontSize: 10, fontWeight: 700 }} />
          <YAxis domain={[0, 100]} stroke="#111" />
          <Tooltip />
          <Bar dataKey="percentage" fill="#ff5c8a" stroke="#111" strokeWidth={2} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

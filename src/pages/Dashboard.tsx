import React from 'react';

const StatCard: React.FC<{ title: string; value: string | number }> = ({ title, value }) => (
  <div className="bg-white shadow-md rounded-lg p-4">
    <div className="text-sm text-gray-500">{title}</div>
    <div className="text-2xl font-bold mt-2">{value}</div>
  </div>
);

export default function Dashboard() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">پیشخوان</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="سفارشات فعال" value="12" />
        <StatCard title="سفارشات امروز" value="3" />
        <StatCard title="تکنسین‌ها" value="5" />
        <StatCard title="درآمد (تخمینی)" value="۰ تومان" />
      </div>

      <div className="bg-white p-4 rounded shadow-sm">
        <div className="text-sm text-gray-500">نخستین گزارش‌ها</div>
        <div className="text-sm text-gray-600 mt-3">محتوای نمونه.</div>
      </div>
    </div>
  );
}
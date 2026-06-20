import React from "react";

export default function StatsSection({ stats }) {
  return (
    <section className="max-w-7xl mx-auto w-full py-12 px-0">
      <div className="flex flex-row justify-between items-stretch gap-8 bg-gradient-to-r from-blue-50 via-white to-purple-50 border border-blue-100 rounded-2xl shadow-xl px-4 py-8 w-full">
        {stats.map((stat, idx) => (
          <div
            key={stat.label}
            className="flex flex-col justify-center items-center flex-1 min-w-[160px]"
          >
            <dt className="text-4xl md:text-5xl font-extrabold text-blue-700 mb-1 drop-shadow-sm">
              {stat.value}
            </dt>
            <dd className="text-base md:text-lg font-semibold text-gray-700 uppercase tracking-wide text-center">
              {stat.label}
            </dd>
          </div>
        ))}
      </div>
    </section>
  );
}

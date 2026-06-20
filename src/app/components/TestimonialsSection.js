import React from "react";

export default function TestimonialsSection({ testimonials }) {
  return (
    <section className="max-w-7xl mx-auto py-16 px-0">
      <h2 className="text-3xl sm:text-4xl font-bold text-left mb-12 text-gray-900 tracking-tight ml-2">
        Customer Testimonials
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {testimonials.map((t, idx) => (
          <div
            key={idx}
            className="bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-3xl shadow-2xl p-7 flex flex-col justify-center border border-gray-100 hover:shadow-3xl transition-all duration-300 min-w-[320px] max-w-xl mx-auto h-[320px] hover:scale-105 cursor-pointer"
          >
            <div className="flex items-center w-full mb-4">
              {t.image && (
                <img
                  src={t.image}
                  alt={t.name}
                  className="w-14 h-14 rounded-full object-cover border-4 border-white shadow-lg mr-4"
                />
              )}
              <div className="flex flex-col items-start">
                <h3 className="text-base font-bold text-gray-900 font-sans leading-tight">
                  {t.name}
                </h3>
                <p className="text-xs text-blue-500 font-medium leading-tight">
                  {t.title}
                </p>
              </div>
            </div>
            <div className="flex-1 flex items-center">
              <p className="text-lg font-semibold text-gray-800 leading-relaxed font-sans text-left">
                {t.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const stats = [
  { label: "Books", value: 12 },
  { label: "Hours talked", value: 34 },
  { label: "Streak", value: "6 days" },
  { label: "Highlights", value: 58 },
];

export default function Stats() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map(({ label, value }) => (
        <div key={label} className="bg-white rounded-xl p-4">
          <div className="text-sm text-gray-500">{label}</div>

          <div className="mt-2 text-2xl font-semibold">{value}</div>
        </div>
      ))}
    </section>
  );
}

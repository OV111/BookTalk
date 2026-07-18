import { Play } from "lucide-react";

export default function ContinueReading() {
  return (
    <section className="mb-6">
      <div className="bg-white rounded-xl p-4 flex justify-between items-center">
        <div>
          <div className="text-sm text-gray-500">
            Continue where you left off
          </div>

          <div className="mt-1 text-lg font-semibold">
            The Four Agreements — Chapter 3
          </div>

          <div className="text-sm text-gray-600">
            Last session: 12 minutes ago — talked about attention and focus
          </div>
        </div>

        <button className="inline-flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-xl">
          <Play size={16} />
          Resume
        </button>
      </div>
    </section>
  );
}

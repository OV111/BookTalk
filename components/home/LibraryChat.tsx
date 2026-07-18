import { Send } from "lucide-react";

export default function LibraryChat() {
  return (
    <section>
      <div className="bg-white rounded-xl p-4">
        <div className="text-sm text-gray-500 mb-2">
          Ask across your library
        </div>

        <div className="flex gap-3">
          <input
            className="flex-1 border rounded-xl px-4 py-3"
            placeholder="Compare what two books say about focus..."
          />

          <button className="bg-sky-600 text-white px-4 rounded-xl flex items-center gap-2">
            <Send size={16} />
            Send
          </button>
        </div>
      </div>
    </section>
  );
}

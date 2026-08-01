"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function MarkdownMessage({
  content,
  tone = "assistant",
}: {
  content: string;
  tone?: "user" | "assistant";
}) {
  const linkClass =
    tone === "user"
      ? "underline decoration-white/50 hover:decoration-white"
      : "underline decoration-gray-400 hover:decoration-gray-700";
  const codeClass =
    tone === "user"
      ? "bg-white/15 text-white"
      : "bg-gray-200/70 text-gray-800";

  return (
    <div className="text-sm leading-relaxed [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="my-2">{children}</p>,
          ul: ({ children }) => (
            <ul className="my-2 ml-5 list-disc space-y-1">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-2 ml-5 list-decimal space-y-1">{children}</ol>
          ),
          li: ({ children }) => <li>{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {children}
            </a>
          ),
          code: ({ children }) => (
            <code
              className={`rounded px-1.5 py-0.5 font-mono text-[0.85em] ${codeClass}`}
            >
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre
              className={`my-2 overflow-x-auto rounded-lg p-3 font-mono text-xs ${codeClass}`}
            >
              {children}
            </pre>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-2 border-l-2 border-current/30 pl-3 italic opacity-90">
              {children}
            </blockquote>
          ),
          h1: ({ children }) => (
            <h1 className="my-2 text-base font-bold">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="my-2 text-base font-bold">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="my-2 text-sm font-bold">{children}</h3>
          ),
          hr: () => <hr className="my-3 border-current/20" />,
          table: ({ children }) => (
            <div className="my-2 overflow-x-auto">
              <table className="border-collapse text-xs">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-current/20 px-2 py-1 text-left font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-current/20 px-2 py-1">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

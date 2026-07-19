import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

interface TaskSummaryMarkdownProps {
  content: string;
}

export function TaskSummaryMarkdown({ content }: TaskSummaryMarkdownProps) {
  return (
    <div className="prose prose-sm prose-red max-w-none text-secondary">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          // Render links securely
          a: ({ node, ...props }) => (
            <a
              {...props}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline hover:text-red-700"
            />
          ),
          // Style pre/code blocks nicely
          pre: ({ node, ...props }) => (
            <pre
              {...props}
              className="my-3 overflow-x-auto rounded bg-surface p-3 font-mono text-xs text-secondary ring-1 ring-border"
            />
          ),
          code: ({ node, ...props }) => (
            <code
              {...props}
              className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-primary font-semibold ring-1 ring-border"
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

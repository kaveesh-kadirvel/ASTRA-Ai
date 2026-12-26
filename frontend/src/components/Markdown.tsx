import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const heading: Components["h3"] = ({ children }) => (
  <h4 className="text-[13px] font-semibold text-slate-900 mt-4 first:mt-0 mb-1">{children}</h4>
);

const components: Components = {
  h1: heading,
  h2: heading,
  h3: heading,
  h4: heading,
  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-5 my-2 space-y-1">{children}</ul>,
  ol: ({ children, start }) => <ol start={start} className="list-decimal pl-5 my-2 space-y-1">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-700 dark:text-blue-400 hover:underline">{children}</a>
  ),
  code: ({ children }) => (
    <code className="font-mono text-[11px] bg-slate-100 text-slate-800 rounded px-1 py-0.5 break-words">{children}</code>
  ),
  pre: ({ children }) => <pre className="my-2 p-2 bg-slate-100 rounded overflow-x-auto">{children}</pre>,
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto"><table className="w-full border-collapse">{children}</table></div>
  ),
  th: ({ children }) => <th className="border border-slate-200 px-2 py-1 text-left font-semibold">{children}</th>,
  td: ({ children }) => <td className="border border-slate-200 px-2 py-1 align-top">{children}</td>,
  // Images in an answer could make the browser call arbitrary third-party URLs.
  img: ({ alt }) => <>{alt}</>,
};

export function Markdown({ children }: { children: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{children}</ReactMarkdown>;
}

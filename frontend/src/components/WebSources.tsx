export interface WebSource {
  title: string;
  url: string;
}

export function SourceLink({ url, title }: WebSource) {
  if (!/^https?:\/\//i.test(url)) return <span className="break-words">{title}</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={url}
      className="font-medium text-blue-700 dark:text-blue-400 hover:underline break-words"
    >
      {title}
    </a>
  );
}

// Numbers match the [n] citations in the answer.
export function WebSources({ sources }: { sources: WebSource[] }) {
  return (
    <div className="text-left select-text">
      <span className="text-[10px] font-semibold text-slate-500">Web sources</span>
      <ol className="mt-1.5 space-y-1.5">
        {sources.map((s, i) => (
          <li key={i} className="flex gap-2 min-w-0">
            <span className="font-mono text-slate-500 shrink-0">[{i + 1}]</span>
            <span className="min-w-0"><SourceLink {...s} /></span>
          </li>
        ))}
      </ol>
    </div>
  );
}

import { useState } from "react";
import { Globe } from "lucide-react";
import { Markdown } from "../../components/Markdown";
import { SourceLink } from "../../components/WebSources";
import { Button } from "../../components/ui/Button";
import { Skeleton } from "../../components/ui/Skeleton";
import { useThreatIntel } from "../../hooks/queries/useVyuhaQueries";

function domain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ThreatIntelPanel({ cveId }: { cveId: string }) {
  const [requested, setRequested] = useState(false);
  const { data, isFetching, isError, refetch } = useThreatIntel(cveId, requested);

  return (
    <section className="space-y-3 border-t border-slate-100 pt-4 text-xs theme-text-secondary" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-[11px] font-semibold theme-text">Live threat intel</h4>
        {data && (
          <span className="text-[10px] theme-text-muted">
            Checked {new Date(data.checkedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}
      </div>

      {isFetching ? (
        <div className="space-y-2" aria-label={`Searching the web for ${cveId}`}>
          <Skeleton className="h-4 w-3/4 rounded" />
          <Skeleton className="h-12 w-full rounded" />
          <Skeleton className="h-12 w-full rounded" />
        </div>
      ) : data ? (
        <>
          <div className="space-y-1">
            <h5 className="text-[11px] font-semibold theme-text">How to fix it</h5>
            {data.fix ? (
              <>
                <Markdown>{data.fix.answer}</Markdown>
                <ol className="space-y-0.5 text-[11px]">
                  {data.fix.sources.map((s, i) => (
                    <li key={i} className="flex gap-1.5">
                      <span className="shrink-0">[{i + 1}]</span>
                      <span className="min-w-0"><SourceLink url={s.url} title={domain(s.url)} /></span>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p>No fix guidance found for {cveId}.</p>
            )}
          </div>
          <div className="space-y-2">
            <h5 className="text-[11px] font-semibold theme-text">Published in the past year</h5>
            {data.news.length === 0 && <p>Nothing recent found for {cveId}.</p>}
            {data.news.map((n) => (
              <div key={n.url} className="space-y-0.5">
                <SourceLink url={n.url} title={n.title} />
                <p className="text-[10px] theme-text-muted">
                  {domain(n.url)}
                  {n.publishedAt && ` · ${new Date(n.publishedAt).toLocaleDateString()}`}
                </p>
                {n.summary && <p className="leading-relaxed break-words">{n.summary}</p>}
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <p>
            {isError
              ? "The live lookup failed. Try again."
              : `Search the web for recent reports and fix guidance on ${cveId}.`}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="text-xs"
            onClick={() => (requested ? refetch() : setRequested(true))}
          >
            <Globe className="mr-1.5 h-3.5 w-3.5" />
            {isError ? "Try again" : "Check live threats"}
          </Button>
        </>
      )}
    </section>
  );
}

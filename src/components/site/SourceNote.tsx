/** Where and when the facts about other companies were read. */
export function SourceNote({
  on,
  sources,
}: {
  on: string;
  sources: ReadonlyArray<{ label: string; url: string }>;
}) {
  return (
    <p className="text-small text-ink-muted">
      Preços e recursos de terceiros consultados em {on} e sujeitos a mudança.
      Fontes:{" "}
      {sources.map((source, i) => (
        <span key={source.url}>
          {i > 0 && ", "}
          <a
            href={source.url}
            target="_blank"
            rel="noreferrer nofollow"
            className="underline underline-offset-4"
          >
            {source.label}
          </a>
        </span>
      ))}
      .
    </p>
  );
}

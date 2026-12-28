// Building blocks shared by the long-form guides (/skill and /mcp).

export const linkClass =
  "underline underline-offset-4 transition-colors hover:text-[#0A6EFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6EFF]";

export function SectionTitle({ id, index, children }: { id: string; index: number; children: React.ReactNode }) {
  return (
    <div className="border-t border-border pt-4">
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {String(index).padStart(2, "0")}
      </p>
      <h2
        id={`${id}-title`}
        className="mt-6 max-w-2xl text-3xl leading-[1.08] font-medium tracking-[-0.04em] text-balance md:text-5xl"
      >
        {children}
      </h2>
    </div>
  );
}

export function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto border border-border bg-muted/40 px-4 py-3 font-mono text-sm leading-relaxed">
      <code>{children}</code>
    </pre>
  );
}

export function GuideNav({ sections }: { sections: readonly { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="min-w-0 lg:col-span-3">
      <div className="lg:sticky lg:top-24">
        <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          On this page
        </h2>
        <ol className="mt-4 divide-y divide-border border-y border-border">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="group flex items-center justify-between gap-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6EFF]"
              >
                <span className="transition-colors group-hover:text-[#0A6EFF]">{section.label}</span>
                <span aria-hidden className="font-mono text-xs text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

export function GuideFaq({ items }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div className="mt-10 divide-y divide-border border-y border-border">
      {items.map(({ question, answer }) => (
        <details key={question} className="group py-5">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6EFF] [&::-webkit-details-marker]:hidden">
            {question}
            <span aria-hidden className="font-mono text-muted-foreground transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">{answer}</p>
        </details>
      ))}
    </div>
  );
}

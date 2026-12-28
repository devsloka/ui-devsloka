import Link from "next/link";
import { CopyCommand } from "@/components/landing/copy-command";
import { Code, GuideFaq, GuideNav, SectionTitle, linkClass } from "@/components/root/guide";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_REPOSITORY, SITE_URL } from "@/config/seo/seo.config";
import { generateSEO } from "@/config/seo/seo.utils";
import { MCP, MCP_CLIENTS, MCP_FAQ, MCP_PROMPTS, MCP_TOOLS } from "@/lib/mcp";

export const metadata = generateSEO({
  title: "MCP Server for React Components",
  description:
    "Connect Claude Code, Cursor or VS Code to Devsloka UI. A free, read-only MCP server for searching components, reading their source and installing them with shadcn.",
  path: "mcp",
  keywords: ["mcp server", "react component mcp", "shadcn mcp", "claude code mcp", "cursor mcp"],
});

const SECTIONS = [
  { id: "connect", label: "Connect" },
  { id: "tools", label: "Tools" },
  { id: "use", label: "Use it" },
  { id: "faq", label: "FAQ" },
];

export default function McpPage() {
  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebAPI",
              "@id": `${SITE_URL}/mcp#server`,
              name: "Devsloka UI MCP server",
              description: MCP.summary,
              url: MCP.url,
              documentation: MCP.url,
              license: `${SITE_REPOSITORY}/blob/main/LICENSE`,
              provider: { "@id": `${SITE_URL}/#organization` },
            },
            {
              "@type": "FAQPage",
              mainEntity: MCP_FAQ.map(({ question, answer }) => ({
                "@type": "Question",
                name: question,
                acceptedAnswer: { "@type": "Answer", text: answer },
              })),
            },
          ],
        }}
      />

      <header>
        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          <span aria-hidden className="size-1.5 bg-[#0A6EFF]" />
          Devsloka UI / For AI agents
        </p>
        <h1 className="mt-6 text-[clamp(3rem,10vw,9rem)] leading-none font-medium tracking-[-0.065em]">
          MCP server<span className="text-[#0A6EFF]">.</span>
        </h1>
        <div className="mt-8 grid grid-cols-1 gap-8 border-t border-border pt-6 lg:grid-cols-12">
          <p className="min-w-0 max-w-xl text-lg text-pretty text-muted-foreground md:text-xl lg:col-span-6">
            Give your AI agent the whole library. It can search Devsloka UI,
            read the real source and props, and install the right component in
            your project.
          </p>
          <div className="min-w-0 space-y-3 lg:col-span-6">
            <CopyCommand command={MCP_CLIENTS[0].command} />
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Free · Read-only · No account
            </p>
          </div>
        </div>
      </header>

      <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        <GuideNav sections={SECTIONS} />

        <div className="min-w-0 space-y-24 lg:col-span-9 md:space-y-32">
          <section id="connect" aria-labelledby="connect-title" className="scroll-mt-24">
            <SectionTitle id="connect" index={1}>One URL for every client</SectionTitle>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground">
              The server runs at <code className="font-mono text-foreground">{MCP.url}</code>. There is nothing to
              host or keep up to date.
            </p>
            <ol className="mt-10 divide-y divide-border border-y border-border">
              {MCP_CLIENTS.map((client) => (
                <li key={client.name} className="grid grid-cols-1 gap-4 py-8 md:grid-cols-[12rem_1fr] md:gap-8">
                  <h3 className="text-lg font-medium tracking-[-0.02em]">{client.name}</h3>
                  <div className="min-w-0 space-y-4 text-sm leading-relaxed text-muted-foreground">
                    <p>{client.note}</p>
                    {"command" in client ? <CopyCommand command={client.command} /> : <Code>{client.config}</Code>}
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Installing components also needs a React 19 project with Tailwind CSS v4 and shadcn. See the{" "}
              <Link href="/installation" className={linkClass}>installation guide</Link>.
            </p>
          </section>

          <section id="tools" aria-labelledby="tools-title" className="scroll-mt-24">
            <SectionTitle id="tools" index={2}>Four tools your agent can call</SectionTitle>
            <ul className="mt-10 divide-y divide-border border-y border-border">
              {MCP_TOOLS.map((tool) => (
                <li key={tool.name} className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
                  <code className="font-mono text-sm text-[#0A6EFF]">{tool.name}</code>
                  <span className="text-sm leading-relaxed text-muted-foreground">{tool.body}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="use" aria-labelledby="use-title" className="scroll-mt-24">
            <SectionTitle id="use" index={3}>Ask for what you need</SectionTitle>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground">
              Mention Devsloka in your request so the agent knows where to look. For a full landing page, the{" "}
              <Link href="/skill" className={linkClass}>Anti-Slop skill</Link> adds screenshot checks on top.
            </p>
            <ul className="mt-10 space-y-4">
              {MCP_PROMPTS.map((prompt) => (
                <li key={prompt} className="border-l-2 border-[#0A6EFF] bg-muted/40 px-5 py-4 text-sm leading-relaxed text-pretty">
                  {prompt}
                </li>
              ))}
            </ul>
          </section>

          <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24">
            <SectionTitle id="faq" index={4}>Questions</SectionTitle>
            <GuideFaq items={MCP_FAQ} />
          </section>
        </div>
      </div>
    </div>
  );
}

import { readFile } from "node:fs/promises";
import path from "node:path";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import registry from "../../registry.json";
import { siteUrl } from "@/config/seo/seo.config";
import { DOCUMENTATION } from "@/lib/seo-content";
import { getCliCommand } from "@/utilities/registry";

const ITEM_TYPES = ["component", "block", "background", "hook"] as const;
type ItemType = (typeof ITEM_TYPES)[number];

const TYPE_BY_FOLDER: Record<string, ItemType> = {
  ui: "component",
  blocks: "block",
  backgrounds: "background",
  hooks: "hook",
};

type Item = {
  name: string;
  title: string;
  description: string;
  type: ItemType;
  /** Title of the docs page that shows the item, such as "Sign In" for sign-in-split. */
  category: string;
  docs: string;
  sourcePath: string;
  importPath: string;
  dependencies: string[];
  registryDependencies: string[];
};

const pages = Object.values(DOCUMENTATION).flat();

const items: Item[] = registry.items.map((entry) => {
  const sourcePath = entry.files[0].path;
  const type = TYPE_BY_FOLDER[sourcePath.split("/")[2]];
  const fileName = path.basename(sourcePath).replace(/\.tsx?$/, "");
  const page = pages.find((candidate) => candidate.registryNames.includes(entry.name));
  const folder = { component: "components/ui", background: "components/ui", block: "components", hook: "hooks" }[type];

  return {
    name: entry.name,
    title: entry.title,
    description: entry.description,
    type,
    category: page?.title ?? entry.title,
    docs: siteUrl(page?.path ?? "docs"),
    sourcePath,
    importPath: `@/${folder}/${fileName}`,
    dependencies: entry.dependencies ?? [],
    registryDependencies: entry.registryDependencies ?? [],
  };
});

// ---------- search ----------

// Words people use for things the library names differently. Keys are singular.
const SYNONYMS: Record<string, string[]> = {
  login: ["sign", "in"],
  signin: ["sign", "in"],
  signup: ["sign", "up"],
  register: ["sign", "up"],
  navbar: ["nav"],
  menu: ["nav"],
  dialog: ["modal"],
  popup: ["modal"],
  dropdown: ["select"],
  spinner: ["loader"],
  loading: ["loader"],
  onboarding: ["tour"],
  review: ["testimonial"],
  stat: ["numbers"],
  metric: ["numbers"],
  slider: ["carousel"],
};
const STOP_WORDS = new Set(["a", "an", "and", "the", "for", "of", "with", "to", "component", "react", "devsloka", "section"]);

const stem = (word: string) => (word.length > 3 ? word.replace(/s$/, "") : word);
const words = (text: string) => (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(stem);

function score(item: Item, terms: string[]) {
  const name = new Set(words(`${item.name} ${item.title}`));
  const category = new Set(words(`${item.category} ${item.type}`));
  const description = new Set(words(item.description));
  return terms.reduce(
    (total, term) =>
      total + (name.has(term) ? 5 : 0) + (category.has(term) ? 4 : 0) + (description.has(term) ? 2 : 0),
    0
  );
}

function search(query: string, type?: ItemType) {
  const candidates = type ? items.filter((item) => item.type === type) : items;
  const queryWords = words(query).filter((word) => !STOP_WORDS.has(word));
  const terms = [...new Set(queryWords.flatMap((word) => [word, ...(SYNONYMS[word] ?? [])]).map(stem))];
  if (!terms.length) return candidates;

  return candidates
    .map((item) => ({ item, points: score(item, terms) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points)
    .map(({ item }) => item);
}

// ---------- files ----------

// Fixed base folders keep Next.js from tracing the whole project into the function.
const readSource = (sourcePath: string) =>
  readFile(path.join(process.cwd(), "src", sourcePath.replace(/^src\//, "")), "utf8");
const readGuide = (file: string) =>
  readFile(path.join(process.cwd(), "skills", "devsloka-anti-slop", file), "utf8");

/** Site-internal import paths, rewritten to where the shadcn CLI installs the files. */
const toInstalledImports = (code: string) =>
  code.replaceAll("@/registry/ui/", "@/components/ui/").replaceAll("@/registry/hooks/", "@/hooks/");

function getImport(item: Item, source: string) {
  const defaultName = source.match(/export default (?:function )?([A-Z]\w*)/)?.[1];
  if (defaultName) return { exportName: defaultName, code: `import ${defaultName} from "${item.importPath}";` };
  // Components and hooks only: skips exported constants such as TEXT_EFFECTS.
  const pattern = item.type === "hook" ? /^use[A-Z]/ : /^[A-Z]+[a-z]/;
  const names = [...source.matchAll(/export (?:function|const) (\w+)/g)]
    .map(([, name]) => name)
    .filter((name) => pattern.test(name));
  return { exportName: names[0], code: `import { ${names.join(", ")} } from "${item.importPath}";` };
}

// Installed with every item, or already part of a Next.js project set up for shadcn.
const PROVIDED = new Set(["react", "react-dom", "next", "clsx", "tailwind-merge"]);

/** Commands that install the item plus anything else its example imports. */
function getInstallCommands(item: Item, example: string) {
  const imports = [...example.matchAll(/from\s+["']([^"']+)["']/g)].map(([, specifier]) => specifier);
  const components = imports
    .filter((specifier) => /^@\/(components\/ui|hooks)\//.test(specifier))
    .map((specifier) => path.basename(specifier))
    .filter((name) => name !== path.basename(item.importPath))
    .map((name) => (items.some((other) => other.name === name) ? siteUrl(`r/${name}.json`) : name));
  const packages = imports
    .filter((specifier) => !/^(@\/|\.)/.test(specifier))
    .map((specifier) => specifier.split("/").slice(0, specifier.startsWith("@") ? 2 : 1).join("/"))
    .filter((name) => !PROVIDED.has(name) && !item.dependencies.includes(name));

  return [
    [getCliCommand(item.name), ...new Set(components)].join(" "),
    ...(packages.length ? [`npm i ${[...new Set(packages)].join(" ")}`] : []),
  ].join("\n");
}

const demoPath = ({ name, type }: Item) =>
  `src/components/devsloka-components/demo/${type === "hook" ? "hooks/" : ""}${name}-demo.tsx`;

// ---------- design guide ----------

const GUIDE_TOPICS = {
  workflow: "SKILL.md",
  catalog: "references/catalog.md",
  presets: "references/presets.md",
  craft: "references/craft.md",
  motion: "references/motion.md",
  "anti-slop": "references/anti-slop.md",
  customize: "references/customize.md",
  linework: "references/linework.md",
  ascii: "references/ascii.md",
  seo: "references/seo.md",
} as const;
type GuideTopic = keyof typeof GUIDE_TOPICS;

// ---------- responses ----------

const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] });

function unknownItem(name: string) {
  const suggestions = search(name).slice(0, 5).map((item) => item.name);
  return {
    ...text(
      `No Devsloka item is named "${name}". ${
        suggestions.length ? `Close matches: ${suggestions.join(", ")}.` : "Call search_components to find one."
      }`
    ),
    isError: true,
  };
}

const findItem = (name: string) =>
  items.find((item) => item.name === name.trim().toLowerCase().replace(/^@devsloka\//, ""));

const nameSchema = z.string().max(100).describe('Registry name from search_components, such as "pricing-block"');
const annotations = { readOnlyHint: true, idempotentHint: true, openWorldHint: false };

export function registerTools(server: McpServer) {
  server.registerTool(
    "search_components",
    {
      title: "Search components",
      description:
        "Search Devsloka UI's animated React components, page blocks (hero, pricing, sign-in, footer and more), backgrounds and hooks. Returns names, descriptions and install commands. Leave out the query to list everything.",
      inputSchema: z.object({
        query: z.string().max(200).optional().describe('What you need, such as "pricing with yearly toggle"'),
        type: z.enum(ITEM_TYPES).optional().describe("Only return one kind of item"),
        limit: z.number().int().min(1).max(items.length).optional().describe("Most results to return. Default 10 with a query, all without one"),
      }),
      annotations,
    },
    async ({ query = "", type, limit }) => {
      const matches = search(query, type);
      if (!matches.length) {
        return text(`Nothing matches "${query}". Try a broader word, or leave out the query to list all ${items.length} items.`);
      }
      const shown = matches.slice(0, limit ?? (query.trim() ? 10 : items.length));
      return text(
        [
          `${matches.length} ${matches.length === 1 ? "match" : "matches"}, showing ${shown.length}. Install any of them with: ${getCliCommand("<name>")}`,
          ...shown.map((item) => `- ${item.name} (${item.type}): ${item.description}`),
        ].join("\n")
      );
    }
  );

  server.registerTool(
    "get_component",
    {
      title: "Get component",
      description:
        "Get one Devsloka UI item: install command, import statement, dependencies, docs link and full source, including its props type and defaults.",
      inputSchema: z.object({ name: nameSchema }),
      annotations,
    },
    async ({ name }) => {
      const item = findItem(name);
      if (!item) return unknownItem(name);
      const source = await readSource(item.sourcePath);
      return text(
        [
          `# ${item.title} (${item.name})`,
          item.description,
          [
            `Type: ${item.type}`,
            `Install: ${getCliCommand(item.name)}`,
            `Import: ${getImport(item, source).code}`,
            `npm dependencies: ${item.dependencies.join(", ") || "none"}`,
            `Registry dependencies: ${item.registryDependencies.join(", ") || "none"} (the install command adds these)`,
            `Docs: ${item.docs}`,
          ].join("\n"),
          ...(source.includes('"next/image"')
            ? ["Uses next/image: remote image hosts must be allowed in images.remotePatterns in the Next.js config."]
            : []),
          `## Source\n\n\`\`\`tsx\n${source.trim()}\n\`\`\``,
        ].join("\n\n")
      );
    }
  );

  server.registerTool(
    "get_component_demo",
    {
      title: "Get component demo",
      description:
        "Get a working usage example for a Devsloka UI item, with import paths that match an installed project and the commands that install everything the example uses.",
      inputSchema: z.object({ name: nameSchema }),
      annotations,
    },
    async ({ name }) => {
      const item = findItem(name);
      if (!item) return unknownItem(name);

      let example: string;
      let note = "Replace the sample content with the project's own.";
      if (item.type === "component" || item.type === "hook") {
        example = toInstalledImports(await readSource(demoPath(item))).trim();
      } else {
        // Blocks and backgrounds render on their own with default content, so they have no demo file.
        const { exportName, code } = getImport(item, await readSource(item.sourcePath));
        const element =
          item.type === "background"
            ? `(\n    <section className="relative min-h-96 overflow-hidden">\n      <${exportName} />\n      <div className="relative">Your content</div>\n    </section>\n  )`
            : `<${exportName} />`;
        example = `${code}\n\nexport default function Example() {\n  return ${element};\n}`;
        note = "It renders with built-in defaults. Call get_component for the props that replace the sample content.";
      }
      return text(`Install everything this example needs:\n\n\`\`\`bash\n${getInstallCommands(item, example)}\n\`\`\`\n\n\`\`\`tsx\n${example}\n\`\`\`\n\n${note}`);
    }
  );

  server.registerTool(
    "get_design_guide",
    {
      title: "Get design guide",
      description:
        "Read the Devsloka Anti-Slop guide for building landing pages that don't look AI-generated. Start with workflow, then read the topics it points to: catalog (which block fits which section), presets (art directions), craft (spacing and type), motion, anti-slop (ban list and review rubric), customize (editing installed components), linework and ascii (illustrations) and seo.",
      inputSchema: z.object({
        topic: z.enum(Object.keys(GUIDE_TOPICS) as [GuideTopic, ...GuideTopic[]]).default("workflow"),
      }),
      annotations,
    },
    async ({ topic }) => {
      const guide = await readGuide(GUIDE_TOPICS[topic]);
      if (topic !== "workflow") return text(guide);
      return text(
        [
          `The guide mentions files in references/. Read them with this tool's topic argument: ${Object.keys(GUIDE_TOPICS).slice(1).join(", ")}.`,
          `The files in scripts/ aren't available here. They come with the installable skill: ${siteUrl("skill")}`,
          guide.replace(/^---\n[\s\S]*?\n---\n/, "").trim(),
        ].join("\n\n")
      );
    }
  );
}

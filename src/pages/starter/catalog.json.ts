// starter/catalog.json: every project of the site and its detection rule, read by Starter (juju35/ha-starter) every
// 12 hours. See src/lib/starter.mjs and src/data/starter-rules.yaml.
import type { APIRoute } from "astro";
import { load } from "js-yaml";
import rawRules from "../../data/starter-rules.yaml?raw";
import { categories, projects, shotUrl } from "../../lib/projects";
import { latestRelease } from "../../lib/releases";
import { catalogProject, haIcon, ruleErrors } from "../../lib/starter.mjs";

const rules = (load(rawRules) ?? {}) as Record<string, Record<string, unknown>>;

export const GET: APIRoute = async () => {
  const errors = ruleErrors(rules, projects);
  if (errors.length) throw new Error(`starter-rules.yaml:\n${errors.join("\n")}`);
  const list = await Promise.all(
    projects.map(async (p) => {
      const rel = await latestRelease(p);
      const file = p.hero?.src ?? p.screenshots?.[0]?.src;
      return catalogProject(p, {
        rule: rules[p.slug],
        version: rel?.tag.replace(/^v/, "") ?? null,
        image: file ? shotUrl(p, file) : null,
      });
    }),
  );
  const body = {
    version: 1,
    generated: new Date().toISOString(),
    categories: categories.map((c) => ({ id: c.id, label: c.label, icon: haIcon(c.icon) })),
    projects: list,
  };
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};

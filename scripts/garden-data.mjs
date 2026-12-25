// What the garden of the profile README grows from (src/lib/garden.mjs), written to src/data/garden.json:
//
//   GITHUB_TOKEN=… node scripts/garden-data.mjs [out.json]
//
// - days: pull requests of juju35 merged each day of the last 53 weeks, and `merged`, all of them;
// - stars: the stars of all his public repositories, added up at the end of each week (the date of each star).
// GraphQL, a dozen requests in all. deploy.yml runs it before each build; if it fails, the committed snapshot is used.
import { writeFile } from "node:fs/promises";

const OWNER = "juju35";
const OUT = process.argv[2] ?? "src/data/garden.json";
const DAY = 864e5;
const iso = (t) => new Date(t).toISOString().slice(0, 10);

async function query(q, variables = {}) {
  const res = await fetch(process.env.GITHUB_GRAPHQL_URL ?? "https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json", "User-Agent": "homeassistant-projects" },
    body: JSON.stringify({ query: q, variables }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.errors) throw new Error(`GitHub GraphQL ${res.status}: ${JSON.stringify(body.errors ?? body).slice(0, 300)}`);
  return body.data;
}

const today = Date.parse(`${iso(Date.now())}T00:00Z`);
const start = today - (new Date(today).getUTCDay() + 52 * 7) * DAY;

// Merged pull requests, fifty days a request
const search = (range) => `search(type: ISSUE, query: "author:${OWNER} is:pr is:merged is:public${range}") { issueCount }`;
const merged = (await query(`{ ${search("")} }`)).search.issueCount;
const days = {};
for (let from = start; from <= today; from += 50 * DAY) {
  const dates = Array.from({ length: 50 }, (_, i) => from + i * DAY).filter((t) => t <= today).map(iso);
  const data = await query(`{ ${dates.map((d, i) => `d${i}: ${search(` merged:${d}`)}`).join("\n")} }`);
  dates.forEach((d, i) => { if (data[`d${i}`].issueCount) days[d] = data[`d${i}`].issueCount; });
}

// The date of every star
const PAGE = "pageInfo { hasNextPage endCursor }";
const starred = [];
for (let after = null, more = true; more; ) {
  const { repositories: r } = (await query(
    `query($after: String) { user(login: "${OWNER}") { repositories(first: 50, after: $after, ownerAffiliations: OWNER, privacy: PUBLIC) {
      ${PAGE} nodes { name stargazers(first: 100) { ${PAGE} edges { starredAt } } } } } }`, { after })).user;
  for (const repo of r.nodes) {
    let s = repo.stargazers;
    starred.push(...s.edges);
    while (s.pageInfo.hasNextPage) {
      s = (await query(`query($name: String!, $after: String) { repository(owner: "${OWNER}", name: $name) { stargazers(first: 100, after: $after) { ${PAGE} edges { starredAt } } } }`,
        { name: repo.name, after: s.pageInfo.endCursor })).repository.stargazers;
      starred.push(...s.edges);
    }
  }
  ({ hasNextPage: more, endCursor: after } = r.pageInfo);
}
const dates = starred.map((e) => e.starredAt.slice(0, 10)).sort();
const stars = [];
for (let t = start + 6 * DAY; t < today + 7 * DAY; t += 7 * DAY) {
  const date = iso(Math.min(t, today));
  const total = dates.filter((d) => d <= date).length;
  if (total) stars.push({ date, total });
}

if (!merged || !stars.length) throw new Error("nothing found: the snapshot is kept");
await writeFile(OUT, `${JSON.stringify({ generated: iso(today), merged, stars, days }, null, 1)}\n`);
console.log(`${merged} merged pull requests, ${dates.length} stars since ${dates[0]}; stars by week: ${stars.map((s) => s.total).join(" ")}`);

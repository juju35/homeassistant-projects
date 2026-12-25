// The figures the garden was drawn from: scripts/garden-data.mjs reads them back to add the stars of the day to their history.
import type { APIRoute } from "astro";
import garden from "../../data/garden.json";

export const GET: APIRoute = () => new Response(JSON.stringify(garden), { headers: { "Content-Type": "application/json" } });

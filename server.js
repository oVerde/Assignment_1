import http from "http";
import { exec } from "child_process";

const server = http.createServer(async (req, res) => {
  const [, , typePart] = req.url.split("/");
  const [type, query] = typePart?.split("?") || [];
  const format = query?.includes("html") ? "html" : "json";

  const r = await fetch(`https://pokeapi.co/api/v2/type/${type}`);
  const data = await r.json();
  const pokes = data.pokemon.slice(0, 40);

  const weights = await Promise.all(
    pokes.map(async p => (await (await fetch(p.pokemon.url)).json()).weight)
  );

  const avg = weights.reduce((a, b) => a + b, 0) / weights.length;

  if (format === "html") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`
      <h1>${type.toUpperCase()}</h1>
      <p>Pokémons: ${weights.length}</p>
      <p>Peso médio: ${avg.toFixed(2)}</p>
    `);
  } else {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ type, count: weights.length, avg: avg.toFixed(2) }));
  }
});

server.listen(3000, () => {
  exec("start http://localhost:3000/type/fire?format=html");
});

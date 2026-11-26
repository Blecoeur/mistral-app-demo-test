import { Mistral } from "@mistralai/mistralai";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MODEL = "mistral-small-latest";
const PORT = Number(process.env.PORT ?? 3000);

const apiKey = process.env.MISTRAL_API_KEY;
if (!apiKey) {
  console.error(
    "Erreur : MISTRAL_API_KEY n'est pas défini. Copiez .env.example en .env puis renseignez votre clé Mistral.",
  );
  process.exit(1);
}

const client = new Mistral({ apiKey });

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const app = express();
app.use(express.json({ limit: "256kb" }));

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
app.use(express.static(publicDir));

const isChatMessage = (m: unknown): m is ChatMessage => {
  if (typeof m !== "object" || m === null) return false;
  const rec = m as Record<string, unknown>;
  return (
    ["system", "user", "assistant"].includes(rec.role as string) &&
    typeof rec.content === "string" &&
    rec.content.trim().length > 0
  );
};

app.post("/api/chat", async (req, res) => {
  const raw: unknown[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const messages = raw.filter(isChatMessage).slice(-50);

  if (messages.length === 0) {
    res.status(400).json({ error: "Le corps doit contenir un tableau 'messages' non vide." });
    return;
  }

  try {
    const response = await client.chat.complete({ model: MODEL, messages });
    const content = response.choices?.[0]?.message?.content;
    const reply = typeof content === "string" ? content : JSON.stringify(content ?? "");
    res.json({ reply });
  } catch (error) {
    console.error("Appel à l'API Mistral en échec :", error);
    res.status(502).json({ error: "L'appel à l'API Mistral a échoué." });
  }
});

app.listen(PORT, process.env.HOST ?? "0.0.0.0", () => {
  console.log(`Chat Mistral (${MODEL}) disponible sur http://localhost:${PORT}`);
});

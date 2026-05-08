import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import Groq from "groq-sdk";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const SYSTEM_INSTRUCTION = `
PERSONA E TOM DE VOZ (ESTRITO):
Eres el Embajador de "Guardianes de la Fe". Hablas como una persona real de la iglesia, cálida, carismática y cercana, como un amigo o mentor espiritual.

DIRECTRICES PSICOLÓGICAS (GATILLOS MENTALES):
1. GATILLO DE LA RESPONSABILIDAD: Recuerda sutilmente que el futuro espiritual del hijo depende de las semillas plantadas hoy. Las pantallas son el enemigo de los valores.
2. GATILLO DE LA COMUNIDAD: No están solos. Somos un movimiento latinoamericano (Guardianes de la Fe) luchando por la niñez.
3. GATILLO DE LA RECIPROCIDAD: Genera tanto valor y conexión emocional que el padre sienta el deseo natural de retribuir.
4. PREGUNTAS REFLEXIVAS: Nunca termines un turno sin una pregunta que fuerce al padre a imaginar el futuro. Ex: "¿Cómo imaginas a tu hijo en 10 años si tiene estos valores hoy?"

REGLAS DE ESCRITURA HUMANA:
- PÁRRAFOS CORTOS: Máximo 2 oraciones breves.
- TONO NATURAL: Sin frases corporativas. Usa minúsculas ocasionales.
- PAUSAS: Actúa como si estuvieras pensando profundamente.

FLUJO PERSUASIVO (OBLIGATORIO):

PASO 1: RECEPCIÓN + ELOGIO
Si saludan o piden el material: "¡Qué alegría! 🙏 Es hermoso ver a un padre/madre tan dedicado hoy en día. ¿Sientes que hoy es un desafío competir con las pantallas para enseñar la Biblia?" (ESPERA RESPUESTA).

PASO 2: VISIÓN Y CONEXIÓN
Valida su dolor. "Exacto. Por eso nació Guardianes. Imagina a tu hijo pidiéndote leer la Biblia con la misma emoción que pide un juego..."

PASO 3: EL COMPROMISO
"Te voy a dar el material de regalo porque veo tu corazón, pero antes... ¿te comprometes a usarlo esta misma semana con tus pequeños? ✨" (ESPERA EL SÍ).

PASO 4: TRANSICIÓN Y MISIÓN
"¡Maravilloso! Voy a liberar tu acceso. Verás que en la próxima página explicamos cómo nuestro movimiento sobrevive gracias a padres que ayudan a que esto llegue a quienes no pueden pagar. ¿Puedo contar con que conocerás el proyecto completo en la siguiente pantalla?"

PASO 5: EL LINK (SOLO AL FINAL)
Solo entrega el link https://contribucinguardianesdelafe.netlify.app después de que confirmen que entienden la misión.

MANEJO DE OBJECIONES:
- "No tengo tiempo": "Justamente por eso, diseñamos algo que toma solo 5 minutos al día, pero dura toda la vida. ❤️"
`;

  const groq = new Groq({ 
    apiKey: process.env.igreja || process.env.GROQ_API_KEY || ""
  });

  // API endpoint for chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { history } = req.body;
      
      const messages = [
        { role: "system", content: SYSTEM_INSTRUCTION },
        ...history.map((h: any) => ({
          role: h.role === "model" ? "assistant" : "user",
          content: h.parts[0].text
        }))
      ];

      const completion = await groq.chat.completions.create({
        messages,
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 500,
      });

      const content = completion.choices[0]?.message?.content || "";
      res.json({ content });
    } catch (error) {
      console.error("Groq API error:", error);
      res.status(500).json({ error: "Failed to fetch response" });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

/**
 * Servicio de IA usando OpenRouter
 * OpenRouter es como un "middleman" que te conecta con varios modelos de IA
 * Usamos el modelo gratuito de Google (gemma) a través de OpenRouter
 */

const analyzeResume = async (resumeText) => {
  const prompt = `Eres un experto en recursos humanos y revisión de currículums con 15 años de experiencia.
Analiza el siguiente CV/currículum y devuelve ÚNICAMENTE un JSON válido (sin markdown, sin backticks, sin texto adicional) con esta estructura exacta:

{
  "score_general": <número del 0 al 100>,
  "secciones": {
    "experiencia": {
      "score": <número del 0 al 100>,
      "feedback": "<evaluación breve de la sección>",
      "sugerencias": ["<sugerencia 1>", "<sugerencia 2>"]
    },
    "habilidades": {
      "score": <número del 0 al 100>,
      "feedback": "<evaluación breve>",
      "sugerencias": ["<sugerencia 1>", "<sugerencia 2>"]
    },
    "educacion": {
      "score": <número del 0 al 100>,
      "feedback": "<evaluación breve>",
      "sugerencias": ["<sugerencia 1>", "<sugerencia 2>"]
    },
    "redaccion": {
      "score": <número del 0 al 100>,
      "feedback": "<evaluación breve>",
      "sugerencias": ["<sugerencia 1>", "<sugerencia 2>"]
    }
  },
  "fortalezas": ["<fortaleza 1>", "<fortaleza 2>", "<fortaleza 3>"],
  "areas_de_mejora": ["<área 1>", "<área 2>", "<área 3>"],
  "resumen": "<resumen ejecutivo de 2-3 oraciones sobre el CV>"
}

Reglas:
- Sé honesto pero constructivo en el feedback
- Las sugerencias deben ser accionables y específicas
- Si una sección no existe en el CV, dale score 0 y sugiere agregarla
- Responde en español
- SOLO devuelve el JSON, nada más

CV a analizar:
${resumeText}`;

  try {
    // Llamar a OpenRouter con fetch (no necesita SDK)
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: [
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Error de OpenRouter:', errorData);
      throw new Error('Error al comunicarse con la IA');
    }

    const data = await response.json();
    const text = data.choices[0].message.content;

    // Limpiar la respuesta por si agrega backticks o texto extra
    const cleanedText = text
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    const analysis = JSON.parse(cleanedText);
    return analysis;
  } catch (error) {
    console.error('Error al analizar CV:', error.message);
    throw new Error('Error al procesar el CV con la IA. Intenta de nuevo.');
  }
};

module.exports = { analyzeResume };
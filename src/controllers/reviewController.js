const { analyzeResume } = require('../services/aiService');

// Cargar pdfjs-dist de forma compatible con Node.js
async function extractTextFromPDF(buffer) {
  // Importar dinámicamente (pdfjs-dist usa módulos ES en versiones nuevas)
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

  // Convertir el buffer a Uint8Array para que pdfjs lo entienda
  const data = new Uint8Array(buffer);
  const doc = await pdfjsLib.getDocument({ data }).promise;

  let fullText = '';

  // Recorrer cada página del PDF y extraer el texto
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map(item => item.str).join(' ');
    fullText += pageText + '\n';
  }

  return fullText;
}

/**
 * Recibe un PDF, extrae el texto y lo manda a Gemini para análisis
 * Flujo: PDF → texto → Gemini → JSON con feedback
 */
const reviewResume = async (req, res) => {
  try {
    // Verificar que se subió un archivo
    if (!req.file) {
      return res.status(400).json({
        error: 'No se recibió ningún archivo. Sube un PDF.',
      });
    }

    // Extraer texto del PDF
    const resumeText = await extractTextFromPDF(req.file.buffer);

    // Verificar que el PDF tenga texto (no sea una imagen escaneada)
    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({
        error: 'El PDF no contiene suficiente texto. Asegúrate de que no sea una imagen escaneada.',
      });
    }

    // Truncar el texto a 5000 caracteres para no exceder límites de la API
    const truncatedText = resumeText.substring(0, 5000);

    // Enviar a Gemini para análisis
    const analysis = await analyzeResume(truncatedText);

    // Devolver el análisis al frontend
    res.json({
      success: true,
      analysis,
      metadata: {
        filename: req.file.originalname,
        size: req.file.size,
        textLength: resumeText.length,
      },
    });
  } catch (error) {
    console.error('Error en reviewResume:', error.message);

    // Manejar error específico de multer (archivo muy grande)
    if (error.message.includes('File too large')) {
      return res.status(400).json({
        error: 'El archivo es muy grande. El máximo es 2MB.',
      });
    }

    res.status(500).json({
      error: error.message || 'Error interno del servidor',
    });
  }
};

module.exports = { reviewResume };
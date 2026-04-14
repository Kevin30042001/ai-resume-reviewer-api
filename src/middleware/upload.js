const multer = require('multer');

// Guardar el archivo en memoria (no en disco) — más rápido para procesarlo
// Es como cuando Firebase Storage recibe un archivo antes de guardarlo
const storage = multer.memoryStorage();

// Filtro: solo aceptar archivos PDF
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos PDF'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // Máximo 2MB
  },
});

module.exports = upload;
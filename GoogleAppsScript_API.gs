// ─────────────────────────────────────────────
//  CONFIGURACIÓN  ← Poné el ID del Spreadsheet para JEFES de SALA
// ─────────────────────────────────────────────
var SHEET_ID = "TU_SPREADSHEET_ID_AQUI"; 

// ─────────────────────────────────────────────
//  ENCABEZADOS CUESTIONARIO JEFES
// ─────────────────────────────────────────────
var HEADERS_JEFES = [
  "Timestamp", "Sala", "Fecha", "Jefe de Sala",
  "1. Nivel de Visitas",
  "1. Días/Horarios Menor Concurrencia",
  "1. Perfil Cliente Mayoritario",
  "1. Perfil Cliente Perdido",
  "1. Razones Bajas Visitas",
  "2. Análisis del Cliente",
  "3. Propuesta 1",
  "3. Propuesta 2",
  "3. Propuesta 3",
  "4. Experiencia en Sala"
];

/**
 * Maneja solicitudes POST (API)
 */
function doPost(e) {
  var response;
  try {
    var payload = JSON.parse(e.postData.contents);
    response = guardarCuestionarioJefe(payload);
  } catch (err) {
    response = { ok: false, error: err.toString() };
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Lógica de guardado para Jefes de Sala
 */
function guardarCuestionarioJefe(datos) {
  try {
    if (!SHEET_ID || SHEET_ID === "TU_SPREADSHEET_ID_AQUI") {
      throw new Error("El SHEET_ID no está configurado en el Script de Jefes.");
    }
    
    var ss = SpreadsheetApp.openById(SHEET_ID);
    // En este caso, como es un Excel separado, podemos usar la primera hoja o una llamada "General"
    var sheetName = datos.sala || "General";
    var sheet = ss.getSheetByName(sheetName);
    
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS_JEFES);
      var headerRange = sheet.getRange(1, 1, 1, HEADERS_JEFES.length);
      headerRange.setFontWeight("bold").setBackground("#ffb703").setFontColor("#000000");
      sheet.setFrozenRows(1);
    }

    var row = [
      new Date(),
      datos.sala,
      datos.fecha,
      datos.jefe,
      datos.nivelVisitas,
      datos.horariosBajos,
      datos.perfiles,
      datos.perfilesPerdidos,
      datos.razonesBajas,
      datos.analisis,
      datos.promo1,
      datos.promo2,
      datos.promo3,
      datos.experiencia
    ];

    sheet.appendRow(row);
    return { ok: true, fila: sheet.getLastRow() };

  } catch (e) {
    return { ok: false, error: e.toString() };
  }
}

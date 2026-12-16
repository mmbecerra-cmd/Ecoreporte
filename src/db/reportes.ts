import type { SQLiteDatabase } from 'expo-sqlite';

export type ReporteNuevo = {
  titulo: string;
  categoria: string;
  barrio: string;
};

export type Reporte = ReporteNuevo & {
  id: number;
  usuario_id: number | null;
  resuelto: boolean;
  creado_en: string;
};

type ReporteFila = Omit<Reporte, 'resuelto'> & {
  resuelto: number;
};

export const CATEGORIAS = [
  'Residuos sólidos',
  'Contaminación de ríos',
  'Áreas verdes',
  'Ruido / Aire',
] as const;
const CATEGORIAS_VALIDAS: readonly string[] = CATEGORIAS;

export function validarReporte(reporte: ReporteNuevo): string | null {
  if (reporte.titulo.trim().length < 4) {
    return 'El título debe tener al menos 4 caracteres.';
  }
  if (!CATEGORIAS_VALIDAS.includes(reporte.categoria)) {
    return 'Selecciona una categoría válida.';
  }
  if (reporte.barrio.trim().length < 2) {
    return 'Indica el barrio donde ocurre el problema.';
  }
  return null;
}

export async function listarReportes(db: SQLiteDatabase, usuarioId: number): Promise<Reporte[]> {
  const filas = await db.getAllAsync<ReporteFila>(
    'SELECT id, titulo, categoria, barrio, resuelto, creado_en, usuario_id FROM reportes WHERE usuario_id = ? ORDER BY id DESC',
    usuarioId
  );
  return filas.map((fila) => ({ ...fila, resuelto: fila.resuelto === 1 }));
}

export async function getReportePorId(db: SQLiteDatabase, id: number, usuarioId: number): Promise<Reporte | null> {
  const fila = await db.getFirstAsync<ReporteFila>(
    'SELECT id, titulo, categoria, barrio, resuelto, creado_en, usuario_id FROM reportes WHERE id = ? AND usuario_id = ?',
    id,
    usuarioId
  );
  return fila ? { ...fila, resuelto: fila.resuelto === 1 } : null;
}

export async function crearReporte(
  db: SQLiteDatabase,
  usuarioId: number,
  reporte: ReporteNuevo
): Promise<number> {
  const resultado = await db.runAsync(
    'INSERT INTO reportes (titulo, categoria, barrio, creado_en, usuario_id) VALUES (?, ?, ?, ?, ?)',
    reporte.titulo.trim(),
    reporte.categoria,
    reporte.barrio.trim(),
    new Date().toISOString(),
    usuarioId
  );
  return resultado.lastInsertRowId;
}

export async function cambiarEstadoReporte(
  db: SQLiteDatabase,
  id: number,
  usuarioId: number,
  resuelto: boolean
): Promise<void> {
  await db.runAsync('UPDATE reportes SET resuelto = ? WHERE id = ? AND usuario_id = ?', resuelto ? 1 : 0, id, usuarioId);
}

export async function eliminarReporte(db: SQLiteDatabase, id: number, usuarioId: number): Promise<void> {
  await db.runAsync('DELETE FROM reportes WHERE id = ? AND usuario_id = ?', id, usuarioId);
}

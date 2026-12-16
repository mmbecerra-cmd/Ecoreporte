import type { SQLiteDatabase } from 'expo-sqlite';

export type Usuario = { id: number; nombre: string; correo: string; creado_en: string };
export type UsuarioCredencial = Usuario & { hash: string; sal: string };

export async function crearUsuario(db: SQLiteDatabase, datos: { nombre: string; correo: string; hash: string; sal: string }): Promise<Usuario> {
  const nombre = datos.nombre.trim();
  const correo = datos.correo.trim().toLowerCase();
  const creadoEn = new Date().toISOString();
  const resultado = await db.runAsync(
    'INSERT INTO usuarios (nombre, correo, hash, sal, creado_en) VALUES (?, ?, ?, ?, ?)',
    nombre, correo, datos.hash, datos.sal, creadoEn
  );
  return { id: resultado.lastInsertRowId, nombre, correo, creado_en: creadoEn };
}

export async function obtenerUsuarioPorCorreo(db: SQLiteDatabase, correo: string): Promise<UsuarioCredencial | null> {
  return db.getFirstAsync<UsuarioCredencial>(
    'SELECT id, nombre, correo, hash, sal, creado_en FROM usuarios WHERE correo = ?',
    correo.trim().toLowerCase()
  );
}

export async function obtenerUsuarioPorSesion(db: SQLiteDatabase, token: string): Promise<Usuario | null> {
  return db.getFirstAsync<Usuario>(
    `SELECT usuarios.id, usuarios.nombre, usuarios.correo, usuarios.creado_en
     FROM sesiones INNER JOIN usuarios ON usuarios.id = sesiones.usuario_id
     WHERE sesiones.token = ? AND sesiones.expira_en > ?`,
    token, new Date().toISOString()
  );
}

export async function crearSesion(db: SQLiteDatabase, token: string, usuarioId: number, expiraEn: string): Promise<void> {
  await db.runAsync('DELETE FROM sesiones WHERE expira_en <= ?', new Date().toISOString());
  await db.runAsync('INSERT INTO sesiones (token, usuario_id, expira_en) VALUES (?, ?, ?)', token, usuarioId, expiraEn);
}

export async function eliminarSesion(db: SQLiteDatabase, token: string): Promise<void> {
  await db.runAsync('DELETE FROM sesiones WHERE token = ?', token);
}

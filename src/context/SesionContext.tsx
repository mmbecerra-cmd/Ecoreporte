import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { crearSesion, crearUsuario, eliminarSesion, obtenerUsuarioPorCorreo, obtenerUsuarioPorSesion, type Usuario } from '@/db/usuarios';
import { crearCredencial, crearTokenSesion, verificarContrasena } from '@/seguridad/cifrado';
import { borrarTokenSesion, guardarTokenSesion, obtenerTokenSesion } from '@/storage/sesion';

type SesionContexto = {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  registrar: (nombre: string, correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
};

const ContextoSesion = createContext<SesionContexto | null>(null);
const DURACION_SESION_DIAS = 14;

export function SesionProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    const restaurar = async () => {
      try {
        const token = await obtenerTokenSesion();
        if (!token) return;
        const usuarioSesion = await obtenerUsuarioPorSesion(db, token);
        if (usuarioSesion) {
          if (activo) setUsuario(usuarioSesion);
        } else {
          await borrarTokenSesion();
        }
      } catch {
        await borrarTokenSesion().catch(() => undefined);
      } finally {
        if (activo) setCargando(false);
      }
    };
    void restaurar();
    return () => { activo = false; };
  }, [db]);

  const activarSesion = useCallback(async (cuenta: Usuario) => {
    const token = crearTokenSesion();
    const expiraEn = new Date(Date.now() + DURACION_SESION_DIAS * 24 * 60 * 60 * 1000).toISOString();
    await crearSesion(db, token, cuenta.id, expiraEn);
    try {
      await guardarTokenSesion(token);
      setUsuario(cuenta);
    } catch (error) {
      await eliminarSesion(db, token).catch(() => undefined);
      throw error;
    }
  }, [db]);

  const iniciarSesion = useCallback(async (correo: string, contrasena: string) => {
    const cuenta = await obtenerUsuarioPorCorreo(db, correo);
    const valida = cuenta && await verificarContrasena(contrasena, cuenta.sal, cuenta.hash);
    if (!cuenta || !valida) throw new Error('El correo o la contraseña no son correctos.');
    await activarSesion(cuenta);
  }, [activarSesion, db]);

  const registrar = useCallback(async (nombre: string, correo: string, contrasena: string) => {
    const credencial = await crearCredencial(contrasena);
    let cuenta: Usuario;
    try {
      cuenta = await crearUsuario(db, { nombre, correo, ...credencial });
    } catch (error) {
      if (String(error).toLowerCase().includes('unique')) {
        throw new Error('Ya existe una cuenta con ese correo electrónico.');
      }
      throw error;
    }
    await activarSesion(cuenta);
  }, [activarSesion, db]);

  const cerrarSesion = useCallback(async () => {
    const token = await obtenerTokenSesion().catch(() => null);
    if (token) await eliminarSesion(db, token).catch(() => undefined);
    await borrarTokenSesion().catch(() => undefined);
    setUsuario(null);
  }, [db]);

  const valor = useMemo(() => ({ usuario, cargando, iniciarSesion, registrar, cerrarSesion }), [usuario, cargando, iniciarSesion, registrar, cerrarSesion]);
  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export function useSesion(): SesionContexto {
  const contexto = useContext(ContextoSesion);
  if (!contexto) throw new Error('useSesion debe utilizarse dentro de SesionProvider.');
  return contexto;
}

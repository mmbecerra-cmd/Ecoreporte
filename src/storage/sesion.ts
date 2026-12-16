import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const CLAVE_SESION = '@ecoreporte/sesion';

export async function obtenerTokenSesion(): Promise<string | null> {
  if (Platform.OS === 'web') return typeof window === 'undefined' ? null : window.sessionStorage.getItem(CLAVE_SESION);
  return SecureStore.getItemAsync(CLAVE_SESION);
}

export async function guardarTokenSesion(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') throw new Error('El almacenamiento web no está disponible.');
    window.sessionStorage.setItem(CLAVE_SESION, token);
    return;
  }
  await SecureStore.setItemAsync(CLAVE_SESION, token);
}

export async function borrarTokenSesion(): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.sessionStorage.removeItem(CLAVE_SESION);
    return;
  }
  await SecureStore.deleteItemAsync(CLAVE_SESION);
}

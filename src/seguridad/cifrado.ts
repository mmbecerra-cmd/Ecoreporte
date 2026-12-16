import * as Crypto from 'expo-crypto';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';

const ITERACIONES_PBKDF2 = 310_000;
const LONGITUD_SAL = 16;

function aHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function desdeHex(hex: string): Uint8Array {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) return new Uint8Array();
  return Uint8Array.from(hex.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16));
}

async function derivarHash(contrasena: string, sal: Uint8Array): Promise<string> {
  const hash = await pbkdf2Async(sha256, contrasena.normalize('NFKC'), sal, { c: ITERACIONES_PBKDF2, dkLen: 32 });
  return aHex(hash);
}

export async function crearCredencial(contrasena: string): Promise<{ hash: string; sal: string }> {
  const sal = await Crypto.getRandomBytesAsync(LONGITUD_SAL);
  return { hash: await derivarHash(contrasena, sal), sal: aHex(sal) };
}

export async function verificarContrasena(contrasena: string, salHex: string, hashEsperado: string): Promise<boolean> {
  const sal = desdeHex(salHex);
  if (sal.length !== LONGITUD_SAL || !/^[0-9a-f]{64}$/i.test(hashEsperado)) return false;
  const hash = await derivarHash(contrasena, sal);
  let diferencia = 0;
  for (let indice = 0; indice < hash.length; indice += 1) {
    diferencia |= hash.charCodeAt(indice) ^ hashEsperado.charCodeAt(indice);
  }
  return diferencia === 0;
}

export function crearTokenSesion(): string {
  return Crypto.randomUUID();
}

export type DatosRegistro = {
  nombre: string;
  correo: string;
  contrasena: string;
  confirmarContrasena: string;
};

export function normalizarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

export function validarCorreo(correo: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizarCorreo(correo))
    ? null
    : 'Ingresa un correo electrónico válido.';
}

export function validarContrasena(contrasena: string): string | null {
  if (contrasena.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
  if (contrasena.length > 128) return 'La contraseña no puede superar 128 caracteres.';
  if (!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(contrasena) || !/\d/.test(contrasena)) {
    return 'Incluye al menos una letra y un número.';
  }
  return null;
}

export function validarRegistro(datos: DatosRegistro): string | null {
  if (datos.nombre.trim().length < 3) return 'El nombre debe tener al menos 3 caracteres.';
  const errorCorreo = validarCorreo(datos.correo);
  if (errorCorreo) return errorCorreo;
  const errorContrasena = validarContrasena(datos.contrasena);
  if (errorContrasena) return errorContrasena;
  if (datos.contrasena !== datos.confirmarContrasena) return 'Las contraseñas no coinciden.';
  return null;
}

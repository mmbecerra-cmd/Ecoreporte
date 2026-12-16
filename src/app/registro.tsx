import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Link, Redirect } from 'expo-router';

import Campo from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { estilosAuth as styles } from '@/constants/estilosAuth';
import { useSesion } from '@/context/SesionContext';
import { validarRegistro } from '@/seguridad/validacion';

export default function RegistroScreen() {
  const { usuario, cargando, registrar } = useSesion();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Redirect href="/(tabs)" />;
  if (cargando) return <View style={styles.cargando}><ActivityIndicator size="large" color={Colores.primario} /><Text style={styles.descripcion}>Preparando tu espacio…</Text></View>;

  const crearCuenta = async () => {
    const validacion = validarRegistro({ nombre, correo, contrasena, confirmarContrasena: confirmacion });
    if (validacion) { setError(validacion); return; }
    setEnviando(true);
    setError(null);
    try { await registrar(nombre, correo, contrasena); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo crear la cuenta.'); }
    finally { setEnviando(false); }
  };

  return (
    <ScrollView contentContainerStyle={styles.pagina} keyboardShouldPersistTaps="handled">
      <View style={styles.envoltura}>
        <View style={styles.identidad}><View style={styles.marca}><Text style={styles.marcaTexto}>🌿</Text></View><Text style={styles.lugar}>CUENCA · ECUADOR</Text></View>
        <View style={styles.tarjeta}>
          <Text style={styles.titulo}>Crea tu cuenta</Text>
          <Text style={styles.descripcion}>Únete a las personas que mantienen Cuenca más limpia y verde.</Text>
          <Campo etiqueta="Nombre" autoCapitalize="words" autoComplete="name" onChangeText={setNombre} placeholder="Tu nombre" value={nombre} />
          <Campo etiqueta="Correo electrónico" autoCapitalize="none" autoComplete="email" keyboardType="email-address" onChangeText={setCorreo} placeholder="nombre@correo.com" value={correo} />
          <Campo etiqueta="Contraseña" autoComplete="new-password" onChangeText={setContrasena} placeholder="Al menos 8 caracteres" secureTextEntry value={contrasena} />
          <Campo etiqueta="Confirma la contraseña" autoComplete="new-password" onChangeText={setConfirmacion} onSubmitEditing={() => void crearCuenta()} placeholder="Repite tu contraseña" returnKeyType="go" secureTextEntry value={confirmacion} />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Pressable accessibilityRole="button" disabled={enviando} onPress={() => void crearCuenta()} style={({ pressed, hovered }) => [styles.boton, hovered && styles.botonHover, pressed && styles.botonActivo, enviando && styles.botonDeshabilitado]}>
            {enviando ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.textoBoton}>Crear cuenta</Text>}
          </Pressable>
        </View>
        <View style={styles.pie}><Text style={styles.pieTexto}>¿Ya tienes cuenta?</Text><Link asChild href="/login"><Pressable><Text style={styles.enlace}>Inicia sesión</Text></Pressable></Link></View>
      </View>
    </ScrollView>
  );
}

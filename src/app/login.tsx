import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Link, Redirect } from 'expo-router';

import Campo from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { estilosAuth as styles } from '@/constants/estilosAuth';
import { useSesion } from '@/context/SesionContext';

export default function LoginScreen() {
  const { usuario, cargando, iniciarSesion } = useSesion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Redirect href="/(tabs)" />;
  if (cargando) return <View style={styles.cargando}><ActivityIndicator size="large" color={Colores.primario} /><Text style={styles.descripcion}>Preparando tu espacio…</Text></View>;

  const entrar = async () => {
    setEnviando(true);
    setError(null);
    try { await iniciarSesion(correo, contrasena); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo iniciar sesión.'); }
    finally { setEnviando(false); }
  };

  return (
    <ScrollView contentContainerStyle={styles.pagina} keyboardShouldPersistTaps="handled">
      <View style={styles.envoltura}>
        <View style={styles.identidad}><View style={styles.marca}><Text style={styles.marcaTexto}>🌿</Text></View><Text style={styles.lugar}>CUENCA · ECUADOR</Text></View>
        <View style={styles.tarjeta}>
          <Text style={styles.titulo}>Qué gusto verte</Text>
          <Text style={styles.descripcion}>Inicia sesión para continuar cuidando tu comunidad.</Text>
          <Campo etiqueta="Correo electrónico" autoCapitalize="none" autoComplete="email" keyboardType="email-address" onChangeText={setCorreo} placeholder="nombre@correo.com" returnKeyType="next" value={correo} />
          <Campo etiqueta="Contraseña" autoComplete="password" onChangeText={setContrasena} onSubmitEditing={() => void entrar()} placeholder="Tu contraseña" returnKeyType="go" secureTextEntry value={contrasena} />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Pressable accessibilityRole="button" disabled={enviando} onPress={() => void entrar()} style={({ pressed, hovered }) => [styles.boton, hovered && styles.botonHover, pressed && styles.botonActivo, enviando && styles.botonDeshabilitado]}>
            {enviando ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.textoBoton}>Iniciar sesión</Text>}
          </Pressable>
        </View>
        <View style={styles.pie}><Text style={styles.pieTexto}>¿Aún no tienes cuenta?</Text><Link asChild href="/registro"><Pressable><Text style={styles.enlace}>Crear cuenta</Text></Pressable></Link></View>
      </View>
    </ScrollView>
  );
}

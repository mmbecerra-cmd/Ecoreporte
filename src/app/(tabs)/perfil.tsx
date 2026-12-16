import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { guardarPerfil, obtenerPerfil, validarPerfil, type Perfil } from '@/storage/perfil';

export default function PerfilScreen() {
  const { usuario, cerrarSesion } = useSesion();
  const [perfil, setPerfil] = useState<Perfil>({ nombre: '', barrio: '', correo: '' });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    if (!usuario) return;
    obtenerPerfil(usuario.id).then((value) => { if (activo) setPerfil({ ...value, nombre: value.nombre || usuario.nombre, correo: value.correo || usuario.correo }); })
      .catch((cause) => { if (activo) setMensaje(`No se pudo leer el perfil. ${String(cause)}`); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [usuario]);

  const guardar = async () => {
    if (!usuario) return;
    const validacion = validarPerfil(perfil);
    if (validacion) { setMensaje(validacion); return; }
    setGuardando(true); setMensaje(null);
    try { await guardarPerfil(usuario.id, perfil); setMensaje('Perfil guardado correctamente.'); }
    catch (cause) { setMensaje(`No se pudo guardar el perfil. ${String(cause)}`); }
    finally { setGuardando(false); }
  };

  if (!usuario) return null;

  if (cargando) return <View style={styles.loading}><ActivityIndicator size="large" color={Colores.primario} /><Text style={styles.muted}>Cargando perfil…</Text></View>;
  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.heading}><Text style={styles.eyebrow}>TU CUENTA</Text><Text style={styles.title}>Mi perfil</Text><Text style={styles.muted}>Tus datos se guardan de forma privada en este dispositivo.</Text></View>
      <View style={styles.card}>
        <Text style={styles.avatar}>👤</Text>
        <Text style={styles.label}>Nombre</Text>
        <TextInput accessibilityLabel="Nombre" autoCapitalize="words" onChangeText={(nombre) => setPerfil((p) => ({ ...p, nombre }))} placeholder="Tu nombre" placeholderTextColor={Colores.textoSuave} style={styles.input} value={perfil.nombre} />
        <Text style={styles.label}>Barrio</Text>
        <TextInput accessibilityLabel="Barrio" autoCapitalize="words" onChangeText={(barrio) => setPerfil((p) => ({ ...p, barrio }))} placeholder="Tu barrio" placeholderTextColor={Colores.textoSuave} style={styles.input} value={perfil.barrio} />
        <Text style={styles.label}>Correo electrónico (opcional)</Text>
        <TextInput accessibilityLabel="Correo electrónico" autoCapitalize="none" keyboardType="email-address" onChangeText={(correo) => setPerfil((p) => ({ ...p, correo }))} placeholder="nombre@correo.com" placeholderTextColor={Colores.textoSuave} style={styles.input} value={perfil.correo} />
        {mensaje ? <Text style={mensaje === 'Perfil guardado correctamente.' ? styles.success : styles.error}>{mensaje}</Text> : null}
        <Pressable accessibilityRole="button" disabled={guardando} onPress={() => void guardar()} style={({ pressed, hovered }) => [styles.button, hovered && styles.buttonHover, pressed && styles.buttonPressed, guardando && styles.buttonDisabled]}>{guardando ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.buttonText}>Guardar perfil</Text>}</Pressable>
        <Pressable accessibilityRole="button" onPress={() => void cerrarSesion()} style={({ pressed, hovered }) => [styles.logoutButton, hovered && styles.logoutHover, pressed && styles.buttonPressed]}><Text style={styles.logoutText}>Cerrar sesión</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { alignSelf: 'center', backgroundColor: Colores.fondo, flexGrow: 1, maxWidth: 760, padding: 20, width: '100%' },
  heading: { marginBottom: 18, marginTop: 8 }, eyebrow: { color: Colores.primario, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  title: { color: Colores.texto, fontSize: 28, fontWeight: '800', marginTop: 5 }, muted: { color: Colores.textoSuave, fontSize: 14, lineHeight: 21, marginTop: 5 },
  card: { backgroundColor: '#FFFFFF', borderColor: Colores.borde, borderRadius: 16, borderWidth: 1, gap: 12, padding: 22, shadowColor: '#193B25', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.045, shadowRadius: 10 },
  avatar: { alignSelf: 'center', backgroundColor: '#E5F1E8', borderRadius: 40, fontSize: 30, marginBottom: 8, overflow: 'hidden', padding: 15 },
  label: { color: Colores.texto, fontSize: 14, fontWeight: '700', marginTop: 3 },
  input: { backgroundColor: '#F8FAF8', borderColor: '#D9E4DC', borderRadius: 12, borderWidth: 1, color: Colores.texto, fontSize: 15, minHeight: 50, paddingHorizontal: 15 },
  button: { alignItems: 'center', backgroundColor: '#1B5E20', borderRadius: 12, elevation: 2, justifyContent: 'center', marginTop: 8, minHeight: 50, shadowColor: '#123D17', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.16, shadowRadius: 5 },
  buttonHover: { backgroundColor: '#154A19' }, buttonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] }, buttonDisabled: { opacity: 0.65 },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' }, success: { color: Colores.exito, fontSize: 14 }, error: { color: Colores.error, fontSize: 14 },
  logoutButton: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E3D8D7', borderRadius: 12, borderWidth: 1, justifyContent: 'center', minHeight: 47 }, logoutHover: { backgroundColor: '#FFF6F5' }, logoutText: { color: '#9B352E', fontSize: 14, fontWeight: '700' },
  loading: { alignItems: 'center', backgroundColor: Colores.fondo, flex: 1, gap: 12, justifyContent: 'center' },
});

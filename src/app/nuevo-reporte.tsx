import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import * as Notifications from 'expo-notifications';

import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { CATEGORIAS, crearReporte, validarReporte } from '@/db/reportes';
import FuncionesNativasReporte from '@/components/FuncionesNativasReporte';

type UbicacionReporte = { latitude: number; longitude: number; accuracy: number | null };

export default function NuevoReporteScreen() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState<string>(CATEGORIAS[0]);
  const [barrio, setBarrio] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [ubicacion, setUbicacion] = useState<UbicacionReporte | null>(null);
  const [avisoNotificacion, setAvisoNotificacion] = useState<string | null>(null);

  const enviarNotificacion = async (reporteId: number) => {
    if (Platform.OS === 'web') {
      setAvisoNotificacion('Las notificaciones del dispositivo requieren app nativa. El reporte sí quedó guardado.');
      return;
    }
    const permisoActual = await Notifications.getPermissionsAsync();
    const permiso = permisoActual.granted ? permisoActual : await Notifications.requestPermissionsAsync();
    if (!permiso.granted) {
      setAvisoNotificacion('Reporte guardado. El permiso de notificaciones fue denegado.');
      return;
    }
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Reporte recibido en EcoReporte',
        body: 'Tu reporte #' + reporteId + ' quedó registrado para la comunidad de Cuenca.',
        data: { reporteId },
      },
      trigger: null,
    });
    setAvisoNotificacion('Notificación local vinculada al reporte #' + reporteId + '.');
  };

  const guardar = async (notificar = false) => {
    if (!usuario) return;
    const datos = { titulo, categoria, barrio };
    const validacion = validarReporte(datos);
    if (validacion) { setError(validacion); return; }
    setGuardando(true); setError(null);
    try {
      const reporteId = await crearReporte(db, usuario.id, datos);
      if (notificar) {
        try { await enviarNotificacion(reporteId); }
        catch { setAvisoNotificacion('Reporte guardado, pero no se pudo programar la notificación.'); }
      }
      router.back();
    }
    catch (cause) { setError(`No se pudo guardar el reporte. ${String(cause)}`); }
    finally { setGuardando(false); }
  };

  const guardarYNotificar = async () => {
    if (Platform.OS === 'web') {
      setAvisoNotificacion('La notificación local requiere la app nativa. Puedes probar foto y ubicación desde Web.');
      return;
    }
    await guardar(true);
  };

  if (!usuario) return <Redirect href="/login" />;

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.intro}><Text style={styles.eyebrow}>CUIDEMOS CUENCA</Text><Text style={styles.title}>Nuevo reporte</Text><Text style={styles.subtitle}>Cuéntanos qué ocurre para que tu comunidad pueda actuar.</Text></View>
      <View style={styles.card}>
        <Text style={styles.label}>Título del problema</Text>
        <TextInput accessibilityLabel="Título del reporte" onChangeText={setTitulo} placeholder="Ej. Residuos junto al río" placeholderTextColor={Colores.textoSuave} style={styles.input} value={titulo} />
        <Text style={styles.label}>Categoría</Text>
        <View style={styles.categories}>{CATEGORIAS.map((opcion) => { const selected = categoria === opcion; return <Pressable accessibilityRole="button" accessibilityState={{ selected }} key={opcion} onPress={() => setCategoria(opcion)} style={[styles.chip, selected && styles.selectedChip]}><Text style={[styles.chipText, selected && styles.selectedChipText]}>{opcion}</Text></Pressable>; })}</View>
        <Text style={styles.label}>Barrio o ubicación</Text>
        <TextInput accessibilityLabel="Barrio o ubicación" onChangeText={setBarrio} placeholder="Ej. El Vecino" placeholderTextColor={Colores.textoSuave} style={styles.input} value={barrio} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable accessibilityRole="button" disabled={guardando} onPress={() => void guardar()} style={({ pressed, hovered }) => [styles.button, hovered && styles.buttonHover, pressed && styles.buttonPressed, guardando && styles.buttonDisabled]}>{guardando ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.buttonText}>Publicar reporte</Text>}</Pressable>
      </View>
      <FuncionesNativasReporte
        fotoUri={fotoUri}
        onFotoChange={setFotoUri}
        onUbicacionChange={setUbicacion}
        onNotificar={guardarYNotificar}
      />
      {avisoNotificacion ? <Text accessibilityLiveRegion="polite" style={styles.notificationNotice}>{avisoNotificacion}</Text> : null}
      {ubicacion ? <Text style={styles.locationNotice}>Ubicación adjunta al formulario: {ubicacion.latitude.toFixed(5)}, {ubicacion.longitude.toFixed(5)}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { alignSelf: 'center', flexGrow: 1, maxWidth: 760, padding: 20, width: '100%' },
  intro: { marginBottom: 18 }, eyebrow: { color: Colores.primario, fontSize: 12, fontWeight: '800', letterSpacing: 1 }, title: { color: Colores.texto, fontSize: 28, fontWeight: '800', marginTop: 5 }, subtitle: { color: Colores.textoSuave, fontSize: 15, lineHeight: 22, marginTop: 5 },
  card: { backgroundColor: '#FFFFFF', borderColor: Colores.borde, borderRadius: 16, borderWidth: 1, gap: 14, padding: 22, shadowColor: '#193B25', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.045, shadowRadius: 10 },
  notificationNotice: { color: Colores.primario, fontSize: 14, fontWeight: '600', marginTop: 12 },
  locationNotice: { color: Colores.textoSuave, fontSize: 13, marginTop: 8 },
  label: { color: Colores.texto, fontSize: 14, fontWeight: '700', marginTop: 3 },
  input: { backgroundColor: '#F8FAF8', borderColor: '#D9E4DC', borderRadius: 12, borderWidth: 1, color: Colores.texto, fontSize: 15, minHeight: 50, paddingHorizontal: 15 },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chip: { backgroundColor: '#FAFCFA', borderColor: Colores.borde, borderRadius: 20, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 10 }, selectedChip: { backgroundColor: Colores.primario, borderColor: Colores.primario }, chipText: { color: Colores.textoSuave, fontSize: 13, fontWeight: '600' }, selectedChipText: { color: '#FFFFFF' },
  error: { color: Colores.error, fontSize: 14 }, button: { alignItems: 'center', backgroundColor: '#1B5E20', borderRadius: 12, elevation: 2, justifyContent: 'center', marginTop: 5, minHeight: 50, shadowColor: '#123D17', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.16, shadowRadius: 5 }, buttonHover: { backgroundColor: '#154A19' }, buttonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] }, buttonDisabled: { opacity: 0.65 }, buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});

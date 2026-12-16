import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { cambiarEstadoReporte, getReportePorId, type Reporte } from '@/db/reportes';

export default function ReporteDetalleScreen() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reporte, setReporte] = useState<Reporte | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!usuario) { setCargando(false); return; }
    const idNumerico = Number(id);
    if (!Number.isInteger(idNumerico) || idNumerico < 1) { setError('El identificador no es válido.'); setCargando(false); return; }
    setCargando(true);
    try { const value = await getReportePorId(db, idNumerico, usuario.id); setReporte(value); setError(value ? null : 'No encontramos este reporte.'); }
    catch (cause) { setError(`No se pudo consultar el reporte. ${String(cause)}`); }
    finally { setCargando(false); }
  }, [db, id, usuario]);

  useFocusEffect(useCallback(() => { void cargar(); }, [cargar]));

  const alternarEstado = async () => {
    if (!reporte || !usuario) return;
    try { await cambiarEstadoReporte(db, reporte.id, usuario.id, !reporte.resuelto); await cargar(); }
    catch (cause) { setError(`No se pudo actualizar el reporte. ${String(cause)}`); }
  };

  if (!usuario) return <Redirect href="/login" />;

  if (cargando) return <View style={styles.center}><ActivityIndicator size="large" color={Colores.primario} /></View>;
  if (!reporte) return <View style={styles.center}><Text style={styles.error}>{error}</Text><Pressable onPress={() => router.back()} style={styles.button}><Text style={styles.buttonText}>Volver</Text></Pressable></View>;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.detailBadge}><Text style={styles.eyebrow}>🌿  {reporte.categoria}</Text></View>
        <Text style={styles.title}>{reporte.titulo}</Text>
        <View style={styles.divider} />
        <Text style={styles.label}>Barrio o ubicación</Text><Text style={styles.value}>📍  {reporte.barrio}</Text>
        <Text style={styles.label}>Fecha del reporte</Text><Text style={styles.value}>{new Date(reporte.creado_en).toLocaleString('es-EC')}</Text>
        <Text style={styles.label}>Estado</Text><View style={[styles.statusBadge, reporte.resuelto && styles.statusBadgeResolved]}><Text style={[styles.status, reporte.resuelto && styles.resolved]}>{reporte.resuelto ? '✓  Resuelto' : '•  Pendiente de atención'}</Text></View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable accessibilityRole="button" onPress={() => void alternarEstado()} style={({ pressed, hovered }) => [styles.button, hovered && styles.buttonHover, pressed && styles.buttonPressed]}><Text style={styles.buttonText}>{reporte.resuelto ? 'Marcar como pendiente' : 'Marcar como resuelto'}</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { alignSelf: 'center', flexGrow: 1, maxWidth: 760, padding: 20, width: '100%' },
  card: { backgroundColor: '#FFFFFF', borderColor: Colores.borde, borderRadius: 16, borderWidth: 1, padding: 24, shadowColor: '#193B25', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.045, shadowRadius: 10 },
  detailBadge: { alignSelf: 'flex-start', backgroundColor: '#EAF4EC', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  eyebrow: { color: Colores.primario, fontSize: 12, fontWeight: '800' }, title: { color: Colores.texto, fontSize: 26, fontWeight: '800', lineHeight: 33, marginTop: 13 }, divider: { backgroundColor: Colores.borde, height: 1, marginVertical: 19 },
  label: { color: Colores.textoSuave, fontSize: 12, fontWeight: '700', letterSpacing: 0.2, marginTop: 15, textTransform: 'uppercase' }, value: { color: Colores.texto, fontSize: 16, marginTop: 6 }, statusBadge: { alignSelf: 'flex-start', backgroundColor: '#FFF3DF', borderRadius: 20, marginTop: 7, paddingHorizontal: 11, paddingVertical: 7 }, statusBadgeResolved: { backgroundColor: '#E7F3E9' }, status: { color: '#95620D', fontSize: 13, fontWeight: '700' }, resolved: { color: Colores.exito },
  button: { alignItems: 'center', backgroundColor: Colores.primario, borderRadius: 12, elevation: 2, justifyContent: 'center', marginTop: 24, minHeight: 50, paddingHorizontal: 16, shadowColor: '#123D17', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.16, shadowRadius: 5 }, buttonHover: { backgroundColor: '#154A19' }, buttonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] }, buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  center: { alignItems: 'center', backgroundColor: Colores.fondo, flex: 1, justifyContent: 'center', padding: 24 }, error: { color: Colores.error, fontSize: 15, textAlign: 'center' },
});

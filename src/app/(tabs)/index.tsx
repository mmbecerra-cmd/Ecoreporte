import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import ReporteItem from '@/components/ReporteItem';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { cambiarEstadoReporte, eliminarReporte, listarReportes, type Reporte } from '@/db/reportes';

const CATEGORIAS_RESUMEN = ['Residuos sólidos', 'Contaminación de ríos', 'Áreas verdes', 'Ruido / Aire'];

export default function ReportesScreen() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const usuarioId = usuario?.id;
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!usuarioId) { setCargando(false); return; }
    setCargando(true);
    try { setReportes(await listarReportes(db, usuarioId)); setError(null); }
    catch (cause) { setError(`No se pudieron cargar los reportes. ${String(cause)}`); }
    finally { setCargando(false); }
  }, [db, usuarioId]);

  useFocusEffect(useCallback(() => { void cargar(); }, [cargar]));

  const cambiarEstado = async (reporte: Reporte) => {
    if (!usuarioId) return;
    try { await cambiarEstadoReporte(db, reporte.id, usuarioId, !reporte.resuelto); await cargar(); }
    catch (cause) { setError(`No se pudo actualizar el reporte. ${String(cause)}`); }
  };
  const eliminar = async (reporte: Reporte) => {
    if (!usuarioId) return;
    try { await eliminarReporte(db, reporte.id, usuarioId); await cargar(); }
    catch (cause) { setError(`No se pudo eliminar el reporte. ${String(cause)}`); }
  };

  if (!usuario) return <Redirect href="/login" />;

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={reportes}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <View>
          <View style={styles.hero}>
            <View style={styles.heroMark}><Text style={styles.heroMarkText}>🌿</Text></View>
            <Text style={styles.kicker}>CUENCA · ECUADOR</Text>
            <Text style={styles.title}>EcoReporte Cuenca</Text>
            <Text style={styles.subtitle}>Tu barrio más limpio empieza con un reporte.</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push('/nuevo-reporte')} style={({ pressed, hovered }) => [styles.primaryButton, hovered && styles.primaryButtonHovered, pressed && styles.primaryButtonPressed]}>
              <Text style={styles.primaryButtonText}>＋  Nuevo reporte</Text>
            </Pressable>
          </View>
          <View style={styles.counter}>
            <View style={styles.counterCopy}><Text style={styles.counterCaption}>Reportes de la comunidad</Text><Text style={styles.counterHint}>Participación local, impacto real</Text></View>
            <View style={styles.metricBadge}><Text style={styles.counterNumber}>{reportes.length}</Text><Text style={styles.counterIcon}>🌱</Text></View>
          </View>
          <View style={styles.categoryRow}>{CATEGORIAS_RESUMEN.map((categoria) => <View key={categoria} style={styles.categoryChip}><Text style={styles.categoryChipText}>{categoria}</Text></View>)}</View>
          <Text style={styles.sectionTitle}>Reportes recientes</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      }
      ListEmptyComponent={cargando
        ? <ActivityIndicator size="large" color={Colores.primario} style={styles.loading} />
        : <View style={styles.empty}><View style={styles.emptyIconWrap}><Text style={styles.emptyIcon}>🌱</Text></View><Text style={styles.emptyTitle}>Todavía no hay reportes</Text><Text style={styles.emptyText}>Sé la primera persona en compartir un problema ambiental de tu comunidad.</Text><Pressable accessibilityRole="button" onPress={() => router.push('/nuevo-reporte')} style={({ pressed, hovered }) => [styles.emptyButton, hovered && styles.emptyButtonHovered, pressed && styles.primaryButtonPressed]}><Text style={styles.emptyButtonText}>Crear el primer reporte</Text></Pressable></View>}
      renderItem={({ item }) => <ReporteItem reporte={item} onCambiarEstado={() => void cambiarEstado(item)} onEliminar={() => void eliminar(item)} onVerDetalle={() => router.push(`/reporte/${item.id}`)} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: Colores.fondo },
  content: { alignSelf: 'center', maxWidth: 760, padding: 20, paddingBottom: 36, width: '100%' },
  hero: { backgroundColor: '#E8F3EA', borderColor: '#CFE2D2', borderRadius: 22, borderWidth: 1, marginBottom: 16, overflow: 'hidden', padding: 24, shadowColor: '#1B5E20', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.06, shadowRadius: 12 },
  heroMark: { alignItems: 'center', backgroundColor: '#D9EBDD', borderRadius: 16, height: 48, justifyContent: 'center', marginBottom: 17, width: 48 },
  heroMarkText: { fontSize: 24 },
  kicker: { color: Colores.primario, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: Colores.texto, fontSize: 30, fontWeight: '800', letterSpacing: -0.6, marginTop: 7 },
  subtitle: { color: '#52685A', fontSize: 15, lineHeight: 23, marginBottom: 20, marginTop: 7 },
  primaryButton: { alignItems: 'center', alignSelf: 'flex-start', backgroundColor: '#1B5E20', borderRadius: 13, elevation: 3, paddingHorizontal: 20, paddingVertical: 14, shadowColor: '#123D17', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 6 },
  primaryButtonHovered: { backgroundColor: '#154A19', elevation: 5, transform: [{ translateY: -1 }] },
  primaryButtonPressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  counter: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: Colores.borde, borderRadius: 18, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 13, padding: 18, shadowColor: '#193B25', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.035, shadowRadius: 9 },
  counterCopy: { flex: 1 },
  counterCaption: { color: Colores.texto, fontSize: 14, fontWeight: '700' },
  counterHint: { color: Colores.textoSuave, fontSize: 12, marginTop: 5 },
  metricBadge: { alignItems: 'center', backgroundColor: '#E7F3E9', borderColor: '#D9EBDD', borderRadius: 15, borderWidth: 1, flexDirection: 'row', gap: 8, minWidth: 82, paddingHorizontal: 13, paddingVertical: 7 },
  counterNumber: { color: Colores.primario, fontSize: 28, fontWeight: '800' },
  counterIcon: { fontSize: 19 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 22 },
  categoryChip: { backgroundColor: '#F0F5F1', borderColor: '#E0E9E2', borderRadius: 20, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 7 },
  categoryChipText: { color: '#52685A', fontSize: 11, fontWeight: '600' },
  sectionTitle: { color: Colores.texto, fontSize: 20, fontWeight: '800', marginBottom: 12 },
  error: { color: Colores.error, marginBottom: 12 },
  loading: { marginTop: 24 },
  empty: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: Colores.borde, borderRadius: 18, borderStyle: 'dashed', borderWidth: 1, paddingHorizontal: 26, paddingVertical: 30 },
  emptyIconWrap: { alignItems: 'center', backgroundColor: '#EAF4EC', borderRadius: 22, height: 58, justifyContent: 'center', width: 58 },
  emptyIcon: { fontSize: 28 },
  emptyTitle: { color: Colores.texto, fontSize: 18, fontWeight: '700', marginTop: 14 },
  emptyText: { color: Colores.textoSuave, fontSize: 14, lineHeight: 21, marginTop: 6, maxWidth: 360, textAlign: 'center' },
  emptyButton: { borderColor: '#BDD8C2', borderRadius: 11, borderWidth: 1, marginTop: 18, paddingHorizontal: 16, paddingVertical: 11 },
  emptyButtonHovered: { backgroundColor: '#F1F7F2' },
  emptyButtonText: { color: Colores.primario, fontSize: 14, fontWeight: '700' },
});

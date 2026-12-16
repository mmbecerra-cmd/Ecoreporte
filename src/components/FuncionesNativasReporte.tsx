import { useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

import { Colores } from '@/constants/colores';

const CLAVE_PRUEBA_SEGURA = 'ecoreporte:prueba-semana-9';

type UbicacionReporte = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
};

type Props = {
  fotoUri: string | null;
  onFotoChange: (uri: string | null) => void;
  onUbicacionChange: (ubicacion: UbicacionReporte | null) => void;
  onNotificar: () => Promise<void>;
  reporteId?: number | null;
};

type BotonProps = {
  titulo: string;
  onPress: () => void;
  proceso: string;
  cargando: string | null;
};

function BotonFuncion({ titulo, onPress, proceso, cargando }: BotonProps) {
  return (
    <Pressable accessibilityRole="button" disabled={cargando !== null} onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, cargando !== null && cargando !== proceso && styles.buttonDisabled]}>
      {cargando === proceso ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.buttonText}>{titulo}</Text>}
    </Pressable>
  );
}

export default function FuncionesNativasReporte({
  fotoUri,
  onFotoChange,
  onUbicacionChange,
  onNotificar,
  reporteId,
}: Props) {
  const [ubicacion, setUbicacion] = useState<UbicacionReporte | null>(null);
  const [estadoUbicacion, setEstadoUbicacion] = useState('Aún no se ha consultado la ubicación.');
  const [estadoFoto, setEstadoFoto] = useState('La foto se conservará en este formulario.');
  const [estadoSeguro, setEstadoSeguro] = useState('Prueba de almacenamiento seguro pendiente.');
  const [estadoBiometria, setEstadoBiometria] = useState('Consulta la disponibilidad para probar biometría.');
  const [cargando, setCargando] = useState<string | null>(null);

  const elegirFoto = async (origen: 'camara' | 'galeria') => {
    setCargando('foto');
    try {
      if (origen === 'camara') {
        const permiso = await ImagePicker.requestCameraPermissionsAsync();
        if (!permiso.granted) {
          setEstadoFoto('Permiso de cámara denegado. Puedes elegir una imagen de la galería.');
          return;
        }
      }

      const resultado = origen === 'camara'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.8 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.8 });

      if (!resultado.canceled && resultado.assets[0]?.uri) {
        const uri = resultado.assets[0].uri;
        onFotoChange(uri);
        setEstadoFoto('Imagen lista para adjuntarse al reporte.');
      }
    } catch {
      setEstadoFoto('No se pudo abrir la cámara o galería en este entorno. Prueba en un dispositivo o development build.');
    } finally {
      setCargando(null);
    }
  };

  const consultarUbicacion = async () => {
    setCargando('ubicacion');
    try {
      const permiso = await Location.requestForegroundPermissionsAsync();
      if (!permiso.granted) {
        setEstadoUbicacion('Permiso de ubicación denegado.');
        return;
      }
      const posicion = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const resultado = {
        latitude: posicion.coords.latitude,
        longitude: posicion.coords.longitude,
        accuracy: posicion.coords.accuracy,
      };
      setUbicacion(resultado);
      onUbicacionChange(resultado);
      setEstadoUbicacion('Coordenadas obtenidas.');
    } catch {
      setEstadoUbicacion('No se pudo obtener la ubicación. Revisa los permisos y el GPS del dispositivo.');
    } finally {
      setCargando(null);
    }
  };

  const probarAlmacenamientoSeguro = async () => {
    setCargando('seguro');
    try {
      if (Platform.OS === 'web') {
        setEstadoSeguro('SecureStore requiere una compilación nativa; no se guardó el dato en almacenamiento web.');
        return;
      }
      const prueba = 'token-de-prueba-' + Date.now().toString(36);
      await SecureStore.setItemAsync(CLAVE_PRUEBA_SEGURA, prueba);
      const recuperado = await SecureStore.getItemAsync(CLAVE_PRUEBA_SEGURA);
      setEstadoSeguro(recuperado === prueba
        ? 'Dato de prueba guardado y recuperado correctamente desde SecureStore.'
        : 'No se pudo verificar el dato recuperado.');
    } catch {
      setEstadoSeguro('SecureStore no está disponible en este entorno. Usa un development build y vuelve a intentar.');
    } finally {
      setCargando(null);
    }
  };

  const probarBiometria = async () => {
    setCargando('biometria');
    try {
      if (Platform.OS === 'web') {
        setEstadoBiometria('La autenticación biométrica requiere un dispositivo y una compilación nativa.');
        return;
      }
      const [hardware, inscrita, tipos] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
        LocalAuthentication.supportedAuthenticationTypesAsync(),
      ]);
      if (!hardware || !inscrita) {
        setEstadoBiometria(hardware ? 'Hay sensor, pero no existen datos biométricos configurados.' : 'Este dispositivo no tiene sensor biométrico disponible.');
        return;
      }
      const nombres = tipos.map((tipo) => tipo === LocalAuthentication.AuthenticationType.FINGERPRINT ? 'huella' : tipo === LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION ? 'rostro' : 'biometría');
      setEstadoBiometria('Disponible: ' + nombres.join(' / ') + '. Confirma tu identidad en el diálogo del sistema.');
      const resultado = await LocalAuthentication.authenticateAsync({ promptMessage: 'Confirma tu identidad para EcoReporte', cancelLabel: 'Cancelar' });
      setEstadoBiometria(resultado.success ? 'Autenticación biométrica completada correctamente.' : 'Autenticación no completada: ' + resultado.error + '.');
    } catch {
      setEstadoBiometria('No se pudo iniciar la autenticación biométrica. Prueba en un development build.');
    } finally {
      setCargando(null);
    }
  };

  const ejecutarNotificacion = async () => {
    setCargando('notificacion');
    try {
      await onNotificar();
    } finally {
      setCargando(null);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Funciones del dispositivo</Text>
      <Text style={styles.description}>Adjunta evidencia y prueba las funciones nativas disponibles en tu dispositivo.</Text>

      <View style={styles.feature}>
        <Text style={styles.featureTitle}>📷 Foto del reporte</Text>
        <View style={styles.buttonRow}>
          <BotonFuncion titulo="Tomar foto" onPress={() => void elegirFoto('camara')} proceso="foto" cargando={cargando} />
          <BotonFuncion titulo="Elegir imagen" onPress={() => void elegirFoto('galeria')} proceso="foto" cargando={cargando} />
        </View>
        {fotoUri ? <Image accessibilityLabel="Vista previa de la evidencia" source={{ uri: fotoUri }} style={styles.preview} /> : null}
        <Text accessibilityLiveRegion="polite" style={styles.status}>{estadoFoto}</Text>
      </View>

      <View style={styles.feature}>
        <Text style={styles.featureTitle}>📍 Ubicación GPS</Text>
        <BotonFuncion titulo="Obtener ubicación actual" onPress={() => void consultarUbicacion()} proceso="ubicacion" cargando={cargando} />
        {ubicacion ? <Text style={styles.coordinates}>Latitud: {ubicacion.latitude.toFixed(6)}{ '\n' }Longitud: {ubicacion.longitude.toFixed(6)}{ '\n' }Precisión: {ubicacion.accuracy == null ? 'no disponible' : Math.round(ubicacion.accuracy) + ' m'}</Text> : null}
        <Text accessibilityLiveRegion="polite" style={styles.status}>{estadoUbicacion}</Text>
      </View>

      <View style={styles.feature}>
        <Text style={styles.featureTitle}>🔔 Notificación local</Text>
        <BotonFuncion titulo={reporteId ? 'Probar para este reporte' : 'Guardar y notificar'} onPress={() => void ejecutarNotificacion()} proceso="notificacion" cargando={cargando} />
        <Text accessibilityLiveRegion="polite" style={styles.status}>{reporteId ? 'Vinculada al reporte #' + reporteId : 'La notificación se vincula al nuevo reporte al guardarlo.'}</Text>
      </View>

      <View style={styles.feature}>
        <Text style={styles.featureTitle}>🔐 Almacenamiento seguro</Text>
        <BotonFuncion titulo="Guardar y recuperar dato de prueba" onPress={() => void probarAlmacenamientoSeguro()} proceso="seguro" cargando={cargando} />
        <Text accessibilityLiveRegion="polite" style={styles.status}>{estadoSeguro}</Text>
      </View>

      <View style={styles.feature}>
        <Text style={styles.featureTitle}>👆 Biometría</Text>
        <BotonFuncion titulo="Consultar y autenticar" onPress={() => void probarBiometria()} proceso="biometria" cargando={cargando} />
        <Text accessibilityLiveRegion="polite" style={styles.status}>{estadoBiometria}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colores.tarjeta, borderColor: Colores.borde, borderRadius: 16, borderWidth: 1, gap: 18, marginTop: 18, padding: 20, shadowColor: '#193B25', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 10 },
  heading: { color: Colores.texto, fontSize: 20, fontWeight: '800' },
  description: { color: Colores.textoSuave, fontSize: 14, lineHeight: 21, marginTop: -12 },
  feature: { borderTopColor: '#E8EEE9', borderTopWidth: 1, gap: 9, paddingTop: 15 },
  featureTitle: { color: Colores.texto, fontSize: 15, fontWeight: '700' },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { alignItems: 'center', alignSelf: 'flex-start', backgroundColor: Colores.primario, borderRadius: 10, justifyContent: 'center', minHeight: 42, paddingHorizontal: 15, paddingVertical: 10 },
  buttonPressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
  buttonDisabled: { opacity: 0.65 },
  buttonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', textAlign: 'center' },
  preview: { alignSelf: 'flex-start', backgroundColor: '#E9EFEB', borderRadius: 12, height: 170, width: 220 },
  status: { color: Colores.textoSuave, fontSize: 13, lineHeight: 19 },
  coordinates: { backgroundColor: '#F4F7F5', borderRadius: 10, color: Colores.texto, fontSize: 13, lineHeight: 21, padding: 12 },
});

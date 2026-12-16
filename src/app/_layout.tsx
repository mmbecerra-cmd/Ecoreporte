import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import * as Notifications from 'expo-notifications';

import { Colores } from '@/constants/colores';
import { SesionProvider, useSesion } from '@/context/SesionContext';
import { initDatabase } from '@/db/database';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

const LIMITE_INICIALIZACION_MS = 10000;

export default function RootLayout() {
  const [intento, setIntento] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const inicializarConLimite = async (db: Parameters<typeof initDatabase>[0]) => {
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        initDatabase(db),
        new Promise<never>((_, reject) => {
          temporizador = setTimeout(
            () => reject(new Error('La base de datos tardó demasiado en iniciar.')),
            LIMITE_INICIALIZACION_MS
          );
        }),
      ]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo iniciar SQLite.');
      throw cause;
    } finally {
      if (temporizador) clearTimeout(temporizador);
    }
  };

  if (error) {
    return (
      <View style={styles.errorScreen}>
        <Text style={styles.title}>No se pudo abrir la base de reportes</Text>
        <Text style={styles.message}>{error}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => { setError(null); setIntento((valor) => valor + 1); }}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SQLiteProvider
      key={intento}
      databaseName="ecoreporte.db"
      onInit={inicializarConLimite}
      onError={(cause) => setError(cause.message)}
    >
      <SesionProvider><NavegacionProtegida /></SesionProvider>
    </SQLiteProvider>
  );
}

function NavegacionProtegida() {
  const { usuario, cargando } = useSesion();
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: Colores.fondo } }}>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="registro" options={{ headerShown: false }} />
      <Stack.Protected guard={!cargando && Boolean(usuario)} redirectTo="/login">
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="nuevo-reporte" options={{ title: 'Nuevo reporte', headerTintColor: Colores.primario }} />
        <Stack.Screen name="reporte/[id]" options={{ title: 'Detalle del reporte', headerTintColor: Colores.primario }} />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  errorScreen: { alignItems: 'center', backgroundColor: Colores.fondo, flex: 1, justifyContent: 'center', padding: 28, gap: 14 },
  title: { color: Colores.texto, fontSize: 21, fontWeight: '800', textAlign: 'center' },
  message: { color: Colores.textoSuave, fontSize: 15, textAlign: 'center' },
  button: { alignItems: 'center', backgroundColor: Colores.primario, borderRadius: 12, marginTop: 8, paddingHorizontal: 24, paddingVertical: 14 },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});

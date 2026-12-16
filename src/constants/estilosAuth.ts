import { StyleSheet } from 'react-native';

import { Colores } from '@/constants/colores';

export const estilosAuth = StyleSheet.create({
  pagina: { backgroundColor: Colores.fondo, flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 34 },
  envoltura: { alignSelf: 'center', maxWidth: 480, width: '100%' },
  identidad: { alignItems: 'center', marginBottom: 23 },
  marca: { alignItems: 'center', backgroundColor: '#E3F0E6', borderColor: '#CFE2D2', borderRadius: 19, borderWidth: 1, height: 58, justifyContent: 'center', marginBottom: 15, width: 58 },
  marcaTexto: { fontSize: 28 },
  lugar: { color: Colores.primario, fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  tarjeta: { backgroundColor: '#FFFFFF', borderColor: Colores.borde, borderRadius: 18, borderWidth: 1, padding: 24, shadowColor: '#193B25', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.06, shadowRadius: 15 },
  titulo: { color: Colores.texto, fontSize: 25, fontWeight: '800', letterSpacing: -0.3 },
  descripcion: { color: Colores.textoSuave, fontSize: 14, lineHeight: 21, marginBottom: 19, marginTop: 6 },
  campoContenedor: { marginBottom: 14 },
  etiqueta: { color: Colores.texto, fontSize: 13, fontWeight: '700', marginBottom: 7 },
  entrada: { backgroundColor: '#F8FAF8', borderColor: '#D9E4DC', borderRadius: 12, borderWidth: 1, color: Colores.texto, fontSize: 15, minHeight: 49, paddingHorizontal: 14 },
  errorCampo: { color: Colores.error, fontSize: 12, marginTop: 5 },
  error: { backgroundColor: '#FFF1F0', borderColor: '#F7D2CF', borderRadius: 10, borderWidth: 1, color: '#A42D25', fontSize: 13, lineHeight: 19, marginTop: 4, padding: 11 },
  boton: { alignItems: 'center', backgroundColor: Colores.primario, borderRadius: 12, elevation: 2, justifyContent: 'center', marginTop: 7, minHeight: 50, paddingHorizontal: 18, shadowColor: '#123D17', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.17, shadowRadius: 5 },
  botonHover: { backgroundColor: '#154A19' },
  botonActivo: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  botonDeshabilitado: { opacity: 0.62 },
  textoBoton: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  pie: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 17, rowGap: 3 },
  pieTexto: { color: Colores.textoSuave, fontSize: 13 },
  enlace: { color: Colores.primario, fontSize: 13, fontWeight: '700', paddingHorizontal: 4, paddingVertical: 5 },
  cargando: { alignItems: 'center', flex: 1, gap: 12, justifyContent: 'center', minHeight: 340 },
});

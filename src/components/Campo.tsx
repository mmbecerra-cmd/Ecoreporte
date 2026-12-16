import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { estilosAuth } from '@/constants/estilosAuth';

type CampoProps = TextInputProps & {
  etiqueta: string;
  error?: string | null;
};

export default function Campo({ etiqueta, error, style, accessibilityLabel, ...props }: CampoProps) {
  return (
    <View style={estilosAuth.campoContenedor}>
      <Text style={estilosAuth.etiqueta}>{etiqueta}</Text>
      <TextInput
        accessibilityLabel={accessibilityLabel ?? etiqueta}
        placeholderTextColor="#829087"
        style={[estilosAuth.entrada, style]}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({ error: { ...estilosAuth.error, backgroundColor: 'transparent', borderWidth: 0, marginTop: 2, padding: 0 } });

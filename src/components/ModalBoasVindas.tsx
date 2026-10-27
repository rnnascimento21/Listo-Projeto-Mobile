import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = 'boas_vindas_visto';

export default function ModalBoasVindas() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE).then((valor) => {
      if (!valor) setVisivel(true);
    });
  }, []);

  async function fechar() {
    await AsyncStorage.setItem(CHAVE, 'sim');
    setVisivel(false);
  }

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={fechar}>
      <View style={styles.fundo}>
        <View style={styles.card}>
          <Text style={styles.titulo}>Esqueça os esquecimentos!</Text>
          <Text style={styles.subtitulo}>
            Sozinho ou com a família e os amigos, nada fica pra trás.
          </Text>
          <TouchableOpacity style={styles.botao} onPress={fechar}>
            <Text style={styles.botaoTexto}>Começar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 28,
    padding: 28,
    width: '100%',
    alignItems: 'center',
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#15152a',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitulo: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  botao: {
    backgroundColor: '#5b2bd1',
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 40,
  },
  botaoTexto: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
import { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";

// Duração de uma volta da animação do GIF (34 quadros = 2,8 s)
const DURACAO_MS = 2800;

// Mesma cor do fundo do GIF, para a animação não ter "bordas"
const COR_FUNDO = "#5b2bb5";

type AberturaProps = {
  onFim: () => void;
};

export default function Abertura({ onFim }: AberturaProps) {
  useEffect(() => {
    const timer = setTimeout(onFim, DURACAO_MS);
    return () => clearTimeout(timer);
  }, [onFim]);

  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/listo-animado-512.gif")}
        style={styles.gif}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COR_FUNDO,
    justifyContent: "center",
    alignItems: "center",
  },
  gif: {
    width: "80%",
    aspectRatio: 1,
  },
});

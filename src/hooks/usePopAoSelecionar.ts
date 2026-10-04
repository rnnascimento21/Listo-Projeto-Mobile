import { useEffect, useRef } from "react";
import {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

// Custom Hook: "pop" de mola de 10% quando o botão passa a ficar selecionado.
// O botão que perde a seleção para na hora, sem ficar balançando.
export function usePopAoSelecionar(ativo: boolean) {
  const escala = useSharedValue(1);
  const primeiraMontagem = useRef(true);

  useEffect(() => {
    // Não anima o botão que já vem selecionado ao abrir a tela
    if (primeiraMontagem.current) {
      primeiraMontagem.current = false;
      return;
    }

    cancelAnimation(escala);

    if (ativo) {
      escala.value = withSequence(
        withTiming(1.1, { duration: 110 }),
        withSpring(1, { damping: 14, stiffness: 220 })
      );
    } else {
      escala.value = 1;
    }
  }, [ativo, escala]);

  return useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }],
  }));
}

import { Image, StyleSheet, View, useWindowDimensions } from "react-native";

import { useTheme } from "../context/ThemeContext";

const LOGO_ROXA = require("../../assets/listo-logo-roxo-512.png");
const LOGO_BRANCA = require("../../assets/listo-logo-branco-512.png");

// Logo roxa no tema claro e branca no tema escuro
function useLogoDoTema() {
  const { tema } = useTheme();
  return tema === "escuro" ? LOGO_BRANCA : LOGO_ROXA;
}

type LogoListoProps = {
  tamanho?: number;
};

// Logo do Listô que acompanha o tema (claro/escuro)
export function LogoListo({ tamanho = 36 }: LogoListoProps) {
  const logo = useLogoDoTema();

  return (
    <Image
      source={logo}
      style={{ width: tamanho, height: tamanho }}
      resizeMode="contain"
    />
  );
}

// Posições das logos do fundo. "escala" é relativa à largura da tela;
// x/y indicam de qual borda ela sai (valores negativos = parte para fora da tela).
const LOGOS_DO_FUNDO = [
  // Grande, saindo pelo canto inferior direito
  { escala: 1.1, right: -0.3, bottom: -0.08, rotacao: "-15deg" },
  // Média, saindo pelo canto superior esquerdo
  { escala: 0.6, left: -0.25, top: -0.1, rotacao: "20deg" },
  // Pequena, saindo pela lateral direita, perto do topo
  { escala: 0.35, right: -0.15, top: 0.35, rotacao: "-35deg" },
  // Pequena, saindo pela lateral esquerda, mais para baixo
  { escala: 0.4, left: -0.2, bottom: 0.3, rotacao: "10deg" },
] as const;

// Logos grandes e bem transparentes atrás da tela, como um "wallpaper",
// saindo parcialmente por várias bordas.
export function LogoDeFundo() {
  const logo = useLogoDoTema();
  const { tema } = useTheme();
  const { width, height } = useWindowDimensions();

  // A logo branca precisa de menos opacidade para ficar tão sutil quanto a roxa
  const opacidade = tema === "escuro" ? 0.04 : 0.06;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {LOGOS_DO_FUNDO.map((posicao, indice) => {
        const tamanho = width * posicao.escala;

        return (
          <Image
            key={indice}
            source={logo}
            resizeMode="contain"
            style={{
              position: "absolute",
              width: tamanho,
              height: tamanho,
              // Deslocamentos laterais pela largura da tela, verticais pela altura
              ...("left" in posicao && { left: width * posicao.left }),
              ...("right" in posicao && { right: width * posicao.right }),
              ...("top" in posicao && { top: height * posicao.top }),
              ...("bottom" in posicao && { bottom: height * posicao.bottom }),
              opacity: opacidade,
              transform: [{ rotate: posicao.rotacao }],
            }}
          />
        );
      })}
    </View>
  );
}

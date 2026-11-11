/**
 * Configuração do Babel usada pelo Metro (bundler do React Native/Expo)
 * para transformar TypeScript/JSX em JavaScript que roda no dispositivo.
 * "babel-preset-expo" já inclui tudo que o Expo precisa (JSX, TS, etc),
 * inclusive o plugin do Reanimated 4 (react-native-worklets) desde o SDK 54,
 * por isso ele não é mais listado aqui.
 */
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
  };
};

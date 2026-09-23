/**
 * Configuração do Babel usada pelo Metro (bundler do React Native/Expo)
 * para transformar TypeScript/JSX em JavaScript que roda no dispositivo.
 * "babel-preset-expo" já inclui tudo que o Expo precisa (JSX, TS, etc).
 */
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: ["react-native-reanimated/plugin"],
  };
};
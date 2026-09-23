/**
 * Ponto de entrada do app Expo.
 *
 * "registerRootComponent" registra o componente App como a raiz da
 * árvore de componentes React Native, tanto no Android/iOS quanto no
 * modo web. É o arquivo que o Expo carrega primeiro ao iniciar o app
 * (configurado em "main" no package.json).
 */
import { registerRootComponent } from "expo";

import App from "./App";

registerRootComponent(App);

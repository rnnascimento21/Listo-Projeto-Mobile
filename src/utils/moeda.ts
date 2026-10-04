// Limite do valor de um item: R$ 9.999.999,99 (9 dígitos contando os centavos)
const MAXIMO_DIGITOS = 9;

// Formata um número no padrão brasileiro: 1234.5 -> "R$ 1.234,50"
export function formatarMoeda(valor: number): string {
  // Acima disso o toFixed passa a usar notação científica ("1e+21")
  if (!Number.isFinite(valor) || Math.abs(valor) >= 1e15) return "R$ -";

  const [inteiro, centavos] = Math.abs(valor).toFixed(2).split(".");
  const inteiroComPontos = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const sinal = valor < 0 ? "-" : "";

  return `${sinal}R$ ${inteiroComPontos},${centavos}`;
}

// Máscara do campo de valor: aceita só dígitos e os trata como centavos.
// Ex: "123456" -> "1.234,56". Vírgulas, pontos e letras digitados são ignorados.
export function mascararValor(texto: string): string {
  const digitos = texto
    .replace(/\D/g, "")
    .replace(/^0+/, "")
    .slice(0, MAXIMO_DIGITOS);

  if (!digitos) return "";

  return formatarMoeda(parseInt(digitos, 10) / 100).replace("R$ ", "");
}

// Converte o texto mascarado de volta para número: "1.234,56" -> 1234.56
export function valorDoTexto(texto: string): number {
  const digitos = texto.replace(/\D/g, "");
  return digitos ? parseInt(digitos, 10) / 100 : NaN;
}

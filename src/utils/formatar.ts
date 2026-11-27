// Tira tudo que não é dígito: "(16) 3333-4444" vira "1633334444".
export function somenteDigitos(texto?: string): string {
  return (texto ?? '').replace(/\D/g, '');
}

// ★ DESAFIO 1 (máscara): só ENFEITA — põe ponto e traço. Não faz conta nenhuma.
// Quem chama é o onChangeText do CPF, no FormularioMorador.tsx.
// Máscara progressiva: formata ENQUANTO o usuário digita.
// "111" → "111" | "1112" → "111.2" | "1112223" → "111.222.3" | "11122233344" → "111.222.333-44"
// Corta em 11 dígitos: o que passar disso é ignorado.
export function formatarCpf(cpf?: string): string {
  const d = somenteDigitos(cpf).slice(0, 11);
  if (d.length <= 3) {
    return d;
  }
  if (d.length <= 6) {
    return `${d.slice(0, 3)}.${d.slice(3)}`;
  }
  if (d.length <= 9) {
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  }
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

// ★ DESAFIO 2 (CPF de verdade): aqui é a CONTA. Roda só no Salvar, pelo validar().
// Por que recusa? Os 2 últimos dígitos são calculados a partir dos 9 primeiros:
// se a conta não bate, o CPF foi digitado errado ou é inventado.
// Confere os dois dígitos verificadores do CPF.
// 1º dígito: os 9 primeiros com pesos 10, 9, ..., 2.
// 2º dígito: os 10 primeiros com pesos 11, 10, ..., 2.
// Em cada um: (soma × 10) % 11; se der 10, o dígito é 0.
export function cpfValido(cpf: string): boolean {
  const d = somenteDigitos(cpf);
  if (d.length !== 11) {
    return false;
  }
  // 000.000.000-00, 111.111.111-11... passam na conta, mas não são CPF.
  if (/^(\d)\1{10}$/.test(d)) {
    return false;
  }

  function digitoVerificador(quantos: number): number {
    let soma = 0;
    for (let i = 0; i < quantos; i++) {
      soma += Number(d[i]) * (quantos + 1 - i);
    }
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  }

  // Compara os dígitos calculados com o 10º e o 11º do CPF (índice começa em 0).
  return digitoVerificador(9) === Number(d[9]) && digitoVerificador(10) === Number(d[10]);
}

// "33334444" vira "3333-4444"; com DDD, "(16) 3333-4444".
export function formatarTelefone(ddd?: string, numero?: string): string {
  const n = somenteDigitos(numero);
  if (!n) {
    return '';
  }
  const corte = n.length - 4;
  const meio = `${n.slice(0, corte)}-${n.slice(corte)}`;
  return ddd ? `(${somenteDigitos(ddd)}) ${meio}` : meio;
}

// O caminho inverso: "(16) 3333-4444" vira { ddd: "16", numero: "33334444" }.
export function separarTelefone(texto: string): { ddd: string; numero: string } {
  const d = somenteDigitos(texto);
  if (d.length < 10) {
    return { ddd: '', numero: d };
  }
  return { ddd: d.slice(0, 2), numero: d.slice(2) };
}

// "2026-11-27T10:30:00Z" ou "2026-11-27 10:30:00" vira "27/11/2026".
// Se não der para entender a data, devolve o texto como veio.
export function formatarData(valor?: string | null): string {
  if (!valor) {
    return '';
  }
  const data = new Date(valor.replace(' ', 'T'));
  if (isNaN(data.getTime())) {
    return valor;
  }
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${data.getFullYear()}`;
}
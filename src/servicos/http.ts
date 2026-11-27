import { API_URL } from '../config';

type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface Opcoes {
  metodo?: Metodo;
  token?: string;
  corpo?: object;
}

// Um erro com nome próprio: quem recebe consegue saber que foi a SESSÃO que
// venceu, e não um erro qualquer, e então voltar sozinho para o login.
export class ErroSessaoExpirada extends Error {
  constructor() {
    super('Sessão expirada. Entre de novo.');
    this.name = 'ErroSessaoExpirada';
  }
}

// true quando o erro capturado é o de sessão vencida.
export function sessaoExpirou(erro: unknown): boolean {
  return erro instanceof Error && erro.name === 'ErroSessaoExpirada';
}

// Uma função só para falar com a API. Ela monta a URL, põe o token no
// cabeçalho Authorization, converte o corpo para JSON e trata o erro.
export async function requisicao<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  if (!API_URL) {
    throw new Error('EXPO_PUBLIC_API_URL não definida: confira o arquivo .env');
  }

  const cabecalhos: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opcoes.token) {
    cabecalhos.Authorization = `Bearer ${opcoes.token}`;
  }

  const resposta = await fetch(API_URL + caminho, {
    method: opcoes.metodo ?? 'GET',
    headers: cabecalhos,
    body: opcoes.corpo ? JSON.stringify(opcoes.corpo) : undefined,
  });

  const dados = await resposta.json().catch(() => ({}));

  // 401 COM token = o token venceu. Sem token (no login), 401 é senha errada,
  // e a mensagem certa é a que a própria API mandou.
  if (resposta.status === 401 && opcoes.token) {
    throw new ErroSessaoExpirada();
  }
  if (!resposta.ok) {
    throw new Error(dados.error ?? `Erro ${resposta.status} ao chamar a API.`);
  }
  return dados as T;
}

// Transforma qualquer erro capturado num texto para mostrar na tela.
export function mensagemDe(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Erro inesperado.';
}
import { API_URL } from '../config';

type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface Opcoes {
  metodo?: Metodo;
  token?: string;
  corpo?: object;
}

// ★ o erro com nome próprio.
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

// ★ COMO AS APIS FUNCIONAM: toda chamada do app passa por esta função.
// Uma função só para falar com a API. Ela monta a URL, põe o token no
// cabeçalho Authorization, converte o corpo para JSON e trata o erro.
export async function requisicao<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  if (!API_URL) {
    throw new Error('EXPO_PUBLIC_API_URL não definida: confira o arquivo .env');
  }

  const cabecalhos: Record<string, string> = { 'Content-Type': 'application/json' };
  // ★ ONDE USA O TOKEN: em toda chamada (menos o login), ele vai no cabeçalho
  // Authorization: Bearer <token>. O servidor lê e sabe quem eu sou e qual é a minha unidade.
  if (opcoes.token) {
    cabecalhos.Authorization = `Bearer ${opcoes.token}`;
  }

  // fetch faz a requisição HTTP; await espera a resposta chegar.
  const resposta = await fetch(API_URL + caminho, {
    method: opcoes.metodo ?? 'GET',
    headers: cabecalhos,
    body: opcoes.corpo ? JSON.stringify(opcoes.corpo) : undefined,
  });

  const dados = await resposta.json().catch(() => ({}));

  // 401 COM token = o token venceu. Sem token (no login), 401 é senha errada,
  // e a mensagem certa é a que a própria API mandou.
  if (resposta.status === 401 && opcoes.token) {
    throw new ErroSessaoExpirada(); // ★ desafio 5: a tela pega este erro e volta para o login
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
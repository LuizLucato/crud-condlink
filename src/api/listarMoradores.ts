import { ROTAS } from '../config';
import { requisicao } from '../servicos/http';
import { Sessao } from './login';

// Os campos podem vir vazios ou nulos do banco: por isso o ? e o | null.
export interface Morador {
  id: string;
  nome: string;
  email?: string | null;
  cpf?: string | null;
  telefone?: string | null;
  // ★ Desafio 4: o detalhe (GET por id) traz mais campos do que a lista: bloco,
  // apartamento, username, data de cadastro, ativo... A linha abaixo diz ao
  // TypeScript que o objeto pode ter QUALQUER outro campo, de valor desconhecido.
  [campo: string]: unknown;
}

interface RespostaLista {
  data: Morador[];
  meta: { total: number };
}

interface RespostaDetalhe {
  data: Morador;
}

// A API devolve os moradores da unidade de quem fez login, menos ele mesmo.
export async function listarMoradores(sessao: Sessao): Promise<Morador[]> {
  const caminho = `${ROTAS.residentes}?page=1&page_size=100`;
  const resposta = await requisicao<RespostaLista>(caminho, { token: sessao.token });

  // ★ A lista não traz o telefone; o detalhe de cada morador traz.
  // Promise.all dispara todos os pedidos AO MESMO TEMPO e espera o último.
  return Promise.all(resposta.data.map((morador) => buscarMorador(sessao, morador.id)));
}

export async function buscarMorador(sessao: Sessao, id: string): Promise<Morador> {
  const resposta = await requisicao<RespostaDetalhe>(`${ROTAS.residentes}${id}`, {
    token: sessao.token,
  });
  return resposta.data;
}
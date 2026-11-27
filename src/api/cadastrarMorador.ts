import { ROTAS } from '../config';
import { requisicao } from '../servicos/http';
import { separarTelefone, somenteDigitos } from '../utils/formatar';
import { Sessao } from './login';

// Os campos do formulário, do jeito que o usuário digita.
export interface DadosMorador {
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
}

// O formulário de cadastro começa com os campos vazios.
export const MORADOR_VAZIO: DadosMorador = {
  nome: '',
  cpf: '',
  email: '',
  telefone: '',
};

interface RespostaCadastro {
  data: { id: string; nome: string; username: string };
  message: string;
}

// ★ CADASTRAR MORADOR: POST na rota de residentes.
// O morador novo entra na mesma unidade de quem está logado.
// A unidade NÃO vai no corpo: a API tira ela do token. Se o app mandasse,
// bastaria trocar o número para mexer na unidade do vizinho.
export async function cadastrarMorador(
  sessao: Sessao,
  dados: DadosMorador,
): Promise<string> {
  // A máscara é só para a tela: para a API vai só número ("111.222.333-44" → "11122233344").
  const cpf = somenteDigitos(dados.cpf);
  // "(16) 3333-4444" → { ddd: "16", numero: "33334444" }: a API quer separado.
  const telefone = separarTelefone(dados.telefone);
  const senha = senhaProvisoria();

  const resposta = await requisicao<RespostaCadastro>(ROTAS.residentes, {
    metodo: 'POST',
    token: sessao.token, // ★ o token vai junto: sem ele, a API responde 401
    // ★ ONDE GRAVA O NOME (e os outros campos): no corpo do POST.
    // Quem grava no banco é a API.
    corpo: {
      nome: dados.nome.trim(), // .trim() tira os espaços das pontas
      cpf,
      email: dados.email.trim(),
      telefone: telefone.numero,
      // A API quer o DDD como NÚMERO, não texto. undefined some do JSON.
      ddd_telefone: telefone.ddd ? Number(telefone.ddd) : undefined,
      // A API exige login e senha: o login é o CPF, e a senha provisória
      // tem de ser trocada pelo morador no primeiro acesso ao app.
      username: cpf,
      password: senha,
    },
  });
  return resposta.data.id; // o id do morador novo vem dentro de data
}

// Senha sorteada, que não aparece em lugar nenhum.
function senhaProvisoria(): string {
  return `Cl${Math.random().toString(36).slice(2, 10)}9`;
}
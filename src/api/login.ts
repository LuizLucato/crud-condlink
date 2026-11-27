import { ROTAS } from '../config';
import { requisicao } from '../servicos/http';
import { lerClaims } from '../servicos/jwt';

// O que o app guarda depois do login (e grava no cofre).
export interface Sessao {
  token: string;
  nome: string;
  idCondominio: string;
}

// O que o app-login devolve (só os campos que usamos).
interface RespostaLogin {
  token: string;
  nome: string;
}

// ★ ONDE FAZ O LOGIN: manda usuário e senha num POST e recebe o token.
// É a única chamada SEM token: o login é a porta de entrada.
// A senha vai uma vez só e é esquecida; daqui em diante quem vale é o token.
export async function entrar(usuario: string, senha: string): Promise<Sessao> {
  const resposta = await requisicao<RespostaLogin>(ROTAS.login, {
    metodo: 'POST',
    // connected: true pediria um token de 30 dias; false, de 24 horas.
    corpo: { username: usuario, password: senha, connected: false },
  });

  // O condomínio vem de dentro do token, na claim "condominios".
  const idCondominio = lerClaims(resposta.token).condominios?.[0];
  if (!idCondominio) {
    throw new Error('Este usuário não tem condomínio liberado.');
  }
  // ★ Aqui nasce a sessão: token + nome + condomínio. O App.tsx grava no cofre.
  return { token: resposta.token, nome: resposta.nome, idCondominio };
}
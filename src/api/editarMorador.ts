import { ROTAS } from '../config';
import { requisicao } from '../servicos/http';
import { somenteDigitos } from '../utils/formatar';
import { DadosMorador } from './cadastrarMorador';
import { Sessao } from './login';

// ★ EDITAR MORADOR: PUT no mesmo endereço do detalhe (.../residente/{id}).
// PUT = atualização parcial: a API só mexe nos campos enviados.
// Telefone fica de fora: a edição desta API ignora telefone
// (por isso o campo fica travado no formulário).
export async function editarMorador(
  sessao: Sessao,
  idMorador: string,
  dados: DadosMorador,
): Promise<void> {
  await requisicao(`${ROTAS.residentes}${idMorador}`, {
    metodo: 'PUT',
    token: sessao.token,
    corpo: {
      nome: dados.nome.trim(), // ★ o nome editado é gravado aqui
      cpf: somenteDigitos(dados.cpf), // tira a máscara antes de enviar
      email: dados.email.trim(),
    },
  });
}
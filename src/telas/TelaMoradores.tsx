import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { cadastrarMorador, DadosMorador, MORADOR_VAZIO } from '../api/cadastrarMorador';
import { editarMorador } from '../api/editarMorador';
import { inativarMorador } from '../api/inativarMorador';
import { listarMoradores, Morador } from '../api/listarMoradores';
import { Sessao } from '../api/login';
import { nomeDaUnidade, Unidade } from '../api/unidade';
import { Botao } from '../componentes/Botao';
import { ConfirmarInativacao } from '../componentes/ConfirmarInativacao';
import { DetalheMorador } from '../componentes/DetalheMorador';
import { FormularioMorador } from '../componentes/FormularioMorador';
import { mensagemDe, sessaoExpirou } from '../servicos/http';
import { formatarCpf, formatarTelefone } from '../utils/formatar';

interface TelaMoradoresProps {
  sessao: Sessao;
  unidade: Unidade;
  // Vem do App: é o sair. Chamado quando a API responde 401 com token.
  aoSessaoExpirada: () => void;
}

export function TelaMoradores({ sessao, unidade, aoSessaoExpirada }: TelaMoradoresProps) {
  const [moradores, setMoradores] = useState<Morador[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [cadastrando, setCadastrando] = useState(false);
  const [editando, setEditando] = useState<Morador | null>(null);
  const [inativando, setInativando] = useState<Morador | null>(null);
  const [vendo, setVendo] = useState<Morador | null>(null);

  // A busca filtra o que JÁ está na memória: nenhuma chamada nova à API.
  // A lista filtrada é calculada a cada desenho, a partir de moradores e busca.
  const termo = normalizar(busca);
  const filtrados = termo
    ? moradores.filter((morador) => normalizar(morador.nome).includes(termo))
    : moradores;

  async function carregar() {
    setCarregando(true);
    setErro('');
    try {
      setMoradores(await listarMoradores(sessao));
    } catch (e) {
      if (sessaoExpirou(e)) {
        aoSessaoExpirada();
        return;
      }
      setErro(mensagemDe(e));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [sessao.token]);

  // Roda uma ação da API. Se a sessão venceu, volta para o login; qualquer
  // outro erro segue para quem chamou (o formulário ou a confirmação o mostram).
  async function comSessao(acao: () => Promise<void>) {
    try {
      await acao();
    } catch (e) {
      if (sessaoExpirou(e)) {
        aoSessaoExpirada();
        return;
      }
      throw e;
    }
  }

  function salvarNovo(dados: DadosMorador) {
    return comSessao(async () => {
      await cadastrarMorador(sessao, dados);
      setCadastrando(false);
      await carregar();
    });
  }

  function salvarEdicao(dados: DadosMorador) {
    return comSessao(async () => {
      if (!editando) {
        return;
      }
      await editarMorador(sessao, editando.id, dados);
      setEditando(null);
      await carregar();
    });
  }

  function confirmarInativacao() {
    return comSessao(async () => {
      if (!inativando) {
        return;
      }
      await inativarMorador(sessao, inativando.id);
      setInativando(null);
      await carregar();
    });
  }

  return (
    <View style={styles.tela}>
      <Botao
        rotulo="+ Cadastrar novo morador na unidade"
        aoTocar={() => setCadastrando(true)}
      />

      <TextInput
        style={styles.busca}
        value={busca}
        onChangeText={setBusca}
        placeholder="Buscar morador pelo nome"
        placeholderTextColor="#94A3B8"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      <FlatList
        data={filtrados}
        keyExtractor={(morador) => morador.id}
        refreshing={carregando}
        onRefresh={carregar}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <View style={styles.cartao}>
            <Pressable onPress={() => setVendo(item)} hitSlop={6}>
              {({ pressed }) => (
                <Text style={[styles.nome, pressed && styles.apertado]}>{item.nome} ›</Text>
              )}
            </Pressable>
            <Text style={styles.detalhe}>CPF: {formatarCpf(item.cpf ?? '') || '-'}</Text>
            <Text style={styles.detalhe}>Telefone: {telefoneDe(item) || '-'}</Text>
            <View style={styles.acoes}>
              <View style={styles.acao}>
                <Botao
                  rotulo="Editar morador"
                  variante="secundario"
                  aoTocar={() => setEditando(item)}
                />
              </View>
              <View style={styles.acao}>
                <Botao
                  rotulo="Inativar"
                  variante="perigo"
                  aoTocar={() => setInativando(item)}
                />
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          carregando ? undefined : (
            <Text style={styles.vazio}>
              {termo
                ? `Nenhum morador com "${busca.trim()}" no nome.`
                : `Nenhum outro morador ativo em ${nomeDaUnidade(unidade)}.`}
            </Text>
          )
        }
      />

      {cadastrando && (
        <FormularioMorador
          titulo="Novo morador"
          unidade={unidade}
          inicial={MORADOR_VAZIO}
          aoSalvar={salvarNovo}
          aoCancelar={() => setCadastrando(false)}
        />
      )}

      {editando && (
        <FormularioMorador
          titulo="Editar morador"
          unidade={unidade}
          inicial={paraFormulario(editando)}
          telefoneTravado
          aoSalvar={salvarEdicao}
          aoCancelar={() => setEditando(null)}
        />
      )}

      {inativando && (
        <ConfirmarInativacao
          nome={inativando.nome}
          aoConfirmar={confirmarInativacao}
          aoCancelar={() => setInativando(null)}
        />
      )}

      {vendo && (
        <DetalheMorador
          sessao={sessao}
          idMorador={vendo.id}
          aoFechar={() => setVendo(null)}
          aoSessaoExpirada={aoSessaoExpirada}
        />
      )}
    </View>
  );
}

// "José" e "jose" têm de bater: tira acentos, espaços das pontas e maiúsculas.
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

function telefoneDe(morador: Morador): string {
  return formatarTelefone(undefined, morador.telefone ?? '');
}

function paraFormulario(morador: Morador): DadosMorador {
  return {
    nome: morador.nome,
    cpf: formatarCpf(morador.cpf ?? ''),
    email: morador.email ?? '',
    telefone: telefoneDe(morador),
  };
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    padding: 16,
  },
  busca: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 46,
    fontSize: 15,
    color: '#0F1B33',
    marginTop: 12,
  },
  lista: {
    paddingTop: 12,
  },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
  },
  nome: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#14A5C4',
    marginBottom: 4,
  },
  apertado: {
    opacity: 0.5,
  },
  detalhe: {
    fontSize: 14,
    color: '#475569',
  },
  acoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  acao: {
    flex: 1,
  },
  erro: {
    color: '#DC2626',
    marginTop: 12,
  },
  vazio: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 24,
  },
});
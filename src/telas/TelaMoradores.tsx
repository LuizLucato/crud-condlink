import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { listarMoradores, Morador } from '../api/listarMoradores';
import { Sessao } from '../api/login';
import { nomeDaUnidade, Unidade } from '../api/unidade';
import { mensagemDe } from '../servicos/http';
import { formatarCpf, formatarTelefone } from '../utils/formatar';

interface TelaMoradoresProps {
  sessao: Sessao;
  unidade: Unidade;
}

export function TelaMoradores({ sessao, unidade }: TelaMoradoresProps) {
  const [moradores, setMoradores] = useState<Morador[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  async function carregar() {
    setCarregando(true);
    setErro('');

    try {
      setMoradores(await listarMoradores(sessao));
    } catch (e) {
      setErro(mensagemDe(e));
    } finally {
      setCarregando(false);
    }
  }

  // Busca a lista quando a tela aparece.
  useEffect(() => {
    carregar();
  }, [sessao.token]);

  return (
    <View style={styles.tela}>
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      <FlatList
        data={moradores}
        keyExtractor={(morador) => morador.id}
        refreshing={carregando}
        onRefresh={carregar}
        renderItem={({ item }) => (
          <View style={styles.cartao}>
            <Text style={styles.nome}>{item.nome}</Text>

            <Text style={styles.detalhe}>
              CPF: {formatarCpf(item.cpf ?? '') || '-'}
            </Text>

            <Text style={styles.detalhe}>
              Telefone: {telefoneDe(item) || '-'}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          carregando ? undefined : (
            <Text style={styles.vazio}>
              Nenhum outro morador ativo em {nomeDaUnidade(unidade)}.
            </Text>
          )
        }
      />
    </View>
  );
}

function telefoneDe(morador: Morador): string {
  return formatarTelefone(undefined, morador.telefone ?? '');
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    padding: 16,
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
    color: '#0F1B33',
    marginBottom: 4,
  },
  detalhe: {
    fontSize: 14,
    color: '#475569',
  },
  erro: {
    color: '#DC2626',
    marginBottom: 12,
  },
  vazio: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 24,
  },
});
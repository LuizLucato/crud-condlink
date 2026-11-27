import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';

import { Sessao } from './src/api/login';
import { buscarUnidade, Unidade } from './src/api/unidade';
import { Botao } from './src/componentes/Botao';
import { CabecalhoUnidade } from './src/componentes/CabecalhoUnidade';
import { apagarSessao, lerSessao, salvarSessao } from './src/servicos/armazenamento';
import { mensagemDe, sessaoExpirou } from './src/servicos/http';
import { tokenExpirado } from './src/servicos/jwt';
import { TelaLogin } from './src/telas/TelaLogin';
import { TelaMoradores } from './src/telas/TelaMoradores';

// ★ O APP É O "CHEFE": é o único que mexe na sessão.
// Sem sessão → TelaLogin. Com sessão → cabeçalho + TelaMoradores.
export default function App() {
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [unidade, setUnidade] = useState<Unidade | null>(null);
  const [verificando, setVerificando] = useState(true);
  const [erro, setErro] = useState('');

  // ★ POR QUE JÁ ENTRA LOGADO: ao abrir o app ([] = roda uma vez só),
  // lê a sessão do cofre. Token ainda vale → entra direto. Venceu → apaga.
  useEffect(() => {
    async function restaurar() {
      const salva = await lerSessao();
      if (salva) {
        const anterior: Sessao = JSON.parse(salva);
        if (tokenExpirado(anterior.token)) {
          await apagarSessao();
        } else {
          setSessao(anterior);
        }
      }
      setVerificando(false);
    }
    restaurar();
  }, []);

  // Assim que tem sessão, busca a unidade (GET pessoa/me) para o cabeçalho.
  useEffect(() => {
    if (!sessao) {
      return;
    }
    const atual = sessao;
    async function carregarUnidade() {
      setErro('');
      try {
        setUnidade(await buscarUnidade(atual));
      } catch (e) {
        if (sessaoExpirou(e)) {
          sessaoVenceu();
          return;
        }
        setErro(mensagemDe(e));
      }
    }
    carregarUnidade();
  }, [sessao]);

  // ★ ONDE GRAVA O TOKEN: depois do login, salva a sessão no cofre (armazenamento.ts).
  async function entrou(nova: Sessao) {
    await salvarSessao(JSON.stringify(nova));
    setSessao(nova);
  }

  // Sair: apaga do cofre e limpa os estados. Com sessao = null, volta para o login.
  async function sair() {
    await apagarSessao();
    setUnidade(null);
    setSessao(null);
  }

  // ★ DESAFIO 5: a API respondeu 401 com token: sai sozinho e avisa o porquê.
  async function sessaoVenceu() {
    await sair();
    Alert.alert('Sessão expirada', 'Sua sessão venceu. Entre de novo.');
  }

  if (verificando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#14A5C4" />
      </View>
    );
  }

  if (!sessao) {
    return <TelaLogin aoEntrar={entrou} />;
  }

  if (!unidade) {
    return (
      <View style={styles.centro}>
        {erro ? (
          <>
            <Text style={styles.erro}>{erro}</Text>
            <Botao rotulo="Sair" variante="secundario" aoTocar={sair} />
          </>
        ) : (
          <ActivityIndicator size="large" color="#14A5C4" />
        )}
      </View>
    );
  }

  return (
    <View style={styles.tela}>
      <CabecalhoUnidade nome={sessao.nome} unidade={unidade} aoSair={sair} />
      {/* ★ Desafio 5: passa a função de sair por props, sem parênteses —
          quem chama é a TelaMoradores, quando precisar. */}
      <TelaMoradores sessao={sessao} unidade={unidade} aoSessaoExpirada={sessaoVenceu} />
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  centro: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: '#F1F5F9',
  },
  tela: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  erro: {
    color: '#DC2626',
    textAlign: 'center',
  },
});
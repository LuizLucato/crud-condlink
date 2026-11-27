import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { entrar, Sessao } from '../api/login';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { mensagemDe } from '../servicos/http';

// ★ TELA DE LOGIN: a "porta" do app.
// Duas caixinhas (Usuário e Senha) e um botão Entrar.
// Ela NÃO decide o que acontece depois do login: só avisa o App pela prop aoEntrar.

interface TelaLoginProps {
  aoEntrar: (sessao: Sessao) => void; // função que vem do App.tsx
}

export function TelaLogin({ aoEntrar }: TelaLoginProps) {
  const [usuario, setUsuario] = useState(''); // o que foi digitado no Usuário
  const [senha, setSenha] = useState(''); // o que foi digitado na Senha
  const [carregando, setCarregando] = useState(false); // rodinha no botão
  const [erro, setErro] = useState(''); // mensagem vermelha

  // ★ Toque no botão Entrar.
  async function tocarEntrar() {
    // 1. Confere se preencheu os dois campos.
    if (!usuario.trim() || !senha) {
      setErro('Informe usuário e senha.');
      return;
    }
    setCarregando(true);
    setErro('');
    try {
      // 2. Pergunta para a API (login.ts). Se der certo, volta a sessão com o token.
      const sessao = await entrar(usuario.trim(), senha);
      // 3. Avisa o App, que grava no cofre e troca de tela.
      aoEntrar(sessao);
    } catch (e) {
      // Senha errada ou sem internet: mostra a mensagem.
      setErro(mensagemDe(e));
    } finally {
      // Dando certo ou não, desliga a rodinha.
      setCarregando(false);
    }
  }

  return (
    <View style={styles.tela}>
      <Text style={styles.marca}>Condlink</Text>
      <Text style={styles.subtitulo}>Moradores da minha unidade</Text>

      {/* Caixinha do usuário: cada letra vai para o estado usuario. */}
      <Campo
        rotulo="Usuário"
        value={usuario}
        onChangeText={setUsuario}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {/* Caixinha da senha: secureTextEntry mostra bolinhas no lugar das letras. */}
      <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry />

      {/* Só aparece se tiver erro. */}
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {/* ★ O botão Entrar: o componente Botao, chamando o tocarEntrar. */}
      <Botao rotulo="Entrar" aoTocar={tocarEntrar} carregando={carregando} />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F1F5F9',
  },
  marca: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#0F1B33',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 16,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 32,
  },
  erro: {
    color: '#DC2626',
    marginBottom: 12,
    textAlign: 'center',
  },
});
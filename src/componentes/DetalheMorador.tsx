import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import { buscarMorador, Morador } from '../api/listarMoradores';
import { Sessao } from '../api/login';
import { mensagemDe, sessaoExpirou } from '../servicos/http';
import { formatarCpf, formatarData, formatarTelefone } from '../utils/formatar';
import { Botao } from './Botao';

interface DetalheMoradorProps {
  sessao: Sessao;
  idMorador: string;
  aoFechar: () => void;
  aoSessaoExpirada: () => void;
}

// ★ DESAFIO 4 — DETALHE DO MORADOR: Modal aberto pela TelaMoradores ao tocar no nome.
export function DetalheMorador(props: DetalheMoradorProps) {
  const { sessao, idMorador, aoFechar, aoSessaoExpirada } = props;
  const [morador, setMorador] = useState<Morador | null>(null);
  const [erro, setErro] = useState('');

  // ★ Abriu o Modal: faz o GET por id e guarda TUDO o que a API devolveu.
  useEffect(() => {
    async function carregar() {
      try {
        setMorador(await buscarMorador(sessao, idMorador));
      } catch (e) {
        if (sessaoExpirou(e)) {
          aoSessaoExpirada();
          return;
        }
        setErro(mensagemDe(e));
      }
    }
    carregar();
  }, [idMorador]);

  return (
    <Modal visible animationType="slide" onRequestClose={aoFechar}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Text style={styles.titulo}>Detalhe do morador</Text>

        {erro ? <Text style={styles.erro}>{erro}</Text> : null}
        {!morador && !erro ? <ActivityIndicator size="large" color="#14A5C4" /> : null}

        {morador ? (
          <>
            <View style={styles.cartao}>
              <Linha rotulo="Nome" valor={morador.nome} />
              <Linha rotulo="CPF" valor={formatarCpf(morador.cpf ?? '')} />
              <Linha rotulo="E-mail" valor={morador.email ?? ''} />
              <Linha
                rotulo="Telefone"
                valor={formatarTelefone(
                  pegar(morador, ['ddd_telefone', 'ddd']),
                  morador.telefone ?? '',
                )}
              />
              <Linha rotulo="Bloco" valor={pegar(morador, ['bloco'])} />
              <Linha rotulo="Apartamento" valor={pegar(morador, ['apartamento', 'apto'])} />
              <Linha rotulo="Username" valor={pegar(morador, ['username', 'usuario', 'login'])} />
              <Linha
                rotulo="Cadastrado em"
                valor={formatarData(
                  pegar(morador, [
                    'data_cadastro',
                    'dataCadastro',
                    'created_at',
                    'createdAt',
                    'data_criacao',
                    'criado_em',
                  ]),
                )}
              />
              <Linha rotulo="Situação" valor={morador.ativo === false ? 'Inativo' : 'Ativo'} />
            </View>

            {/* Tudo o que o GET por id devolveu, campo a campo, do jeito que veio. */}
            <Text style={styles.subtitulo}>Tudo o que a API devolveu</Text>
            <View style={styles.cartao}>
              {Object.entries(morador).map(([chave, valor]) => (
                <Linha key={chave} rotulo={chave} valor={paraTexto(valor)} pequeno />
              ))}
            </View>
          </>
        ) : null}

        <Botao rotulo="Fechar" variante="secundario" aoTocar={aoFechar} />
      </ScrollView>
    </Modal>
  );
}

interface LinhaProps {
  rotulo: string;
  valor: string;
  pequeno?: boolean;
}

function Linha({ rotulo, valor, pequeno = false }: LinhaProps) {
  return (
    <View style={styles.linha}>
      <Text style={[styles.rotulo, pequeno && styles.pequeno]}>{rotulo}</Text>
      <Text style={[styles.valor, pequeno && styles.pequeno]}>{valor || '-'}</Text>
    </View>
  );
}

// A API pode chamar o mesmo dado por nomes diferentes. Devolve o primeiro
// que existir e não estiver vazio.
function pegar(morador: Morador, nomes: string[]): string {
  for (const nome of nomes) {
    const valor = morador[nome];
    if (valor !== undefined && valor !== null && valor !== '') {
      return String(valor);
    }
  }
  return '';
}

// Objeto vira JSON; null e undefined viram texto vazio; o resto, String.
function paraTexto(valor: unknown): string {
  if (valor === null || valor === undefined) {
    return '';
  }
  if (typeof valor === 'object') {
    return JSON.stringify(valor);
  }
  return String(valor);
}

const styles = StyleSheet.create({
  conteudo: {
    padding: 24,
    paddingTop: 56,
    backgroundColor: '#F1F5F9',
    flexGrow: 1,
    gap: 12,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F1B33',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F1B33',
    marginTop: 8,
  },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E8F0',
  },
  rotulo: {
    fontSize: 14,
    color: '#64748B',
  },
  valor: {
    fontSize: 14,
    color: '#0F1B33',
    fontWeight: 'bold',
    flexShrink: 1,
    textAlign: 'right',
  },
  pequeno: {
    fontSize: 12,
    fontWeight: 'normal',
  },
  erro: {
    color: '#DC2626',
  },
});
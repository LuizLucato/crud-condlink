import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

// ★ COMPONENTE BOTAO: um botão só, reaproveitado no app inteiro
// (Entrar, Salvar, Cancelar, Editar, Inativar, Sair...).
// O que muda de um para outro vem pelas props.

// Só aceita uma destas três palavras.
type Variante = 'primario' | 'secundario' | 'perigo';

interface BotaoProps {
  rotulo: string; // o texto do botão
  aoTocar: () => void; // o que fazer quando tocar
  variante?: Variante; // a cor: azul, cinza ou vermelho (opcional)
  carregando?: boolean; // true = mostra a rodinha e trava o botão (opcional)
}

// Uma cor de fundo e de texto para cada variante.
const CORES: Record<Variante, { fundo: string; texto: string }> = {
  primario: { fundo: '#14A5C4', texto: '#FFFFFF' }, // azul
  secundario: { fundo: '#E2E8F0', texto: '#0F1B33' }, // cinza
  perigo: { fundo: '#DC2626', texto: '#FFFFFF' }, // vermelho
};

export function Botao({
  rotulo,
  aoTocar,
  variante = 'primario', // se não vier, é azul
  carregando = false,
}: BotaoProps) {
  const cor = CORES[variante];
  return (
    // Pressable: a área que reage ao toque.
    <Pressable
      onPress={aoTocar}
      disabled={carregando} // carregando = não deixa tocar de novo
      // O estilo é uma função: recebe se está apertado e fica mais transparente.
      style={({ pressed }) => [
        styles.botao,
        { backgroundColor: cor.fundo, opacity: pressed || carregando ? 0.6 : 1 },
      ]}
    >
      {/* Carregando: rodinha girando. Senão: o texto. */}
      {carregando ? (
        <ActivityIndicator color={cor.texto} />
      ) : (
        <Text style={[styles.rotulo, { color: cor.texto }]}>{rotulo}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotulo: {
    fontSize: 15,
    fontWeight: 'bold',
  },
});
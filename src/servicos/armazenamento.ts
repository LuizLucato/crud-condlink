import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Nome da "gaveta" do cofre onde a sessão fica guardada.
const CHAVE = 'condlink_sessao';

// ★ É AQUI QUE O TOKEN FICA GRAVADO.
// No celular, o SecureStore guarda no cofre do sistema: Keychain no iOS,
// Keystore no Android. É criptografado e outro app não consegue ler.
// Por que não o localStorage? Porque o token vale tanto quanto a senha:
// quem tiver o token age como o morador por 24 horas.
// No navegador o SecureStore não existe, e o único lugar é o
// localStorage, que NÃO é seguro: serve só para testar na web.

// ★ Grava a sessão (token + nome + condomínio). Quem chama é o entrou() do App.tsx.
export async function salvarSessao(valor: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(CHAVE, valor);
    return;
  }
  await SecureStore.setItemAsync(CHAVE, valor);
}

// ★ Lê a sessão de volta. É por isso que o app já entra logado:
// o App.tsx chama esta função assim que abre.
export async function lerSessao(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(CHAVE);
  }
  return SecureStore.getItemAsync(CHAVE);
}

// Apaga a sessão do cofre. Quem chama é o sair() do App.tsx.
export async function apagarSessao(): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(CHAVE);
    return;
  }
  await SecureStore.deleteItemAsync(CHAVE);
}
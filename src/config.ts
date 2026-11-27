// Endereço base das Cloud Functions da Condlink. Vem do arquivo .env.
// Tudo que começa com EXPO_PUBLIC_ é copiado para dentro do app:
// serve para endereço, NUNCA para senha ou chave secreta.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? '';

// ★ O único lugar do código que sabe as rotas. Se a Condlink mudar uma rota,
// eu mudo só aqui. São functions que já existem: o app do morador
// da Condlink usa exatamente as mesmas.
export const ROTAS = {
  login: '/app-login/v1/login', // POST: usuário e senha → token
  unidade: '/app-pessoa-me/v1/pessoa/me', // GET: "quem sou eu?" → minha unidade
  // Uma rota só para as 4 operações do CRUD: o que muda é o método HTTP
  // (GET lista/detalhe, POST cadastra, PUT edita, DELETE inativa) e o id no fim.
  residentes: '/app-residente-manage/v1/residente/',
};
import http from 'k6/http';
import { check } from 'k6';

// Gera dados únicos por VU, iteração e timestamp para evitar conflito de e-mail
export function gerarUsuarioUnico() {
  const sufixo = `${__VU}_${__ITER}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  return {
    name: `Usuario QA ${sufixo}`,
    email: `qa_${sufixo}@ecommerce.local`,
    password: 'Password123!'
  };
}

// Registra um novo usuário e faz login retornando o token JWT
export function registrarELogar(baseUrl) {
  const usuario = gerarUsuarioUnico();
  const headers = { 'Content-Type': 'application/json' };

  // 1. Cadastro dinâmico
  const resCadastro = http.post(
    `${baseUrl}/auth/register`,
    JSON.stringify(usuario),
    { headers, tags: { name: 'POST /auth/register' } }
  );

  check(resCadastro, {
    'Cadastro: status 201': (r) => r.status === 201,
  });

  // 2. Login reaproveitando o e-mail e senha criados acima
  const resLogin = http.post(
    `${baseUrl}/auth/login`,
    JSON.stringify({ email: usuario.email, password: usuario.password }),
    { headers, tags: { name: 'POST /auth/login' } }
  );

  check(resLogin, {
    'Login: status 200': (r) => r.status === 200,
    'Login: retornou token': (r) => r.json('token') !== undefined,
  });

  return resLogin.json('token');
}

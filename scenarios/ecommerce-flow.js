import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Counter } from 'k6/metrics';
import { registrarELogar } from '../helpers/auth.js';

// Métricas customizadas exigidas no trabalho
export const tempoBuscaProdutos = new Trend('custom_tempo_busca_produtos');
export const tempoCriacaoPedido = new Trend('custom_tempo_criacao_pedido');
export const pedidosConcluidos = new Counter('custom_pedidos_concluidos');

export function executarFluxoCompra(baseUrl, itemProduto, tokenSetup) {
  // 1. Consulta pública de produtos e busca (usa massa do SharedArray)
  const resProdutos = http.get(`${baseUrl}/products?page=1&limit=10`, {
    tags: { name: 'GET /products' },
  });
  check(resProdutos, { 'GET /products status 200': (r) => r.status === 200 });

  const resBusca = http.get(`${baseUrl}/search/products?q=${itemProduto.busca}`, {
    tags: { name: 'GET /search/products' },
  });
  tempoBuscaProdutos.add(resBusca.timings.duration);
  check(resBusca, { 'GET /search/products status 200': (r) => r.status === 200 });

  // Think Time: simula o usuário analisando os produtos
  sleep(0.5);

  // 2. Registra novo usuário único e captura seu token JWT
  const tokenUsuario = registrarELogar(baseUrl) || tokenSetup;
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${tokenUsuario}`,
  };

  // Garante um productId único (entre 1 e 4500) para nunca esgotar o estoque da API
  const productIdDisponivel = ((itemProduto.productId + (__VU * 100) + __ITER) % 4500) + 1;

  // 3. Adiciona item ao carrinho reaproveitando o token JWT
  const resCarrinho = http.post(
    `${baseUrl}/cart/items`,
    JSON.stringify({
      productId: productIdDisponivel,
      quantity: itemProduto.quantidade,
    }),
    { headers: authHeaders, tags: { name: 'POST /cart/items' } }
  );
  check(resCarrinho, { 'POST /cart/items status 200/201': (r) => r.status === 200 || r.status === 201 });

  // 4. Finaliza o pedido e consulta os pedidos do usuário
  const resPedido = http.post(`${baseUrl}/orders`, null, {
    headers: authHeaders,
    tags: { name: 'POST /orders' },
  });
  tempoCriacaoPedido.add(resPedido.timings.duration);

  const pedidoOk = check(resPedido, {
    'POST /orders status 201': (r) => r.status === 201,
  });

  if (pedidoOk) {
    pedidosConcluidos.add(1);
  }

  const resMeusPedidos = http.get(`${baseUrl}/orders`, {
    headers: authHeaders,
    tags: { name: 'GET /orders' },
  });
  check(resMeusPedidos, { 'GET /orders status 200': (r) => r.status === 200 });

  // Think Time final
  sleep(0.5);
}

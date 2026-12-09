import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { executarFluxoCompra } from './scenarios/ecommerce-flow.js';

// Variável de ambiente (permite sobrescrever via linha de comando: -e BASE_URL=...)
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Leitura de arquivo externo via SharedArray (Data Driven Test)
const produtosMassa = new SharedArray('massa_produtos', function () {
  return JSON.parse(open('./data/produtos.json'));
});

export const options = {
  scenarios: {
    // 1. MODELO FECHADO: Carga baseada em quantidade de Usuários Virtuais (VUs) com Ramp-up e Ramp-down
    modelo_fechado_vus: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '10s', target: 15 }, // Ramp-up: sobe para 15 VUs em 10s
        { duration: '15s', target: 15 }, // Platô: mantém 15 VUs por 15s
        { duration: '10s', target: 0 },  // Ramp-down: reduz para 0 VUs em 10s
      ],
      startTime: '0s',
    },

    // 2. MODELO ABERTO: Carga baseada em taxa de chegada / throughput (15 iterações/s = ~90 req/s)
    modelo_aberto_throughput: {
      executor: 'constant-arrival-rate',
      rate: 15,             // 15 novas iterações por segundo (~90 req/s na API)
      timeUnit: '1s',
      duration: '25s',
      preAllocatedVUs: 30,  // VUs pré-alocados para sustentar a taxa
      maxVUs: 80,           // Máximo de VUs caso a API fique lenta
      startTime: '35s',     // Inicia logo após o término do modelo fechado
    },
  },

  // Thresholds baseados no SLO definido no trabalho (média < 400ms e erros < 1%)
  thresholds: {
    http_req_duration: ['avg<400'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.95'],
  },
};

// Função setup: executada 1 única vez antes da carga começar
export function setup() {
  const resStatus = http.get(`${BASE_URL}/status`);
  check(resStatus, { 'Setup: API está online (200)': (r) => r.status === 200 });

  const resAdmin = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({ email: 'admin@ecommerce.local', password: '123456' }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  return {
    baseUrl: BASE_URL,
    adminToken: resAdmin.json('token'),
  };
}

// Função principal executada pelos VUs
export default function (data) {
  const itemProduto = produtosMassa[__ITER % produtosMassa.length];
  executarFluxoCompra(data.baseUrl, itemProduto, data.adminToken);
}


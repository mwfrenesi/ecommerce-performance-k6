# Relatório de Evidências de Performance — Gargalos Identificados (Bônus)

## 1. SLOs Avaliados
Durante os testes de carga na **E-commerce Performance Lab API** (`http://localhost:3000`), os endpoints foram avaliados frente aos seguintes Objetivos de Nível de Serviço (SLOs):
* **Latência média máxima esperada:** `<= 400 ms`
* **Taxa máxima de erros da aplicação:** `<= 1%`

Sob carga combinada (modelo fechado até 15 VUs + modelo aberto de 15 iterações/s), **3 endpoints violaram os SLOs**, comprovando gargalos de latência e disponibilidade na API.

---

## 2. Evidência 1 — Degradação de Latência em `GET /search/products`

* **Endpoint:** `GET /search/products?q={termo}`
* **SLO Violado:** Latência média (`avg <= 400 ms`)
* **Comportamento Observado (`custom_tempo_busca_produtos`):**
  * Em baixa concorrência o endpoint responde em torno de `50 ms`, porém ao atingir o cenário de modelo aberto (15 iterações/s) a latência sofre um salto abrupto com picos acima de `2.500 ms` (`p95`), elevando a média geral acima do limite de `400 ms`.

### Trecho do Código de Teste (`scenarios/ecommerce-flow.js`)
```javascript
const resBusca = http.get(`${baseUrl}/search/products?q=${itemProduto.busca}`, {
  tags: { name: 'GET /search/products' },
});
tempoBuscaProdutos.add(resBusca.timings.duration);
check(resBusca, { 'GET /search/products status 200': (r) => r.status === 200 });
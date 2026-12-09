PROJETO FINAL – AUTOMAÇÃO DE TESTES DE PERFORMANCE

Pós-graduação em Automação de Testes de Software | PGATS-2026

Aluno: Max Willian Barbosa

Projeto: Projeto Final de Automação de Testes de Performance

Ferramenta: Grafana K6

API utilizada: E-commerce Performance Lab API

Repositório GitHub: https://github.com/mwfrenesi/ecommerce-performance-k6

1. INTRODUÇÃO

Este projeto tem como objetivo desenvolver e executar testes automatizados de performance utilizando a ferramenta Grafana K6, avaliando o comportamento de uma API REST de eCommerce sob diferentes condições de carga.

A proposta consiste em simular múltiplos usuários realizando operações comuns de uma plataforma de comércio eletrônico, como autenticação, pesquisa de produtos e consulta ao carrinho.

Além da execução dos testes, o projeto busca identificar possíveis gargalos de desempenho, analisar métricas e documentar evidências técnicas que permitam demonstrar problemas encontrados durante os testes de carga.

2. AMBIENTE DE TESTES
Item	Descrição
Ferramenta	Grafana K6
Linguagem	JavaScript
API	E-commerce Performance Lab API
Ambiente	Local
Sistema operacional	Windows
Editor	Visual Studio Code
Endereço da API	http://localhost:3000
Dashboard	K6 Web Dashboard

A API utilizada possui armazenamento em memória e disponibiliza endpoints para autenticação, gerenciamento de produtos, pesquisa, carrinho e pedidos.

3. ENDPOINT ANALISADO

O endpoint escolhido para investigação de performance foi:

GET /search/products

URL de execução:

http://localhost:3000/search/products?q=Notebook

Objetivo: realizar pesquisas de produtos cadastrados na plataforma de eCommerce.

A API possui uma massa inicial de 5.000 produtos, permitindo avaliar o comportamento das pesquisas sob diferentes níveis de concorrência.

4. REQUEST REALIZADA

Exemplo de requisição HTTP:

http
GET /search/products?q=Notebook HTTP/1.1
Host: localhost:3000
Accept: application/json


O teste automatizado utiliza o K6 para realizar requisições de pesquisa, variando os termos de busca conforme a massa de dados armazenada em arquivo JSON.

O código responsável pela pesquisa está modularizado no arquivo:

scenarios/ecommerce-flow.js

Trecho do código:

javascript
const busca = http.get(
    `${baseUrl}/search/products?q=${encodeURIComponent(produto.busca)}`,
    headers
);

tempoBusca.add(busca.timings.duration);
totalBuscas.add(1);
falhasBusca.add(busca.status !== 200);

check(busca, {
    'Busca retornou HTTP 200': (r) => r.status === 200,
});

5. ESTRATÉGIA DE TESTES DE PERFORMANCE

O projeto contempla dois modelos de aplicação de carga.

5.1 Modelo fechado

O modelo fechado utiliza uma quantidade definida de usuários virtuais (VUs), com aumento e redução gradual da carga.

O objetivo é avaliar o comportamento da aplicação conforme aumenta a quantidade de usuários simultâneos.

São utilizados stages para representar:

Ramp-up: aumento gradual de usuários.
Sustentação: manutenção da carga.
Ramp-down: redução gradual dos usuários virtuais.
5.2 Modelo aberto

O modelo aberto utiliza uma taxa de chegada de iterações por segundo, permitindo avaliar o comportamento da API sob um throughput configurado.

Essa estratégia permite observar a capacidade de processamento da aplicação diante de uma demanda constante.

6. MÉTRICAS ANALISADAS

Durante os testes são coletadas métricas nativas e customizadas do K6.

Métrica	Objetivo
http_req_duration	Tempo de resposta das requisições
http_req_failed	Percentual de requisições com falha
checks	Percentual de verificações aprovadas
iterations	Quantidade de iterações
vus	Usuários virtuais ativos
tempo_busca_produtos	Tempo de resposta das pesquisas
total_buscas	Total de pesquisas realizadas
falhas_busca	Percentual de pesquisas com falha
6.1 Thresholds

Foram configurados critérios de desempenho para avaliar os resultados:

javascript
thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.05'],
    checks: ['rate>0.95'],
    tempo_busca_produtos: ['p(95)<1000'],
}


Os limites representam os objetivos definidos para a avaliação.

7. EVIDÊNCIAS DA EXECUÇÃO

Nesta seção devem ser inseridas as evidências coletadas durante a execução real dos testes.

7.1 Evidência do endpoint

Inserir captura de tela do Swagger apresentando o endpoint:

GET /search/products

Arquivo sugerido: endpoint_swagger.png

7.2 Evidência da requisição

Inserir captura de tela demonstrando a requisição realizada e a resposta retornada pela API.

Arquivo sugerido: request_produtos.png

7.3 Evidência da execução do K6

Inserir captura de tela do terminal apresentando:

Quantidade de usuários virtuais.
Requisições realizadas.
Tempo médio de resposta.
Percentil p95.
Taxa de erros.
Resultado dos thresholds.

Arquivo sugerido: execucao_k6.png

7.4 Evidência do Dashboard

Inserir captura de tela do dashboard HTML gerado pelo K6.

Arquivo sugerido: dashboard_k6.png

7.5 Relatório HTML

O arquivo HTML gerado pela execução deverá ser disponibilizado junto ao projeto, permitindo a consulta visual das métricas coletadas.

8. ANÁLISE DO DESEMPENHO

A análise deverá considerar os resultados reais obtidos durante a execução dos testes.

Indicador	Resultado real
Tempo médio de resposta	A preencher
p90	A preencher
p95	A preencher
Requisições por segundo	A preencher
Taxa de falhas	A preencher
Checks aprovados	A preencher

Problema identificado:

A preencher após a análise dos resultados reais.

Comportamento observado:

Descrever se houve aumento significativo do tempo de resposta, falhas nas requisições ou descumprimento dos thresholds durante o aumento da carga.

Impacto potencial:

Uma degradação no endpoint de pesquisa pode prejudicar a experiência dos usuários, aumentando o tempo necessário para localizar produtos e comprometendo a experiência de compra.

9. CONCLUSÃO

O desenvolvimento deste projeto permitiu aplicar conceitos de automação de testes de performance utilizando Grafana K6 em uma API REST de eCommerce.

Foram contemplados conceitos como:

Ramp-up e Ramp-down.
Think Time.
Checks.
Thresholds.
Geração dinâmica de dados.
Reaproveitamento de token de autenticação.
Variáveis de ambiente.
Data Driven Testing com SharedArray.
Função setup.
Métricas customizadas.
Modelo fechado de carga.
Modelo aberto de carga.
Modularização dos cenários.

A investigação do endpoint de pesquisa de produtos possibilita avaliar o comportamento da API sob diferentes condições de carga e documentar eventuais gargalos de desempenho.

Os resultados finais deverão ser preenchidos com base nas execuções realizadas, acompanhados dos respectivos prints e relatórios.

Aluno: Max Willian Barbosa

Curso: Pós-graduação em Automação de Testes de Software

Turma: PGATS-2026

Projeto: Projeto Final de Automação de Testes de Performance

Repositório: https://github.com/mwfrenesi/ecommerce-performance-k6
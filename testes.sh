#!/bin/bash

API_URL="http://localhost:3027/api"

echo "=== INICIANDO TESTES AUTOMATIZADOS DA API ESPORTIVA ==="

# [FLUXO] Teste 1: Listagem geral de produtos (GET)
echo "[1] Listando todos os produtos..."
curl -s "$API_URL/produtos" | jq '.[0:2]'

# [TRANSF] Teste 2: Filtragem de produtos por marca e normalização via query string
echo "[2] Filtrando produtos da marca Nike..."
curl -s "$API_URL/produtos?marca=nike" | jq '.[] | {id, nome, preco, status}'

# [FLUXO] Teste 3: Cadastro de novo produto válido (POST)
echo "[3] Criando novo produto..."
curl -s -X POST "$API_URL/produtos" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Bola de Basquete Spalding","categoriaId":3,"preco":249.90,"quantidadeEstoque":10,"marca":"Spalding"}' | jq .

# [ERRO] Teste 4: Validação de erro 400 (envio de preço negativo)
echo "[4] Testando bloqueio de preço negativo (esperado HTTP 400)..."
curl -s -i -X POST "$API_URL/produtos" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Item Inválido","categoriaId":1,"preco":-50,"quantidadeEstoque":5,"marca":"Teste"}' | head -n 1

# [ERRO] Teste 5: Validação de erro 404 (busca por ID inexistente)
echo "[5] Testando busca de produto inexistente (esperado HTTP 404)..."
curl -s -i "$API_URL/produtos/9999" | head -n 1

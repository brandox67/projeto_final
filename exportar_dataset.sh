#!/bin/bash

AZUL=$'\e[1;34m'
VERDE=$'\e[1;32m'
VERMELHO=$'\e[1;31m'
RESET=$'\e[0m'

# [FLUXO] Definindo endpoint de origem e arquivo CSV de destino
API_URL="http://localhost:3031/api/produtos"
CSV_OUT="dataset_analitico.csv"

echo -e "${AZUL}[FLUXO] Extraindo dados brutos da API...${RESET}"
DADOS_JSON=$(curl -s "$API_URL")

# [ERRO] Verificando se a API respondeu com conteúdo válido
if [ -z "$DADOS_JSON" ] || [ "$DADOS_JSON" == "[]" ]; then
  echo -e "${VERMELHO}[ERRO] Falha na extração: API offline ou sem registros.${RESET}"
  exit 1
fi

# [TRANSF] Convertendo JSON para formato tabular CSV usando jq
echo -e "${VERDE}[TRANSF] Transformando JSON em CSV...${RESET}"
echo "$DADOS_JSON" | jq -r '(["ID","NOME","MARCA","PRECO","ESTOQUE","STATUS"] | @csv), (.[] | [.id, .nome, .marca, .preco, .quantidadeEstoque, .status] | @csv)' > "$CSV_OUT"

echo "Dataset gerado em $CSV_OUT:"
cat "$CSV_OUT"

#!/bin/bash

URL_API="http://localhost:3031/api/produtos"
ARQUIVO_SAIDA="dataset_analitico.csv"

# [FLUXO] Consome os dados brutos da API em formato JSON
DADOS_BRUTOS=$(curl -s "$URL_API")

# [ERRO] Interrompe o pipeline se a API estiver fora do ar ou retornar vazio
if [ -z "$DADOS_BRUTOS" ] || [ "$DADOS_BRUTOS" == "null" ]; then
    echo "Erro: Não foi possível extrair dados de $URL_API"
    exit 1
fi

# [TRANSF] Extrai colunas específicas, padroniza strings e exporta para CSV
echo "$DADOS_BRUTOS" | jq -r '
  (["ID","NOME","MARCA","PRECO","ESTOQUE","STATUS"] | @csv),
  (.[] | [
    .id,
    .nome,
    (.marca | ascii_upcase),
    .preco,
    .quantidadeEstoque,
    (.status | ascii_upcase)
  ] | @csv)
' > "$ARQUIVO_SAIDA"

echo "Pipeline concluído! Dataset salvo em: $ARQUIVO_SAIDA"

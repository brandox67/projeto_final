#!/bin/bash

# Definição de cores ANSI
AZUL=$'\e[1;34m'
VERDE=$'\e[1;32m'
VERMELHO=$'\e[1;31m'
AMARELO=$'\e[1;33m'
CIANO=$'\e[1;36m'
ROXO=$'\e[1;35m'
BRANCO=$'\e[1;37m'
RESET=$'\e[0m'

CSV_FILE="dataset_analitico.csv"

# [ERRO] Verifica se o dataset existe antes de gerar o gráfico
if [ ! -f "$CSV_FILE" ]; then
  echo -e "${VERMELHO}[ERRO] Arquivo $CSV_FILE não encontrado. Rode ./exportar_dataset.sh primeiro.${RESET}"
  exit 1
fi

TOTAL_PRODUTOS=$(tail -n +2 "$CSV_FILE" | wc -l)

echo -e "${CIANO}==================================================================================${RESET}"
echo -e "${BRANCO}               DASHBOARD EXECUTIVO - CATÁLOGO ESPORTIVO (ETL)                   ${RESET}"
echo -e "${CIANO}==================================================================================${RESET}"

# [TRANSF] Calcula KPIs financeiros gerais usando awk (Valor em Estoque, Preço Médio, Min/Max)
KPIS=$(tail -n +2 "$CSV_FILE" | tr -d '"' | awk -F',' '
BEGIN { total_val=0; soma_preco=0; total_pecas=0; max_p=0; min_p=999999 }
{
  preco = $4 + 0
  est = $5 + 0
  total_val += (preco * est)
  soma_preco += preco
  total_pecas += est
  if (preco > max_p) { max_p = preco; max_nome = $2 }
  if (preco < min_p) { min_p = preco; min_nome = $2 }
}
END {
  media = soma_preco / NR
  printf "%.2f|%.2f|%d|%s (R$ %.2f)|%s (R$ %.2f)", total_val, media, total_pecas, max_nome, max_p, min_nome, min_p
}')

IFS='|' read VALOR_ESTOQUE PRECO_MEDIO TOTAL_PECAS MAIS_CARO MAIS_BARATO <<< "$KPIS"

echo -e "${BRANCO}  Valor Total em Estoque:${RESET} ${VERDE}R$ ${VALOR_ESTOQUE}${RESET}   |   ${BRANCO} Total de Peças:${RESET} ${CIANO}${TOTAL_PECAS} un.${RESET}"
echo -e "${BRANCO}   Preço Médio do Catálogo:${RESET} ${AMARELO}R$ ${PRECO_MEDIO}${RESET}"
echo -e "${BRANCO}   Mais Caro:${RESET} ${MAIS_CARO}"
echo -e "${BRANCO}   Mais Barato:${RESET} ${MAIS_BARATO}"
echo -e "${CIANO}----------------------------------------------------------------------------------${RESET}"

# [TRANSF] 1. Status do Estoque
DISPONIVEIS=$(grep -c '"DISPONIVEL"' "$CSV_FILE")
ESGOTADOS=$(grep -c '"ESGOTADO"' "$CSV_FILE")
PCT_DISP=$(( DISPONIVEIS * 100 / TOTAL_PRODUTOS ))
PCT_ESG=$(( ESGOTADOS * 100 / TOTAL_PRODUTOS ))

echo ""
echo -e "${AMARELO}1. STATUS DE DISPONIBILIDADE (${TOTAL_PRODUTOS} itens):${RESET}"
printf "${VERDE}%-16s (%2d | %3d%%) │ " "DISPONIVEL" "$DISPONIVEIS" "$PCT_DISP"
printf '█%.0s' $(seq 1 $(( DISPONIVEIS * 3 )))
echo -e "${RESET}"

printf "${VERMELHO}%-16s (%2d | %3d%%) │ " "ESGOTADO" "$ESGOTADOS" "$PCT_ESG"
printf '█%.0s' $(seq 1 $(( ESGOTADOS * 3 )))
echo -e "${RESET}"

# [TRANSF] 2. Distribuição por Faixa de Preço
echo ""
echo -e "${AMARELO}2. DISTRIBUIÇÃO POR FAIXA DE PREÇO:${RESET}"
tail -n +2 "$CSV_FILE" | tr -d '"' | awk -F',' '
{
  p = $4 + 0
  if (p <= 200) eco++
  else if (p <= 500) med++
  else prem++
}
END {
  printf "Econômico (até R$200)|%d\n", eco+0
  printf "Intermed. (R$201-500)|%d\n", med+0
  printf "Premium   (> R$500)  |%d\n", prem+0
}' | while IFS='|' read FAIXA QTD; do
  PCT=$(( QTD * 100 / TOTAL_PRODUTOS ))
  LARGURA=$(( QTD * 5 ))
  [ "$LARGURA" -lt 1 ] && [ "$QTD" -gt 0 ] && LARGURA=1
  printf "${CIANO}%-21s (%2d | %2d%%) │ " "$FAIXA" "$QTD" "$PCT"
  [ "$QTD" -gt 0 ] && printf '▰%.0s' $(seq 1 $LARGURA)
  echo -e "${RESET}"
done

# [TRANSF] 3. Quantidade de Produtos por Marca
echo ""
echo -e "${AMARELO}3. VARIEDADE DE PRODUTOS POR MARCA:${RESET}"
tail -n +2 "$CSV_FILE" | cut -d',' -f3 | tr -d '"' | sort | uniq -c | while read QTD MARCA; do
  LARGURA=$(( QTD * 6 ))
  printf "${AZUL}%-16s (%2d un.)   │ " "$MARCA" "$QTD"
  printf '▓%.0s' $(seq 1 $LARGURA)
  echo -e "${RESET}"
done

# [TRANSF] 4. Unidades Físicas em Estoque por Marca
echo ""
echo -e "${AMARELO}4. UNIDADES FÍSICAS EM ESTOQUE POR MARCA:${RESET}"
tail -n +2 "$CSV_FILE" | tr -d '"' | awk -F',' '
{ estoque[$3] += $5 }
END { for (m in estoque) printf "%d|%s\n", estoque[m], m }' | sort -rn | while IFS='|' read SOMA MARCA; do
  LARGURA=$(( SOMA / 2 ))
  [ "$LARGURA" -lt 1 ] && [ "$SOMA" -gt 0 ] && LARGURA=1
  printf "${ROXO}%-16s (%2d pçs)  │ " "$MARCA" "$SOMA"
  if [ "$SOMA" -gt 0 ]; then
    printf '▒%.0s' $(seq 1 $LARGURA)
  else
    printf "${VERMELHO}(ZERADO)"
  fi
  echo -e "${RESET}"
done

# [TRANSF] 5. Valor Financeiro em Estoque por Marca (Preço x Estoque)
echo ""
echo -e "${AMARELO}5. CAPITAL IMOBILIZADO EM ESTOQUE POR MARCA (R$):${RESET}"
tail -n +2 "$CSV_FILE" | tr -d '"' | awk -F',' '
{ cap[$3] += ($4 * $5) }
END { for (m in cap) printf "%.2f|%s\n", cap[m], m }' | sort -rn | while IFS='|' read VALOR MARCA; do
  VALOR_INT=${VALOR%.*}
  LARGURA=$(( VALOR_INT / 400 ))
  [ "$LARGURA" -lt 1 ] && [ "$VALOR_INT" -gt 0 ] && LARGURA=1
  printf "${VERDE}%-16s (R$ %8s) │ " "$MARCA" "$VALOR"
  if [ "$VALOR_INT" -gt 0 ]; then
    printf '█%.0s' $(seq 1 $LARGURA)
  else
    printf "${VERMELHO}(SEM ESTOQUE)"
  fi
  echo -e "${RESET}"
done

# [ERRO] 6. Alerta de Reposição (Estoque <= 5 unidades)
echo ""
echo -e "${AMARELO}6. ALERTA DE REPOSIÇÃO (Itens Esgotados ou Estoque <= 5 un.):${RESET}"
tail -n +2 "$CSV_FILE" | tr -d '"' | awk -F',' '
($5 + 0) <= 5 {
  if (($5 + 0) == 0)
    printf "\033[1;31m [CRÍTICO - ESGOTADO] %-34s (0 un.)\033[0m\n", $2
  else
    printf "\033[1;33m [BAIXO ESTOQUE]      %-34s (%d un.)\033[0m\n", $2, $5
}'

echo -e "${CIANO}==================================================================================${RESET}"

# Evolução do avatar — grade 5×5

## Objetivo

Evoluir o avatar atual de 9 posições (grade 3×3) para 25 posições (grade 5×5), mantendo a identidade visual, o enquadramento e a proporção do personagem. A grade 5×5 terá 5 ângulos horizontais e 5 verticais.

## Posições atuais (9/25)

Os nove arquivos abaixo já são usados pelo `js/main.js`:

| Posição | Arquivo |
|---|---|
| Superior esquerda | `public/images/pedro-esquerda-alta.webp.png` |
| Superior centro | `public/images/pedro-alto.png` |
| Superior direita | `public/images/pedro-direita-alta.webp` |
| Centro esquerda | `public/images/pedro-esquerda.webp` |
| Centro | `public/images/pedro-frente.webp` |
| Centro direita | `public/images/pedro-personagem.webp` |
| Inferior esquerda | `public/images/pedro-esquerda-baixa.webp` |
| Inferior centro | `public/images/pedro-baixo.webp` |
| Inferior direita | `public/images/pedro-direita-baixa.webp` |

**Importante:** o nome usado pelo código para a posição superior esquerda é `pedro-esquerda-alta.webp.png`. Não trocar a extensão/caminho sem atualizar e testar o `js/main.js`.

## Grade planejada (25 posições)

As posições existentes ficam nas linhas e colunas 1, 3 e 5. As outras 16 células serão preenchidas com ângulos intermediários.

| Linha / ângulo vertical | Coluna 1 — esquerda | Coluna 2 — meio-esquerda | Coluna 3 — centro | Coluna 4 — meio-direita | Coluna 5 — direita |
|---|---|---|---|---|---|
| 1 — olhar para cima | Superior esquerda (existente) | Novo | Superior centro (existente) | Novo | Superior direita (existente) |
| 2 — intermediário alto | Novo | Novo | Novo | Novo | Novo |
| 3 — olhar à frente | Centro esquerda (existente) | Novo | Centro (existente) | Novo | Centro direita (existente) |
| 4 — intermediário baixo | Novo | Novo | Novo | Novo | Novo |
| 5 — olhar para baixo | Inferior esquerda (existente) | Novo | Inferior centro (existente) | Novo | Inferior direita (existente) |

## Padrão obrigatório para cada novo frame

- Canvas quadrado de 1024×1024 px.
- Personagem na mesma escala, centro e altura dos frames originais.
- Cabelo, rosto, barba, tom de pele e moletom preservados.
- Fundo transparente (PNG ou WebP com alpha), sem fundo cinza ou preto incorporado.
- Sem cortes no cabelo, queixo, pescoço ou ombros.
- Ângulo intermediário real: cada frame deve preencher uma célula específica da grade, sem repetir uma das nove poses existentes.
- Nome de arquivo previsível e extensão coerente com o formato real.

## Observações técnicas

- O `js/main.js` atual já pré-carrega as nove imagens e faz transição entre duas camadas com opacidade.
- Isso suaviza a troca de pose, mas não cria ângulos intermediários reais.
- Antes de ativar mistura ponderada entre vários frames, é necessário garantir dimensões, alinhamento e transparência consistentes. Um fundo cinza incorporado em algumas imagens pode produzir efeito fantasma.
- Não substituir os nove arquivos originais durante a criação dos novos frames.
- Integrar a grade 5×5 no JavaScript somente depois de validar visualmente os novos arquivos.

## Progresso

- [x] Grade 3×3 original identificada.
- [x] Caminhos dos nove frames usados pelo código registrados.
- [x] Grade 5×5 e critérios de exportação definidos.
- [ ] Criar e revisar os 16 frames intermediários.
- [ ] Integrar a seleção/interpolação 5×5 ao JavaScript.
- [ ] Testar desempenho, alinhamento e transições no portfólio.

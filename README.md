# Ártico Climatização — site

Versão estática do site, pronta para publicação em hospedagem estática.

## Arquivos
- `index.html`: estrutura da página
- `styles.css`: estilos responsivos
- `main.js`: interações dos cartões, formulário de orçamento, menu móvel e ano do rodapé

## Aguardando conteúdo real
Atualizar serviços, região atendida, WhatsApp, telefone e redes sociais antes de publicar.

Para configurar o envio do orçamento pelo WhatsApp, preencha a constante `WHATSAPP_NUMBER` no início de `main.js` com o número da empresa, incluindo DDI e DDD, somente com dígitos (por exemplo, `5511999999999`). Sem o número, o formulário mostra a mensagem preenchida para copiar. O site não agenda atendimentos automaticamente; data e período dependem da confirmação da equipe.

A estimativa de instalação é configurada em `INSTALLATION_ESTIMATE_CONFIG`, também no início de `main.js`. O cálculo usa R$ 350 como base padrão para 9.000/12.000 BTUs, interpolação linear até R$ 780 em 36.000 BTUs e os pesos em `complexityFactors` como percentuais da diferença entre esses valores. Esses pesos são parâmetros referenciais editáveis, não uma tabela oficial; o valor final depende da avaliação da equipe no local. O total estimado é limitado a R$ 780.

## Publicação

1. Publique a pasta inteira na hospedagem estática escolhida.
2. Defina `index.html` como página inicial.
3. Para Netlify, o arquivo `netlify.toml` já configura o diretório publicado.
4. Para GitHub Pages, publique esta pasta na branch configurada como origem do Pages.
5. Os arquivos `_headers` e `robots.txt` serão reconhecidos pela hospedagem compatível.

Não é necessário Node.js, banco de dados ou processo de build.

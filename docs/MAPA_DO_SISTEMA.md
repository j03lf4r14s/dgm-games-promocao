# Mapa do sistema

```text
index.html                 Documento e metadados
src/main.tsx               Entrada React e fontes locais
src/App.tsx                Página, catálogo, filtros, preços, WhatsApp e modal
src/index.css              Paleta, componentes, responsividade e movimento reduzido
src/config/loja.json       Configurações comerciais centralizadas
src/data/jogos.json        Dados validados/cadastrados do catálogo (inicialmente vazio)
docs/                      Guias, checklist e planilha de revisão
```

## Fluxo

1. `App.tsx` carrega as configurações e os registros do catálogo.
2. A promoção compara o horário atual à validade única de `loja.json`. O cálculo é `preço promocional × (1 − percentual/100)`.
3. Busca considera título e categorias; filtros combinam gênero e plataforma. Jogos `PS4/PS5` aparecem em ambos os filtros de plataforma.
4. Cada item pode abrir um diálogo de detalhes e criar uma mensagem de consulta no WhatsApp.
5. Sem número cadastrado, o link não direciona a um destinatário fictício.

Não há servidor, pagamento integrado, login ou banco de dados. Arquivos estáticos do catálogo são públicos; não coloque dados pessoais ou segredos neles.

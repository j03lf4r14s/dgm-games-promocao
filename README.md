# DGM GAMES

Vitrine digital para jogos de PlayStation 4 e PlayStation 5, com busca, filtros, preço com cupom, detalhes do jogo e contato pelo WhatsApp. O site não processa pagamentos nem cadastra clientes.

## Estado inicial e publicação segura

O repositório recebido continha apenas um README, sem aplicação, catálogo ou arquivos de configuração. A interface e a estrutura inicial foram criadas, mas **o catálogo está vazio**: os dados dos 133 jogos mencionados no briefing não estavam disponíveis neste repositório. Nenhum título, preço, edição, plataforma, capa ou disponibilidade foi inventado. Preencha `src/data/jogos.json` somente com dados confirmados antes de anunciar os itens.

O WhatsApp também permanece sem número configurado. Enquanto estiver vazio, os links abrem o WhatsApp sem destinatário específico, com a mensagem pronta para o cliente escolher o contato. Os procedimentos de ativação e entrega não foram presumidos.

## Executar localmente

Requisitos: Node.js 20.19+ (ou 22.12+) e npm.

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Onde configurar

- `src/config/loja.json`: nome, número de WhatsApp, cupom, percentual, validade, aviso do catálogo e texto de ativação/entrega.
- `src/data/jogos.json`: catálogo. Adicione objetos no formato abaixo.
- `src/App.tsx`: interface, pesquisa, filtros, ordenação, cálculo, modal e mensagens.
- `src/index.css`: identidade visual e responsividade.

### Modelo de jogo

```json
{
  "id": "identificador-unico",
  "nome": "Nome confirmado do jogo",
  "plataforma": "PS4",
  "categoria": "Ação",
  "categorias": ["Aventura"],
  "preco": 99.9,
  "edicao": "Edição confirmada",
  "descricao": "Descrição revisada.",
  "destaque": false,
  "disponibilidade": "consultar",
  "capa": null,
  "alt": "Capa de Nome confirmado do jogo"
}
```

Use somente plataformas confirmadas (`PS4`, `PS5` ou `PS4/PS5`). Preço final é calculado sobre `preco`, que representa o preço promocional. O desconto fica ativo até 23:59:59 no fuso de Brasília da data em `cupom.validade`; ao vencer, o site para de aplicar o cupom e não exibe contagem negativa.

Para configurar o atendimento, preencha `whatsappNumero` com apenas dígitos, incluindo DDI e DDD. Para liberar informações de ativação/entrega, confirme o texto com os responsáveis e só então altere `ativacaoEntrega.confirmado` e a mensagem correspondente.

## Arquitetura e checklist

- [`docs/MAPA_DO_SISTEMA.md`](docs/MAPA_DO_SISTEMA.md)
- [`docs/CHECKLIST_DE_TESTES.md`](docs/CHECKLIST_DE_TESTES.md)
- [`docs/REVISAO_DO_CATALOGO.md`](docs/REVISAO_DO_CATALOGO.md)
- [`docs/revisao-do-catalogo.csv`](docs/revisao-do-catalogo.csv)

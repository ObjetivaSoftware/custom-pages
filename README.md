# Páginas de erro da Objetiva Software

Páginas de erro para a Cloudflare com a identidade visual da Objetiva Software. Cada página mostra o Ray ID e os demais dados que o suporte precisa para rastrear a ocorrência.

## Páginas

| Grupo | Códigos |
|---|---|
| Configuração de DNS (Cloudflare) | 1000, 1001, 1002 |
| Cliente | 403, 404 |
| Servidor | 500, 502, 503, 504, 505 |
| Origem (Cloudflare) | 520, 521, 522, 523, 524 |

## Como editar

Os arquivos `*.html` da raiz são gerados. Edite em `src/` e rode, com Node.js e sem instalar nada:

```bash
node src/build.mjs
```

| Arquivo | Conteúdo |
|---|---|
| `src/pages.mjs` | Textos, dicas e botões de cada erro |
| `src/style.css` | Visual |
| `src/script.js` | Dados de rastreio, cópia e links de suporte |
| `src/logo.svg` | Logo vetorial extraído do manual da marca |
| `src/build.mjs` | Modelo HTML e geração |

Cada página é um único arquivo, com fontes, logo, CSS e JavaScript embutidos.

## Dados de rastreio

| Dado | De onde vem |
|---|---|
| Ray ID, IP e país | Tokens `::RAY_ID::`, `::CLIENT_IP::` e `::GEO::`, preenchidos pela Cloudflare |
| Código do erro e diagnóstico | Fixos em cada página |
| Status recebido | Status HTTP informado pelo navegador, quando compatível |
| Data e hora (local e UTC) | Relógio do visitante |
| Endereço acessado e página anterior | Navegador, sem os parâmetros depois de `?`, que podem conter dados sensíveis |
| Data center e protocolo | `/cdn-cgi/trace`, no próprio domínio |
| Navegador | User-Agent |

O botão "Copiar dados" e os links de e-mail e WhatsApp já levam tudo preenchido. Um dado indisponível não aparece, exceto o Ray ID, que vira "Não informado nesta resposta".

## Publicação na Cloudflare

1. Envie para a `main`. O GitHub Actions publica o repositório no GitHub Pages.
2. No painel da Cloudflare, abra a página personalizada correspondente e informe o endereço publicado.
3. Depois de qualquer alteração, use **Fetch custom page again**. A Cloudflare guarda uma cópia e não atualiza sozinha.

Limites da Cloudflare ([documentação](https://developers.cloudflare.com/rules/custom-errors/)):

- **Error Pages** não se aplicam aos status 500, 501, 503 e 505. Para eles, use **Custom Error Rules**.
- Há uma Error Page para toda a classe 5xx e outra para a 1xxx. Para ter uma página por código, use Custom Error Rules.
- As Error Pages 5xx e 1xxx precisam dos tokens `::CLOUDFLARE_ERROR_500S_BOX::` e `::CLOUDFLARE_ERROR_1000S_BOX::`. Eles ficam em "Ver diagnóstico da Cloudflare".
- O limite é de 1,5 MB por página. As atuais têm cerca de 120 KB, acima dos 10 KB das respostas *inline*: use *assets*.

## Identidade visual

- Cores: Dodger Blue `#0496ff`, branco, `#1c1c49` no painel de rastreio e `#ff5251` no ponto da falha.
- Títulos: o manual pede **Mazzard Bold**, que não está no repositório. As páginas usam **Poppins Bold** no lugar.
- Textos: Roboto.

## Licença

MIT. Veja [LICENSE](LICENSE).

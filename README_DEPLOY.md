# mygenealogy-server (Node/Express)

Rotas:
- POST /rewrite  { text, model? } -> { text }
- POST /translate { text, target?='pt' } -> { text }
- POST /ocr { imageDataUrl, langs?=['eng'] } -> { text }

## Deploy no Render (via GitHub)
1. Crie um repositório GitHub `mygenealogy-server`.
2. Envie estes arquivos.
3. Em https://render.com -> New -> Web Service -> Connect GitHub -> selecione o repo.
4. Build: `npm install`
5. Start: `node index.js`
6. Env Var: `OPENAI_API_KEY` com sua chave.
7. Deploy e use a URL gerada (ex: https://mygenealogy-server.onrender.com).

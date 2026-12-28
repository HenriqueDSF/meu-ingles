# Meu inglês

Plano de aulas de inglês com cartões, gramática, leitura e treino de fala. Funciona no navegador e pode ser instalado no celular.

- `index.html`: o app inteiro.
- `ponte.js`: login, sincronização, áudios e pedidos de IA por copiar e colar.
- `base.js`: Firebase empacotado. Para gerar de novo: `npm i firebase esbuild && npx esbuild fonte/base.src.js --bundle --minify --format=iife --global-name=Base --outfile=base.js`
- `config.js`: dados do projeto no Firebase. Não são segredo; quem protege é o `firestore.rules`.
- `audio/`: frases e leituras gravadas com o modelo Kokoro (Apache 2.0), vozes britânicas.

## Ligar o Firebase

1. Crie um projeto em https://console.firebase.google.com
2. Authentication: ative o provedor Google e inclua o endereço do site em Domínios autorizados.
3. Firestore Database: crie o banco em modo de produção e publique o conteúdo de `firestore.rules`.
4. Configurações do projeto: registre um app Web e copie os dados para `config.js`.

Textos de leitura: VOA Learning English e Project Gutenberg, em domínio público.

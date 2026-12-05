DEAD BY NIGHT PROJECT - LOJA (projeto de fas, sem dinheiro real)

O QUE E
  Site + servidor. Todo o saldo e FICTICIO: nada e cobrado. Novas contas comecam com R$ 100,00 de saldo
  ficticio (mude com START_CREDIT em centavos, ex.: START_CREDIT=1000000 = R$ 10.000,00) e ganham mais
  completando missoes. Cada compra gera UM codigo unico (DBN-XXXX-XXXX-XXXX) para o pacote inteiro.

RENDER (plano gratis)
  Build Command: (vazio)      Start Command: node server.js
  IMPORTANTE: o disco do plano gratis e apagado a cada reinicio/deploy. Para as contas NAO sumirem:
   1. Crie uma conta gratis em upstash.com e um banco Redis.
   2. Na aba REST do banco, copie UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN.
   3. No Render: Environment > adicione as duas variaveis. Pronto.
  O servidor gratis dorme apos ~15 min sem uso e leva ate 1 min para acordar. O jogo tenta de novo sozinho.

JOGO
  Use WeskerVsSurvivors_v70_conta.txt (o endereco do seu servidor ja esta em A.API).
  Depois do carregamento aparece Entrar / Criar conta (a mesma conta do site).
  Codigos: Loja > Codigos no jogo. O site mostra o pacote como resgatado.

OBSERVACOES
  - Missoes dependem de partidas enviadas pelo jogo; quem usa executor pode falsificar. O servidor limita a frequencia.
  - A senha aparece enquanto digita no jogo (o Roblox nao esconde texto sozinho). Use uma senha que nao use em mais nenhum lugar.
  - Ser gratuito ajuda, mas nao elimina o risco: as imagens e personagens pertencem a terceiros e rodar script de executor
    viola os Termos do Roblox (risco de banimento).

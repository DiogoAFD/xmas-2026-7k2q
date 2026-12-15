// ============================================================
//  CONFIG — tudo o que é conteúdo vive aqui. Edita à vontade.
//  Respostas e códigos estão em hash (SHA-256 com sal).
//  Para gerar hashes: node tools/gen-codes.mjs
//  Textos marcados com [PROVISÓRIO] são para tu reescreveres.
// ============================================================
window.CONFIG = {
  salt: '3fd15939a62549bc',

  // Hash do código secreto para saltar o passo atual.
  bypass: 'c3811f279cf54f098588ab75da2105c73b7be23338887c3f9c000892169a6d38',

  // Hash do código de cada QR (o QR contém  <site>/?k=<código>).
  codes: {
    qr0: '0d5ba9697acad3fd5f4c83c87ca955e38195c95eada7912698c247a258523496',
    qr1: '94ac0635e2199bba8758c54541b0f4ddb41cc342cc70081119473d87c5a835bf',
    qr2: 'f94ec03728800e07e7bb5665db337574695c5a7ad2dea9607caef717d4139424',
    qr3: '8e0d6442312b0c24be8721a4b009539b847ad41ccf8330a0f80cf74b74e2dde4',
    qr4: '7fb2fb9cfeb6a83848e39f3d07ef121b372d9537bda7dd2c5b9bc0fef282ec94',
    qr5: '0ed0eb4f4d24551daf52b4c30416ab9a3e3a1b0c284d2122f73db4b9fb9109f7',
  },

  ui: {
    agent: 'Agente Té',
    hintButton: 'Pedir ajuda ao Watson',
    hintNone: 'O Watson não tem nada para dizer.',
    hintClose: 'Entendido',
    next: 'Continuar',
    bypassPrompt: 'Código de acesso',
    bypassOk: 'Passo saltado.',
    bypassBad: 'Código errado.',
  },

  // Sequência de passos. Tipos disponíveis nesta versão:
  //   intro | hearts | message | gate (espera por um QR)
  steps: [
    {
      id: 'intro',
      type: 'intro',
      title: 'Caso Nº 2512',
      stamp: 'CONFIDENCIAL',
      lines: [
        'Agente Té,',
        'Chegou-nos um dossiê com a marca de uma mente brilhante e perigosa. Alguém espalhou três objetos pela vossa casa, e só a melhor detetive da agência os pode encontrar.',
        'A missão só arranca quando pisares território seguro. Até lá, um aquecimento.',
      ],
      button: 'Aceitar o caso',
      hint: 'Carrega no botão. Os detetives começam sempre por aceitar o caso.',
    },
    {
      id: 'hearts',
      type: 'hearts',
      title: 'Treino de reflexos',
      intro: 'Corações em fuga! Apanha o máximo que conseguires em 30 segundos. Toca neles antes que desapareçam.',
      seconds: 30,
      hint: 'Toca diretamente nos corações. Os que estão a piscar vão desaparecer primeiro.',
    },
    {
      id: 'prologue-msg',
      type: 'message',
      title: 'Mensagem cifrada',
      // [PROVISÓRIO] — escreve aqui a tua mensagem de Natal
      lines: [
        'Boa, Agente Té. Os reflexos estão afiados.',
        'Feliz Natal. Prepara-te: esta noite tens uma missão especial à tua espera.',
      ],
      button: 'Continuar',
      hint: 'Lê a mensagem e carrega em continuar.',
    },
    {
      id: 'locked',
      type: 'gate',
      gate: 'qr0',
      replay: 'hearts', // permite voltar a jogar até o QR ser lido
      title: 'Missão bloqueada 🔒',
      lines: [
        'A missão só começa quando chegares a casa.',
        'Procura o primeiro QR na porta de entrada.',
      ],
      hint: 'Está na porta de entrada de casa. Usa a câmara do telemóvel e aponta ao QR.',
      onUnlock: 'Acesso concedido. Nível 1 desbloqueado.',
    },
    {
      id: 'l1-intro',
      type: 'message',
      stamp: 'NÍVEL 1',
      title: 'O caso da bolsa',
      lines: [
        'Primeira pista, Agente.',
        'O vilão escondeu a bolsa da máquina fotográfica. Segue o rasto, resolve os testes e guarda cada dígito: formam o código do cofre.',
      ],
      button: 'Seguir a pista',
      hint: 'Carrega no botão para ver a primeira charada.',
    },
    {
      id: 'l1-riddle',
      type: 'gate',
      gate: 'qr1',
      icon: '🕵️',
      title: 'Pista 1',
      // [PROVISÓRIO] charada → frigorífico
      lines: [
        '"Sou uma caixa que vive sempre de porta fechada. Tenho luz, mas só quando me abres. Guardo o que não pode estragar, e hoje guardo também um segredo, escondido onde só o frio chega."',
        'Quando o encontrares, lê o QR com a câmara.',
      ],
      hint: 'É um eletrodoméstico da cozinha, e o QR está por dentro da porta.',
      onUnlock: 'Código aceite. Antes de avançares, o arquivo precisa de confirmar que és mesmo tu.',
    },
    {
      id: 'l1-quiz',
      type: 'quiz',
      title: 'Prova de identidade',
      intro: 'Três perguntas só podem ser respondidas pela verdadeira Agente Té. Acerta pelo menos duas.',
      need: 2,
      digit: 1,
      hint: 'Pensa em nós. A resposta certa é a que só tu e eu sabemos.',
      // [PROVISÓRIO] perguntas genéricas, troca por perguntas só vossas.
      // 'answer' é o hash da opção certa: node tools/hash.mjs "texto da opção"
      questions: [
        { q: 'Que série vimos recentemente juntos?', options: ['Sherlock Holmes', 'Black Mirror', 'Dr. House'], answer: 'b5efb63fc1a882d154879e3b8c00e5a5edafcae246b7294b2503a0a9b5c2f4a1' },
        { q: 'Quem montou esta missão secreta?', options: ['Moriarty', 'Diogo', 'O Watson'], answer: '08e03398eaeed3a971754181ab2b4a72db84983bddbd948606e1a3cf391e6478' },
        { q: 'O que andas a procurar neste nível?', options: ['O chapéu do Sherlock', 'A bolsa da máquina fotográfica', 'A chave da casa'], answer: '1034b2d9ac7695ee128cc8e4fac6c082dcdd649d6c19ef293b457f0622516e06' },
      ],
      pass: 'Identidade confirmada.',
      fail: 'O arquivo não está convencido. Tenta outra vez.',
    },
    {
      id: 'l1-focus',
      type: 'focus',
      title: 'Prova de foco',
      intro: 'Uma fotografia desfocada chegou ao arquivo. Mantém o dedo no ecrã para a focar.',
      image: 'assets/img/focus.svg', // [PROVISÓRIO] troca pela foto real
      holdSeconds: 3,
      reveal: 'Máquina de lavar roupa',
      hint: 'Não tires o dedo do ecrã. Quanto mais tempo seguras, mais nítida fica.',
    },
    {
      id: 'l1-bag',
      type: 'gate',
      gate: 'qr2',
      icon: '📷',
      title: 'Pista 2',
      lines: [
        'A fotografia revelou o esconderijo.',
        'Dentro da bolsa da máquina fotográfica há um QR. Lê-o aqui.',
      ],
      hint: 'A foto mostra uma máquina de lavar roupa. A bolsa está lá dentro.',
      digit: 2,
      onUnlock: 'Bolsa encontrada. Dígito guardado no caderno.',
    },
    {
      id: 'l1-selfie', type: 'selfie', title: 'Fotografia de arquivo', tag: 'Nível 1',
      intro: 'Todo o agente precisa de uma foto no dossiê. Tira uma selfie para o arquivo.',
      hint: 'Carrega em "Abrir câmara", autoriza o acesso e tira a selfie.',
    },
    {
      id: 'l2-intro', type: 'message', stamp: 'NÍVEL 2', title: 'O sinal remoto',
      lines: [
        'Primeiro objeto recuperado. Excelente, Agente.',
        'O segundo está guardado numa caixa fechada, e só abre com o código do cofre. Cada dígito está escondido num teste. Já tens dois no caderno 📓.',
      ],
      button: 'Seguir a pista', hint: 'Carrega no botão para começar o Nível 2.',
    },
    {
      id: 'l2-puzzle', type: 'puzzle', title: 'Fotografia rasgada',
      intro: 'Alguém rasgou uma fotografia em 12 pedaços. Arrasta cada peça para o sítio certo. Podes espreitar a imagem completa.',
      image: 'assets/img/puzzle.svg', // [PROVISÓRIO] troca pela foto de vocês
      done: 'Fotografia reconstruída.', digit: 3,
      hint: 'Começa pelos cantos e pelos bordos. O botão "Espreitar" mostra a imagem completa enquanto o seguras.',
    },
    {
      id: 'l2-sofa', type: 'gate', gate: 'qr3', icon: '🛋️', title: 'Pista 3',
      lines: [
        '"Todos os dias te recebo de braços abertos. Guardo o teu cansaço, os teus filmes e as tuas séries. Procura debaixo do que te apoia a cabeça quando te sentas em mim."',
        'Quando encontrares o QR, lê-o aqui.',
      ],
      hint: 'É onde se vê a televisão. O QR está debaixo de uma almofada.',
      onUnlock: 'Sinal encontrado. Falta decifrá-lo.',
    },
    {
      id: 'l2-simon', type: 'simon', title: 'Comando remoto', length: 6,
      intro: 'O comando emite uma sequência de cores. Observa e repete, uma de cada vez, até à sexta.',
      done: 'Sequência decifrada.', digit: 4,
      hint: 'Repete pela mesma ordem. Se falhares, a sequência recomeça do início.',
    },
    {
      id: 'l2-selfie', type: 'selfie', title: 'Fotografia de arquivo', tag: 'Nível 2',
      intro: 'Mais uma para o dossiê. Já tens os quatro dígitos. Tira uma selfie de vitória.',
      hint: 'Carrega em "Abrir câmara" e tira a selfie.',
    },
    {
      id: 'l2-box', type: 'gate', gate: 'qr4', icon: '🗄️', title: 'Pista 4',
      lines: [
        '"A caixa está escondida onde as roupas esperam por ti, atrás de uma porta que quase ninguém olha."',
        'Procura-a, e o QR que está junto dela.',
      ],
      hint: 'Está no quarto, atrás da porta do roupeiro.',
      onUnlock: 'Caixa localizada. Falta o código do cofre.',
    },
    {
      id: 'l2-vault', type: 'vault', title: 'O cofre',
      intro: 'Escreve os 4 dígitos, pela ordem em que os encontraste. Vê o caderno 📓 se precisares.',
      done: 'A caixa pode ser aberta. O segundo objeto está lá dentro.',
      hint: 'O código tem os dígitos 1, 2, 3 e 4 pela ordem. Abre o caderno 📓 em baixo à direita.',
    },
    {
      id: 'l3-intro', type: 'message', stamp: 'NÍVEL 3', title: 'O último caso',
      lines: [
        'Dois objetos recuperados. Falta o último, e é o mais difícil de encontrar.',
        'Primeiro, o corpo tem de estar relaxado: o agente que não descansa, falha.',
      ],
      button: 'Seguir a pista', hint: 'Carrega no botão para o último nível.',
    },
    {
      id: 'l3-massage', type: 'massage', title: 'Massagem de emergência', seconds: 20,
      intro: 'As costas do agente estão em nós. Toca sem parar na zona dolorida e enche a barra em 20 segundos. Se pararem, a tensão volta.',
      image: 'assets/img/massage.svg', // [PROVISÓRIO] troca pela foto das costas/pés
      fail: 'A tensão voltou. Vai de novo, com mais ritmo.', done: 'Tensão eliminada. O agente está pronto.',
      hint: 'Toca no ecrã o mais depressa possível, com um dedo ou os dois.',
    },
    {
      id: 'l3-selfie', type: 'selfie', title: 'Fotografia de arquivo', tag: 'Nível 3',
      intro: 'Última foto para o dossiê, depois da massagem. Mostra essa cara de relaxada.',
      hint: 'Carrega em "Abrir câmara" e tira a selfie.',
    },
    {
      id: 'l3-bed', type: 'gate', gate: 'qr5', icon: '🛏️', title: 'Pista final',
      lines: [
        '"No fim do dia, todos os segredos descansam no mesmo sítio. O último está escondido onde os sonhos começam, debaixo da manta que te aquece."',
        'Procura o QR junto do objeto.',
      ],
      hint: 'É na cama. O objeto está debaixo do edredão.',
      onUnlock: 'Último objeto encontrado. O caso está resolvido.',
    },
    {
      id: 'final', type: 'final', title: 'Caso encerrado',
      image: 'assets/img/puzzle.svg', // [PROVISÓRIO] a mesma foto do puzzle
      lines: [
        'Parabéns, Agente Té. Resolveste todos os casos.',
        'Feliz Natal. Obrigado por teres aceitado este caso e por resolveres tudo até ao fim. Os presentes são só o pretexto: o melhor da missão foi ter-te ao meu lado.',
      ],
      signature: '— Diogo',
      album: ['l1-selfie', 'l2-selfie', 'l3-selfie'],
      hint: 'O caso está encerrado. Não há mais nada para encontrar.',
    },
  ],

  // Dígitos do cofre (por ordem). O hash é do código completo escrito pela Té.
  digits: [6, 9, 5, 1],
  vault: '0a9d36618574c52bf72f68920983b784736e8f03baab83b94137083cb7f7b666',
};

// ============================================================
//  CONFIG — tudo o que é conteúdo vive aqui. Edita à vontade.
//  Respostas e códigos estão em hash (SHA-256 com sal).
//  Para gerar hashes: node tools/gen-codes.mjs
//  Textos marcados com [PROVISÓRIO] são para tu reescreveres.
// ============================================================
window.CONFIG = {
  // true = mostra "Saltar" nas selfies. METE false ANTES DE ENVIARES À TÉ.
  testMode: true,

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
        'Chegou-nos um caso. Alguém escondeu três embrulhos lá por casa e só tu os consegues encontrar.',
        'A missão só começa a sério quando chegares a casa. Até lá, aquece com um jogo.',
      ],
      button: 'Aceitar o caso',
      hint: 'Carrega no botão para aceitar o caso.',
    },
    {
      id: 'hearts',
      type: 'hearts',
      title: 'Treino de reflexos',
      intro: 'Apanha o máximo de corações que conseguires em 30 segundos. Toca neles antes que desapareçam.',
      seconds: 30,
      hint: 'Toca nos corações. Os que piscam desaparecem primeiro.',
    },
    {
      id: 'prologue-msg',
      type: 'message',
      title: 'Mensagem cifrada',
      // [PROVISÓRIO] — escreve aqui a tua mensagem de Natal
      lines: [
        'Boa, Agente Té. Os reflexos estão em dia.',
        'Feliz Natal. Quando chegares a casa, tens uma missão à tua espera.',
      ],
      button: 'Continuar',
      hint: 'Lê e carrega em continuar.',
    },
    {
      id: 'locked',
      type: 'gate',
      gate: 'qr0',
      replay: 'hearts', // permite voltar a jogar até o QR ser lido
      title: 'Missão bloqueada 🔒',
      lines: [
        'A missão só começa em casa.',
        'Procura o primeiro QR na porta de entrada.',
      ],
      hint: 'Está na porta de entrada. Aponta a câmara ao QR.',
      onUnlock: 'Acesso concedido. Nível 1 desbloqueado.',
    },
    {
      id: 'l1-intro',
      type: 'message',
      stamp: 'NÍVEL 1',
      title: 'O caso da bolsa',
      lines: [
        'Primeira pista, Agente.',
        'Há três embrulhos escondidos pela casa. Resolve os testes e guarda os dígitos que vais ganhando: juntos dão o código do cofre.',
      ],
      button: 'Seguir a pista',
      hint: 'Carrega no botão para ver a primeira pista.',
    },
    {
      id: 'l1-riddle',
      type: 'gate',
      gate: 'qr1',
      icon: '🕵️',
      title: 'Pista 1',
      // [PROVISÓRIO] charada → frigorífico
      lines: [
        '"Não sou casa, mas tenho porta. Tenho luz, mas só quando me abres. Lá dentro está sempre frio."',
        'Quando o encontrares, lê o QR.',
      ],
      hint: 'É um eletrodoméstico da cozinha. O QR está por dentro da porta.',
      onUnlock: 'Código aceite. Agora prova que és mesmo tu.',
    },
    {
      id: 'l1-quiz',
      type: 'quiz',
      title: 'Prova de identidade',
      intro: 'Três perguntas que só a verdadeira Agente Té sabe. Tens de acertar nas três.',
      need: 3,
      digit: 1,
      hint: 'Pensa em nós os dois.',
      // [PROVISÓRIO] perguntas genéricas, troca por perguntas só vossas.
      // 'answer' é o hash da opção certa: node tools/hash.mjs "texto da opção"
      questions: [
        { q: 'Que série vimos recentemente juntos?', options: ['Sherlock Holmes', 'Mr. Robot', 'The Handmaid\'s Tale'], answer: 'b5efb63fc1a882d154879e3b8c00e5a5edafcae246b7294b2503a0a9b5c2f4a1' },
        { q: 'Quem montou esta missão secreta?', options: ['Moriarty', 'Eurus Holmes', 'Di'], answer: '1ab0946cbb4a9760e9761130a62ad5ecc9951ce11c76f17d77b465a6dfd3bd21' },
        { q: 'Como se chama o melhor amigo e parceiro de Sherlock?', options: ['Lestrade', 'Watson', 'Mycroft'], answer: '4308c1f381b4cb6d18e16034bd2572dafcf4c8f58a4804adb5e53ae72cd597dc' },
      ],
      pass: 'Identidade confirmada.',
      fail: 'Resposta errada. Tenta outra vez.',
    },
    {
      id: 'l1-focus',
      type: 'focus',
      title: 'Prova de foco',
      intro: 'Chegou uma fotografia desfocada. Mantém o dedo no ecrã para a pôr em foco.',
      image: 'assets/img/focus.svg', // [PROVISÓRIO] troca pela foto real
      holdSeconds: 3,
      revealHint: 'Olha bem para a foto: é uma máquina de lavar roupa. O embrulho está lá dentro.',
      hint: 'Não tires o dedo do ecrã. Quanto mais seguras, mais nítida fica.',
    },
    {
      id: 'l1-bag',
      type: 'gate',
      gate: 'qr2',
      icon: '🎁',
      title: 'Pista 2',
      lines: [
        'A foto mostra onde está o primeiro embrulho.',
        'Abre-o e lê o QR.',
      ],
      hint: 'A foto mostra uma máquina de lavar roupa. O embrulho está lá dentro.',
      digit: 2,
      onUnlock: 'Primeiro embrulho encontrado. Dígito guardado no caderno.',
    },
    {
      id: 'l1-selfie', type: 'selfie', title: 'Fotografia de arquivo', tag: 'Nível 1',
      intro: 'Hora de uma selfie para o arquivo.',
      hint: 'Carrega em "Abrir câmara", autoriza o acesso e tira a selfie.',
    },
    {
      id: 'l2-intro', type: 'message', stamp: 'NÍVEL 2', title: 'O sinal remoto',
      lines: [
        'Primeiro embrulho aberto. Boa, Agente.',
        'O segundo só aparece com o código do cofre. Cada dígito está escondido num teste. Já tens dois no caderno 📓.',
      ],
      button: 'Seguir a pista', hint: 'Carrega no botão para começar o Nível 2.',
    },
    {
      id: 'l2-puzzle', type: 'puzzle', title: 'Fotografia rasgada',
      intro: 'Alguém rasgou uma fotografia em 12 pedaços. Arrasta as peças para o sítio certo.',
      image: 'assets/img/puzzle.svg', // [PROVISÓRIO] troca pela foto de vocês
      done: 'Fotografia reconstruída.', digit: 3,
      hint: 'Começa pelos cantos e pelos bordos: são as peças com um lado liso. Depois vai encaixando as do meio.',
    },
    {
      id: 'l2-sofa', type: 'gate', gate: 'qr3', icon: '🛋️', title: 'Pista 3',
      lines: [
        '"Recebo-te todos os dias de braços abertos. É aqui que vês filmes e séries. A pista está debaixo do que te apoia a cabeça."',
        'Quando a encontrares, lê o QR.',
      ],
      hint: 'É onde se vê a televisão. O QR está debaixo de uma almofada.',
      onUnlock: 'Sinal encontrado. Falta decifrá-lo.',
    },
    {
      id: 'l2-simon', type: 'simon', title: 'Comando remoto', length: 6,
      intro: 'O comando mostra uma sequência de cores. Repete-a pela mesma ordem, até à sexta.',
      done: 'Sequência decifrada.', digit: 4,
      hint: 'Repete pela mesma ordem. Se falhares, a sequência muda mas ficas no mesmo nível.',
    },
    {
      id: 'l2-selfie', type: 'selfie', title: 'Fotografia de arquivo', tag: 'Nível 2',
      intro: 'Mais uma para o arquivo. Já tens os quatro dígitos.',
      hint: 'Carrega em "Abrir câmara" e tira a selfie.',
    },
    {
      id: 'l2-vault', type: 'vault', title: 'O cofre',
      intro: 'Escreve os 4 dígitos pela ordem em que os encontraste. Se precisares, abre o caderno 📓.',
      done: 'Código certo. O segundo embrulho está escondido e a próxima pista diz-te onde.',
      hint: 'O código tem os dígitos 1, 2, 3 e 4 pela ordem. Abre o caderno 📓 em baixo à direita.',
    },
    {
      id: 'l2-box', type: 'gate', gate: 'qr4', icon: '🗄️', title: 'Pista 4',
      lines: [
        '"Aqui as roupas esperam por ti. O embrulho está atrás de uma porta que quase nunca abres."',
        'Quando o encontrares, lê o QR.',
      ],
      hint: 'Está no quarto, atrás da porta do roupeiro.',
      onUnlock: 'Segundo embrulho aberto. Falta só o último.',
    },
    {
      id: 'l3-intro', type: 'message', stamp: 'NÍVEL 3', title: 'O último caso',
      lines: [
        'Dois embrulhos abertos. Falta só o último.',
        'Mas primeiro tens de relaxar: um agente cansado falha.',
      ],
      button: 'Seguir a pista', hint: 'Carrega no botão para o último nível.',
    },
    {
      id: 'l3-massage', type: 'massage', title: 'Massagem de emergência', seconds: 20,
      intro: 'As costas do agente estão cheias de nós. Toca sem parar na zona dolorida e enche a barra em 20 segundos. Se parares, a tensão volta.',
      image: 'assets/img/massage.svg', // [PROVISÓRIO] troca pela foto das costas/pés
      fail: 'A tensão voltou. Tenta outra vez, com mais ritmo.', done: 'Tensão eliminada.',
      hint: 'Toca no ecrã o mais depressa possível, com um dedo ou os dois.',
    },
    {
      id: 'l3-selfie', type: 'selfie', title: 'Fotografia de arquivo', tag: 'Nível 3',
      intro: 'Última foto para o arquivo. Mostra essa cara de relaxada.',
      hint: 'Carrega em "Abrir câmara" e tira a selfie.',
    },
    {
      id: 'l3-bed', type: 'gate', gate: 'qr5', icon: '🛏️', title: 'Pista final',
      lines: [
        '"No fim do dia, os segredos vão dormir ao mesmo sítio. Este está debaixo da manta que te aquece."',
        'Quando o encontrares, lê o QR.',
      ],
      hint: 'É na cama, debaixo do edredão.',
      onUnlock: 'Último embrulho aberto. Caso resolvido.',
    },
    {
      id: 'final', type: 'final', title: 'Caso encerrado',
      image: 'assets/img/puzzle.svg', // [PROVISÓRIO] a mesma foto do puzzle
      lines: [
        'Parabéns, Agente Té. Resolveste todos os casos.',
        'Feliz Natal. Obrigado por teres aceite este caso e por resolveres tudo até ao fim. Espero que tenhas gostado da missão tanto como eu gostei de a preparar.',
      ],
      signature: '— Di',
      album: ['l1-selfie', 'l2-selfie', 'l3-selfie'],
      hint: 'O caso está encerrado. Não há mais nada para encontrar.',
    },
  ],

  // Dígitos do cofre (por ordem). O hash é do código completo escrito pela Té.
  digits: [2, 9, 0, 8],
  vault: '5e539dd75585355fe557ede6f9c69484a24a429866f076fabf23f63ab1e11266',
};

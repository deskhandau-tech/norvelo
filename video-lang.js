// How-to videos in other languages (and British English for the UK, Australia, NZ, Ireland, South Africa and India). Picks the visitor's language from the browser (English if there is no dub),
// and adds a small language switcher under each video. The steps beside each video on help.html follow the choice.
(function () {
  var LANGS = [
    ['en-GB', 'English (UK/AU)'], ['en', 'English (US)'], ['es', 'Español'], ['fr', 'Français'], ['it', 'Italiano'], ['pt-BR', 'Português (Brasil)'],
    ['hi', 'हिन्दी'], ['ja', '日本語'], ['zh', '中文']
  ];
  var LABEL = { en: 'Video language', 'en-GB': 'Video language', es: 'Idioma del vídeo', fr: 'Langue de la vidéo', it: 'Lingua del video', 'pt-BR': 'Idioma do vídeo', hi: 'वीडियो की भाषा', ja: '動画の言語', zh: '视频语言' };
  // The written steps beside each video (help.html). Button names stay in English, as they appear in the app.
  var STEPS = {
    es: {
      tour: ['Un recorrido de un minuto', 'Qué muestra la ventana y dónde está cada cosa.', ['Las tarjetas de la pantalla de inicio empiezan las tareas más comunes.', 'Tus charlas se guardan a la izquierda.', 'El progreso y los archivos que crea se ven a la derecha.', '"Settings" tiene la voz, el cerebro y tu licencia.']],
      install: ['Cómo instalar Norvelo', 'Desde la descarga hasta tu primera charla.', ['Pulsa "Download free for Windows" en esta web.', 'Si Windows muestra un cuadro azul que dice "Windows protected your PC", haz clic en "More info" y luego en "Run anyway".', 'Elige dónde instalarlo y pulsa "Install".', 'La primera vez que se abre, ponle nombre a tu asistente y elige una voz y un estilo.', 'Espera mientras descarga un cerebro para tu PC. Solo pasa una vez.']],
      using: ['Hablar y darle una tarea', 'Las dos formas de usarlo.', ['Pulsa la tarjeta "Talk to me" para empezar a hablar en voz alta.', 'Habla con normalidad. Puedes interrumpirle hablando.', 'Para trabajo de verdad, escribe la tarea en el cuadro.', 'Lee el plan que te muestra y apruébalo.', 'Lo que creó está en "Outputs", y la charla a la izquierda.']],
      pro: ['Comprar y activar Pro', 'Un solo pago y luego pegas tu clave.', ['Abre "Settings" y luego "Licence & updates".', 'Pulsa "Buy Pro" y paga en la página de pago de Polar.', 'Copia tu clave de la página de tu pedido en Polar o del correo con tu recibo.', 'Pégala en el cuadro y pulsa "Activate".', 'Una clave sirve para dos PCs.']],
      brain: ['Un cerebro más grande para un PC más potente', 'Elegir el modelo de IA que encaja con tu equipo.', ['Abre "Settings" y luego "Brain".', 'Pulsa "Download a different brain".', 'Elige uno que encaje con tu tarjeta gráfica y tu memoria. Cada uno dice lo que necesita.', 'Se descarga y se pone en marcha.', 'Si las respuestas van lentas, vuelve y elige uno más pequeño.']]
    },
    fr: {
      tour: ['Une visite d\'une minute', 'Ce que montre la fenêtre, et où trouver les choses.', ['Les cartes de l\'écran d\'accueil lancent les tâches courantes.', 'Tes discussions sont enregistrées à gauche.', 'La progression et les fichiers créés s\'affichent à droite.', '« Settings » contient la voix, le cerveau et ta licence.']],
      install: ['Installer Norvelo', 'Du téléchargement à ta première discussion.', ['Clique sur « Download free for Windows » sur ce site.', 'Si Windows affiche un cadre bleu « Windows protected your PC », clique sur « More info », puis sur « Run anyway ».', 'Choisis où l\'installer et clique sur « Install ».', 'Au premier lancement, donne un nom à ton assistant et choisis une voix et un style.', 'Patiente pendant qu\'il télécharge un cerveau adapté à ton PC. Ça n\'arrive qu\'une fois.']],
      using: ['Lui parler et lui confier une tâche', 'Les deux façons de l\'utiliser.', ['Clique sur la carte « Talk to me » pour discuter à voix haute.', 'Parle normalement. Tu peux lui couper la parole.', 'Pour du vrai travail, écris la tâche dans la case.', 'Lis le plan qu\'il te montre, puis approuve-le.', 'Ce qu\'il a créé est dans « Outputs », et la discussion à gauche.']],
      pro: ['Acheter et activer Pro', 'Un seul paiement, puis tu colles ta clé.', ['Ouvre « Settings », puis « Licence & updates ».', 'Clique sur « Buy Pro » et paie sur la page de paiement Polar.', 'Copie ta clé depuis ta page de commande Polar ou ton e-mail de reçu.', 'Colle-la dans la case et clique sur « Activate ».', 'Une clé marche sur deux PC.']],
      brain: ['Un plus gros cerveau pour un PC plus puissant', 'Adapter le modèle d\'IA à ton matériel.', ['Ouvre « Settings », puis « Brain ».', 'Clique sur « Download a different brain ».', 'Choisis-en un adapté à ta carte graphique et à ta mémoire. Chacun indique ce qu\'il lui faut.', 'Il se télécharge et se met en place.', 'Si les réponses deviennent lentes, reviens et choisis-en un plus petit.']]
    },
    it: {
      tour: ['Un giro di un minuto', 'Cosa mostra la finestra, e dove trovare le cose.', ['Le schede della schermata iniziale avviano i lavori più comuni.', 'Le tue chat sono salvate a sinistra.', 'L\'avanzamento e i file che crea si vedono a destra.', 'In "Settings" ci sono la voce, il cervello e la tua licenza.']],
      install: ['Installare Norvelo', 'Dal download alla tua prima chat.', ['Clicca su "Download free for Windows" in questo sito.', 'Se Windows mostra un riquadro blu "Windows protected your PC", clicca su "More info" e poi su "Run anyway".', 'Scegli dove installarlo e clicca su "Install".', 'Al primo avvio, dai un nome al tuo assistente e scegli una voce e uno stile.', 'Aspetta mentre scarica un cervello adatto al tuo PC. Succede solo una volta.']],
      using: ['Parlargli e dargli un lavoro', 'I due modi per usarlo.', ['Clicca sulla scheda "Talk to me" per parlare a voce.', 'Parla normalmente. Puoi interromperlo parlando.', 'Per un lavoro vero, scrivilo nella casella.', 'Leggi il piano che ti mostra, poi approvalo.', 'Quello che ha creato è in "Outputs", e la chat è a sinistra.']],
      pro: ['Comprare e attivare Pro', 'Un solo pagamento, poi incolli la chiave.', ['Apri "Settings", poi "Licence & updates".', 'Clicca su "Buy Pro" e paga nella pagina di pagamento di Polar.', 'Copia la chiave dalla pagina dell\'ordine su Polar o dall\'email della ricevuta.', 'Incollala nella casella e clicca su "Activate".', 'Una chiave vale per due PC.']],
      brain: ['Un cervello più grande per un PC più potente', 'Scegliere il modello di IA adatto al tuo computer.', ['Apri "Settings", poi "Brain".', 'Clicca su "Download a different brain".', 'Scegline uno adatto alla tua scheda video e alla tua memoria. Ognuno dice cosa gli serve.', 'Si scarica e si avvia.', 'Se le risposte diventano lente, torna indietro e scegline uno più piccolo.']]
    },
    'pt-BR': {
      tour: ['Um tour de um minuto', 'O que a janela mostra, e onde fica cada coisa.', ['Os cartões da tela inicial começam as tarefas mais comuns.', 'Suas conversas ficam salvas à esquerda.', 'O progresso e os arquivos que ele cria aparecem à direita.', 'Em "Settings" ficam a voz, o cérebro e a sua licença.']],
      install: ['Como instalar o Norvelo', 'Do download até a sua primeira conversa.', ['Clique em "Download free for Windows" neste site.', 'Se o Windows mostrar uma caixa azul "Windows protected your PC", clique em "More info" e depois em "Run anyway".', 'Escolha onde instalar e clique em "Install".', 'Na primeira vez que abrir, dê um nome ao seu assistente e escolha uma voz e um visual.', 'Espere enquanto ele baixa um cérebro para o seu PC. Isso só acontece uma vez.']],
      using: ['Conversar e passar uma tarefa', 'Os dois jeitos de usar.', ['Clique no cartão "Talk to me" para conversar falando.', 'Fale normalmente. Dá para interromper falando por cima.', 'Para trabalho de verdade, escreva a tarefa na caixa.', 'Leia o plano que ele mostra e aprove.', 'O que ele criou fica em "Outputs", e a conversa fica à esquerda.']],
      pro: ['Comprar e ativar o Pro', 'Um pagamento só, depois é colar a chave.', ['Abra "Settings" e depois "Licence & updates".', 'Clique em "Buy Pro" e pague na página de pagamento da Polar.', 'Copie a sua chave da página do pedido na Polar ou do e-mail com o recibo.', 'Cole na caixa e clique em "Activate".', 'Uma chave vale para dois PCs.']],
      brain: ['Um cérebro maior para um PC mais forte', 'Escolher o modelo de IA certo para o seu computador.', ['Abra "Settings" e depois "Brain".', 'Clique em "Download a different brain".', 'Escolha um que combine com a sua placa de vídeo e a sua memória. Cada um diz do que precisa.', 'Ele baixa e já entra em uso.', 'Se as respostas ficarem lentas, volte e escolha um menor.']]
    },
    hi: {
      tour: ['एक मिनट की सैर', 'विंडो में क्या दिखता है, और कौन सी चीज़ कहाँ है।', ['होम स्क्रीन के कार्ड आम काम शुरू करते हैं।', 'आपकी बातचीत बाईं तरफ़ सेव रहती हैं।', 'प्रोग्रेस और इसकी बनाई फ़ाइलें दाईं तरफ़ दिखती हैं।', '"Settings" में आवाज़, दिमाग़ और आपका लाइसेंस है।']],
      install: ['Norvelo इंस्टॉल करना', 'डाउनलोड से लेकर आपकी पहली बातचीत तक।', ['इस साइट पर "Download free for Windows" दबाइए।', 'अगर Windows नीला "Windows protected your PC" बॉक्स दिखाए, तो "More info" पर क्लिक कीजिए, फिर "Run anyway" पर।', 'चुनिए कि इसे कहाँ इंस्टॉल करना है, और "Install" दबाइए।', 'पहली बार खुलने पर, अपने असिस्टेंट को नाम दीजिए और आवाज़ और लुक चुनिए।', 'जब तक यह आपके PC के लिए दिमाग़ डाउनलोड करता है, इंतज़ार कीजिए। यह सिर्फ़ एक बार होता है।']],
      using: ['बात करना और काम देना', 'इसे इस्तेमाल करने के दो तरीके।', ['बोलकर बात करने के लिए "Talk to me" कार्ड दबाइए।', 'आराम से बोलिए। बीच में बोलकर इसे रोक सकते हैं।', 'असली काम के लिए, बॉक्स में काम लिखिए।', 'यह जो प्लान दिखाए उसे पढ़िए, फिर मंज़ूरी दीजिए।', 'इसने जो बनाया वह "Outputs" में मिलेगा, और बातचीत बाईं तरफ़।']],
      pro: ['Pro खरीदना और चालू करना', 'एक बार पेमेंट, फिर अपनी key पेस्ट कीजिए।', ['"Settings" खोलिए, फिर "Licence & updates"।', '"Buy Pro" दबाइए और Polar के पेमेंट पेज पर पेमेंट कीजिए।', 'अपनी key Polar के ऑर्डर पेज से या रसीद वाले ईमेल से कॉपी कीजिए।', 'उसे बॉक्स में पेस्ट कीजिए और "Activate" दबाइए।', 'एक key दो PC पर चलती है।']],
      brain: ['दमदार PC के लिए बड़ा दिमाग़', 'अपने कंप्यूटर के हिसाब से AI मॉडल चुनना।', ['"Settings" खोलिए, फिर "Brain"।', '"Download a different brain" दबाइए।', 'ऐसा चुनिए जो आपके ग्राफ़िक्स कार्ड और मेमोरी में फ़िट हो। हर एक बताता है कि उसे क्या चाहिए।', 'यह डाउनलोड होकर चालू हो जाता है।', 'अगर जवाब धीमे आने लगें, तो वापस जाकर छोटा वाला चुनिए।']]
    },
    ja: {
      tour: ['1分でわかる画面案内', '画面に何があって、どこにあるか。', ['ホーム画面のカードで、よく使う作業を始められます。', '会話は左側に保存されます。', '進み具合と作ったファイルは右側に出ます。', '「Settings」で、声・頭脳・ライセンスを設定できます。']],
      install: ['Norvelo のインストール', 'ダウンロードから、はじめての会話まで。', ['このサイトの「Download free for Windows」を押します。', '青い「Windows protected your PC」の画面が出たら、「More info」、次に「Run anyway」をクリックします。', 'インストール先を選んで、「Install」を押します。', '初回起動時に、アシスタントの名前を決めて、声と見た目を選びます。', 'お使いのPCに合った頭脳をダウンロードするまで待ちます。これは一回だけです。']],
      using: ['話す、仕事を頼む', 'ふたつの使い方。', ['「Talk to me」のカードを押すと、声で会話できます。', 'ふつうに話してください。途中で話しかけて、さえぎることもできます。', 'ちゃんとした作業は、枠にやってほしいことを入力します。', '表示された計画を読んで、OKします。', '作ったものは「Outputs」に、会話は左側にあります。']],
      pro: ['Pro を買って、有効にする', '支払いは一回。あとはキーを貼り付けるだけ。', ['「Settings」を開き、「Licence & updates」を選びます。', '「Buy Pro」を押して、Polar の支払いページで支払います。', 'Polar の注文ページか、領収書のメールからキーをコピーします。', '枠に貼り付けて、「Activate」を押します。', 'キーひとつで、PC 2台まで使えます。']],
      brain: ['強いPCには、大きな頭脳を', 'お使いのPCに合ったAIモデルを選ぶ。', ['「Settings」を開き、「Brain」を選びます。', '「Download a different brain」を押します。', 'グラフィックカードとメモリに合うものを選びます。それぞれ必要なものが書いてあります。', 'ダウンロードされて、使えるようになります。', '返事が遅くなったら、戻って小さいものを選びましょう。']]
    },
    zh: {
      tour: ['一分钟导览', '窗口里有什么，东西都在哪儿。', ['主屏幕上的卡片可以开始常用的任务。', '你的聊天保存在左边。', '进度和它做出来的文件显示在右边。', '“Settings”里有声音、大脑和你的许可证。']],
      install: ['安装 Norvelo', '从下载到你的第一次聊天。', ['在本网站点击“Download free for Windows”。', '如果系统弹出蓝色的“Windows protected your PC”窗口，先点“More info”，再点“Run anyway”。', '选好安装位置，然后点“Install”。', '第一次打开时，给你的助手起个名字，再选一个声音和外观。', '等它为你的电脑下载一个大脑。只需要这一次。']],
      using: ['说话和派活儿', '两种用法。', ['点“Talk to me”卡片，就可以直接说话聊天。', '正常说话就行，也可以直接插话打断它。', '要干正事，就在框里输入任务。', '看一下它给出的计划，然后批准。', '它做出来的东西在“Outputs”里，聊天记录在左边。']],
      pro: ['购买并开通 Pro', '只付一次钱，然后粘贴你的密钥。', ['打开“Settings”，再点“Licence & updates”。', '点“Buy Pro”，在 Polar 付款页面完成付款。', '从 Polar 订单页面或收据邮件里复制你的密钥。', '把它粘贴到框里，然后点“Activate”。', '一个密钥可以用在两台电脑上。']],
      brain: ['电脑更强，大脑更大', '选一个适合你电脑配置的 AI 模型。', ['打开“Settings”，再点“Brain”。', '点“Download a different brain”。', '选一个适合你显卡和内存的。每个都写了需要什么配置。', '它会自动下载并开始使用。', '如果回复变慢了，就回去选一个小一点的。']]
    }
  };
  var HAVE = LANGS.map(function (l) { return l[0]; });
  function pick() {
    try { var s = localStorage.getItem('videoLang'); if (s && HAVE.indexOf(s) >= 0) return s; } catch (e) { /* private mode */ }
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i] || '').toLowerCase(), base = l.split('-')[0];
      if (base === 'en') return /^en-(au|nz|gb|ie|za|in)\b/.test(l) ? 'en-GB' : 'en';
      if (base === 'pt') return 'pt-BR';
      if (['es', 'fr', 'it', 'hi', 'ja', 'zh'].indexOf(base) >= 0) return base;
    }
    return 'en';
  }
  var players = [];
  document.querySelectorAll('.vid video').forEach(function (v) {
    var src = v.querySelector('source'); if (!src) return;
    var m = /video\/([a-z]+)\.mp4$/.exec(src.getAttribute('src') || ''); if (!m) return;
    var name = m[1], wrap = v.closest('.vid'), sec = v.closest('section');
    var orig = null;
    if (sec && sec.querySelector('h2')) {
      orig = { h2: sec.querySelector('h2').textContent, note: (sec.querySelector('p.note') || {}).textContent, steps: [].map.call(sec.querySelectorAll('ol li'), function (li) { return li.innerHTML; }) };
    }
    var bar = document.createElement('div'); bar.className = 'vlang';
    var lab = document.createElement('span'); lab.className = 'vlang-l'; bar.appendChild(lab);
    LANGS.forEach(function (l) {
      var b = document.createElement('button'); b.type = 'button'; b.lang = l[0]; b.dataset.lang = l[0]; b.textContent = l[1];
      b.addEventListener('click', function () { set(l[0], true); });
      bar.appendChild(b);
    });
    var box = document.createElement('div'); box.className = 'vbox';
    wrap.parentNode.insertBefore(box, wrap); box.appendChild(wrap); box.appendChild(bar);
    players.push({ v: v, src: src, name: name, bar: bar, lab: lab, sec: sec, orig: orig });
  });
  function set(lang, chosen) {
    if (chosen) { try { localStorage.setItem('videoLang', lang); } catch (e) { /* fine */ } }
    players.forEach(function (p) {
      var base = lang === 'en' ? 'video/' : 'video/' + lang + '/';
      var want = base + p.name + '.mp4';
      if (p.src.getAttribute('src') !== want) {
        var playing = !p.v.paused;
        p.src.setAttribute('src', want); p.v.setAttribute('poster', base + p.name + '.jpg'); p.v.load();
        if (playing && chosen) p.v.play().catch(function () {});
      }
      p.lab.textContent = LABEL[lang] || LABEL.en;
      p.bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
      if (p.orig) {
        var t = STEPS[lang] && STEPS[lang][p.name];
        var h2 = p.sec.querySelector('h2'), note = p.sec.querySelector('p.note'), lis = p.sec.querySelectorAll('ol li');
        h2.textContent = t ? t[0] : p.orig.h2;
        if (note) note.textContent = t ? t[1] : p.orig.note;
        var ol = p.sec.querySelector('ol');
        if (ol) {
          var items = t ? t[2] : p.orig.steps;
          ol.innerHTML = items.map(function (s) { return '<li>' + (t ? s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) : s) + '</li>'; }).join('');
          ol.lang = t ? lang : (lang === 'en-GB' ? 'en-GB' : 'en');
        }
        h2.lang = t ? lang : (lang === 'en-GB' ? 'en-GB' : 'en');
      }
    });
  }
  if (players.length) set(pick(), false);
})();

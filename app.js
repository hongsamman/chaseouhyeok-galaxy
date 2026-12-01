/* ══════════════════════════════════════════════
   차서혁 — 한남동, 21:47
   ══════════════════════════════════════════════ */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const screens = $('#screen');
  const lockEl = $('#lock');
  const homeEl = $('#home');
  const appEl = $('#appLayer');

  /* ── story clock (frozen at 21:47) ── */
  let cursor = 21 * 60 + 47;
  const hm = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const tick = (step = 1) => { cursor += step; return hm(cursor); };

  /* ══════════════════════════════════════════════
     잠금 화면
     ══════════════════════════════════════════════ */
  const NOTIS = [
    {
      app: '카카오톡', ic: 'K', cls: '', title: '박 실장', time: '21:31', target: { chat: 'sec' },
      text: '성수동 카페 체류 두 시간 여덟 분. 동석 남성 두 분. 웃으신 횟수는 여섯 번입니다.'
    },
    {
      app: '카카오톡', ic: 'K', cls: '', title: '와이프', time: '21:44', target: { chat: 'wife' }, unread: true,
      text: '이제 막 출발했어요! 금방 들어갈게요.'
    },
    {
      app: '신한카드', ic: '신한', cls: 'bank', title: '승인 480,000원', time: '20:41', target: { app: 'gallery' },
      text: '르리에 · 12/01 20:41 · 카드 끝자리 0374 · 보내는 사람 표기 "비공개"'
    },
    {
      app: '태성그룹 비서실', ic: '태', cls: 'office', title: '내일 일정', time: '21:38', target: { app: 'calendar' },
      text: '09:00 이사회 사전 브리핑 자료 송부. 14:00 한남동 방문은 취소 처리했습니다.'
    }
  ];

  const notiStack = $('#notiStack');
  notiStack.innerHTML = NOTIS.map((n, i) => `
    <button class="noti" data-noti="${i}" type="button">
      <span class="noti-ic ${n.cls}">${n.ic}</span>
      <span class="noti-body">
        <span class="noti-meta"><span>${n.app}</span><span>${n.time}</span></span>
        <span class="noti-title">${n.title}</span>
        <span class="noti-text">${n.text}</span>
      </span>
    </button>`).join('');

  let unlocked = false;

  function setTone(t) { screens.dataset.tone = t; }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    homeEl.classList.add('is-active');
    setTone('ondark');
    renderChatList();
  }

  function doUnlock(then) {
    lockEl.style.transition = 'transform .42s cubic-bezier(.2,.8,.2,1), opacity .42s';
    lockEl.style.transform = 'translateY(-102%)';
    lockEl.style.opacity = '0';
    homeEl.classList.add('is-active');
    setTimeout(() => {
      lockEl.classList.remove('is-active');
      lockEl.style.transition = '';
      lockEl.style.transform = '';
      lockEl.style.opacity = '';
      unlock();
      if (then) then();
    }, 400);
  }

  /* drag to unlock */
  let touchStart = null, dragDy = 0;
  lockEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.noti')) return;
    touchStart = e.clientY; dragDy = 0;
    lockEl.style.transition = 'none';
  });
  window.addEventListener('pointermove', (e) => {
    if (touchStart === null) return;
    dragDy = Math.min(0, (e.clientY - touchStart) * 0.75);
    lockEl.style.transform = `translateY(${dragDy}px)`;
  });
  window.addEventListener('pointerup', () => {
    if (touchStart === null) return;
    lockEl.style.transition = '';
    if (dragDy < -64) { doUnlock(); }
    else { lockEl.style.transform = ''; }
    touchStart = null;
  });

  $('#lockHint').addEventListener('click', () => doUnlock());
  $('#fingerprint').addEventListener('click', () => doUnlock());

  notiStack.addEventListener('click', (e) => {
    const b = e.target.closest('.noti');
    if (!b) return;
    const n = NOTIS[+b.dataset.noti];
    doUnlock(() => {
      if (n.target.chat) openApp('kakao'), openChat(n.target.chat);
      else if (n.target.app) openApp(n.target.app);
    });
  });

  /* ══════════════════════════════════════════════
     홈
     ══════════════════════════════════════════════ */
  const STORY_TODAY = new Date(2026, 11, 1);
  const CONTRACT_END = new Date(2026, 11, 24);
  const dday = Math.round((CONTRACT_END - STORY_TODAY) / 86400000);
  $('#ddayNum').textContent = dday;

  function updateKakaoBadge() {
    const total = CHATS.reduce((s, c) => s + (c.unread || 0), 0);
    const badge = $('#kakaoBadge');
    badge.textContent = total;
    badge.style.display = total ? 'grid' : 'none';
  }

  const VIEW_OF = {
    kakao: 'v-kakao-list', notes: 'v-notes', calendar: 'v-cal',
    phone: 'v-phone', gallery: 'v-gallery', settings: 'v-settings'
  };

  function openApp(name) {
    Object.values(VIEW_OF).forEach((id) => $('#' + id).classList.remove('is-active'));
    $('#v-kakao-chat').classList.remove('is-active');
    $('#v-note').classList.remove('is-active');
    $('#' + VIEW_OF[name]).classList.add('is-active');
    appEl.classList.add('is-active');
    setTone(name === 'kakao' ? 'onlight' : 'ondark');
    if (name === 'calendar') renderCalendar();
    if (name === 'kakao') renderChatList();
  }

  function closeApps() {
    appEl.classList.remove('is-active');
    setTone('ondark');
  }

  document.addEventListener('click', (e) => {
    const appBtn = e.target.closest('[data-app]');
    if (appBtn) { openApp(appBtn.dataset.app); return; }
    if (e.target.closest('[data-home]')) { closeApps(); }
  });

  $('#gesture').addEventListener('click', () => { if (unlocked) closeApps(); });

  /* ══════════════════════════════════════════════
     카카오톡
     ══════════════════════════════════════════════ */
  const CHATS = [
    {
      id: 'wife', name: '와이프', av: '♥', cls: 'av-wife', unread: 1, time: '21:44',
      preview: '이제 막 출발했어요! 금방 들어갈게요.',
      messages: [
        { div: '2023년 12월 24일 일요일' },
        { who: 'her', text: '서혁 씨, 보내주신 계약서 4조까지 꼼꼼히 읽어봤어요.', time: '14:02' },
        { who: 'her', text: '서로 사생활에 간섭하지 않고, 3년 뒤에 원만하게 정리하기로 한 내용 맞죠?', time: '14:03' },
        { who: 'him', text: '확인했으면 서명해.', time: '14:11' },
        { who: 'her', text: '네, 방금 서명해서 보내드렸어요! 3년 동안 잘 부탁드려요, 서혁 씨.', time: '14:12' },
        { who: 'him', text: '좋아. 급한 일은 박 실장한테 연락해.', time: '14:15' },

        { div: '2024년 9월 5일 목요일' },
        { who: 'her', text: '서혁 씨, 이번 주 금요일 저녁 7시에 본가에서 다 같이 식사하자고 어머니가 연락 주셨어요.', time: '10:12' },
        { who: 'him', text: '알겠어. 6시 40분에 차 보낼게. 늦지 마.', time: '10:31' },
        { who: 'her', text: '네, 맞춰서 준비하고 있을게요. 늘 챙겨주셔서 감사해요 :)', time: '10:32' },

        { div: '2025년 6월 21일 토요일' },
        { who: 'her', text: '서혁 씨, 생일 케이크 정말 고마워요! 사실 제가 생크림을 못 먹어서… 그래도 마음 써 주신 거라 너무 기뻤어요.', time: '19:12' },
        { who: 'him', text: '박 실장이 고른 거야. 난 그런 거 안 시켜.', time: '19:40' },
        { who: 'her', text: '아, 그러셨구나. 그래도 박 실장님께 감사하다고 꼭 전해 주세요!', time: '19:41' },
        { who: 'him', text: '…잘 먹었냐.', time: '21:58' },
        { who: 'her', text: '네! 조금이지만 맛있게 먹었어요.', time: '22:04' },

        { div: '2026년 11월 28일 토요일' },
        { who: 'him', text: '내일 저녁 비워.', time: '18:02' },
        { who: 'her', text: '어떡하죠, 내일은 오래전부터 잡혀 있던 약속이 있어요.', time: '18:20' },
        { who: 'him', text: '누구랑.', time: '18:21' },
        { who: 'her', text: '친한 친구요! 오랜만에 보는 거라 미루기가 어렵네요.', time: '18:26' },
        { who: 'her', text: '다음에 서혁 씨 시간 괜찮으실 때 미리 말씀해 주시면 맞춰볼게요 :)', time: '18:26' },
        { who: 'him', text: '…그래. 다녀와.', time: '18:40' },
        { who: 'him', text: '몇 시에 끝나.', time: '18:52' },

        { div: '2026년 12월 1일 화요일' },
        { who: 'her', text: '서혁 씨, 오늘 조금 늦을 것 같아요! 저녁 혼자 드시지 말고 꼭 챙겨 드세요. 피곤하실 텐데 기다리지 마시고 먼저 주무셔도 돼요.', time: '14:20' },
        { who: 'him', text: '알겠어.', time: '14:31' },
        { who: 'him', text: '몇 시에 들어.', time: '21:20' },
        { who: 'him', text: '연락 없는 건 늘 그쪽이 먼저네.', time: '21:41' },
        { who: 'her', text: '죄송해요, 얘기가 길어져서 이제 막 출발했어요! 금방 들어갈게요.', time: '21:44' }
      ]
    },
    {
      id: 'sec', name: '박 실장', av: '박', cls: 'av-sec', unread: 0, time: '21:34',
      preview: '담배는 줄이십시오.',
      messages: [
        { div: '2026년 12월 1일 화요일' },
        { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '사모님 차량, 한남동 출발했습니다. 성수동 방면입니다.', time: '17:52' },
        { who: 'him', text: '동행.', time: '17:53' },
        { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '단독입니다.', time: '17:54' },
        { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '성수동 \'무제\' 도착. 창가 자리입니다. 남성 두 분이 이십 분 전부터 함께 있습니다.', time: '19:04' },
        { who: 'him', text: '누구.', time: '19:05' },
        { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '카페 사장과 대학 동기로 확인됩니다. 명함 교환 있었습니다.', time: '19:09' },
        { who: 'him', text: '웃었어?', time: '19:10' },
        { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '…여섯 번입니다.', time: '19:24' },
        { who: 'him', text: '더는 보고하지 마.', time: '19:25' },
        { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '사모님 귀가 완료. 21시 11분 현관 출입.', time: '21:12' },
        { who: 'him', text: '알겠어.', time: '21:13' },
        { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '지난주 요청하신 르리에 건, 오늘 20시 41분 결제 후 배송 접수되었습니다. 보내는 사람 표기는 \'비공개\'로 처리했습니다.', time: '21:31' },
        { who: 'him', text: '그 이야기는 그만해.', time: '21:33' },
        { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '…죄송합니다, 전무님.', time: '21:33' },
        { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '담배는 줄이십시오.', time: '21:34' }
      ]
    },
    {
      id: 'mom', name: '어머니', av: '어', cls: 'av-mom', unread: 0, time: '11:40',
      preview: '서혁이 네가 바쁘더라도 아내 잘 챙겨…',
      messages: [
        { div: '2026년 11월 29일 일요일' },
        { who: 'other', name: '어머니', av: '어', cls: 'av-mom', text: '서혁아. 다음 주 일요일 본가 저녁. 새아가도 꼭 같이 데리고 와라.', time: '11:02' },
        { who: 'him', text: '네, 어머니. 일정 맞춰서 같이 가겠습니다.', time: '11:14' },
        { who: 'other', name: '어머니', av: '어', cls: 'av-mom', text: '그런데 너희 둘은 보기에도 그렇게 금실이 좋은데, 왜 아직 아이 소식이 없니?', time: '11:21' },
        { who: 'other', name: '어머니', av: '어', cls: 'av-mom', text: '요즘 모임만 나가도 다들 손주 이야기뿐이라 내가 부러워서 그러지.', time: '11:22' },
        { who: 'him', text: '저희도 천천히 생각하고 있습니다. 요즘 좀 피곤해해서 제가 부담 주지 않으려고요.', time: '11:28' },
        { who: 'other', name: '어머니', av: '어', cls: 'av-mom', text: '그래, 서혁이 네가 바쁘더라도 아내 잘 챙겨서 내년엔 좋은 소식 들려줘. 며느리 맛있는 거 많이 사주고.', time: '11:38' },
        { who: 'him', text: '알겠습니다, 어머니. 제가 더 잘 챙기겠습니다.', time: '11:40' }
      ]
    },
    {
      id: 'mil', name: '장모님', av: '장', cls: 'av-mom', unread: 0, time: '16:12',
      preview: '역시 차 서방밖에 없네. 늘 고맙구려.',
      messages: [
        { div: '2026년 11월 30일 월요일' },
        { who: 'him', text: '어머님, 오늘 병원 다녀오셨다고 들었습니다. 검사 결과는 괜찮으셨어요?', time: '15:10' },
        { who: 'him', text: '날이 많이 추워졌는데 식사는 잘 챙겨 드시고 계신지요.', time: '15:11' },
        { who: 'other', name: '장모님', av: '장', cls: 'av-mom', text: '어머, 차 서방! 바쁠 텐데 내 병원 간 것까지 어떻게 알고 연락을 다 했어.', time: '15:34' },
        { who: 'other', name: '장모님', av: '장', cls: 'av-mom', text: '결과는 다 괜찮대. 걱정해 줘서 고마워.', time: '15:35' },
        { who: 'him', text: '다행입니다. 어머님 따뜻하게 드시라고 도라지정과랑 한우 세트 댁으로 보내드렸습니다.', time: '15:48' },
        { who: 'other', name: '장모님', av: '장', cls: 'av-mom', text: '아이고, 지난번에도 과일 보내주더니 뭘 또 이렇게까지 보냈어.', time: '16:09' },
        { who: 'other', name: '장모님', av: '장', cls: 'av-mom', text: '역시 차 서방밖에 없네. 바쁠 텐데 매번 우리 딸이랑 내 생각까지 해 줘서 늘 고맙구려.', time: '16:10' },
        { who: 'him', text: '별말씀을요. 와이프도 어머님 걱정을 많이 하더라고요. 불편하신 데 있으시면 언제든 연락 주세요.', time: '16:12' }
      ]
    },
    {
      id: 'exec', name: '태성 임원진', av: '태', cls: 'av-exec', unread: 0, time: '10:01',
      preview: '정 상무, 조심하시죠.',
      messages: [
        { div: '2026년 12월 1일 화요일' },
        { who: 'other', name: '김 부회장', av: '김', cls: 'av-exec', text: '전무님, 12월 2일 이사회 자료 확인 부탁드립니다.', time: '09:12' },
        { who: 'him', text: '확인했습니다. 3분기 손익 주석은 제가 직접 수정해서 올리겠습니다.', time: '09:40' },
        { who: 'other', name: '정 상무', av: '정', cls: 'av-exec', text: '협력사 유지 건은 사모님 댁 쪽 인사가 도움이 됐습니다. 전무님 결혼 덕을 톡톡히 보는 셈이죠.', time: '09:52' },
        { who: 'him', text: '업무 채팅에 사적인 이야기는 넣지 마십시오.', time: '09:55' },
        { who: 'other', name: '정 상무', av: '정', cls: 'av-exec', text: '…죄송합니다.', time: '09:56' },
        { who: 'other', name: '김 부회장', av: '김', cls: 'av-exec', text: '정 상무, 조심하시죠.', time: '10:01' }
      ]
    }
  ];
  CHATS.forEach((c) => { if (c.unread === undefined) c.unread = 0; });

  const chatListEl = $('#chatList');
  function renderChatList() {
    chatListEl.innerHTML = CHATS.map((c) => `
      <button class="chat-row" data-chat="${c.id}" type="button">
        <span class="av ${c.cls}">${c.av}</span>
        <span class="chat-main">
          <span class="chat-top"><span class="chat-name">${c.name}</span><span class="chat-time">${c.time}</span></span>
          <span class="chat-preview">${c.preview}</span>
        </span>
        ${c.unread ? `<span class="chat-count">${c.unread}</span>` : ''}
      </button>`).join('');
    updateKakaoBadge();
  }

  chatListEl.addEventListener('click', (e) => {
    const row = e.target.closest('[data-chat]');
    if (!row) return;
    openChat(row.dataset.chat);
  });

  let currentChat = null;

  function openChat(id) {
    const chat = CHATS.find((c) => c.id === id);
    if (!chat) return;
    currentChat = chat;
    $('#chatName').textContent = chat.name;
    renderMessages(chat);
    $('#v-kakao-chat').classList.add('is-active');
    chat.unread = 0;
    renderChatList();
  }

  function bubbleHTML(m, chat, cont) {
    if (m.div) return `<div class="kt-divider"><span>${m.div}</span></div>`;
    if (m.who === 'him') {
      return `<div class="kt-row me">
        <span class="kt-time">${m.time}</span>
        <div class="kt-col"><div class="bub">${esc(m.text)}</div></div>
      </div>`;
    }
    const av = m.av || chat.av;
    const cls = m.cls || chat.cls;
    const name = (m.name && !cont) ? `<div class="kt-name">${m.name}</div>` : '';
    if (cont) {
      return `<div class="kt-row other cont">
        <div class="kt-col">${name}<div class="bub">${esc(m.text)}</div></div>
        <span class="kt-time">${m.time}</span>
      </div>`;
    }
    return `<div class="kt-row other">
      <span class="kt-av ${cls}">${av}</span>
      <div class="kt-col">${name}<div class="bub">${esc(m.text)}</div></div>
      <span class="kt-time">${m.time}</span>
    </div>`;
  }

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  const toMin = (t) => {
    const [h, m] = String(t || '0:0').split(':').map(Number);
    return h * 60 + m;
  };

  function renderMessages(chat) {
    const body = $('#chatBody');
    let prev = null;
    body.innerHTML = chat.messages.map((m) => {
      let cont = false;
      if (m.div) { prev = null; }
      else {
        const key = m.who === 'him' ? 'him' : (m.name || chat.name);
        cont = !!prev && prev.key === key && Math.abs(toMin(m.time) - prev.min) <= 2;
        prev = { key, min: toMin(m.time) };
      }
      return bubbleHTML(m, chat, cont);
    }).join('');
    requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });
  }

  function scrollChat() {
    const body = $('#chatBody');
    body.scrollTop = body.scrollHeight;
  }

  $('#chatBack').addEventListener('click', () => {
    $('#v-kakao-chat').classList.remove('is-active');
  });

  /* ── 답장 엔진 ── */
  const WIFE_RULES = [
    { k: ['이혼', '계약', '만료', '끝내', '끝나', '파혼', '3년'], r: [
      ['…그 단어, 채팅창에 올리지 마.'],
      ['계약서는 내가 썼어.', '끝낼지 말지도 내가 정해.'],
      ['3년 뒤에 원만하게. 그렇게 정했잖아.', '…내가 정한 거지만.']
    ] },
    { k: ['반지', '선물', '꽃', '다이아'], r: [
      ['누가 보낸 건지 궁금해?'],
      ['보내는 사람 이름은 없어. 그렇게 해뒀으니까.'],
      ['받고 아무 말도 안 하면, 나는 하루 종일 그걸 생각해.']
    ] },
    { k: ['사랑', '좋아해', '보고싶', '보고 싶'], r: [
      ['…그 말, 지금 나한테 하는 거야?'],
      ['취했어? 아니면 나 가지고 노는 거야.'],
      ['그런 말은 쉽게 하지 마.', '내가 진짜로 믿어버릴 테니까.']
    ] },
    { k: ['어디', '집', '들어', '도착', '귀가'], r: [
      ['지금쯤 성수동이겠네. 박 실장이 두 시간 전에 보고했어.'],
      ['집이야. 세 시간째 같은 자리에 있어.'],
      ['현관 소리 들리면 알려줘. 그게 전부야.']
    ] },
    { k: ['누구', '남자', '친구', '동기', '만나', '약속'], r: [
      ['이름.'],
      ['…됐어. 말하지 마.', '말하면 내가 무슨 짓을 할지 나도 몰라.'],
      ['웃었어?', '그 자리에서 몇 번 웃었는지 나는 다 알고 있어.']
    ] },
    { k: ['미안', '잘못', '죄송'], r: [
      ['사과는 필요 없어.'],
      ['그럼 오늘은 그냥 들어와.', '아무 말도 하지 말고.']
    ] },
    { k: ['밥', '먹었', '저녁', '배고'], r: [
      ['저녁은. 먹었어?'],
      ['주방에 아무것도 없어. 들어오면 시킬게.'],
      ['먹었냐고 묻는 말이 그렇게 어려웠나.']
    ] },
    { k: ['전화', '통화'], r: [
      ['받을 생각 없으면 걸지 마.'],
      ['지금 걸까. 아니, 그냥 있어.']
    ] },
    { k: ['잘자', '자러', '자야'], r: [
      ['안 자.'],
      ['자라는 말은 하지 마.'],
      ['문 열어둘게. 들어오면 방으로 와.']
    ] },
    { k: ['ㅋㅋ', 'ㅎㅎ', '웃겨'], r: [
      ['지금 그게 웃을 일이야?'],
      ['웃는 얼굴은 좋아.', '…내 앞에서만.']
    ] },
    { k: ['안녕', '하이', 'hello'], r: [
      ['…안녕.'],
      ['이 시간에 인사는. 들어온 거야?']
    ] }
  ];

  const WIFE_DEFAULT = [
    ['…그래.'],
    ['읽었어.'],
    ['답장이 그거야?'],
    ['오늘 말이 짧네.', '피곤한 거야, 아니면 나한테 할 말이 없는 거야.'],
    ['안 읽은 척하지 마. 읽은 거 알아.'],
    ['그렇게 한 글자씩 보내면, 나는 그걸 열 번 읽어.'],
    ['계속 그렇게 조용하면 내가 먼저 갈 거야. 한남동으로.']
  ];

  const OTHER_DEFAULT = {
    sec: [
      ['네, 전무님.', '바로 확인하겠습니다.'],
      ['지시대로 처리하겠습니다.'],
      ['…전무님, 그건 제가 확인할 일이 아닌 것 같습니다.']
    ],
    mom: [
      ['며느리 잘 챙겨주렴. 알았지?'],
      ['다음 주 일요일 본가 저녁 잊지 말고.'],
      ['너희 둘 사이 좋은 거 보니 내가 다 든든하다.']
    ],
    mil: [
      ['차 서방도 바쁠 텐데 끼니 거르지 말고 잘 챙겨 먹어.'],
      ['늘 고마워, 차 서방. 우리 딸이랑 잘 지내고 있지?'],
      ['역시 사위밖에 없네. 우리 딸 잘 챙겨 줘서 고마워.']
    ],
    exec: [
      ['전무님, 확인했습니다.'],
      ['자료 송부드리겠습니다.'],
      ['이사회에서 뵙겠습니다.']
    ]
  };

  const lastPick = {};
  function pick(arr, key) {
    if (arr.length === 1) return arr[0];
    let i = Math.floor(Math.random() * arr.length);
    if (lastPick[key] === i) i = (i + 1) % arr.length;
    lastPick[key] = i;
    return arr[i];
  }

  function replyFor(chatId, text) {
    const t = text.toLowerCase();
    if (chatId === 'wife') {
      for (let i = 0; i < WIFE_RULES.length; i++) {
        const rule = WIFE_RULES[i];
        if (rule.k.some((k) => t.includes(k.toLowerCase()))) return pick(rule.r, 'w' + i);
      }
      return pick(WIFE_DEFAULT, 'wd');
    }
    if (/담배/.test(t)) return ['…끊겠습니다, 전무님.'];
    return pick(OTHER_DEFAULT[chatId] || OTHER_DEFAULT.exec, 'o' + chatId);
  }

  /* ── 메시지 보내기 ── */
  const inputEl = $('#chatInput');

  function appendBubble(m) {
    const body = $('#chatBody');
    const rows = body.querySelectorAll('.kt-row');
    const last = rows[rows.length - 1];
    const key = (x) => (x.who === 'him' ? 'him' : (x.name || currentChat.name));
    const msgs = currentChat.messages;
    const prevMsg = msgs.length >= 2 ? msgs[msgs.length - 2] : null;
    const cont = !!(last && prevMsg && !prevMsg.div && key(m) === key(prevMsg)
      && Math.abs(toMin(m.time) - toMin(prevMsg.time)) <= 2);
    body.insertAdjacentHTML('beforeend', bubbleHTML(m, currentChat, cont));
    scrollChat();
  }

  let typingEl = null;
  function showTyping() {
    if (typingEl) return;
    const body = $('#chatBody');
    typingEl = document.createElement('div');
    typingEl.className = 'kt-row me';
    typingEl.innerHTML = '<div class="kt-col"><div class="typing"><i></i><i></i><i></i></div></div>';
    body.appendChild(typingEl);
    scrollChat();
  }
  function hideTyping() {
    if (typingEl) { typingEl.remove(); typingEl = null; }
  }

  let busy = false;

  function sendMessage() {
    const text = inputEl.value.trim();
    if (!text || !currentChat || busy) return;
    busy = true;
    inputEl.value = '';

    const chat = currentChat;
    const stamp = tick(1);
    const msg = { who: 'her', text, time: stamp };
    chat.messages.push(msg);
    chat.preview = text;
    chat.time = stamp;
    renderChatList();
    appendBubble(msg);

    showTyping();
    const delay = 850 + Math.random() * 900;
    setTimeout(() => {
      hideTyping();
      const lines = replyFor(chat.id, text);
      lines.forEach((line, i) => {
        setTimeout(() => {
          const m = chat.id === 'wife'
            ? { who: 'him', text: line, time: tick(1) }
            : { who: 'other', name: chat.name, av: chat.av, cls: chat.cls, text: line, time: tick(1) };
          chat.messages.push(m);
          chat.preview = line;
          chat.time = m.time;
          if (currentChat === chat) appendBubble(m);
          renderChatList();
          if (i === lines.length - 1) busy = false;
        }, i * 620);
      });
      if (!lines.length) busy = false;
    }, delay);
  }

  $('#chatSend').addEventListener('click', sendMessage);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); sendMessage(); }
  });

  /* ══════════════════════════════════════════════
     비밀 메모
     ══════════════════════════════════════════════ */
  const NOTES = [
    {
      date: '12. 01. 21:31', title: '오늘 예뻤는데 말 못 한 날',
      body: '오늘 현관 앞에서 코트 벗고 머리 묶는 거 잠깐 봤는데, 하필 또 예뻤다.\n"머리 묶지 마"라고 할 뻔한 거 겨우 참고 그냥 "늦었네" 하고 지나쳤다.\n\n계약서 때문에 예쁘다는 말 한 마디 못 하고 맨날 차갑게만 구는 거, 진짜 바보 같다.'
    },
    {
      date: '11. 29. 03:12', title: '와이프 취향 (몰래 적어둔 것)',
      body: '• 생크림 케이크 안 먹음. 과일 타르트만 먹음.\n• 아메리카노는 무조건 아이스, 시럽 빼고.\n• 추위 많이 타서 겨울엔 집에서도 양말 신음 (거실 난방 24도 유지).\n• 물 마실 땐 꼭 왼손으로 컵 잡고, 자기 전엔 휴대폰 밝기 제일 낮춰둠.\n\n자기는 내가 전혀 신경 안 쓰는 줄 알겠지.'
    },
    {
      date: '11. 25. 01:40', title: '사실은 같이 하고 싶었던 것',
      body: '• 추운 날 그냥 손 잡고 한남동 산책하기.\n• 주말에 늦잠 잔 와이프한테 직접 브런치 차려주기.\n• 연말 모임 갈 때 연기 말고 진짜 남편처럼 옆에 서 있기.\n\n3년 계약 끝나기 전에 이 중에 하나라도 해 볼 수 있을까.'
    },
    {
      date: '11. 17. 23:58', title: '서재 맨 위 칸에 숨겨둔 선물',
      body: '작년 생일에 주려다 못 준 목걸이,\n올해 겨울 추울까 봐 미리 사 둔 캐시미어 머플러,\n그리고 3년 전에 몰래 재둔 사이즈(6호)로 맞춘 반지까지.\n\n서재 책장 맨 위 칸 검은 상자에 다 넣어 뒀다. 괜히 부담 줄까 봐 꺼내지도 못하고 쌓여만 간다.'
    },
    {
      date: '12. 01. 20:15', title: '성수동 카페 (12/1)',
      body: '박 실장 보고로는 성수동 카페에서 남자 둘이랑 2시간 넘게 웃었다고 함 (여섯 번).\n사생활 불간섭 계약서 때문에 화도 못 내고 집에서 담배만 한 갑 피웠다.\n내일 출근하자마자 그 남자 신상부터 확인해 둬야겠다.'
    },
    {
      date: '12. 24. 19:00', title: '12월 24일 이혼 안 해줌',
      body: '3년짜리 쇼윈도 계약 끝나는 날이 이번 달 24일이다.\n이혼 합의서 들고 나올 생각인가 본데, 어림도 없다.\n\n처음부터 협력업체 때문이 아니라 내가 갖고 싶어서 결혼한 건데. 절대 못 내보낸다.'
    }
  ];

  const noteListEl = $('#noteList');
  noteListEl.innerHTML = NOTES.map((n, i) => `
    <button class="note-card" data-note="${i}" type="button">
      <span class="nc-top">
        <span class="nc-date">${n.date}</span>
        <span class="nc-lock"><svg viewBox="0 0 24 24"><path d="M8 10V8a4 4 0 0 1 8 0v2"/><rect x="6" y="10" width="12" height="9" rx="2.4"/></svg>잠금</span>
      </span>
      <span class="nc-title">${n.title}\n${n.body.split('\n')[1] || ''}</span>
    </button>`).join('');

  noteListEl.addEventListener('click', (e) => {
    const card = e.target.closest('[data-note]');
    if (!card) return;
    const n = NOTES[+card.dataset.note];
    $('#noteDate').textContent = n.date;
    $('#noteText').innerHTML = `<strong>${n.date}</strong>${esc(n.body)}`;
    $('#v-note').classList.add('is-active');
    $('.paper').scrollTop = 0;
  });
  $('#noteBack').addEventListener('click', () => $('#v-note').classList.remove('is-active'));

  /* ══════════════════════════════════════════════
     일정
     ══════════════════════════════════════════════ */
  const EVENTS = {
    '2026-11-29': [{ t: '11:00', title: '어머니 전화', at: '본가' }],
    '2026-12-01': [
      { t: '10:00', title: '전략기획실 주간 보고', at: '태성그룹 본관 27층' },
      { t: '21:44', title: '와이프 귀가', at: '확인 대기', key: true }
    ],
    '2026-12-02': [
      { t: '09:00', title: '태성 이사회 사전 브리핑', at: '태성그룹 본관 27층' },
      { t: '15:00', title: '해외법인 실적 점검', at: '대회의실' }
    ],
    '2026-12-04': [
      { t: '14:00', title: '계열사 사장단 회의', at: '본관 25층' },
      { t: '♥', title: '와이프가 저녁 먹다가 웃은 날', at: '올해 14번째', key: true }
    ],
    '2026-12-05': [{ t: '19:30', title: '태성그룹 송년회', at: '신라호텔 다이너스티홀 · 부부 동반' }],
    '2026-12-07': [
      { t: '10:30', title: '법무팀 계약 검토 보고', at: '대표이사 집무실' },
      { t: '♥', title: '장모님 생신', at: '꽃바구니 · 한우 · 건강식품 배송', key: true }
    ],
    '2026-12-09': [{ t: '11:00', title: '협력사 대표 면담', at: '대표이사 집무실' }],
    '2026-12-11': [
      { t: '16:00', title: '4분기 투자 심의위원회', at: '본관 소회의실' },
      { t: '♥', title: '와이프가 아침에 커피 먼저 타 준 날', at: '아이스 아메리카노', key: true }
    ],
    '2026-12-14': [{ t: '09:00', title: '결산 이사회', at: '본관 대회의실' }],
    '2026-12-16': [
      { t: '13:30', title: '신사업 TF 중간 점검', at: '본관 27층' },
      { t: '♥', title: '퇴근길에 와이프랑 우연히 마주친 날', at: '한남동 · 먼저 인사해 줌', key: true }
    ],
    '2026-12-18': [
      { t: '15:00', title: '인사평가 최종 확정', at: '대표이사 집무실' },
      { t: '♥', title: '르리에 재배송', at: '보내는 사람 · 비공개', key: true }
    ],
    '2026-12-21': [{ t: '10:00', title: '연말 감사 보고', at: '본관 대회의실' }],
    '2026-12-24': [
      { t: '19:00', title: '청담 R 다이아몬드 픽업', at: '예약자 · 차서혁', key: true },
      { t: '', title: '계약 만료', at: '3년', key: true }
    ],
    '2027-01-04': [{ t: '09:00', title: '시무식', at: '본관 대강당' }]
  };

  let calY = 2026, calM = 11, selKey = '2026-12-01';

  const keyOf = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  function renderCalendar() {
    $('#calTitle').textContent = `${calY}년 ${calM + 1}월`;
    const first = new Date(calY, calM, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(calY, calM + 1, 0).getDate();
    const prevDays = new Date(calY, calM, 0).getDate();
    const cells = [];

    for (let i = startPad - 1; i >= 0; i--) cells.push({ d: prevDays - i, mute: true });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ d, mute: false });
    while (cells.length % 7 !== 0) cells.push({ d: cells.length - startPad - daysInMonth + 1, mute: true });

    $('#calGrid').innerHTML = cells.map((c) => {
      const k = c.mute ? null : keyOf(calY, calM, c.d);
      const evs = k ? EVENTS[k] || [] : [];
      const isToday = k === '2026-12-01';
      const isSel = k === selKey;
      const dots = evs.slice(0, 3).map((e) => `<i class="${e.key ? 'red' : ''}"></i>`).join('');
      const col = c.mute ? 'mute' : (new Date(calY, calM, c.d).getDay() === 0 ? 'sun' : '');
      return `<button class="day ${col} ${isToday ? 'today' : ''} ${isSel && !isToday ? 'sel' : ''}" type="button" ${k ? `data-day="${k}"` : 'disabled'}>
        <span>${c.d}</span><span class="dots">${dots}</span>
      </button>`;
    }).join('');

    renderDayPanel();
  }

  function renderDayPanel() {
    const [y, m, d] = selKey.split('-').map(Number);
    const wd = ['일', '월', '화', '수', '목', '금', '토'][new Date(y, m - 1, d).getDay()];
    $('#calDayHead').textContent = `${m}월 ${d}일 ${wd}요일`;
    const evs = EVENTS[selKey] || [];
    $('#calEvents').innerHTML = evs.length
      ? evs.map((e) => `<div class="cal-ev ${e.off ? 'off' : ''} ${e.key ? 'key' : ''}">
          <time>${e.t || '—'}</time>
          <div><div class="ev-t">${e.title}</div>${e.at ? `<div class="ev-a">${e.at}</div>` : ''}</div>
        </div>`).join('')
      : '<div class="cal-empty">일정 없음</div>';
  }

  $('#calGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-day]');
    if (!b) return;
    selKey = b.dataset.day;
    renderCalendar();
  });
  $('#calPrev').addEventListener('click', () => {
    calM--; if (calM < 0) { calM = 11; calY--; }
    renderCalendar();
  });
  $('#calNext').addEventListener('click', () => {
    calM++; if (calM > 11) { calM = 0; calY++; }
    renderCalendar();
  });

  /* ══════════════════════════════════════════════
     전화
     ══════════════════════════════════════════════ */
  const CALLS = [
    { name: '와이프', av: '♥', cls: 'av-wife', type: '발신', dur: '00:07', when: '19:02', missed: false },
    { name: '박 실장', av: '박', cls: 'av-sec', type: '수신', dur: '01:12', when: '19:09', missed: false },
    { name: '와이프', av: '♥', cls: 'av-wife', type: '부재중', dur: '3회', when: '14:20', missed: true },
    { name: '어머니', av: '어', cls: 'av-mom', type: '수신', dur: '04:31', when: '11:40', missed: false },
    { name: '김 부회장', av: '김', cls: 'av-exec', type: '수신', dur: '00:48', when: '09:41', missed: false }
  ];

  $('#callList').innerHTML = CALLS.map((c) => `
    <div class="call-row">
      <span class="call-av ${c.cls}">${c.av}</span>
      <span class="call-main">
        <span class="call-name ${c.missed ? 'missed' : ''}">${c.name}</span>
        <span class="call-sub">${c.type} · ${c.dur}</span>
      </span>
      <span class="call-when">${c.when}</span>
    </div>`).join('');

  /* ══════════════════════════════════════════════
     갤러리
     ══════════════════════════════════════════════ */
  const PHOTOS = [
    { src: 'assets/wallpaper-night.jpg', cap: '2026. 11. 28. 21:12 · 한남동\n공유되지 않음 · 이 기기에만' },
    { src: 'assets/photo-day.jpg', cap: '2026. 10. 30. 14:02 · 성수동\n공유되지 않음 · 이 기기에만' }
  ];

  $('#galGrid').innerHTML = PHOTOS.map((p, i) => `
    <button class="gal-item" data-photo="${i}" type="button">
      <img src="${p.src}" alt="사진 ${i + 1}">
      <span>${p.cap.split('\n')[0]}</span>
    </button>`).join('');

  const viewer = $('#viewer');
  $('#galGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (!b) return;
    const p = PHOTOS[+b.dataset.photo];
    $('#viewerImg').src = p.src;
    $('#viewerCap').innerText = p.cap;
    viewer.hidden = false;
  });
  $('#viewerClose').addEventListener('click', () => { viewer.hidden = true; });
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer) viewer.hidden = true;
  });

  /* ══════════════════════════════════════════════
     수신 전화
     ══════════════════════════════════════════════ */
  const callEl = $('#call');
  const callIncoming = $('#callIncoming');
  const callActive = $('#callActive');
  const callLines = $('#callLines');
  const callTimerEl = $('#callTimer');

  let callTick = null, callSeconds = 0, lineTimers = [], callStarted = false;

  function openCall() {
    if (!unlocked) doUnlock();
    callEl.hidden = false;
    callIncoming.hidden = false;
    callActive.hidden = true;
    callLines.innerHTML = '';
    callStarted = false;
  }

  function answerCall() {
    callIncoming.hidden = true;
    callActive.hidden = false;
    callStarted = true;
    callSeconds = 0;
    callTimerEl.textContent = '00:00';
    clearInterval(callTick);
    callTick = setInterval(() => {
      callSeconds++;
      callTimerEl.textContent = String(Math.floor(callSeconds / 60)).padStart(2, '0') + ':' + String(callSeconds % 60).padStart(2, '0');
    }, 1000);

    const LINES = [
      { at: 1200, text: '박 실장: 전무님, 사모님 조금 전 성수동 카페에서 나오셨습니다.' },
      { at: 4600, text: '차서혁: …같이 있던 놈은.' },
      { at: 8200, text: '박 실장: 먼저 택시 타고 이동했습니다. 사모님은 기사님 차량으로 한남동 복귀 중이십니다.' },
      { at: 13200, text: '차서혁: 알겠어. 내일 출근하자마자 그 남자 회사 어디인지 알아놔.' },
      { at: 18000, text: '박 실장: 예, 전무님. 정리해서 오전에 보고드리겠습니다.' }
    ];

    lineTimers.forEach(clearTimeout);
    lineTimers = LINES.map((l, i) => setTimeout(() => {
      const d = document.createElement('div');
      d.className = 'call-line';
      d.textContent = l.text;
      callLines.appendChild(d);
      callLines.scrollTop = callLines.scrollHeight;
      if (i === LINES.length - 1) {
        lineTimers.push(setTimeout(() => {
          const n = document.createElement('div');
          n.className = 'call-line narr';
          n.textContent = '— 통화는 계속되고 있다 —';
          callLines.appendChild(n);
        }, 5000));
      }
    }, l.at));

    addCallRecord();
  }

  function endCall(byMe) {
    clearInterval(callTick);
    lineTimers.forEach(clearTimeout);
    lineTimers = [];
    callStarted = false;
    callEl.hidden = true;
    callIncoming.hidden = false;
    callActive.hidden = true;
    callLines.innerHTML = '';
    if (byMe) toast('전화', '통화 종료', '박 실장 · ' + callTimerEl.textContent);
  }

  function declineCall() {
    callEl.hidden = true;
    toast('전화', '부재중 전화', '박 실장 · 21:47');
    /* 거절하면 박 실장이 카톡으로 보고한다 */
    const chat = CHATS.find((c) => c.id === 'sec');
    setTimeout(() => {
      const m1 = { who: 'other', name: '박 실장', av: '박', cls: 'av-sec', text: '전무님, 사모님 한남동 귀가 중이십니다.', time: tick(1) };
      chat.messages.push(m1);
      chat.preview = m1.text; chat.time = m1.time;
      if (currentChat === chat && unlocked) appendBubble(m1);
      renderChatList();
      toast('카카오톡', '박 실장', '전무님, 사모님 한남동 귀가 중이십니다.');
    }, 1200);
  }

  function addCallRecord() {
    const list = $('#callList');
    const row = document.createElement('div');
    row.className = 'call-row';
    row.innerHTML = '<span class="call-av av-sec">박</span><span class="call-main"><span class="call-name">박 실장</span><span class="call-sub">수신 · 통화 중</span></span><span class="call-when">21:47</span>';
    list.prepend(row);
  }

  $('#incomingCard').addEventListener('click', (e) => {
    if (e.target.closest('.ic-btn')) return;
    openCall();
  });
  $('#quickAccept').addEventListener('click', (e) => { e.stopPropagation(); openCall(); setTimeout(answerCall, 400); });
  $('#quickDecline').addEventListener('click', (e) => { e.stopPropagation(); openCall(); setTimeout(declineCall, 300); });
  $('#callAccept').addEventListener('click', answerCall);
  $('#callDecline').addEventListener('click', declineCall);
  $('#callEnd').addEventListener('click', () => endCall(true));
  $('#callMute').addEventListener('click', (e) => e.currentTarget.classList.toggle('on'));
  $('#callSpeaker').addEventListener('click', (e) => e.currentTarget.classList.toggle('on'));

  /* ══════════════════════════════════════════════
     토스트
     ══════════════════════════════════════════════ */
  let toastTimer = null;
  function toast(app, title, body) {
    const el = $('#toast');
    $('#toastApp').textContent = app;
    $('#toastTitle').textContent = title;
    $('#toastBody').textContent = body;
    el.hidden = false;
    el.classList.remove('out');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => { el.hidden = true; }, 380);
    }, 4200);
  }

  /* ══════════════════════════════════════════════
     키보드
     ══════════════════════════════════════════════ */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!callEl.hidden) { endCall(false); return; }
      if (!viewer.hidden) { viewer.hidden = true; return; }
      if ($('#v-note').classList.contains('is-active')) { $('#v-note').classList.remove('is-active'); return; }
      if ($('#v-kakao-chat').classList.contains('is-active')) { $('#v-kakao-chat').classList.remove('is-active'); return; }
      if (appEl.classList.contains('is-active')) { closeApps(); return; }
    }
  });

  /* ── init ── */
  renderChatList();
  renderCalendar();
  updateKakaoBadge();
})();

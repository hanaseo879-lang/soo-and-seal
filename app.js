/* ============================================================
   SOO & SEAL — app.js
   ------------------------------------------------------------
   BRAND NAME / DOMAIN → change them once in the BRAND block
   below. Every mention on the page (header, footer, seals,
   email links, meta) updates from here.
   ============================================================ */

const BRAND = {
  name: 'SOO & SEAL',        // ← brand name shown in the header, footer, seal
  seal: '수',                 // ← one character inside the red brand seal
  tagline: 'Korean Heritage Atelier',
  domain: 'sooandseal.com',
  email: 'hello@sooandseal.com',
  city: 'Seoul, Korea',
  since: '2026'
};

/* ───────────── 2. DATA ───────────── */
/* 라이브에 노출하는 초상화는 오늘 받은 고화질 12점뿐이다 — 금빛 한지 위에
   같은 화풍으로 그린 8점(성인) + 아이 4점. 예전 생성 카탈로그(이순신·퓨전 한복·
   기생·대장장이·의녀·암행어사·카페 왕·해변·지하철·드라이브…)는 화풍이 달라
   노출 목록에서 빼 두었다(파일은 art/ 폴더에 그대로 남아 있다).
   Child · Baby(0–11)에는 전용 아이 초상화 4점(세자·옹주·꼬마 도령·현대 아이)만
   보이고, 나이대를 바꾸면 그림도 그 캐릭터의 아이 그림으로 바뀐다. */
const CHARACTERS = [
  { id:'king',         art:'art-01-king',         childArt:'art-child-prince',   cat:'classic', tone:'light',
    labels:{ adult:['King','왕'],              youth:['Young King','젊은 왕'],       child:['Crown Prince','세자'] } },
  { id:'queen',        art:'art-02-queen',        childArt:'art-child-princess', cat:'classic', tone:'light',
    labels:{ adult:['Queen','중전'],            youth:['Young Queen','젊은 중전'],    child:['Royal Princess','옹주'] } },
  { id:'noble-lady',   art:'art-06-noble-lady',   cat:'classic', tone:'light',
    labels:{ adult:['Noble Lady','아씨'],       youth:['Young Lady','아가씨'],       child:['Little Lady','꼬마 아씨'] } },
  { id:'scholar',      art:'art-08-scholar',      childArt:'art-child-scholar',  cat:'classic', tone:'light', ageOnly:['child'],
    labels:{ adult:['Noble Scholar','선비'],    youth:['Young Scholar','젊은 선비'],  child:['Young Scholar','꼬마 도령'] } },
  { id:'headset',      art:'art-14-headset',      childArt:'art-child-modern',   cat:'modern',  tone:'light',
    labels:{ adult:['Modern Hanbok','헤드셋 한복'], youth:['Playlist Muse','플레이리스트'], child:['Modern Kid','현대 아이'] } },
  { id:'royal-couple', art:'art-21-royal-couple', cat:'couple',  tone:'light',
    labels:{ adult:['Royal Couple','왕실 커플'],  youth:['Royal Couple','왕실 커플'],   child:['Royal Couple','왕실 커플'] } },
  { id:'royal-family', art:'art-22-royal-family', cat:'couple',  tone:'light',
    labels:{ adult:['Royal Family','왕실 가족'],  youth:['Royal Family','왕실 가족'],   child:['Royal Family','왕실 가족'] } },
  { id:'pet-dog',      art:'art-23-pet-dog',      cat:'pets',    tone:'light',
    labels:{ adult:['Royal Pup','곤룡포 반려견'], youth:['Royal Pup','곤룡포 반려견'],  child:['Royal Pup','곤룡포 반려견'] } },
  { id:'pet-cat',      art:'art-24-pet-cat',      cat:'pets',    tone:'light',
    labels:{ adult:['Noble Cat','한복 반려묘'],   youth:['Noble Cat','한복 반려묘'],   child:['Noble Cat','한복 반려묘'] } }
];

/* 나이대에 맞는 그림 파일 — Child 에서는 그 캐릭터의 아이 그림(childArt)이 있으면 그것을 쓴다. */
const ART_FOR = (c, age = 'adult') => (age === 'child' && c.childArt) ? c.childArt : c.art;

/* ── 나이대 오픈 스위치 ──────────────────────────────────────────────
   아이 초상화 4점(세자·옹주·꼬마 선비·현대 믹스 아이)이 들어왔으므로
   Child · Baby(0–11) 버튼을 다시 연다. */
const CHILD_AGE_ENABLED = true;

/* 나이대별 노출 규칙
   ① 성인 전용 컨셉은 다른 나이대 목록에 올리지 않는다.
   ② Child 에서는 아이 그림(childArt)이 있는 캐릭터만 보여준다 —
      아이를 골랐는데 어른 그림이 뜨는 일이 없도록. */
const charAllowed = (c, age) => {
  if (c.ageOnly && !c.ageOnly.includes(age)) return false;
  if (age === 'child' && !c.childArt) return false;
  return true;
};
const charsForAge = (age = state.age) => CHARACTERS.filter(c => charAllowed(c, age));
const gridCharsFor = (age = state.age, cat = state.charCat) => {
  const list = charsForAge(age);
  return cat === 'all' ? list : list.filter(c => c.cat === cat);
};

const CHAR_CATS = [
  { id:'all',     name:'All',               n:CHARACTERS.length },
  { id:'classic', name:'Classic Heritage',  short:'classic',            n:CHARACTERS.filter(c => c.cat === 'classic').length },
  { id:'modern',  name:'Modern Mix',        short:'modern',             n:CHARACTERS.filter(c => c.cat === 'modern').length },
  { id:'couple',  name:'Couple & Family',   short:'couples & families', n:CHARACTERS.filter(c => c.cat === 'couple').length },
  { id:'pets',    name:'Pets',              short:'pets',               n:CHARACTERS.filter(c => c.cat === 'pets').length }
];

/* ── 색상 톤 6종 — 미리보기·주문요약·300dpi 출력에 함께 적용 ──
   sw: 선택 버튼의 색 견본.  img: 원본 사진에 거는 필터.  over: 덮는 색유리. */
const COLOR_TONES = [
  { id:'gold',     name:'Original Gold',   ko:'고풍 미색·금빛 한지', sw:'linear-gradient(140deg,#f2e2bd,#c79a56 60%,#8e6a30)',
    img:'none', over:'', blend:'soft-light', op:0, dark:false },
  { id:'blue',     name:'Royal Blue',      ko:'쪽빛 로열 블루',     sw:'linear-gradient(140deg,#8fb4e6,#2f5ea8 58%,#16305e)',
    img:'saturate(.88) contrast(1.04)', over:'linear-gradient(165deg,#4f86cf 0%,#1d3f7c 62%,#0d2246 100%)', blend:'color', op:.62, dark:false },
  { id:'pink',     name:'Blossom Pink',    ko:'벚꽃·모란 핑크',     sw:'linear-gradient(140deg,#fbdbe6,#e88aa6 58%,#b8476a)',
    img:'saturate(1.06) brightness(1.04)', over:'linear-gradient(165deg,#f6c3d3 0%,#de7c9b 62%,#a8476b 100%)', blend:'color', op:.55, dark:false },
  { id:'mint',     name:'Jade Mint',       ko:'비취·청자 민트',     sw:'linear-gradient(140deg,#d7efe4,#79bda6 58%,#2f7f69)',
    img:'saturate(.96) brightness(1.02)', over:'linear-gradient(165deg,#a9dfcd 0%,#4f9c86 62%,#1f5f52 100%)', blend:'color', op:.55, dark:false },
  { id:'coral',    name:'Coral Sunset',    ko:'산호·노을 톤',       sw:'linear-gradient(140deg,#ffd9c2,#f08a5d 58%,#c05a32)',
    img:'saturate(1.08) brightness(1.03)', over:'linear-gradient(165deg,#ffc9a8 0%,#e9855c 58%,#b8452c 100%)', blend:'soft-light', op:.8, dark:false },
  { id:'indigo',   name:'Midnight Indigo', ko:'모던 먹빛·인디고',   sw:'linear-gradient(140deg,#6a7a9e,#2c3252 58%,#0b0f1e)',
    img:'saturate(.72) brightness(.86) contrast(1.06)', over:'linear-gradient(165deg,#3d4a72 0%,#1c2340 60%,#070a16 100%)', blend:'color', op:.72, dark:true }
];

const PACKAGES = {
  portrait: [
    { id:'digital',   name:'Digital Master',        price:49,  desc:'300 dpi print-ready file · 4:5 and 2:3 crops', tag:'',
      delivery:'High-resolution files by email within 48 hours of your approval.',
      ship:'Digital delivery · included' },
    { id:'framed11',  name:'11 × 14 Framed',        price:89,  desc:'Walnut frame, gold slip, cream mat · ready to hang', tag:'Most gifted',
      delivery:'Printed and framed in 3–5 business days, then tracked shipping (5–10 days worldwide).',
      ship:'Calculated at checkout' },
    { id:'museum18',  name:'18 × 24 Museum Frame',  price:109, desc:'Black oak gallery frame, wide mat, museum glazing', tag:'',
      delivery:'Printed and framed in 3–5 business days, then tracked shipping (5–10 days worldwide).',
      ship:'Calculated at checkout' }
  ],
  calligraphy: [
    { id:'digital',   name:'Digital Pack',   price:9.9, desc:'PNG + SVG, tattoo stencil and a practice sheet', tag:'',
      delivery:'Files by email within 48 hours of your approval.',
      ship:'Digital delivery · included' },
    { id:'poster',    name:'Print Poster',   price:24,  desc:'Fine-art matte paper, 12 × 16 in, rolled in a tube', tag:'',
      delivery:'Printed in 3–5 business days, then tracked shipping (5–10 days worldwide).',
      ship:'Calculated at checkout' },
    { id:'framed',    name:'11 × 14 Framed', price:69,  desc:'Walnut frame, cream mat, ready to hang', tag:'',
      delivery:'Printed and framed in 3–5 business days, then tracked shipping (5–10 days worldwide).',
      ship:'Calculated at checkout' }
  ]
};

const SCRIPTS = [
  { id:'brush',   name:'Brush',   font:'var(--kbrush)' },
  { id:'modern',  name:'Modern',  font:'var(--kblack)' },
  { id:'serif',   name:'Serif',   font:'var(--kr)' },
  { id:'classic', name:'Classic', font:'var(--kmyeongjo)' }
];

/* ── 낙관 문양 6종 ─────────────────────────────────────────
   이름을 넣던 자리 도장을 한국 전통 문양(백문)으로 바꿨다 —
   Royal Crest(용) · 연꽃 · 매화 · 태극 · 학 · 구름문.
   모두 인라인 SVG로 그려 어떤 크기에서도 또렷하다. */
const SEAL_PATTERNS = [
  { id:'dragon', name:'Royal Crest',  ko:'용 · 왕실 문장' },
  { id:'lotus',  name:'Lotus',        ko:'연꽃' },
  { id:'plum',   name:'Plum Blossom', ko:'매화' },
  { id:'taeguk', name:'Taeguk',       ko:'태극' },
  { id:'crane',  name:'Crane',        ko:'학' },
  { id:'cloud',  name:'Cloud Scroll', ko:'구름문' }
];

const SEAL_INK = '#9E2B22';
const SEAL_PAPER = '#FBF5EC';

const MOTIF = {
  /* 태극 — 음양이 감긴 원, 두 눈 */
  taeguk(c, bg) {
    return `<circle cx="50" cy="50" r="31" fill="${c}"/>` +
      `<path d="M50 19A31 31 0 0 1 50 81Z" fill="${bg}"/>` +
      `<circle cx="50" cy="65.5" r="15.5" fill="${bg}"/>` +
      `<circle cx="50" cy="34.5" r="15.5" fill="${c}"/>` +
      `<circle cx="50" cy="34.5" r="5.4" fill="${bg}"/>` +
      `<circle cx="50" cy="65.5" r="5.4" fill="${c}"/>`;
  },
  /* 연꽃 — 세 겹 꽃잎과 수면선 */
  lotus(c) {
    return `<g fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">` +
        `<path d="M50 82C45 68 45 45 50 22c5 23 5 46 0 60z"/>` +
        `<path d="M50 82C43 75 33 62 30 45 41 53 47 67 50 82z"/>` +
        `<path d="M50 82c7-7 17-20 20-37C59 53 53 67 50 82z"/>` +
        `<path d="M31 86c8 4.4 30 4.4 38 0"/>` +
      `</g>`;
  },
  /* 매화 — 다섯 꽃잎, 수술 */
  plum(c) {
    const petals = [[50,30.5],[67.6,43.3],[60.9,64],[39.1,64],[32.4,43.3]];
    const stamens = [0,72,144,216,288].map(a => {
      const t = a * Math.PI / 180;
      const x1 = 50 + Math.cos(t) * 4.6, y1 = 49 + Math.sin(t) * 4.6;
      const x2 = 50 + Math.cos(t) * 8.4, y2 = 49 + Math.sin(t) * 8.4;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`;
    }).join('');
    return `<g fill="${c}">${petals.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.8"/>`).join('')}</g>` +
      `<circle cx="50" cy="49" r="3.4" fill="${c}"/>${stamens}`;
  },
  /* 학 — 긴 목과 다리 */
  crane(c) {
    return `<g fill="${c}">` +
        `<ellipse cx="60" cy="62" rx="16.5" ry="10.5" transform="rotate(-8 60 62)"/>` +
        `<circle cx="30.5" cy="26" r="4.9"/>` +
        `<path d="M25.6 24.6 13 21.4l12.6 8z"/>` +
      `</g>` +
      `<path d="M47 58C40 50 34.6 40 31 29" fill="none" stroke="${c}" stroke-width="5.6" stroke-linecap="round"/>` +
      `<g fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round">` +
        `<path d="M56 71 54 84"/><path d="M64 71 65 84"/>` +
        `<path d="M75 58c6-2 11-7 13-13"/>` +
      `</g>`;
  },
  /* 구름문 — 물결 세 마루와 말린 끝 */
  cloud(c) {
    return `<g fill="none" stroke="${c}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="M22 64c0-10 10-16 19-11 2-10 17-13 22-3 10-4 18 4 16 14"/>` +
        `<path d="M22 64h56"/>` +
        `<path d="M33 64c0-6 8-6 8 0"/><path d="M57 64c0-6 8-6 8 0"/>` +
      `</g>`;
  },
  /* 용 — 정면 용두 문장 (뚜렷한 눈, 뿔, 수염) */
  dragon(c) {
    return `<g fill="none" stroke="${c}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="M34 41c0-8 7-14 16-14s16 6 16 14c0 6-3 10-8 13l-8 9.5-8-9.5c-5-3-8-7-8-13z"/>` +
        `<path d="M38 31c-4-3-6.5-8-6.5-14M62 31c4-3 6.5-8 6.5-14"/>` +
        `<path d="M46 52h8"/>` +
        `<path d="M32 48c-6 3-9 9-9 16M68 48c6 3 9 9 9 16"/>` +
      `</g>` +
      `<ellipse cx="43" cy="41" rx="3.6" ry="2.6" fill="${c}"/>` +
      `<ellipse cx="57" cy="41" rx="3.6" ry="2.6" fill="${c}"/>`;
  }
};

function sealSVG(id) {
  const art = MOTIF[id] || MOTIF.lotus;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">` +
    `<rect width="100" height="100" fill="${SEAL_INK}"/>` +
    art(SEAL_PAPER, SEAL_INK) +
    `</svg>`;
}

function sealMarkup(id, cls = '') {
  return `<span class="seal ${cls}" data-pattern="${id}">${sealSVG(id)}</span>`;
}

function hydrateSeals(root = document) {
  $$('[data-seal-pattern]', root).forEach(node => {
    node.innerHTML = sealSVG(node.dataset.sealPattern || 'lotus');
  });
}

const BACKGROUNDS = [
  { id:'moonsumuk', name:'Moon & Sumuk Mountains', ko:'보름달 수묵산수', img:'bg-moon-sumuk', tone:'light' },
  { id:'hanji',   name:'Hanji paper', img:'bg-hanji',   tone:'light' },
  { id:'plum',    name:'Ink plum',    img:'bg-plum',    tone:'light' },
  { id:'moonjar', name:'Moon jar',    img:'bg-moonjar', tone:'light' },
  { id:'palace',  name:'Palace',      img:'bg-palace',  tone:'light' },
  { id:'navy',    name:'Navy & gold', img:'bg-navy',    tone:'dark'  },
  { id:'pine',    name:'Pine & crane',img:'bg-pine',    tone:'light' },
  { id:'bamboo',  name:'Bamboo',      img:'bg-bamboo',  tone:'light' },
  { id:'moon',    name:'Moonlight',   img:'bg-moon',    tone:'light' }
];

/* ───────────── 3. ENGLISH → HANGUL ─────────────
   A rule-based transliteration of Western names into Hangul,
   with a dictionary for the names most often commissioned.
   ─────────────────────────────────────────────── */
const NAME_DICT = {
  aaron:'에런', abigail:'애비게일', adam:'애덤', ada:'에이다', adele:'아델', adrian:'에이드리언', adriana:'아드리아나',
  aiden:'에이든', aiko:'아이코', alan:'앨런', albert:'앨버트', alex:'알렉스', alexa:'알렉사', alexander:'알렉산더',
  alexandra:'알렉산드라', alfred:'앨프레드', alice:'앨리스', alicia:'얼리샤', alina:'알리나', alison:'앨리슨',
  amelia:'아멜리아', amanda:'어맨다', amber:'앰버', amy:'에이미', ana:'아나', andrea:'안드레아', andrew:'앤드루',
  angelina:'앤절리나', angus:'앵거스', anna:'안나', annabelle:'애너벨', anthony:'앤서니', aria:'아리아',
  ariel:'에리얼', arthur:'아서', asher:'애셔', ashley:'애슐리', aubrey:'오브리', audrey:'오드리', aurora:'오로라',
  ava:'에이바', axel:'악셀', barbara:'바버라', beatrice:'비어트리스', bella:'벨라', ben:'벤', benjamin:'벤저민',
  bentley:'벤틀리', beth:'베스', bianca:'비앙카', bill:'빌', blake:'블레이크', bob:'밥', bonnie:'보니', brad:'브래드',
  brandon:'브랜던', brian:'브라이언', brooke:'브룩', brooks:'브룩스', bruno:'브루노', bryan:'브라이언', burt:'버트',
  caleb:'케일럽', callum:'캘럼', cameron:'캐머런', camila:'카밀라', carla:'칼라', carlos:'카를로스', carmen:'카르멘',
  caroline:'캐럴라인', carter:'카터', catherine:'캐서린', cecilia:'세실리아', charles:'찰스', charlie:'찰리',
  charlotte:'샬럿', chloe:'클로이', chris:'크리스', christian:'크리스천', christopher:'크리스토퍼', cian:'키안',
  claire:'클레어', clara:'클라라', clark:'클라크', claudia:'클라우디아', claus:'클라우스', colin:'콜린', colton:'콜턴',
  connor:'코너', cooper:'쿠퍼', daisy:'데이지', dan:'댄', daniel:'대니얼', daniela:'다니엘라', danny:'대니',
  dave:'데이브', david:'데이비드', dean:'딘', declan:'데클런', derek:'데릭', diana:'다이애나', diego:'디에고',
  donna:'도나', dorothy:'도러시', duncan:'던컨', dylan:'딜런', easton:'이스턴', eddie:'에디', edith:'이디스',
  edward:'에드워드', elena:'엘레나', eli:'일라이', elias:'일라이어스', elijah:'일라이자', eliza:'엘라이자',
  elizabeth:'엘리자베스', ella:'엘라', elle:'엘', ellie:'엘리', elliot:'엘리엇', eloise:'엘로이즈', emily:'에밀리',
  emilia:'에밀리아', emma:'엠마', emmett:'에밋', eric:'에릭', erik:'에릭', erin:'에린', esme:'에스미', esther:'에스더',
  ethan:'이선', eva:'에바', evan:'에번', evelyn:'에벌린', ezra:'에즈라', fatima:'파티마', felix:'펠릭스', finn:'핀',
  florence:'플로런스', frank:'프랭크', franklin:'프랭클린', fred:'프레드', freya:'프레야', gabriel:'게이브리얼',
  gabriela:'가브리엘라', gavin:'개빈', george:'조지', georgia:'조지아', gloria:'글로리아', gordon:'고든',
  grace:'그레이스', grayson:'그레이슨', greg:'그레그', greyson:'그레이슨', hamish:'해미시', hana:'하나',
  hannah:'한나', hans:'한스', harper:'하퍼', harrison:'해리슨', harry:'해리', harvey:'하비', hazel:'헤이즐',
  heather:'헤더', helen:'헬렌', henry:'헨리', herbert:'허버트', hudson:'허드슨', hugo:'휴고', hunter:'헌터',
  ian:'이언', imogen:'이모전', iris:'아이리스', isaac:'아이작', isaiah:'이사야', isabel:'이저벨', isabella:'이저벨라',
  isla:'아일라', ivy:'아이비', jack:'잭', jacob:'제이컵', jade:'제이드', jake:'제이크', james:'제임스', jane:'제인',
  janet:'재닛', jasmine:'재스민', jasper:'재스퍼', jayden:'제이든', jeremiah:'제레미아', jessica:'제시카',
  jesse:'제시', jim:'짐', joan:'조앤', joe:'조', john:'존', johnny:'조니', jonah:'요나', jonas:'요나스',
  jonathan:'조너선', jordan:'조던', jose:'호세', joseph:'조지프', josephine:'조지핀', josh:'조시', joshua:'조슈아',
  josiah:'조사이어', joy:'조이', jude:'주드', judy:'주디', julia:'줄리아', julian:'줄리언', juliet:'줄리엣', june:'준',
  justin:'저스틴', kai:'카이', karen:'캐런', kate:'케이트', katherine:'캐서린', katie:'케이티', ken:'켄', kevin:'케빈',
  kieran:'키런', kirk:'커크', koen:'코언', landon:'랜던', lars:'라스', laura:'로라', lauren:'로런', layla:'레일라',
  leah:'레아', lee:'리', leo:'리오', leon:'레온', leonard:'레너드', levi:'리바이', liam:'리암', lily:'릴리',
  lincoln:'링컨', linda:'린다', logan:'로건', lorenzo:'로렌초', louis:'루이', luca:'루카', lucas:'루카스',
  lucy:'루시', luke:'루크', luna:'루나', lydia:'리디아', mabel:'메이블', madison:'매디슨', malcolm:'맬컴',
  marco:'마르코', marcus:'마커스', margaret:'마거릿', maria:'마리아', marie:'마리', mark:'마크', martha:'마사',
  mary:'메리', mason:'메이슨', mateo:'마테오', matilda:'마틸다', matt:'매트', matteo:'마테오', matthew:'매슈',
  maverick:'매버릭', max:'맥스', maximilian:'막시밀리안', may:'메이', mei:'메이', melissa:'멜리사', mia:'미아',
  michael:'마이클', michelle:'미셸', mick:'믹', miguel:'미겔', mike:'마이크', miles:'마일스', molly:'몰리',
  nancy:'낸시', naomi:'나오미', natalia:'나탈리아', natalie:'내털리', nate:'네이트', nathan:'네이선',
  nicholas:'니컬러스', nick:'닉', nils:'닐스', nina:'니나', noah:'노아', nolan:'놀란', nora:'노라', olaf:'올라프',
  oliver:'올리버', olivia:'올리비아', oscar:'오스카', owen:'오언', parker:'파커', patrick:'패트릭', paula:'파울라',
  penelope:'퍼넬러피', peter:'피터', phoebe:'피비', pieter:'피터', poppy:'포피', rachel:'레이철', rafael:'라파엘',
  rebecca:'리베카', rick:'릭', riley:'라일리', robert:'로버트', roman:'로먼', rory:'로리', rose:'로즈', ross:'로스',
  rowan:'로언', ruby:'루비', ruth:'루스', ryan:'라이언', ryder:'라이더', sakura:'사쿠라', sam:'샘', samantha:'서맨사',
  samuel:'새뮤얼', santiago:'산티아고', sara:'세라', sarah:'세라', sawyer:'소여', scarlett:'스칼렛', scott:'스콧',
  sean:'숀', seamus:'셰이머스', sebastian:'세바스찬', selina:'셀리나', sienna:'시에나', simon:'사이먼',
  sofia:'소피아', sophia:'소피아', sophie:'소피', stella:'스텔라', stephanie:'스테퍼니', steven:'스티븐',
  susan:'수전', sven:'스벤', taylor:'테일러', theo:'테오', theodore:'시어도어', theresa:'테레사', thomas:'토머스',
  tiffany:'티퍼니', tim:'팀', todd:'토드', tom:'톰', tommy:'토미', tony:'토니', valentina:'발렌티나',
  vanessa:'버네사', victor:'빅터', victoria:'빅토리아', vincent:'빈센트', violet:'바이올렛', vivian:'비비언',
  walter:'월터', waylon:'웨일런', wendy:'웬디', wesley:'웨슬리', william:'윌리엄', wyatt:'와이엇', xavier:'자비에',
  ximena:'히메나', yara:'야라', siobhan:'시오반', niamh:'니브', saoirse:'서샤', bjorn:'비에른', khloe:'클로이',
  milo:'마일로', cleo:'클레오', tomas:'토마스', anders:'안데르스', haruto:'하루토', nikhil:'니킬',
  yusuf:'유수프', priya:'프리야', aisha:'아이샤', ravi:'라비', ivan:'이반', olga:'올가', noa:'노아',
  eden:'에덴', mina:'미나', maya:'마야', romy:'로미', matteus:'마테우스', joao:'주앙', thiago:'티아고',
  alejandro:'알레한드로', agustin:'아구스틴', martina:'마르티나', amara:'아마라', ingrid:'잉그리드',
  freja:'프레이아', soren:'소렌', mette:'메테', anya:'안야', sonia:'소니아', irina:'이리나', dmitri:'드미트리',
  lena:'레나', katya:'카티야', hiro:'히로', akira:'아키라', ren:'렌', sota:'소타', riku:'리쿠', yuto:'유토',
  jiho:'지호', minjun:'민준', seoyeon:'서연', harin:'하린', jisoo:'지수', minho:'민호', yuna:'유나',
  kwame:'콰메', amina:'아미나', omar:'오마르', layla:'레일라', fatima:'파티마', zeynep:'제이넵', emre:'엠레',
  diego:'디에고', valeria:'발레리아', camila:'카밀라', lucia:'루시아', mateus:'마테우스', rafael:'라파엘', yara:'야라', yuki:'유키', yuna:'유나', zachary:'재커리', zara:'자라', zoe:'조이', zoey:'조이'
};

const VOWEL_JAMO = {
  A:'ㅏ', AE:'ㅐ', E:'ㅔ', EE:'ㅣ', I:'ㅣ', O:'ㅗ', OO:'ㅜ', U:'ㅓ', EU:'ㅡ',
  ER:'ㅓ', AR:'ㅏ', OR:'ㅗ',
  WA:'ㅘ', WAE:'ㅙ', WE:'ㅞ', WI:'ㅟ', WO:'ㅝ',
  YA:'ㅑ', YAE:'ㅒ', YE:'ㅖ', YO:'ㅛ', YEO:'ㅕ', YU:'ㅠ'
};
const ONSET_JAMO = { G:'ㄱ', K:'ㅋ', N:'ㄴ', D:'ㄷ', T:'ㅌ', R:'ㄹ', L:'ㄹ', M:'ㅁ', B:'ㅂ', P:'ㅍ',
  S:'ㅅ', Z:'ㅈ', J:'ㅈ', CH:'ㅊ', H:'ㅎ', F:'ㅍ', V:'ㅂ', SH:'ㅅ', ZH:'ㅈ', TH:'ㅅ', DH:'ㄷ', W:'ㅇ', Y:'ㅇ', NG:'ㅇ' };
const CODA_JAMO = { K:'ㄱ', G:'ㄱ', N:'ㄴ', M:'ㅁ', L:'ㄹ', P:'ㅂ', B:'ㅂ', NG:'ㅇ' };
const EPEN_VOWEL = { CH:'I', J:'I', SH:'I' };
const ON_LIST = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const VO_LIST = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
const CO_LIST = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const GLIDE = {
  W: { A:'WA', AE:'WAE', E:'WE', I:'WI', O:'WO', U:'WO', OO:'OO' },
  Y: { A:'YA', AE:'YAE', E:'YE', I:'I', O:'YO', U:'YU', OO:'OO' }
};

function composeSyllable(on, vo, co) {
  if (on === 'W' || on === 'Y') {
    vo = (GLIDE[on] && GLIDE[on][vo]) || (on === 'W' ? 'OO' : 'I');
    on = 'NG';
  }
  const a = ON_LIST.indexOf(ONSET_JAMO[on] || 'ㅇ');
  const b = VO_LIST.indexOf(VOWEL_JAMO[vo] || 'ㅡ');
  const c = CO_LIST.indexOf(co ? (CODA_JAMO[co] || '') : '');
  if (a < 0 || b < 0 || c < 0) return '';
  return String.fromCharCode(0xAC00 + a * 588 + b * 28 + c);
}

function phonemize(word) {
  const s = word;
  const n = s.length;
  const out = [];
  let i = 0;
  const isV = ch => 'aeiou'.includes(ch);
  const at = k => s[k] || '';
  const magic = k => !!at(k + 1) && !isV(at(k + 1)) && at(k + 2) === 'e' && k + 2 === n - 1;

  while (i < n) {
    const rest = s.slice(i);
    const c = s[i];

    if (i === n - 1 && c === 'e' && n > 2) { i++; continue; }

    /* consonant clusters & digraphs */
    if (rest.startsWith('tch')) { out.push('CH'); i += 3; continue; }
    if (rest.startsWith('dge')) { out.push('J'); i += 3; continue; }
    if (rest.startsWith('sch')) { out.push('S', 'K'); i += 3; continue; }
    if (rest.startsWith('chr')) { out.push('K', 'R'); i += 3; continue; }
    if (rest.startsWith('sh'))  { out.push('SH'); i += 2; continue; }
    if (rest.startsWith('ph'))  { out.push('F'); i += 2; continue; }
    if (rest.startsWith('th'))  { out.push(i === 0 ? 'T' : 'TH'); i += 2; continue; }
    if (rest.startsWith('ch'))  { out.push('CH'); i += 2; continue; }
    if (rest.startsWith('wh'))  { out.push('W'); i += 2; continue; }
    if (rest.startsWith('ck'))  { out.push('K'); i += 2; continue; }
    if (rest.startsWith('nk'))  { out.push('NG', 'K'); i += 2; continue; }
    if (rest.startsWith('ng'))  { out.push('NG'); i += 2; continue; }
    if (rest.startsWith('qu'))  { out.push('K', 'W'); i += 2; continue; }
    if (rest.startsWith('gh'))  { if (!isV(at(i - 1))) out.push('G'); i += 2; continue; }
    if (rest.startsWith('kn') && i === 0) { out.push('N'); i += 2; continue; }
    if (rest.startsWith('wr') && i === 0) { out.push('R'); i += 2; continue; }
    if (rest.startsWith('mb') && i + 2 === n) { out.push('M'); i += 2; continue; }
    if (rest.startsWith('mn') && i + 2 === n) { out.push('M'); i += 2; continue; }

    /* vowels */
    if (rest.startsWith('eau')) { out.push('O'); i += 3; continue; }
    if (rest.startsWith('ee'))  { out.push('EE'); i += 2; continue; }
    if (rest.startsWith('ea'))  { out.push('EE'); i += 2; continue; }
    if (rest.startsWith('oo'))  { out.push('OO'); i += 2; continue; }
    if (rest.startsWith('ou'))  { out.push('A', 'OO'); i += 2; continue; }
    if (rest.startsWith('ow'))  { out.push(...(i + 2 === n ? ['O'] : ['A', 'OO'])); i += 2; continue; }
    if (rest.startsWith('oi') || rest.startsWith('oy')) { out.push('O', 'I'); i += 2; continue; }
    if (rest.startsWith('aya')) { out.push('A', 'Y', 'A'); i += 3; continue; }
    if (rest.startsWith('ai') || rest.startsWith('ay')) { out.push('E', 'I'); i += 2; continue; }
    if (rest.startsWith('ei') || rest.startsWith('ey')) { out.push('E', 'I'); i += 2; continue; }
    if (rest.startsWith('au') || rest.startsWith('aw')) { out.push('O'); i += 2; continue; }
    if (rest.startsWith('oa') && i + 2 < n) { out.push('O'); i += 2; continue; }
    if (rest.startsWith('ue'))  { out.push('OO'); i += 2; continue; }
    if (rest.startsWith('ui'))  { out.push('OO'); i += 2; continue; }
    if (rest.startsWith('ie'))  { out.push('EE'); i += 2; continue; }
    if (rest.startsWith('oe'))  { out.push('O'); i += 2; continue; }

    /* single vowels */
    if (c === 'a') {
      if (at(i + 1) === 'r' && !isV(at(i + 2))) { out.push('AR'); i += 2; continue; }
      if (i === n - 1) { out.push('A'); i++; continue; }
      if (at(i + 1) && !isV(at(i + 1)) && isV(at(i + 2))) { out.push('A'); i++; continue; }
      if (at(i + 1) === 'n' && i + 2 === n) { out.push('A'); i++; continue; }
      if (magic(i)) { out.push('E', 'I'); i++; continue; }
      out.push('AE'); i++; continue;
    }
    if (c === 'e') {
      if (at(i + 1) === 'r' && !isV(at(i + 2))) { out.push('ER'); i += 2; continue; }
      if (magic(i)) { out.push('EE'); i++; continue; }
      out.push('E'); i++; continue;
    }
    if (c === 'i') {
      if (at(i + 1) === 'r' && !isV(at(i + 2))) { out.push('ER'); i += 2; continue; }
      if (magic(i)) { out.push('A', 'I'); i++; continue; }
      out.push('I'); i++; continue;
    }
    if (c === 'o') {
      if (at(i + 1) === 'r' && !isV(at(i + 2))) { out.push('OR'); i += 2; continue; }
      if (magic(i)) { out.push('O'); i++; continue; }
      out.push('O'); i++; continue;
    }
    if (c === 'u') {
      if (at(i + 1) === 'r' && !isV(at(i + 2))) { out.push('ER'); i += 2; continue; }
      if (magic(i)) { out.push('OO'); i++; continue; }
      out.push('U'); i++; continue;
    }
    if (c === 'y') {
      if (i === 0) out.push('Y');
      else if (i === n - 1) out.push('I');
      else if (isV(at(i + 1))) out.push('Y');
      else out.push('I');
      i++; continue;
    }

    /* single consonants */
    if (c === 'b') { out.push('B'); i++; continue; }
    if (c === 'c') { out.push('eiy'.includes(at(i + 1)) ? 'S' : 'K'); i++; continue; }
    if (c === 'd') { out.push('D'); i++; continue; }
    if (c === 'f') { out.push('F'); i++; continue; }
    if (c === 'g') { out.push('eiy'.includes(at(i + 1)) ? 'J' : 'G'); i++; continue; }
    if (c === 'h') { if (i !== n - 1) out.push('H'); i++; continue; }
    if (c === 'j') { out.push('J'); i++; continue; }
    if (c === 'k') { out.push('K'); i++; continue; }
    if (c === 'l') { out.push('L'); i++; continue; }
    if (c === 'm') { out.push('M'); i++; continue; }
    if (c === 'n') { out.push('N'); i++; continue; }
    if (c === 'p') { out.push('P'); i++; continue; }
    if (c === 'r') { out.push('R'); i++; continue; }
    if (c === 's') { out.push('S'); i++; continue; }
    if (c === 't') { out.push('T'); i++; continue; }
    if (c === 'v') { out.push('V'); i++; continue; }
    if (c === 'w') { out.push('W'); i++; continue; }
    if (c === 'x') { out.push('K', 'S'); i++; continue; }
    if (c === 'z') { out.push('Z'); i++; continue; }
    i++;
  }
  return out;
}

function tokensToHangul(tokens) {
  const items = [];
  let run = [];
  for (const t of tokens) {
    if (!t) continue;
    if (VOWEL_JAMO[t] !== undefined) { items.push({ cons: run, vowel: t }); run = []; }
    else run.push(t);
  }
  if (run.length) items.push({ cons: run, vowel: null });

  const syls = [];
  const add = (on, vo, co = '') => syls.push({ on: on || 'NG', vo, co });
  const addEpen = c => add(c, EPEN_VOWEL[c] || 'EU', '');
  const placeBefore = c => {
    const last = syls[syls.length - 1];
    if (last && !last.co && CODA_JAMO[c]) last.co = c;
    else addEpen(c);
  };

  for (const item of items) {
    const cons = item.cons.slice();
    if (item.vowel) {
      let on = 'NG';
      if (cons.length) on = cons.pop();
      for (const c of cons) placeBefore(c);
      add(on, item.vowel, '');
    } else {
      for (const c of cons) placeBefore(c);
    }
  }
  return syls.map(s => composeSyllable(s.on, s.vo, s.co)).join('');
}

function transliterate(raw) {
  const words = String(raw || '').trim().split(/[\s\-'’.,]+/).filter(Boolean);
  if (!words.length) return '';
  return words.map(w => {
    const key = w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
    if (!key) return '';
    if (NAME_DICT[key]) return NAME_DICT[key];
    return tokensToHangul(phonemize(key));
  }).filter(Boolean).join(' ');
}

/* ───────────── 4. STATE & DOM ───────────── */
const state = {
  tab: 'portrait',
  age: 'adult',
  char: 'queen',
  charCat: 'all',
  photo: null,
  photoName: '',
  photoMeta: '',
  name: 'Sophia',
  ko: '소피아',
  gift: '',
  from: '',
  pkg: { portrait: 'framed11', calligraphy: 'digital' },
  script: 'brush',
  seal: 'plum',
  bg: 'moonsumuk',
  nameSize: 'md',
  pbg: 'hanji',
  ctone: 'gold',
  place: { portrait: 'tr', calligraphy: 'center' },
  giftTo: { on: false, name: '', email: '', addr: '', city: '', zip: '', country: 'United States', hide: true }
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));

const el = {
  header: $('#siteHeader'),
  nav: $('#siteNav'),
  navToggle: $('#navToggle'),
  charGrid: $('#charGrid'),
  charFilter: $('#charFilter'),
  charAgeNote: $('#charAgeNote'),
  charIntro: $('#charIntro'),
  ageChips: $('#ageChips'),
  portraitPkgs: $('#portraitPkgs'),
  calliPkgs: $('#calliPkgs'),
  scriptGrid: $('#scriptGrid'),
  sealGrid: $('#sealGrid'),
  pbgGrid: $('#pbgGrid'),
  bgGrid: $('#bgGrid'),
  toneGrid: $('#toneGrid'),
  toneGrid2: $('#toneGrid2'),
  stageMain: $('#stage-main'),
  stageModal: $('#stage-modal'),
  previewPrice: $('#previewPrice'),
  previewAge: $('#previewAge'),
  previewNote: $('#previewNote'),
  hangulOut: $('#hangulOut'),
  hangulOut2: $('#hangulOut2'),
  sizeChipsPortrait: $('#sizeChipsPortrait'),
  sizeChipsCalli: $('#sizeChipsCalli'),
  placeChipsPortrait: $('#placeChipsPortrait'),
  placeChipsCalli: $('#placeChipsCalli'),
  enName: $('#enName'),
  enName2: $('#enName2'),
  giftMsg: $('#giftMsg'),
  giftMsg2: $('#giftMsg2'),
  giftFrom: $('#giftFrom'),
  giftFrom2: $('#giftFrom2'),
  giftCount: $('#giftCount'),
  giftCount2: $('#giftCount2'),
  giftToggle: $('#giftToggle'),
  giftPanel: $('#giftPanel'),
  giftName: $('#giftName'),
  giftEmail: $('#giftEmail'),
  giftAddr: $('#giftAddr'),
  giftCity: $('#giftCity'),
  giftZip: $('#giftZip'),
  giftCountry: $('#giftCountry'),
  giftHide: $('#giftHide'),
  giftNote: $('#giftDeliveryNote'),
  photoInput: $('#photoInput'),
  upload: $('#upload'),
  uploadEmpty: $('#uploadEmpty'),
  uploadFilled: $('#uploadFilled'),
  photoThumb: $('#photoThumb'),
  photoName: $('#photoName'),
  photoSize: $('#photoSize'),
  modal: $('#checkoutModal'),
  summary: $('#summaryList'),
  modalTotal: $('#modalTotal'),
  modalDelivery: $('#modalDelivery'),
  mbar: $('#mbar'),
  mbarThumb: $('#mbarThumb'),
  mbarTitle: $('#mbarTitle'),
  mbarSub: $('#mbarSub'),
  mbarPrice: $('#mbarPrice'),
  toast: $('#toast'),
  reviewBtn: $('#reviewBtn'),
  mbarBtn: $('#mbarBtn')
};

const currentChar = () => CHARACTERS.find(c => c.id === state.char) || CHARACTERS[0];
const currentArt = () => ART_FOR(currentChar(), state.age);
const currentTone = () => COLOR_TONES.find(t => t.id === state.ctone) || COLOR_TONES[0];
const toneImgStyle = () => {
  const t = currentTone();
  return t.img && t.img !== 'none' ? ` style="filter:${t.img}"` : '';
};
const toneLayer = (cls = 'art-tone') => {
  const t = currentTone();
  return t.over ? `<div class="${cls}" aria-hidden="true" style="background:${t.over};mix-blend-mode:${t.blend};opacity:${t.op}"></div>` : '';
};
const currentLabel = () => currentChar().labels[state.age];
const currentPkg = () => PACKAGES[state.tab].find(p => p.id === state.pkg[state.tab]) || PACKAGES[state.tab][0];
const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(1));
const sealChars = () => (state.ko || '이름').replace(/\s/g, '').slice(0, 4).split('');
const AGE_NAME = { adult: 'Adult', youth: 'Youth · Teen', child: 'Child · Baby' };
const NAME_SIZES = [
  { id: 'sm', name: 'Small', k: 0.78 },
  { id: 'md', name: 'Medium', k: 1 },
  { id: 'lg', name: 'Large', k: 1.32 }
];
const PLACEMENTS = {
  portrait: [{ id: 'tr', name: 'Top right' }, { id: 'tl', name: 'Top left' }],
  calligraphy: [{ id: 'center', name: 'Center' }, { id: 'tr', name: 'Top right' }]
};
const nameSizeK = () => (NAME_SIZES.find(s => s.id === state.nameSize) || NAME_SIZES[1]).k;
const placeName = (tab, id) => ((PLACEMENTS[tab].find(p => p.id === id) || PLACEMENTS[tab][0]).name);
const PORTRAIT_BGS = [
  { id: 'hanji',  name: 'Warm Hanji',          ko: '한지',       sw: 'linear-gradient(160deg,#f4e8cb,#e3cf9f)' },
  { id: 'palace', name: 'Royal Palace & Gold', ko: '궁궐 금빛',   sw: 'linear-gradient(160deg,#e8c983,#9a6726)' },
  { id: 'sumuk',  name: 'Sumuk Ink & Plum',    ko: '수묵 매화',   sw: 'linear-gradient(160deg,#e9e4d8,#767a72)' },
  { id: 'indigo', name: 'Midnight Indigo',     ko: '달빛 남색',   sw: 'linear-gradient(160deg,#33426e,#0b1122)' }
];
const portraitBgName = () => (PORTRAIT_BGS.find(b => b.id === state.pbg) || PORTRAIT_BGS[0]).name;

/* ───────────── 5. BRAND ───────────── */
function applyBrand() {
  $$('[data-brand]').forEach(node => {
    const key = node.dataset.brand;
    if (key === 'email-link') {
      node.textContent = BRAND.email;
      node.setAttribute('href', 'mailto:' + BRAND.email);
    } else if (key === 'seal') node.textContent = BRAND.seal;
    else if (BRAND[key]) node.textContent = BRAND[key];
  });
  document.title = `${BRAND.name} — Korean Heritage Portrait & Hangul Calligraphy Atelier`;
  const og = $('meta[property="og:title"]');
  if (og) og.setAttribute('content', `${BRAND.name} — Your name in ink. Your portrait in history.`);
}

/* ───────────── 6. RENDERERS ───────────── */
function renderCharacters() {
  /* 고른 갤러리에 이 나이대 그림이 없으면 All 로 돌아간다(빈 화면 방지). */
  if (state.charCat !== 'all' && gridCharsFor(state.age, state.charCat).length === 0) state.charCat = 'all';
  const list = gridCharsFor();
  el.charGrid.innerHTML = list.map(c => {
    const [en, ko] = c.labels[state.age];
    return `<button type="button" class="char-card${c.id === state.char ? ' is-active' : ''}${c.cat === 'modern' ? ' char-card--modern' : ''}" data-char="${c.id}" role="radio" aria-checked="${c.id === state.char}">
      <img src="assets/thumbs/${ART_FOR(c, state.age)}.webp" alt="${esc(en)} portrait" loading="lazy" width="480" height="720">
      ${c.badge ? `<span class="char-badge">${esc(c.badge)}</span>` : ''}
      <span class="char-meta"><b>${esc(en)}</b><em>${esc(ko)}</em></span>
    </button>`;
  }).join('');
  if (el.charFilter) {
    $$('[data-char-cat]', el.charFilter).forEach(b => {
      const on = b.dataset.charCat === state.charCat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-checked', String(on));
      const n = gridCharsFor(state.age, b.dataset.charCat).length;   /* 나이대에 맞는 실제 개수 */
      const small = $('small', b);
      if (small) small.textContent = String(n);
      if (b.dataset.charCat !== 'all') b.hidden = n === 0;          /* 그림이 없는 갤러리는 감춘다 */
    });
  }
  if (el.charIntro) {
    const n = charsForAge(state.age).length;
    const part = [];
    CHAR_CATS.forEach(cat => {
      if (cat.id === 'all') return;
      const k = gridCharsFor(state.age, cat.id).length;
      if (k) part.push(`${k} ${cat.short || cat.name.toLowerCase()}`);
    });
    el.charIntro.textContent = state.age === 'child'
      ? `${n} figures painted for children — Crown Prince · Royal Princess · Young Scholar · Modern Kid. Each is painted around your own child's face.`
      : `${n} figures — ${part.join(' · ')}. Each is painted around your own face.`;
  }
  if (el.charAgeNote) {
    const hidden = CHARACTERS.filter(c => !charAllowed(c, state.age));
    let note = '';
    if (state.age === 'child') {
      const grown = charsForAge('adult').length;
      note = `Child · Baby shows only the four figures painted with a child costume. Switch to Adult or Youth · Teen for the other ${grown} — including couples, families and pets.`;
    } else if (hidden.some(c => !(c.ageOnly && c.ageOnly.join(',') === 'child'))) {
      const other = hidden.filter(c => !(c.ageOnly && c.ageOnly.join(',') === 'child'));
      note = `${other.map(c => c.labels.adult[0]).join(' · ')} ${other.length > 1 ? 'are' : 'is'} adult-only and hidden for ${AGE_NAME[state.age]}.`;
    }
    el.charAgeNote.hidden = !note;
    el.charAgeNote.textContent = note;
  }
}

function renderPackages() {
  const build = (list, tab) => list.map(p => `
    <label class="pkg">
      <input type="radio" name="${tab}Pkg" value="${p.id}" ${state.pkg[tab] === p.id ? 'checked' : ''}>
      <span class="pkg-body">
        <span class="pkg-dot" aria-hidden="true"></span>
        <span><span class="pkg-name">${esc(p.name)}${p.tag ? `<span class="pkg-tag">${esc(p.tag)}</span>` : ''}</span>
        <span class="pkg-desc">${esc(p.desc)}</span></span>
        <span class="pkg-price">${money(p.price)}</span>
      </span>
    </label>`).join('');
  el.portraitPkgs.innerHTML = build(PACKAGES.portrait, 'portrait');
  el.calliPkgs.innerHTML = build(PACKAGES.calligraphy, 'calligraphy');
}

function renderScripts() {
  el.scriptGrid.innerHTML = SCRIPTS.map(s => `
    <button type="button" class="opt${state.script === s.id ? ' is-active' : ''}" data-script="${s.id}" role="radio" aria-checked="${state.script === s.id}">
      <span class="opt-sample" style="font-family:${s.font}">${esc(state.ko || '이름')}</span>
      <span class="opt-name">${s.name}</span>
    </button>`).join('');
}

function renderSeals() {
  el.sealGrid.innerHTML = SEAL_PATTERNS.map(s => `
    <button type="button" class="opt${state.seal === s.id ? ' is-active' : ''}" data-seal="${s.id}" role="radio" aria-checked="${state.seal === s.id}" title="${esc(s.name)} · ${esc(s.ko)}">
      <span class="seal-demo">${sealSVG(s.id)}</span>
      <span class="opt-name">${s.name}<em>${esc(s.ko)}</em></span>
    </button>`).join('');
}

function renderBackgrounds() {
  el.bgGrid.innerHTML = BACKGROUNDS.map(b => `
    <button type="button" class="bg-card${state.bg === b.id ? ' is-active' : ''}" data-bg="${b.id}" role="radio" aria-checked="${state.bg === b.id}">
      <img src="assets/bg/${b.img}.webp" alt="" loading="lazy">
      <span>${esc(b.name)}</span>
    </button>`).join('');
}

function frameStyle() {
  if (state.tab === 'calligraphy') return state.pkg.calligraphy === 'framed' ? 'walnut' : 'digital';
  const id = state.pkg.portrait;
  return id === 'digital' ? 'digital' : id === 'museum18' ? 'museum' : 'walnut';
}

function portraitStage() {
  const c = currentChar();
  const [en, ko] = currentLabel();
  const tone = (state.pbg === 'indigo' || currentTone().dark) ? 'light' : c.tone;
  return `<div class="art-frame" data-frame="${frameStyle()}">
    <div class="art-mat"><div class="art-inner" data-pbg="${state.pbg}" data-ctone="${state.ctone}">
      <img src="assets/art/${currentArt()}.webp" alt="${esc(en)} portrait of ${esc(state.name || 'you')}"${toneImgStyle()}>
      <div class="art-tint" aria-hidden="true"></div>
      ${toneLayer()}
      <div class="name-mark" data-tone="${tone}" data-place="${state.place.portrait}">
        <span class="name-kr">${esc(state.ko || '이름')}</span>
        ${sealMarkup(state.seal)}
      </div>
      <span class="stage-tag">${esc(en)} · ${esc(ko)}</span>
      ${state.photo ? `<div class="ref-photo"><img src="${state.photo}" alt=""><span>${esc(state.photoName || 'Photo')}</span></div>` : ''}
    </div></div>
  </div>
  ${(state.gift || state.from) ? `<div class="stage-gift"><span>Gift card</span><em>${state.gift ? `\u201C${esc(state.gift)}\u201D` : ''}</em>${state.from ? `<b>\u2014 ${esc(state.from)}</b>` : ''}</div>` : ''}`;
}

function calligraphyStage() {
  const bg = BACKGROUNDS.find(b => b.id === state.bg) || BACKGROUNDS[0];
  const script = SCRIPTS.find(s => s.id === state.script) || SCRIPTS[0];
  const sealHTML = sealMarkup(state.seal, 'po-seal');
  const krHTML = `<span class="po-kr" style="font-family:${script.font}">${esc(state.ko || '이름')}</span>`;
  const corner = state.place.calligraphy === 'tr';
  /* 가운데 배치 — 시안과 같은 구도:
     위쪽에 자간 넓은 영문 대문자, 가운데 가로 붓글씨, 그 오른쪽 아래에 작은 낙관. */
  const poster = `<div class="poster" data-tone="${bg.tone}" data-ctone="${state.ctone}" data-bg="${bg.id}" style="background-image:url('assets/bg/${bg.img}.webp')">
    ${toneLayer('poster-tone')}
    <div class="poster-inner">
      ${corner ? '' : `<span class="po-en">${esc(state.name || 'Your name')}</span>`}
      ${corner ? '' : `<div class="po-name">${krHTML}${sealHTML}</div>`}
      ${state.gift ? `<span class="po-gift">${esc(state.gift)}</span>` : ''}
      ${state.from ? `<span class="po-from">From ${esc(state.from)}</span>` : ''}
      ${corner ? `<div class="po-mark"><span class="po-en po-en--mark">${esc(state.name || 'Your name')}</span>${krHTML}${sealHTML}</div>` : ''}
    </div>
  </div>`;
  if (state.pkg.calligraphy === 'framed') {
    return `<div class="art-frame" data-frame="walnut"><div class="art-mat">${poster}</div></div>`;
  }
  return poster;
}

function stageHTML() {
  return state.tab === 'portrait' ? portraitStage() : calligraphyStage();
}

function fitType(host) {
  if (!host) return;
  const art = host.querySelector('.art-inner') || host.querySelector('.poster') || host;
  const w = art.clientWidth;
  const h = art.clientHeight;
  if (!w) return;
  const v = host.querySelector('.name-kr');
  if (v) {
    const len = Math.max(1, v.textContent.replace(/\s/g, '').length);
    const k = nameSizeK();
    const mark = host.querySelector('.name-mark');
    // Top left 는 머리·어깨와 만나기 쉬워 상단 여백을 더 크게 잡는다(최소 침범).
    const tl = mark && mark.dataset.place === 'tl';
    const fitH = tl ? 0.60 : 0.74;
    const base = Math.min(w * 0.132, (h * (tl ? 0.42 : 0.50)) / (len * 1.12));
    const cap = Math.min(w * 0.175, Math.max(13, (h * fitH - 16) / (len * 1.06 + 1.7)));
    const size = Math.max(13, Math.min(base * k, cap));
    v.style.fontSize = size + 'px';
    const seal = host.querySelector('.name-mark .seal');
    if (seal) {
      const ss = Math.max(20, Math.min(w * 0.100, size * 0.86));
      seal.style.width = ss + 'px';
      seal.style.height = ss + 'px';
    }
  }
  const p = host.querySelector('.po-kr');
  if (p) {
    const k = nameSizeK();
    const corner = !!host.querySelector('.po-mark');
    let size;
    if (corner) {
      const len = Math.max(1, p.textContent.replace(/\s/g, '').length);
      const base = Math.min(w * 0.58 / len, h * 0.24);
      const cap = Math.min(w * 0.22, (h * 0.62 - 16) / (len * 1.04 + 1.45));
      size = Math.max(18, Math.min(base * 0.82 * k, cap));
      p.style.fontSize = size + 'px';
    } else {
      /* 가운데 배치 — 글자 폭을 실제로 재어 포스터 폭의 72%에 맞춘다(폰트마다 글자 폭이 달라서). */
      p.style.fontSize = '100px';
      const at100 = p.getBoundingClientRect().width || 100 * Math.max(1, p.textContent.replace(/\s/g, '').length);
      size = Math.min(100 * (w * 0.72) / Math.max(1, at100) * k, h * 0.30);
      size = Math.max(16, size);
      p.style.fontSize = size + 'px';
    }
    const seal = host.querySelector('.po-seal');
    if (seal) {
      const ss = corner
        ? Math.max(18, Math.min(w * 0.068, size * 0.55))
        : Math.max(15, Math.min(w * 0.046, size * 0.30));     /* 이름 오른쪽 아래 작은 낙관 */
      seal.style.width = ss + 'px';
      seal.style.height = ss + 'px';
    }
  }
  /* 영문 이름 — 넓게 자간을 띄운 세리프 대문자 */
  const en = host.querySelector('.po-en');
  if (en) en.style.fontSize = Math.max(9, Math.round(w * 0.028)) + 'px';
}

function renderPreview() {
  const html = stageHTML();
  el.stageMain.innerHTML = html;
  if (el.modal.classList.contains('is-open') && el.stageModal) el.stageModal.innerHTML = html;
  requestAnimationFrame(() => {
    fitType(el.stageMain);
    if (el.stageModal) fitType(el.stageModal);
  });
  const pkg = currentPkg();
  el.previewPrice.textContent = money(pkg.price);
  el.previewAge.textContent = state.tab === 'portrait' ? AGE_NAME[state.age] : 'Name art';
  el.previewAge.style.display = 'inline-block';

  const [en, ko] = currentLabel();
  if (state.tab === 'portrait') {
    const ageNote = state.age === 'child'
      ? 'Kid-face transformation applied from your uploaded photo — rounder cheeks, smaller features and a child-sized hanbok. Switch character to see another child costume.'
      : state.age === 'youth'
        ? 'Painted as a teenager — the costume, hair and bearing are adjusted to the age in your photo.'
        : 'The final painting follows the face, hair and build in your photograph.';
    const photoNote = state.photo
      ? `<b>Photo uploaded.</b> <span class="fname">${esc(state.photoName || 'your photo')}</span> — we paint from this reference: same pose, same features, new dynasty.`
      : '<b>No photo yet.</b> Drop one in step 01 — the preview and your order follow it straight away. You can also add it when you review.';
    el.previewNote.innerHTML = `${photoNote}<br>${ageNote}`;
  } else {
    el.previewNote.innerHTML = '<b>Brushed by hand.</b> The proof shows the composition; the final piece is painted on ' +
      (state.bg === 'navy' ? 'navy stock with gold leaf' : 'hanji paper') + ' and sealed in cinnabar.';
  }

  /* sticky mobile bar */
  el.mbarThumb.src = state.tab === 'portrait'
    ? `assets/thumbs/${currentArt()}.webp`
    : `assets/bg/${(BACKGROUNDS.find(b => b.id === state.bg) || BACKGROUNDS[1]).img}.webp`;
  el.mbarTitle.textContent = state.tab === 'portrait' ? en : 'Hangul calligraphy';
  el.mbarSub.textContent = `${state.ko || '이름'} · ${pkg.name}`;
  el.mbarPrice.textContent = money(pkg.price);

  renderSummary();
}

function renderSummary() {
  const pkg = currentPkg();
  const [en, ko] = currentLabel();
  const rows = [];
  rows.push(['Commission', state.tab === 'portrait' ? 'Joseon portrait' : 'Hangul calligraphy']);
  if (state.tab === 'portrait') {
    rows.push(['Character', `${esc(en)} <em>${esc(ko)}</em>`]);
    rows.push(['Subject age', AGE_NAME[state.age]]);
    rows.push(['Background', portraitBgName()]);
    rows.push(['Color tone', `${esc(currentTone().name)} <em>${esc(currentTone().ko)}</em>`]);
    rows.push(['Photo', state.photo
      ? `<span class="sum-photo"><img src="${state.photo}" alt=""><span><span class="fn">${esc(state.photoName || 'photo')}</span><span class="fs">${esc(state.photoMeta || '')}</span></span></span>`
      : 'Not uploaded yet <em>Add it in step 01</em>']);
  } else {
    const s = SCRIPTS.find(x => x.id === state.script);
    const b = BACKGROUNDS.find(x => x.id === state.bg);
    rows.push(['Brush style', s ? s.name : 'Brush']);
    rows.push(['Ground', b ? b.name : 'Hanji']);
    rows.push(['Color tone', `${esc(currentTone().name)} <em>${esc(currentTone().ko)}</em>`]);
    rows.push(['Seal motif', `${esc((SEAL_PATTERNS.find(x => x.id === state.seal) || SEAL_PATTERNS[0]).name)} <em>${esc((SEAL_PATTERNS.find(x => x.id === state.seal) || SEAL_PATTERNS[0]).ko)}</em>`]);
  }
  rows.push(['Name', `${esc(state.name || '—')} <em>${esc(state.ko || '—')}</em>`]);
  rows.push(['Name size', (NAME_SIZES.find(s => s.id === state.nameSize) || NAME_SIZES[1]).name]);
  rows.push(['Placement', placeName(state.tab, state.place[state.tab])]);
  rows.push(['Gift note', state.gift ? `${esc(state.gift)}${state.from ? ` <em>— ${esc(state.from)}</em>` : ''}` : 'None']);
  if (state.giftTo.on) {
    const g = state.giftTo;
    const where = [g.addr, g.city, g.zip, g.country].filter(Boolean).join(', ') || 'Address to follow by email';
    rows.push(['Gift delivery',
      `<b>${esc(g.name || 'Recipient to confirm')}</b>` +
      `<em>${esc(where)}</em>` +
      (g.email ? `<span class="sum-sub">${esc(g.email)}</span>` : '') +
      `<span class="sum-sub">${g.hide ? 'Price hidden on the packing slip' : 'Packing slip shows the price'}</span>`]);
  }
  rows.push(['Format', `${esc(pkg.name)} <em>${money(pkg.price)}</em>`]);
  rows.push(['Shipping', pkg.ship]);
  el.summary.innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  el.modalTotal.textContent = money(pkg.price);
  el.modalDelivery.textContent = state.tab === 'portrait' && !state.photo
    ? 'Add your photo in step 01 to start the commission. Digital proofs take 48 hours; framed pieces print in 3–5 days.'
    : pkg.delivery;
  if (state.giftTo.on) {
    const g = state.giftTo;
    const who = g.name ? g.name : 'your recipient';
    const digital = pkg.id === 'digital';
    el.modalDelivery.textContent += digital
      ? ` Sent as a gift to ${who}` + (g.email ? ` — files and gift card to ${g.email}.` : '.')
      : ` Ships as a gift to ${who}` + (g.hide ? ' — no price on the packing slip.' : '.') +
        (g.email ? ` Tracking to ${g.email}.` : '');
  }
  if (el.giftNote) {
    el.giftNote.innerHTML = state.giftTo.on
      ? 'The parcel travels to the recipient with your note tucked behind the mat.'
      : '';
  }
}

/* ───────────── 7. UPDATE HELPERS ───────────── */
function setHangul(ko) {
  state.ko = ko;
  const text = ko || '—';
  [el.hangulOut, el.hangulOut2].forEach(node => {
    if (!node) return;
    node.textContent = text;
    const wrap = node.closest('.name-out');
    if (wrap) wrap.classList.toggle('is-empty', !ko);
    const len = (ko || '').length;
    node.style.fontSize = len > 5 ? '17px' : len > 4 ? '19px' : len > 3 ? '22px' : '26px';
  });
  $$('.opt-sample', el.scriptGrid).forEach(s => { s.textContent = ko || '이름'; });
  renderSeals();
}

function updateFromName(source) {
  state.name = source.value;
  if (source !== el.enName) el.enName.value = state.name;
  if (source !== el.enName2) el.enName2.value = state.name;
  clearTimeout(updateFromName._t);
  updateFromName._t = setTimeout(() => {
    setHangul(transliterate(state.name));
    renderPreview();
  }, 90);
}

function setAge(age) {
  state.age = age;
  $$('.chip', el.ageChips).forEach(chip => {
    const on = chip.dataset.age === age;
    chip.classList.toggle('is-active', on);
    chip.setAttribute('aria-checked', String(on));
  });
  /* 지금 보고 있던 캐릭터가 이 나이대에 없으면 첫 허용 캐릭터로 바꾼다. */
  const cur = CHARACTERS.find(c => c.id === state.char);
  if (!cur || !charAllowed(cur, age)) {
    const first = gridCharsFor(age, state.charCat)[0] || charsForAge(age)[0];
    if (first) state.char = first.id;
  }
  renderCharacters();
  renderPreview();
}

function renderPortraitBgs() {
  if (!el.pbgGrid) return;
  el.pbgGrid.innerHTML = PORTRAIT_BGS.map(b => `
    <button type="button" class="opt pbg-opt${state.pbg === b.id ? ' is-active' : ''}" data-pbg="${b.id}" role="radio" aria-checked="${state.pbg === b.id}">
      <span class="pbg-swatch" style="background:${b.sw}"></span>
      <span class="opt-name">${b.name}<em>${b.ko}</em></span>
    </button>`).join('');
}

function renderTones() {
  const html = COLOR_TONES.map(t => `
    <button type="button" class="opt tone-opt${state.ctone === t.id ? ' is-active' : ''}" data-ctone="${t.id}" role="radio" aria-checked="${state.ctone === t.id}" title="${esc(t.name)} · ${esc(t.ko)}">
      <span class="tone-swatch" style="background:${t.sw}"></span>
      <span class="opt-name">${esc(t.name)}<em>${esc(t.ko)}</em></span>
    </button>`).join('');
  [el.toneGrid, el.toneGrid2].forEach(box => { if (box) box.innerHTML = html; });
}

function setTone(id) {
  if (!COLOR_TONES.some(t => t.id === id)) return;
  state.ctone = id;
  [el.toneGrid, el.toneGrid2].forEach(box => {
    if (!box) return;
    $$('[data-ctone]', box).forEach(o => {
      const on = o.dataset.ctone === id;
      o.classList.toggle('is-active', on);
      o.setAttribute('aria-checked', String(on));
    });
  });
  renderPreview();
}

function renderNameStyle() {
  const sizeHTML = NAME_SIZES.map(s =>
    `<button type="button" class="chip${state.nameSize === s.id ? ' is-active' : ''}" data-size="${s.id}" role="radio" aria-checked="${state.nameSize === s.id}" title="${s.name} name">${s.name}</button>`
  ).join('');
  [el.sizeChipsPortrait, el.sizeChipsCalli].forEach(box => { if (box) box.innerHTML = sizeHTML; });
  [['portrait', el.placeChipsPortrait], ['calligraphy', el.placeChipsCalli]].forEach(([tab, box]) => {
    if (!box) return;
    const cur = state.place[tab];
    box.innerHTML = PLACEMENTS[tab].map(p =>
      `<button type="button" class="chip${cur === p.id ? ' is-active' : ''}" data-place="${p.id}" role="radio" aria-checked="${cur === p.id}">${p.name}</button>`
    ).join('');
  });
}

function setPlacement(place) {
  state.place[state.tab] = place;
  renderNameStyle();
  renderPreview();
}

function setTab(tab) {
  state.tab = tab;
  $$('.tab').forEach(t => {
    const on = t.dataset.tab === tab;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', String(on));
  });
  $('#panel-portrait').hidden = tab !== 'portrait';
  $('#panel-calligraphy').hidden = tab !== 'calligraphy';
  renderPreview();
}

/* ───────────── 8. PHOTO ───────────── */
function fileSizeText(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

function handlePhoto(file) {
  if (!file) return;
  if (!/^image\//.test(file.type)) { toast('Please choose an image file (JPG or PNG).'); return; }
  if (file.size > 10 * 1024 * 1024) { toast('That photo is over 10 MB. A smaller version is fine.'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    state.photo = e.target.result;
    state.photoName = file.name;
    state.photoMeta = fileSizeText(file.size);
    el.photoThumb.src = state.photo;
    el.photoName.textContent = file.name;
    el.photoSize.textContent = state.photoMeta;
    el.uploadEmpty.hidden = true;
    el.uploadFilled.hidden = false;
    renderPreview();
    toast('Photo added — your preview now follows this reference.');
  };
  reader.readAsDataURL(file);
}

function removePhoto() {
  state.photo = null;
  state.photoName = '';
  state.photoMeta = '';
  el.photoInput.value = '';
  el.uploadFilled.hidden = true;
  el.uploadEmpty.hidden = false;
  renderPreview();
}

/* ───────────── 9. MODAL / TOAST / UI ───────────── */
let lastFocus = null;
function openModal() {
  if (!state.name.trim()) {
    toast('Type a name first — it becomes the seal.');
    (state.tab === 'portrait' ? el.enName : el.enName2).focus();
    return;
  }
  lastFocus = document.activeElement;
  el.modal.classList.add('is-open');
  el.modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  renderPreview();
  const close = $('.modal-close', el.modal);
  if (close) close.focus();
}
function closeModal() {
  el.modal.classList.remove('is-open');
  el.modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
let toastTimer;
function toast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('is-on'), 3200);
}

/* ───────────── 10. EVENTS ───────────── */
function bind() {
  /* tabs */
  $$('.tab').forEach(t => t.addEventListener('click', () => setTab(t.dataset.tab)));
  $$('[data-jump-tab]').forEach(a => a.addEventListener('click', () => setTab(a.dataset.jumpTab)));

  /* age */
  el.ageChips.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (chip) setAge(chip.dataset.age);
  });

  /* name size / placement */
  [el.sizeChipsPortrait, el.sizeChipsCalli].forEach(box => {
    if (!box) return;
    box.addEventListener('click', e => {
      const chip = e.target.closest('[data-size]');
      if (!chip) return;
      state.nameSize = chip.dataset.size;
      renderNameStyle();
      renderPreview();
    });
  });
  [el.placeChipsPortrait, el.placeChipsCalli].forEach(box => {
    if (!box) return;
    box.addEventListener('click', e => {
      const chip = e.target.closest('[data-place]');
      if (!chip) return;
      setPlacement(chip.dataset.place);
    });
  });

  /* character */
  if (el.charFilter) {
    el.charFilter.addEventListener('click', e => {
      const b = e.target.closest('[data-char-cat]');
      if (!b) return;
      state.charCat = b.dataset.charCat;
      renderCharacters();
      if (!gridCharsFor().some(c => c.id === state.char)) {
        const first = gridCharsFor()[0];
        if (first) { state.char = first.id; renderCharacters(); renderPreview(); }
      }
    });
  }
  el.charGrid.addEventListener('click', e => {
    const card = e.target.closest('.char-card');
    if (!card) return;
    state.char = card.dataset.char;
    $$('.char-card', el.charGrid).forEach(c => {
      const on = c.dataset.char === state.char;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-checked', String(on));
    });
    renderPreview();
  });

  /* photo */
  $('#browseBtn').addEventListener('click', () => el.photoInput.click());
  $('#photoReplace').addEventListener('click', () => el.photoInput.click());
  $('#photoRemove').addEventListener('click', removePhoto);
  el.photoInput.addEventListener('change', e => handlePhoto(e.target.files[0]));
  ['dragenter', 'dragover'].forEach(ev => el.upload.addEventListener(ev, e => {
    e.preventDefault(); el.upload.classList.add('is-drag');
  }));
  ['dragleave', 'drop'].forEach(ev => el.upload.addEventListener(ev, e => {
    e.preventDefault(); el.upload.classList.remove('is-drag');
  }));
  el.upload.addEventListener('drop', e => handlePhoto(e.dataTransfer.files[0]));

  /* name */
  [el.enName, el.enName2].forEach(input => input.addEventListener('input', () => updateFromName(input)));

  /* gift */
  const setGift = (val, source) => {
    state.gift = val;
    if (source !== el.giftMsg) el.giftMsg.value = val;
    if (source !== el.giftMsg2) el.giftMsg2.value = val;
    [el.giftCount, el.giftCount2].forEach(c => c.textContent = `${val.length} / 120`);
    clearTimeout(setGift._t);
    setGift._t = setTimeout(renderPreview, 120);
  };
  [el.giftMsg, el.giftMsg2].forEach(t => t.addEventListener('input', () => setGift(t.value, t)));
  const setFrom = (val, source) => {
    state.from = val;
    if (source !== el.giftFrom) el.giftFrom.value = val;
    if (source !== el.giftFrom2) el.giftFrom2.value = val;
    clearTimeout(setFrom._t);
    setFrom._t = setTimeout(renderPreview, 120);
  };
  [el.giftFrom, el.giftFrom2].forEach(i => i.addEventListener('input', () => setFrom(i.value, i)));

  /* gift delivery — 다른 주소로 선물 */
  if (el.giftToggle) {
    const syncGift = () => {
      const g = state.giftTo;
      g.on = el.giftToggle.checked;
      el.giftPanel.hidden = !g.on;
      el.giftToggle.closest('.gift-toggle').classList.toggle('is-on', g.on);
      renderPreview();
    };
    el.giftToggle.addEventListener('change', syncGift);
    const fields = [
      [el.giftName, 'name'], [el.giftEmail, 'email'], [el.giftAddr, 'addr'],
      [el.giftCity, 'city'], [el.giftZip, 'zip'], [el.giftCountry, 'country'], [el.giftHide, 'hide']
    ];
    fields.forEach(([node, key]) => {
      if (!node) return;
      node.addEventListener('input', () => {
        state.giftTo[key] = node.type === 'checkbox' ? node.checked : node.value;
        clearTimeout(syncGift._t);
        syncGift._t = setTimeout(renderPreview, 140);
      });
      node.addEventListener('change', () => {
        if (node.type === 'checkbox') state.giftTo[key] = node.checked;
        renderPreview();
      });
    });
  }

  /* packages */
  const onPkg = (tab) => e => {
    if (!e.target.matches('input[type="radio"]')) return;
    state.pkg[tab] = e.target.value;
    renderPreview();
  };
  el.portraitPkgs.addEventListener('change', onPkg('portrait'));
  el.calliPkgs.addEventListener('change', onPkg('calligraphy'));

  /* calligraphy options */
  el.scriptGrid.addEventListener('click', e => {
    const opt = e.target.closest('[data-script]');
    if (!opt) return;
    state.script = opt.dataset.script;
    $$('[data-script]', el.scriptGrid).forEach(o => {
      const on = o.dataset.script === state.script;
      o.classList.toggle('is-active', on);
      o.setAttribute('aria-checked', String(on));
    });
    renderPreview();
  });
  el.sealGrid.addEventListener('click', e => {
    const opt = e.target.closest('[data-seal]');
    if (!opt) return;
    state.seal = opt.dataset.seal;
    $$('[data-seal]', el.sealGrid).forEach(o => {
      const on = o.dataset.seal === state.seal;
      o.classList.toggle('is-active', on);
      o.setAttribute('aria-checked', String(on));
    });
    renderPreview();
  });
  if (el.pbgGrid) el.pbgGrid.addEventListener('click', e => {
    const opt = e.target.closest('[data-pbg]');
    if (!opt) return;
    state.pbg = opt.dataset.pbg;
    $$('[data-pbg]', el.pbgGrid).forEach(o => {
      const on = o.dataset.pbg === state.pbg;
      o.classList.toggle('is-active', on);
      o.setAttribute('aria-checked', String(on));
    });
    renderPreview();
  });
  [el.toneGrid, el.toneGrid2].forEach(box => {
    if (!box) return;
    box.addEventListener('click', e => {
      const opt = e.target.closest('[data-ctone]');
      if (opt) setTone(opt.dataset.ctone);
    });
  });
  el.bgGrid.addEventListener('click', e => {
    const card = e.target.closest('[data-bg]');
    if (!card) return;
    state.bg = card.dataset.bg;
    $$('[data-bg]', el.bgGrid).forEach(o => {
      const on = o.dataset.bg === state.bg;
      o.classList.toggle('is-active', on);
      o.setAttribute('aria-checked', String(on));
    });
    renderPreview();
  });

  /* modal */
  el.reviewBtn.addEventListener('click', openModal);
  el.mbarBtn.addEventListener('click', openModal);
  $$('[data-close]', el.modal).forEach(n => n.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && el.modal.classList.contains('is-open')) closeModal();
    if (e.key === 'Tab' && el.modal.classList.contains('is-open')) {
      const focusable = $$('a[href],button:not([disabled]),input,textarea,[tabindex]:not([tabindex="-1"])', el.modal);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* header / nav */
  const onScroll = () => el.header.classList.toggle('is-stuck', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  el.navToggle.addEventListener('click', () => {
    const open = el.nav.classList.toggle('is-open');
    el.navToggle.setAttribute('aria-expanded', String(open));
  });
  $$('#siteNav a').forEach(a => a.addEventListener('click', () => {
    el.nav.classList.remove('is-open');
    el.navToggle.setAttribute('aria-expanded', 'false');
  }));

  /* resize */
  let rz;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { fitType(el.stageMain); fitType(el.stageModal); }, 120);
  });

  /* sticky bar visibility */
  if ('IntersectionObserver' in window) {
    const studio = $('#studio');
    new IntersectionObserver(entries => {
      entries.forEach(en => el.mbar.classList.toggle('is-visible', en.isIntersecting));
    }, { threshold: 0.02 }).observe(studio);
  }

  /* reveal on scroll */
  const revealTargets = $$('.hero-copy,.hero-visual,.section-head,.craft-intro,.craft-steps li,.gallery-grid figure,.gift-copy,.gift-img,.faq-intro,.faq-list,.closing-inner');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealTargets.forEach(t => t.classList.add('reveal'));
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealTargets.forEach(t => io.observe(t));
  }
}

/* ───────────── 11. INIT ───────────── */
function applyAgeSwitches() {
  $$('.chip[data-age="child"]', el.ageChips).forEach(chip => {
    chip.hidden = !CHILD_AGE_ENABLED;                       /* false → Child · Baby 버튼 숨김 */
    chip.setAttribute('aria-hidden', String(!CHILD_AGE_ENABLED));
    chip.tabIndex = CHILD_AGE_ENABLED ? 0 : -1;
  });
  if (!CHILD_AGE_ENABLED && state.age === 'child') { state.age = 'adult'; state.char = 'king'; }
}

function init() {
  applyBrand();
  hydrateSeals();
  applyAgeSwitches();
  renderCharacters();
  renderPackages();
  renderScripts();
  renderSeals();
  renderPortraitBgs();
  renderBackgrounds();
  renderTones();
  renderNameStyle();
  setHangul(transliterate(state.name));
  renderPreview();
  bind();
}

document.addEventListener('DOMContentLoaded', init);

/* exposed for checking the transliteration engine */
window.SS = { transliterate, phonemize, tokensToHangul };

/* ───────────── 13. PRIVACY POLICY & GUARDIAN CONSENT ───────────── */
(function () {
  const dlg = document.getElementById('privacyDlg');
  if (dlg) {
    document.querySelectorAll('[data-privacy]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    }));
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  const chips = document.getElementById('ageChips');
  const wrap = document.getElementById('guardianConsent');
  const tick = document.getElementById('guardianCheck');
  if (!chips || !wrap) return;

  const isChild = () => {
    const on = chips.querySelector('.chip.is-active');
    return !!on && on.dataset.age === 'child';
  };
  const sync = () => {
    const child = isChild();
    wrap.hidden = !child;
    if (!child && tick) tick.checked = false;
  };
  /* setAge() 가 먼저 상태를 바꾸고, 이벤트가 올라온 뒤에 맞춘다. */
  chips.addEventListener('click', () => setTimeout(sync, 0));
  document.addEventListener('DOMContentLoaded', sync);
  sync();

  /* 아이 초상화는 보호자 확인 없이는 주문 검토로 넘어가지 않는다. */
  const review = document.getElementById('reviewBtn');
  const mbar = document.getElementById('mbarBtn');
  const guard = e => {
    if (state.tab === 'portrait' && state.age === 'child' && tick && !tick.checked) {
      e.preventDefault();
      e.stopImmediatePropagation();
      sync();
      wrap.scrollIntoView({block: 'center', behavior: 'smooth'});
      wrap.classList.add('is-alert');
      setTimeout(() => wrap.classList.remove('is-alert'), 1600);
      toast('Please confirm you are the parent or guardian before continuing.');
    }
  };
  [review, mbar].forEach(b => { if (b) b.addEventListener('click', guard, true); });
})();

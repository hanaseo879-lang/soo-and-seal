/* ============================================================
   SOO & SEAL — app.js
   One page: Portrait · Name · Saju · Studio · FAQ · Privacy
   ------------------------------------------------------------
   1. CONFIG  ← brand, Gumroad links, tracking endpoint
   2. DATA    ← portraits, brushes, seals, grounds, tones, formats
   3. STATE
   4. HELPERS
   5. RENDERING (page pickers + studio)
   6. LIVE STAGE (portrait frame, calligraphy poster)
   7. EVENTS
   8. URL / VIEW ROUTER
   9. SAJU
   10. TRACK ORDER
   11. INIT
   ============================================================ */

/* ───────────── 1. CONFIG ─────────────
   바꿀 때는 이 블록만 고치면 된다.
   · Gumroad 상품 URL 을 넣으면 'Continue to payment' 가 그 상품으로 바로 연결된다.
     빈 문자열이면 "Ordering opens soon" 안내와 메일 링크가 나온다.
   · 추적 서버 주소도 여기 한 곳에 있다. */
const CONFIG = {
  brand: {
    name: 'SOO & SEAL',
    city: 'Seoul, Korea',
    since: '2026'
  },
  /* 문의는 메일 주소를 노출하지 않고 사이트 안 폼으로 받는다(2026-12-09).
     폼 → 자동화 서버(/api/inquiry) → 운영자 사서함 + 고객 이메일을 Reply-To 로. */
  contact: {
    endpoint: 'https://soo-and-seal-automation-production.up.railway.app/api/inquiry',
    page: 'https://hanaseo879-lang.github.io/soo-and-seal/#contact'
  },
  payment: {
    /* Gumroad 상품 + 버전(옵션) 직행 설정.
       · product  : 상품 주소. 뒤에 `?option=<버전 ID>&wanted=true` 를 붙이면
                    상품 소개 페이지를 건너뛰고 그 버전이 담긴 결제창(/checkout)이 바로 열린다.
       · versions : 사이트 패키지 id → Gumroad 버전 ID.
                    Gumroad 편집 화면의 버전별 'Share' 링크에 들어 있는 `?option=...` 값과 같다.
       · labels   : 결제창에 실제로 보이는 버전 이름 — 고객에게 같은 말로 안내한다.
       · case     : 폰케이스는 기종이 곧 버전이다(모두 $49).
       버전을 새로 만들거나 이름을 바꾸면 이 블록만 고치면 된다. */
    gumroad: {
      portrait: {
        product: 'https://hanaseo4.gumroad.com/l/soo-seal-portrait',
        /* 디지털은 배송 주소가 필요 없어 별도 상품으로 분리했다(2026-12-07). */
        digitalProduct: 'https://hanaseo4.gumroad.com/l/soo-seal-portrait-digital',
        versions: {
          print8:   'KUywAUEK1YUKc0Y9b2MjPg==',
          framed8:  'fmdbryU0dW7EFiiWBAoYww==',
          framed11: 'WLV35HM0Dr_EtSwTNPTXdQ=='
        },
        /* 무료 배송 구간이 아닌 나라용 — 같은 작품·형식에 추가 배송료가 붙은 버전(2026-12-09). */
        intlVersions: {
          print8:   'RaL3cW7H-YoPZtFTWWzdtA==',
          framed8:  'eZ1TZGQdMsyx8a5lyiJWww==',
          framed11: 'dQslwy9tUWhSXifOSEishQ=='
        },
        labels: {
          digital:  'Digital Portrait (300 dpi)',
          print8:   '8 x 10 Fine Art Print (Unframed)',
          framed8:  '8 x 10 Framed Print',
          framed11: '11 x 14 Framed Print'
        }
      },
      calligraphy: {
        product: 'https://hanaseo4.gumroad.com/l/soo-seal-calligraphy',
        digitalProduct: 'https://hanaseo4.gumroad.com/l/soo-seal-calligraphy-digital',
        versions: {
          print8:   'Bfjk1uFJ79O7HY6oG8dJ8g==',
          framed8:  'SYsJh27lmmReSMK4S6ffWg==',
          framed11: 'aojPZQGYuNnx-aXF82e8nA=='
        },
        intlVersions: {
          print8:   '0iTC4NOjrRM-tMjuVrwHZw==',
          framed8:  'RUHiNvGx5l8w3CZwixHUKA==',
          framed11: '0p8YcFDrQVR_k-VIghnXjg=='
        },
        labels: {
          digital:  'Digital Calligraphy (300 dpi)',
          print8:   '8 x 10 Fine Art Print (Unframed)',
          framed8:  '8 x 10 Framed Print',
          framed11: '11 x 14 Framed Print'
        }
      },
      saju: {
        product: 'https://hanaseo4.gumroad.com/l/soo-seal-saju',
        digitalProduct: 'https://hanaseo4.gumroad.com/l/soo-seal-saju-digital',
        versions: {
          framed11: 'ADPPZa23QnGv817O78F0zg=='
        },
        intlVersions: {
          framed11: 'kApYiekDHVE1H46g9vqC5Q=='
        },
        labels: {
          digital:  'Digital Saju Reading + Custom Hangul Print',
          framed11: 'Framed Saju & Name Keepsake (11×14)'
        },
        /* Gumroad 결제창의 입력 필드 이름. 이름이 정확히 같아야 주소로 미리 채워진다. */
        fields: {
          birth: 'Birth date & time (and gender)',
          name:  'Name for Hangul calligraphy'
        }
      },
      case: {
        product: 'https://hanaseo4.gumroad.com/l/soo-seal-phone-case',
        versions: {
          'iPhone 18 Pro Max': 'rVbdFvn4EU8mN9dnj03fHg==',
          'iPhone 18 Pro':     'y8Om1CPlmRhzvI8wCfl5kg==',
          'iPhone 17 Pro Max': 'j5FNgAR25GBunQvThIo7rw==',
          'iPhone 17 Pro':     'p1FANRHjpgERzlKXOLdOOw==',
          'iPhone 17 Air':     'oJiLxjak0J8eWbzjvWormg==',
          'iPhone 17':         'cQPr4MiAesbHofBj2SHnsg==',
          'iPhone 16 Pro Max': '191oHSrNBuUekPJ4LG_1ug==',
          'iPhone 16 Pro':     '9zUac2OTfExUJvgwFD6khw==',
          'iPhone 16':         '2DjIc6i6tUrmN4EUehkJWQ==',
          'iPhone 15 Pro Max': 'BrQgTivi8s8rURJFxyJ74g==',
          'iPhone 15 Pro':     '4KsrKLGMLn8Y22C8QkKOlQ==',
          'iPhone 15':         'pkkKWeJSEMX3dNYRsp5ZXw=='
        },
        intlVersions: {
          'iPhone 16 Pro Max': 'JIL_kwcOfCKqVnFqWF--5Q==',
          'iPhone 16 Pro':     'KPM1Elt4VNwhAizIuOCnRA==',
          'iPhone 16':         '0kRkUHMYsKXZDyjmzPxTWQ==',
          'iPhone 15 Pro Max': 'X2XUZDijBMU-A08QRloL_g==',
          'iPhone 15 Pro':     '5VwBDB2ZUDnsRZL2a2tOnA==',
          'iPhone 15':         'faFCT5mPoPRSpbcTaGUq7g==',
          'iPhone 18 Pro Max': '499fd7FOnwXQNaGpaSloRg==',
          'iPhone 18 Pro':     '57cV54cRXOhnu-iuhW_Scw==',
          'iPhone 17 Pro Max': '7EpxYgf_KjzGcnB-mVdF0A==',
          'iPhone 17 Pro':     'F8WrCe7gIc4CKiZm_JQQ5w==',
          'iPhone 17 Air':     'DQLj69zsx0Iv3wm3aTK_Rg==',
          'iPhone 17':         'Lfv0lZ6IZIJFmodgR0YAuw=='
        }
      }
    }
  },
  tracking: {
    endpoint: 'https://soo-and-seal-automation-production.up.railway.app/api/track'
  },
  /* 배송지 한 번 입력 + 국가별 추가 배송료 (2026-12-09)
     · 실물은 Review order 안에서 주소를 1번만 받고, 국가에 따라 배송료를 더한다.
     · 무료 구간이면 그대로, 아니면 'Other countries (+$X)' 버전으로 결제를 넘긴다.
     · 주소는 서버(/api/checkout-intent)에 ship_id 로 맡기고 URL 에는 ship_id 만 붙인다. */
  shipping: {
    endpoint: 'https://soo-and-seal-automation-production.up.railway.app/api/checkout-intent',
    /* 사주 액자는 Gumroad 국제판이 +$10 이라 다른 액자(+$15)와 따로 적는다 (2026-12-11 결제창 확인). */
    fees: { print8: 7, framed8: 10, framed11: 15, 'saju-framed11': 10, case: 5 },
    labels: { print8: '8 × 10 print', framed8: '8 × 10 framed', framed11: '11 × 14 framed', case: 'iPhone case' },
    blocked: ['KR', 'JP', 'SG'],
    caseBlocked: ['KR', 'JP', 'SG', 'HK', 'TW'],
    stateCountries: ['US', 'CA', 'AU'],
    storeKey: 'ssShipV1'
  }
};

/* 무료 배송 구간 — 미국·캐나다·영국·EU 27개국·EFTA·호주·뉴질랜드 */
const FREE_COUNTRIES = [
  ['US','United States'], ['CA','Canada'], ['GB','United Kingdom'],
  ['AT','Austria'], ['BE','Belgium'], ['BG','Bulgaria'], ['HR','Croatia'], ['CY','Cyprus'],
  ['CZ','Czechia'], ['DK','Denmark'], ['EE','Estonia'], ['FI','Finland'], ['FR','France'],
  ['DE','Germany'], ['GR','Greece'], ['HU','Hungary'], ['IE','Ireland'], ['IT','Italy'],
  ['LV','Latvia'], ['LT','Lithuania'], ['LU','Luxembourg'], ['MT','Malta'], ['NL','Netherlands'],
  ['PL','Poland'], ['PT','Portugal'], ['RO','Romania'], ['SK','Slovakia'], ['SI','Slovenia'],
  ['ES','Spain'], ['SE','Sweden'],
  ['CH','Switzerland'], ['NO','Norway'], ['IS','Iceland'], ['LI','Liechtenstein'],
  ['AU','Australia'], ['NZ','New Zealand']
];
/* 그 밖의 나라 — 추가 배송료가 붙는다(한국·일본·싱가포르는 선택 시 안내 후 결제 차단). */
const OTHER_COUNTRIES = (
  'AF Afghanistan|AX Åland Islands|AL Albania|DZ Algeria|AS American Samoa|AD Andorra|AO Angola|' +
  'AI Anguilla|AQ Antarctica|AG Antigua and Barbuda|AR Argentina|AM Armenia|AW Aruba|AZ Azerbaijan|' +
  'BS Bahamas|BH Bahrain|BD Bangladesh|BB Barbados|BY Belarus|BZ Belize|BJ Benin|BM Bermuda|BT Bhutan|' +
  'BO Bolivia|BQ Caribbean Netherlands|BA Bosnia and Herzegovina|BW Botswana|BV Bouvet Island|' +
  'IO British Indian Ocean Territory|VG British Virgin Islands|BN Brunei|BF Burkina Faso|BI Burundi|' +
  'CV Cabo Verde|KH Cambodia|CM Cameroon|KY Cayman Islands|CF Central African Republic|TD Chad|' +
  'CL Chile|CN China|CX Christmas Island|CC Cocos (Keeling) Islands|CO Colombia|KM Comoros|CG Congo|' +
  'CD Congo (DRC)|CK Cook Islands|CR Costa Rica|CI Côte d\'Ivoire|CU Cuba|CW Curaçao|DJ Djibouti|' +
  'DM Dominica|DO Dominican Republic|EC Ecuador|EG Egypt|SV El Salvador|GQ Equatorial Guinea|' +
  'ER Eritrea|SZ Eswatini|ET Ethiopia|FK Falkland Islands|FO Faroe Islands|FJ Fiji|GF French Guiana|' +
  'PF French Polynesia|TF French Southern Territories|GA Gabon|GM Gambia|GE Georgia|GH Ghana|' +
  'GI Gibraltar|GL Greenland|GD Grenada|GP Guadeloupe|GU Guam|GT Guatemala|GG Guernsey|GN Guinea|' +
  'GW Guinea-Bissau|GY Guyana|HT Haiti|HM Heard & McDonald Islands|HN Honduras|HK Hong Kong|' +
  'IN India|ID Indonesia|IR Iran|IQ Iraq|IM Isle of Man|IL Israel|JM Jamaica|JP Japan|JE Jersey|' +
  'JO Jordan|KZ Kazakhstan|KE Kenya|KI Kiribati|KP North Korea|KW Kuwait|KG Kyrgyzstan|LA Laos|' +
  'LB Lebanon|LS Lesotho|LR Liberia|LY Libya|MO Macao|MG Madagascar|MW Malawi|MY Malaysia|MV Maldives|' +
  'ML Mali|MH Marshall Islands|MQ Martinique|MR Mauritania|MU Mauritius|YT Mayotte|MX Mexico|' +
  'FM Micronesia|MD Moldova|MC Monaco|MN Mongolia|ME Montenegro|MS Montserrat|MA Morocco|MZ Mozambique|' +
  'MM Myanmar|NA Namibia|NR Nauru|NP Nepal|NC New Caledonia|NI Nicaragua|NE Niger|NG Nigeria|NU Niue|' +
  'NF Norfolk Island|MK North Macedonia|MP Northern Mariana Islands|OM Oman|PK Pakistan|PW Palau|' +
  'PS Palestine|PA Panama|PG Papua New Guinea|PY Paraguay|PE Peru|PH Philippines|PN Pitcairn Islands|' +
  'PR Puerto Rico|QA Qatar|RE Réunion|RU Russia|RW Rwanda|BL Saint Barthélemy|SH Saint Helena|' +
  'KN Saint Kitts and Nevis|LC Saint Lucia|MF Saint Martin|PM Saint Pierre and Miquelon|' +
  'VC Saint Vincent and the Grenadines|WS Samoa|SM San Marino|ST São Tomé and Príncipe|SA Saudi Arabia|' +
  'SN Senegal|RS Serbia|SC Seychelles|SL Sierra Leone|SX Sint Maarten|SB Solomon Islands|SO Somalia|' +
  'ZA South Africa|GS South Georgia|KR South Korea|SS South Sudan|LK Sri Lanka|SD Sudan|SR Suriname|' +
  'SJ Svalbard and Jan Mayen|SY Syria|TW Taiwan|TJ Tajikistan|TZ Tanzania|TH Thailand|TL Timor-Leste|' +
  'TG Togo|TK Tokelau|TO Tonga|TT Trinidad and Tobago|TN Tunisia|TR Turkey|TM Turkmenistan|' +
  'TC Turks and Caicos Islands|TV Tuvalu|UG Uganda|UA Ukraine|AE United Arab Emirates|' +
  'UM U.S. Minor Outlying Islands|UY Uruguay|UZ Uzbekistan|VU Vanuatu|VA Vatican City|VE Venezuela|' +
  'VN Vietnam|VI U.S. Virgin Islands|WF Wallis and Futuna|EH Western Sahara|YE Yemen|ZM Zambia|ZW Zimbabwe'
).split('|').map(row => [row.slice(0, 2), row.slice(3)]);
const FREE_CODES = new Set(FREE_COUNTRIES.map(c => c[0]));

/* 주/도 드롭박스 — US·CA·AU 에서만 */
const STATE_LISTS = {
  US: [['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],['CA','California'],
       ['CO','Colorado'],['CT','Connecticut'],['DE','Delaware'],['DC','District of Columbia'],
       ['FL','Florida'],['GA','Georgia'],['HI','Hawaii'],['ID','Idaho'],['IL','Illinois'],
       ['IN','Indiana'],['IA','Iowa'],['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],
       ['ME','Maine'],['MD','Maryland'],['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],
       ['MS','Mississippi'],['MO','Missouri'],['MT','Montana'],['NE','Nebraska'],['NV','Nevada'],
       ['NH','New Hampshire'],['NJ','New Jersey'],['NM','New Mexico'],['NY','New York'],
       ['NC','North Carolina'],['ND','North Dakota'],['OH','Ohio'],['OK','Oklahoma'],['OR','Oregon'],
       ['PA','Pennsylvania'],['RI','Rhode Island'],['SC','South Carolina'],['SD','South Dakota'],
       ['TN','Tennessee'],['TX','Texas'],['UT','Utah'],['VT','Vermont'],['VA','Virginia'],
       ['WA','Washington'],['WV','West Virginia'],['WI','Wisconsin'],['WY','Wyoming']],
  CA: [['AB','Alberta'],['BC','British Columbia'],['MB','Manitoba'],['NB','New Brunswick'],
       ['NL','Newfoundland and Labrador'],['NT','Northwest Territories'],['NS','Nova Scotia'],
       ['NU','Nunavut'],['ON','Ontario'],['PE','Prince Edward Island'],['QC','Quebec'],
       ['SK','Saskatchewan'],['YT','Yukon']],
  AU: [['ACT','Australian Capital Territory'],['NSW','New South Wales'],['NT','Northern Territory'],
       ['QLD','Queensland'],['SA','South Australia'],['TAS','Tasmania'],['VIC','Victoria'],
       ['WA','Western Australia']]
};

/* ───────────── 2. DATA ───────────── */
const CATS = [
  { id: 'all',    name: 'All' },
  { id: 'men',    name: 'Men' },
  { id: 'women',  name: 'Women' },
  { id: 'boys',   name: 'Boys' },
  { id: 'girls',  name: 'Girls' },
  { id: 'couple', name: 'Couple & family' },
  { id: 'dog',    name: 'Dogs' },
  { id: 'cat',    name: 'Cats' },
  { id: 'xmas',   name: 'Christmas' }
];

/* 초상화 목록 — 한 점은 기본 분류(cat) 하나를 갖고, 계절·기획 분류는 tags 로 더 붙는다.
   기본: Men 13 · Women 18 · Boys 8 · Girls 10 · Couple & family 4 · Dogs 13 · Cats 8 = 74
   기획: Christmas 3 (개는 Dogs, 여성은 Women, 고양이는 Cats 에서도 보인다) → All 77 */
const CHARACTERS = [
  { id:'king',              cat:'men',    name:'King',                ko:'왕',            art:'art-01-king',              alt:'King in a red dragon robe and royal hat', tone:'light' },
  { id:'artist-scholar',    cat:'men',    name:'Artist scholar',      ko:'묵화 선비',     art:'art-53-artist-scholar',    alt:'Scholar painting an orchid with an ink brush', tone:'light' },
  { id:'moonlight-brush-scholar', cat:'men', name:'Moonlight brush scholar', ko:'달밤 붓글씨 선비', art:'art-56-moonlight-brush-scholar', alt:'Scholar brushing calligraphy by lantern light at a moonlit window', tone:'dark' },
  { id:'guitar-scholar',    cat:'men',    name:'Guitar scholar',      ko:'기타 선비',     art:'art-55-guitar-scholar',    alt:'Scholar on a veranda playing a guitar', tone:'light' },
  { id:'cafe-king',         cat:'men',    name:'Cafe king',           ko:'카페 왕',       art:'art-44-cafe-king',         alt:'King holding a latte in a cafe', tone:'light' },
  { id:'night-market-king', cat:'men',    name:'Night market king',   ko:'야시장 왕',     art:'art-29-night-market-king', alt:'King eating at a night market', tone:'light' },
  { id:'moonlight-nobleman',cat:'men',    name:'Moonlight nobleman',  ko:'달밤 선비',     art:'art-67-moonlight-nobleman',alt:'Nobleman in a black gat and navy robe under the moon', tone:'dark' },
  { id:'grand-tiger-minister', cat:'men', name:'Grand tiger minister', ko:'백호 흉배 대감', art:'art-68-grand-tiger-minister', alt:'Minister in a red robe with a white tiger rank badge', tone:'dark' },
  { id:'smartphone-scholar',cat:'men',    name:'Smartphone scholar',  ko:'스마트폰 선비', art:'art-37-smartphone-scholar',alt:'Scholar looking at a smartphone', tone:'light' },
  { id:'subway-scholar',    cat:'men',    name:'Subway scholar',      ko:'지하철 선비',   art:'art-25-subway-scholar',    alt:'Scholar standing on the subway', tone:'light' },
  { id:'bike-scholar',      cat:'men',    name:'Bike scholar',        ko:'자전거 선비',   art:'art-30-bike-scholar',      alt:'Scholar riding a bicycle', tone:'light' },
  { id:'bamboo-scholar',    cat:'men',    name:'Bamboo scholar',      ko:'대나무 선비',   art:'art-42-bamboo-scholar',    alt:'Scholar standing among bamboo', tone:'light' },
  { id:'joyful-nobleman',   cat:'men',    name:'Joyful nobleman',     ko:'활짝 웃는 귀족', art:'art-87-joyful-nobleman',   alt:'Laughing nobleman in a black gat and crimson dragon robe with a jade bead necklace', tone:'light' },

  { id:'queen',             cat:'women',  name:'Queen',               ko:'중전',          art:'art-02-queen',             alt:'Queen in a red silk hanbok and royal headdress', tone:'light' },
  { id:'royal-phoenix-queen', cat:'women',name:'Royal phoenix queen', ko:'봉황 대례복 왕비', art:'art-64-royal-phoenix-queen', alt:'Empress in a red phoenix ceremonial robe with a gold crown', tone:'dark' },
  { id:'golden-scroll-empress', cat:'women', name:'Golden scroll empress', ko:'금박 대례복 왕비', art:'art-69-golden-scroll-empress', alt:'Empress in a red and gold ceremonial robe on a gold scroll ground', tone:'light' },
  { id:'emerald-queen',     cat:'women',  name:'Emerald queen',       ko:'비취 중전',     art:'art-39-emerald-queen',     alt:'Queen in an emerald silk hanbok', tone:'light' },
  { id:'emerald-court-queen', cat:'women',name:'Emerald court queen', ko:'초록 당의 왕비', art:'art-63-emerald-court-queen', alt:'Queen in an emerald and gold court robe', tone:'dark' },
  { id:'tech-royal-queen',  cat:'women',  name:'Tech royal queen',    ko:'스마트폰 중전', art:'art-58-tech-royal-queen',  alt:'Queen in a navy phoenix robe holding a smartphone', tone:'dark' },
  { id:'noble-lady',        cat:'women',  name:'Noble lady',          ko:'아씨',          art:'art-06-noble-lady',        alt:'Noble lady in a pale hanbok', tone:'light' },
  { id:'palace-rose-lady',  cat:'women',  name:'Palace rose lady',    ko:'궁궐 모란 아씨', art:'art-66-palace-rose-lady', alt:'Lady in a peony-patterned hanbok in a palace garden', tone:'dark' },
  { id:'ten-symbols-empress', cat:'women',name:'Ten-symbols empress', ko:'십장생도 왕비', art:'art-75-ten-symbols-empress', alt:'Queen before a ten-symbols folk painting screen', tone:'dark' },
  { id:'reading-queen',     cat:'women',  name:'Reading queen',       ko:'독서 중전',     art:'art-26-reading-queen',     alt:'Queen reading a book in a palace library', tone:'light' },
  { id:'royal-chef',        cat:'women',  name:'Royal chef',          ko:'수라간',        art:'art-28-royal-chef',        alt:'Royal kitchen chef with a brass bowl', tone:'light' },
  { id:'modern-hanbok',     cat:'women',  name:'Modern hanbok',       ko:'현대 한복',     art:'art-14-headset',           alt:'Woman in a modern hanbok portrait', tone:'light' },
  { id:'gamer-queen',       cat:'women',  name:'Gamer queen',         ko:'게이머 중전',   art:'art-31-gamer-queen',       alt:'Queen playing a game with a controller and headset', tone:'light' },
  { id:'subway-queen',      cat:'women',  name:'Subway queen',        ko:'지하철 중전',   art:'art-34-subway-queen',      alt:'Queen riding the subway', tone:'light' },
  { id:'selfie-princess',   cat:'women',  name:'Selfie princess',     ko:'셀카 옹주',     art:'art-43-selfie-princess',   alt:'Princess taking a selfie with a phone', tone:'light' },
  { id:'headset-princess',  cat:'women',  name:'Headset princess',    ko:'헤드셋 옹주',   art:'art-47-headset-princess',  alt:'Princess listening to music in headphones', tone:'light' },
  { id:'sunglasses-queen',  cat:'women',  name:'Sunglasses queen',    ko:'선글라스 중전', art:'art-45-sunglasses-queen',  alt:'Queen in sunglasses holding a fan', tone:'light' },
  { id:'sapphire-queen',    cat:'women',  name:'Sapphire queen',      ko:'사파이어 중전', art:'art-86-sapphire-queen',    alt:'Smiling queen in a sapphire-blue embroidered robe with jeweled hairpins', tone:'light' },

  { id:'royal-prince',      cat:'boys',   name:'Crown prince',        ko:'세자',          art:'art-child-prince',         alt:'Crown prince portrait', tone:'light' },
  { id:'young-crown-prince',cat:'boys',   name:'Young crown prince',  ko:'어린 세자',     art:'art-38-young-crown-prince',alt:'Young crown prince smiling', tone:'light' },
  { id:'crown-prince-horse',cat:'boys',   name:'Crown prince horse',  ko:'목마 세자',     art:'art-59-crown-prince-horse',alt:'Little prince in a blue dragon robe holding a wooden horse', tone:'light' },
  { id:'toy-horse-boy',     cat:'boys',   name:'Toy horse boy',       ko:'목마 도령',     art:'art-46-toy-horse-boy',     alt:'Boy holding a wooden toy horse', tone:'light' },
  { id:'young-scholar',     cat:'boys',   name:'Young scholar',       ko:'꼬마 선비',      art:'art-child-scholar',        alt:'Young scholar portrait', tone:'light' },
  { id:'modern-kid',        cat:'boys',   name:'Modern kid',          ko:'현대 아이',     art:'art-child-modern',         alt:'Kid in modern clothes, portrait', tone:'light' },
  { id:'doljanchi-boy',     cat:'boys',   name:'First birthday boy',  ko:'돌잡이 도령',   art:'art-49-doljanchi-boy',     alt:'Boy at his first birthday table', tone:'light' },
  { id:'rosy-prince',       cat:'boys',   name:'Rosy prince',         ko:'볼 빨간 꼬마 왕자', art:'art-91-rosy-prince',       alt:'Rosy-cheeked little prince laughing in a navy dragon robe and winged royal cap', tone:'light' },

  { id:'royal-princess',    cat:'girls',  name:'Royal princess',      ko:'옹주',          art:'art-child-princess',       alt:'Royal princess portrait', tone:'light' },
  { id:'lavender-blossom-princess', cat:'girls', name:'Lavender blossom princess', ko:'연보라 꽃 옹주', art:'art-65-lavender-blossom-princess', alt:'Girl in a lavender hanbok before a blossom palace', tone:'light' },
  { id:'folk-painting-princess', cat:'girls', name:'Folk painting princess', ko:'민화 색동 옹주', art:'art-71-folk-painting-princess', alt:'Girl in a striped saekdong hanbok, folk painting', tone:'light' },
  { id:'lucky-pouch-princess', cat:'girls', name:'Lucky pouch princess', ko:'복주머니 아기 옹주', art:'art-60-lucky-pouch-princess', alt:'Baby princess in a peach hanbok holding a lucky pouch', tone:'light' },
  { id:'blue-blossom-girl', cat:'girls',  name:'Blue blossom girl',   ko:'푸른 꽃 옹주',  art:'art-32-blue-blossom-girl', alt:'Girl in a pale blue hanbok', tone:'light' },
  { id:'lucky-pouch-girl',  cat:'girls',  name:'Lucky pouch girl',    ko:'복주머니 옹주', art:'art-33-lucky-pouch-girl',  alt:'Girl holding a lucky pouch', tone:'light' },
  { id:'plum-blossom-girl', cat:'girls',  name:'Plum blossom girl',   ko:'매화 옹주',     art:'art-40-plum-blossom-girl', alt:'Girl under plum blossoms', tone:'light' },
  { id:'flower-fan-girl',   cat:'girls',  name:'Flower fan girl',     ko:'부채 옹주',     art:'art-51-flower-fan-girl',   alt:'Girl in a lavender hanbok holding a flower fan', tone:'light' },
  { id:'doljanchi-girl',    cat:'girls',  name:'First birthday girl', ko:'돌잡이 옹주',   art:'art-50-doljanchi-girl',    alt:'Girl at her first birthday table', tone:'light' },
  { id:'freckled-princess', cat:'girls',  name:'Freckled princess',   ko:'주근깨 공주',    art:'art-88-freckled-princess', alt:'Freckled princess smiling in a peach silk hanbok before a peony screen', tone:'light' },

  { id:'royal-couple',      cat:'couple', name:'Royal couple',        ko:'왕실 부부',     art:'art-21-royal-couple',      alt:'Royal couple portrait', tone:'light' },
  { id:'grand-royal-couple',cat:'couple', name:'Grand royal couple',  ko:'대례복 왕실 부부', art:'art-57-grand-royal-couple', alt:'Royal couple in red and navy ceremonial robes', tone:'dark' },
  { id:'royal-family',      cat:'couple', name:'Royal family',        ko:'왕실 가족',     art:'art-22-royal-family',      alt:'Royal family portrait', tone:'light' },
  { id:'royal-siblings',    cat:'couple', name:'Royal siblings',      ko:'왕실 남매',     art:'art-36-royal-siblings',    alt:'Crown prince and princess together', tone:'light' },

  { id:'pet-dog',           cat:'dog',    name:'Royal pup',           ko:'곤룡포 반려견', art:'art-23-pet-dog',           alt:'Royal pup portrait', tone:'light' },
  { id:'royal-shiba-king',  cat:'dog',    name:'Royal shiba king',    ko:'곤룡포 시바',   art:'art-61-royal-shiba-king',  alt:'Shiba inu in a red dragon robe', tone:'light' },
  { id:'pet-shiba',         cat:'dog',    name:'Scholar shiba',       ko:'선비 시바',     art:'art-41-scholar-shiba',     alt:'Shiba inu in a scholar robe with a fan', tone:'light' },
  { id:'pet-retriever',     cat:'dog',    name:'Golden king',         ko:'골든 왕',       art:'art-27-golden-king',       alt:'Golden retriever in royal dragon robes', tone:'light' },
  { id:'haetae-folk-retriever', cat:'dog',name:'Haetae folk retriever', ko:'민화 해태 리트리버', art:'art-76-haetae-folk-retriever', alt:'Golden retriever in a folk painting with a haetae statue', tone:'light' },
  { id:'pine-moon-jindo',   cat:'dog',    name:'Pine & moon jindo',   ko:'민화 백구',     art:'art-77-pine-moon-jindo',   alt:'White jindo dog under a pine and red moon, folk painting', tone:'light' },
  { id:'folk-painting-corgi', cat:'dog',  name:'Folk painting corgi', ko:'민화 웰시코기', art:'art-70-folk-painting-corgi', alt:'Corgi in a folk painting with lotus flowers', tone:'light' },
  { id:'birthday-maltese',  cat:'dog',    name:'Birthday maltese',    ko:'돌상 말티즈',   art:'art-78-birthday-maltese',  alt:'Cream maltese in a rainbow hanbok beside a first birthday table', tone:'light' },
  { id:'birthday-retriever',cat:'dog',    name:'Birthday golden retriever', ko:'돌상 골든 리트리버', art:'art-79-birthday-retriever', alt:'Golden retriever in a blue royal robe behind a first birthday table', tone:'light' },
  { id:'birthday-shiba',    cat:'dog',    name:'Birthday shiba',      ko:'돌상 시바',     art:'art-80-saekdong-shiba',    alt:'Shiba inu in a striped saekdong collar beside a rice cake birthday table', tone:'light' },
  { id:'rice-cake-poodle',  cat:'dog',    name:'Rice cake poodle',    ko:'떡케이크 푸들', art:'art-81-rice-cake-poodle',  alt:'White poodle in a pink hanbok beside a rice cake tower with a candle', tone:'light' },
  { id:'lotus-lantern-corgi', cat:'dog',  name:'Lotus lantern corgi', ko:'연등 웰시코기', art:'art-82-lotus-lantern-corgi', alt:'Corgi in a floral collar under lotus lanterns with a rice cake', tone:'light' },
  { id:'smiling-samoyed',   cat:'dog',    name:'Smiling samoyed',     ko:'웃는 사모예드 왕', art:'art-89-smiling-samoyed',   alt:'Happy samoyed in a red dragon robe and gold crown before a mountain landscape', tone:'light' },

  { id:'pet-cat',           cat:'cat',    name:'Noble cat',           ko:'한복 반려묘',   art:'art-24-pet-cat',           alt:'Noble cat portrait', tone:'light' },
  { id:'pet-tabby',         cat:'cat',    name:'Royal tabby',         ko:'왕실 태비',     art:'art-35-royal-tabby',       alt:'Tabby cat in royal robes', tone:'light' },
  { id:'peony-cat',         cat:'cat',    name:'Peony cat',           ko:'모란 반려묘',   art:'art-48-peony-cat',         alt:'Fluffy cat in a pink peony hanbok', tone:'light' },
  { id:'blossom-noble-cat', cat:'cat',    name:'Blossom noble cat',   ko:'화관 반려묘',   art:'art-62-blossom-noble-cat', alt:'Fluffy cat in a blossom crown and pink hanbok', tone:'light' },
  { id:'plum-blossom-folk-cat', cat:'cat',name:'Plum blossom folk cat', ko:'매화 까치 민화묘', art:'art-72-plum-blossom-folk-cat', alt:'Black and white cat under blossoming plum branches with a magpie', tone:'light' },
  { id:'chaekgado-white-cat', cat:'cat',  name:'Chaekgado white cat', ko:'책가도 백묘',   art:'art-73-chaekgado-white-cat', alt:'White cat in a bookcase still life painting', tone:'light' },
  { id:'chaekgado-ginger-tabby', cat:'cat', name:'Chaekgado ginger tabby', ko:'책가도 치즈묘', art:'art-74-chaekgado-ginger-tabby', alt:'Ginger tabby cat in a bookcase still life painting', tone:'light' },
  { id:'curious-scottish-fold', cat:'cat', name:'Curious Scottish fold', ko:'갸웃한 스코티시 폴드', art:'art-90-curious-scottish-fold', alt:'Scottish fold cat tilting its head in a green dragon robe and black royal hat', tone:'light' },

  /* ── Christmas edition (2026-12-09) — 겨울 기획. 기본 분류(Dogs·Women·Cats)에서도 보인다. ── */
  { id:'xmas-dog',   cat:'dog',   tags:['xmas'], name:'Christmas shiba',  ko:'크리스마스 시바',    art:'art-83-xmas-dog',   alt:'Shiba inu in a red dragon robe and black royal hat with Santa trim beside a Christmas tree', tone:'dark' },
  { id:'xmas-queen', cat:'women', tags:['xmas'], name:'Christmas queen',  ko:'크리스마스 중전',    art:'art-84-xmas-queen', alt:'Queen in a red and gold phoenix robe with white fur trim beside a Christmas tree', tone:'dark' },
  { id:'xmas-cat',   cat:'cat',   tags:['xmas'], name:'Christmas cat',    ko:'크리스마스 고양이',  art:'art-85-xmas-cat',   alt:'Long-haired ginger cat in a red quilted robe with a pearl bow beside a Christmas tree', tone:'dark' }
];

const BRUSHES = [
  { id:'brush',        name:'Brush',        font:'var(--kbrush)' },
  { id:'dokdo',        name:'Dokdo',        font:'"East Sea Dokdo",cursive' },
  { id:'nanum-brush',  name:'Nanum Brush',  font:'"Nanum Brush Script",cursive' },
  { id:'yeon-sung',    name:'Yeon Sung',    font:'"Yeon Sung",serif' },
  { id:'gugi',         name:'Gugi',         font:'"Gugi",cursive' },
  { id:'pen',          name:'Pen',          font:'"Nanum Pen Script",cursive' },
  { id:'gaegu',        name:'Gaegu',        font:'"Gaegu",cursive' },
  { id:'song-myeong',  name:'Song Myung',   font:'"Song Myung",serif' },
  { id:'gowun',        name:'Gowun',        font:'var(--kgowun)' },
  { id:'classic',      name:'Classic',      font:'var(--kmyeongjo)' },
  { id:'serif',        name:'Serif',        font:'"Noto Serif KR",serif' },
  { id:'modern',       name:'Modern',       font:'var(--kblack)' }
];

const SEALS = [
  { id:'none',   name:'No seal',      ko:'없음' },
  { id:'dragon', name:'Dragon',       ko:'용' },
  { id:'lotus',  name:'Lotus',        ko:'연꽃' },
  { id:'plum',   name:'Plum blossom', ko:'매화' },
  { id:'bamboo', name:'Bamboo',       ko:'대나무' },
  { id:'crane',  name:'Crane',        ko:'학' },
  { id:'clouds', name:'Clouds',       ko:'구름' },
  { id:'taeguk', name:'Taeguk',       ko:'태극' },
  { id:'pine',   name:'Pine',         ko:'소나무' }
];

/* 배경 8종 — 달항아리(moonjar)는 제외한다. */
const BACKGROUNDS = [
  { id:'moonsumuk', name:'Moon & sumuk', img:'bg-moon-sumuk', tone:'light' },
  { id:'hanji',     name:'Hanji paper',  img:'bg-hanji',      tone:'light' },
  { id:'plum',      name:'Ink plum',     img:'bg-plum',       tone:'light' },
  { id:'palace',    name:'Palace',       img:'bg-palace',     tone:'light' },
  { id:'navy',      name:'Navy & gold',  img:'bg-navy',       tone:'dark'  },
  { id:'pine',      name:'Pine & crane', img:'bg-pine',       tone:'light' },
  { id:'bamboo',    name:'Bamboo',       img:'bg-bamboo',     tone:'light' },
  { id:'moon',      name:'Moonlight',    img:'bg-moon',       tone:'light' }
];

/* 색조 6종 — 미리보기·주문요약에 함께 적용된다. */
const TONES = [
  { id:'gold',   name:'Original gold', ko:'금빛 한지', img:'none', over:'', blend:'soft-light', op:0, dark:false },
  { id:'blue',   name:'Royal blue',    ko:'쪽빛',      img:'saturate(.88) contrast(1.04)', over:'linear-gradient(165deg,#4f86cf 0%,#1d3f7c 62%,#0d2246 100%)', blend:'color', op:.62, dark:false },
  { id:'pink',   name:'Blossom pink',  ko:'모란 핑크', img:'saturate(1.06) brightness(1.04)', over:'linear-gradient(165deg,#f6c3d3 0%,#de7c9b 62%,#a8476b 100%)', blend:'color', op:.55, dark:false },
  { id:'mint',   name:'Jade mint',     ko:'비취 민트', img:'saturate(.96) brightness(1.02)', over:'linear-gradient(165deg,#a9dfcd 0%,#4f9c86 62%,#1f5f52 100%)', blend:'color', op:.55, dark:false },
  { id:'coral',  name:'Coral sunset',  ko:'산호 노을', img:'saturate(1.08) brightness(1.03)', over:'linear-gradient(165deg,#ffc9a8 0%,#e9855c 58%,#b8452c 100%)', blend:'soft-light', op:.8, dark:false },
  { id:'indigo', name:'Midnight indigo', ko:'먹빛 인디고', img:'saturate(.72) brightness(.86) contrast(1.06)', over:'linear-gradient(165deg,#3d4a72 0%,#1c2340 60%,#070a16 100%)', blend:'color', op:.72, dark:true }
];

/* 초상화 배경 4종 — 인물 뒤 바탕. */
const PORTRAIT_BGS = [
  { id:'hanji',  name:'Warm hanji',  ko:'한지',     sw:'linear-gradient(160deg,#f4e8cb,#e3cf9f)' },
  { id:'palace', name:'Palace gold', ko:'궁궐 금빛', sw:'linear-gradient(160deg,#e8c983,#9a6726)' },
  { id:'sumuk',  name:'Sumuk plum',  ko:'수묵 매화', sw:'linear-gradient(160deg,#e9e4d8,#767a72)' },
  { id:'indigo', name:'Midnight',    ko:'달빛 남색', sw:'linear-gradient(160deg,#33426e,#0b1122)' }
];

/* 형식 4종 — 초상화와 이름 모두 같은 구성·가격을 쓴다. */
const FORMATS = [
  { id:'digital',  name:'Digital 300 dpi',      price:39, desc:'300 dpi print-ready file, 4:5 and 2:3 crops', tag:'',
    delivery:'High-resolution files by email within 24 hours.', ship:'Digital delivery · included' },
  { id:'print8',   name:'8 × 10 fine art print', price:59, desc:'Archival matte museum paper, unframed. Free shipping to the US, Canada, the UK, the EU, Australia & NZ; other countries add a fee', tag:'',
    delivery:'Printed on archival matte paper in 3–5 business days, then tracked shipping (free to the US, Canada, the UK, the EU, Australia & NZ; other countries add a fee; 5–10 days worldwide). Orders placed now arrive in early January — a gift for the new year.', ship:'Free to US · CA · UK · EU · AU · NZ' },
  { id:'framed8',  name:'8 × 10 framed',         price:79, desc:'Walnut or black solid wood frame, ready to hang. Free shipping to the US, Canada, the UK, the EU, Australia & NZ; other countries add a fee', tag:'',
    delivery:'Printed, framed and checked in 3–5 business days, then tracked shipping (free to the US, Canada, the UK, the EU, Australia & NZ; other countries add a fee; 5–10 days worldwide). Orders placed now arrive in early January — a gift for the new year.', ship:'Free to US · CA · UK · EU · AU · NZ' },
  { id:'framed11', name:'11 × 14 framed',        price:99, desc:'Walnut or black gallery frame, ready to hang. Free shipping to the US, Canada, the UK, the EU, Australia & NZ; other countries add a fee', tag:'Most gifted',
    delivery:'Printed, framed and checked in 3–5 business days, then tracked shipping (free to the US, Canada, the UK, the EU, Australia & NZ; other countries add a fee; 5–10 days worldwide). Orders placed now arrive in early January — a gift for the new year.', ship:'Free to US · CA · UK · EU · AU · NZ' },
  { id:'case',     name:'iPhone Tough Case',     price:49, desc:'Dual-layer glossy/matte protective case. Free shipping to the US, Canada, the UK, the EU, Australia & NZ; other countries add a fee · Select your iPhone model below', tag:'',
    delivery:'Printed and sealed in 3–5 business days, then tracked shipping (free to the US, Canada, the UK, the EU, Australia & NZ; other countries add a fee; 5–10 days worldwide). Orders placed now arrive in early January — a gift for the new year.', ship:'Free to US · CA · UK · EU · AU · NZ' }
];
/* 사주 형식 2종 — 초상화·캘리와 같은 Review order 동선을 타지만 가격과 국제판 금액이 다르다. */
const SAJU_FORMATS = [
  { id:'digital',  name:'Digital Saju Reading + Custom Hangul Print', price:19,
    desc:'Your four pillars, element balance and a personal reading, with your name set in Hangul as a print-ready file.',
    delivery:'The reading and your Hangul name arrive as print-ready files by email within 24 hours.',
    ship:'Digital delivery · included' },
  { id:'framed11', name:'Framed Saju & Name Keepsake', price:69,
    desc:'Your reading, your name in Hangul and a hand-finished seal, framed in walnut and shipped to you.',
    delivery:'Printed, framed and checked in 3–5 business days, then tracked shipping (free to the US, Canada, the UK, the EU, Australia & NZ; other countries add a fee; 5–10 days worldwide). Orders placed now arrive in early January — a gift for the new year.',
    ship:'11 × 14 framed · free to US · CA · UK · EU · AU · NZ' }
];
const PACKAGES = { portrait: FORMATS, calligraphy: FORMATS, saju: SAJU_FORMATS };
const CASE_MODELS = ['iPhone 18 Pro Max','iPhone 18 Pro','iPhone 17 Pro Max','iPhone 17 Pro','iPhone 17 Air','iPhone 17','iPhone 16 Pro Max','iPhone 16 Pro','iPhone 16','iPhone 15 Pro Max','iPhone 15 Pro','iPhone 15'];

const SIZES = [ { id:'sm', name:'Small', k:.8 }, { id:'md', name:'Medium', k:1 }, { id:'lg', name:'Large', k:1.25 } ];
/* 이름 글씨색 — auto 는 지금처럼 그림 밝기를 보고 먹/크림을 자동으로 고른다. */
const NAME_COLORS = [
  { id:'auto',  name:'Auto',      ko:'자동',   css:'', short:'Auto' },
  { id:'ink',   name:'Ink',       ko:'먹색',   css:'#171310', short:'Ink' },
  { id:'cream', name:'Cream',     ko:'크림',   css:'#f8f4ec', short:'Cream' },
  { id:'gold',  name:'Gold',      ko:'금색',   css:'#c9a24d', short:'Gold' },
  { id:'seal',  name:'Seal red',  ko:'인장 적', css:'#9e2a2b', short:'Red' }
];
const PLACEMENTS = {
  portrait:    [ { id:'tr', name:'Top right' }, { id:'tl', name:'Top left' } ],
  calligraphy: [ { id:'center', name:'Centred' }, { id:'corner', name:'Corner block' } ]
};
const STAGES = [
  { id:'paid',       en:'Order received',    ko:'결제 접수',        note:'Your order is in and in our queue.' },
  { id:'proof',      en:'In the atelier',        ko:'시안 제작·검수 중', note:'We are finishing your artwork and checking it before printing.' },
  { id:'production', en:'In production',     ko:'Printful 제작 중',  note:'Quality checked — printing and framing with our partner.' },
  { id:'shipped',    en:'On the way',        ko:'배송 중',          note:'Packed and handed to the carrier.' },
  { id:'delivered',  en:'Delivered',         ko:'배송 완료',        note:'Delivered to the address on your order.' }
];

/* ───────────── English → Hangul ───────────── */
const NAME_DICT = {
  aaron:'에런', abby:'애비', abel:'아벨', abigail:'애비게일', abraham:'에이브러햄', ada:'에이다', adam:'애덤', addison:'애디슨',
  adelaide:'애덜레이드', adele:'아델', adeline:'애덜린', adrian:'에이드리언', adriana:'아드리아나', agnes:'애그니스',
  agustin:'아구스틴', ahmed:'아흐메드', aiden:'에이든', aiko:'아이코', aileen:'에일린', aisha:'아이샤', akira:'아키라', alan:'앨런',
  alana:'앨러나', albert:'앨버트', alberto:'알베르토', alec:'앨릭', alejandro:'알레한드로', alex:'알렉스', alexa:'알렉사',
  alexander:'알렉산더', alexandra:'알렉산드라', alexia:'알렉시아', alexis:'알렉시스', alfie:'앨피', alfred:'앨프레드', alice:'앨리스',
  alicia:'얼리샤', alina:'알리나', alison:'앨리슨', allan:'앨런', allen:'앨런', allie:'앨리', allison:'앨리슨', alma:'알마',
  alyssa:'알리사', amanda:'어맨다', amara:'아마라', amaya:'아마야', amber:'앰버', amelia:'아멜리아', amina:'아미나', amos:'에이모스',
  amy:'에이미', ana:'아나', anastasia:'아나스타샤', anders:'안데르스', andre:'앙드레', andrea:'안드레아', andres:'안드레스',
  andrew:'앤드루', angela:'앤절라', angelica:'앤젤리카', angelina:'앤절리나', angelo:'안젤로', angus:'앵거스', anika:'아니카',
  anita:'아니타', ann:'앤', anna:'안나', annabel:'애너벨', annabelle:'애너벨', anne:'앤', annie:'애니', annika:'아니카',
  anthony:'앤서니', anton:'안톤', antonia:'안토니아', antonio:'안토니오', anya:'안야', april:'에이프릴', archie:'아치',
  aria:'아리아', ariana:'아리아나', ariel:'에리얼', armando:'아르만도', arnold:'아널드', arthur:'아서', asher:'애셔',
  ashley:'애슐리', ashton:'애슈턴', astrid:'아스트리드', athena:'아테나', aubrey:'오브리', audrey:'오드리', august:'어거스트',
  aurora:'오로라', austin:'오스틴', autumn:'오텀', ava:'에이바', avery:'에이버리', axel:'악셀', bailey:'베일리', barbara:'바버라',
  barry:'배리', beatrice:'비어트리스', becky:'베키', bella:'벨라', belle:'벨', ben:'벤', benjamin:'벤저민', bennett:'베넷',
  bentley:'벤틀리', bernard:'버나드', beth:'베스', betsy:'벳시', betty:'베티', beverly:'베벌리', bianca:'비앙카', bill:'빌',
  billy:'빌리', bjorn:'비에른', blair:'블레어', blake:'블레이크', bob:'밥', bobby:'바비', bonnie:'보니', brad:'브래드',
  bradley:'브래들리', brady:'브레이디', brandon:'브랜던', brendan:'브렌던', brennan:'브레넌', brent:'브렌트', brett:'브렛',
  brian:'브라이언', bridget:'브리짓', brittany:'브리트니', brooke:'브룩', brooklyn:'브루클린', brooks:'브룩스', bruce:'브루스',
  bruno:'브루노', bryan:'브라이언', bryce:'브라이스', burt:'버트', byron:'바이런', cade:'케이드', caitlin:'케이틀린', caleb:'케일럽',
  callie:'캘리', callum:'캘럼', calvin:'캘빈', camden:'캠든', cameron:'캐머런', camila:'카밀라', camille:'카미유', cara:'카라',
  carl:'칼', carla:'칼라', carlos:'카를로스', carmen:'카르멘', caroline:'캐럴라인', carson:'카슨', carter:'카터',
  cassandra:'커샌드라', cassidy:'캐시디', catherine:'캐서린', cathy:'캐시', cecilia:'세실리아', cedric:'세드릭',
  celeste:'셀레스트', celine:'셀린', cesar:'세사르', chad:'채드', chandler:'챈들러', charles:'찰스', charlie:'찰리',
  charlotte:'샬럿', cheryl:'셰릴', chloe:'클로이', chris:'크리스', christian:'크리스천', christina:'크리스티나',
  christine:'크리스틴', christopher:'크리스토퍼', cian:'키안', cindy:'신디', claire:'클레어', clara:'클라라', clark:'클라크',
  claudia:'클라우디아', claus:'클라우스', clayton:'클레이턴', cleo:'클레오', cody:'코디', cole:'콜', colin:'콜린', colton:'콜턴',
  connor:'코너', cooper:'쿠퍼', cora:'코라', corey:'코리', courtney:'코트니', craig:'크레이그', crystal:'크리스털',
  curtis:'커티스', cynthia:'신시아', daisy:'데이지', damian:'데이미언', damien:'데이미언', damon:'데이먼', dan:'댄', dane:'데인',
  daniel:'대니얼', daniela:'다니엘라', danielle:'대니엘', danny:'대니', daphne:'대프니', darren:'대런', dave:'데이브',
  david:'데이비드', dean:'딘', deborah:'데버라', debra:'데브러', declan:'데클런', delilah:'델라일라', denise:'드니즈',
  derek:'데릭', diana:'다이애나', diego:'디에고', dmitri:'드미트리', dominic:'도미닉', donald:'도널드', donna:'도나', dora:'도라',
  doris:'도리스', dorothy:'도러시', douglas:'더글러스', duncan:'던컨', dylan:'딜런', easton:'이스턴', eddie:'에디', eden:'에덴',
  edgar:'에드거', edith:'이디스', edmund:'에드먼드', eduardo:'에두아르도', edward:'에드워드', edwin:'에드윈', elena:'엘레나',
  eli:'일라이', elias:'일라이어스', elijah:'일라이자', eliza:'엘라이자', elizabeth:'엘리자베스', ella:'엘라', elle:'엘', ellen:'엘런',
  ellie:'엘리', elliot:'엘리엇', elodie:'엘로디', eloise:'엘로이즈', elsa:'엘사', elton:'엘턴', elvis:'엘비스', emerson:'에머슨',
  emery:'에머리', emil:'에밀', emilia:'에밀리아', emiliano:'에밀리아노', emilie:'에밀리', emily:'에밀리', emma:'엠마',
  emmett:'에밋', emre:'엠레', enrique:'엔리케', eric:'에릭', erica:'에리카', erik:'에릭', erin:'에린', ernest:'어니스트',
  ernie:'어니', esme:'에스미', estelle:'에스텔', esther:'에스더', ethan:'이선', eugene:'유진', eva:'에바', evan:'에번',
  eve:'이브', evelyn:'에벌린', ezra:'에즈라', fabian:'파비안', faith:'페이스', fatima:'파티마', faye:'페이', felipe:'펠리페',
  felix:'펠릭스', fernando:'페르난도', finn:'핀', fiona:'피오나', flora:'플로라', florence:'플로런스', flynn:'플린',
  forrest:'포리스트', frances:'프랜시스', francesca:'프란체스카', francis:'프랜시스', francisco:'프란시스코', frank:'프랭크',
  frankie:'프랭키', franklin:'프랭클린', fred:'프레드', freddie:'프레디', frederick:'프레더릭', freja:'프레이아', freya:'프레이야',
  gabby:'개비', gabriel:'게이브리얼', gabriela:'가브리엘라', gabrielle:'가브리엘', gail:'게일', gavin:'개빈', gemma:'젬마',
  genevieve:'제너비브', george:'조지', georgia:'조지아', georgina:'조지나', gerald:'제럴드', gerard:'제라드', gillian:'길리언',
  gina:'지나', giovanni:'조반니', giselle:'지젤', glenn:'글렌', gloria:'글로리아', gordon:'고든', grace:'그레이스',
  graham:'그레이엄', grant:'그랜트', grayson:'그레이슨', greg:'그레그', gregory:'그레고리', greta:'그레타', greyson:'그레이슨',
  gustavo:'구스타보', guy:'가이', gwen:'그웬', gwendolyn:'그웬덜린', hadley:'해들리', hailey:'헤일리', hamish:'해미시',
  hana:'하나', hank:'행크', hannah:'한나', hans:'한스', harin:'하린', harold:'해럴드', harper:'하퍼', harriet:'해리엇',
  harrison:'해리슨', harry:'해리', haruto:'하루토', harvey:'하비', hayden:'헤이든', hazel:'헤이즐', heather:'헤더',
  hector:'헥터', heidi:'하이디', helen:'헬렌', helena:'헬레나', henry:'헨리', herbert:'허버트', hilary:'힐러리', hiro:'히로',
  holly:'홀리', hope:'호프', hudson:'허드슨', hugh:'휴', hugo:'휴고', hunter:'헌터', ian:'이언', imogen:'이모전', ines:'이네스',
  ingrid:'잉그리드', irene:'아이린', irina:'이리나', iris:'아이리스', isaac:'아이작', isabel:'이저벨', isabella:'이저벨라',
  isabelle:'이자벨', isaiah:'이사야', isla:'아일라', ivan:'이반', ivy:'아이비', jace:'제이스', jack:'잭', jackson:'잭슨',
  jacob:'제이컵', jacqueline:'재클린', jada:'제이다', jade:'제이드', jake:'제이크', jamal:'자말', james:'제임스', jamie:'제이미',
  jane:'제인', janet:'재닛', janice:'재니스', jared:'재러드', jasmine:'재스민', jason:'제이슨', jasper:'재스퍼', javier:'하비에르',
  jay:'제이', jayden:'제이든', jean:'진', jeanne:'잔', jeff:'제프', jeffrey:'제프리', jenna:'제나', jennifer:'제니퍼',
  jenny:'제니', jeremiah:'제레미아', jeremy:'제러미', jerome:'제롬', jerry:'제리', jesse:'제시', jessica:'제시카',
  jessie:'제시', jesus:'헤수스', jiho:'지호', jill:'질', jillian:'질리언', jim:'짐', jisoo:'지수', joan:'조앤',
  joanna:'조애나', joanne:'조앤', joao:'주앙', joaquin:'호아킨', jocelyn:'조슬린', jodie:'조디', joe:'조', joel:'조엘',
  joey:'조이', johan:'요한', john:'존', johnathan:'조너선', johnny:'조니', jolene:'졸린', jonah:'요나', jonas:'요나스',
  jonathan:'조너선', jordan:'조던', jorge:'호르헤', jose:'호세', joseph:'조지프', josephine:'조지핀', josh:'조시',
  joshua:'조슈아', josiah:'조사이어', josie:'조지', joy:'조이', joyce:'조이스', juan:'후안', juana:'후아나', jude:'주드',
  judith:'주디스', judy:'주디', julia:'줄리아', julian:'줄리언', juliana:'줄리아나', julie:'줄리', juliet:'줄리엣',
  juliette:'줄리엣', julio:'훌리오', julius:'율리우스', june:'준', justin:'저스틴', kaden:'케이든', kai:'카이', kaitlyn:'케이틀린',
  kane:'케인', kara:'카라', karen:'캐런', karl:'칼', kate:'케이트', katherine:'캐서린', kathleen:'캐슬린', kathryn:'캐서린',
  kathy:'캐시', katie:'케이티', katrina:'카트리나', katya:'카티야', kayla:'케일라', kaylee:'케일리', keira:'키라', keith:'키스',
  kelly:'켈리', kelsey:'켈시', ken:'켄', kendall:'켄들', kendra:'켄드라', kendrick:'켄드릭', kenneth:'케네스', kenny:'케니',
  kent:'켄트', kevin:'케빈', khloe:'클로이', kieran:'키런', kim:'킴', kimberly:'킴벌리', kingston:'킹스턴', kirk:'커크',
  kirsten:'커스틴', knox:'녹스', kobe:'코비', koen:'코언', kristen:'크리스틴', kristina:'크리스티나', kurt:'커트', kwame:'콰메',
  kyle:'카일', kyler:'카일러', kylie:'카일리', lacey:'레이시', lana:'라나', lance:'랜스', landon:'랜던', lara:'라라',
  lars:'라스', laura:'로라', laurel:'로럴', lauren:'로런', laurie:'로리', lawrence:'로런스', layla:'레일라', leah:'레아',
  leandro:'레안드로', lee:'리', leila:'레일라', leilani:'레일라니', lena:'레나', leo:'리오', leon:'레온', leona:'리오나',
  leonard:'레너드', leonardo:'레오나르도', leslie:'레슬리', levi:'리바이', lewis:'루이스', liam:'리암', libby:'리비', lila:'라일라',
  lillian:'릴리언', lilly:'릴리', lily:'릴리', lina:'리나', lincoln:'링컨', linda:'린다', lindsay:'린지', lionel:'라이오넬',
  lisa:'리사', liz:'리즈', liza:'라이자', lloyd:'로이드', logan:'로건', lola:'롤라', lorenzo:'로렌초', lori:'로리', louis:'루이',
  louise:'루이즈', luca:'루카', lucas:'루카스', lucia:'루시아', luciano:'루차노', lucille:'루실', lucy:'루시', luis:'루이스',
  luka:'루카', lukas:'루카스', luke:'루크', luna:'루나', lydia:'리디아', lynn:'린', mabel:'메이블', mackenzie:'매켄지',
  macy:'메이시', maddie:'매디', madeleine:'매들린', madeline:'매들린', madelyn:'매들린', madison:'매디슨', maggie:'매기',
  maikel:'마이클', malcolm:'맬컴', manuel:'마누엘', marc:'마르크', marco:'마르코', marcus:'마커스', margaret:'마거릿',
  maria:'마리아', marie:'마리', marilyn:'매릴린', marina:'마리나', mario:'마리오', mark:'마크', martha:'마사', martin:'마틴',
  martina:'마르티나', marvin:'마빈', mary:'메리', mason:'메이슨', mateo:'마테오', mateus:'마테우스', matilda:'마틸다', matt:'매트',
  matteo:'마테오', matteus:'마테우스', matthew:'매슈', maurice:'모리스', maverick:'매버릭', max:'맥스', maximilian:'막시밀리안',
  may:'메이', maya:'마야', megan:'메건', mehmet:'메흐메트', mei:'메이', melania:'멜라니아', melanie:'멜러니', melinda:'멀린다',
  melissa:'멜리사', melody:'멜로디', melvin:'멜빈', mercedes:'메르세데스', meredith:'메러디스', mette:'메테', mia:'미아',
  micah:'마이카', michael:'마이클', micheal:'마이클', michelle:'미셸', mick:'믹', mickael:'마이클', mickey:'미키',
  mickle:'마이클', micle:'마이클', miguel:'미겔', mikael:'미카엘', mike:'마이크', mikel:'마이클', mikey:'미키', mikle:'마이클',
  miles:'마일스', milo:'마일로', mina:'미나', minho:'민호', minjun:'민준', miranda:'미란다', miriam:'미리엄', mitchell:'미첼',
  mohamed:'모하메드', molly:'몰리', mona:'모나', monica:'모니카', monique:'모니크', morgan:'모건', muhammad:'무함마드',
  mykel:'마이클', myles:'마일스', nadia:'나디아', nancy:'낸시', naomi:'나오미', natalia:'나탈리아', natalie:'내털리',
  natasha:'나타샤', nate:'네이트', nathan:'네이선', neil:'닐', nelson:'넬슨', niamh:'니브', nicholas:'니컬러스', nick:'닉',
  nicola:'니콜라', nicolas:'니콜라스', nicole:'니콜', nigel:'나이절', nikhil:'니킬', nils:'닐스', nina:'니나', noa:'노아',
  noah:'노아', nolan:'놀란', nora:'노라', norman:'노먼', olaf:'올라프', olga:'올가', oliver:'올리버', olivia:'올리비아',
  omar:'오마르', orlando:'올랜도', oscar:'오스카', otto:'오토', owen:'오언', pablo:'파블로', paige:'페이지', pamela:'패멀라',
  parker:'파커', patricia:'패트리샤', patrick:'패트릭', paula:'파울라', pedro:'페드로', peggy:'페기', penelope:'퍼넬러피',
  penny:'페니', perry:'페리', peter:'피터', phoebe:'피비', pierre:'피에르', pieter:'피터', poppy:'포피', priya:'프리야',
  quentin:'쿠엔틴', quinn:'퀸', rachel:'레이철', rafael:'라파엘', ralph:'랠프', ramon:'라몬', randy:'랜디', raquel:'라켈',
  ravi:'라비', raymond:'레이먼드', rebecca:'리베카', reid:'리드', ren:'렌', renee:'르네', rex:'렉스', ricardo:'리카르도',
  richard:'리처드', richie:'리치', rick:'릭', ricky:'리키', riku:'리쿠', riley:'라일리', rita:'리타', robert:'로버트',
  roberto:'로베르토', robin:'로빈', rodney:'로드니', roger:'로저', roman:'로먼', romy:'로미', ronald:'로널드', ronan:'로넌',
  rory:'로리', rose:'로즈', ross:'로스', rowan:'로언', roxanne:'록샌', roy:'로이', ruben:'루벤', ruby:'루비', rudolf:'루돌프',
  rudy:'루디', russell:'러셀', ruth:'루스', ryan:'라이언', ryder:'라이더', sabrina:'사브리나', sakura:'사쿠라', sally:'샐리',
  sam:'샘', samantha:'서맨사', samuel:'새뮤얼', sandra:'샌드라', sandy:'샌디', santiago:'산티아고', saoirse:'서샤', sara:'세라',
  sarah:'세라', sasha:'사샤', savannah:'서배나', sawyer:'소여', scarlett:'스칼렛', scott:'스콧', seamus:'셰이머스', sean:'숀',
  sebastian:'세바스찬', selena:'셀레나', selina:'셀리나', seoyeon:'서연', serena:'세리나', sergio:'세르히오', seth:'세스',
  shane:'셰인', shannon:'섀넌', sharon:'섀런', shaun:'숀', sheila:'실라', shelby:'셸비', sherry:'셰리', shirley:'셜리',
  sidney:'시드니', sienna:'시에나', simon:'사이먼', siobhan:'시오반', sofia:'소피아', sonia:'소니아', sophia:'소피아',
  sophie:'소피', soren:'소렌', sota:'소타', stanley:'스탠리', stella:'스텔라', stephanie:'스테퍼니', stephen:'스티븐',
  steven:'스티븐', stewart:'스튜어트', sue:'수', susan:'수전', suzanne:'수전', sven:'스벤', sylvia:'실비아', tamara:'타마라',
  tammy:'태미', tanya:'타냐', tara:'타라', tasha:'타샤', tate:'테이트', taylor:'테일러', teresa:'테리사', terrence:'테런스',
  terry:'테리', theo:'테오', theodore:'시어도어', theresa:'테레사', thiago:'티아고', thomas:'토머스', tiffany:'티퍼니', tim:'팀',
  timothy:'티머시', tina:'티나', toby:'토비', todd:'토드', tom:'톰', tomas:'토마스', tommy:'토미', tony:'토니',
  tracey:'트레이시', tracy:'트레이시', travis:'트래비스', trent:'트렌트', trevor:'트레버', trisha:'트리샤', tristan:'트리스탄',
  troy:'트로이', tyler:'타일러', tyrone:'타이론', valentina:'발렌티나', valeria:'발레리아', valerie:'밸러리', vance:'밴스',
  vanessa:'버네사', vaughn:'본', vera:'베라', veronica:'베로니카', vicente:'비센테', vicki:'비키', vicky:'비키', victor:'빅터',
  victoria:'빅토리아', vince:'빈스', vincent:'빈센트', violet:'바이올렛', virginia:'버지니아', vivian:'비비언', wade:'웨이드',
  walter:'월터', wanda:'완다', warren:'워런', waylon:'웨일런', wayne:'웨인', wendy:'웬디', wesley:'웨슬리', whitney:'휘트니',
  will:'윌', william:'윌리엄', willie:'윌리', willow:'윌로', winston:'윈스턴', woody:'우디', wyatt:'와이엇', xander:'잰더',
  xavier:'자비에', ximena:'히메나', yara:'야라', yuki:'유키', yuna:'유나', yusuf:'유수프', yuto:'유토', yvonne:'이본',
  zachariah:'재커라이어', zachary:'재커리', zara:'자라', zeynep:'제이넵', zoe:'조이', zoey:'조이',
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
/* 어말 `-Cle` 에서 c·g 는 뒤가 l 이라 각각 /k/·/g/ (센 c·g 규칙과 무관). */
const SIMPLE_CONS = { b:'B', c:'K', d:'D', f:'F', g:'G', k:'K', l:'L', m:'M', n:'N',
  p:'P', r:'R', s:'S', t:'T', v:'V', z:'Z' };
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
  const s = word, n = s.length, out = [];
  let i = 0;
  const isV = ch => 'aeiou'.includes(ch);
  const at = k => s[k] || '';
  const magic = k => !!at(k + 1) && !isV(at(k + 1)) && at(k + 2) === 'e' && k + 2 === n - 1;
  /* `i`/`y` + 자음 + `le` 로 끝나는 철자(micle·bible·title·cycle) — /aɪ/ */
  const longBeforeCle = k => !!at(k + 1) && !isV(at(k + 1)) && at(k + 2) === 'l' && at(k + 3) === 'e' && k + 3 === n - 1;
  while (i < n) {
    const rest = s.slice(i), c = s[i];
    if (i === n - 1 && c === 'e' && n > 2) { i++; continue; }
    if (rest.startsWith('tch')) { out.push('CH'); i += 3; continue; }
    if (rest.startsWith('dge')) { out.push('J'); i += 3; continue; }
    if (rest.startsWith('sch')) { out.push('S', 'K'); i += 3; continue; }
    if (rest.startsWith('chr')) { out.push('K', 'R'); i += 3; continue; }
    if (rest.startsWith('sh')) { out.push('SH'); i += 2; continue; }
    if (rest.startsWith('ph')) { out.push('F'); i += 2; continue; }
    if (rest.startsWith('th')) { out.push(i === 0 ? 'T' : 'TH'); i += 2; continue; }
    if (rest.startsWith('ch')) { out.push('CH'); i += 2; continue; }
    if (rest.startsWith('wh')) { out.push('W'); i += 2; continue; }
    if (rest.startsWith('ck')) { out.push('K'); i += 2; continue; }
    if (rest.startsWith('nk')) { out.push('NG', 'K'); i += 2; continue; }
    if (rest.startsWith('ng')) { out.push('NG'); i += 2; continue; }
    if (rest.startsWith('qu')) { out.push('K', 'W'); i += 2; continue; }
    if (rest.startsWith('gh')) { if (!isV(at(i - 1))) out.push('G'); i += 2; continue; }
    if (rest.startsWith('kn') && i === 0) { out.push('N'); i += 2; continue; }
    if (rest.startsWith('wr') && i === 0) { out.push('R'); i += 2; continue; }
    if (rest.startsWith('mb') && i + 2 === n) { out.push('M'); i += 2; continue; }
    if (rest.startsWith('mn') && i + 2 === n) { out.push('M'); i += 2; continue; }
    /* 어말 `-Cle` — 자음 + 묵음 e 로 끝나는 l 은 받침이 아니라 '클'·'블'·'틀'
       (micle→마이클, bible→바이블, title→타이틀). 예전에는 믹르·빕르가 나왔다. */
    if (at(i + 1) === 'l' && at(i + 2) === 'e' && i + 2 === n - 1 && SIMPLE_CONS[c]) {
      out.push(SIMPLE_CONS[c], 'EU', 'L'); i += 3; continue;
    }
    if (rest.startsWith('eau')) { out.push('O'); i += 3; continue; }
    if (rest.startsWith('ee')) { out.push('EE'); i += 2; continue; }
    if (rest.startsWith('ea')) { out.push('EE'); i += 2; continue; }
    if (rest.startsWith('oo')) { out.push('OO'); i += 2; continue; }
    if (rest.startsWith('ou')) { out.push('A', 'OO'); i += 2; continue; }
    if (rest.startsWith('ow')) { out.push(...(i + 2 === n ? ['O'] : ['A', 'OO'])); i += 2; continue; }
    if (rest.startsWith('oi') || rest.startsWith('oy')) { out.push('O', 'I'); i += 2; continue; }
    if (rest.startsWith('aya')) { out.push('A', 'Y', 'A'); i += 3; continue; }
    if (rest.startsWith('ai') || rest.startsWith('ay')) { out.push('E', 'I'); i += 2; continue; }
    if (rest.startsWith('ei') || rest.startsWith('ey')) { out.push('E', 'I'); i += 2; continue; }
    if (rest.startsWith('au') || rest.startsWith('aw')) { out.push('O'); i += 2; continue; }
    if (rest.startsWith('oa') && i + 2 < n) { out.push('O'); i += 2; continue; }
    if (rest.startsWith('ue')) { out.push('OO'); i += 2; continue; }
    if (rest.startsWith('ui')) { out.push('OO'); i += 2; continue; }
    if (rest.startsWith('ie')) { out.push('EE'); i += 2; continue; }
    if (rest.startsWith('oe')) { out.push('O'); i += 2; continue; }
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
      if (longBeforeCle(i)) { out.push('A', 'I'); i++; continue; }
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
      else if (longBeforeCle(i)) out.push('A', 'I');
      else out.push('I');
      i++; continue;
    }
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

/* ───────────── 3. STATE ───────────── */
const state = {
  tab: 'portrait',
  char: 'queen',
  cat: 'all',
  script: 'brush',
  seal: 'plum',
  bg: 'hanji',
  ctone: 'gold',
  pbg: 'hanji',
  nameColor: 'auto',
  name: 'Sophia',
  ko: '소피아',
  gift: '',
  from: '',
  isGift: false,
  pkg: { portrait: 'framed11', calligraphy: 'digital', saju: 'framed11' },
  caseModel: 'iPhone 16 Pro Max',
  nameSize: 'md',
  pvFrame: 'walnut',
  noName: false,
  place: { portrait: 'tr', calligraphy: 'center', saju: 'center' },
  photo: null,
  photoName: '',
  photoMeta: '',
  consent: false,
  giftTo: { on:false, name:'', email:'', addr:'', city:'', zip:'', country:'United States', hide:true }
};

/* ───────────── 4. HELPERS ───────────── */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(1));
const byId = id => CHARACTERS.find(c => c.id === id) || null;
const currentChar = () => byId(state.char) || CHARACTERS[0];
const currentBrush = () => BRUSHES.find(b => b.id === state.script) || BRUSHES[0];
const currentSeal = () => SEALS.find(s => s.id === state.seal) || SEALS[0];
const currentBg = () => BACKGROUNDS.find(b => b.id === state.bg) || BACKGROUNDS[0];
const currentTone = () => TONES.find(t => t.id === state.ctone) || TONES[0];
/* 이름 글씨 톤 — 이름이 얹히는 자리의 실제 밝기로 고른다.
   ART_LUM 은 assets/art 원본의 이름 자리(오른쪽 위 77~99% / 왼쪽 위 1~23%, 위 3~55%)를
   선형 휘도로 잰 평균값이다. 0.28보다 어두운 그림에만 크림 글씨, 그 밖에는 먹글씨 + 한지빛 광채. */
const ART_LUM = {
  'art-01-king':[0.64,0.54], 'art-02-queen':[0.54,0.47], 'art-03-general':[0.77,0.40],
  'art-04-kpop':[0.07,0.17], 'art-05-gisaeng':[0.59,0.19], 'art-06-noble-lady':[0.62,0.61],
  'art-07-blacksmith':[0.12,0.22], 'art-08-scholar':[0.85,0.48], 'art-09-physician':[0.86,0.28],
  'art-10-warrior':[0.15,0.24], 'art-11-smartphone':[0.49,0.35], 'art-12-beach-sunglasses':[0.31,0.50],
  'art-13-subway':[0.28,0.47], 'art-14-headset':[0.65,0.41], 'art-15-sportscar':[0.28,0.58],
  'art-16-skateboard':[0.85,0.85], 'art-17-coffee-laptop':[0.85,0.85], 'art-18-gaming':[0.85,0.85],
  'art-19-selfie-street':[0.85,0.85], 'art-20-bicycle':[0.85,0.85], 'art-21-royal-couple':[0.56,0.46],
  'art-22-royal-family':[0.54,0.46], 'art-23-pet-dog':[0.61,0.55], 'art-24-pet-cat':[0.60,0.52],
  'art-25-subway-scholar':[0.33,0.3], 'art-26-reading-queen':[0.29,0.47], 'art-27-golden-king':[0.44,0.35],
  'art-28-royal-chef':[0.33,0.25], 'art-29-night-market-king':[0.28,0.2], 'art-30-bike-scholar':[0.34,0.34],
  'art-31-gamer-queen':[0.3,0.22], 'art-32-blue-blossom-girl':[0.54,0.53], 'art-33-lucky-pouch-girl':[0.63,0.57],
  'art-34-subway-queen':[0.36,0.44], 'art-35-royal-tabby':[0.32,0.28], 'art-36-royal-siblings':[0.33,0.34],
  'art-37-smartphone-scholar':[0.42,0.38], 'art-38-young-crown-prince':[0.45,0.41], 'art-39-emerald-queen':[0.34,0.21],
  'art-40-plum-blossom-girl':[0.72,0.74], 'art-41-scholar-shiba':[0.62,0.64], 'art-42-bamboo-scholar':[0.6,0.59],
  'art-43-selfie-princess':[0.42,0.51], 'art-44-cafe-king':[0.3,0.4], 'art-45-sunglasses-queen':[0.47,0.48],
  'art-46-toy-horse-boy':[0.27,0.33], 'art-47-headset-princess':[0.46,0.47], 'art-48-peony-cat':[0.63,0.54],
  'art-49-doljanchi-boy':[0.47,0.44], 'art-50-doljanchi-girl':[0.46,0.37], 'art-51-flower-fan-girl':[0.59,0.43],
  'art-53-artist-scholar':[0.6,0.56], 'art-55-guitar-scholar':[0.34,0.24], 'art-child-modern':[0.54,0.51],
  'art-child-prince':[0.55,0.49], 'art-child-princess':[0.53,0.51], 'art-child-scholar':[0.54,0.44],
  'art-56-moonlight-brush-scholar':[0.1,0.18], 'art-57-grand-royal-couple':[0.18,0.17], 'art-58-tech-royal-queen':[0.15,0.17],
  'art-59-crown-prince-horse':[0.41,0.47], 'art-60-lucky-pouch-princess':[0.43,0.3], 'art-61-royal-shiba-king':[0.44,0.43],
  'art-62-blossom-noble-cat':[0.46,0.34], 'art-63-emerald-court-queen':[0.28,0.24], 'art-64-royal-phoenix-queen':[0.11,0.08],
  'art-65-lavender-blossom-princess':[0.22,0.35], 'art-66-palace-rose-lady':[0.1,0.2], 'art-67-moonlight-nobleman':[0.09,0.06],
  'art-68-grand-tiger-minister':[0.2,0.19], 'art-69-golden-scroll-empress':[0.32,0.28], 'art-70-folk-painting-corgi':[0.29,0.3],
  'art-71-folk-painting-princess':[0.29,0.28], 'art-72-plum-blossom-folk-cat':[0.43,0.26], 'art-73-chaekgado-white-cat':[0.32,0.24],
  'art-74-chaekgado-ginger-tabby':[0.37,0.34], 'art-75-ten-symbols-empress':[0.26,0.24], 'art-76-haetae-folk-retriever':[0.3,0.25],
  'art-77-pine-moon-jindo':[0.46,0.24],
  'art-78-birthday-maltese':[0.41,0.39], 'art-79-birthday-retriever':[0.4,0.34],
  'art-80-saekdong-shiba':[0.43,0.3], 'art-81-rice-cake-poodle':[0.31,0.33],
  'art-82-lotus-lantern-corgi':[0.39,0.35],
  'art-83-xmas-dog':[0.36,0.3], 'art-84-xmas-queen':[0.3,0.28], 'art-85-xmas-cat':[0.34,0.3],
  'art-86-sapphire-queen':[0.41,0.53], 'art-87-joyful-nobleman':[0.41,0.49], 'art-88-freckled-princess':[0.48,0.47],
  'art-89-smiling-samoyed':[0.43,0.43], 'art-90-curious-scottish-fold':[0.34,0.33], 'art-91-rosy-prince':[0.37,0.32],
};
const nameTone = (place) => {
  const m = ART_LUM[currentChar().art];
  const pl = place || state.place.portrait;
  let lum = m ? (pl === 'tl' ? m[1] : m[0]) : 0.55;
  /* 바탕(portrait background)·색조가 어둡게 덮으면 실제 밝기는 더 낮다 */
  lum *= ({ hanji: 1, palace: 0.96, sumuk: 0.82, indigo: 0.62 })[state.pbg] || 1;
  lum *= ({ gold: 1, blue: 0.82, pink: 1.08, mint: 1.02, coral: 0.96, indigo: 0.6 })[state.ctone] || 1;
  return lum < 0.28 ? 'light' : 'dark';
};
/* 캘리그라피 포스터 글씨 톤 — 바탕 그림(8종)이나 색조가 어둡우면 금빛 크림 글씨 */
const posterTone = () =>
  (currentBg().tone === 'dark' || currentTone().dark) ? 'dark' : 'light';
const currentPkg = () => PACKAGES[state.tab].find(p => p.id === state.pkg[state.tab]) || PACKAGES[state.tab][0];
const isChildCat = c => !!c && (c.cat === 'boys' || c.cat === 'girls');
const isChild = () => isChildCat(currentChar());
/* 요약·미리보기용 분류 이름 — Boys/Girls 는 Kids 하나로 묶어 보여 준다. */
const CAT_LABEL = { men:'Men', women:'Women', boys:'Kids', girls:'Kids', couple:'Couple & family', dog:'Dogs', cat:'Cats' };
const catLabel = id => CAT_LABEL[id] || ((CATS.find(c => c.id === id) || {}).name || 'Portrait');
const sizeK = () => (SIZES.find(s => s.id === state.nameSize) || SIZES[1]).k;
const currentNameColor = () => NAME_COLORS.find(c => c.id === state.nameColor) || NAME_COLORS[0];
/* 미리보기 요소에 붙일 이름 글씨색 속성 — auto 는 기존 휘도 판정(data-tone)을 그대로 쓴다. */
const ncolorAttr = () => ` data-ncolor="${state.nameColor || 'auto'}"`;
const sealSrc = id => `assets/img/seal-${id}.png`;
const charactersFor = cat => CHARACTERS.filter(c => cat === 'all' || c.cat === cat || (c.tags || []).includes(cat));
const countCat = cat => charactersFor(cat).length;

const el = {};
function grab() {
  ['stageMain','stageModal','reviewBtn','previewPrice','previewTag','previewNote','hangulOut','hangulOut2',
   'enName','enName2','nmName','nmHangul','pvName','pvHangul','giftMsg','giftMsg2','giftFrom','giftFrom2','giftCount','giftCount2',
   'photoInput','dropZone','uploadEmpty','uploadFilled','photoThumb','photoName','photoSize',
   'reviewModal','summaryList','modalTotal','modalDelivery','giftToggle','giftPanel','giftName','giftEmail',
   'giftModeBar','giftModeOff','reviewTitle','reviewPick','rvPhotoRow','rvPhotoState','rvPhotoBtn','rvCheckout',
   'rvCaseRow','rvCaseModel',
   'giftAddr','giftCity','giftZip','giftCountry','giftHide','payBtn','payNote',
   'rvShip','shipCountry','shipState','shipStateRow','shipStateText','shipStateTextRow',
   'shipName','shipAddr','shipCity','shipZip','shipPhone','shipNotice',
   'trackModal','trackForm','trackOrder','trackEmail','trackBtn','trackOut',
   'toast','siteHeader','pvPoster','pvPicked','namePicked','charIntro','stChips','pvChips',
   'pvStageMain','pvCharCount','pvCatCount'
  ].forEach(id => { el[id] = document.getElementById(id); });
}

/* ───────────── 5. RENDERING ───────────── */
function chipHTML(cat, count, pressed) {
  return `<button type="button" class="chip" data-filter="${cat.id}" aria-pressed="${pressed}">${esc(cat.name)}${cat.id === 'all' ? '' : ` <i class="n">${count}</i>`}</button>`;
}

function renderFilters() {
  /* 전체 분류 수 (Men 12 · Women 17 · Boys 7 · Girls 9 · Couple 4 · Dogs 12 · Cats 7 · Christmas 3) */
  if (el.pvChips) el.pvChips.innerHTML = CATS.map(c => chipHTML(c, countCat(c.id), state.cat === c.id)).join('');
  if (el.stChips) el.stChips.innerHTML = CATS.map(c => chipHTML(c, countCat(c.id), state.cat === c.id)).join('');
  if (el.pvCatCount) el.pvCatCount.textContent = `${CHARACTERS.length} portraits`;
  if (el.pvCharCount) el.pvCharCount.textContent = state.cat === 'all'
    ? `${CHARACTERS.length} in All`
    : `${countCat(state.cat)} in ${catLabel(state.cat)}`;
}

function stripHTML(c) {
  return `<button type="button" class="sty" data-char="${c.id}" data-cat="${c.cat}" aria-pressed="${c.id === state.char}">
    <img src="assets/thumbs/${c.art}.webp" alt="${esc(c.alt)}" width="480" height="600" loading="lazy" onerror="this.closest('.sty').classList.add('miss')">
    <span>${esc(c.name)}</span>
  </button>`;
}
function renderPortraitStrip() {
  const list = charactersFor(state.cat);
  $('#pvStrip').innerHTML = list.map(stripHTML).join('');
  syncRailArrows();
}

function gridHTML(c) {
  return `<button type="button" data-char="${c.id}" aria-pressed="${c.id === state.char}">
    <img src="assets/thumbs/${c.art}.webp" alt="${esc(c.alt)}" width="480" height="600" loading="lazy" onerror="this.closest('button').classList.add('miss')">
    <span><b>${esc(c.name)}</b>${esc(c.ko)}</span>
  </button>`;
}
function renderStudioGrid() {
  const list = charactersFor(state.cat);
  $('#stGrid').innerHTML = list.map(gridHTML).join('');
  const kids = charactersFor('boys').length + charactersFor('girls').length;
  const counts = [
    `${charactersFor('men').length} men`,
    `${charactersFor('women').length} women`,
    `${kids} kids`,
    `${charactersFor('couple').length} couples & families`,
    `${charactersFor('dog').length} dogs`,
    `${charactersFor('cat').length} cats`
  ].join(' · ');
  el.charIntro.textContent = state.cat === 'all'
    ? `All ${CHARACTERS.length} — ${counts}. Each is painted around your own face.`
    : `${list.length} in ${catLabel(state.cat)} — each is painted around your own face.`;
}

function fontHTML(b) {
  return `<button type="button" class="fnt" data-brush="${b.id}" aria-pressed="${b.id === state.script}">
    <span style="font-family:${b.font}">${esc(state.ko || '이름')}</span><em>${esc(b.name)}</em>
  </button>`;
}
function sealHTML(s) {
  if (s.id === 'none') return `<button type="button" class="fnt sealopt sealopt--none" data-seal="none" aria-pressed="${state.seal === 'none'}" title="No seal · 인장 없음">
    <span class="sealdemo sealdemo--none" aria-hidden="true">✕</span><em>No seal</em>
  </button>`;
  return `<button type="button" class="fnt sealopt" data-seal="${s.id}" aria-pressed="${s.id === state.seal}" title="${esc(s.name)} · ${esc(s.ko)}">
    <span class="sealdemo"><img src="${sealSrc(s.id)}" alt="" width="48" height="48" loading="lazy"></span><em>${esc(s.name)}</em>
  </button>`;
}
function bgHTML(b) {
  return `<button type="button" class="sty" data-bg="${b.id}" aria-pressed="${b.id === state.bg}">
    <img src="assets/bg/${b.img}.webp" alt="${esc(b.name)} ground" width="480" height="600" loading="lazy"><span>${esc(b.name)}</span>
  </button>`;
}
function renderPickers() {
  const fonts = BRUSHES.map(fontHTML).join('');
  const seals = SEALS.map(sealHTML).join('');
  const bgs = BACKGROUNDS.map(bgHTML).join('');
  $('#pvFonts').innerHTML = fonts;
  $('#stFonts').innerHTML = fonts;
  $('#pvSeals').innerHTML = seals;
  $('#stSeals').innerHTML = seals;
  const stPortraitSeals = document.getElementById('stPortraitSeals');
  if (stPortraitSeals) stPortraitSeals.innerHTML = seals;
  const pvPortraitSeals = document.getElementById('pvPortraitSeals');
  if (pvPortraitSeals) pvPortraitSeals.innerHTML = seals;
  $('#pvBgs').innerHTML = bgs;
  $('#stBgs').innerHTML = bgs;
}

function toneHTML(t) {
  return `<button type="button" class="tone" data-ctone="${t.id}" aria-pressed="${t.id === state.ctone}" title="${esc(t.name)} · ${esc(t.ko)}">
    <span class="sw" style="background:${t.sw || 'linear-gradient(140deg,#f2e2bd,#c79a56 60%,#8e6a30)'}"></span>
    <span class="tn">${esc(t.name)}</span>
  </button>`;
}
/* TONES 엔 swatch 가 없으므로 보기용으로 계산 */
function toneSwatch(t) {
  if (t.id === 'gold') return 'linear-gradient(140deg,#f2e2bd,#c79a56 60%,#8e6a30)';
  return t.over || '#ddd';
}
function renderTones() {
  const html = TONES.map(t => toneHTML({ ...t, sw: toneSwatch(t) })).join('');
  ['toneGrid','toneGrid2'].forEach(id => { const n = document.getElementById(id); if (n) n.innerHTML = html; });
}
function renderPBgs() {
  const html = PORTRAIT_BGS.map(b =>
    `<button type="button" class="tone" data-pbg="${b.id}" aria-pressed="${b.id === state.pbg}">
      <span class="sw" style="background:${b.sw}"></span><span class="tn">${esc(b.name)}</span>
    </button>`).join('');
  ['pbgGrid','pvPBgs'].forEach(id => { const n = document.getElementById(id); if (n) n.innerHTML = html; });
}
function nameColorChipsHTML() {
  return NAME_COLORS.map(c => `<button type="button" class="chip chip--color" data-ncolor="${c.id}" aria-pressed="${c.id === state.nameColor}">
    <i class="sw" aria-hidden="true" style="${c.css ? `background:${c.css}` : 'background:linear-gradient(135deg,#171310 0 48%,#f8f4ec 52% 100%)'}"></i>${esc(c.short || c.name)}</button>`).join('');
}
function renderNameStyle() {
  const sizeHTML = SIZES.map(s => `<button type="button" class="chip" data-size="${s.id}" aria-pressed="${s.id === state.nameSize}">${s.name}</button>`).join('');
  ['sizeChipsPortrait','sizeChipsCalli','pvNameSizes','pvPortraitSizes'].forEach(id => { const n = document.getElementById(id); if (n) n.innerHTML = sizeHTML; });
  const colorHTML = nameColorChipsHTML();
  ['pvNameColors','pvPortraitColors','stNameColorsP','stNameColorsC'].forEach(id => { const n = document.getElementById(id); if (n) n.innerHTML = colorHTML; });
  [['portrait','placeChipsPortrait'],['calligraphy','placeChipsCalli']].forEach(([tab, id]) => {
    const box = document.getElementById(id); if (!box) return;
    box.innerHTML = PLACEMENTS[tab].map(p => `<button type="button" class="chip" data-place="${p.id}" data-place-tab="${tab}" aria-pressed="${p.id === state.place[tab]}">${p.name}</button>`).join('');
  });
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
  $('#portraitPkgs').innerHTML = build(PACKAGES.portrait, 'portrait');
  $('#calliPkgs').innerHTML = build(PACKAGES.calligraphy, 'calligraphy');
}

function setHangulText() {
  [el.hangulOut, el.hangulOut2, el.pvHangul].forEach(node => { if (node) node.textContent = state.ko || '—'; });
  if (el.nmHangul) {
    el.nmHangul.textContent = state.ko || '—';
    el.nmHangul.style.fontFamily = currentBrush().font;
  }
  $$('.fnt[data-brush] span').forEach(s => { s.textContent = state.ko || '이름'; });
}

/* 선택 상태를 모든 목록에 반영한다. */
/* ───────────── 3.5 GIFT MODE ─────────────
   state.isGift 하나로 'Send as a gift' 체크박스·수령인 입력·스튜디오 배너를 함께 맞춘다. */
function syncGiftMode() {
  state.giftTo.on = state.isGift;
  /* 디지털은 '다른 주소로 배송'이 맞지 않는다 — 선물 토글·수령인 주소 칸을 숨긴다. */
  const digital = !!(PACKAGES[state.tab] && currentPkg().id === 'digital');
  if (el.giftToggle) {
    el.giftToggle.checked = state.isGift;
    const wrap = el.giftToggle.closest('.gift-toggle');
    if (wrap) {
      wrap.hidden = digital;
      wrap.classList.toggle('is-on', state.isGift);
    }
  }
  if (el.giftPanel) el.giftPanel.hidden = !state.isGift || digital;
  if (el.giftModeBar) el.giftModeBar.hidden = !state.isGift;
  document.body.classList.toggle('is-gift-mode', state.isGift);
}
function setGiftMode(on, opts) {
  opts = opts || {};
  state.isGift = !!on;
  syncGiftMode();
  renderSummary();
  queueUrl();
  if (!opts.silent) toast(state.isGift
    ? 'Gift mode on — “Send as a gift” is ticked on Review order.'
    : 'Gift mode off.');
}
/* 첫 화면의 Gift 버튼: 스튜디오로 가면서 선물 모드를 켠다. */
function startGift() {
  setGiftMode(true);
  if (location.hash === '#studio') showView('studio');
  else location.hash = '#studio';
}

function syncSelections() {
  $$('[data-char]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.char === state.char)));
  $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === state.cat)));
  $$('[data-brush]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.brush === state.script)));
  $$('[data-seal]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.seal === state.seal)));
  $$('[data-bg]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bg === state.bg)));
  $$('[data-ctone]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ctone === state.ctone)));
  $$('[data-pbg]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pbg === state.pbg)));
  $$('[data-size]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.size === state.nameSize)));
  $$('[data-ncolor]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ncolor === state.nameColor)));
  $$('[data-place]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.place === state.place[b.dataset.placeTab])));
  $$('[data-pvframe]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pvframe === state.pvFrame)));
  $$('[data-noname]').forEach(b => b.setAttribute('aria-pressed', String(!!state.noName)));

  /* tabs */
  $$('.tab').forEach(t => {
    const on = t.dataset.tab === state.tab;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', String(on));
  });
  const pp = $('#panel-portrait'), pc = $('#panel-calligraphy');
  if (pp) pp.hidden = state.tab !== 'portrait';
  if (pc) pc.hidden = state.tab !== 'calligraphy';

  /* phone case: 모델 선택은 케이스를 골랐을 때만 */
  $$('[data-case-box]').forEach(box => {
    box.hidden = state.pkg[box.dataset.caseTab] !== 'case';
  });
  $$('[data-case-model]').forEach(sel => { if (sel.value !== state.caseModel) sel.value = state.caseModel; });

  /* consent — 아동 캐릭터를 골랐을 때만 나타난다. */
  const child = isChild();
  syncGiftMode();
  $$('[data-consent-box]').forEach(box => {
    box.hidden = !child;
    const chk = $('[data-consent]', box);
    if (chk) chk.checked = state.consent;
    const warn = $('[data-consent-warn]', box);
    if (warn && state.consent) warn.hidden = true;
  });

  /* picked labels */
  const c = currentChar();
  if (el.pvPicked) el.pvPicked.innerHTML = `Selected: <b>${esc(c.name)}</b> · ${esc(c.ko)}. Choose a format below.`;
  if (el.namePicked) {
    const b = currentBrush(), s = currentSeal(), g = currentBg();
    el.namePicked.innerHTML = `Selected: <b>${esc(b.name)}</b> brush · <b>${esc(s.name)}</b> seal · <b>${esc(g.name)}</b> ground.`;
  }

  /* studio name fields + Name·Portrait 섹션 입력창 하나로 동기화 */
  [el.enName, el.enName2, el.nmName, el.pvName].forEach(input => {
    if (!input) return;
    if (input.value !== state.name) input.value = state.name;
    input.disabled = !!state.noName && input === el.pvName;
  });
  setHangulText();

  renderStage();
  renderSummary();
  paintPosters();
  refreshOptionLinks();
  syncMbar();
  queueUrl();
}

/* ───────────── 6. LIVE STAGE ───────────── */
function frameStyle() {
  const id = state.pkg[state.tab];
  if (id === 'digital') return 'digital';
  if (id === 'print8') return 'print';       /* 액자 없이 종이만 */
  if (id === 'framed8') return 'walnut';     /* 월넛 8×10 */
  if (state.tab === 'saju') return 'walnut'; /* 사주 키프세이크는 월넛 11×14 고정 */
  if (id === 'case') return 'case';          /* 아이폰 케이스 목업 */
  return 'museum';                            /* 검정 갤러리 프레임 11×14 */
}

function posterInner() {
  const bg = currentBg(), tone = currentTone(), seal = currentSeal(), brush = currentBrush();
  const toneHTML = tone.over ? `<div class="poster-tone" aria-hidden="true" style="background:${tone.over};mix-blend-mode:${tone.blend};opacity:${tone.op}"></div>` : '';
  return `<div class="art-wm" aria-hidden="true"></div>${toneHTML}
    <small>${esc(state.name || 'Your name')}</small>
    <strong style="font-family:${brush.font}">${esc(state.ko || '이름')}</strong>
    ${seal.id !== 'none' ? `<i class="seal"><img src="${sealSrc(seal.id)}" alt="" width="48" height="48"></i>` : ''}
    ${state.gift ? `<span class="po-gift">${esc(state.gift)}</span>` : ''}
    ${state.from ? `<span class="po-from">From ${esc(state.from)}</span>` : ''}`;
}
function posterHTML(frame) {
  const bg = currentBg();
  const corner = state.place.calligraphy === 'corner';
  const poster = `<div class="poster${corner ? ' corner' : ''}" data-tone="${posterTone()}"${ncolorAttr()} style="background-image:url('assets/bg/${bg.img}.webp')">${posterInner()}</div>`;
  if (frame === 'print') return `<div class="poster-print">${poster}</div>`;
  if (frame === 'digital') return poster;
  return `<div class="poster-framed" data-frame="${frame}">${poster}</div>`;
}
function paintPosters() {
  const node = el.pvPoster;
  if (!node) return;
  const bg = currentBg();
  node.dataset.tone = posterTone();
  node.dataset.ncolor = state.nameColor || 'auto';
  node.style.backgroundImage = `url('assets/bg/${bg.img}.webp')`;
  node.classList.toggle('corner', state.place.calligraphy === 'corner');
  node.innerHTML = posterInner();
  requestAnimationFrame(() => fitStage(null, node));
}

function portraitHTML(forceFrame) {
  const c = currentChar(), tone = currentTone();
  const toneLayer = tone.over ? `<div class="art-tone" aria-hidden="true" style="background:${tone.over};mix-blend-mode:${tone.blend};opacity:${tone.op}"></div>` : '';
  const imgFilter = tone.img && tone.img !== 'none' ? ` style="filter:${tone.img}"` : '';
  const sealOn = state.seal !== 'none';
  const nameOn = !state.noName && !!String(state.ko || '').trim();
  return `<div class="art-frame" data-frame="${forceFrame || frameStyle()}">
    <div class="art-mat"><div class="art-inner" data-pbg="${esc(state.pbg)}">
      <img src="assets/art/${c.art}.webp" alt="${esc(c.name)} portrait"${imgFilter}>
      <div class="art-tint" aria-hidden="true"></div>
      ${toneLayer}
      <div class="art-wm" aria-hidden="true"></div>
      ${(nameOn || sealOn) ? `<div class="name-mark" data-tone="${nameTone(state.place.portrait)}"${ncolorAttr()} data-place="${state.place.portrait}">
        ${nameOn ? `<span class="name-kr">${esc(state.ko)}</span>` : ''}
        ${sealOn ? `<i class="seal"><img src="${sealSrc(state.seal)}" alt="" width="48" height="48"></i>` : ''}
      </div>` : ''}
      ${state.photo ? `<div class="ref-photo"><img src="${state.photo}" alt=""><span>${esc(state.photoName || 'photo')}</span></div>` : ''}
    </div></div>
  </div>
  ${(state.gift || state.from) ? `<div class="stage-gift">${state.gift ? `“${esc(state.gift)}”` : ''}${state.from ? `<b>— ${esc(state.from)}</b>` : ''}</div>` : ''}`;
}

function stageHTML() {
  const piece = frameStyle() === 'case' ? caseStageHTML() : (state.tab === 'portrait' ? portraitHTML() : posterHTML(frameStyle()));
  /* 그림 위에 얹던 이름표는 그림을 가려서 뺐다 — 액자 밖 캡션으로 내려 둔다. */
  const cap = state.tab === 'portrait'
    ? `<p class="stage-cap">${esc(currentChar().name)} · ${esc(currentChar().ko)}</p>` : '';
  return `<div class="stage-piece">${piece}</div>${cap}
    <p class="stage-sign"><i aria-hidden="true"></i>SOO &amp; SEAL · SEOUL</p>`;
}

/* 아이폰 케이스 — 같은 작품을 케이스 위에 올린 미리보기.
   왼쪽 위 카메라 섬(iPhone Pro 계열은 케이스 위 33%까지 내려온다)에는 아무것도 두지 않는다.
   위 40%는 한지 여백이고, 그림은 그 아래에서 시작해 머리·얼굴이 카메라에 절대 닿지 않는다. */
function caseStageHTML(forceTab) {
  const tone = currentTone();
  let art, nameMark = '', brand = '';
  if ((forceTab || state.tab) === 'portrait') {
    const c = currentChar();
    const toneLayer = tone.over ? `<div class="art-tone" aria-hidden="true" style="background:${tone.over};mix-blend-mode:${tone.blend};opacity:${tone.op}"></div>` : '';
    /* 인물은 쨍하게 — 색은 조금 살리고 대비를 세운다(흐리게 덮는 워터마크·한지 오버레이는 케이스에서 쓰지 않는다) */
    const baseFilter = 'saturate(1.07) contrast(1.05)';
    const filter = ` style="filter:${tone.img && tone.img !== 'none' ? tone.img + ' ' : ''}${baseFilter}"`;
    /* 이름·낙관은 초상화 안 오른쪽 위 여백에 배경·테두리 없이 세로로 작게. 얼굴·머리 장식과 겹치지 않는 자리. */
    const nameLen = Math.max(1, String(state.ko || '이름').replace(/\s/g, '').length);
    /* 인쇄 시안과 같은 비율 — 초상화 폭의 7%(이름이 길면 높이에 맞춰 줄임), 크기 선택값 k 적용 */
    nameMark = ((state.ko && !state.noName) || state.seal !== 'none') ? `<div class="case-vname" data-tone="${nameTone(state.place.portrait)}"${ncolorAttr()} aria-hidden="true" style="--n:${nameLen};--k:${sizeK()}">
        ${(state.ko && !state.noName) ? `<span class="case-kr">${esc(state.ko)}</span>` : ''}
        ${state.seal !== 'none' ? `<i class="seal"><img src="${sealSrc(state.seal)}" alt="" width="48" height="48"></i>` : ''}
      </div>` : '';
    art = `<div class="case-shot"><div class="art-inner" data-pbg="hanji">
      <img src="assets/art/${c.art}.webp" alt="${esc(c.name)} portrait of ${esc(state.name || 'you')}"${filter}>
      ${toneLayer}
      ${nameMark}
    </div><span class="case-sign" aria-hidden="true">SOO &amp; SEAL · SEOUL</span></div>`;
  } else {
    const bg = currentBg(), tone = currentTone(), seal = currentSeal(), brush = currentBrush();
    const toneLayer = tone.over ? `<div class="poster-tone" aria-hidden="true" style="background:${tone.over};mix-blend-mode:${tone.blend};opacity:${tone.op}"></div>` : '';
    const koLen = Math.max(1, String(state.ko || '이름').replace(/\s/g, '').length);
    brand = `<span class="case-brand" aria-hidden="true">SOO &amp; SEAL · SEOUL</span>`;
    /* 그림은 아래 절반에만 깔고, 이름·낙관은 위 여백(카메라 섬 아래~그림 위)에 올린다 */
    art = `<div class="case-print" aria-hidden="true" style="background-image:url('assets/bg/${bg.img}.webp')"><div class="art-wm"></div>${toneLayer}</div>
      <div class="poster case-nameposter" data-tone="light"${ncolorAttr()} style="--n:${koLen}">
        <small>${esc(state.name || 'Your name')}</small>
        <strong style="font-family:${brush.font}">${esc(state.ko || '이름')}</strong>
        ${seal.id !== 'none' ? `<i class="seal"><img src="${sealSrc(seal.id)}" alt="" width="48" height="48"></i>` : ''}
      </div>`;
  }
  return `<div class="case-mock"><div class="case-art" data-pbg="${(forceTab || state.tab) === 'portrait' ? 'hanji' : state.bg}"><div class="case-paper" aria-hidden="true"></div>${art}${brand}<span class="case-cam" aria-hidden="true"><b></b><b></b><b></b></span></div><span class="case-tag">${esc(state.caseModel)}</span></div>`;
}

/* 포트레이션 페이지 왼쪽 미리보기 — 액자/폰케이스 두 모습을 오간다. */
function pvStageHTML() {
  const piece = state.pvFrame === 'case' ? caseStageHTML('portrait') : portraitHTML(state.pvFrame === 'museum' ? 'museum' : 'walnut');
  const c = currentChar();
  return `<div class="stage-piece">${piece}</div>
    <p class="stage-cap">${esc(c.name)} · ${esc(c.ko)}</p>
    <p class="stage-sign"><i aria-hidden="true"></i>SOO &amp; SEAL · SEOUL</p>`;
}

function renderStage() {
  if (!el.stageMain) return;
  const html = stageHTML();
  el.stageMain.innerHTML = html;
  if (el.pvStageMain) {
    el.pvStageMain.innerHTML = pvStageHTML();
    requestAnimationFrame(() => fitStage(el.pvStageMain));
  }
  const open = el.reviewModal && el.reviewModal.classList.contains('is-open');
  if (open && el.stageModal) el.stageModal.innerHTML = html;
  requestAnimationFrame(() => {
    fitStage(el.stageMain);
    if (open && el.stageModal) fitStage(el.stageModal);
  });
  const pkg = currentPkg();
  if (el.previewPrice) el.previewPrice.textContent = money(pkg.price);
  if (el.previewTag) el.previewTag.textContent = pkg.id === 'case'
    ? state.caseModel
    : (state.tab === 'portrait' ? catLabel(currentChar().cat) : 'Name art');
  if (el.previewNote) {
    if (state.tab === 'portrait') {
      const c = currentChar();
      const photoNote = state.photo
        ? `<b>Photo uploaded.</b> <span class="fname">${esc(state.photoName || 'your photo')}</span> — we paint from this reference: same features, new dynasty.`
        : '<b>No photo yet.</b> Drop one in step 01 — the preview and your order follow it.';
      const charNote = isChild()
        ? 'Kid-face transformation from your photo — rounder cheeks, smaller features, a child-sized hanbok.'
        : 'The final painting follows the face, hair and build in your photograph.';
      el.previewNote.innerHTML = `${photoNote}<br>${charNote}`;
    } else {
      el.previewNote.innerHTML = '<b>Brushed by hand.</b> The preview shows the composition; the final piece is painted on ' +
        (state.bg === 'navy' ? 'navy stock with gold leaf' : 'hanji paper') + ' and sealed in cinnabar.';
    }
  }
}

function fitStage(host, standalone) {
  if (!host && !standalone) return;
  const poster = standalone || (host && host.querySelector('.poster'));
  const art = host ? host.querySelector('.art-inner') : null;
  const box = art || poster;
  if (!box) return;
  const w = box.clientWidth, h = box.clientHeight;
  if (!w) return;
  const k = sizeK();
  const kr = host ? host.querySelector('.name-kr') : null;
  if (kr) {
    const len = Math.max(1, kr.textContent.replace(/\s/g, '').length);
    const mark = host.querySelector('.name-mark');
    const tl = mark && mark.dataset.place === 'tl';
    const base = Math.min(w * 0.068, (h * (tl ? 0.42 : 0.50)) / (len * 1.12));
    const cap = Math.min(w * 0.085, Math.max(11, (h * (tl ? 0.60 : 0.74) - 16) / (len * 1.06 + 1.7)));
    const size = Math.max(11, Math.min(base * k, cap));
    kr.style.fontSize = size + 'px';
    const seal = host.querySelector('.name-mark .seal');
    if (seal) { const ss = Math.max(14, Math.min(w * 0.10, size * 0.95)); seal.style.width = ss + 'px'; seal.style.height = ss + 'px'; }
  }
  const strong = (host ? host.querySelector('.poster strong') : null) || (standalone && standalone.matches('.poster') ? standalone.querySelector('strong') : null);
  /* 케이스 이름은 위 여백 안에 들어가야 해서 CSS 고정 크기를 쓴다 (fitStage 계산 제외) */
  if (strong && !strong.closest('.case-nameposter')) {
    strong.style.fontSize = '100px';
    const at100 = strong.getBoundingClientRect().width || 100 * Math.max(1, strong.textContent.replace(/\s/g, '').length);
    const pw = (standalone && standalone.matches('.poster') ? standalone.clientWidth : (poster ? poster.clientWidth : w)) || w;
    let size = Math.min(100 * (pw * 0.62 * k) / Math.max(1, at100), pw * 0.34);
    size = Math.max(16, size);
    strong.style.fontSize = size + 'px';
    const seal = (standalone && standalone.matches('.poster') ? standalone : poster)?.querySelector('.seal');
    if (seal) { const ss = Math.max(16, Math.min(pw * 0.09, size * 0.34)); seal.style.width = ss + 'px'; seal.style.height = ss + 'px'; }
  }
}

/* ───────────── 6-b. SHIPPING — 배송지 한 번 입력 ─────────────
   실물 상품은 Review order 안에서 국가·주소 6칸을 딱 한 번 받는다.
   · 무료 배송 구간(US·CA·UK·EU·EFTA·AU·NZ)이면 배송료 $0, Gumroad 기존 버전으로 넘긴다.
   · 그 밖의 나라는 형식별 추가 배송료를 더하고 'Other countries (+$X)' 버전으로 넘긴다.
   · 한국·일본·싱가포르(폰케이스는 홍콩·대만 포함)는 안내를 띄우고 결제 버튼을 막는다.
   · 입력값은 localStorage 에 남겨 다른 상품을 골라도 다시 적지 않는다. */
const ship = { country: 'US', state: '', stateText: '', name: '', addr: '', city: '', zip: '', phone: '' };
const SHIP_FIELDS = ['name', 'addr', 'city', 'zip', 'phone'];

function loadShip() {
  try {
    const raw = localStorage.getItem(CONFIG.shipping.storeKey);
    if (!raw) return;
    const saved = JSON.parse(raw);
    ['country', 'state', 'stateText', 'name', 'addr', 'city', 'zip', 'phone'].forEach(k => {
      if (saved && typeof saved[k] === 'string') ship[k] = saved[k];
    });
    if (!ship.country) ship.country = 'US';
  } catch (e) { /* 저장소를 못 쓰면 빈 값으로 시작 */ }
}
function saveShip() {
  try { localStorage.setItem(CONFIG.shipping.storeKey, JSON.stringify(ship)); } catch (e) {}
}

function countryName(code) {
  const hit = FREE_COUNTRIES.find(c => c[0] === code) || OTHER_COUNTRIES.find(c => c[0] === code);
  return hit ? hit[1] : code;
}
function shipBlockedFor(pkgId) {
  const list = pkgId === 'case' ? CONFIG.shipping.caseBlocked : CONFIG.shipping.blocked;
  return list.includes(ship.country);
}
/* 지금 고른 형식·국가의 추가 배송료($). 디지털·차단 국가는 0 으로 두고 따로 판단한다.
   배송료·패키지 키 — 사주는 국제판 금액(+$10)이 액자(+$15)와 달라 'saju-framed11' 로 적는다.
   서버(config.ADDITIONAL_SHIPPING_USD)도 같은 키를 써서 저장되는 배송료·합계가 실제 청구액과 같다. */
function shipPackageId() {
  const pkg = currentPkg();
  return state.tab === 'saju' ? 'saju-' + pkg.id : pkg.id;
}
function shipFee() {
  return CONFIG.shipping.fees[shipPackageId()] || CONFIG.shipping.fees[currentPkg().id] || CONFIG.shipping.fees.framed11;
}
function shipFeeNow() {
  const pkg = currentPkg();
  if (pkg.id === 'digital') return 0;
  if (shipBlockedFor(pkg.id)) return 0;
  if (FREE_CODES.has(ship.country)) return 0;
  return shipFee();
}
function shipNeedsState() { return CONFIG.shipping.stateCountries.includes(ship.country); }

function fillCountryOptions() {
  if (!el.shipCountry) return;
  const free = FREE_COUNTRIES.map(([code, name]) => `<option value="${code}">${esc(name)}</option>`).join('');
  const blocked = new Set([...CONFIG.shipping.blocked, ...CONFIG.shipping.caseBlocked]);
  const other = OTHER_COUNTRIES.map(([code, name]) =>
    `<option value="${code}">${esc(name)}${blocked.has(code) ? ' — not available' : ''}</option>`).join('');
  el.shipCountry.innerHTML =
    `<optgroup label="Free shipping">${free}</optgroup>` +
    `<optgroup label="Other countries — extra shipping">${other}</optgroup>`;
}
function fillStateOptions() {
  if (!el.shipState) return;
  const list = STATE_LISTS[ship.country] || [];
  el.shipState.innerHTML = `<option value="">Select…</option>` +
    list.map(([code, name]) => `<option value="${code}">${esc(name)}</option>`).join('');
}

/* 폼 값을 state 로 읽어 저장한다(입력할 때마다). */
function readShipField(key, node) {
  if (!node) return;
  ship[key] = node.value;
  saveShip();
  updateCheckoutUI();
}

/* 폼에 저장값을 채운다 — 창을 열 때·국가를 바꿀 때만(타이핑 중 커서가 튀지 않게). */
function syncShipForm() {
  const pkg = currentPkg();
  const physical = pkg.id !== 'digital';
  if (el.rvShip) el.rvShip.hidden = !physical;
  if (!physical) { updateCheckoutUI(); return; }
  if (el.shipCountry) {
    if (!el.shipCountry.options.length) fillCountryOptions();
    el.shipCountry.value = ship.country;
  }
  const needsState = shipNeedsState();
  if (el.shipStateRow) el.shipStateRow.hidden = !needsState;
  if (el.shipStateTextRow) el.shipStateTextRow.hidden = needsState;
  if (needsState) { fillStateOptions(); if (el.shipState) el.shipState.value = ship.state; }
  else if (el.shipStateText) el.shipStateText.value = ship.stateText;
  if (el.shipName) el.shipName.value = ship.name;
  if (el.shipAddr) el.shipAddr.value = ship.addr;
  if (el.shipCity) el.shipCity.value = ship.city;
  if (el.shipZip) el.shipZip.value = ship.zip;
  if (el.shipPhone) el.shipPhone.value = ship.phone;
  updateCheckoutUI();
}

/* 배송료·차단 안내와 결제 버튼 문구/상태를 한곳에서 갱신한다. */
function updateCheckoutUI() {
  const pkg = currentPkg();
  const physical = pkg.id !== 'digital';
  if (!el.payBtn) return;
  /* Gumroad 주소가 없을 때는 문의 폼으로 안내한다. */
  if ((el.payBtn.getAttribute('href') || '').startsWith('#contact')) {
    el.payBtn.textContent = 'Ask about this selection';
    el.payBtn.classList.remove('is-disabled');
    if (el.modalTotal) el.modalTotal.textContent = money(pkg.price + (physical ? shipFeeNow() : 0));
    return;
  }
  let fee = 0, blocked = false, total = pkg.price, label = '';
  if (physical) {
    blocked = shipBlockedFor(pkg.id);
    fee = shipFeeNow();
    total = pkg.price + fee;
    if (blocked) {
      label = `Shipping not available to ${countryName(ship.country)}`;
    } else if (fee > 0) {
      label = `Continue to checkout · ${money(total)} (${money(pkg.price)} + ${money(fee)} shipping)`;
    } else {
      label = `Continue to checkout · ${money(pkg.price)}`;
    }
  } else {
    label = `Continue to checkout · ${money(pkg.price)}`;
  }
  el.payBtn.textContent = label;
  el.payBtn.classList.toggle('is-disabled', blocked);
  if (blocked) el.payBtn.setAttribute('aria-disabled', 'true');
  else el.payBtn.removeAttribute('aria-disabled');
  if (el.modalTotal) el.modalTotal.textContent = money(total);

  refreshShipmentRows();
  if (el.rvCheckout) {
    const entry = gumroadEntry(!blocked && fee > 0);
    const tail = !physical
      ? `${money(pkg.price)}, digital files by email.`
      : blocked
        ? 'this country is not available for physical items.'
        : fee > 0
          ? `${money(total)} — ${money(pkg.price)} + ${money(fee)} shipping to ${esc(countryName(ship.country))}.`
          : `${money(pkg.price)}, free shipping to ${esc(countryName(ship.country))}.`;
    /* 배송 불가 국가에서는 결제로 넘어가지 않으므로 안내 문단을 비운다. */
    /* 결제창은 실제로 이름·국가만 묻는다(주소는 이 화면에서 받아 서버에 저장한다) — 그대로 적는다. */
    el.rvCheckout.innerHTML = entry && entry.optionName && !blocked
      ? `Gumroad checkout opens with <b>${esc(entry.optionName)}</b> already chosen — ${tail} Your street address is saved here and we ship from Seoul with it. Gumroad only asks for your name and country at checkout, for payment and tax.`
      : '';
  }

  if (el.shipNotice) {
    if (!physical) {
      el.shipNotice.textContent = '';
    } else if (blocked) {
      el.shipNotice.className = 'ship-notice is-block';
      el.shipNotice.textContent = 'Physical items cannot ship to this country. Digital files are available worldwide.';
    } else if (fee > 0) {
      el.shipNotice.className = 'ship-notice is-fee';
      el.shipNotice.textContent = `Shipping to ${countryName(ship.country)}: +${money(fee)} — added to your total.`;
    } else {
      el.shipNotice.className = 'ship-notice';
      el.shipNotice.textContent = `Free shipping to ${countryName(ship.country)}.`;
    }
  }
}

/* 요약의 Shipping·At checkout 행만 새로 쓴다 — 배송료가 바뀔 때마다 호출. */
function refreshShipmentRows() {
  const dl = el.summaryList;
  if (!dl) return;
  Array.from(dl.querySelectorAll('dt')).forEach(dt => {
    const label = dt.textContent.trim();
    if (label === 'Shipping' || label === 'At checkout') {
      const row = dt.parentElement;
      if (row) row.remove();
    }
  });
  const pkg = currentPkg();
  if (pkg.id === 'digital') return;
  const intl = !shipBlockedFor(pkg.id) && shipFeeNow() > 0;
  const entry = gumroadEntry(intl);
  const rows = [];
  if (shipBlockedFor(pkg.id)) {
    rows.push(['Shipping', `<b>Not available to ${esc(countryName(ship.country))}</b> <em>digital files only</em>`]);
  } else if (intl) {
    rows.push(['Shipping', `+${money(shipFeeNow())} to ${esc(countryName(ship.country))} <em>added automatically</em>`]);
  } else {
    rows.push(['Shipping', `Free to ${esc(countryName(ship.country))} <em>included</em>`]);
  }
  if (entry && entry.optionName) rows.push(['At checkout', `${esc(entry.optionName)} <em>Already selected for you</em>`]);
  dl.insertAdjacentHTML('beforeend', rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join(''));
}

/* 결제 전 주소 검증 — 서버와 같은 규칙(6칸 필수, US/CA/AU 는 주/도 필수). */
function validateShip() {
  const pkg = currentPkg();
  if (pkg.id === 'digital') return true;
  const missing = [];
  const checks = [
    ['name', el.shipName, 'your full name'],
    ['addr', el.shipAddr, 'your street address'],
    ['city', el.shipCity, 'your city'],
    ['zip', el.shipZip, 'your ZIP / postal code'],
    ['phone', el.shipPhone, 'a phone number for delivery']
  ];
  checks.forEach(([key, node, label]) => {
    if (!String(ship[key] || '').trim()) missing.push({ node, label });
  });
  if (shipNeedsState() && !String(ship.state || '').match(/\S/)) {
    missing.push({ node: el.shipState, label: 'your state / province' });
  }
  if (missing.length) {
    toast(`Add ${missing[0].label} in the shipping address, then continue.`);
    const node = missing[0].node;
    if (node) {
      node.scrollIntoView({ block: 'center', behavior: 'smooth' });
      try { node.focus({ preventScroll: true }); } catch (e) { node.focus(); }
      node.classList.add('is-alert');
      setTimeout(() => node.classList.remove('is-alert'), 1600);
    }
    return false;
  }
  return true;
}

function checkoutPayload(intl) {
  const pkg = currentPkg();
  const entry = gumroadEntry(intl);
  return {
    country: ship.country,
    state: shipNeedsState() ? ship.state : ship.stateText,
    name: ship.name,
    address1: ship.addr,
    address2: '',
    city: ship.city,
    zip: ship.zip,
    phone: ship.phone,
    package: shipPackageId(),
    package_label: pkg.name,
    product_type: pkg.id === 'case' ? 'case' : state.tab,
    price: pkg.price,
    option: entry ? entry.option : '',
    intl: !!intl
  };
}

/* 결제 버튼 — 실물은 주소를 서버에 맡겨 ship_id 를 받고, 그 ship_id 만 붙여 Gumroad 로 넘긴다.
   (주소·개인정보는 URL 에 넣지 않는다.) */
async function startPhysicalCheckout(ev) {
  const pkg = currentPkg();
  if (pkg.id === 'digital') return;              // 디지털은 링크 그대로 이동
  ev.preventDefault();
  if (state.tab === 'portrait' && isChild() && !state.consent) { blockConsent(); return; }
  if (shipBlockedFor(pkg.id)) { toast('Physical items cannot ship to this country. Digital files are available worldwide.'); return; }
  if (!validateShip()) return;
  const fee = shipFeeNow();
  const intl = fee > 0;
  const btn = el.payBtn;
  const previous = btn.textContent;
  btn.classList.add('is-busy');
  btn.textContent = 'Saving your address…';
  let shipId = '';
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    const res = await fetch(CONFIG.shipping.endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(checkoutPayload(intl)), signal: ctrl.signal
    });
    clearTimeout(timer);
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ship_id) throw new Error(data.error || 'Checkout is briefly unavailable. Please try again.');
    shipId = data.ship_id;
  } catch (err) {
    btn.classList.remove('is-busy');
    btn.textContent = previous;
    toast(err && err.message ? err.message : 'We could not save your address. Please try again.');
    return;
  }
  const dest = gumroadURL({ intl, shipId });
  if (!dest) { btn.classList.remove('is-busy'); btn.textContent = previous; return; }
  location.href = dest;                          // 같은 창에서 Gumroad 결제창으로
}

/* ───────────── 7. SUMMARY / REVIEW ───────────── */
function renderSummary() {
  if (!el.summaryList) return;
  const pkg = currentPkg();
  const rows = [];
  if (state.tab === 'saju') {
    rows.push(['Commission', 'Saju reading & name keepsake']);
    rows.push(['Birth', esc(sajuMetaText())]);
    rows.push(['Reading', 'Four pillars · five elements · day master']);
  } else if (state.tab === 'portrait') {
    const c = currentChar();
    rows.push(['Commission', 'Korean royal portrait']);
    rows.push(['Character', `${esc(c.name)} <em>${esc(c.ko)}</em>`]);
    rows.push(['Collection', catLabel(c.cat)]);
    rows.push(['Photo', state.photo
      ? `<span class="sum-photo"><img src="${state.photo}" alt=""><span><span class="fn">${esc(state.photoName || 'photo')}</span><span class="fs">${esc(state.photoMeta || '')}</span></span></span>`
      : 'Not uploaded yet <em>Add it above</em>']);
    if (isChild()) rows.push(['Guardian consent', state.consent
      ? 'Confirmed'
      : '<b>Needed</b> <em>Tick the box under Choose a character</em>']);
  } else {
    rows.push(['Commission', 'Hangul calligraphy']);
    rows.push(['Brush', esc(currentBrush().name)]);
    rows.push(['Ground', esc(currentBg().name)]);
    rows.push(['Seal', `${esc(currentSeal().name)} <em>${esc(currentSeal().ko)}</em>`]);
  }
  if (state.tab === 'portrait') rows.push(['Seal', currentSeal().id === 'none' ? 'None <em>no seal</em>' : `${esc(currentSeal().name)} <em>${esc(currentSeal().ko)}</em>`]);
  const named = !state.noName && !!String(state.ko || '').trim();
  rows.push(['Name', named
    ? `${esc(state.name || '—')} <em>${esc(state.ko)}</em>`
    : 'None <em>no name printed</em>']);
  if (named) rows.push(['Name size', (SIZES.find(s => s.id === state.nameSize) || SIZES[1]).name]);
  if (named) {
    rows.push(['Name colour', `${esc(currentNameColor().name)} <em>${esc(state.nameColor === 'auto' ? 'follows the artwork' : currentNameColor().ko)}</em>`]);
    /* 사주는 이름이 가운데 고정이라 위치 선택이 없다 — 목록이 없는 탭은 건너뛴다. */
    const places = PLACEMENTS[state.tab];
    if (places) rows.push(['Placement', (places.find(p => p.id === state.place[state.tab]) || places[0]).name]);
  }
  rows.push(['Gift note', state.gift ? `${esc(state.gift)}${state.from ? ` <em>— ${esc(state.from)}</em>` : ''}` : 'None']);
  if (state.giftTo.on) {
    const g = state.giftTo;
    const where = [g.addr, g.city, g.zip, g.country].filter(Boolean).join(', ') || 'Address to follow by email';
    rows.push(['Gift delivery', `<b>${esc(g.name || 'Recipient to confirm')}</b><em>${esc(where)}</em>${g.email ? `<span class="sum-sub">${esc(g.email)}</span>` : ''}<span class="sum-sub">${g.hide ? 'Price hidden on the packing slip' : 'Packing slip shows the price'}</span>`]);
  }
  if (pkg.id === 'case') rows.push(['iPhone model', esc(state.caseModel)]);
  rows.push(['Format', `${esc(pkg.name)} <em>${money(pkg.price)}</em>`]);
  const intlNow = pkg.id !== 'digital' && !shipBlockedFor(pkg.id) && shipFeeNow() > 0;
  if (pkg.id === 'digital') rows.push(['Shipping', pkg.ship]);
  else if (shipBlockedFor(pkg.id)) rows.push(['Shipping', `<b>Not available to ${esc(countryName(ship.country))}</b> <em>digital files only</em>`]);
  else if (intlNow) rows.push(['Shipping', `+${money(shipFeeNow())} to ${esc(countryName(ship.country))} <em>added automatically</em>`]);
  else rows.push(['Shipping', `Free to ${esc(countryName(ship.country))} <em>included</em>`]);
  const entry = gumroadEntry(intlNow);
  if (entry && entry.optionName) rows.push(['At checkout', `${esc(entry.optionName)} <em>Already selected for you</em>`]);
  el.summaryList.innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  /* 방금 고른 작품과 형식을 창 맨 위에 한 줄로 */
  if (el.reviewPick) el.reviewPick.innerHTML = `<b>${esc(pkg.name)}</b> · ${money(pkg.price)} · ${esc(pkg.ship)}`;
  if (el.reviewTitle) el.reviewTitle.textContent = state.tab === 'portrait' ? 'Your portrait'
    : (state.tab === 'saju' ? 'Your saju keepsake' : 'Your name piece');

  /* 초상화는 사진이 있어야 제작이 시작된다 — 이 창에서 바로 올릴 수 있게 */
  if (el.rvPhotoRow) {
    const show = state.tab === 'portrait';
    el.rvPhotoRow.hidden = !show;
    if (show && el.rvPhotoState) {
      el.rvPhotoState.innerHTML = state.photo
        ? `Photo ready — <b>${esc(state.photoName || 'your photo')}</b> ${esc(state.photoMeta || '')}`
        : 'No photo yet — add one so we can start the commission.';
      if (el.rvPhotoBtn) el.rvPhotoBtn.textContent = state.photo ? 'Replace' : 'Add photo';
    }
  }

  /* 폰케이스는 기종이 곱 버전 — 이 창에서 바로 고른다 */
  if (el.rvCaseRow) {
    const show = pkg.id === 'case';
    el.rvCaseRow.hidden = !show;
    if (show && el.rvCaseModel && el.rvCaseModel.value !== state.caseModel) el.rvCaseModel.value = state.caseModel;
  }

  let delivery = state.tab === 'portrait' && !state.photo
    ? pkg.delivery + ' Add your photo above to start the commission.'
    : pkg.delivery;
  if (state.giftTo.on) {
    const g = state.giftTo, who = g.name || 'your recipient', digital = pkg.id === 'digital';
    delivery += digital
      ? ` Sent as a gift to ${who}` + (g.email ? ` — files and gift card to ${g.email}.` : '.')
      : ` Ships as a gift to ${who}` + (g.hide ? ' — no price on the packing slip.' : '.') + (g.email ? ` Tracking to ${g.email}.` : '');
  }
  el.modalDelivery.textContent = delivery;

  /* payment */
  const url = gumroadURL({ intl: intlNow });
  if (!url) el.payBtn.textContent = 'Ask about this selection';
  /* 같은 창에서 바로 넘긴다 — 모바일·인앱 브라우저의 새 창 차단에 막히지 않게. */
  el.payBtn.removeAttribute('target');
  el.payBtn.removeAttribute('rel');
  el.payBtn.setAttribute('href', url || '#contact');
  /* 배송지 폼·배송료·결제 버튼 문구·금액은 한곳(updateCheckoutUI)에서 맞춘다. */
  syncShipForm();

  const giftLine = state.giftTo.on
    ? ` It ships as a gift to ${esc(state.giftTo.name || 'your recipient')} — use their address as the delivery address at checkout; no price goes on the packing slip.`
    : '';
  el.payNote.innerHTML = url
    ? `Payment is handled by Gumroad. Your order number arrives by email, and you can follow it under <button type="button" class="link" data-track>Track order</button>. A secure photo upload link comes with your receipt if you have not added a photo here.${giftLine}`
    : `Ordering opens soon. Send us this selection on our <a href="#contact">Contact page</a> and we will take it from here. Nothing is charged.`;
}

function summaryText() {
  const pkg = currentPkg();
  const lines = [`${state.tab === 'portrait' ? 'Korean royal portrait' : 'Hangul calligraphy'} — ${pkg.name} (${money(pkg.price)})`];
  if (state.tab === 'portrait') {
    const c = currentChar();
    lines.push(`Character: ${c.name} (${c.ko}) · ${catLabel(c.cat)}`);
    if (isChild()) lines.push(`Guardian consent: ${state.consent ? 'confirmed' : 'not yet confirmed'}`);
    lines.push(`Seal: ${currentSeal().id === 'none' ? 'None' : currentSeal().name}`);
  } else {
    lines.push(`Brush: ${currentBrush().name} · Ground: ${currentBg().name} · Seal: ${currentSeal().name}`);
  }
  lines.push((!state.noName && String(state.ko || '').trim())
    ? `Name: ${state.name || '—'} (${state.ko}) · ${state.nameSize} · ${((PLACEMENTS[state.tab] || []).find(p => p.id === state.place[state.tab]) || {}).name || ''} · ${currentNameColor().name} lettering`
    : 'Name: None');
  if (state.pkg[state.tab] === 'case') lines.push(`iPhone model: ${state.caseModel}`);
  if (state.gift) lines.push(`Gift note: ${state.gift}${state.from ? ` — ${state.from}` : ''}`);
  if (state.giftTo.on) {
    const g = state.giftTo;
    lines.push(`Gift delivery to: ${g.name || '(name to confirm)'}${g.email ? ` · ${g.email}` : ''}`);
    const where = [g.addr, g.city, g.zip, g.country].filter(Boolean).join(', ');
    if (where) lines.push(`Gift address: ${where}`);
    lines.push(g.hide ? 'Price hidden on the packing slip' : 'Packing slip shows the price');
  }
  return lines.join('\n');
}
function pkgCode(id) {
  return ({ digital:'digital-300dpi', print8:'8x10-print', framed8:'8x10-framed', framed11:'11x14-framed', case:'iphone-case' })[id] || id;
}
/* 지금 고른 작품·형식이 Gumroad 에서 어느 상품의 어느 버전인지. */
function gumroadEntry(intl) {
  const gum = CONFIG.payment.gumroad;
  const pkgId = state.pkg[state.tab];
  if (pkgId === 'case') {
    const c = gum.case;
    if (!c) return null;
    const intlOpt = intl && (c.intlVersions || {})[state.caseModel];
    return {
      product: c.product,
      option: intlOpt || c.versions[state.caseModel] || '',
      optionName: intlOpt ? `${state.caseModel} — Other countries (+$5)` : state.caseModel,
      intl: !!intlOpt
    };
  }
  const t = gum[state.tab];
  if (!t) return null;
  const label = (t.labels || {})[pkgId] || '';
  /* 디지털은 전용 상품으로 — 그 상품에는 버전이 하나뿐이라 option 을 붙이지 않는다. */
  if (pkgId === 'digital' && t.digitalProduct) return { product: t.digitalProduct, option: '', optionName: label };
  const intlOpt = intl && (t.intlVersions || {})[pkgId];
  const fee = (CONFIG.shipping.fees || {})[state.tab === 'saju' ? 'saju-' + pkgId : pkgId] || 0;
  return {
    product: t.product,
    option: intlOpt || (t.versions || {})[pkgId] || '',
    optionName: intlOpt ? `${label} — Other countries (+$${fee})` : label,
    intl: !!intlOpt
  };
}
/* 결제 버튼이 여는 주소 — Gumroad 상품 소개 페이지를 건너뛰고 그 버전이 선택된 결제창으로 직행한다.
   ?wanted=true 가 "바로 결제창", ?option=<버전 ID> 가 "그 버전 미리 선택"이다(공식 URL 파라미터).
   나머지 사이트 파라미터(name·ko·format·character …)는 결제창에서 무시되는 메모용으로 함께 넘긴다. */
function gumroadURL(opts) {
  opts = opts || {};
  const t = gumroadEntry(!!opts.intl);
  if (!t || !t.product) return '';
  try {
    const u = new URL(t.product);
    if (t.option) u.searchParams.set('option', t.option);
    u.searchParams.set('wanted', 'true');
    u.searchParams.set('quantity', '1');
    /* 주소는 서버에 있고, 결제 링크에는 ship_id 만 — 개인정보를 URL 에 싣지 않는다. */
    if (opts.shipId) u.searchParams.set('ship_id', opts.shipId);
    const named = !state.noName && !!String(state.ko || '').trim();
    u.searchParams.set('name', named ? (state.name || '') : 'None');
    u.searchParams.set('ko', named ? state.ko : '');
    if (!named) u.searchParams.set('name_option', 'none');
    u.searchParams.set('name_size', state.nameSize);
    u.searchParams.set('name_color', state.nameColor);
    u.searchParams.set('format', pkgCode(currentPkg().id));
    /* 사주는 결제창 'Birth date & time (and gender)' 칸을 미리 채운다 — 서버가 이 값으로 원국을 새긴다. */
    if (state.tab === 'saju') {
      const f = (CONFIG.payment.gumroad.saju || {}).fields || {};
      if (f.birth && saju.birthText) u.searchParams.set(f.birth, saju.birthText);
      /* 이 창에서 보여 준 이름 그대로 결제창 'Name for Hangul calligraphy' 칸을 채운다. */
      if (f.name && named) u.searchParams.set(f.name, state.name || '');
    }
    if (state.giftTo.on) {
      u.searchParams.set('gift', '1');
      if (state.giftTo.name) u.searchParams.set('gift_to', state.giftTo.name);
      u.searchParams.set('gift_message', [state.gift, state.from ? 'from ' + state.from : ''].filter(Boolean).join(' — '));
    }
    if (state.pkg[state.tab] === 'case') u.searchParams.set('case_model', state.caseModel);
    if (state.tab === 'portrait') {
      u.searchParams.set('character', currentChar().name);
      u.searchParams.set('subject', catLabel(currentChar().cat));
      u.searchParams.set('pbg', state.pbg);
      u.searchParams.set('placement', state.place.portrait);
      u.searchParams.set('seal', currentSeal().id === 'none' ? 'None' : currentSeal().name);
      if (currentSeal().id === 'none') u.searchParams.set('seal_option', 'none');
    }
    if (state.tab === 'calligraphy') {
      u.searchParams.set('brush', currentBrush().name);
      u.searchParams.set('ground', currentBg().name);
      u.searchParams.set('placement', state.place.calligraphy);
      u.searchParams.set('seal', currentSeal().id === 'none' ? 'None' : currentSeal().name);
      if (currentSeal().id === 'none') u.searchParams.set('seal_option', 'none');
    }
    /* 사주는 이름·생년월일만 보낸다 — 붓·바탕·위치는 사주 원본이 따로 정한다. */
    return u.toString();
  } catch (e) { return t.product; }
}

/* ───────────── 8. OPTION LINKS / URL / VIEWS ───────────── */
function optionQuery(tab) {
  const q = new URLSearchParams();
  q.set('tab', tab);
  q.set('pkg', state.pkg[tab]);
  if (tab === 'portrait') { q.set('char', state.char); q.set('pbg', state.pbg); q.set('seal', state.seal); }
  else { q.set('brush', state.script); q.set('seal', state.seal); q.set('bg', state.bg); }
  q.set('place', state.place[tab]);
  q.set('tone', state.ctone);
  return '?' + q.toString();
}
function refreshOptionLinks() {
  $$('.opts[data-tab]').forEach(group => {
    const tab = group.dataset.tab;
    $$('a.opt', group).forEach(a => {
      a.href = location.pathname + (() => {
        const q = new URLSearchParams();
        q.set('tab', tab);
        q.set('pkg', a.dataset.pkg);
        if (tab === 'portrait') { q.set('char', state.char); q.set('pbg', state.pbg); q.set('seal', state.seal); }
        else { q.set('brush', state.script); q.set('seal', state.seal); q.set('bg', state.bg); }
        q.set('place', state.place[tab]);
        q.set('tone', state.ctone);
        if (state.nameSize !== 'md') q.set('size', state.nameSize);
        if (state.nameColor !== 'auto') q.set('ncolor', state.nameColor);
        if (state.name && state.name !== 'Sophia') q.set('name', state.name);
        if (state.isGift) q.set('gift', '1');
        return '?' + q.toString();
      })() + '#studio';
    });
  });
}
let urlTimer;
function queueUrl() {
  clearTimeout(urlTimer);
  urlTimer = setTimeout(writeUrl, 220);
}
function writeUrl() {
  /* 사주는 스튜디오 탭이 아니다 — 주소에 tab=saju 를 남기지 않는다(새로 고치면 초상화로 돌아간다). */
  if (state.tab !== 'portrait' && state.tab !== 'calligraphy') return;
  const q = new URLSearchParams();
  q.set('tab', state.tab);
  q.set('pkg', state.pkg[state.tab]);
  if (state.tab === 'portrait') { q.set('char', state.char); q.set('pbg', state.pbg); q.set('seal', state.seal); }
  else { q.set('brush', state.script); q.set('seal', state.seal); q.set('bg', state.bg); }
  q.set('place', state.place[state.tab]);
  q.set('tone', state.ctone);
  if (state.nameSize !== 'md') q.set('size', state.nameSize);
  if (state.nameColor !== 'auto') q.set('ncolor', state.nameColor);
  if (state.name && state.name !== 'Sophia') q.set('name', state.name);
  if (state.isGift) q.set('gift', '1');
  const next = location.pathname + '?' + q.toString() + (location.hash || '#portrait');
  if (next !== location.pathname + location.search + location.hash) history.replaceState(null, '', next);
}

const VIEWS = ['portrait','name','saju','studio','faq','contact','privacy'];
function showView(v) {
  if (!VIEWS.includes(v)) v = 'portrait';
  $$('.view').forEach(s => s.classList.toggle('on', s.id === v));
  $$('header nav a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#') || a.hasAttribute('data-track') || a.hasAttribute('data-gift')) return;
    if (href.slice(1) === v) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.body.dataset.view = v;
  window.scrollTo(0, 0);
  syncMbar();
  if (v === 'studio' || v === 'name') {
    requestAnimationFrame(() => {
      fitStage(el.stageMain);
      if (el.pvPoster) fitStage(null, el.pvPoster);
    });
  }
}
function syncMbar() {
  const bar = document.getElementById('mbar');
  if (!bar) return;
  bar.classList.toggle('is-on', document.body.dataset.view === 'studio');
  if (!bar.classList.contains('is-on')) return;
  const pkg = currentPkg();
  const img = state.tab === 'portrait' ? `assets/thumbs/${currentChar().art}.webp` : `assets/bg/${currentBg().img}.webp`;
  bar.querySelector('img').src = img;
  bar.querySelector('.mbar-meta b').textContent = state.tab === 'portrait' ? currentChar().name : 'Hangul calligraphy';
  bar.querySelector('.mbar-meta span').textContent = `${state.ko || '이름'} · ${pkg.name}`;
  bar.querySelector('.mbar-right b').textContent = money(pkg.price);
}

function readParams() {
  const q = new URLSearchParams(location.search);
  const tab = q.get('tab');
  if (tab === 'calligraphy' || tab === 'name') state.tab = 'calligraphy';
  else if (tab === 'portrait') state.tab = 'portrait';
  const pkg = q.get('pkg');
  if (pkg && PACKAGES[state.tab].some(p => p.id === pkg)) state.pkg[state.tab] = pkg;
  /* 나이 선택은 없어졌다 — 예전 링크의 ?age= 는 무시하고 캐릭터만 따른다. */
  const ch = q.get('char');
  if (ch && byId(ch)) state.char = ch;
  const brush = q.get('brush') || q.get('script');
  if (brush && BRUSHES.some(b => b.id === brush)) state.script = brush;
  const seal = q.get('seal');
  if (seal && SEALS.some(s => s.id === seal)) state.seal = seal;
  const bg = q.get('bg');
  if (bg && BACKGROUNDS.some(b => b.id === bg)) state.bg = bg;
  const tone = q.get('tone') || q.get('ctone');
  if (tone && TONES.some(t => t.id === tone)) state.ctone = tone;
  const pbg = q.get('pbg');
  if (pbg && PORTRAIT_BGS.some(b => b.id === pbg)) state.pbg = pbg;
  /* 이름 위치 — Top right/left(초상화), Centred/Corner block(캘리그라피). 링크로도 그대로 이어진다. */
  const place = q.get('place') || q.get('placement');
  if (place) {
    const list = PLACEMENTS[state.tab] || [];
    const hit = list.find(p => p.id === place) ||
                list.find(p => (place === 'topright' || place === 'top-right' || place === 'tr') && p.id === 'tr') ||
                list.find(p => (place === 'topleft' || place === 'top-left' || place === 'tl') && p.id === 'tl');
    if (hit) state.place[state.tab] = hit.id;
  }
  const size = q.get('size') || q.get('name_size');
  if (size && SIZES.some(s => s.id === size)) state.nameSize = size;
  const ncolor = q.get('ncolor') || q.get('name_color');
  if (ncolor && NAME_COLORS.some(c => c.id === ncolor)) state.nameColor = ncolor;
  const name = q.get('name');
  if (name) { state.name = name; state.ko = transliterate(name); }
  /* 선물 모드: ?gift=1 이면 주문 검토의 'Send as a gift' 가 켜진 채로 열린다. */
  const gift = (q.get('gift') || '').toLowerCase();
  if (gift === '1' || gift === 'true' || gift === 'yes' || gift === 'on') state.isGift = true;
  state.giftTo.on = state.isGift;
  if (state.cat !== 'all' && !charactersFor(state.cat).length) state.cat = 'all';
}

/* ───────────── 9. EVENTS ───────────── */
function toast(msg) {
  if (!el.toast) return;
  el.toast.textContent = msg;
  el.toast.classList.add('is-on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.toast.classList.remove('is-on'), 3400);
}

function selectChar(id) {
  const c = byId(id);
  if (!c) return;
  state.char = id;
  syncSelections();
}

function setFilter(cat) {
  state.cat = cat;
  const allowed = charactersFor(state.cat);
  if (allowed.length && !allowed.some(c => c.id === state.char)) state.char = allowed[0].id;
  renderFilters(); renderStudioGrid(); renderPortraitStrip(); syncSelections();
}

/* 첫 화면 Most loved — 대표작으로 바로 이동·선택 */
/* 가장 사랑받는 카드 · 선물 연출컷 → 캐릭터 필터 */
const QUICK_FILTERS = { pet: 'dog', dog: 'dog', royal: 'men', king: 'men', queen: 'women', women: 'women', men: 'men' };
function startQuick(kind) {
  if (kind === 'name') { location.hash = 'name'; return; }
  state.tab = 'portrait';
  /* 폰케이스 연출컷 — 케이스 형식으로 스튜디오를 열어 바로 보여준다 */
  if (kind === 'case') {
    /* 라디오를 실제로 체크해 형식 선택 UI와 상태를 함께 맞춘다 */
    const radio = document.querySelector('#portraitPkgs input[value="case"]');
    if (radio) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      state.pkg.portrait = 'case';
      syncSelections();
    }
    if (location.hash === '#studio') showView('studio');
    else location.hash = '#studio';
    return;
  }
  setFilter(QUICK_FILTERS[kind] || 'men');
  const bench = document.querySelector('.pv-workbench');
  if (bench) {
    requestAnimationFrame(() => bench.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
}

function setBrush(id) { state.script = id; syncSelections(); }
function setSeal(id) { state.seal = id; syncSelections(); }
/* 이름 없이 — 이름 글씨를 통째로 빼고 그림만 남긴다 */
function setNoName(on) {
  state.noName = !!on;
  if (!state.noName && !String(state.ko || '').trim()) {
    state.name = state.name || 'Sophia';
    state.ko = transliterate(state.name);
  }
  syncSelections();
}
function setBg(id) { state.bg = id; syncSelections(); }
function setTone(id) { state.ctone = id; syncSelections(); }
function setPbg(id) { state.pbg = id; syncSelections(); }
function setSize(id) { state.nameSize = id; syncSelections(); }
function setNameColor(id) { state.nameColor = id; syncSelections(); }
function setPlace(id, tab) { state.place[tab || state.tab] = id; syncSelections(); }

function blockConsent() {
  const boxes = $$('[data-consent-box]');
  const box = boxes.find(b => !b.hidden && b.offsetParent !== null)
    || boxes.find(b => !b.hidden)
    || boxes[0];
  toast('Please confirm you are the parent or guardian to continue.');
  if (!box) return;
  const warn = $('[data-consent-warn]', box);
  if (warn) warn.hidden = false;
  box.classList.add('is-alert');
  box.scrollIntoView({ block: 'center', behavior: 'smooth' });
  setTimeout(() => box.classList.remove('is-alert'), 1800);
}

/* 사주 Review 를 열기 전에 보던 스튜디오 탭 — 창을 닫으면 그 탭으로 되돌린다. */
let preSajuTab = 'portrait';
function openReview() {
  if (state.tab === 'portrait' && isChild() && !state.consent) { blockConsent(); return; }
  el.reviewModal.classList.add('is-open');
  el.reviewModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  renderStage(); renderSummary();
  const close = $('.modal-close', el.reviewModal);
  if (close) close.focus();
}
function closeReview() {
  el.reviewModal.classList.remove('is-open');
  el.reviewModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  /* 사주에서 열었던 창은 스튜디오 탭 상태를 그대로 돌려놓는다. */
  if (state.tab === 'saju') {
    state.tab = PACKAGES[preSajuTab] ? preSajuTab : 'portrait';
    syncSelections();
  }
}

function openTrack(prefill) {
  if (el.reviewModal && el.reviewModal.classList.contains('is-open')) closeReview();
  el.trackModal.classList.add('is-open');
  el.trackModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  if (prefill && !el.trackOrder.value) el.trackOrder.value = prefill;
  setTimeout(() => el.trackOrder.focus(), 40);
}
function closeTrack() {
  el.trackModal.classList.remove('is-open');
  el.trackModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function bind() {
  /* hash router */
  window.addEventListener('hashchange', () => showView(location.hash.slice(1)));

  /* 저작권 보호: 갤러리·미리보기 이미지의 우클릭 저장과 드래그 저장을 막는다. */
  const protectTarget = e => e.target && e.target.closest && e.target.closest('img, .art-frame, .poster, .case-mock, .ex, .stage-host, .review-visual');
  document.addEventListener('contextmenu', e => {
    if (!protectTarget(e)) return;
    e.preventDefault();
    toast('© SOO & SEAL — this preview is protected. For a clean copy, send us a note on the Contact page.');
  });
  document.addEventListener('dragstart', e => {
    if (protectTarget(e)) e.preventDefault();
  });

  /* tabs */
  $$('.tab').forEach(t => t.addEventListener('click', () => { state.tab = t.dataset.tab; syncSelections(); }));

  /* global delegated clicks */
  document.addEventListener('click', e => {
    const opt = e.target.closest('.opts a.opt');
    if (opt) {
      /* 일반 형식 카드는 data-tab, 사주 카드는 data-order-tab — 둘 다 Review order 로 간다. */
      const group = opt.closest('.opts');
      const tab = group.dataset.tab || group.dataset.orderTab;
      if (!tab) return;
      e.preventDefault();
      if (tab === 'portrait' && isChild() && !state.consent) { blockConsent(); return; }
      /* 사주에서 열었으면 창을 닫을 때 돌아갈 스튜디오 탭을 기억해 둔다. */
      if (tab === 'saju' && state.tab !== 'saju') preSajuTab = state.tab;
      state.tab = tab;
      state.pkg[tab] = opt.dataset.pkg;
      syncSelections();
      /* 본 페이지에서 고른 그대로 바로 주문 확인창 — 스튜디오 폼은 건너뛴다. */
      openReview();
      return;
    }
    if (e.target.closest('[data-track]')) { e.preventDefault(); openTrack(); return; }
    if (e.target.closest('[data-gift]')) { e.preventDefault(); startGift(); return; }
    if (e.target.closest('[data-privacy]')) { e.preventDefault(); location.hash = 'privacy'; return; }

    const qs = e.target.closest('[data-start]'); if (qs) { startQuick(qs.dataset.start); return; }
    const ch = e.target.closest('[data-char]'); if (ch) { selectChar(ch.dataset.char); return; }
    const fl = e.target.closest('[data-filter]'); if (fl) { setFilter(fl.dataset.filter); return; }
    const br = e.target.closest('[data-brush]'); if (br) { setBrush(br.dataset.brush); return; }
    const sl = e.target.closest('[data-seal]'); if (sl) { setSeal(sl.dataset.seal); return; }
    const bg = e.target.closest('[data-bg]'); if (bg) { setBg(bg.dataset.bg); return; }
    const tn = e.target.closest('[data-ctone]'); if (tn) { setTone(tn.dataset.ctone); return; }
    const pb = e.target.closest('[data-pbg]'); if (pb) { setPbg(pb.dataset.pbg); return; }
    const sz = e.target.closest('[data-size]'); if (sz) { setSize(sz.dataset.size); return; }
    const nc = e.target.closest('[data-ncolor]'); if (nc) { setNameColor(nc.dataset.ncolor); return; }
    const pl = e.target.closest('[data-place]'); if (pl) { setPlace(pl.dataset.place, pl.dataset.placeTab); return; }

    const nn = e.target.closest('[data-noname]');
    if (nn) { setNoName(!state.noName); return; }

    const pf = e.target.closest('[data-pvframe]');
    if (pf) { state.pvFrame = pf.dataset.pvframe; syncSelections(); return; }

    const arr = e.target.closest('.arr');
    if (arr) {
      const strip = arr.dataset.rail
        ? document.querySelector(arr.dataset.rail)
        : (arr.closest('.name-block') || arr.parentNode).querySelector('.strip');
      if (strip) strip.scrollBy({ left: Number(arr.dataset.dir) * strip.clientWidth * 0.8, behavior: 'smooth' });
      return;
    }
    const closeR = e.target.closest('[data-close-review]'); if (closeR) { closeReview(); return; }
    const closeT = e.target.closest('[data-close-track]'); if (closeT) { closeTrack(); return; }
  });

  /* phone case model */
  document.addEventListener('change', e => {
    const sel = e.target.closest('[data-case-model]');
    if (sel) { state.caseModel = sel.value; syncSelections(); }
  });

  /* consent checkboxes */
  document.addEventListener('change', e => {
    const box = e.target.closest('[data-consent]');
    if (box) {
      state.consent = box.checked;
      const warn = $('[data-consent-warn]', box.closest('[data-consent-box]'));
      if (warn) warn.hidden = box.checked;
      $$('[data-consent]').forEach(c => { c.checked = box.checked; });
    }
  });

  /* name inputs */
  [el.enName, el.enName2, el.nmName, el.pvName].forEach(input => {
    if (!input) return;
    input.addEventListener('input', () => {
      state.name = input.value;
      state.noName = false;
      [el.enName, el.enName2, el.nmName, el.pvName].forEach(other => {
        if (other && other !== input && other.value !== input.value) other.value = input.value;
      });
      clearTimeout(input._t);
      input._t = setTimeout(() => { state.ko = transliterate(state.name); syncSelections(); }, 100);
    });
  });

  /* gift note */
  const setGift = (val, src) => {
    state.gift = val;
    [el.giftMsg, el.giftMsg2].forEach(t => { if (t && t !== src) t.value = val; });
    [el.giftCount, el.giftCount2].forEach(c => { if (c) c.textContent = `${val.length} / 120`; });
    clearTimeout(setGift._t); setGift._t = setTimeout(syncSelections, 150);
  };
  [el.giftMsg, el.giftMsg2].forEach(t => { if (t) t.addEventListener('input', () => setGift(t.value, t)); });
  const setFrom = (val, src) => {
    state.from = val;
    [el.giftFrom, el.giftFrom2].forEach(t => { if (t && t !== src) t.value = val; });
    clearTimeout(setFrom._t); setFrom._t = setTimeout(syncSelections, 150);
  };
  [el.giftFrom, el.giftFrom2].forEach(t => { if (t) t.addEventListener('input', () => setFrom(t.value, t)); });

  /* photo */
  const openFile = () => el.photoInput.click();
  const browse = $('#browseBtn'); if (browse) browse.addEventListener('click', openFile);
  const replace = $('#photoReplace'); if (replace) replace.addEventListener('click', openFile);
  const remove = $('#photoRemove'); if (remove) remove.addEventListener('click', removePhoto);
  if (el.rvPhotoBtn) el.rvPhotoBtn.addEventListener('click', openFile);
  if (el.rvCaseModel) el.rvCaseModel.addEventListener('change', () => { state.caseModel = el.rvCaseModel.value; syncSelections(); });
  if (el.photoInput) el.photoInput.addEventListener('change', e => handlePhoto(e.target.files[0]));
  if (el.dropZone) {
    ['dragenter','dragover'].forEach(ev => el.dropZone.addEventListener(ev, e => { e.preventDefault(); el.dropZone.classList.add('is-drag'); }));
    ['dragleave','drop'].forEach(ev => el.dropZone.addEventListener(ev, e => { e.preventDefault(); el.dropZone.classList.remove('is-drag'); }));
    el.dropZone.addEventListener('drop', e => handlePhoto(e.dataTransfer.files[0]));
    el.dropZone.addEventListener('click', e => { if (!e.target.closest('.photo-added') && !e.target.closest('.link')) openFile(); });
  }

  /* packages */
  ['portraitPkgs','calliPkgs'].forEach(id => {
    const box = document.getElementById(id); if (!box) return;
    box.addEventListener('change', e => {
      if (!e.target.matches('input[type="radio"]')) return;
      state.pkg[id === 'portraitPkgs' ? 'portrait' : 'calligraphy'] = e.target.value;
      syncSelections();
    });
  });

  /* review modal */
  if (el.reviewBtn) el.reviewBtn.addEventListener('click', openReview);
  const mbarBtn = document.getElementById('mbarBtn'); if (mbarBtn) mbarBtn.addEventListener('click', openReview);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (el.reviewModal && el.reviewModal.classList.contains('is-open')) closeReview();
    if (el.trackModal && el.trackModal.classList.contains('is-open')) closeTrack();
  });

  /* gift delivery */
  if (el.giftToggle) {
    const syncGift = () => setGiftMode(el.giftToggle.checked, { silent: true });
    el.giftToggle.addEventListener('change', syncGift);
    [[el.giftName,'name'],[el.giftEmail,'email'],[el.giftAddr,'addr'],[el.giftCity,'city'],[el.giftZip,'zip'],[el.giftCountry,'country'],[el.giftHide,'hide']]
      .forEach(([node, key]) => {
        if (!node) return;
        const upd = () => { state.giftTo[key] = node.type === 'checkbox' ? node.checked : node.value; renderSummary(); };
        node.addEventListener('input', upd);
        node.addEventListener('change', upd);
      });
  }

  /* gift mode banner: turn off */
  if (el.giftModeOff) el.giftModeOff.addEventListener('click', () => setGiftMode(false));

  /* pay — 실물은 배송지를 서버에 맡겨 ship_id 만 붙여 넘긴다. 디지털은 링크 그대로 이동. */
  if (el.payBtn) el.payBtn.addEventListener('click', startPhysicalCheckout);

  /* 배송지 — 국가를 바꾸면 주/도 드롭박스와 배송료가 함께 바뀐다. 입력값은 즉시 저장. */
  if (el.shipCountry) el.shipCountry.addEventListener('change', () => {
    ship.country = el.shipCountry.value;
    if (!STATE_LISTS[ship.country]) ship.state = '';
    saveShip();
    renderSummary();            // 요약의 Shipping 행·At checkout 금액까지 함께 갱신
  });
  if (el.shipState) el.shipState.addEventListener('change', () => readShipField('state', el.shipState));
  [[el.shipName, 'name'], [el.shipAddr, 'addr'], [el.shipCity, 'city'],
   [el.shipZip, 'zip'], [el.shipPhone, 'phone'], [el.shipStateText, 'stateText']]
    .forEach(([node, key]) => {
      if (!node) return;
      node.addEventListener('input', () => readShipField(key, node));
      node.addEventListener('change', () => readShipField(key, node));
    });

  /* track */
  if (el.trackForm) el.trackForm.addEventListener('submit', submitTrack);

  /* contact / inquiry */
  const inqForm = document.getElementById('inquiryForm');
  if (inqForm) inqForm.addEventListener('submit', submitInquiry);

  /* resize */
  let rz;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { fitStage(el.stageMain); if (el.stageModal) fitStage(el.stageModal); const p = el.pvPoster; if (p) fitStage(null, p); }, 140);
  });

}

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
    syncSelections();
    toast('Photo added — the preview now follows this reference.');
  };
  reader.readAsDataURL(file);
}
function removePhoto() {
  state.photo = null; state.photoName = ''; state.photoMeta = '';
  el.photoInput.value = '';
  el.uploadFilled.hidden = true; el.uploadEmpty.hidden = false;
  syncSelections();
}

/* ───────────── 9. SAJU ───────────── */
const STEMS = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const SROM  = ['Jiǎ','Yǐ','Bǐng','Dīng','Wù','Jǐ','Gēng','Xīn','Rén','Guǐ'];
const SE = [0,0,1,1,2,2,3,3,4,4];
const BR = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const BROM = ['Zǐ','Chǒu','Yín','Mǎo','Chén','Sì','Wǔ','Wèi','Shēn','Yǒu','Xū','Hài'];
const BE = [4,2,0,0,2,1,1,2,3,3,2,4];
const EN = ['Wood','Fire','Earth','Metal','Water'];
const EK = ['wood','fire','earth','metal','water'];
const MO = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DM = [
  'Yang Wood is the tall tree: one direction, no bending, and shade for whoever stands under it. You are built to begin things and to be the trunk other people lean on.',
  'Yin Wood is the vine and the grass: soft enough to move with the wind, stubborn enough to come back. You find the way around what will not open.',
  'Yang Fire is the sun: open, warm and impossible to miss. You light a room quickly and say the thing everyone else was thinking.',
  'Yin Fire is the candle and the hearth: small, steady, and warmer the closer someone stands. You read people in the dark and keep them company there.',
  'Yang Earth is the mountain: slow, composed and hard to move. People hand you weight without asking, and you carry it quietly, sometimes longer than you should.',
  'Yin Earth is garden soil: patient, detailed and quietly productive. You make things grow without needing to be seen doing it.',
  'Yang Metal is the blade: direct, decisive and clear about its edges. You cut through confusion faster than most and prefer a plain answer to a polite one.',
  'Yin Metal is the jewel: precise, refined and quick to notice quality. You have a sharp eye for what is well made, and a strong sense of your own worth.',
  'Yang Water is the river: wide, moving and hard to hold. You gather ideas and people as you go, and you need room to change course.',
  'Yin Water is rain and mist: quiet, intuitive and quietly penetrating. You take in what is not said and arrive at answers by a route you cannot always explain.'
];
const REC = [
  { bg:['bamboo','Bamboo','assets/bg/bg-bamboo.webp','Green ink and a growing thing'], seal:['bamboo','Bamboo','assets/img/seal-bamboo.png','Cut in an upright wood stroke'], f:['emerald-queen','Emerald queen','assets/thumbs/art-39-emerald-queen.webp','Green silk, a wood palette'], m:['bamboo-scholar','Bamboo scholar','assets/thumbs/art-42-bamboo-scholar.webp','A scholar standing in bamboo'], n:['bamboo-scholar','Bamboo scholar','assets/thumbs/art-42-bamboo-scholar.webp','A scholar standing in bamboo'] },
  { bg:['plum','Ink plum','assets/bg/bg-plum.webp','Blossom drawn in vermilion'], seal:['dragon','Dragon','assets/img/seal-dragon.png','A dragon in seal red'], f:['queen','Queen','assets/thumbs/art-02-queen.webp','Red silk and gold'], m:['king','King','assets/thumbs/art-01-king.webp','A crimson dragon robe'], n:['queen','Queen','assets/thumbs/art-02-queen.webp','Red silk and gold'] },
  { bg:['hanji','Hanji paper','assets/bg/bg-hanji.webp','Warm paper, an earth ground'], seal:['taeguk','Taeguk','assets/img/seal-taeguk.png','The still centre'], f:['noble-lady','Noble lady','assets/thumbs/art-06-noble-lady.webp','A pale hanbok, earth tones'], m:['artist-scholar','Artist scholar','assets/thumbs/art-53-artist-scholar.webp','An orchid painted on paper'], n:['noble-lady','Noble lady','assets/thumbs/art-06-noble-lady.webp','A pale hanbok, earth tones'] },
  { bg:['navy','Navy & gold','assets/bg/bg-navy.webp','Gold leaf on deep navy'], seal:['crane','Crane','assets/img/seal-crane.png','A white crane, clean lines'], f:['sunglasses-queen','Sunglasses queen','assets/thumbs/art-45-sunglasses-queen.webp','A modern metal sheen'], m:['moonlight-nobleman','Moonlight nobleman','assets/thumbs/art-67-moonlight-nobleman.webp','A nobleman under the moon'], n:['moonlight-nobleman','Moonlight nobleman','assets/thumbs/art-67-moonlight-nobleman.webp','A nobleman under the moon'] },
  { bg:['moon','Moonlight','assets/bg/bg-moon.webp','Moonlight on still water'], seal:['clouds','Clouds','assets/img/seal-clouds.png','Rain, drawn in one curve'], f:['reading-queen','Reading queen','assets/thumbs/art-26-reading-queen.webp','Ink and deep shadow'], m:['subway-scholar','Subway scholar','assets/thumbs/art-25-subway-scholar.webp','A traveller in the current'], n:['reading-queen','Reading queen','assets/thumbs/art-26-reading-queen.webp','Ink and deep shadow'] }
];
const RAD = Math.PI / 180;
const TERMS = [[285,1,6,1],[315,2,4,2],[345,3,6,3],[15,4,5,4],[45,5,6,5],[75,6,6,6],[105,7,7,7],[135,8,8,8],[165,9,8,9],[195,10,8,10],[225,11,7,11],[255,12,7,0]];

function jdn(y,m,d){ const a=Math.floor((14-m)/12), y2=y+4800-a, m2=m+12*a-3;
  return d+Math.floor((153*m2+2)/5)+365*y2+Math.floor(y2/4)-Math.floor(y2/100)+Math.floor(y2/400)-32045; }
function sunLong(jd){ const T=(jd-2451545)/36525,
  L0=280.46646+36000.76983*T+0.0003032*T*T,
  M=357.52911+35999.05029*T-0.0001537*T*T,
  C=(1.914602-0.004817*T-0.000014*T*T)*Math.sin(M*RAD)+(0.019993-0.000101*T)*Math.sin(2*M*RAD)+0.000289*Math.sin(3*M*RAD),
  om=125.04-1934.136*T;
  return ((L0+C-0.00569-0.00478*Math.sin(om*RAD))%360+360)%360; }
function diffJ(jd,t){ let x=(sunLong(jd)-t+540)%360; if (x<0) x+=360; return x-180; }
function termJD(y,m,d,t){ let lo=jdn(y,m,d)-8.5, hi=jdn(y,m,d)+7.5, mid;
  for (let i=0;i<48;i++){ mid=(lo+hi)/2; if (diffJ(mid,t)<0) lo=mid; else hi=mid; } return (lo+hi)/2; }

function computeSaju(y,m,d,hb,unknown){
  const hh = unknown ? 0 : hb*2;
  const birthJD = Date.UTC(y,m-1,d,hh-9,0,0)/86400000 + 2440587.5;
  const ip = termJD(y,2,4,315), syear = birthJD>=ip?y:y-1, yi = ((syear-4)%60+60)%60;
  const bounds = [];
  for (let yy=y-1; yy<=y+1; yy++) for (let i=0;i<12;i++){ const t=TERMS[i]; bounds.push([termJD(yy,t[1],t[2],t[0]), t[3]]); }
  bounds.sort((a,b)=>a[0]-b[0]);
  let last=null; for (const b of bounds) if (b[0]<=birthJD) last=b;
  const mb = last[1], ord = ((mb-2)+12)%12, ms = (yi%10*2+2+ord)%10;
  const dj = jdn(y,m,d), dayIdx = ((dj+49)%60+60)%60, ds = dayIdx%10;
  const hour = unknown ? null : { stem:(ds*2+hb)%10, branch:hb };
  const P = { year:{stem:yi%10,branch:yi%12}, month:{stem:ms,branch:mb}, day:{stem:ds,branch:dayIdx%12}, hour };
  const cnt=[0,0,0,0,0];
  Object.values(P).forEach(p => { if (!p) return; cnt[SE[p.stem]]++; cnt[BE[p.branch]]++; });
  return { pillars:P, counts:cnt };
}
const pad2 = n => (n<10?'0':'')+n;
const hourRange = b => { const s=(b*2+23)%24, e=(b*2+1)%24; return pad2(s)+':00–'+pad2(e)+':00'; };
const listEN = a => a.length<2 ? (a[0]||'') : a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const enName = k => EN[k];

function balanceOf(c){
  let total=0, max=0, min=99;
  const strong=[], thin=[], zero=[];
  c.forEach(v => { total+=v; if (v>max) max=v; if (v<min) min=v; });
  c.forEach((v,i) => { if (v===max) strong.push(i); if (v===0) zero.push(i); });
  c.forEach((v,i) => { if (v===min && v>0) thin.push(i); });
  const weak = zero.length ? zero : thin;
  let text = (strong.length===1 ? EN[strong[0]]+' carries the most weight here' : listEN(strong.map(enName))+' carry the most weight here') + '. ';
  if (zero.length) text += (zero.length===1 ? EN[zero[0]]+' never appears at all' : listEN(zero.map(enName))+' never appear at all') + '. ';
  else text += (thin.length===1 ? 'The thinnest thread is '+EN[thin[0]] : 'The thinnest threads are '+listEN(thin.map(enName))) + '. ';
  text += 'Saju does not remove the loudest element; it feeds the quietest one, so the whole chart can move.';
  return { strong, weak, weakIdx:weak[0], text };
}

function pilHTML(label, p, note){
  if (!p) return '';
  const a=SE[p.stem], b=BE[p.branch];
  return `<div class="pil"><span class="cap">${label}</span>
    <div class="ch"><b style="color:var(--el-${EK[a]})">${STEMS[p.stem]}</b><span>${SROM[p.stem]}<em style="color:var(--el-${EK[a]})">${EN[a]}</em></span></div>
    <div class="ch"><b style="color:var(--el-${EK[b]})">${BR[p.branch]}</b><span>${BROM[p.branch]}<em style="color:var(--el-${EK[b]})">${EN[b]}</em></span></div>
    <small>${note}</small></div>`;
}
function recBtn(kind, d, tab, isSeal){
  return `<button type="button" class="rec" data-pick-kind="${kind}" data-pick="${d[0]}" data-pick-tab="${tab}">
    <span class="thumb${isSeal?' sq':''}"><img src="${d[2]}" alt="" loading="lazy"></span>
    <span class="rc"><small>${kind}</small><b>${d[1]}</b><em>${d[3]}</em></span><span class="go" aria-hidden="true">→</span></button>`;
}
function tagHTML(label, idx){ return `<span class="tag"><i style="background:var(--el-${EK[idx]})"></i><b>${label}</b> ${EN[idx]}</span>`; }

function renderSaju(r, y, m, d, hb, gender, unknown){
  const P=r.pillars, c=r.counts, bal=balanceOf(c);
  const out = document.getElementById('sajuOut');
  const meta = `${d} ${MO[m-1]} ${y} · ${unknown?'hour unknown':BR[hb]+' hour, '+hourRange(hb)}` + (gender==='Prefer not to say'?'':` · ${gender}`);
  const wi = bal.weakIdx, R = REC[wi], pick = gender==='Male' ? 'm' : (gender==='Female' ? 'f' : 'n');
  const pl = [STEMS[P.year.stem]+BR[P.year.branch], STEMS[P.month.stem]+BR[P.month.branch], STEMS[P.day.stem]+BR[P.day.branch], P.hour?STEMS[P.hour.stem]+BR[P.hour.branch]:'—'].join(' · ');

  let h = `<p class="meta">${meta}</p>`;
  h += '<div><h3>Four pillars</h3><p class="sub">One stem over one branch in each pillar. Read left to right: ancestry, parents and work, the self, later life.</p><div class="pilots">';
  h += pilHTML('Year', P.year, 'Ancestry · early life');
  h += pilHTML('Month', P.month, 'Parents · working life');
  h += pilHTML('Day', P.day, 'Self · partnership');
  h += P.hour ? pilHTML('Hour', P.hour, 'Children · later years')
    : '<div class="pil unknown"><span class="cap">Hour</span><div class="ch"><b>—</b><span>Unknown<em>hour pillar open</em></span></div><small>Six characters read</small></div>';
  h += '</div>';
  if (!P.hour) h += '<p class="note">No birth time, so the hour pillar stays open and the reading is drawn from six characters instead of eight.</p>';
  h += '</div>';

  let total=0; c.forEach(v => total+=v);
  let bars='', tags='';
  for (let i=0;i<5;i++){
    const pct = Math.round(c[i]/total*100), w = c[i] ? Math.max(4,pct) : 0;
    bars += `<div class="el"><span>${EN[i]}</span><div class="track"><i style="width:${w}%;background:var(--el-${EK[i]})"></i></div><span class="num">${c[i]} · ${pct}%</span></div>`;
  }
  bal.strong.forEach(i => tags += tagHTML('Strongest', i));
  bal.weak.forEach(i => tags += tagHTML('Needs support', i));
  h += `<div><h3>Five elements</h3><p class="sub">Counted across the ${unknown?'six':'eight'} characters, one for each stem and branch.</p><div class="els">${bars}</div><div class="tags">${tags}</div></div>`;

  h += `<div class="read"><div><p class="dm"><span>Day master</span> · ${STEMS[P.day.stem]} ${SROM[P.day.stem]}, ${EN[SE[P.day.stem]]}</p><p>${DM[P.day.stem]}</p></div>
    <div><p class="dm"><span>Balance</span></p><p>${bal.text}</p></div></div>`;

  const birthText = `${d} ${MO[m-1]} ${y}, ${unknown ? 'birth time unknown' : hourRange(hb) + ' (' + BR[hb] + ' hour)'}, ${gender === 'Prefer not to say' ? 'gender not given' : gender}`;
  /* Review order 요약·Gumroad 결제창 미리 채움에 쓸 마지막 입력값을 남긴다. */
  Object.assign(saju, { y, m, d, hb, gender, unknown, birthText });
  h += '<div><h3>Take your reading further</h3><p class="sub">A written reading of your four pillars, made to sit beside your name or your portrait. Checkout opens with your birth details already filled in.</p><div class="opts duo" data-order-tab="saju">';
  h += sajuOpt('Digital Saju Reading + Custom Hangul Print', '$19', 'Your four pillars, element balance and a personal reading, with your name set in Hangul as a print-ready file.', true, 'digital', birthText);
  h += sajuOpt('Framed Saju & Name Keepsake', '$69', 'Your reading, your name in Hangul and a hand-finished seal, framed in walnut and shipped to you.', false, 'framed11', birthText);
  h += '</div></div>';
  out.innerHTML = h;
}
/* 사주 결제 버튼이 여는 주소 — 그 버전이 담긴 Gumroad 결제창으로 직행하고,
   생년월일·시간·성별은 결제창의 'Birth date & time (and gender)' 칸에 미리 채워 보낸다. */
function sajuCheckoutURL(key, birthText){
  const s = CONFIG.payment.gumroad.saju;
  if (!s || !(s.product || s.digitalProduct)) return '';
  const base = (key === 'digital' && s.digitalProduct) ? s.digitalProduct : s.product;
  try {
    const u = new URL(base);
    const opt = (s.versions || {})[key] || '';
    if (opt) u.searchParams.set('option', opt);
    u.searchParams.set('wanted', 'true');
    u.searchParams.set('quantity', '1');
    if (s.fields && s.fields.birth && birthText) u.searchParams.set(s.fields.birth, birthText);
    /* 스튜디오에서 이미 정한 이름을 사주 결제로도 보낸다 — 결제창에서 다시 적지 않아도 되고,
       서버가 한글 이름(ko)을 그대로 받아 그림에 새긴다. */
    const nm = state.noName ? '' : String(state.name || '').trim();
    const ko = state.noName ? '' : String(state.ko || '').trim();
    if (nm) u.searchParams.set('name', nm);
    if (ko) u.searchParams.set('ko', ko);
    if (nm && s.fields && s.fields.name) u.searchParams.set(s.fields.name, nm);
    u.searchParams.set('format', key === 'framed11' ? '11x14-framed' : 'digital-300dpi');
    return u.toString();
  } catch (e) { return base || s.product; }
}
function sajuOpt(title, price, desc, lead, key, birthText){
  const url = sajuCheckoutURL(key, birthText);
  const href = url || '#contact';
  /* 누르면 Review order — 배송지를 한 번 받고 국가별 배송료를 붙인 뒤 결제창으로 간다.
     JS 가 없으면 이 href(Gumroad)로 곧장 가고, 같은 창에서 열려 새 창 차단에 막히지 않는다. */
  return `<a class="opt" href="${href}" data-pkg="${key}"><div><b>${title}${lead?' <small>Most chosen</small>':''}</b><span>${desc}</span></div><p><em>${price}</em><u>${url ? 'Order' : 'Enquire'}</u></p></a>`;
}
/* 사주 탭에서 마지막으로 분석한 입력 — Review order 요약과 결제창 미리 채움에 쓴다.  */
const saju = { y:0, m:0, d:0, hb:0, gender:'', unknown:true, birthText:'' };
function sajuMetaText(){
  if (!saju.y) return 'Birth details entered on the Saju tab';
  return `${saju.d} ${MO[saju.m-1]} ${saju.y} · `
    + (saju.unknown ? 'hour unknown' : BR[saju.hb] + ' hour, ' + hourRange(saju.hb))
    + (saju.gender === 'Prefer not to say' ? '' : ` · ${saju.gender}`);
}
function analyzeSaju(){
  const inp = document.getElementById('sbDate'), out = document.getElementById('sajuOut');
  const dv = inp.value, p = dv ? dv.split('-') : [];
  const y=+p[0], m=+p[1], d=+p[2];
  const tv = document.getElementById('sbTime').value, unknown = tv==='u', hb = unknown?0:+tv;
  const gEl = document.querySelector('input[name="sbGender"]:checked'), gender = gEl ? gEl.value : 'Prefer not to say';
  if (!dv || !y || !m || !d || y<1920 || y>2026) { out.innerHTML = '<p class="err">Please enter a birth date between 1920 and 2026.</p>'; return; }
  renderSaju(computeSaju(y,m,d,hb,unknown), y, m, d, hb, gender, unknown);
}

/* 사주 추천 → 스튜디오 선택 */
function applyPick(kind, value, tab){
  if (kind === 'Background') { state.bg = value; state.tab = 'calligraphy'; }
  else if (kind === 'Seal') { state.seal = value; state.tab = 'calligraphy'; }
  else if (kind === 'Portrait') {
    const c = byId(value);
    if (c) { state.char = value; state.tab = 'portrait'; }
  }
  if (tab === 'portrait' || tab === 'calligraphy') state.tab = tab;
  syncSelections();
  if (location.hash === '#studio') showView('studio'); else location.hash = '#studio';
}

/* ───────────── 10. TRACK ORDER ───────────── */
function stageIndex(stage, label){
  const s = ((stage || '') + ' ' + (label || '')).toLowerCase();
  if (/deliver|도착|배송\s*완료|completed/.test(s)) return 4;
  if (/ship|transit|배송\s*중|출고|dispatch|on the way|in transit/.test(s)) return 3;
  if (/produc|printful|제작|print|framing/.test(s)) return 2;
  if (/proof|시안|review|검수|design|artwork|approval/.test(s)) return 1;
  if (/paid|payment|결제|received|접수|new|confirmed|submitted|주문/.test(s)) return 0;
  return -1;
}
function fmtWhen(v){
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString('en-GB', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}
function trackState(html, bad){
  el.trackOut.innerHTML = `<div class="tstate${bad ? ' bad' : ''}">${html}</div>`;
}
/* ───────────── CONTACT FORM ───────────── */
async function submitInquiry(e){
  e.preventDefault();
  const form = document.getElementById('inquiryForm') || e.target;
  const out = document.getElementById('inqOut');
  const btn = document.getElementById('inqSend');
  const nameEl = document.getElementById('inqName');
  const mailEl = document.getElementById('inqEmail');
  const orderEl = document.getElementById('inqOrder');
  const msgEl = document.getElementById('inqMessage');
  const hpEl = document.getElementById('inqCompany');
  if (!out || !btn) return;
  const name = (nameEl.value || '').trim();
  const email = (mailEl.value || '').trim();
  const order = (orderEl.value || '').trim();
  const message = (msgEl.value || '').trim();
  const say = (cls, html) => { out.innerHTML = `<p class="${cls}">${html}</p>`; };
  if (name.length < 2) { say('bad', 'Please enter your name.'); nameEl.focus(); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { say('bad', 'Please enter a valid email address so we can reply.'); mailEl.focus(); return; }
  if (message.length < 5) { say('bad', 'Please write a little more so we can help.'); msgEl.focus(); return; }
  btn.disabled = true;
  const old = btn.textContent;
  btn.textContent = 'Sending…';
  try {
    const res = await fetch(CONFIG.contact.endpoint, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, order_id: order, message, page: 'site contact form', company: hpEl ? hpEl.value : '' })
    });
    let data = null;
    try { data = await res.json(); } catch (_) { data = null; }
    if (!res.ok || !data || data.ok === false) throw new Error((data && data.error) || 'send failed');
    say('ok', 'Thank you — your message is on its way. A reply comes to <b>' + esc(email) + '</b>, usually within a day.');
    if (form && form.reset) form.reset();
  } catch (err) {
    say('bad', 'Sorry, your message did not go through. Please try again in a moment — or send it again in an hour if it keeps failing.');
  } finally {
    btn.disabled = false;
    btn.textContent = old;
  }
}

async function submitTrack(e){
  e.preventDefault();
  const order = (el.trackOrder.value || '').trim();
  const email = (el.trackEmail.value || '').trim();
  if (!order || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    trackState('<h4>Check the two fields</h4><p>Enter the order number and the email address you used at checkout.</p>', true);
    return;
  }
  el.trackBtn.disabled = true;
  const old = el.trackBtn.textContent;
  el.trackBtn.textContent = 'Checking…';
  el.trackOut.innerHTML = '<p class="tones">Looking up your order…</p>';
  try {
    const u = new URL(CONFIG.tracking.endpoint);
    u.searchParams.set('order_id', order);
    u.searchParams.set('email', email);
    const res = await fetch(u.toString(), { headers: { Accept: 'application/json' }, cache: 'no-store' });
    let data = null;
    try { data = await res.json(); } catch (_) { data = null; }
    if (!res.ok || !data || data.ok === false) {
      const raw = (data && typeof data.error === 'string') ? data.error.trim() : '';
      /* 'not found' 같은 짧은 코드는 그대로 보여 주지 않는다. */
      const msg = raw && raw.length > 16 ? raw : '';
      trackState(`<h4>We couldn’t find that order</h4>
        <p>${msg ? esc(msg) : `No order matches <b>${esc(order)}</b> with that email. Check the order number in your confirmation email — it usually starts with GUM-.`}</p>
        <p>Placed it in the last hour? The status can take a few minutes to appear. Or send us a note on our <a href="#contact">Contact page</a> with your order number.</p>`, true);
      return;
    }
    renderTrack(data);
  } catch (err) {
    trackState(`<h4>We couldn’t reach the tracking service</h4>
      <p>Please check your connection and try again in a moment. If it keeps failing, send us a note on our <a href="#contact">Contact page</a> with your order number and we will answer with the current stage.</p>`, true);
  } finally {
    el.trackBtn.disabled = false;
    el.trackBtn.textContent = old;
  }
}
function renderTrack(d){
  const idx = stageIndex(d.stage, d.stage_label);
  const current = (d.stage_label || '').trim() || (idx >= 0 ? STAGES[idx].en : '');
  let html = `<div class="tstate">
    <span class="tt">Order ${esc(d.order_id || '')}</span>
    <h4>${esc(current || 'Status is being updated')}</h4>
    ${d.product_name ? `<p>${esc(d.product_name)}</p>` : ''}
  </div>`;

  if (idx >= 0) {
    html += '<div class="tprog">';
    STAGES.forEach((s, i) => {
      const cls = i < idx ? 'done' : (i === idx ? 'current' : '');
      html += `<div class="tstep ${cls}"><span class="tdot">${i < idx ? '✓' : i + 1}</span><div><b>${s.en}</b><span>${s.ko}${i === idx ? ' · ' + esc(s.note) : ''}</span></div></div>`;
    });
    html += '</div>';
  } else if (!current) {
    html += '<p class="tones">We found your order. The stage is not published yet — check again shortly or email us.</p>';
  }

  const rows = [];
  if (d.carrier) rows.push(['Carrier', esc(d.carrier)]);
  if (d.tracking_number) rows.push(['Tracking number', `<b>${esc(d.tracking_number)}</b>`]);
  if (d.updated_at) rows.push(['Last update', esc(fmtWhen(d.updated_at))]);
  if (rows.length) {
    html += '<dl class="tmeta">' + rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('') + '</dl>';
  }
  if (d.tracking_url) {
    html += `<a class="btn track-ship" href="${esc(d.tracking_url)}" target="_blank" rel="noopener">Track the parcel →</a>`;
  }
  if (idx === 4) html += '<p class="tones" style="margin-top:12px">Delivered. If anything is not right, write to us and we will make it good.</p>';
  el.trackOut.innerHTML = html;
}

/* 레일 화살표: 넘길 곳이 없으면 흐리게 */
function syncRailArrows(){
  $$('.arr').forEach(btn => {
    const strip = btn.dataset.rail ? document.querySelector(btn.dataset.rail)
      : (btn.closest('.name-block') || btn.parentNode).querySelector('.strip');
    if (!strip) return;
    const max = strip.scrollWidth - strip.clientWidth;
    const dir = Number(btn.dataset.dir) || 1;
    const atEnd = max < 4 || (dir < 0 ? strip.scrollLeft < 4 : strip.scrollLeft > max - 4);
    btn.classList.toggle('is-off', atEnd);
    btn.setAttribute('aria-disabled', atEnd ? 'true' : 'false');
  });
}

/* ───────────── 11. INIT ───────────── */
function init(){
  grab();

  /* 배송지 — 지난번에 적은 주소를 그대로 이어 쓰고, 국가 드롭박스를 채운다. */
  loadShip();
  fillCountryOptions();

  readParams();

  renderFilters();
  renderPortraitStrip();
  renderStudioGrid();
  renderPickers();
  renderPBgs();
  renderNameStyle();
  renderPackages();

  if (el.enName) el.enName.value = state.name;
  if (el.enName2) el.enName2.value = state.name;
  if (el.nmName) el.nmName.value = state.name;
  state.ko = state.ko || transliterate(state.name);

  bind();

  syncRailArrows();
  window.addEventListener('resize', syncRailArrows);
  document.addEventListener('scroll', e => {
    const t = e.target;
    if (t && t.scrollWidth > t.clientWidth + 2) syncRailArrows();
  }, true);

  /* 모바일 하단 바 */
  if (!document.getElementById('mbar')) {
    const bar = document.createElement('div');
    bar.className = 'mbar';
    bar.id = 'mbar';
    bar.innerHTML = `<img src="assets/thumbs/art-02-queen.webp" alt=""><div class="mbar-meta"><b>Queen</b><span>소피아 · 11 × 14 framed</span></div><div class="mbar-right"><b>$99</b><button class="btn main" id="mbarBtn" type="button">Review</button></div>`;
    document.body.appendChild(bar);
    bar.querySelector('#mbarBtn').addEventListener('click', openReview);
  }

  syncSelections();
  showView(location.hash ? location.hash.slice(1) : 'portrait');
  if (document.getElementById('sajuForm')) {
    document.getElementById('sajuForm').addEventListener('submit', e => { e.preventDefault(); analyzeSaju(); });
    document.getElementById('sajuOut').addEventListener('click', e => {
      const b = e.target.closest('.rec');
      if (!b) return;
      applyPick(b.dataset.pickKind, b.dataset.pick, b.dataset.pickTab);
    });
    analyzeSaju();
  }
}

document.addEventListener('DOMContentLoaded', init);
window.SS = { transliterate, computeSaju, state };

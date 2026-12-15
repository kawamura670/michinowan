// ===== 収益化設定（各サービス登録後にIDを入れる） =====
const REVENUE_CONFIG = {
  // Android版の有料機能はGoogle Play Billingで実装し、購入状態を安全に検証すること
  googlePlayProductId: "michinowan_master",

  // Web版の購入ページURL（BOOTH商品ページ、2026-07-20設定）
  // Google Play版としてビルドする際は、Play課金以外への誘導が規約違反になるため必ず空文字に戻すこと
  webPurchaseUrl: "https://michinowan.booth.pm/items/8632094",

  // 楽天アフィリエイトID — https://affiliate.rakuten.co.jp/ で取得
  rakutenAffiliateId: "", // 例: "1234abcd.5678efgh.9012ijkl"

  // Amazonアソシエイト タグ — https://affiliate.amazon.co.jp/ で取得
  amazonTag: "", // 例: "michinoeki-22"
};

function escapeHtml(value){
  return String(value == null ? "" : value)
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;")
    .replace(/'/g,"&#39;");
}

function safeImageDataUrl(value){
  const src=String(value||"").trim();
  return /^data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(src)?src:"";
}

// ===== 定数 =====
const PREF_ORDER = [
  "北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県",
  "茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県",
  "新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県",
  "三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県",
  "鳥取県","島根県","岡山県","広島県","山口県",
  "徳島県","香川県","愛媛県","高知県",
  "福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"
];

const REGIONS = {
  "北海道":["北海道"],"東北":["青森県","岩手県","宮城県","秋田県","山形県","福島県"],
  "関東":["茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県"],
  "中部":["新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県"],
  "近畿":["三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県"],
  "中国":["鳥取県","島根県","岡山県","広島県","山口県"],
  "四国":["徳島県","香川県","愛媛県","高知県"],
  "九州沖縄":["福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"]
};

const PREF_EMOJI = {
  "北海道":"🦌","青森県":"🍎","岩手県":"⛩️","宮城県":"🐄","秋田県":"🌾","山形県":"🍒","福島県":"🍑",
  "茨城県":"🌹","栃木県":"🍓","群馬県":"♨️","埼玉県":"🏯","千葉県":"🥜","東京都":"🗼","神奈川県":"⛵",
  "新潟県":"🍚","富山県":"🏔️","石川県":"🎣","福井県":"🦀","山梨県":"🍇","長野県":"🍎","岐阜県":"🏯","静岡県":"🗻","愛知県":"🏭",
  "三重県":"🦐","滋賀県":"🛶","京都府":"⛩️","大阪府":"🏙️","兵庫県":"🐮","奈良県":"🦌","和歌山県":"🍊",
  "鳥取県":"🏜️","島根県":"⛩️","岡山県":"🍑","広島県":"🍁","山口県":"🐡",
  "徳島県":"🌀","香川県":"🍜","愛媛県":"🍊","高知県":"🐋",
  "福岡県":"🍜","佐賀県":"🏺","長崎県":"⛪","熊本県":"🐻","大分県":"♨️","宮崎県":"🌴","鹿児島県":"🌋","沖縄県":"🌺"
};

const LEVELS = [
  { min: 0,    title: "未踏の旅人",   emoji: "🗾" },
  { min: 1,    title: "はじめの一歩",  emoji: "🎯" },
  { min: 10,   title: "駆け出し旅人",  emoji: "⭐" },
  { min: 50,   title: "探検家",       emoji: "🌟" },
  { min: 100,  title: "みちのわんマスター", emoji: "💫" },
  { min: 200,  title: "ベテラン旅人",  emoji: "🔥" },
  { min: 500,  title: "みちのわんの達人",  emoji: "👑" },
  { min: 1000, title: "全国制覇レジェンド", emoji: "🏆" }
];

const BADGES = [
  { id:"first",  emoji:"🐾", title:"はじめの一歩",    desc:"愛犬と最初の道の駅を訪問",check:v=>v>=1,   max:1 },
  { id:"b10",    emoji:"⭐", title:"10駅達成",        desc:"愛犬と10駅を訪問",       check:v=>v>=10,  max:10 },
  { id:"b50",    emoji:"🌟", title:"50駅達成",        desc:"愛犬と50駅を訪問",       check:v=>v>=50,  max:50 },
  { id:"b100",   emoji:"💫", title:"100駅マスター",   desc:"愛犬と100駅を訪問",      check:v=>v>=100, max:100 },
  { id:"b200",   emoji:"🔥", title:"200駅制覇",       desc:"愛犬と200駅を訪問",      check:v=>v>=200, max:200 },
  { id:"b500",   emoji:"👑", title:"500駅の達人",     desc:"愛犬と500駅を訪問",      check:v=>v>=500, max:500 },
  { id:"b1000",  emoji:"🏆", title:"1000駅レジェンド", desc:"愛犬と1000駅を訪問",     check:v=>v>=1000,max:1000 },
  { id:"complete",emoji:"🎊",title:"全駅制覇",        desc:"愛犬と全ての道の駅を制覇",check:(v,t)=>v>=t, max:null },
  { id:"pref1",  emoji:"🗾", title:"県制覇デビュー",   desc:"1つの都道府県を全駅訪問",check:(_,__,pc)=>pc>=1, max:1, type:"pref" },
  { id:"pref5",  emoji:"🏅", title:"5県制覇",         desc:"5つの都道府県を全駅訪問", check:(_,__,pc)=>pc>=5, max:5, type:"pref" },
  { id:"pref10", emoji:"🎖️", title:"10県マスター",    desc:"10都道府県を全駅訪問",   check:(_,__,pc)=>pc>=10,max:10,type:"pref" },
  { id:"photo",  emoji:"📸", title:"カメラマン",       desc:"スタンプ写真を5枚記録",  check:(_,__,___,ph)=>ph>=5, max:5, type:"photo" }
];

const QUESTS = [
  { id:"q1",    name:"旅のはじまり",  desc:"初めての道の駅を訪問", reward:"旅ビギナー",     type:"visit", target:1 },
  { id:"q10",   name:"10駅の旅人",   desc:"累計10駅を訪問",      reward:"スタンプ収集家",  type:"visit", target:10 },
  { id:"q50",   name:"50駅の冒険者",  desc:"累計50駅を訪問",      reward:"道の駅ハンター",  type:"visit", target:50 },
  { id:"q100",  name:"100駅の探検家", desc:"累計100駅を訪問",     reward:"百駅探検家",     type:"visit", target:100 },
  { id:"q300",  name:"300駅の猛者",  desc:"累計300駅を訪問",     reward:"旅の猛者",       type:"visit", target:300 },
  { id:"q500",  name:"500駅の伝説",  desc:"累計500駅を訪問",     reward:"ハーフ旅人",     type:"visit", target:500 },
  { id:"qr_hokkaido",  name:"北海道王",   desc:"北海道の全駅を制覇",   reward:"北海道王",   type:"region", region:"北海道" },
  { id:"qr_tohoku",    name:"東北王",     desc:"東北地方の全駅を制覇",  reward:"東北王",     type:"region", region:"東北" },
  { id:"qr_kanto",     name:"関東王",     desc:"関東地方の全駅を制覇",  reward:"関東王",     type:"region", region:"関東" },
  { id:"qr_chubu",     name:"中部王",     desc:"中部地方の全駅を制覇",  reward:"中部王",     type:"region", region:"中部" },
  { id:"qr_kinki",     name:"近畿王",     desc:"近畿地方の全駅を制覇",  reward:"近畿王",     type:"region", region:"近畿" },
  { id:"qr_chugoku",   name:"中国王",     desc:"中国地方の全駅を制覇",  reward:"中国王",     type:"region", region:"中国" },
  { id:"qr_shikoku",   name:"四国王",     desc:"四国地方の全駅を制覇",  reward:"四国王",     type:"region", region:"四国" },
  { id:"qr_kyushu",    name:"九州沖縄王",  desc:"九州沖縄の全駅を制覇",  reward:"九州沖縄王", type:"region", region:"九州沖縄" },
  { id:"qall",  name:"全国制覇",     desc:"全1231駅を訪問",      reward:"レジェンド旅人",  type:"visit", target:1231 },
  { id:"qpref", name:"全県制覇",     desc:"47都道府県で各1駅以上", reward:"全県踏破者",     type:"allpref", target:47 },
];

const PREF_SPECIALTIES = {
  "北海道":[{emoji:"🦀",name:"カニ"},{emoji:"🍦",name:"ソフトクリーム"},{emoji:"🐟",name:"鮭"},{emoji:"🧈",name:"バター"},{emoji:"🥔",name:"じゃがいも"},{emoji:"🌽",name:"とうもろこし"},{emoji:"🍈",name:"メロン"},{emoji:"🐑",name:"ジンギスカン"},{emoji:"🦑",name:"イカ"},{emoji:"🧀",name:"チーズ"}],
  "青森県":[{emoji:"🍎",name:"りんご"},{emoji:"🐟",name:"大間マグロ"},{emoji:"🧄",name:"にんにく"},{emoji:"🍶",name:"田酒"},{emoji:"🌸",name:"桜餅"}],
  "岩手県":[{emoji:"🥩",name:"前沢牛"},{emoji:"🍜",name:"わんこそば"},{emoji:"🫘",name:"南部せんべい"},{emoji:"🐚",name:"ホヤ"},{emoji:"🍶",name:"南部美人"}],
  "宮城県":[{emoji:"👅",name:"牛タン"},{emoji:"🍚",name:"ずんだ餅"},{emoji:"🦪",name:"松島牡蠣"},{emoji:"🍣",name:"笹かまぼこ"},{emoji:"🐟",name:"ホヤ"}],
  "秋田県":[{emoji:"🌾",name:"きりたんぽ"},{emoji:"🍚",name:"あきたこまち"},{emoji:"🥒",name:"いぶりがっこ"},{emoji:"🍶",name:"日本酒"},{emoji:"🐶",name:"秋田犬もなか"}],
  "山形県":[{emoji:"🍒",name:"さくらんぼ"},{emoji:"🍜",name:"米沢ラーメン"},{emoji:"🥩",name:"米沢牛"},{emoji:"🍇",name:"ぶどう"},{emoji:"🍐",name:"ラ・フランス"}],
  "福島県":[{emoji:"🍑",name:"桃"},{emoji:"🐴",name:"馬刺し"},{emoji:"🍜",name:"喜多方ラーメン"},{emoji:"🥟",name:"円盤餃子"},{emoji:"🍶",name:"日本酒"}],
  "茨城県":[{emoji:"🍠",name:"干し芋"},{emoji:"🫘",name:"納豆"},{emoji:"🍈",name:"メロン"},{emoji:"🐟",name:"あんこう"},{emoji:"🌰",name:"栗"}],
  "栃木県":[{emoji:"🍓",name:"とちおとめ"},{emoji:"🥟",name:"宇都宮餃子"},{emoji:"🧀",name:"日光ゆば"},{emoji:"🍜",name:"佐野ラーメン"},{emoji:"🍶",name:"益子焼酒器"}],
  "群馬県":[{emoji:"🥬",name:"こんにゃく"},{emoji:"♨️",name:"温泉まんじゅう"},{emoji:"🍜",name:"水沢うどん"},{emoji:"🥬",name:"下仁田ネギ"},{emoji:"🍖",name:"焼きまんじゅう"}],
  "埼玉県":[{emoji:"🍵",name:"狭山茶"},{emoji:"🍜",name:"武蔵野うどん"},{emoji:"🍠",name:"川越芋"},{emoji:"🥜",name:"五家宝"},{emoji:"🧅",name:"深谷ネギ"}],
  "千葉県":[{emoji:"🥜",name:"落花生"},{emoji:"🐟",name:"なめろう"},{emoji:"🍓",name:"いちご"},{emoji:"🦪",name:"はまぐり"},{emoji:"🌸",name:"びわ"}],
  "東京都":[{emoji:"🥘",name:"もんじゃ焼き"},{emoji:"🍣",name:"江戸前寿司"},{emoji:"🍘",name:"雷おこし"},{emoji:"🍡",name:"人形焼"},{emoji:"🥚",name:"玉子焼き"}],
  "神奈川県":[{emoji:"🥟",name:"シウマイ"},{emoji:"🍜",name:"家系ラーメン"},{emoji:"🧁",name:"鎌倉カスター"},{emoji:"🐟",name:"しらす"},{emoji:"🍖",name:"厚木シロコロ"}],
  "新潟県":[{emoji:"🍚",name:"コシヒカリ"},{emoji:"🍘",name:"笹団子"},{emoji:"🍶",name:"日本酒"},{emoji:"🦀",name:"紅ズワイガニ"},{emoji:"🍜",name:"へぎそば"}],
  "富山県":[{emoji:"🍣",name:"ます寿司"},{emoji:"🦐",name:"白エビ"},{emoji:"🐟",name:"ホタルイカ"},{emoji:"🍚",name:"富山ブラック"},{emoji:"🧊",name:"氷見うどん"}],
  "石川県":[{emoji:"🦀",name:"加能ガニ"},{emoji:"🍣",name:"回転寿司"},{emoji:"🍵",name:"加賀棒茶"},{emoji:"🐟",name:"のどぐろ"},{emoji:"🍡",name:"きんつば"}],
  "福井県":[{emoji:"🦀",name:"越前ガニ"},{emoji:"🍜",name:"越前おろしそば"},{emoji:"🥜",name:"羽二重餅"},{emoji:"🐟",name:"へしこ"},{emoji:"🍖",name:"ソースカツ丼"}],
  "山梨県":[{emoji:"🍇",name:"ぶどう"},{emoji:"🍑",name:"もも"},{emoji:"🍜",name:"ほうとう"},{emoji:"🍷",name:"ワイン"},{emoji:"🥩",name:"甲州地鶏"}],
  "長野県":[{emoji:"🍎",name:"りんご"},{emoji:"🍜",name:"信州そば"},{emoji:"🐛",name:"蜂の子"},{emoji:"🥬",name:"野沢菜"},{emoji:"🧀",name:"おやき"}],
  "岐阜県":[{emoji:"🥩",name:"飛騨牛"},{emoji:"🍡",name:"五平餅"},{emoji:"🐟",name:"鮎"},{emoji:"🥬",name:"漬物ステーキ"},{emoji:"🍶",name:"地酒"}],
  "静岡県":[{emoji:"🍵",name:"お茶"},{emoji:"🐟",name:"桜エビ"},{emoji:"🦐",name:"しらす"},{emoji:"🍊",name:"みかん"},{emoji:"🍢",name:"静岡おでん"}],
  "愛知県":[{emoji:"🐔",name:"手羽先"},{emoji:"🍜",name:"味噌煮込み"},{emoji:"🦐",name:"えびせんべい"},{emoji:"🍡",name:"ういろう"},{emoji:"🐙",name:"たこ焼き"}],
  "三重県":[{emoji:"🦐",name:"伊勢エビ"},{emoji:"🐮",name:"松阪牛"},{emoji:"🦪",name:"的矢牡蠣"},{emoji:"🍡",name:"赤福"},{emoji:"🐟",name:"あわび"}],
  "滋賀県":[{emoji:"🐟",name:"鮒寿司"},{emoji:"🥩",name:"近江牛"},{emoji:"🍵",name:"朝宮茶"},{emoji:"🧅",name:"赤こんにゃく"},{emoji:"🍘",name:"丁稚羊羹"}],
  "京都府":[{emoji:"🍵",name:"宇治抹茶"},{emoji:"🥒",name:"京漬物"},{emoji:"🍡",name:"八つ橋"},{emoji:"🧈",name:"湯葉"},{emoji:"🐟",name:"鯖寿司"}],
  "大阪府":[{emoji:"🐙",name:"たこ焼き"},{emoji:"🍖",name:"串カツ"},{emoji:"🍜",name:"お好み焼き"},{emoji:"🍘",name:"おこし"},{emoji:"🦑",name:"イカ焼き"}],
  "兵庫県":[{emoji:"🐮",name:"神戸牛"},{emoji:"🐙",name:"明石焼き"},{emoji:"🧅",name:"淡路島玉ねぎ"},{emoji:"🍶",name:"灘の酒"},{emoji:"🦐",name:"香住ガニ"}],
  "奈良県":[{emoji:"🦌",name:"柿の葉寿司"},{emoji:"🍡",name:"よもぎ餅"},{emoji:"🍜",name:"三輪そうめん"},{emoji:"🥒",name:"奈良漬"},{emoji:"🍵",name:"大和茶"}],
  "和歌山県":[{emoji:"🍊",name:"みかん"},{emoji:"🍑",name:"桃"},{emoji:"🐟",name:"しらす"},{emoji:"🍶",name:"梅酒"},{emoji:"🥜",name:"南高梅"}],
  "鳥取県":[{emoji:"🍐",name:"二十世紀梨"},{emoji:"🦀",name:"松葉ガニ"},{emoji:"🐟",name:"白いか"},{emoji:"🍈",name:"スイカ"},{emoji:"🥜",name:"らっきょう"}],
  "島根県":[{emoji:"🍜",name:"出雲そば"},{emoji:"🐚",name:"しじみ"},{emoji:"🍶",name:"地酒"},{emoji:"🥩",name:"しまね和牛"},{emoji:"🍡",name:"ぜんざい"}],
  "岡山県":[{emoji:"🍑",name:"白桃"},{emoji:"🍇",name:"マスカット"},{emoji:"🍜",name:"ままかり寿司"},{emoji:"🐟",name:"サワラ"},{emoji:"🍘",name:"きびだんご"}],
  "広島県":[{emoji:"🦪",name:"牡蠣"},{emoji:"🍜",name:"お好み焼き"},{emoji:"🍋",name:"レモン"},{emoji:"🍡",name:"もみじ饅頭"},{emoji:"🐟",name:"あなご"}],
  "山口県":[{emoji:"🐡",name:"ふぐ"},{emoji:"🦐",name:"車エビ"},{emoji:"🍊",name:"夏みかん"},{emoji:"🍘",name:"外郎"},{emoji:"🐟",name:"甘鯛"}],
  "徳島県":[{emoji:"🌊",name:"鳴門わかめ"},{emoji:"🍠",name:"鳴門金時"},{emoji:"🍜",name:"徳島ラーメン"},{emoji:"🐟",name:"鯛"},{emoji:"🍊",name:"すだち"}],
  "香川県":[{emoji:"🍜",name:"讃岐うどん"},{emoji:"🫒",name:"オリーブ"},{emoji:"🐟",name:"いりこ"},{emoji:"🥬",name:"金時にんじん"},{emoji:"🍡",name:"おいり"}],
  "愛媛県":[{emoji:"🍊",name:"みかん"},{emoji:"🐟",name:"鯛めし"},{emoji:"🍋",name:"レモン"},{emoji:"🥩",name:"じゃこ天"},{emoji:"🧁",name:"タルト"}],
  "高知県":[{emoji:"🐟",name:"カツオ"},{emoji:"🍊",name:"ゆず"},{emoji:"🐋",name:"くじら"},{emoji:"🍶",name:"地酒"},{emoji:"🍅",name:"フルーツトマト"}],
  "福岡県":[{emoji:"🍜",name:"博多ラーメン"},{emoji:"🍢",name:"もつ鍋"},{emoji:"🍓",name:"あまおう"},{emoji:"🐙",name:"明太子"},{emoji:"🍡",name:"梅ヶ枝餅"}],
  "佐賀県":[{emoji:"🥩",name:"佐賀牛"},{emoji:"🦑",name:"イカ"},{emoji:"🍊",name:"みかん"},{emoji:"🐟",name:"ムツゴロウ"},{emoji:"🧁",name:"小城羊羹"}],
  "長崎県":[{emoji:"🍰",name:"カステラ"},{emoji:"🍜",name:"ちゃんぽん"},{emoji:"🥩",name:"角煮まん"},{emoji:"🐟",name:"アジ"},{emoji:"🥚",name:"皿うどん"}],
  "熊本県":[{emoji:"🐴",name:"馬刺し"},{emoji:"🍜",name:"太平燕"},{emoji:"🍊",name:"デコポン"},{emoji:"🥩",name:"あか牛"},{emoji:"🍘",name:"いきなり団子"}],
  "大分県":[{emoji:"🐔",name:"とり天"},{emoji:"🐟",name:"関あじ"},{emoji:"♨️",name:"地獄蒸し"},{emoji:"🦐",name:"城下かれい"},{emoji:"🍜",name:"だんご汁"}],
  "宮崎県":[{emoji:"🥭",name:"マンゴー"},{emoji:"🐔",name:"チキン南蛮"},{emoji:"🥩",name:"宮崎牛"},{emoji:"🍖",name:"地鶏炭火焼"},{emoji:"🧀",name:"チーズ饅頭"}],
  "鹿児島県":[{emoji:"🍠",name:"さつまいも"},{emoji:"🐷",name:"黒豚"},{emoji:"🍶",name:"芋焼酎"},{emoji:"🥩",name:"鹿児島黒牛"},{emoji:"🍊",name:"たんかん"}],
  "沖縄県":[{emoji:"🍍",name:"パイナップル"},{emoji:"🐷",name:"ラフテー"},{emoji:"🌺",name:"ちんすこう"},{emoji:"🍹",name:"泡盛"},{emoji:"🥭",name:"マンゴー"}]
};

function getStationSpecialty(stationId, pref) {
  const pool = PREF_SPECIALTIES[pref];
  if (!pool || pool.length === 0) return { emoji: "🎁", name: "お土産" };
  return pool[stationId % pool.length];
}

// ===== ジブリ風スタンプ絵 =====
const STAMP_SCENES = {
  "北海道":"🌲🦌","青森県":"🍎🏔️","岩手県":"⛰️🌾","宮城県":"🌊🐄","秋田県":"🌾🏔️",
  "山形県":"🍒⛰️","福島県":"🍑🌸","茨城県":"🌹🌊","栃木県":"🍓⛰️","群馬県":"♨️🏔️",
  "埼玉県":"🌸🏯","千葉県":"🌊🥜","東京都":"🗼🌳","神奈川県":"⛵🌊","新潟県":"🌾🏔️",
  "富山県":"🏔️🌷","石川県":"🌊🎣","福井県":"🦀🌊","山梨県":"🍇🗻","長野県":"🏔️🌲",
  "岐阜県":"🏯🌲","静岡県":"🗻🍵","愛知県":"🌸🏯","三重県":"🦐🌊","滋賀県":"🛶🌿",
  "京都府":"⛩️🍁","大阪府":"🏙️🌉","兵庫県":"🐮🌸","奈良県":"🦌🌸","和歌山県":"🍊🌊",
  "鳥取県":"🏜️🌊","島根県":"⛩️🌿","岡山県":"🍑🌸","広島県":"🍁⛩️","山口県":"🐡🌊",
  "徳島県":"🌀🌊","香川県":"🍜🫒","愛媛県":"🍊🌸","高知県":"🐋🌊","福岡県":"🍜🌸",
  "佐賀県":"🏺🌾","長崎県":"⛪🌊","熊本県":"🌋🐻","大分県":"♨️🌲","宮崎県":"🌴🌺",
  "鹿児島県":"🌋🌺","沖縄県":"🌺🏖️"
};

const STAMP_KEYWORDS = [
  {words:["温泉","湯","spa"],art:"♨️🌫️"},
  {words:["山","峠","高原","岳"],art:"⛰️🌲"},
  {words:["海","浜","港","潮","岬","灯台"],art:"🌊🐚"},
  {words:["川","渓","滝","清流","水"],art:"💧🌿"},
  {words:["湖","池","沼"],art:"🛶🌅"},
  {words:["花","桜","梅","菜の花","ひまわり","ラベンダー"],art:"🌸🌿"},
  {words:["森","林","杉","木"],art:"🌲🍃"},
  {words:["田","里","棚田","農"],art:"🌾🏡"},
  {words:["雪","氷","スキー"],art:"❄️🏔️"},
  {words:["島","諸島"],art:"🏝️🌺"},
  {words:["城","館"],art:"🏯🍁"},
  {words:["風","空","星","月"],art:"🌙✨"},
];

function getStampArt(station){
  if(typeof STAMP_CATALOG!=="undefined" && STAMP_CATALOG[station.id]){
    return STAMP_CATALOG[station.id].stamp_art;
  }
  for(const kw of STAMP_KEYWORDS){
    if(kw.words.some(w=>station.name.includes(w)||station.location.includes(w))){
      return kw.art;
    }
  }
  return STAMP_SCENES[station.pref]||"🌿🛤️";
}

function getStampData(stationId){
  if(typeof STAMP_CATALOG!=="undefined" && STAMP_CATALOG[stationId]){
    return STAMP_CATALOG[stationId];
  }
  return null;
}

const REGION_COLORS = {
  "北海道":{key:"hokkaido"},"東北":{key:"tohoku"},"関東":{key:"kanto"},"中部":{key:"chubu"},
  "近畿":{key:"kinki"},"中国":{key:"chugoku"},"四国":{key:"shikoku"},"九州沖縄":{key:"kyushu"}
};
function getRegionKey(pref){ for(const [rn,prefs] of Object.entries(REGIONS)){ if(prefs.includes(pref)) return REGION_COLORS[rn]?.key||null; } return null; }

const MILESTONES = [1,10,25,50,75,100,150,200,300,500,750,1000];

const MANUAL_KEY = "michinoeki_manual_progress";
const DISMISS_KEY = "michinoeki_dismissed_new";
const SETTINGS_KEY = "michinoeki_settings";
const RING_CIRCUMFERENCE = 326.7;

// ===== データ =====
// 写真(Base64)を含む訪問記録はサイズが大きいため、毎回JSON.parseせずキャッシュする
let _manualCache=null;
function loadManual() {
  if(_manualCache) return _manualCache;
  try { const d=JSON.parse(localStorage.getItem(MANUAL_KEY)||"{}"); _manualCache=d&&typeof d==="object"&&!Array.isArray(d)?d:{}; }
  catch { _manualCache={}; }
  return _manualCache;
}
function saveManual(d) { _manualCache=d; try { localStorage.setItem(MANUAL_KEY, JSON.stringify(d)); } catch(e) { if(e.name==="QuotaExceededError"||e.code===22) alert("ストレージ容量が不足しています。バックアップ後、不要なデータを削除してください。"); } }
function loadDismissed() { try { return JSON.parse(localStorage.getItem(DISMISS_KEY)||"[]"); } catch { return []; } }
function saveDismissed(a) { try { localStorage.setItem(DISMISS_KEY, JSON.stringify(a)); } catch(e) { if(e.name==="QuotaExceededError"||e.code===22) alert("ストレージ容量が不足しています。バックアップをお勧めします。"); } }
function loadSettings() { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)||"{}"); } catch { return {}; } }
function saveSettings(s) { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch(e) { if(e.name==="QuotaExceededError"||e.code===22) alert("ストレージ容量が不足しています。バックアップをお勧めします。"); } }

function getVisitInfo(id) { const m=loadManual(); return m[id] || PROGRESS_DATA[id] || null; }
function setVisited(id, visited, photo) {
  const m=loadManual();
  if(visited){ const d=new Date().toISOString().slice(0,10),prev=m[id]&&typeof m[id]==="object"?m[id]:{},e={...prev,visited:true,date:d,note:typeof prev.note==="string"?prev.note:""}; if(photo)e.photo=photo; m[id]=e; }
  else { m[id]={visited:false}; }
  saveManual(m);
}

function getLevel(visited) { let lv=LEVELS[0]; for(const l of LEVELS){ if(visited>=l.min) lv=l; } return lv; }

// ===== アフィリエイトリンク =====
function buildAffiliateSection(station){
  const prefShort=station.pref.replace(/[都道府県]$/,"");
  const rakutenId=REVENUE_CONFIG.rakutenAffiliateId;
  const amazonTag=REVENUE_CONFIG.amazonTag;

  const travelQuery=encodeURIComponent(prefShort+" "+station.location);
  const productQuery=encodeURIComponent("道の駅 "+prefShort+" 名産");

  let travelUrl=`https://travel.rakuten.co.jp/search/?f_keyword=${travelQuery}`;
  if(rakutenId) travelUrl+=`&af_id=${rakutenId}`;

  let shopUrl=`https://search.rakuten.co.jp/search/mall/${encodeURIComponent("道の駅 "+prefShort)}/?scid=af_pc_etc&sc2id=af_101_0_0`;
  if(rakutenId) shopUrl+=`&af_id=${rakutenId}`;

  let amazonUrl=`https://www.amazon.co.jp/s?k=${productQuery}`;
  if(amazonTag) amazonUrl+=`&tag=${amazonTag}`;

  return `<div class="sd-section sd-affiliate">`+
    `<div class="sd-section-title">🚗 旅のおともに</div>`+
    `<div class="sd-affiliate-links">`+
      `<a href="${travelUrl}" target="_blank" rel="noopener" class="sd-aff-link sd-aff-hotel">`+
        `<span class="sd-aff-icon">🏨</span>`+
        `<span class="sd-aff-text">`+
          `<span class="sd-aff-title">${prefShort}の宿を探す</span>`+
          `<span class="sd-aff-sub">楽天トラベル</span>`+
        `</span>`+
        `<span class="sd-aff-arrow">›</span>`+
      `</a>`+
      `<a href="${shopUrl}" target="_blank" rel="noopener" class="sd-aff-link sd-aff-shop">`+
        `<span class="sd-aff-icon">🛒</span>`+
        `<span class="sd-aff-text">`+
          `<span class="sd-aff-title">${prefShort}の名産品</span>`+
          `<span class="sd-aff-sub">お取り寄せ</span>`+
        `</span>`+
        `<span class="sd-aff-arrow">›</span>`+
      `</a>`+
    `</div>`+
  `</div>`;
}

function compressAndSavePhoto(stationId, file, callback){
  const reader=new FileReader(), img=new Image();
  reader.onload=ev=>{
    img.onload=()=>{
      const mx=800, sc=Math.min(1, mx/Math.max(img.width,img.height));
      const cv=document.createElement("canvas");
      cv.width=img.width*sc; cv.height=img.height*sc;
      cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
      const dataUrl=cv.toDataURL("image/jpeg",0.75);
      addPhotoToStation(stationId, dataUrl);
      if(callback) callback();
    };
    img.src=ev.target.result;
  };
  reader.readAsDataURL(file);
}

function calcStats() {
  const total=MICHINOEKI_DATA.length; let visited=0, photoCount=0;
  const prefStats={}; const visitDates=[];
  MICHINOEKI_DATA.forEach(s=>{
    if(!prefStats[s.pref]) prefStats[s.pref]={total:0,visited:0};
    prefStats[s.pref].total++;
    const i=getVisitInfo(s.id);
    if(i&&i.visited){
      visited++; prefStats[s.pref].visited++;
      const date=typeof i.date==="string"?i.date:"";
      if(date)visitDates.push({date,name:s.name,pref:s.pref,id:s.id});
      if(safeImageDataUrl(i.photo)) photoCount++;
      if(Array.isArray(i.photos)) photoCount+=i.photos.filter(safeImageDataUrl).length;
    }
  });
  let prefComplete=0;
  Object.values(prefStats).forEach(p=>{ if(p.visited>=p.total&&p.total>0) prefComplete++; });
  visitDates.sort((a,b)=>b.date.localeCompare(a.date));
  return {total,visited,prefStats,prefComplete,photoCount,recentVisits:visitDates.slice(0,10)};
}

// ===== エフェクト =====
function triggerStampAnimation(row) {
  row.classList.add('stamp-flash');
  setTimeout(()=>row.classList.remove('stamp-flash'),800);
}

// ===== スタンプ獲得演出 =====
const RARITY_STYLE = {
  common:   {label:"COMMON",bg:"#2D5A3D",border:"#4A8B5E",glow:"rgba(45,90,61,0.3)",star:""},
  rare:     {label:"RARE",bg:"#1B4F72",border:"#3A8EC4",glow:"rgba(58,142,196,0.4)",star:"⭐"},
  epic:     {label:"EPIC",bg:"#6A3D9A",border:"#9B6DD7",glow:"rgba(155,109,215,0.5)",star:"⭐⭐"},
  legendary:{label:"LEGENDARY",bg:"#8B6914",border:"#D4A017",glow:"rgba(212,160,23,0.6)",star:"⭐⭐⭐"},
};

function getStampImageUrl(stationId) {
  return `stamp_images/stamp_${stationId}.webp`;
}

function buildStampImage(station) {
  return `<img class="stamp-img" src="${getStampImageUrl(station.id)}" alt="${escapeHtml(station.name)}" data-art="${getStampArt(station)}" onerror="stampImgError(this)" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
}

window.stampImgError = function(img) {
  var fb = document.createElement("div");
  fb.className = "stamp-art-fallback";
  fb.textContent = img.dataset.art || "🌿🛤️";
  if (img.parentNode) img.replaceWith(fb);
};

function buildStampSVG(station, stampData) {
  return buildStampImage(station);
}

function showStampReveal(station, isReview) {
  const sData = getStampData(station.id);
  const rarity = sData ? sData.rarity : "common";
  const rs = RARITY_STYLE[rarity];

  if (!isReview) triggerConfetti(rarity==="legendary"?50:rarity==="epic"?35:rarity==="rare"?20:12);

  const overlay = document.createElement("div");
  overlay.className = "stamp-reveal-overlay";

  const cancelBtn = isReview ?
    `<button class="stamp-reveal-cancel" data-id="${station.id}">スタンプを取り消す</button>` : "";

  overlay.innerHTML =
    `<div class="stamp-reveal">` +
      `<div class="stamp-reveal-label" style="color:${rs.border}">${isReview?"":rs.star+" "}${isReview?"コレクション":"GET!"}${isReview?"":" "+rs.star}</div>` +
      `<div class="stamp-reveal-svg" style="filter:drop-shadow(0 8px 30px ${rs.glow})">${buildStampSVG(station, sData)}</div>` +
      `<div class="stamp-reveal-name">${station.pref} ${station.name}</div>` +
      (sData && sData.art_theme ? `<div class="stamp-reveal-theme">${sData.art_theme}</div>` : "") +
      `<div class="stamp-reveal-rarity" style="background:${rs.bg}">${rs.label}</div>` +
      cancelBtn +
      `<div class="stamp-reveal-tap">タップして閉じる</div>` +
    `</div>`;
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add("show"));

  const close = () => {
    overlay.classList.remove("show");
    setTimeout(() => { if(overlay.parentNode) overlay.remove(); }, 400);
  };

  overlay.addEventListener("click", (e) => {
    if (e.target.closest(".stamp-reveal-cancel")) return;
    close();
  });

  const cancelEl = overlay.querySelector(".stamp-reveal-cancel");
  if (cancelEl) {
    cancelEl.addEventListener("click", () => {
      if (confirm(`「${station.name}」のスタンプを取り消しますか？`)) {
        _completedPrefs.delete(station.pref);
        setVisited(station.id, false);
        close();
        render();
      }
    });
  }

  if (!isReview) {
    setTimeout(() => { if(overlay.parentNode) close(); }, 8000);
  }
}

function triggerConfetti() {}

function animateCountUp(el,from,to) {
  if(from===to){ el.textContent=to; return; }
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches){ el.textContent=to; return; }
  const start=performance.now(), dur=500, diff=to-from;
  function tick(now){
    const p=Math.min((now-start)/dur,1), eased=1-Math.pow(1-p,3);
    el.textContent=Math.round(from+diff*eased);
    if(p<1) requestAnimationFrame(tick);
    else { el.textContent=to; el.classList.add('count-up-active'); el.addEventListener('animationend',()=>el.classList.remove('count-up-active'),{once:true}); }
  }
  requestAnimationFrame(tick);
}

function triggerSpecialtyPopup(row, stationId, stationName, pref){
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const sp=getStationSpecialty(stationId, pref);
  const rk=getRegionKey(pref);
  if(!row.querySelector('.specialty-emoji')){
    const em=document.createElement('span'); em.className='specialty-emoji'; em.textContent=sp.emoji;
    const btn=row.querySelector('.stamp-btn');
    if(btn&&btn.nextSibling) row.insertBefore(em,btn.nextSibling); else row.appendChild(em);
    requestAnimationFrame(()=>em.classList.add('pop-in'));
    em.addEventListener('animationend',()=>{em.classList.remove('pop-in');em.classList.add('shown');},{once:true});
  }
  if(rk){row.classList.add('region-flash-'+rk);setTimeout(()=>row.classList.remove('region-flash-'+rk),900);}
  const old=document.querySelector('.specialty-toast'); if(old)old.remove();
  const t=document.createElement('div'); t.className='specialty-toast';
  if(rk)t.setAttribute('data-region',rk);
  t.innerHTML=`<span class="toast-emoji">${sp.emoji}</span>${stationName}の名物: ${sp.name}！`;
  t.style.cursor="pointer";
  t.addEventListener("click",()=>{ if(t.parentNode)t.remove(); openStationDetail(stationId); });
  document.body.appendChild(t);
  setTimeout(()=>{if(t.parentNode)t.remove();},4000);
}

let _earnedBadges=new Set(), _badgeQueue=[], _badgeShowing=false;
function initBadges(){ const s=calcStats(); BADGES.forEach(b=>{ if(b.check(s.visited,s.total,s.prefComplete,s.photoCount)) _earnedBadges.add(b.id); }); }
function checkNewBadges(){
  const s=calcStats();
  BADGES.forEach(b=>{
    if(b.check(s.visited,s.total,s.prefComplete,s.photoCount)&&!_earnedBadges.has(b.id)){
      _earnedBadges.add(b.id); _badgeQueue.push(b);
    }
  });
  if(!_badgeShowing&&_badgeQueue.length>0) showBadgePopup();
}
function showBadgePopup(){
  if(_badgeQueue.length===0){ _badgeShowing=false; return; }
  _badgeShowing=true; const b=_badgeQueue.shift();
  const o=document.createElement('div'); o.className='badge-popup-overlay';
  o.innerHTML=`<div class="badge-popup"><div class="badge-popup-emoji">${b.emoji}</div><div class="badge-popup-title">🎉 実績解除！</div><div class="badge-popup-desc"><strong>${b.title}</strong><br>${b.desc}</div><button class="badge-popup-close">やったね！</button></div>`;
  document.body.appendChild(o); triggerConfetti(30);
  const close=()=>{ o.style.opacity='0'; o.style.transition='opacity 0.3s'; setTimeout(()=>{ if(o.parentNode)o.remove(); showBadgePopup(); },300); };
  o.querySelector('.badge-popup-close').addEventListener('click',close,{once:true});
  o.addEventListener('click',e=>{ if(e.target===o) close(); });
}

let _completedPrefs=new Set();
function initCompletedPrefs(){ const s=calcStats(); Object.entries(s.prefStats).forEach(([p,d])=>{ if(d.visited>=d.total&&d.total>0) _completedPrefs.add(p); }); }

// ===== 描画 =====
const openPrefs=new Set();
let _prevCount=0;
let _prevLevelIdx=-1;
let currentFilter="all";

function render(){
  const s=calcStats();
  _lsInitialized=false;
  travel.home(s); window.dispatchEvent(new Event("journey-update")); renderWelcomeBar(s); renderDashSummary(s); renderNextQuest(s); renderPremiumNudge(s); renderHomeRecent(s); renderAchievedTitles(s); renderDogFriendlySection(s); renderVanlifeSection(s); renderRVParkSection(); renderVetSection(); renderLifestyleSearch(); renderAlmostComplete(s);
  renderList(s); renderStampbook(s); renderMap(s); renderStats(s); renderStatsMapTeaser(s); renderBadges(s);
  renderAlmostMapHint();
  if(typeof updatePCSidebar==="function") updatePCSidebar();
  checkLevelUp(s);
}

function checkLevelUp(s){
  var lv=getLevel(s.visited);
  var idx=LEVELS.indexOf(lv);
  if(_prevLevelIdx>=0 && idx>_prevLevelIdx){
    showLevelUpToast(idx+1,lv);
  }
  _prevLevelIdx=idx;
}

function showLevelUpToast(lvNum,lv){
  var existing=document.querySelector(".levelup-toast");
  if(existing) existing.remove();
  var t=document.createElement("div");
  t.className="levelup-toast";
  t.textContent="🎉 レベルアップ！Lv."+lvNum+" "+lv.title;
  document.body.appendChild(t);
  requestAnimationFrame(function(){ t.classList.add("show"); });
  setTimeout(function(){ t.classList.remove("show"); setTimeout(function(){ if(t.parentNode) t.remove(); },400); },3000);
}

let _sbFilter = "all";
function renderStampbook(stats){
  const grid=document.getElementById("stampbook-grid");
  const numEl=document.getElementById("stampbook-num");
  if(!grid) return;

  const visited=stats.visited;
  if(numEl) numEl.textContent=visited;

  const grouped={};
  MICHINOEKI_DATA.forEach(st=>{ if(!grouped[st.pref])grouped[st.pref]=[]; grouped[st.pref].push(st); });

  let html="";
  PREF_ORDER.forEach(pref=>{
    const stations=grouped[pref];
    if(!stations) return;
    const vc=stations.filter(st=>{const i=getVisitInfo(st.id);return i&&i.visited;}).length;

    let stationHtml="";
    let count=0;
    stations.forEach(st=>{
      const info=getVisitInfo(st.id);
      const isV=!!(info&&info.visited);
      if(_sbFilter==="collected"&&!isV) return;
      if(_sbFilter==="not"&&isV) return;
      count++;
      if(isV){
        const sData=getStampData(st.id);
        stationHtml+=`<div class="sb-stamp" data-id="${st.id}">${buildStampSVG(st,sData)}<div class="sb-stamp-label">${st.name}</div></div>`;
      } else {
        stationHtml+=`<div class="sb-stamp-empty"><div class="sb-stamp-empty-name">${st.name}</div></div>`;
      }
    });
    if(count>0){
      const emoji=PREF_EMOJI[pref]||"";
      html+=`<div class="sb-pref-header">${emoji} ${pref}<span class="sb-pref-progress">${vc}/${stations.length}</span></div>`;
      html+=stationHtml;
    }
  });
  if(!html){
    if(_sbFilter==="collected") html='<div class="empty-state">まだスタンプを獲得していません。<br>一覧から道の駅を訪問してスタンプを集めましょう！</div>';
    else if(_sbFilter==="not") html='<div class="empty-state">すべてのスタンプを獲得済みです！<br>おめでとうございます！</div>';
  }
  grid.innerHTML=html;

  grid.querySelectorAll(".sb-stamp").forEach(el=>{
    el.addEventListener("click",()=>{
      const st=MICHINOEKI_DATA.find(s=>s.id===parseInt(el.dataset.id));
      if(st) showStampReveal(st,true);
    });
  });
}

document.querySelectorAll(".sb-chip").forEach(chip=>{
  chip.addEventListener("click",()=>{
    document.querySelectorAll(".sb-chip").forEach(c=>c.classList.remove("active"));
    chip.classList.add("active");
    _sbFilter=chip.dataset.sbf;
    render();
  });
});

// ===== ダッシュボード: ウェルカムバー =====
function renderWelcomeBar(s){
  const el=document.getElementById("welcome-bar");
  if(!el) return;
  const lv=getLevel(s.visited);
  const next=LEVELS.find(l=>l.min>s.visited);
  let progPct=100;
  if(next) progPct=Math.round(((s.visited-lv.min)/(next.min-lv.min))*100);
  const nextText=next?`次のレベルまで あと${next.min-s.visited}駅`:"最高レベル到達！";
  el.innerHTML=
    `<div class="welcome-greeting">🐕 愛犬と車中泊の旅へ 🚐</div>`+
    `<div class="welcome-level">${lv.emoji} Lv.${LEVELS.indexOf(lv)+1} ${lv.title}</div>`+
    `<div class="welcome-xp-wrap"><div class="welcome-xp-bar"><div class="welcome-xp-fill" style="width:${progPct}%"></div></div>`+
    `<div class="welcome-xp-text">${nextText}</div></div>`;
}

// ===== ダッシュボード: 達成サマリー 2×2 =====
function renderDashSummary(s){
  const el=document.getElementById("dash-summary");
  if(!el) return;
  const pct=s.total?Math.round((s.visited/s.total)*1000)/10:0;
  const lv=getLevel(s.visited);
  el.innerHTML=
    `<div class="dash-card"><div class="dash-card-num">${pct}%</div><div class="dash-card-label">全国制覇率</div></div>`+
    `<div class="dash-card"><div class="dash-card-num">${s.visited}</div><div class="dash-card-label">訪問済み駅</div></div>`+
    `<div class="dash-card"><div class="dash-card-num">${s.prefComplete}</div><div class="dash-card-label">制覇都道府県</div></div>`+
    `<div class="dash-card"><div class="dash-card-num">${lv.emoji}</div><div class="dash-card-label">Lv.${LEVELS.indexOf(lv)+1} ${lv.title}</div></div>`;
}

// ===== ダッシュボード: 次のクエスト =====
function renderNextQuest(s){
  const el=document.getElementById("next-quest");
  if(!el) return;
  const nextQuest=QUESTS.find(q=>!getQuestStatus(q,s).done);
  if(!nextQuest){ el.innerHTML=`<div class="quest-complete">🎊 全クエスト達成！おめでとうございます！</div>`; return; }
  const st=getQuestStatus(nextQuest,s);
  const progPct=st.max>0?Math.min(100,Math.round((st.cur/st.max)*100)):0;
  const cur=Math.min(st.cur,st.max);
  const remaining=Math.max(0,st.max-st.cur);
  el.innerHTML=
    `<div class="quest-header">次のクエスト</div>`+
    `<div class="quest-name">🎯 ${nextQuest.name}</div>`+
    `<div class="quest-desc">${nextQuest.desc}</div>`+
    `<div class="quest-progress-wrap"><div class="quest-progress-bar"><div class="quest-progress-fill" style="width:${progPct}%"></div></div>`+
    `<div class="quest-progress-text">${cur} / ${st.max}（あと${remaining}）</div></div>`;
}

// ===== ダッシュボード: 達成済み称号 =====
function renderAchievedTitles(s){
  const el=document.getElementById("achieved-titles");
  if(!el) return;
  const achieved=BADGES.filter(b=>{
    if(b.type==="pref") return b.check(s.visited,s.total,s.prefComplete);
    if(b.type==="photo") return b.check(s.visited,s.total,s.prefComplete,s.photoCount);
    return b.check(s.visited,s.total);
  });
  if(achieved.length===0){ el.innerHTML=""; return; }
  el.innerHTML=`<div class="section-header">獲得した称号</div>`+
    `<div class="titles-scroll">`+
    achieved.map(b=>`<div class="title-badge">${b.emoji}<span>${b.title}</span></div>`).join("")+
    `</div>`;
}

function renderHomeRecent(s){
  const el=document.getElementById("home-recent");
  if(!el) return;
  if(s.recentVisits.length===0){
    el.innerHTML='<div class="empty-state">まだスタンプがありません。<br>一覧から最初のスタンプを押してみましょう！</div>';
    return;
  }
  el.innerHTML=s.recentVisits.slice(0,3).map(v=>
    `<div class="recent-chip">${PREF_EMOJI[v.pref]||"📍"} ${v.name} <span class="recent-chip-date">${escapeHtml(v.date)}</span></div>`
  ).join("");
}

// ===== 犬連れ旅情報セクション =====
function pickRandom(arr, n){
  const copy=[...arr];
  const result=[];
  while(result.length<n&&copy.length>0){
    const idx=Math.floor(Math.random()*copy.length);
    result.push(copy.splice(idx,1)[0]);
  }
  return result;
}

function spreadByRegion(arr, n){
  const byRegion={};
  arr.forEach(st=>{
    for(const [rn,prefs] of Object.entries(REGIONS)){
      if(prefs.includes(st.pref)){
        if(!byRegion[rn]) byRegion[rn]=[];
        byRegion[rn].push(st);
        break;
      }
    }
  });
  const regions=Object.keys(byRegion);
  const result=[];
  let round=0;
  while(result.length<n&&round<20){
    const r=regions[round%regions.length];
    if(byRegion[r]&&byRegion[r].length>0){
      const idx=Math.floor(Math.random()*byRegion[r].length);
      result.push(byRegion[r].splice(idx,1)[0]);
    }
    round++;
  }
  return result;
}

function renderDogFriendlySection(s){
  const el=document.getElementById("dog-friendly-section");
  if(!el) return;
  const dogStations=MICHINOEKI_DATA.filter(st=>{
    const fac=getStationFacilities(st);
    return fac.dog.hasRun===true;
  });
  const visitedDog=dogStations.filter(st=>{const i=getVisitInfo(st.id);return i&&i.visited;}).length;
  const unvisitedDog=dogStations.filter(st=>{const i=getVisitInfo(st.id);return !(i&&i.visited);});
  const recommend=spreadByRegion(unvisitedDog,5);
  el.innerHTML=
    `<div class="lifestyle-card dog-card">`+
      `<div class="lifestyle-header">`+
        `<span class="lifestyle-icon">🐕</span>`+
        `<div class="lifestyle-header-text">`+
          `<div class="lifestyle-title">犬連れ旅の道の駅</div>`+
          `<div class="lifestyle-subtitle">公式サイトにドッグランの掲載あり（営業状況は要確認）</div>`+
        `</div>`+
      `</div>`+
      `<div class="lifestyle-stats">`+
        `<div class="lifestyle-stat"><span class="lifestyle-stat-num">${dogStations.length}</span><span class="lifestyle-stat-label">掲載確認済み</span></div>`+
        `<div class="lifestyle-stat"><span class="lifestyle-stat-num">${visitedDog}</span><span class="lifestyle-stat-label">訪問済み</span></div>`+
        `<div class="lifestyle-stat"><span class="lifestyle-stat-num">${dogStations.length-visitedDog}</span><span class="lifestyle-stat-label">未訪問</span></div>`+
      `</div>`+
      (recommend.length>0?
        `<div class="lifestyle-recommend-title">🐾 未訪問の駅</div>`+
        `<div class="lifestyle-recommend">`+
        recommend.map(st=>{
          const fac=getStationFacilities(st);
          const tags=[];
          if(fac.dog.hasRun) tags.push("ドッグラン");
          if(fac.dog.largeDog) tags.push("大型犬OK");
          if(fac.dog.fee==="無料") tags.push("無料");
          return `<div class="lifestyle-chip" onclick="openStationDetail(${st.id})">`+
            `${PREF_EMOJI[st.pref]||"📍"} ${st.name}`+
            `<span class="lifestyle-chip-tags">${tags.map(t=>`<span class="mini-tag">${t}</span>`).join("")}</span>`+
            `<span class="lifestyle-chip-pref">${st.pref}</span></div>`;
        }).join("")+
        `</div>`:"")+
    `</div>`;
}

// ===== 車中泊スポットセクション =====
function renderVanlifeSection(s){
  const el=document.getElementById("vanlife-section");
  if(el) el.innerHTML='<div class="lifestyle-card vanlife-card"><div class="lifestyle-title">🚐 仮眠と宿泊の違い</div>'+parkingGuide+'</div>';
}

const parkingGuide=`<p>運転中の疲労回復のため、車内で仮眠できます。公共の駐車場での宿泊は原則ご遠慮ください。宿泊する場合は専用区画の有無と予約条件を施設にご確認ください。</p>
  <a class="sd-url-link" href="https://www.mlit.go.jp/road/soudan/soudan_03_04.html" target="_blank" rel="noopener">国土交通省の案内を見る ↗</a>`;

// ===== RVパーク検索セクション =====
function renderRVParkSection(){
  const el=document.getElementById("rvpark-section");
  if(el) el.innerHTML='<div class="lifestyle-card"><a class="rvpark-more-link" href="https://www.kurumatabi.com/" target="_blank" rel="noopener">宿泊できるRVパークをくるま旅で探す ↗</a></div>';
}
// ===== 緊急動物病院セクション =====
let _vetInitialized=false;
function renderVetSection(){
  const el=document.getElementById("vet-section");
  if(!el) return;
  if(typeof EMERGENCY_VETS==="undefined"||EMERGENCY_VETS.length===0){
    el.innerHTML=
      `<div class="lifestyle-card vet-card">`+
        `<div class="lifestyle-header">`+
          `<span class="lifestyle-icon">🏥</span>`+
          `<div class="lifestyle-header-text">`+
            `<div class="lifestyle-title">緊急動物病院</div>`+
            `<div class="lifestyle-subtitle">24時間・夜間対応の動物病院を検索</div>`+
          `</div>`+
        `</div>`+
        `<div class="vet-loading">データを読み込み中...</div>`+
      `</div>`;
    let _vetRetry=0;
    const _vetTimer=setInterval(()=>{
      _vetRetry++;
      if(typeof EMERGENCY_VETS!=="undefined"&&EMERGENCY_VETS.length>0){
        clearInterval(_vetTimer);
        renderVetSection();
      } else if(_vetRetry>=10){
        clearInterval(_vetTimer);
        el.innerHTML=
          `<div class="lifestyle-card vet-card">`+
            `<div class="lifestyle-header">`+
              `<span class="lifestyle-icon">🏥</span>`+
              `<div class="lifestyle-header-text">`+
                `<div class="lifestyle-title">緊急動物病院</div>`+
                `<div class="lifestyle-subtitle">24時間・夜間対応の動物病院を検索</div>`+
              `</div>`+
            `</div>`+
            `<div class="vet-loading">データの読み込みに失敗しました。ページを再読み込みしてください。</div>`+
          `</div>`;
      }
    },500);
    return;
  }
  if(_vetInitialized) return;
  _vetInitialized=true;

  const prefList=[...new Set(EMERGENCY_VETS.map(v=>v.pref))].sort();
  const h24=EMERGENCY_VETS.filter(v=>v.type==="24h").length;
  const night=EMERGENCY_VETS.filter(v=>v.type==="night").length;

  el.innerHTML=
    `<div class="lifestyle-card vet-card">`+
      `<div class="lifestyle-header">`+
        `<span class="lifestyle-icon">🏥</span>`+
        `<div class="lifestyle-header-text">`+
          `<div class="lifestyle-title">緊急動物病院</div>`+
          `<div class="lifestyle-subtitle">旅先で愛犬の体調が悪くなったら</div>`+
        `</div>`+
      `</div>`+
      `<div class="vet-emergency-banner">🚨 緊急時は迷わず電話してください</div>`+
      `<div class="rvpark-stat-row">`+
        `<div class="lifestyle-stat"><span class="lifestyle-stat-num">${EMERGENCY_VETS.length}</span><span class="lifestyle-stat-label">登録病院</span></div>`+
        `<div class="lifestyle-stat"><span class="lifestyle-stat-num">${h24}</span><span class="lifestyle-stat-label">24時間対応</span></div>`+
        `<div class="lifestyle-stat"><span class="lifestyle-stat-num">${prefList.length}</span><span class="lifestyle-stat-label">対応都道府県</span></div>`+
      `</div>`+
      `<div class="vet-filter">`+
        `<select id="vet-pref" class="ls-select">`+
          `<option value="">都道府県を選ぶ</option>`+
          PREF_ORDER.map(p=>{
            const has=EMERGENCY_VETS.some(v=>v.pref===p);
            return has?`<option value="${p}">${PREF_EMOJI[p]||""} ${p}</option>`:"";
          }).join("")+
        `</select>`+
        `<select id="vet-type" class="ls-select">`+
          `<option value="">対応時間</option>`+
          `<option value="24h">24時間</option>`+
          `<option value="night">夜間救急</option>`+
          `<option value="holiday">休日対応</option>`+
        `</select>`+
        `<button id="vet-search-btn" class="ls-search-btn vet-btn">🔍 検索</button>`+
      `</div>`+
      `<div id="vet-results" class="vet-results"></div>`+
      `<div class="vet-disclaimer">⚠️ 掲載情報は参考情報です。営業時間・対応状況は変更される場合があります。<strong>必ず事前にお電話でご確認ください。</strong></div>`+
    `</div>`;

  document.getElementById("vet-search-btn").addEventListener("click",runVetSearch);
}

function runVetSearch(){
  const pref=document.getElementById("vet-pref").value;
  const type=document.getElementById("vet-type").value;
  const resultsEl=document.getElementById("vet-results");

  let filtered=EMERGENCY_VETS;
  if(pref) filtered=filtered.filter(v=>v.pref===pref);
  if(type) filtered=filtered.filter(v=>v.type===type);

  if(filtered.length===0){
    resultsEl.innerHTML=`<div class="ls-empty">該当する病院が見つかりませんでした</div>`;
    return;
  }

  filtered.sort((a,b)=>{
    const order={["24h"]:0,["night"]:1,["holiday"]:2};
    return (order[a.type]||9)-(order[b.type]||9);
  });

  resultsEl.innerHTML=filtered.map(v=>{
    const typeLabel=v.type==="24h"?"24時間":(v.type==="night"?"夜間救急":"休日対応");
    const typeCls=v.type==="24h"?"vet-type-24h":(v.type==="night"?"vet-type-night":"vet-type-holiday");
    return `<div class="vet-item">`+
      `<div class="vet-item-header">`+
        `<span class="vet-item-name">${v.name}</span>`+
        `<span class="vet-type-badge ${typeCls}">${typeLabel}</span>`+
      `</div>`+
      `<div class="vet-item-location">📍 ${v.pref}${v.city||""}${v.address||""}</div>`+
      `<div class="vet-item-hours">🕐 ${v.hours||typeLabel}</div>`+
      (v.notes?`<div class="vet-item-notes">${v.notes}</div>`:"")+
      `<div class="vet-item-actions">`+
        (v.tel?`<a href="tel:${v.tel.replace(/[-ー−]/g,"")}" class="vet-call-btn">📞 ${v.tel}</a>`:"")+
        (v.url?`<a href="${v.url}" target="_blank" rel="noopener" class="vet-site-btn">🔗 公式サイト</a>`:"")+
      `</div>`+
    `</div>`;
  }).join("");
}

// ===== おすすめ検索セクション =====
let _lsInitialized=false;
function renderLifestyleSearch(){
  const el=document.getElementById("lifestyle-search-section");
  if(!el) return;
  if(_lsInitialized) return;
  _lsInitialized=true;

  el.innerHTML=
    `<div class="lifestyle-card search-card">`+
      `<div class="lifestyle-header">`+
        `<span class="lifestyle-icon">🔍</span>`+
        `<div class="lifestyle-header-text">`+
          `<div class="lifestyle-title">おすすめ検索</div>`+
          `<div class="lifestyle-subtitle">犬の条件で絞ると、公式案内で確認できた駅だけを表示します。</div>`+
        `</div>`+
      `</div>`+
      `<div class="ls-filters">`+
        `<div class="ls-filter-group-title">🐕 わんこ条件</div>`+
        `<div class="ls-filter-row">`+
          `<label class="ls-filter-label">ドッグラン</label>`+
          `<select id="ls-dogrun" class="ls-select"><option value="">指定なし</option><option value="yes">あり</option></select>`+
        `</div>`+
        `<div class="ls-filter-row">`+
          `<label class="ls-filter-label">大型犬</label>`+
          `<select id="ls-largedog" class="ls-select"><option value="">指定なし</option><option value="yes">OK</option></select>`+
        `</div>`+
        `<div class="ls-filter-row">`+
          `<label class="ls-filter-label">小型/大型 分離</label>`+
          `<select id="ls-separated" class="ls-select"><option value="">指定なし</option><option value="yes">あり</option></select>`+
        `</div>`+
        `<div class="ls-filter-row">`+
          `<label class="ls-filter-label">証明書不要</label>`+
          `<select id="ls-nocert" class="ls-select"><option value="">指定なし</option><option value="yes">不要のみ（現在確認済み0件）</option></select>`+
        `</div>`+
        `<div class="ls-filter-row">`+
          `<label class="ls-filter-label">無料</label>`+
          `<select id="ls-free" class="ls-select"><option value="">指定なし</option><option value="yes">無料のみ</option></select>`+
        `</div>`+

        `<div class="ls-filter-group-title">📍 エリア</div>`+
        `<div class="ls-filter-row">`+
          `<label class="ls-filter-label">地方</label>`+
          `<select id="ls-region" class="ls-select"><option value="">全国</option>`+
            Object.keys(REGIONS).map(r=>`<option value="${r}">${r}</option>`).join("")+
          `</select>`+
        `</div>`+
        `<button id="ls-search-btn" class="ls-search-btn">🔍 検索する</button>`+
      `</div>`+
      `<div id="ls-results" class="ls-results"></div>`+
    `</div>`;

  document.getElementById("ls-search-btn").addEventListener("click",runLifestyleSearch);
}

function runLifestyleSearch(){
  const wantRun=document.getElementById("ls-dogrun").value==="yes";
  const wantLarge=document.getElementById("ls-largedog").value==="yes";
  const wantSep=document.getElementById("ls-separated").value==="yes";
  const wantNoCert=document.getElementById("ls-nocert").value==="yes";
  const wantFree=document.getElementById("ls-free").value==="yes";

  const region=document.getElementById("ls-region").value;
  const resultsEl=document.getElementById("ls-results");

  let stations=MICHINOEKI_DATA;
  if(region) stations=stations.filter(st=>REGIONS[region]&&REGIONS[region].includes(st.pref));

  const matched=stations.map(st=>{
    const fac=getStationFacilities(st);
    if(wantRun&&!fac.dog.hasRun) return null;
    if(wantLarge&&!fac.dog.largeDog) return null;
    if(wantSep&&!fac.dog.separated) return null;
    if(wantNoCert&&fac.dog.certificate!=="不要") return null;
    if(wantFree&&fac.dog.fee!=="無料") return null;

    const info=getVisitInfo(st.id);
    return {st,fac,visited:!!(info&&info.visited)};
  }).filter(Boolean);

  if(matched.length===0){
    resultsEl.innerHTML=`<div class="ls-empty">指定条件を公式情報で確認できた駅はありません。未確認の駅もあります。</div>`;
    return;
  }

  matched.sort((a,b)=>Number(!!b.fac.dog.hasRun)-Number(!!a.fac.dog.hasRun));

  resultsEl.innerHTML=
    `<div class="ls-count">${matched.length}件の道の駅が見つかりました</div>`+
    matched.slice(0,20).map(m=>{
      const tags=[];
      if(m.fac.dog.hasRun) tags.push("🐕 ドッグラン");
      if(m.fac.dog.largeDog) tags.push("🐕‍🦺 大型犬OK");
      if(m.fac.dog.separated) tags.push("↔️ 分離あり");
      if(m.fac.dog.certificate==="不要") tags.push("📄 証明書不要");
      if(m.fac.dog.fee==="無料") tags.push("💰 無料");
      return `<div class="ls-result-item" onclick="openStationDetail(${m.st.id})">`+
        `<div class="ls-result-header">`+
          `<span class="ls-result-name">${PREF_EMOJI[m.st.pref]||""} ${m.st.name}</span>`+
          `<span class="ls-result-visit">${m.visited?"✅":"—"}</span>`+
        `</div>`+
        `<div class="ls-result-pref">${m.st.pref} ${m.st.location}</div>`+
        (tags.length>0?`<div class="ls-result-tags">${tags.map(t=>`<span class="ls-tag">${t}</span>`).join("")}</div>`:"")+
        (m.fac.dog.hasRun?"":"<small>ドッグラン未確認</small>")+
      `</div>`;
    }).join("")+
    (matched.length>20?`<div class="ls-more">他 ${matched.length-20}件</div>`:"");
}

function renderAlmostComplete(s){
  const el=document.getElementById("almost-section");
  if(!el) return;
  const almostPrefs=[];
  Object.entries(s.prefStats).forEach(([p,d])=>{ const r=d.total-d.visited; if(r>0&&r<=3) almostPrefs.push({pref:p,remaining:r}); });
  if(almostPrefs.length===0){ el.innerHTML=""; return; }
  el.innerHTML=`<div class="section-header">もうすぐ制覇！</div>` +
    almostPrefs.map(a=>`<div class="almost-chip">🔥 ${PREF_EMOJI[a.pref]||""} ${a.pref} あと${a.remaining}駅</div>`).join("");
}

function renderList(s){
  const q=document.getElementById("search").value.trim();
  const c=document.getElementById("pref-list"); c.innerHTML="";
  const grouped={}; MICHINOEKI_DATA.forEach(st=>{ if(!grouped[st.pref])grouped[st.pref]=[]; grouped[st.pref].push(st); });

  PREF_ORDER.filter(p=>grouped[p]).forEach(pref=>{
    const stations=grouped[pref];
    const filtered=stations.filter(st=>{
      const i=getVisitInfo(st.id), v=!!(i&&i.visited);
      if(currentFilter==="visited"&&!v)return false;
      if(currentFilter==="unvisited"&&v)return false;
      if(q&&!`${st.name} ${st.location} ${st.pref}`.includes(q))return false;
      return true;
    });
    if(filtered.length===0)return;

    const vc=stations.filter(st=>{const i=getVisitInfo(st.id);return i&&i.visited}).length;
    const pct=Math.round((vc/stations.length)*100);
    const isComplete=pct===100;
    const remaining=stations.length-vc;

    const card=document.createElement("div");
    card.className="pref-card"+(isComplete?" pref-complete":"");
    const regionKey=getRegionKey(pref); if(regionKey) card.setAttribute("data-region",regionKey);

    const header=document.createElement("div"); header.className="pref-header";
    const emoji=PREF_EMOJI[pref]||"";
    const completeBadge=isComplete?' <span class="pref-complete-badge">制覇！</span>':"";
    const almostText=(!isComplete&&remaining<=3)?` <span class="pref-almost">あと${remaining}駅！</span>`:"";
    header.innerHTML=`<div class="pref-name"><span class="pref-emoji">${emoji}</span>${pref}${completeBadge}${almostText} <span class="pref-progress-text">${vc}/${stations.length}（${pct}%）</span></div><span class="chevron">▶</span>`;

    const bar=document.createElement("div"); bar.className="pref-bar";
    bar.innerHTML=`<div class="pref-bar-fill" style="width:${pct}%"></div>`;

    const list=document.createElement("div"); list.className="station-list";
    filtered.forEach(st=>{
      const info=getVisitInfo(st.id), isV=!!(info&&info.visited);
      const isClosed=st.status==="closed";
      const row=document.createElement("div"); row.className="station-row"+(isV?" visited":"")+(isClosed?" closed":"");

      const sData=getStampData(st.id);
      const rarity=sData?sData.rarity:"common";
      const stampBtn=document.createElement("button");
      stampBtn.className="stamp-btn"+(isV?" stamped":"")+" rarity-"+rarity;
      stampBtn.setAttribute("aria-label", isV?"スタンプ済み":"スタンプを押す");
      if(isV) stampBtn.innerHTML=buildStampSVG(st, sData);

      stampBtn.addEventListener("click",()=>{
        if(isV){
          showStampReveal(st, true);
          return;
        }
        const prev=calcStats().visited;
        setVisited(st.id,true);
        stampBtn.classList.add("stamped");
        showStampReveal(st);
        const ns=calcStats();
        for(const m of MILESTONES){ if(prev<m&&ns.visited>=m){ triggerConfetti(m>=100?40:m>=50?30:20); break; } }
        if(ns.prefStats[st.pref].visited>=ns.prefStats[st.pref].total&&!_completedPrefs.has(st.pref)){
          _completedPrefs.add(st.pref); triggerConfetti(35);
        }
        setTimeout(()=>{ render(); checkNewBadges(); checkCertificateTriggers(); showPremiumToast(st.name,st.pref); },600);
      });

      const infoDiv=document.createElement("div"); infoDiv.className="station-info";
      const statusBadge = st.status==="closed"?'<span class="badge-closed">閉鎖</span>'
        : st.status==="temp_closed"?'<span class="badge-temp-closed">休業中</span>'
        : st.status==="renewed"?'<span class="badge-renewed">リニューアル</span>'
        : "";
      const nb=st.isNew?'<span class="badge-new">NEW</span>':statusBadge;
      const primaryPhoto=isV?safeImageDataUrl(info.photo):"";
      const extraPhotoCount=isV&&Array.isArray(info.photos)?info.photos.filter(safeImageDataUrl).length:0;
      const photoCount=(primaryPhoto?1:0)+extraPhotoCount;
      const hasNote=isV&&typeof info.note==="string"&&info.note.length>0;
      const notePreview=hasNote?`<div class="visited-note">📝 ${escapeHtml(info.note.slice(0,30))}${info.note.length>30?"…":""}</div>`:"";
      const photoPreview=primaryPhoto?`<img class="station-photo" src="${primaryPhoto}" alt="写真">${photoCount>1?`<span class="photo-count">+${photoCount-1}</span>`:""}`:"";
      infoDiv.innerHTML=`<div class="station-name">${st.name}${nb}</div><div class="station-meta">${st.location}（${st.round} / ${st.date}登録）</div>${isV&&typeof info.date==="string"&&info.date?`<div class="visited-date">📅 ${escapeHtml(info.date)}</div>`:""}${notePreview}${photoPreview}`;

      const actionsDiv=document.createElement("div");
      actionsDiv.className="station-actions";
      if(isV){
        actionsDiv.innerHTML=
          `<label class="sa-btn sa-camera" title="写真を撮る">`+
            `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>`+
            `${photoCount>0?`<span class="sa-badge">${photoCount}</span>`:""}`+
            `<input type="file" accept="image/*" capture="environment" hidden>`+
          `</label>`+
          `<button class="sa-btn sa-diary${hasNote?" has-note":""}" title="日記を書く">`+
            `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`+
          `</button>`;

        const cameraLabel=actionsDiv.querySelector(".sa-camera");
        const cameraInput=actionsDiv.querySelector('input[type="file"]');
        cameraLabel.addEventListener("click",ev=>{
          if(!isPremium()&&photoCount>=1){
            ev.preventDefault();
            showPaywall();
            return;
          }
        });
        cameraInput.addEventListener("change",ev=>{
          const f=ev.target.files[0]; if(!f) return;
          compressAndSavePhoto(st.id, f, ()=>{ render(); });
          cameraInput.value="";
        });

        const diaryBtn=actionsDiv.querySelector(".sa-diary");
        diaryBtn.addEventListener("click",()=>{
          if(!isPremium()){
            showPaywall();
            return;
          }
          openStationDetail(st.id);
        });

      }
      infoDiv.style.cursor="pointer";
      infoDiv.addEventListener("click",e=>{
          if(e.target.closest(".station-actions")) return;
          openStationDetail(st.id);
      });

      row.appendChild(stampBtn); row.appendChild(infoDiv); row.appendChild(actionsDiv); list.appendChild(row);
    });

    if(q||openPrefs.has(pref)){card.classList.add("open");list.classList.add("open");header.querySelector(".chevron").textContent="▼";}
    header.addEventListener("click",()=>{
      card.classList.toggle("open");list.classList.toggle("open");
      const o=list.classList.contains("open"); header.querySelector(".chevron").textContent=o?"▼":"▶";
      if(o)openPrefs.add(pref);else openPrefs.delete(pref);
    });
    card.appendChild(header);card.appendChild(bar);card.appendChild(list);c.appendChild(card);
  });
  if(!c.children.length){
    const empty=document.createElement("div");
    empty.className="empty-state";
    empty.textContent=q?`「${q}」に一致する道の駅がありません。`:(currentFilter==="visited"?"訪問済みの道の駅はまだありません。":"条件に一致する道の駅がありません。");
    c.appendChild(empty);
  }
}

function renderStats(s){ renderTimeline(s); }

function renderTimeline(s){
  var el=document.getElementById("timeline-list");
  if(!el) return;
  var manual=loadManual();
  var entries=[];
  MICHINOEKI_DATA.forEach(function(st){
    var info=manual[st.id];
    if(!info || !info.visited) return;
    entries.push({id:st.id,name:st.name,pref:st.pref,date:typeof info.date==="string"?info.date:"",photo:safeImageDataUrl(info.photo),memo:typeof info.note==="string"?info.note:""});
  });
  entries.sort(function(a,b){ return (b.date||"").localeCompare(a.date||""); });
  if(entries.length===0){
    el.innerHTML='<div class="no-data">まだ訪問記録がありません。最初の道の駅をチェックしてみましょう！</div>';
    return;
  }
  var prefCounts={},visitCount=0,milestones=[];
  var sorted=entries.slice().sort(function(a,b){return (a.date||"").localeCompare(b.date||"");});
  sorted.forEach(function(e){
    visitCount++;
    if(!prefCounts[e.pref])prefCounts[e.pref]=0;
    prefCounts[e.pref]++;
    var prefTotal=MICHINOEKI_DATA.filter(function(st){return st.pref===e.pref;}).length;
    if(prefCounts[e.pref]===prefTotal) milestones.push({date:e.date,text:e.pref+" 制覇達成！"});
    [10,50,100,300,500,1000,1231].forEach(function(n){
      if(visitCount===n) milestones.push({date:e.date,text:n+"駅 達成！"});
    });
  });
  var msMap={};
  milestones.forEach(function(m){if(!msMap[m.date])msMap[m.date]=[];msMap[m.date].push(m);});
  var html="",lastMonth="";
  entries.forEach(function(e){
    var month=e.date?e.date.substring(0,7):"不明";
    if(month!==lastMonth){
      var label=e.date?(e.date.substring(0,4)+"年"+parseInt(e.date.substring(5,7))+"月"):"日付不明";
      html+='<div class="tl-month">'+label+'</div>';
      lastMonth=month;
    }
    if(msMap[e.date]){
      msMap[e.date].forEach(function(m){html+='<div class="tl-milestone">🏆 '+e.date+" "+m.text+'</div>';});
      delete msMap[e.date];
    }
    var photoHtml=e.photo?'<img class="tl-photo" src="'+e.photo+'" alt="">':'';
    var memoHtml=e.memo?'<div class="tl-memo">'+escapeHtml(e.memo.substring(0,50))+(e.memo.length>50?"…":"")+'</div>':"";
    html+='<div class="tl-entry" data-id="'+e.id+'">'+
      '<div class="tl-dot"></div>'+
      '<div class="tl-content">'+
        '<div class="tl-header"><span class="tl-name">'+(PREF_EMOJI[e.pref]||"📍")+" "+e.name+'</span><span class="tl-date">'+escapeHtml(e.date||"")+'</span></div>'+
        '<div class="tl-pref">'+e.pref+'</div>'+
        photoHtml+memoHtml+
      '</div></div>';
  });
  el.innerHTML=html;
  el.querySelectorAll(".tl-entry").forEach(function(item){
    item.addEventListener("click",function(){
      var st=MICHINOEKI_DATA.find(function(ss){return ss.id===parseInt(item.dataset.id);});
      if(st)showStampReveal(st,true);
    });
  });
}

function getQuestStatus(q, s) {
  if (q.type === "visit") {
    return { cur: s.visited, max: q.target, done: s.visited >= q.target };
  } else if (q.type === "region") {
    var prefs = REGIONS[q.region] || [];
    var rTotal = 0, rVisited = 0;
    prefs.forEach(function(p) { var ps = s.prefStats[p]; if (ps) { rTotal += ps.total; rVisited += ps.visited; } });
    return { cur: rVisited, max: rTotal, done: rTotal > 0 && rVisited >= rTotal };
  } else if (q.type === "allpref") {
    var prefsWith1 = 0;
    Object.values(s.prefStats).forEach(function(p) { if (p.visited > 0) prefsWith1++; });
    return { cur: prefsWith1, max: q.target, done: prefsWith1 >= q.target };
  }
  return { cur: 0, max: 1, done: false };
}

function renderBadges(s){
  var c = document.getElementById("badge-list"); if (!c) return;
  c.innerHTML = "";
  QUESTS.forEach(function(q) {
    var st = getQuestStatus(q, s);
    var prog = st.max > 0 ? Math.min(st.cur / st.max, 1) : 0;
    var statusClass = st.done ? "quest-done" : (st.cur > 0 ? "quest-active" : "quest-locked");
    var icon = st.done ? "✅" : (st.cur > 0 ? "🔥" : "🔒");
    var card = document.createElement("div");
    card.className = "badge-card " + statusClass;
    var certBtn = "";
    if (st.done && typeof showCertificate === "function") {
      var certTitle = q.type === "region" ? q.region + " 制覇" : q.name + " 達成";
      certBtn = '<button class="cert-trigger-btn" data-cert-title="' + certTitle + '" data-cert-sub="' + q.reward + '" data-cert-count="' + st.cur + '">📜 証明書</button>';
    }
    card.innerHTML = '<div class="badge-emoji">' + icon + '</div>' +
      '<div class="badge-title">' + q.name + '</div>' +
      '<div class="badge-desc">' + q.desc + '</div>' +
      '<div class="quest-reward">' + (st.done ? '🏅 ' + q.reward : q.reward) + '</div>' +
      '<div class="badge-progress"><div class="badge-progress-fill" style="width:' + (prog * 100) + '%"></div></div>' +
      '<div class="badge-progress-text">' + Math.min(st.cur, st.max) + ' / ' + st.max + '</div>' +
      certBtn;
    c.appendChild(card);
  });
  c.querySelectorAll(".cert-trigger-btn").forEach(function(btn) {
    btn.addEventListener("click", function() {
      showCertificate(btn.dataset.certTitle, btn.dataset.certSub, parseInt(btn.dataset.certCount));
    });
  });
}

// ===== プレミアム =====
// 開発用: localhost または LAN IP からアクセスした場合は自動で有料解放
function _isDevHost(){
  var h=location.hostname;
  return h==="localhost"||h==="127.0.0.1"||/^192\.168\./.test(h)||/^10\./.test(h);
}
function isPremium(){ return localStorage.getItem("michinoeki_premium")==="true"||_isDevHost(); }
function setPremium(v){ try { localStorage.setItem("michinoeki_premium", v?"true":"false"); } catch(e) {} }

// ===== ライセンスコード（Web直販） =====
// アプリにはSHA-256ハッシュ(license_hashes.js)のみを同梱し、コード原本と照合する。
// サーバーを持たないためクライアント側検証となり、厳密な複製防止はできない前提の設計（¥980買い切りの許容リスク）。
const LICENSE_STORAGE_KEY="michinoeki_license_code";
function normalizeLicenseCode(input){ return String(input==null?"":input).toUpperCase().replace(/[^0-9A-Z]/g,""); }
function loadLicenseCode(){ try { return localStorage.getItem(LICENSE_STORAGE_KEY)||""; } catch(e) { return ""; } }
function saveLicenseCode(code){ try { localStorage.setItem(LICENSE_STORAGE_KEY, normalizeLicenseCode(code)); } catch(e) {} }
async function sha256Hex(text){
  const buf=await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}
async function verifyLicenseCode(input){
  const code=normalizeLicenseCode(input);
  if(code.length<10 || !Array.isArray(window.MICHINOWAN_LICENSE_HASHES)) return false;
  if(!(window.crypto && window.crypto.subtle)) return false; // HTTPS外では検証不可
  try { return window.MICHINOWAN_LICENSE_HASHES.includes(await sha256Hex(code)); }
  catch(e) { return false; }
}
// 起動時・バックアップ復元時: 保存済みコードを再検証して購入済み状態を復元する
async function applyStoredLicense(){
  if(localStorage.getItem("michinoeki_premium")==="true") return;
  const stored=loadLicenseCode();
  if(!stored) return;
  if(await verifyLicenseCode(stored)){ setPremium(true); updatePremiumUI(); render(); }
}

// --- ホーム画面訴求: ツァイガルニク効果 + 保有効果 ---
function renderPremiumNudge(stats){
  const el=document.getElementById("home-premium-nudge");
  if(!el) return;
  if(isPremium()){ el.innerHTML=""; return; }

  const pct=stats.total?Math.round((stats.visited/stats.total)*1000)/10:0;
  const filledCount=Object.values(stats.prefStats).filter(d=>d.visited>0).length;

  let personalMsg;
  if(stats.visited===0) personalMsg="旅の記録を地図に刻もう";
  else if(filledCount<=5) personalMsg=`${filledCount}県に足跡が。地図に色がつき始めます`;
  else if(stats.prefComplete>0) personalMsg=`${stats.prefComplete}県制覇！地図がゴールドに輝いています`;
  else personalMsg=`${filledCount}県を巡った軌跡を、地図で一望`;

  el.innerHTML=
    `<div class="premium-nudge" id="premium-nudge-card">` +
      `<div class="premium-nudge-top">` +
        `<div class="premium-nudge-map">🗾</div>` +
        `<div class="premium-nudge-text">` +
          `<div class="premium-nudge-title"><span class="crown">👑</span> 旅の達成地図</div>` +
          `<div class="premium-nudge-sub">${personalMsg}</div>` +
        `</div>` +
      `</div>` +
      `<div class="premium-nudge-features">` +
        `<span class="premium-nudge-feat">🗾 都道府県の塗り分け</span>` +
        `<span class="premium-nudge-feat">📊 タップで詳細表示</span>` +
        `<span class="premium-nudge-feat">✨ 制覇県が輝く演出</span>` +
      `</div>` +
      `<button class="premium-nudge-cta">マップを解放する</button>` +
      `<div class="premium-nudge-social">買い切り ¥980・追加課金なし</div>` +
    `</div>`;
  document.getElementById("premium-nudge-card").addEventListener("click", showPaywall);
}

// --- もうすぐ制覇に地図ナッジ ---
function renderAlmostMapHint(){
  if(isPremium()) return;
  const el=document.getElementById("almost-section");
  if(!el || !el.innerHTML) return;
  if(el.querySelector(".almost-map-hint")) return;
  const hint=document.createElement("div");
  hint.className="almost-map-hint";
  hint.innerHTML="🗾 マップで残りの駅を確認 →";
  hint.addEventListener("click", showPaywall);
  el.appendChild(hint);
}

// --- 統計タブ訴求: 好奇心ギャップ ---
function renderStatsMapTeaser(stats){
  const el=document.getElementById("stats-premium-nudge");
  if(!el) return;
  if(isPremium()){ el.innerHTML=""; return; }

  const filledCount=Object.values(stats.prefStats).filter(d=>d.visited>0).length;

  el.innerHTML=
    `<div class="stats-map-teaser" id="stats-map-teaser-card">` +
      `<div class="stats-map-teaser-header">` +
        `<div class="stats-map-teaser-title">🗾 地方別マップ分析</div>` +
        `<span class="stats-map-teaser-badge">PRO</span>` +
      `</div>` +
      `<div class="stats-map-preview">` +
        `<div class="stats-map-blur">` +
          `<div class="stats-map-lock">🔒 プレミアムで解放</div>` +
        `</div>` +
      `</div>` +
      `<div class="stats-map-benefits">` +
        `<div class="stats-map-benefit"><span class="stats-map-benefit-icon">🎨</span> ${filledCount}県の訪問状況を色分け表示</div>` +
        `<div class="stats-map-benefit"><span class="stats-map-benefit-icon">🏆</span> 制覇した県がゴールドに輝く</div>` +
        `<div class="stats-map-benefit"><span class="stats-map-benefit-icon">📍</span> 県タップで未訪問の駅を一覧</div>` +
      `</div>` +
    `</div>`;
  document.getElementById("stats-map-teaser-card").addEventListener("click", showPaywall);
}

// --- チェックイン後トースト: ピークエンドの法則 ---
let _toastTimer=null;
function showPremiumToast(stationName, prefName){
  if(isPremium()) return;
  const el=document.getElementById("premium-toast");
  if(!el) return;

  const msgs=[
    `🗾 ${prefName}の地図が更新！ <span class="toast-gold">マップで確認 →</span>`,
    `✨ ${prefName}に新しい足跡！ <span class="toast-gold">地図を見る →</span>`,
    `🎯 ${prefName}の達成率UP！ <span class="toast-gold">マップで確認 →</span>`,
  ];
  el.innerHTML=msgs[Math.floor(Math.random()*msgs.length)];
  el.hidden=false;
  el.onclick=()=>{ el.hidden=true; showPaywall(); };

  if(_toastTimer) clearTimeout(_toastTimer);
  _toastTimer=setTimeout(()=>{ el.hidden=true; },5000);
}

function updatePremiumUI(){
  const gate=document.getElementById("map-premium-gate");
  const unlocked=document.getElementById("map-unlocked");
  const dot=document.getElementById("map-premium-dot");
  const navBadge=document.getElementById("nav-premium-badge");
  const banner=document.getElementById("premium-status-banner");
  const premium=isPremium();

  document.getElementById("enter-code").style.display=premium?"none":"";
  if(gate) gate.style.display=premium?"none":"";
  if(unlocked) unlocked.style.display=premium?"":"none";
  if(dot) dot.style.display=premium?"none":"";
  if(navBadge) navBadge.hidden=!premium;

  if(banner){
    if(premium){
      const s=calcStats();
      banner.innerHTML=
        `<div class="premium-banner">` +
          `<div class="premium-banner-icon">👑</div>` +
          `<div class="premium-banner-text">` +
            `<div class="premium-banner-title">みちのわんマスター</div>` +
            `<div class="premium-banner-sub">全機能が解放されています</div>` +
          `</div>` +
          `<div class="premium-banner-stats">` +
            `<div class="premium-banner-stat">${s.prefComplete}<span>県</span></div>` +
          `</div>` +
        `</div>`;
    } else {
      banner.innerHTML="";
    }
  }
}

function showPaywall(){ document.getElementById("paywall-modal").hidden=false; }

document.getElementById("premium-gate-cta").addEventListener("click", showPaywall);
document.getElementById("premium-gate-restore").addEventListener("click",()=>{
  showPaywall();
  document.getElementById("license-section").hidden=false;
});

document.querySelectorAll(".price-option").forEach(o=>{
  o.addEventListener("click",()=>{
    document.querySelectorAll(".price-option").forEach(x=>x.classList.remove("selected"));
    o.classList.add("selected");
  });
});
document.getElementById("paywall-cta").addEventListener("click",()=>{
  if(REVENUE_CONFIG.webPurchaseUrl){
    window.open(REVENUE_CONFIG.webPurchaseUrl,"_blank","noopener");
  } else {
    alert("購入ページは現在準備中です。公開まで少しお待ちください。");
  }
});

// --- ライセンスコード入力 ---
document.getElementById("enter-code").onclick=()=>{
  showPaywall();
  licenseSection.hidden=false;
  licenseInput.focus();
  licenseInput.scrollIntoView({block:"center"});
};
const licenseToggle=document.getElementById("license-toggle");
const licenseSection=document.getElementById("license-section");
const licenseInput=document.getElementById("license-input");
const licenseSubmit=document.getElementById("license-submit");
const licenseError=document.getElementById("license-error");
licenseToggle.addEventListener("click",()=>{
  licenseSection.hidden=!licenseSection.hidden;
  if(!licenseSection.hidden) licenseInput.focus();
});
licenseSubmit.addEventListener("click",async()=>{
  const raw=licenseInput.value;
  if(!normalizeLicenseCode(raw)){
    licenseError.textContent="コードを入力してください。";
    licenseError.hidden=false;
    return;
  }
  licenseSubmit.disabled=true; licenseError.hidden=true;
  const ok=await verifyLicenseCode(raw);
  licenseSubmit.disabled=false;
  if(ok){
    saveLicenseCode(raw);
    licenseInput.value="";
    document.getElementById("paywall-modal").hidden=true;
    activatePremium();
  } else {
    licenseError.textContent="コードが確認できませんでした。ハイフンを含めてそのまま入力してみてください。";
    licenseError.hidden=false;
  }
});

function activatePremium(){
  setPremium(true);
  updatePremiumUI(); render();
  showPremiumCelebration();
}

// URLパラメーターだけで購入済みにすると誰でも解除できるため、ここでは有効化しない。
// 本番の購入復元はStripeのWebhookまたはアプリストアのレシート検証後に activatePremium() を呼ぶ。
(function discardUnverifiedPaymentReturn(){
  const params=new URLSearchParams(window.location.search);
  if(params.has("premium")){
    params.delete("premium");
    const query=params.toString();
    window.history.replaceState({}, "", window.location.pathname+(query?"?"+query:"")+window.location.hash);
  }
})();

function showPremiumCelebration(){
  triggerConfetti(50);
  const overlay=document.createElement("div");
  overlay.className="premium-celebrate-overlay";
  overlay.innerHTML=
    `<div class="premium-celebrate">` +
      `<div class="premium-celebrate-crown">👑</div>` +
      `<div class="premium-celebrate-title">みちのわんマスター<br>へようこそ！</div>` +
      `<div class="premium-celebrate-features">` +
        `<div class="premium-celebrate-feat"><span>🗾</span> 旅の達成地図が解放されました</div>` +
        `<div class="premium-celebrate-feat"><span>📷</span> スタンプ写真が無制限に</div>` +
        `<div class="premium-celebrate-feat"><span>📝</span> 旅の日記 + 複数写真記録</div>` +
      `</div>` +
      `<button class="premium-celebrate-btn">マップを見に行く</button>` +
    `</div>`;
  document.body.appendChild(overlay);
  requestAnimationFrame(()=>overlay.classList.add("show"));

  const close=()=>{
    overlay.classList.remove("show");
    setTimeout(()=>{ if(overlay.parentNode) overlay.remove(); },400);
    switchTab("map");
  };
  overlay.querySelector(".premium-celebrate-btn").addEventListener("click",close);
  overlay.addEventListener("click",e=>{ if(e.target===overlay) close(); });
}
document.getElementById("paywall-skip").addEventListener("click",()=>{
  document.getElementById("paywall-modal").hidden=true;
});

// ===== タブ =====
function switchTab(tabName) {
  document.querySelectorAll(".btab").forEach(x=>x.classList.remove("active"));
  document.querySelectorAll(".pc-nav-item").forEach(x=>x.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(x=>x.classList.remove("active"));
  const parentTab = tabName==="list"?"home":["stats","stamps","badges"].includes(tabName)?"diary":tabName;
  document.querySelectorAll("[data-tab]").forEach(n=>{
    n.classList.toggle("active",n.dataset.tab===parentTab);
    n.setAttribute("aria-current",n.dataset.tab===parentTab?"page":"false");
  });
  const panel=document.getElementById("tab-"+tabName);
  if(panel){
    panel.classList.add("active");
    if(parentTab!==tabName&&!panel.querySelector(".route-return")){
      const back=document.createElement("button");
      back.className="route-return";
      back.textContent=parentTab==="home"?"← ホームへ":"← 旅の記録へ";
      back.onclick=()=>switchTab(parentTab);
      panel.prepend(back);
    }
  }
  window.scrollTo(0,0);
}
document.querySelectorAll(".btab").forEach(t=>{
  t.addEventListener("click",()=>{ switchTab(t.dataset.tab); });
});
document.querySelectorAll(".pc-nav-item").forEach(t=>{
  t.addEventListener("click",()=>{ switchTab(t.dataset.tab); });
});

// ===== PC サイドバー フッター更新 =====
function updatePCSidebar() {
  var levelEl = document.getElementById("pc-sidebar-level");
  var progEl = document.getElementById("pc-sidebar-progress");
  if(!levelEl || !progEl) return;
  var s = calcStats();
  var lv = getLevel(s.visited);
  var pct = s.total ? Math.round(s.visited/s.total*100) : 0;
  levelEl.textContent = lv.emoji + " " + lv.title;
  progEl.textContent = s.visited + "/" + s.total + "駅 (" + pct + "%) " + s.prefComplete + "県制覇";
}

// ===== 駅詳細 =====
let _detailStationId=null;
const detailModal=document.getElementById("station-detail-modal");
const detailHeader=document.getElementById("station-detail-header");
const detailBody=document.getElementById("station-detail-body");

function getStationFacilities(st){
  // Only fields explicitly documented by the operator belong in search.
  const dog=(typeof DOGRUN_REAL==="undefined"?[]:DOGRUN_REAL).find(r=>r.name===st.name && r.pref===st.pref && r.url && r.checkedAt);
  return {dog:dog||{}};

}

const USER_CONTRIB_KEY="michinoeki_user_contrib";
function loadUserContribData(){
  try{ const d=JSON.parse(localStorage.getItem(USER_CONTRIB_KEY)||"{}"); return d&&typeof d==="object"&&!Array.isArray(d)?d:{}; }catch{ return {}; }
}
function loadUserContrib(stationId){
  return loadUserContribData()[stationId]||null;
}
function saveUserContrib(stationId, data){
  try{
    const d=loadUserContribData();
    d[stationId]=data;
    localStorage.setItem(USER_CONTRIB_KEY,JSON.stringify(d));
    return true;
  } catch { alert("メモを保存できませんでした。空き容量をご確認ください。"); return false; }
}

function renderStars(n,max){
  let h="";
  for(let i=1;i<=max;i++) h+=i<=n?`<span class="star filled">★</span>`:`<span class="star empty">☆</span>`;
  return h;
}

function reviewLinks(st){
  return `<section class="sd-section trip-reviews">
    <h3 class="sd-section-title">この駅の口コミ</h3>
    <p>個人メモは送信されません。</p>
    <div class="trip-links" style="grid-template-columns:1fr">
      <a href="reviews.html?station=${st.id}" id="jp-review">口コミを見る・書く →</a>
    </div>
  </section>`;
}

function openStationDetail(stationId){
  const st=MICHINOEKI_DATA.find(s=>s.id===stationId);
  if(!st) return;
  const info=getVisitInfo(stationId);
  const visited=info&&info.visited;
  _detailStationId=stationId;

  const emoji=PREF_EMOJI[st.pref]||"📍";
  const visitBadge=visited?`<span class="sd-visit-badge visited">✅ 訪問済み</span>`:`<span class="sd-visit-badge unvisited">未訪問</span>`;
  detailHeader.innerHTML=
    `<div class="sd-emoji">${emoji}</div>`+
    `<div class="sd-info">`+
      `<div class="sd-name">${st.name}</div>`+
      `<div class="sd-meta">${st.pref} ${st.location}</div>`+
    `</div>`+
    `<div class="sd-date">${visited?"📅 "+(escapeHtml(info.date||"—")):visitBadge}</div>`;

  const fac=getStationFacilities(st);

  let html=travel.actions(st);

  const d=fac.dog;
  html+=`<div class="sd-section sd-facility-section">`;
  html+=`<div class="sd-section-title">🐕 わんこ情報</div>`;
  html+=`<a class="dog-map-link" href="${dogMap(st.pref+" "+st.location+" 道の駅 "+st.name+" 周辺")}" target="_blank" rel="noopener noreferrer">この駅周辺のドッグランを探す ↗<small>Google マップ</small></a>`;
  const yesNo=v=>v===true?"あり":v===false?"なし":"未確認";
  const row=(label,value)=>`<div class="sd-dog-row"><span class="sd-dog-key">${label}</span><span class="sd-dog-val">${escapeHtml(value||"未確認")}</span></div>`;
  if(d.url) html+=`<a class="sd-url-link" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">公式案内 ↗（${d.checkedAt} 確認）</a><p>当日の営業状況や利用規約は公式案内をご確認ください。</p>`;
  html+='<div class="sd-dog-grid">'+row("ドッグラン",yesNo(d.hasRun))+row("大型犬",d.largeDog===true?"利用可":d.largeDog===false?"利用不可":null)+row("エリア分離",yesNo(d.separated))+row("証明書",d.certificate)+row("料金",d.fee)+'</div>';
  if(d.notes) html+=`<p>${escapeHtml(d.notes)}</p>`;
  html+='<details><summary>仮眠・車中泊の注意点</summary><p>宿泊専用区画は未確認です。</p>'+parkingGuide+'</details>';
  const memo=loadUserContrib(st.id);
  if(memo){
    html+='<h4>自分のメモ（この端末のみ）</h4>'+escapeHtml(memo.updatedAt||"");
    for(const [key,label] of Object.entries({runType:"犬用エリア",largeDog:"大型犬対応",separated:"分離",size:"広さ",certificate:"証明書",fee:"料金",water:"水飲み場",toilet:"トイレ評価",vanlife:"車中泊評価",userComment:"コメント"})){
      const value=memo[key];
      if(value!=null) html+=row(label,typeof value==="boolean"?yesNo(value):String(value));
    }
  }
  html+='<button class="sd-contribute-btn" id="sd-contribute-btn">📝 自分のメモを編集</button></div>';
  html+=reviewLinks(st);

  if(typeof EMERGENCY_VETS!=="undefined"&&EMERGENCY_VETS.length>0){
    const nearVets=EMERGENCY_VETS.filter(v=>v.pref===st.pref);
    if(nearVets.length>0){
      html+=`<div class="sd-section sd-vet-section">`;
      html+=`<div class="sd-section-title">🏥 ${st.pref}の緊急動物病院</div>`;
      nearVets.forEach(v=>{
        const typeLabel=v.type==="24h"?"24時間":(v.type==="night"?"夜間救急":"休日対応");
        const typeCls=v.type==="24h"?"vet-type-24h":(v.type==="night"?"vet-type-night":"vet-type-holiday");
        html+=`<div class="sd-vet-item">`;
        html+=`<div class="sd-vet-header"><span class="sd-vet-name">${v.name}</span><span class="vet-type-badge ${typeCls}">${typeLabel}</span></div>`;
        if(v.city) html+=`<div class="sd-vet-addr">📍 ${v.pref}${v.city}${v.address||""}</div>`;
        html+=`<div class="sd-vet-hours">🕐 ${v.hours||typeLabel}</div>`;
        if(v.notes) html+=`<div class="sd-vet-notes">${v.notes}</div>`;
        html+=`<div class="sd-vet-actions">`;
        if(v.tel) html+=`<a href="tel:${v.tel.replace(/[-ー−]/g,"")}" class="vet-call-btn">📞 ${v.tel}</a>`;
        if(v.url) html+=`<a href="${v.url}" target="_blank" rel="noopener" class="vet-site-btn">🔗 詳細</a>`;
        html+=`</div></div>`;
      });
      html+=`</div>`;
    }
  }

  if(st.url){
    html+=`<div class="sd-section">`;
    html+=`<div class="sd-section-title">🔗 公式サイト</div>`;
    html+=`<a href="${st.url}" target="_blank" rel="noopener" class="sd-url-link">${st.url.replace(/^https?:\/\//,"").slice(0,40)}… <span class="sd-url-arrow">↗</span></a>`;
    html+=`</div>`;
  }

  if(visited){
    const photos=Array.isArray(info.photos)?info.photos:[];
    const allPhotos=(info.photo?[info.photo,...photos]:[...photos]).map(safeImageDataUrl).filter(Boolean);
    const premium=isPremium();
    const maxFree=1;

    html+=`<div class="sd-section">`;
    html+=`<div class="sd-section-title">📷 写真</div>`;
    html+=`<div class="sd-photos" id="sd-photos">`;
    allPhotos.forEach((p,i)=>{
      html+=`<img class="sd-photo-thumb" src="${p}" data-idx="${i}" alt="写真${i+1}">`;
    });
    if(premium || allPhotos.length < maxFree){
      html+=`<label class="sd-photo-add" id="sd-photo-add-btn"><span>+</span><span class="sd-photo-add-label">追加</span><input type="file" accept="image/*" capture="environment" id="sd-photo-input" hidden></label>`;
    } else {
      html+=`<div class="sd-photo-add locked" id="sd-photo-add-locked"><span>👑</span><span class="sd-photo-add-label">PRO</span></div>`;
    }
    html+=`</div></div>`;

    html+=buildAffiliateSection(st);

    html+=`<div class="sd-section">`;
    html+=`<div class="sd-section-title">📝 旅の日記</div>`;
    if(premium){
      html+=`<textarea class="sd-diary" id="sd-diary" placeholder="この道の駅の思い出を書いてみましょう…">${escapeHtml(info.note||"")}</textarea>`;
    } else {
      html+=`<div class="sd-diary-lock" id="sd-diary-lock">`;
      html+=`<div class="sd-diary-lock-icon">📝</div>`;
      html+=`<div class="sd-diary-lock-text">`;
      html+=`<div class="sd-diary-lock-title">旅の日記を記録</div>`;
      html+=`<div class="sd-diary-lock-sub">プレミアムで解放 →</div>`;
      html+=`</div></div>`;
    }
    html+=`</div>`;
  } else {
    html+=`<div class="sd-section sd-checkin-section">`;
    html+=`<button class="sd-checkin-btn" id="sd-quick-checkin">この駅の訪問を記録</button>`;
    html+=`</div>`;
  }

  detailBody.innerHTML=html;
  document.getElementById("jp-review").onclick=()=>saveStationDetail();
  const source=document.createElement("small");
  source.id="n-source";
  const actions=detailBody.querySelector(".j-actions");
  const feedback=document.createElement("div");
  feedback.id="r-feedback";feedback.setAttribute("role","status");
  actions.after(feedback);
  const quick=detailBody.querySelector(".sd-checkin-section");
  if(quick)feedback.after(quick);
  detailBody.append(source);
  document.getElementById("station-detail-save").hidden=!detailBody.querySelector("#sd-diary");
  document.querySelector(".station-detail-modal").scrollTop=0;
  window.dispatchEvent(new Event("station-open"));
  travel.bind(st.id);
  document.getElementById("j-toggle").addEventListener("click",e=>{
    refreshRoutes();
    if(e.currentTarget.getAttribute("aria-pressed")==="true"){
      feedback.innerHTML='このブラウザに保存しました。<button>保存した駅を見る →</button>';
      feedback.querySelector("button").onclick=()=>{document.getElementById("station-detail-close").click();switchTab("saved");};
    }else feedback.textContent="保存した駅から外しました。";
  });

  document.querySelectorAll(".sd-photo-thumb").forEach(img=>{
    img.addEventListener("click",()=>{
      const idx=parseInt(img.dataset.idx,10);
      const ov=document.createElement("div");
      ov.className="sd-photo-full-overlay";
      ov.innerHTML=`<img src="${img.src}"><button type="button" class="sd-photo-delete-btn">🗑 削除</button>`;
      ov.addEventListener("click",()=>ov.remove());
      document.body.appendChild(ov);
      ov.querySelector(".sd-photo-delete-btn").addEventListener("click",e=>{
        e.stopPropagation();
        if(confirm("この写真を削除しますか？")){
          removePhotoFromStation(_detailStationId, idx);
          ov.remove();
          openStationDetail(_detailStationId);
        }
      });
    });
  });

  const photoInput=document.getElementById("sd-photo-input");
  if(photoInput){
    photoInput.addEventListener("change",e=>{
      const f=e.target.files[0]; if(!f) return;
      compressAndSavePhoto(_detailStationId, f, ()=>{
        openStationDetail(_detailStationId);
      });
    });
  }

  const lockedAdd=document.getElementById("sd-photo-add-locked");
  if(lockedAdd) lockedAdd.addEventListener("click", showPaywall);

  const diaryLock=document.getElementById("sd-diary-lock");
  if(diaryLock) diaryLock.addEventListener("click", showPaywall);

  const quickCheckin=document.getElementById("sd-quick-checkin");
  if(quickCheckin){
    quickCheckin.addEventListener("click",()=>{
      setVisited(stationId,true);
      render(); checkNewBadges(); checkCertificateTriggers();
      openStationDetail(stationId);
    });
  }

  const contribBtn=document.getElementById("sd-contribute-btn");
  if(contribBtn){
    contribBtn.addEventListener("click",()=>{
      openContribModal(stationId);
    });
  }

  detailModal.hidden=false;
  detailModal.querySelector(".modal").scrollTop=0;
  detailBody.scrollTop=0;
}

function openContribModal(stationId){
  const st=MICHINOEKI_DATA.find(s=>s.id===stationId);
  if(!st) return;
  document.getElementById("contrib-station-name").textContent=`${PREF_EMOJI[st.pref]||""} ${st.pref} — ${st.name}`;
  document.querySelectorAll("#contrib-modal select").forEach(el=>el.selectedIndex=0);
  document.getElementById("contrib-comment").value="";
  const existing=loadUserContrib(stationId);
  if(existing){
    if(existing.runType) document.getElementById("contrib-dogrun").value=existing.runType;
    if(existing.largeDog!==undefined) document.getElementById("contrib-largedog").value=String(existing.largeDog);
    if(existing.separated!==undefined) document.getElementById("contrib-separated").value=String(existing.separated);
    if(existing.size) document.getElementById("contrib-size").value=existing.size;
    if(existing.certificate) document.getElementById("contrib-cert").value=existing.certificateRequired?"必要":existing.certificate==="不要"?"不要":"推奨";
    if(existing.fee) document.getElementById("contrib-fee").value=existing.fee==="無料"?"無料":"有料";
    if(existing.water!==undefined) document.getElementById("contrib-water").value=String(existing.water);
    if(existing.toilet) document.getElementById("contrib-toilet").value=String(existing.toilet);
    if(existing.vanlife) document.getElementById("contrib-vanlife").value=String(existing.vanlife);
    if(existing.userComment) document.getElementById("contrib-comment").value=existing.userComment;
  }
  document.getElementById("contrib-modal").hidden=false;
  document.getElementById("contrib-modal")._stationId=stationId;
}

document.getElementById("contrib-cancel").addEventListener("click",()=>{
  document.getElementById("contrib-modal").hidden=true;
});
document.getElementById("contrib-submit").addEventListener("click",()=>{
  const modal=document.getElementById("contrib-modal");
  const sid=modal._stationId;
  const data={};
  const run=document.getElementById("contrib-dogrun").value;
  if(run){ data.hasRun=run!=="なし"; data.runType=run; }
  const large=document.getElementById("contrib-largedog").value;
  if(large) data.largeDog=large==="true";
  const sep=document.getElementById("contrib-separated").value;
  if(sep) data.separated=sep==="true";
  const size=document.getElementById("contrib-size").value;
  if(size) data.size=size;
  const cert=document.getElementById("contrib-cert").value;
  if(cert){ data.certificateRequired=cert==="必要"; data.certificate=cert==="必要"?"狂犬病・混合ワクチン証明書":(cert==="推奨"?"狂犬病証明書推奨":"不要"); }
  const fee=document.getElementById("contrib-fee").value;
  if(fee) data.fee=fee;
  const water=document.getElementById("contrib-water").value;
  if(water) data.water=water==="true";
  const toilet=parseInt(document.getElementById("contrib-toilet").value);
  if(toilet) data.toilet=toilet;
  const vanlife=parseInt(document.getElementById("contrib-vanlife").value);
  if(vanlife) data.vanlife=vanlife;
  const comment=document.getElementById("contrib-comment").value.trim();
  if(comment) data.userComment=comment;
  data.updatedAt=new Date().toISOString().slice(0,10);
  if(!saveUserContrib(sid, data)) return;
  modal.hidden=true;
  openStationDetail(sid);
  alert("この端末にメモを保存しました 🐾");
});

function addPhotoToStation(stationId, dataUrl){
  const m=loadManual();
  const entry=m[stationId];
  if(!entry) return;
  if(!entry.photo){
    entry.photo=dataUrl;
  } else {
    if(!entry.photos) entry.photos=[];
    entry.photos.push(dataUrl);
  }
  m[stationId]=entry;
  saveManual(m);
}

function removePhotoFromStation(stationId, idx){
  const m=loadManual();
  const entry=m[stationId];
  if(!entry) return;
  const photos=Array.isArray(entry.photos)?entry.photos:[];
  const all=entry.photo?[entry.photo,...photos]:[...photos];
  if(idx<0||idx>=all.length) return;
  all.splice(idx,1);
  if(all.length){ entry.photo=all[0]; entry.photos=all.slice(1); }
  else { delete entry.photo; delete entry.photos; }
  m[stationId]=entry;
  saveManual(m);
}

function saveStationDetail(){
  if(!_detailStationId) return;
  const m=loadManual();
  const entry=m[_detailStationId];
  if(!entry) return;
  const diaryEl=document.getElementById("sd-diary");
  if(diaryEl) entry.note=diaryEl.value;
  m[_detailStationId]=entry;
  saveManual(m);
  render();
}

document.getElementById("station-detail-save").addEventListener("click",()=>{
  saveStationDetail();
  detailModal.hidden=true;
});
document.getElementById("station-detail-close").addEventListener("click",()=>{
  saveStationDetail();
  detailModal.hidden=true;
});
detailModal.addEventListener("click",e=>{
  if(e.target===detailModal){ saveStationDetail(); detailModal.hidden=true; }
});

// ===== 検索・フィルター =====
let _searchTimer=null;
document.getElementById("search").addEventListener("input",function(){
  if(_searchTimer) clearTimeout(_searchTimer);
  _searchTimer=setTimeout(function(){ renderList(calcStats()); },200);
});
document.querySelectorAll(".filter-chip").forEach(chip=>{
  chip.addEventListener("click",()=>{
    document.querySelectorAll(".filter-chip").forEach(c=>c.classList.remove("active"));
    chip.classList.add("active");
    currentFilter=chip.dataset.filter;
    render();
  });
});

// ===== スタンプモーダル =====
const stampModal=document.getElementById("stamp-modal"),stampPhotoInput=document.getElementById("stamp-photo"),stampPreview=document.getElementById("stamp-preview"),stampSearch=document.getElementById("stamp-search"),stampResults=document.getElementById("stamp-results"),stampSelected=document.getElementById("stamp-selected"),stampConfirm=document.getElementById("stamp-confirm");
let stampPhotoData=null,stampSelectedId=null;
document.getElementById("open-stamp-btn").addEventListener("click",()=>{resetStampModal();stampModal.hidden=false;});
document.getElementById("stamp-cancel").addEventListener("click",()=>{stampModal.hidden=true;});
function resetStampModal(){stampPhotoData=null;stampSelectedId=null;stampPhotoInput.value="";stampPreview.hidden=true;stampSearch.value="";stampResults.innerHTML="";stampSelected.textContent="";stampConfirm.disabled=true;}
stampPhotoInput.addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const img=new Image(),r=new FileReader();r.onload=ev=>{img.onload=()=>{const mx=400,sc=Math.min(1,mx/img.width),cv=document.createElement("canvas");cv.width=img.width*sc;cv.height=img.height*sc;cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);stampPhotoData=cv.toDataURL("image/jpeg",0.7);stampPreview.src=stampPhotoData;stampPreview.hidden=false;};img.src=ev.target.result;};r.readAsDataURL(f);});
stampSearch.addEventListener("input",()=>{const t=stampSearch.value.trim();stampResults.innerHTML="";if(!t)return;MICHINOEKI_DATA.filter(s=>`${s.name} ${s.pref} ${s.location}`.includes(t)).slice(0,20).forEach(s=>{const d=document.createElement("div");d.textContent=`${PREF_EMOJI[s.pref]||""} ${s.pref} - ${s.name}（${s.location}）`;d.addEventListener("click",()=>{stampSelectedId=s.id;stampSelected.textContent=`選択中: ${s.pref} ${s.name}`;stampResults.innerHTML="";stampSearch.value=`${s.pref} ${s.name}`;stampConfirm.disabled=false;});stampResults.appendChild(d);});});
stampConfirm.addEventListener("click",()=>{if(stampSelectedId===null)return;const st=MICHINOEKI_DATA.find(s=>s.id===stampSelectedId);setVisited(stampSelectedId,true,stampPhotoData);stampModal.hidden=true;render();checkNewBadges();checkCertificateTriggers();if(st)showPremiumToast(st.name,st.pref);});

// ===== バックアップ =====
function isPlainObject(value){ return !!value&&typeof value==="object"&&!Array.isArray(value); }
function createBackupData(){
  const backup={app:"michinowan",schemaVersion:2,travel:travel.read(),manual:loadManual(),dismissed:loadDismissed(),settings:loadSettings(),userContrib:loadUserContribData(),exportedAt:new Date().toISOString()};
  const license=loadLicenseCode();
  if(license) backup.license=license;
  return backup;
}
function validateBackupData(data){
  if(!isPlainObject(data)) return false;
  if(data.manual!==undefined&&!isPlainObject(data.manual)) return false;
  if(data.dismissed!==undefined&&!Array.isArray(data.dismissed)) return false;
  if(data.settings!==undefined&&!isPlainObject(data.settings)) return false;
  if(data.userContrib!==undefined&&!isPlainObject(data.userContrib)) return false;
  if(data.travel!==undefined&&!travel.valid(data.travel)) return false;
  if(data.license!==undefined&&typeof data.license!=="string") return false;
  return true;
}
function downloadBackupFile(file,fileName){
  const url=URL.createObjectURL(file),anchor=document.createElement("a");
  anchor.href=url; anchor.download=fileName; anchor.style.display="none";
  document.body.appendChild(anchor); anchor.click();
  setTimeout(()=>{ anchor.remove(); URL.revokeObjectURL(url); },1500);
}
async function exportBackup(){
  const fileName=`michinowan_backup_${new Date().toISOString().slice(0,10)}.json`;
  const file=new File([JSON.stringify(createBackupData(),null,2)],fileName,{type:"application/json"});
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{ await navigator.share({files:[file],title:"みちのわん バックアップ",text:"みちのわんの訪問記録バックアップです。"}); return; }
    catch(e){ if(e&&e.name==="AbortError") return; }
  }
  // iOSホーム画面アプリではa[download]が効かず生JSONへ遷移してしまうため、コピー方式のモーダルへ切り替える
  if(isAppleMobile&&isStandalone){ openBackupModal(); return; }
  downloadBackupFile(file,fileName);
}
document.getElementById("export-btn").addEventListener("click",exportBackup);
function importBackupFromText(text){
  try{
    const d=JSON.parse(text);
    if(!validateBackupData(d)){alert("バックアップデータの形式が不正です。");return false;}
    if(d.travel!==undefined&&!travel.save(d.travel)) return false;
    if(d.manual!==undefined)saveManual(d.manual);
    if(d.dismissed!==undefined)saveDismissed(d.dismissed);
    if(d.settings!==undefined)saveSettings(d.settings);
    if(d.userContrib!==undefined)localStorage.setItem(USER_CONTRIB_KEY,JSON.stringify(d.userContrib));
    if(typeof d.license==="string"&&d.license){saveLicenseCode(d.license);applyStoredLicense();}
    render();alert("バックアップを読み込みました！");return true;
  }catch{alert("読み込みに失敗しました。ファイルの形式を確認してください。");return false;}
}
const importFile=document.getElementById("import-file");
document.getElementById("import-btn").addEventListener("click",()=>importFile.click());
importFile.addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{importBackupFromText(ev.target.result);};r.readAsText(f);importFile.value="";});

// ===== バックアップ（コピー方式）モーダル =====
const backupModal=document.getElementById("backup-modal"),backupPasteArea=document.getElementById("backup-paste-area"),backupCopyDone=document.getElementById("backup-copy-done");
function openBackupModal(){backupCopyDone.hidden=true;backupPasteArea.value="";backupModal.hidden=false;}
document.getElementById("backup-copy-btn").addEventListener("click",()=>{
  const text=JSON.stringify(createBackupData());
  navigator.clipboard.writeText(text).then(()=>{backupCopyDone.hidden=false;})
    .catch(()=>{backupPasteArea.value=text;alert("自動コピーができませんでした。下の欄の文を長押し→全選択→コピーしてください。");});
});
document.getElementById("backup-paste-import-btn").addEventListener("click",()=>{
  const t=backupPasteArea.value.trim();
  if(!t){alert("バックアップ文を貼り付けてください。");return;}
  if(importBackupFromText(t)){backupPasteArea.value="";backupModal.hidden=true;}
});
document.getElementById("backup-close").addEventListener("click",()=>{backupModal.hidden=true;});
backupModal.addEventListener("click",e=>{if(e.target===backupModal)backupModal.hidden=true;});

// ===== iPhoneホーム画面追加ガイド =====
const iosInstallBtn=document.getElementById("ios-install-btn"),iosInstallModal=document.getElementById("ios-install-modal"),iosInstallClose=document.getElementById("ios-install-close");
const isAppleMobile=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const isStandalone=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
if(iosInstallBtn&&isAppleMobile&&!isStandalone) iosInstallBtn.hidden=false;
if(iosInstallBtn&&iosInstallModal) iosInstallBtn.addEventListener("click",()=>{iosInstallModal.hidden=false;});
if(iosInstallClose&&iosInstallModal) iosInstallClose.addEventListener("click",()=>{iosInstallModal.hidden=true;});
if(iosInstallModal) iosInstallModal.addEventListener("click",e=>{if(e.target===iosInstallModal)iosInstallModal.hidden=true;});

// ===== 音声 =====
const voiceModal=document.getElementById("voice-modal"),voiceStatus=document.getElementById("voice-status"),voiceRecognized=document.getElementById("voice-recognized"),voiceMatches=document.getElementById("voice-matches"),voiceDoneMsg=document.getElementById("voice-done-msg"),voiceMicBtn=document.getElementById("voice-mic"),voiceFallbackInput=document.getElementById("voice-fallback-input");
let recognition=null,isListening=false;
// iOSのホーム画面アプリ等ではSpeechRecognition自体が使えないため、入力欄（キーボードの音声入力で代替可）へフォールバックする
const srSupported=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
function initSR(){const S=window.SpeechRecognition||window.webkitSpeechRecognition;if(!S)return null;const r=new S();r.lang="ja-JP";r.continuous=false;r.interimResults=true;r.maxAlternatives=3;return r;}
function norm(s){return s.replace(/[\s　]+/g,"").replace(/[ぁ-ん]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60)).toLowerCase();}
function score(a,b){const x=norm(a),y=norm(b);if(x===y)return 100;if(y.includes(x)||x.includes(y))return 80;const sh=x.length<y.length?x:y,lo=x.length<y.length?y:x;let m=0,p=0;for(const c of sh){const i=lo.indexOf(c,p);if(i!==-1){m++;p=i+1;}}return Math.round((m/lo.length)*70);}
function findM(t){if(!t.trim())return[];return MICHINOEKI_DATA.map(s=>({station:s,score:Math.max(score(t,s.name),score(t,s.pref+s.name))})).sort((a,b)=>b.score-a.score).filter(r=>r.score>=30).slice(0,8);}
function showM(ms){voiceMatches.innerHTML="";ms.forEach(m=>{const i=getVisitInfo(m.station.id),d=!!(i&&i.visited),it=document.createElement("div");it.className="voice-match-item"+(d?" checked":"");it.innerHTML=`<span class="voice-match-name">${m.station.name}</span><span class="voice-match-pref">${m.station.pref}</span><span class="voice-match-score">${d?"✅ 済":"タップでチェック"}</span>`;if(!d){it.addEventListener("click",()=>{setVisited(m.station.id,true);it.classList.add("checked");it.querySelector(".voice-match-score").textContent="✅ 済";voiceDoneMsg.textContent=`✅ ${m.station.pref} ${m.station.name} をチェック！`;voiceDoneMsg.hidden=false;setTimeout(()=>voiceDoneMsg.hidden=true,3000);render();checkNewBadges();checkCertificateTriggers();showPremiumToast(m.station.name,m.station.pref);});}voiceMatches.appendChild(it);});}
function startL(){if(!recognition){recognition=initSR();if(!recognition){voiceStatus.textContent="音声認識に対応していません（Chrome推奨）";return;}}recognition.onresult=e=>{let im="",fi="";for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fi+=t;else im+=t;}const d=fi||im;voiceRecognized.textContent=`「${d}」`;showM(findM(d));};recognition.onend=()=>{isListening=false;voiceMicBtn.textContent="🎤 聴き取り開始";voiceMicBtn.classList.remove("recording");voiceStatus.textContent="もう一度マイクボタンを押してください";voiceStatus.classList.remove("listening");};recognition.onerror=e=>{isListening=false;voiceMicBtn.textContent="🎤 聴き取り開始";voiceMicBtn.classList.remove("recording");voiceStatus.classList.remove("listening");voiceStatus.textContent=e.error==="not-allowed"?"マイクが許可されていません":e.error==="no-speech"?"音声が検出されませんでした":"エラーが発生しました";};recognition.start();isListening=true;voiceMicBtn.textContent="⏹ 聴き取り中...";voiceMicBtn.classList.add("recording");voiceStatus.textContent="🔴 聴いています...道の駅名を読み上げてください";voiceStatus.classList.add("listening");voiceDoneMsg.hidden=true;}
document.getElementById("voice-btn").addEventListener("click",()=>{voiceRecognized.textContent="";voiceMatches.innerHTML="";voiceDoneMsg.hidden=true;voiceStatus.classList.remove("listening");voiceMicBtn.textContent="🎤 聴き取り開始";voiceMicBtn.classList.remove("recording");if(srSupported){voiceStatus.textContent="マイクボタンを押してください";voiceMicBtn.hidden=false;voiceFallbackInput.hidden=true;}else{voiceStatus.textContent="この端末では自動聴き取りが使えないため、入力欄をタップしてキーボードのマイク🎤で話すか、駅名を入力してください";voiceMicBtn.hidden=true;voiceFallbackInput.hidden=false;voiceFallbackInput.value="";}voiceModal.hidden=false;});
voiceFallbackInput.addEventListener("input",()=>{const t=voiceFallbackInput.value.trim();voiceRecognized.textContent=t?`「${t}」`:"";showM(findM(t));});
voiceMicBtn.addEventListener("click",()=>{if(isListening){recognition.stop();isListening=false;}else startL();});
document.getElementById("voice-close").addEventListener("click",()=>{if(recognition)recognition.stop();isListening=false;voiceModal.hidden=true;});

// ===== シェア =====
document.getElementById("share-btn").addEventListener("click",()=>{const s=calcStats(),pct=s.total?Math.round((s.visited/s.total)*1000)/10:0,lv=getLevel(s.visited);document.getElementById("share-card").innerHTML=`<h3>${lv.emoji} ${lv.title}</h3><div class="share-number">${s.visited} / ${s.total}</div><div class="share-detail">訪問達成率 ${pct}% ｜ ${s.prefComplete}県制覇</div><div class="share-app">みちのわん</div>`;document.getElementById("share-modal").hidden=false;});
document.getElementById("share-copy").addEventListener("click",()=>{const s=calcStats(),pct=s.total?Math.round((s.visited/s.total)*1000)/10:0,lv=getLevel(s.visited);navigator.clipboard.writeText(`${lv.emoji} ${lv.title}\n🚗 みちのわん\n${s.visited}/${s.total}駅（${pct}%）\n${s.prefComplete}県制覇！\n#みちのわん #犬と車中泊 #道の駅巡り #愛犬旅`).then(()=>alert("コピーしました！SNSに貼り付けてシェア！")).catch(()=>alert("コピーに失敗しました"));});
document.getElementById("share-close").addEventListener("click",()=>{document.getElementById("share-modal").hidden=true;});

// ===== マップポップアップ =====
document.getElementById("map-popup-close").addEventListener("click",()=>{document.getElementById("map-popup").hidden=true;});
document.getElementById("map-popup").addEventListener("click",e=>{if(e.target.id==="map-popup")document.getElementById("map-popup").hidden=true;});

// ===== PWA =====
// Service Workerの登録はindex.htmlのheadで実施済み


// ===== 制覇証明書 =====
const CERT_MILESTONES = [10,50,100,300,500,1000,1231];

function generateCertificate(title, subtitle, count, dateStr) {
  var cv = document.getElementById("cert-canvas");
  if (!cv) return null;
  var ctx = cv.getContext("2d");
  var w = cv.width, h = cv.height;

  // Background
  ctx.fillStyle = "#0F3D28";
  ctx.fillRect(0, 0, w, h);

  // Gold double border
  ctx.strokeStyle = "#E8B84B";
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  // Corner ornaments
  var cs = 18;
  [[36, 36], [w - 36, 36], [36, h - 36], [w - 36, h - 36]].forEach(function(p) {
    ctx.beginPath();
    ctx.arc(p[0], p[1], cs / 2, 0, Math.PI * 2);
    ctx.strokeStyle = "#E8B84B";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // "制覇証明書" header
  ctx.fillStyle = "#E8B84B";
  ctx.font = "bold 22px 'Noto Sans JP','Yu Gothic',sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("制 覇 証 明 書", w / 2, 80);

  // Decorative line under header
  ctx.beginPath();
  ctx.moveTo(w / 2 - 100, 92);
  ctx.lineTo(w / 2 + 100, 92);
  ctx.strokeStyle = "#E8B84B";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Main title
  ctx.fillStyle = "#FFFFFF";
  var fs = title.length <= 8 ? 52 : title.length <= 12 ? 42 : 34;
  ctx.font = "bold " + fs + "px 'Noto Sans JP','Yu Mincho','Yu Gothic',serif";
  ctx.fillText(title, w / 2, h / 2 - 10);

  // Subtitle line
  ctx.fillStyle = "#E8B84B";
  ctx.font = "400 18px 'Noto Sans JP','Yu Gothic',sans-serif";
  ctx.fillText(subtitle, w / 2, h / 2 + 30);

  // Stats line
  var lv = getLevel(calcStats().visited);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "400 15px 'Noto Sans JP','Yu Gothic',sans-serif";
  ctx.fillText("達成日: " + dateStr + " ｜ 訪問: " + count + "駅 ｜ " + lv.emoji + " " + lv.title, w / 2, h / 2 + 65);

  // Logo bottom-right
  ctx.fillStyle = "rgba(232,184,75,0.6)";
  ctx.font = "bold 14px 'Noto Sans JP','Yu Gothic',sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("みちのわん", w - 40, h - 40);

  ctx.textAlign = "left";
  return cv.toDataURL("image/png");
}

function showCertificate(title, subtitle, count) {
  var dateStr = new Date().toLocaleDateString("ja-JP");
  var dataUrl = generateCertificate(title, subtitle, count, dateStr);
  if (!dataUrl) return;
  document.getElementById("cert-modal").hidden = false;
}

document.getElementById("cert-close").addEventListener("click", function() {
  document.getElementById("cert-modal").hidden = true;
});

document.getElementById("cert-share").addEventListener("click", function() {
  var cv = document.getElementById("cert-canvas");
  cv.toBlob(function(blob) {
    if (navigator.share && navigator.canShare) {
      var file = new File([blob], "michinowan_certificate.png", { type: "image/png" });
      var shareData = { files: [file], title: "みちのわん 制覇証明書", text: "#みちのわん #犬と車中泊 #道の駅 #全国制覇" };
      if (navigator.canShare(shareData)) {
        navigator.share(shareData).catch(function() {});
        return;
      }
    }
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "michinowan_certificate.png";
    a.click();
    URL.revokeObjectURL(a.href);
  }, "image/png");
});

function checkCertificateTriggers() {
  var s = calcStats();
  var earned;
  try { earned = JSON.parse(localStorage.getItem("tabique_certs") || "[]"); } catch(e) { earned = []; }
  if (!Array.isArray(earned)) earned = [];
  var newCerts = [];

  // Milestone certificates
  CERT_MILESTONES.forEach(function(m) {
    var key = "milestone_" + m;
    if (s.visited >= m && earned.indexOf(key) === -1) {
      var title = m === 1231 ? "全国制覇" : "全国" + m + "駅 達成";
      var sub = m === 1231 ? "全1231駅すべての道の駅を制覇！" : "道の駅" + m + "駅の訪問を達成しました";
      newCerts.push({ key: key, title: title, sub: sub, count: s.visited });
    }
  });

  // Prefecture certificates
  Object.entries(s.prefStats).forEach(function(entry) {
    var pref = entry[0], d = entry[1];
    var key = "pref_" + pref;
    if (d.visited >= d.total && d.total > 0 && earned.indexOf(key) === -1) {
      newCerts.push({ key: key, title: pref + " 制覇", sub: pref + "の全" + d.total + "駅を訪問達成！", count: d.visited });
    }
  });

  // Region certificates
  Object.entries(REGIONS).forEach(function(entry) {
    var region = entry[0], prefs = entry[1];
    var key = "region_" + region;
    if (earned.indexOf(key) !== -1) return;
    var allDone = prefs.every(function(p) {
      var pd = s.prefStats[p];
      return pd && pd.visited >= pd.total && pd.total > 0;
    });
    if (allDone) {
      var totalStations = 0;
      prefs.forEach(function(p) { totalStations += s.prefStats[p].total; });
      newCerts.push({ key: key, title: region + " 制覇", sub: region + "地方の全" + totalStations + "駅を制覇！", count: totalStations });
    }
  });

  if (newCerts.length > 0) {
    var c = newCerts[0];
    earned.push(c.key);
    try { localStorage.setItem("tabique_certs", JSON.stringify(earned)); } catch(e) {}
    setTimeout(function() { showCertificate(c.title, c.sub, c.count); }, 1200);
  }
}

// Keep the static page unchanged. Mount travel controls before the first render.
const tripStyle=document.createElement("style");
tripStyle.textContent=`#journey,#trip-dialog{color:#163f32;line-height:1.55}
#journey{margin:0 0 16px;background:white;border-radius:22px;overflow:hidden;box-shadow:0 6px 22px #183e3012}
.j-pass{padding:20px;color:#fff;background:radial-gradient(circle at 105% 130%,#427e63 0 31%,transparent 31.3%),linear-gradient(120deg,#103e31,#21654d)}
.j-top,#trip-dialog header,.j-pet,.j-counts{display:flex;align-items:center;justify-content:space-between;gap:10px}
.j-top{font:600 11px system-ui;letter-spacing:2px;color:#ffe1a2}
.j-pet{justify-content:flex-start;margin:12px 0 18px;overflow-wrap:anywhere}
.j-face{width:74px;height:74px;flex:none;border:3px solid #ffe1a2;object-fit:cover;border-radius:50%;background:#fff6dd;display:grid;place-items:center;font-size:36px}
.j-pet h2{font-size:21px;color:white;margin:0}
.j-counts{padding-top:12px;border-top:1px dashed #ffffff70;font-size:12px}
.j-counts strong{display:block;color:#ffe1a2;font-size:22px}
#journey .trip-links{padding:12px}
#journey .trip-links>*:last-child{grid-column:1/-1}
.j-top button,#trip-dialog header button{border:1px solid currentColor;border-radius:20px;padding:8px 12px;background:transparent;color:inherit;cursor:pointer;font-weight:bold}
#trip-dialog{margin:auto;width:min(94vw,440px);max-height:90dvh;padding:18px;border:none;border-radius:22px;overflow:auto}
#trip-dialog::backdrop{background:#09281ec2}
#trip-dialog header{margin-bottom:14px}
#trip-dialog h2{font-size:19px}
#trip-dialog label,#trip-dialog p{display:block;font-size:14px;margin:10px 0}
#trip-dialog input,#trip-dialog select,.j-item{display:block;background:#f2f6f1;color:#103e31;padding:12px;border-radius:12px;border:1px solid #ceded6;font-size:16px;margin:5px 0;width:100%;text-align:left}
.j-item{cursor:pointer}
#trip-dialog canvas{display:block;margin:auto;max-width:100%;height:auto;width:min(100%,32vh);border-radius:14px}
#trip-dialog .trip-links{margin-top:12px}
.j-actions{margin-bottom:14px}
.j-actions button[aria-pressed=true]{background:#fbe8d2;color:#834316}
`;
document.head.appendChild(tripStyle);
document.querySelector("#legal-privacy h3")?.insertAdjacentHTML("afterend",`<p>愛犬のプロフィール・写真・お気に入りは端末に保存され、バックアップにも含まれます。共有カードにはプレビューの内容が入ります。Google マップを開くと検索した地域名や駅名、所在地がGoogleに送られます。</p>`);

const locationLabel=document.querySelector("#legal-privacy h3:nth-of-type(2)");
if(locationLabel?.textContent.includes("位置情報"))locationLabel.nextElementSibling.textContent="周辺検索で「現在地から探す」を押し、許可したときだけ現在地を取得します。取得した座標は端末内で直線距離の計算と地図表示に使い、アプリは保存・外部送信しません。「位置を消去」で解除できます。訪問記録は手動です。";
function stationLink(st){
  const d=getStationFacilities(st).dog;
  const tags=[d.hasRun?"ドッグラン":"",d.largeDog?"大型犬可":"",d.fee==="無料"?"無料":""].filter(Boolean);
  return `<button class="r-line" data-place="${st.id}"><span><small>${escapeHtml(st.pref+" "+st.location)}${getVisitInfo(st.id)?.visited?"　訪問済み":""}</small>
    <strong>${escapeHtml(st.name)}</strong>${tags.length?`<span class="r-tags">${tags.join(" ・ ")}</span>`:""}</span><span class="r-next" aria-hidden="true">›</span></button>`;
}
function refreshRoutes(){
  const saved=travel.read().favorites.map(id=>MICHINOEKI_DATA.find(s=>s.id===id)).filter(Boolean);
  document.getElementById("r-saved").innerHTML=saved.map(stationLink).join("")||"<p>駅の詳細で「♡ 行きたい」を押すと、ここから開けます。</p>";
  document.getElementById("r-highlights").innerHTML=(saved.length?
    `<div class="r-lead"><h2>保存した駅</h2><button data-page="saved">すべて見る（${saved.length}）</button></div>${stationLink(saved[0])}`:"");
  renderDogArea();
}
function dogMap(area){
  return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent((area.trim()+" ドッグラン").trim());
}
const dp=document.getElementById("dog-pref"),dt=document.getElementById("dog-town");
PREF_ORDER.forEach(pref=>dp.add(new Option(pref,pref)));
document.getElementById("dog-here").href=dogMap("現在地周辺");
function renderDogArea(){
  const town=dt.value.trim(),pref=dp.value;
  dt.setCustomValidity("");
  const results=document.getElementById("dog-local");
  results.replaceChildren();
  if(!town&&!pref)return;
  const norm=v=>v.normalize("NFKC").replace(/[\s・]/g,"").toLowerCase();
  const matches=MICHINOEKI_DATA.filter(st=>(!pref||pref===st.pref)&&norm(st.pref+st.location+st.name).includes(norm(town))&&getStationFacilities(st).dog.hasRun);
  results.innerHTML=matches.length?"<h3>公式案内で確認した併設駅</h3>"+matches.map(stationLink).join(""):"<p>この条件で確認済みの併設駅はありません。周辺施設は上の地図検索で探せます。</p>";
}
dp.onchange=dt.oninput=renderDogArea;
document.getElementById("dog-form").onsubmit=e=>{
  e.preventDefault();
  const area=[dp.value,dt.value.trim()].filter(Boolean).join(" ");
  if(!area){dt.setCustomValidity("都道府県を選ぶか、地名を入力してください。");dt.reportValidity();return;}
  window.open(dogMap(area),"_blank","noopener,noreferrer");
};
window.addEventListener("journey-update",refreshRoutes);
function updateSize(large){
  document.documentElement.classList.toggle("r-large",large);
  for(const id of ["font-toggle","r-font"]){
    const button=document.getElementById(id);
    button.textContent=large?"標準に戻す":"文字を大きく";
    button.setAttribute("aria-pressed",String(large));
    button.onclick=()=>{
      try{localStorage.setItem("michinowan_large",String(!large));}catch{}
      updateSize(!large);
    };
  }
}
updateSize(localStorage.getItem("michinowan_large")==="true");
document.addEventListener("click",e=>{
  const place=e.target.closest("[data-place]");
  if(place)openStationDetail(Number(place.dataset.place));
  const page=e.target.closest("[data-page]");
  if(page){
    switchTab(page.dataset.page);
    const section=document.getElementById(page.dataset.expand);
    if(section){section.open=true;section.scrollIntoView({block:"start"});}
  }
  if(e.target.closest("#r-dog")){
    document.getElementById("dog-area").scrollIntoView({block:"start"});
    dp.focus({preventScroll:true});

  }
});
document.getElementById("r-backup").onclick=()=>document.getElementById("jp-backup")?.click();
document.getElementById("r-stamp").onclick=()=>document.getElementById("open-stamp-btn").click();
document.getElementById("r-search").onsubmit=e=>{
  e.preventDefault();
  const q=e.target.querySelector("input").value.trim();
  switchTab("list");
  document.querySelector('.filter-chip[data-filter="all"]').click();
  const input=document.getElementById("search");
  input.value=q;input.dispatchEvent(new Event("input"));
  if(!q)input.focus();
};

const tripScript=document.createElement("script");
tripScript.src="travel.js?v=2";
tripScript.onload=initializeJourney;
tripScript.onerror=()=>alert("旅日誌の読み込みに失敗しました。通信環境を確認して再読み込みしてください。");
document.head.appendChild(tripScript);

function initializeJourney(){

_prevCount=calcStats().visited;
_prevLevelIdx=LEVELS.indexOf(getLevel(_prevCount));
initBadges();
initCompletedPrefs();
updatePremiumUI();
applyStoredLicense();
render();

const nearbyScript=document.createElement("script");
nearbyScript.src="nearby.js?v=3";
nearbyScript.onerror=()=>{document.getElementById("n-open").textContent="地図を読み込めません。再読み込みしてください";};
document.head.appendChild(nearbyScript);
const plus=document.createElement("script");
plus.src="journey-plus.js?v=2";
document.head.appendChild(plus);
const linkedStation=new URLSearchParams(location.search).get("station");
if(linkedStation && /^\d+$/.test(linkedStation)) openStationDetail(Number(linkedStation));

}

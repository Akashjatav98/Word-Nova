import type { CategoryKey, LanguageCode } from '../types/game';

export type CategorizedWords = Record<CategoryKey, string[]>;

const EN_WORDS: CategorizedWords = {
  nature: ['RIVER', 'FOREST', 'MOUNTAIN', 'VALLEY', 'FLOWER', 'ISLAND', 'DESERT', 'OCEAN', 'MEADOW', 'CANYON', 'BREEZE', 'GLACIER', 'WATERFALL', 'AUTUMN', 'SPRING', 'WILLOW'],
  animals: ['TIGER', 'EAGLE', 'DOLPHIN', 'RABBIT', 'PARROT', 'FALCON', 'TURTLE', 'PANTHER', 'PENGUIN', 'MONKEY', 'GIRAFFE', 'BADGER', 'OTTER', 'SALMON', 'ALPACA', 'BEAVER'],
  food: ['APPLE', 'MANGO', 'HONEY', 'ORANGE', 'LEMON', 'PIZZA', 'BREAD', 'CHEESE', 'PEACH', 'BERRY', 'NOODLE', 'COFFEE', 'WALNUT', 'OLIVE', 'PEPPER', 'MELON'],
  travel: ['BRIDGE', 'CASTLE', 'TRAIN', 'HARBOR', 'STATION', 'PASSPORT', 'VILLAGE', 'TEMPLE', 'MUSEUM', 'AIRPORT', 'MARKET', 'AVENUE', 'TOWER', 'CRUISE', 'SUBWAY', 'HOTEL'],
  space: ['PLANET', 'ROCKET', 'COMET', 'GALAXY', 'METEOR', 'NEBULA', 'ORBIT', 'SATURN', 'ECLIPSE', 'AURORA', 'SUNSET', 'HORIZON', 'ZENITH', 'STARLIGHT', 'LUNAR', 'SOLAR'],
  everyday: ['SMILE', 'WINDOW', 'CANDLE', 'MIRROR', 'GUITAR', 'VIOLIN', 'LANTERN', 'JOURNAL', 'PILLOW', 'BLANKET', 'UMBRELLA', 'BICYCLE', 'PENCIL', 'GARDEN', 'CAMERA', 'RIBBON'],
};

const HI_WORDS: CategorizedWords = {
  nature: ['कमल', 'नदी', 'सागर', 'पहाड़', 'बादल', 'जंगल', 'झरना', 'धरती', 'फूल', 'गुलाब', 'पेड़', 'बारिश', 'हवा', 'पानी', 'किरण', 'बसंत'],
  animals: ['शेर', 'हाथी', 'मोर', 'हिरण', 'घोड़ा', 'मछली', 'कछुआ', 'तितली', 'कोयल', 'चीता', 'बंदर', 'बिल्ली', 'तोता', 'हंस', 'बकरी', 'भालू'],
  food: ['आम', 'केला', 'संतरा', 'मिठाई', 'रोटी', 'चावल', 'दाल', 'पनीर', 'चाय', 'शहद', 'नारियल', 'अनार', 'सेब', 'लड्डू', 'जलेबी', 'समोसा'],
  travel: ['भारत', 'गंगा', 'मंदिर', 'बाज़ार', 'किला', 'रेल', 'सड़क', 'शहर', 'गाँव', 'महल', 'नाव', 'सफर', 'पुल', 'बगीचा', 'ताज', 'काशी'],
  space: ['सूरज', 'चाँद', 'तारा', 'आकाश', 'गगन', 'रोशनी', 'सवेरा', 'शाम', 'रात्रि', 'पृथ्वी', 'नक्षत्र', 'ग्रह', 'धूप', 'छाया', 'अंबर', 'उदय'],
  everyday: ['दोस्त', 'सपना', 'किताब', 'दीपक', 'खेल', 'संगीत', 'बचपन', 'परिवार', 'मुस्कान', 'आशा', 'प्यार', 'कहानी', 'रंगोली', 'पतंग', 'कलम', 'घड़ी'],
};

const ES_WORDS: CategorizedWords = {
  nature: ['MONTE', 'PLAYA', 'BOSQUE', 'SELVA', 'FLORES', 'ARBOL', 'BRISA', 'LLUVIA', 'NIEVE', 'VALLE', 'LAGO', 'PRADO', 'RIO', 'ISLA', 'CASCADA', 'OTOÑO'],
  animals: ['PERRO', 'GATO', 'CABALLO', 'TORTUGA', 'AGUILA', 'DELFIN', 'TIGRE', 'CONEJO', 'ZORRO', 'BALLENA', 'HALCON', 'OSO', 'LOBO', 'CISNE', 'CEBRA', 'PULPO'],
  food: ['NARANJA', 'LIMON', 'MANZANA', 'QUESO', 'PAN', 'MIEL', 'CAFE', 'UVA', 'MANGO', 'TOMATE', 'ARROZ', 'SOPA', 'FRESA', 'CEREZA', 'GALLETA', 'OLIVA'],
  travel: ['PUENTE', 'CIUDAD', 'CAMINO', 'TREN', 'BARCO', 'HOTEL', 'PLAZA', 'MUSEO', 'TORRE', 'PUERTO', 'AVION', 'PUEBLO', 'MAPA', 'VIAJE', 'CALLE', 'FAROL'],
  space: ['CIELO', 'ESTRELLA', 'LUNA', 'PLANETA', 'SOL', 'NUBE', 'COMETA', 'ORBITA', 'GALAXIA', 'AURORA', 'TIERRA', 'METEORO', 'OCASO', 'ALBA', 'COSMOS', 'ECLIPSE'],
  everyday: ['MESA', 'LIBRO', 'VENTANA', 'ESCUELA', 'AMIGO', 'SONRISA', 'JARDIN', 'COCINA', 'MUSICA', 'RELOJ', 'LLAVE', 'CARTA', 'SILLA', 'LAMPARA', 'LAPIZ', 'RADIO'],
};

const FR_WORDS: CategorizedWords = {
  nature: ['PLAGE', 'RIVIERE', 'FORET', 'FLEUR', 'ARBRE', 'MONTAGNE', 'VALLEE', 'PRAIRIE', 'ORAGE', 'BRISE', 'NEIGE', 'SOURCE', 'ILE', 'AUTOMNE', 'PRINTEMPS', 'SABLE'],
  animals: ['CHIEN', 'CHAT', 'CHEVAL', 'TORTUE', 'PAPILLON', 'DAUPHIN', 'AIGLE', 'RENARD', 'HIBOU', 'LAPIN', 'TIGRE', 'CYGNE', 'OURS', 'LOUP', 'BALEINE', 'FAUCON'],
  food: ['ORANGE', 'CITRON', 'POMME', 'MIEL', 'PAIN', 'FROMAGE', 'CERISE', 'FRAISE', 'RAISIN', 'CAFE', 'BRIOCHE', 'MELON', 'OLIVE', 'POIRE', 'SOUPE', 'TARTE'],
  travel: ['PONT', 'VILLE', 'CHEMIN', 'TRAIN', 'BATEAU', 'GARE', 'MUSEE', 'PHARE', 'HOTEL', 'PORT', 'AVION', 'ROUTE', 'PLACE', 'TOUR', 'CHATEAU', 'VOYAGE'],
  space: ['NUAGE', 'SOLEIL', 'LUNE', 'ETOILE', 'CIEL', 'TERRE', 'PLANETE', 'COMETE', 'GALAXIE', 'ORBITE', 'AURORE', 'COSMOS', 'RAYON', 'HORIZON', 'ECLIPSE', 'OMBRE'],
  everyday: ['MAISON', 'TABLE', 'LIVRE', 'FENETRE', 'ECOLE', 'JARDIN', 'CUISINE', 'MUSIQUE', 'SOURIRE', 'AMI', 'LAMPE', 'CLEF', 'HORLOGE', 'LETTRE', 'PLUME', 'MIROIR'],
};

const DE_WORDS: CategorizedWords = {
  nature: ['WALD', 'FLUSS', 'BERG', 'INSEL', 'BLUME', 'STRAND', 'WIESE', 'TAL', 'REGEN', 'SCHNEE', 'HERBST', 'BAUM', 'SEE', 'WIND', 'QUELLE', 'FELSEN'],
  animals: ['HUND', 'KATZE', 'PFERD', 'ADLER', 'DELFIN', 'TIGER', 'FUCHS', 'EULE', 'HASE', 'SCHWAN', 'WOLF', 'LOWE', 'FALKE', 'PANDA', 'OTTER', 'WAL'],
  food: ['APFEL', 'BROT', 'HONIG', 'KASE', 'ZITRONE', 'KIRSCHE', 'TRAUBE', 'KAFFEE', 'KUCHEN', 'BIRNE', 'NUSS', 'SUPPE', 'BUTTER', 'MELONE', 'BEERE', 'TEE'],
  travel: ['BRUCKE', 'STADT', 'ZUG', 'SCHIFF', 'SCHLOSS', 'TURM', 'HAFEN', 'HOTEL', 'STRASSE', 'DORF', 'MUSEUM', 'MARKT', 'WEG', 'REISE', 'BAHN', 'INSEL'],
  space: ['SONNE', 'MOND', 'STERN', 'HIMMEL', 'WOLKE', 'PLANET', 'KOMET', 'GALAXIE', 'ERDE', 'ORBIT', 'LICHT', 'MORGEN', 'ABEND', 'KOSMOS', 'NEBEL', 'FUNKE'],
  everyday: ['HAUS', 'TISCH', 'BUCH', 'FENSTER', 'SCHULE', 'FREUND', 'GARTEN', 'MUSIK', 'LAMPE', 'UHR', 'BRIEF', 'STIFT', 'SPIEGEL', 'DECKE', 'SCHLUSSEL', 'KISSEN'],
};

const PT_WORDS: CategorizedWords = {
  nature: ['PRAIA', 'RIO', 'FLORESTA', 'FLOR', 'ARVORE', 'MONTE', 'ILHA', 'BRISA', 'CHUVA', 'VALE', 'LAGO', 'CAMPO', 'VENTO', 'CASCATA', 'TERRA', 'OUTONO'],
  animals: ['CACHORRO', 'GATO', 'CAVALO', 'TARTARUGA', 'AGUIA', 'GOLFINHO', 'TIGRE', 'COELHO', 'RAPOSA', 'CORUJA', 'LOBO', 'CISNE', 'URSO', 'PANDA', 'BALEIA', 'LEAO'],
  food: ['LARANJA', 'LIMAO', 'MACA', 'MEL', 'PAO', 'QUEIJO', 'CAFE', 'UVA', 'MANGA', 'ARROZ', 'SOPA', 'CEREJA', 'MORANGO', 'BOLO', 'AZEITE', 'PERA'],
  travel: ['PONTE', 'CIDADE', 'CAMINHO', 'TREM', 'NAVIO', 'HOTEL', 'PRACA', 'MUSEU', 'TORRE', 'PORTO', 'AVIAO', 'MAPA', 'VIAGEM', 'RUA', 'FAROL', 'CASTELO'],
  space: ['SOL', 'LUA', 'ESTRELA', 'CEU', 'NUVEM', 'PLANETA', 'COMETA', 'ORBITA', 'GALAXIA', 'AURORA', 'COSMOS', 'LUZ', 'MANHA', 'TARDE', 'SOMBRA', 'ECLIPSE'],
  everyday: ['CASA', 'MESA', 'LIVRO', 'JANELA', 'ESCOLA', 'AMIGO', 'SORRISO', 'JARDIM', 'COZINHA', 'MUSICA', 'RELOGIO', 'CHAVE', 'CARTA', 'LAPIS', 'ESPELHO', 'LANTERNA'],
};

const IT_WORDS: CategorizedWords = {
  nature: ['FIUME', 'FORESTA', 'MONTE', 'SPIAGGIA', 'FIORE', 'ALBERO', 'ISOLA', 'VENTO', 'PIOGGIA', 'NEVE', 'VALLE', 'LAGO', 'PRATO', 'BREZZA', 'TERRA', 'AUTUNNO'],
  animals: ['CANE', 'GATTO', 'CAVALLO', 'AQUILA', 'DELFINO', 'TIGRE', 'VOLPE', 'GUFO', 'LEONE', 'ORSO', 'LUPO', 'CIGNO', 'BALENA', 'PANDA', 'FALCO', 'CERCHIO'],
  food: ['MELA', 'ARANCIA', 'LIMONE', 'PANE', 'MIELE', 'FORMAGGIO', 'CAFFE', 'UVA', 'PIZZA', 'PASTA', 'CILIEGIA', 'FRAGOLA', 'OLIVA', 'TORTA', 'PERA', 'ZUPPA'],
  travel: ['PONTE', 'CITTA', 'TRENO', 'NAVE', 'HOTEL', 'PIAZZA', 'MUSEO', 'TORRE', 'PORTO', 'STRADA', 'BORGO', 'VIAGGIO', 'MAPPA', 'FARO', 'CASTELLO', 'BARCA'],
  space: ['SOLE', 'LUNA', 'STELLA', 'CIELO', 'NUVOLA', 'PIANETA', 'COMETA', 'ORBITA', 'GALASSIA', 'AURORA', 'COSMO', 'LUCE', 'OMBRA', 'ALBA', 'TRAMONTO', 'ECLISSI'],
  everyday: ['CASA', 'TAVOLO', 'LIBRO', 'FINESTRA', 'SCUOLA', 'AMICO', 'SORRISO', 'GIARDINO', 'CUCINA', 'MUSICA', 'OROLOGIO', 'CHIAVE', 'LETTERA', 'MATITA', 'SPECCHIO', 'LAMPADA'],
};

const TR_WORDS: CategorizedWords = {
  nature: ['ORMAN', 'NEHIR', 'DENIZ', 'DAG', 'CICEK', 'ADA', 'YAGMUR', 'RUZGAR', 'VADİ', 'BAHAR', 'TOPRAK', 'GOL', 'SAHIL', 'BULUT', 'YAPRAK', 'AGAC'],
  animals: ['ASLAN', 'KAPLAN', 'KARTAL', 'YUNUS', 'TAVSAN', 'TILKI', 'BAYKUS', 'AYI', 'KURT', 'KEDI', 'KOPEK', 'BALINA', 'AT', 'SERCE', 'KELEBEK', 'MARTI'],
  food: ['ELMA', 'ARMUT', 'PORTAKAL', 'LIMON', 'EKMEK', 'BAL', 'PEYNIR', 'KAHVE', 'CAY', 'UZUM', 'KIRAZ', 'CILEK', 'CORBA', 'ZEYTIN', 'CEVIZ', 'KAVUN'],
  travel: ['KOPRU', 'SEHIR', 'TREN', 'GEMI', 'OTEL', 'MUZE', 'KULE', 'LIMAN', 'YOL', 'HARITA', 'KALE', 'PAZAR', 'CADDE', 'KOY', 'FENER', 'VAPUR'],
  space: ['GUNES', 'AY', 'YILDIZ', 'GOKYUZU', 'GEZEGEN', 'KUYRUK', 'GALAKSI', 'EVREN', 'ISIK', 'GOLGE', 'SAFAK', 'UFUK', 'DUNYA', 'YAZ', 'KIS', 'TUTULMA'],
  everyday: ['EV', 'MASA', 'KITAP', 'PENCERE', 'OKUL', 'DOST', 'BAHCE', 'MUTFAK', 'MUZIK', 'SAAT', 'ANAHTAR', 'KALEM', 'AYNA', 'LAMBA', 'GULUMSE', 'YASTIK'],
};

const RU_WORDS: CategorizedWords = {
  nature: ['РЕКА', 'ЛЕС', 'ГОРА', 'ОСТРОВ', 'ЦВЕТОК', 'БЕРЕГ', 'ДОЖДЬ', 'ВЕТЕР', 'ДОЛИНА', 'ОЗЕРО', 'ПОЛЕ', 'ВЕСНА', 'ОСЕНЬ', 'СНЕГ', 'ВОЛНА', 'ДЕРЕВО'],
  animals: ['ТИГР', 'ОРЕЛ', 'ДЕЛЬФИН', 'ЛИСА', 'СОВА', 'МЕДВЕДЬ', 'ВОЛК', 'КОШКА', 'СОБАКА', 'ЛОШАДЬ', 'ЛЕБЕДЬ', 'КИТ', 'ЗАЯЦ', 'ПАНДА', 'СОКОЛ', 'ЕНОТ'],
  food: ['ЯБЛОКО', 'ХЛЕБ', 'МЕД', 'СЫР', 'КОФЕ', 'ЧАЙ', 'ЛИМОН', 'ГРУША', 'ВИШНЯ', 'АРБУЗ', 'ОРЕХ', 'СУП', 'ПИРОГ', 'МАНГО', 'БАНАН', 'ОЛИВА'],
  travel: ['МОСТ', 'ГОРОД', 'ПОЕЗД', 'КОРАБЛЬ', 'МУЗЕЙ', 'БАШНЯ', 'ПОРТ', 'ДОРОГА', 'КАРТА', 'ЗАМОК', 'РЫНОК', 'УЛИЦА', 'МАЯК', 'ОТЕЛЬ', 'ПАРК', 'ВОКЗАЛ'],
  space: ['СОЛНЦЕ', 'ЛУНА', 'ЗВЕЗДА', 'НЕБО', 'ОБЛАКО', 'ПЛАНЕТА', 'КОМЕТА', 'ОРБИТА', 'КОСМОС', 'ЗЕМЛЯ', 'РАССВЕТ', 'ЗАКАТ', 'СВЕТ', 'ТЕНЬ', 'СИЯНИЕ', 'ЗАТМЕНИЕ'],
  everyday: ['ДОМ', 'СТОЛ', 'КНИГА', 'ОКНО', 'ШКОЛА', 'ДРУГ', 'УЛЫБКА', 'САД', 'КУХНЯ', 'МУЗЫКА', 'ЧАСЫ', 'КЛЮЧ', 'ПИСЬМО', 'ЛАМПА', 'ЗЕРКАЛО', 'КАРАНДАШ'],
};

const JA_WORDS: CategorizedWords = {
  nature: ['さくら', 'かわ', 'やま', 'もり', 'うみ', 'はな', 'しま', 'かぜ', 'あめ', 'ゆき', 'みずうみ', 'たに', 'はる', 'あき', 'なつ', 'ふゆ'],
  animals: ['ねこ', 'いぬ', 'とら', 'わし', 'いるか', 'うさぎ', 'きつね', 'くま', 'ぱんだ', 'くじら', 'すずめ', 'つる', 'かめ', 'うま', 'ふくろう', 'りす'],
  food: ['りんご', 'みかん', 'ぶどう', 'いちご', 'ぱん', 'ちーず', 'はちみつ', 'おちゃ', 'こーひー', 'すし', 'らーめん', 'めろん', 'もも', 'なし', 'ばなな', 'くり'],
  travel: ['はし', 'まち', 'でんしゃ', 'ふね', 'ほてる', 'しろ', 'えき', 'みなと', 'みち', 'ちず', 'たび', 'おてら', 'こうえん', 'いちば', 'とう', 'ひこうき'],
  space: ['たいよう', 'つき', 'ほし', 'そら', 'くも', 'わくせい', 'うちゅう', 'ちきゅう', 'あさひ', 'ゆうひ', 'ひかり', 'かげ', 'ぎんが', 'すいせい', 'おーろら', 'にじ'],
  everyday: ['いえ', 'ほん', 'まど', 'がっこう', 'ともだち', 'えがお', 'にわ', 'おんがく', 'とけい', 'かぎ', 'てがみ', 'えんぴつ', 'かがみ', 'らんぷ', 'まくら', 'つくえ'],
};

const KO_WORDS: CategorizedWords = {
  nature: ['강물', '숲속', '산길', '바다', '꽃잎', '섬마을', '바람', '빗물', '눈꽃', '호수', '계곡', '봄날', '가을', '여름', '겨울', '하늘'],
  animals: ['호랑이', '독수리', '돌고래', '토끼', '여우', '부엉이', '고래', '판다', '강아지', '고양이', '거북이', '사슴', '백조', '다람쥐', '나비', '기린'],
  food: ['사과', '오렌지', '레몬', '꿀차', '치즈', '커피', '포도', '딸기', '복숭아', '수박', '바나나', '국수', '김밥', '만두', '빵집', '호두'],
  travel: ['다리', '도시', '기차', '배편', '호텔', '박물관', '항구', '도로', '지도', '여행', '시장', '공원', '등대', '마을', '공항', '성곽'],
  space: ['태양', '달빛', '별빛', '구름', '행성', '혜성', '은하수', '우주', '지구', '노을', '새벽', '무지개', '오로라', '그림자', '궤도', '햇살'],
  everyday: ['집안', '책상', '창문', '학교', '친구', '미소', '정원', '음악', '시계', '열쇠', '편지', '연필', '거울', '전등', '베개', '카메라'],
};

const AR_WORDS: CategorizedWords = {
  nature: ['نهر', 'غابة', 'جبل', 'بحر', 'زهرة', 'جزيرة', 'مطر', 'نسيم', 'وادي', 'بحيرة', 'ربيع', 'خريف', 'شاطئ', 'صحراء', 'شجرة', 'شلال'],
  animals: ['نمر', 'نسر', 'دلفين', 'أرنب', 'ثعلب', 'بومة', 'حوت', 'غزال', 'حصان', 'سلحفاة', 'صقر', 'بجعة', 'أسد', 'فراشة', 'قطة', 'فيل'],
  food: ['تفاح', 'عسل', 'برتقال', 'ليمون', 'خبز', 'جبن', 'قهوة', 'عنب', 'مانجو', 'فراولة', 'تين', 'زيتون', 'تمر', 'رمان', 'كرز', 'بطيخ'],
  travel: ['جسر', 'مدينة', 'قطار', 'سفينة', 'فندق', 'متحف', 'ميناء', 'طريق', 'خريطة', 'قلعة', 'سوق', 'قرية', 'منارة', 'مطار', 'سفر', 'حديقة'],
  space: ['شمس', 'قمر', 'نجم', 'سماء', 'سحابة', 'كوكب', 'مذنب', 'مجرة', 'فضاء', 'أرض', 'فجر', 'غروب', 'نور', 'ظل', 'شفق', 'أفق'],
  everyday: ['بيت', 'كتاب', 'نافذة', 'مدرسة', 'صديق', 'ابتسامة', 'موسيقى', 'ساعة', 'مفتاح', 'رسالة', 'قلم', 'مرآة', 'مصباح', 'وسادة', 'طاولة', 'مطبخ'],
};

export const WORD_BANKS: Record<LanguageCode, CategorizedWords> = {
  en: EN_WORDS,
  hi: HI_WORDS,
  es: ES_WORDS,
  fr: FR_WORDS,
  de: DE_WORDS,
  pt: PT_WORDS,
  it: IT_WORDS,
  tr: TR_WORDS,
  ru: RU_WORDS,
  ja: JA_WORDS,
  ko: KO_WORDS,
  ar: AR_WORDS,
};

// Authentic filler tokens per language so empty grid cells blend naturally with placed words
export const FILLER_POOLS: Record<LanguageCode, string[]> = {
  en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split(''),
  fr: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  de: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ'.split(''),
  pt: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  it: 'ABCDEFGHILMNOPQRSTUVZ'.split(''),
  tr: 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split(''),
  ru: 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЭЮЯ'.split(''),
  hi: [
    'क', 'ख', 'ग', 'घ', 'च', 'ज', 'ट', 'ड', 'त', 'द', 'न', 'प', 'फ', 'ब', 'भ', 'म',
    'य', 'र', 'ल', 'व', 'श', 'स', 'ह', 'का', 'कि', 'कु', 'के', 'को', 'गा', 'चा', 'जा',
    'ता', 'ति', 'ते', 'दा', 'दी', 'ना', 'नी', 'पा', 'पी', 'बा', 'मा', 'मी', 'या', 'रा',
    'री', 'ला', 'ली', 'वा', 'सा', 'सी', 'सू', 'हा', 'ही', 'अ', 'आ', 'उ', 'ए', 'ओ',
  ],
  ja: [
    'あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ', 'さ', 'し', 'す', 'せ', 'そ',
    'た', 'ち', 'つ', 'て', 'と', 'な', 'に', 'ぬ', 'ね', 'の', 'は', 'ひ', 'ふ', 'へ', 'ほ',
    'ま', 'み', 'む', 'め', 'も', 'や', 'ゆ', 'よ', 'ら', 'り', 'る', 'れ', 'ろ', 'わ', 'を', 'ん',
  ],
  ko: [
    '가', '나', '다', '라', '마', '바', '사', '아', '자', '차', '카', '타', '파', '하',
    '고', '노', '도', '로', '모', '보', '소', '오', '조', '구', '누', '두', '루', '무',
    '수', '우', '주', '기', '니', '디', '리', '미', '비', '시', '이', '지', '해', '달', '별', '꽃',
  ],
  ar: 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split(''),
};

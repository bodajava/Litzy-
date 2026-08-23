/* ============================================================
   Litzy 💖 — app.js
   سورة البقرة كاملة (286 آية) — Vanilla JavaScript فقط

   مصادر البيانات: quranenc.com (موسوعة ترجمات القرآن، تدعم CORS)
     • spanish_garcia        → النص العثماني + ترجمة الشيخ عيسى غارثيا
                               (تتضمن الشرح بين أقواس [ ] داخل النص)
     • spanish_montada_latin → ترجمة Noor International الشارحة
                               (تتضمن الشرح بين أقواس ( ) + حواشٍ تفسيرية)

   لكل آية يُعرض شرح إسباني من طبقتين + حاشية تفسيرية عند توفرها.
   تُحمَّل مرة واحدة ثم تُخزَّن في localStorage فتعمل لاحقاً بلا إنترنت.

   الأقسام:
     1) الإعدادات      2) بيانات احتياطية    3) عناصر DOM
     4) دوال مساعدة    5) جلب البيانات       6) العرض التدريجي
     7) البحث والتنقل  8) الأزرار التفاعلية  9) التشغيل
   ============================================================ */

'use strict';

/* ============================================================
   1) الإعدادات
   ============================================================ */
const CFG = {
  surah: 2,
  surahEs: 'Al-Baqara',
  total: 286,
  cacheKey: 'litzy.baqara.v3',   // غيّر الرقم لإجبار إعادة التحميل
  pageSize: 12,                  // عدد البطاقات في كل دفعة
  timeout: 30000,
  api: {
    garcia: 'https://quranenc.com/api/v1/translation/sura/spanish_garcia/2',
    noor:   'https://quranenc.com/api/v1/translation/sura/spanish_montada_latin/2'
  },
  audio: n => `https://everyayah.com/data/Alafasy_128kbps/002${String(n).padStart(3, '0')}.mp3`
};

/* ============================================================
   2) بيانات احتياطية
   آيات مختارة منسوخة حرفياً من نفس المصدر، تُستخدم فقط إذا تعذّر
   الاتصال ولم يوجد تخزين محلي — حتى لا تظهر الصفحة فارغة.
   ============================================================ */
const FALLBACK = [
  { n: 1, ar: "الٓمٓ", es: "Álif. Lam. Mim.", ex: "Alif. Lam. Mim.", nota: ["Éstas son algunas de las catorce letras que aparecen en diversas combinaciones al comienzo de veintinueve capítulos del Corán. Si bien hay muchas interpretaciones en cuanto a su significado, el mismo no fue revelado por Dios y Él sabe más sobre su verdadero significado.", "Estos son los nombres de tres de las catorce letras del alfabeto árabe que aparecen en diferentes combinaciones al inicio de veintinueve suras del Sagrado Corán. Hay combinaciones de dos, tres, cuatro e incluso cinco letras. A pesar de que se ha especulado mucho acerca de su significado, este solamente lo conoce Al-lah, ya que no lo ha revelado a nadie."] },
  { n: 2, ar: "ذَٰلِكَ ٱلۡكِتَٰبُ لَا رَيۡبَۛ فِيهِۛ هُدٗى لِّلۡمُتَّقِينَ", es: "Este es el Libro del cual no hay duda, es guía para los que son conscientes de Dios y Le temen devocionalmente,", ex: "He aquí el libro sobre el cual no hay duda y es una guía para quienes temen a Al-lah;", nota: ["Temer a Al-lah o adquirir taqua significa obedecer a Al-lah en todo lo que ordena y evitar todo lo que prohíbe, y también incluye alejarse —a modo de precaución— de cosas que, a pesar de no estar prohibidas, presentan dudas en torno a su permisibilidad."] },
  { n: 3, ar: "ٱلَّذِينَ يُؤۡمِنُونَ بِٱلۡغَيۡبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ وَمِمَّا رَزَقۡنَٰهُمۡ يُنفِقُونَ", es: "los que creen en lo oculto, practican la oración, dan caridad de lo que les he provisto,", ex: "esos que creen en el gaib, cumplen con el salat (respetando sus horas y sus condiciones) y dan (en caridad) de lo que les hemos proveído;", nota: ["Gaib: Este término engloba todo aquello que, de no tener fe en la revelación, escapa a nuestra comprensión y a nuestros sentidos y cuyo conocimiento nos ha llegado a través de Al-lah y de lo que Él informó a Sus profetas, como la existencia de los ángeles, de los yinn (ver la nota de la aleya 34), del Paraíso, del Infierno, del Día del Juicio Final, etc.", "El salat equivale al rezo islámico y consiste principalmente en una serie de acciones que incluyen movimientos—como inclinaciones y postraciones—, la recitación de algunas aleyas del Corán y alabanzas a Al-lah. Está compuesto por una serie de unidades o raka’ y está sujeto a varias condiciones. Se ha preferido transliterar la palabra del árabe y no utilizar su traducción al español “oración” para que no se confunda con las plegarias o invocaciones comunes en todas las religiones. No obstante, se ha dejado la palabra en plural “rezos” para no forzar el plural de la palabra salat en español."] },
  { n: 4, ar: "وَٱلَّذِينَ يُؤۡمِنُونَ بِمَآ أُنزِلَ إِلَيۡكَ وَمَآ أُنزِلَ مِن قَبۡلِكَ وَبِٱلۡأٓخِرَةِ هُمۡ يُوقِنُونَ", es: "y creen en lo que te ha sido revelado [¡Oh, Mujámmad!] y en lo que fue revelado [originalmente a los profetas anteriores], y tienen certeza de la existencia de la otra vida.", ex: "esos que creen en lo que te ha sido revelado a ti (¡oh, Muhammad!) y a los profetas que te precedieron, y creen firmemente en la otra vida.", nota: [] },
  { n: 5, ar: "أُوْلَٰٓئِكَ عَلَىٰ هُدٗى مِّن رَّبِّهِمۡۖ وَأُوْلَٰٓئِكَ هُمُ ٱلۡمُفۡلِحُونَ", es: "Ésos son los que están en la guía de su Señor y serán los bienaventurados.", ex: "Esos son los que siguen la buena guía de su Señor y esos serán quienes triunfarán (en esta vida y en la otra).", nota: [] },
  { n: 152, ar: "فَٱذۡكُرُونِيٓ أَذۡكُرۡكُمۡ وَٱشۡكُرُواْ لِي وَلَا تَكۡفُرُونِ", es: "Recuérdenme que Yo los recordaré; agradézcanme y no sean ingratos conmigo.", ex: "Así pues, recuérdenme (obedeciéndome), y Yo los recordaré (perdonándolos). Sean agradecidos Conmigo (obedeciéndome, por los favores que les he concedido) y no Me sean ingratos (y desobedezcan).", nota: ["Los beneficios que les he concedido, especialmente la guía."] },
  { n: 153, ar: "يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُواْ ٱسۡتَعِينُواْ بِٱلصَّبۡرِ وَٱلصَّلَوٰةِۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّٰبِرِينَ", es: "¡Oh, creyentes! Busquen ayuda en la paciencia y la oración; que Dios está con los pacientes.", ex: "¡Oh, creyentes!, busquen ayuda en la paciencia y en el salat. En verdad, Al-lah está con los pacientes.", nota: [] },
  { n: 186, ar: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌۖ أُجِيبُ دَعۡوَةَ ٱلدَّاعِ إِذَا دَعَانِۖ فَلۡيَسۡتَجِيبُواْ لِي وَلۡيُؤۡمِنُواْ بِي لَعَلَّهُمۡ يَرۡشُدُونَ", es: "Y cuando Mis siervos te pregunten por Mí [¡Oh, Mujámmad!, diles] que estoy cerca de ellos. Respondo la súplica de quien Me invoca. [Entonces] que me obedezcan y crean en Mí, que así se encaminarán.", ex: "Y si Mis siervos preguntan por Mí, (diles que) estoy cerca de ellos. Respondo las súplicas de quienes Me invocan. Que Me obedezcan, pues, y que crean en Mí para que puedan estar bien guiados.", nota: [] },
  { n: 201, ar: "وَمِنۡهُم مَّن يَقُولُ رَبَّنَآ ءَاتِنَا فِي ٱلدُّنۡيَا حَسَنَةٗ وَفِي ٱلۡأٓخِرَةِ حَسَنَةٗ وَقِنَا عَذَابَ ٱلنَّارِ", es: "Pero entre ellos hay quienes dicen: “¡Señor nuestro! Danos bienestar en esta vida y en la otra, y presérvanos del tormento del Fuego”.", ex: "Y hay quienes dicen: “¡Señor, concédenos prosperidad en esta vida y en la otra, y protégenos del castigo del fuego!”.", nota: [] },
  { n: 255, ar: "ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلۡحَيُّ ٱلۡقَيُّومُۚ لَا تَأۡخُذُهُۥ سِنَةٞ وَلَا نَوۡمٞۚ لَّهُۥ مَا فِي ٱلسَّمَٰوَٰتِ وَمَا فِي ٱلۡأَرۡضِۗ مَن ذَا ٱلَّذِي يَشۡفَعُ عِندَهُۥٓ إِلَّا بِإِذۡنِهِۦۚ يَعۡلَمُ مَا بَيۡنَ أَيۡدِيهِمۡ وَمَا خَلۡفَهُمۡۖ وَلَا يُحِيطُونَ بِشَيۡءٖ مِّنۡ عِلۡمِهِۦٓ إِلَّا بِمَا شَآءَۚ وَسِعَ كُرۡسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضَۖ وَلَا يَـُٔودُهُۥ حِفۡظُهُمَاۚ وَهُوَ ٱلۡعَلِيُّ ٱلۡعَظِيمُ", es: "¡Dios! No existe nada ni nadie con derecho a ser adorado excepto Él, el Viviente [Eterno], el Sustentador [y Gobernador de toda la creación]. No Lo afectan somnolencia ni sueño. Suyo es cuanto hay en los cielos y la Tierra. ¿Quién podrá interceder ante Él si no es con Su permiso? Conoce el pasado y el futuro [lo manifiesto y lo oculto] y nadie abarca de Su conocimiento salvo lo que Él quiere. El escabel de Su Trono abarca los cielos y la Tierra, y la custodia [y mantenimiento] de ambos no Lo agobia. Y Él es el Sublime, el Grandioso.", ex: "¡Al-lah! No hay nada ni nadie con derecho a ser adorado excepto Él, el Viviente (que nunca muere), el Sustentador de toda la creación. Ni la somnolencia ni el sueño se apoderan de Él. Suyo es cuanto hay en los cielos y la tierra. Nadie puede interceder ante Él a menos que sea con Su consentimiento. Conoce todo lo que sucede (a Sus criaturas) en esta vida y lo que les sucederá en la otra. Nadie abarca nada de Su conocimiento que no sea lo que Él quiere. El escabel de Su Trono se extiende sobre los cielos y la tierra, y no se fatiga en la preservación de ambos. Y Él es el Excelso, el Sublime.", nota: ["Este sublime nombre de Dios, Al-Qaium, indica que se basta a Sí mismo y sustenta a la creación; es decir, que Él no necesita de nadie, y todo necesita de Él.", "Kursi كرسي, es el escabel del Trono, que no debe ser confundido con el ‘Arsh عرش, el Trono, que es inmensamente mayor.", "Esta aleya es conocida como AiatulKursi (la aleya del Trono) y está considerada como una de las aleyas más importantes del Corán y posee muchas virtudes."] },
  { n: 256, ar: "لَآ إِكۡرَاهَ فِي ٱلدِّينِۖ قَد تَّبَيَّنَ ٱلرُّشۡدُ مِنَ ٱلۡغَيِّۚ فَمَن يَكۡفُرۡ بِٱلطَّٰغُوتِ وَيُؤۡمِنۢ بِٱللَّهِ فَقَدِ ٱسۡتَمۡسَكَ بِٱلۡعُرۡوَةِ ٱلۡوُثۡقَىٰ لَا ٱنفِصَامَ لَهَاۗ وَٱللَّهُ سَمِيعٌ عَلِيمٌ", es: "No se puede forzar a nadie a creer en la religión: la verdad es claramente distinguible de la falsedad. Quien rechace las falsas divinidades y crea en Dios, se habrá aferrado al asidero más firme [el Islam], que es irrompible. Dios todo lo oye, todo lo sabe.", ex: "No debe haber coacción en la religión. El buen camino se ha mostrado con claridad frente al extravío. Y aquel que rechace al Demonio y a cualquier objeto de adoración fuera de Al-lah, se habrá aferrado al asidero más firme que nunca se rompe (el Islam). Y Al-lah todo lo oye y todo lo sabe.", nota: ["No es aceptable la coacción en las creencias religiosas. El Corán prohíbe la conversión forzada, así como cualquier obstáculo a la libertad religiosa.", "Nadie debe ser obligado a seguir la religión del Islam."] },
  { n: 285, ar: "ءَامَنَ ٱلرَّسُولُ بِمَآ أُنزِلَ إِلَيۡهِ مِن رَّبِّهِۦ وَٱلۡمُؤۡمِنُونَۚ كُلٌّ ءَامَنَ بِٱللَّهِ وَمَلَٰٓئِكَتِهِۦ وَكُتُبِهِۦ وَرُسُلِهِۦ لَا نُفَرِّقُ بَيۡنَ أَحَدٖ مِّن رُّسُلِهِۦۚ وَقَالُواْ سَمِعۡنَا وَأَطَعۡنَاۖ غُفۡرَانَكَ رَبَّنَا وَإِلَيۡكَ ٱلۡمَصِيرُ", es: "El Mensajero y sus seguidores creen en lo que le fue revelado por su Señor [al Mensajero]. Todos creen en Dios, en Sus ángeles, en Sus Libros y en Sus Mensajeros [diciendo:] “No hacemos diferencia entre ninguno de Sus Mensajeros”. Y dicen: “Oímos y obedecemos. Perdónanos Señor nuestro, que ante Ti retornaremos [para ser juzgados]”.", ex: "El Mensajero y los creyentes creen en lo que les ha sido revelado por Al-lah. Todos creen en Al-lah, en Sus ángeles, en Sus Libros y en Sus mensajeros. (Dicen): “No hacemos diferencia entre ninguno de Sus mensajeros (aceptando a unos y rechazando a otros)”. Y dicen: “Oímos y obedecemos. Imploramos Tu perdón, Señor, y a Ti es nuestro retorno (el Día de la Resurrección)”.", nota: [] },
  { n: 286, ar: "لَا يُكَلِّفُ ٱللَّهُ نَفۡسًا إِلَّا وُسۡعَهَاۚ لَهَا مَا كَسَبَتۡ وَعَلَيۡهَا مَا ٱكۡتَسَبَتۡۗ رَبَّنَا لَا تُؤَاخِذۡنَآ إِن نَّسِينَآ أَوۡ أَخۡطَأۡنَاۚ رَبَّنَا وَلَا تَحۡمِلۡ عَلَيۡنَآ إِصۡرٗا كَمَا حَمَلۡتَهُۥ عَلَى ٱلَّذِينَ مِن قَبۡلِنَاۚ رَبَّنَا وَلَا تُحَمِّلۡنَا مَا لَا طَاقَةَ لَنَا بِهِۦۖ وَٱعۡفُ عَنَّا وَٱغۡفِرۡ لَنَا وَٱرۡحَمۡنَآۚ أَنتَ مَوۡلَىٰنَا فَٱنصُرۡنَا عَلَى ٱلۡقَوۡمِ ٱلۡكَٰفِرِينَ", es: "Dios no exige a nadie por encima de sus posibilidades, a su favor tendrá el bien que haga, y en su contra tendrá el mal que haga. “¡Señor nuestro! No nos castigues si olvidamos o cometemos un error. ¡Señor nuestro! No nos impongas una carga como la que impusiste a quienes nos precedieron. ¡Señor nuestro! No nos impongas algo superior a lo que podamos soportar. Perdónanos, absuélvenos y ten misericordia de nosotros. Tú eres nuestro Protector, concédenos el triunfo sobre los que niegan la verdad”.", ex: "A-lah no exige a nadie por encima de sus posibilidades. Cada uno obtendrá la recompensa o el castigo que merezca. (Dicen los creyentes:) “¡Señor, no nos castigues si nos olvidamos de algo o si cometemos un error! ¡Señor, no nos impongas duros mandatos (como castigo) como impusiste a quienes nos precedieron (y te desobedecieron)! ¡Señor, no nos impongas algo superior a nuestras fuerzas! ¡Pasa por alto nuestras faltas!, ¡perdónanos y ten piedad de nosotros! Tú eres nuestro Señor y Auxiliador, ¡concédenos, pues, la victoria sobre quienes rechazan la verdad!”.", nota: [] }
];

/* ============================================================
   3) عناصر DOM والحالة
   ============================================================ */
const els = {
  container: document.getElementById('versesContainer'),
  search:    document.getElementById('searchInput'),
  clear:     document.getElementById('clearSearch'),
  jumpInput: document.getElementById('jumpInput'),
  jumpBtn:   document.getElementById('jumpBtn'),
  chips:     document.getElementById('chips'),
  toggleAll: document.getElementById('toggleAllTafsir'),
  toggleLbl: document.getElementById('toggleAllLabel'),
  results:   document.getElementById('resultsCount'),
  loading:   document.getElementById('loading'),
  error:     document.getElementById('errorState'),
  errorHint: document.getElementById('errorHint'),
  retry:     document.getElementById('retryBtn'),
  empty:     document.getElementById('emptyState'),
  sentinel:  document.getElementById('sentinel'),
  loadMore:  document.getElementById('loadMore'),
  loadPrev:  document.getElementById('loadPrev'),
  toolbar:   document.getElementById('toolbar'),
  toast:     document.getElementById('toast'),
  player:    document.getElementById('player'),
  toTop:     document.getElementById('backToTop')
};

const state = {
  verses: [],
  list: [],
  start: 0,          // فهرس أول بطاقة معروضة
  shown: 0,          // عدد البطاقات المعروضة
  query: '',
  showTafsir: true,  // التفسير ظاهر افتراضياً لأنه جوهر الموقع
  playing: null,
  partial: false
};

// ورود وقلوب تتناوب على أرقام الآيات
const FLOWERS = ['🌸', '💗', '🌹', '🌷', '💖', '🌺'];

/* ============================================================
   4) دوال مساعدة
   ============================================================ */

/** حماية من حقن HTML */
function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** تطبيع النص اللاتيني: حروف صغيرة + إزالة التشكيل (á é í ó ú ñ) */
function normEs(text) {
  return String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** تطبيع النص العربي للبحث: الرسم العثماني يختلف عن الإملاء المعاصر
 *  (ٱلصَّلَوٰة/الصلاة ، كِتَٰب/كتاب ، ذَٰلِك/ذلك). لذلك:
 *   1) الألف الخنجرية فوق واو/ياء تصير ألفاً   (صَلَوٰة ← صلاة)
 *   2) حذف بقية التشكيل وعلامات الضبط والمدّ والتطويل
 *   3) توحيد الهمزات والياء والتاء المربوطة
 *   4) إسقاط الألف نهائياً فيتطابق الرسمان مهما اختلفا
 *  تُطبَّق على نص الآية وعلى كلمة البحث معاً.
 */
function normAr(text) {
  return String(text)
    .replace(/[\u0648\u064A]\u0670/g, '\u0627')                                // وٰ / يٰ ← ا
    .replace(/[\u064B-\u0655\u0670\u0640\u06D6-\u06ED\u08F0-\u08FF]/g, '') // تشكيل ومدّ وضبط
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')                         // آ أ إ ٱ ← ا
    .replace(/\u0649/g, '\u064A')                                              // ى ← ي
    .replace(/\u0629/g, '\u0647')                                              // ة ← ه
    .replace(/\u0627/g, '')                                                     // إسقاط الألف
    .replace(/\s+/g, ' ')
    .trim();
}

/** تمييز كلمة البحث داخل النص الإسباني */
function highlight(text, query) {
  const safe = esc(text);
  if (!query) return safe;

  const hay = normEs(safe), needle = normEs(query);
  if (!needle || !hay.includes(needle)) return safe;

  let out = '', i = 0;
  while (i < safe.length) {
    const idx = hay.indexOf(needle, i);
    if (idx === -1) { out += safe.slice(i); break; }
    out += safe.slice(i, idx) + '<mark>' + safe.slice(idx, idx + needle.length) + '</mark>';
    i = idx + needle.length;
  }
  return out;
}

/** رسالة منبثقة قصيرة */
let toastTimer = null;
function toast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 2200);
}

/** تأخير التنفيذ أثناء الكتابة */
function debounce(fn, wait = 200) {
  let t;
  return function (...a) { clearTimeout(t); t = setTimeout(() => fn.apply(this, a), wait); };
}

/* ============================================================
   5) جلب البيانات وتخزينها
   ============================================================ */

function fetchJSON(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CFG.timeout);
  return fetch(url, { signal: ctrl.signal })
    .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .finally(() => clearTimeout(timer));
}

/** تنظيف نص الترجمة:
 *  - حذف بادئة رقم الآية ("286. ") في نسخة غارثيا
 *  - حذف علامات الحواشي الرقمية [12] فقط
 *  - مع الإبقاء التام على الأقواس الشارحة [hipócritas] و(explicación) */
function cleanTranslation(t) {
  return String(t || '')
    .replace(/^\s*\d+\.\s*/, '')
    .replace(/\[\d+\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** الحواشي: نحذف علامات الترقيم [8] ونفصل الحواشي المتعددة إلى فقرات */
function cleanNotes() {
  const out = [];
  for (const raw of arguments) {
    if (!raw) continue;
    String(raw).split(/\[\d+\]/).forEach(part => {
      const t = part.replace(/\s+/g, ' ').trim();
      if (t) out.push(t);
    });
  }
  return out;
}

function readCache() {
  try {
    const raw = localStorage.getItem(CFG.cacheKey);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return (Array.isArray(data) && data.length === CFG.total) ? data : null;
  } catch (e) { return null; }
}

function writeCache(data) {
  try { localStorage.setItem(CFG.cacheKey, JSON.stringify(data)); }
  catch (e) { /* المساحة ممتلئة أو التخزين معطّل — نتابع بدون تخزين */ }
}

/** جلب المصدرين ودمجهما في مصفوفة واحدة */
function fetchAll() {
  return Promise.all([fetchJSON(CFG.api.garcia), fetchJSON(CFG.api.noor)])
    .then(([g, n]) => {
      const G = (g && g.result) || [];
      const N = (n && n.result) || [];
      if (G.length !== CFG.total) throw new Error('عدد الآيات غير مكتمل: ' + G.length);

      return G.map((row, i) => {
        const other = N[i] || {};
        return {
          n:    i + 1,
          ar:   String(row.arabic_text || '').trim(),
          es:   cleanTranslation(row.translation),                 // غارثيا — ترجمة مشروحة
          ex:   cleanTranslation(other.translation),               // Noor  — صياغة شارحة
          nota: cleanNotes(row.footnotes, other.footnotes)         // حواشٍ تفسيرية (مصفوفة)
        };
      });
    });
}

/** محاولة واحدة إضافية بعد ثانيتين — تعالج الأخطاء العابرة للشبكة */
function fetchWithRetry() {
  return fetchAll().catch(err => new Promise((resolve, reject) => {
    setTimeout(() => fetchAll().then(resolve).catch(() => reject(err)), 2000);
  }));
}

function loadData() {
  els.error.hidden = true;
  els.loading.hidden = false;

  const cached = readCache();
  if (cached) { startApp(cached, false); return Promise.resolve(); }

  return fetchWithRetry()
    .then(data => { writeCache(data); startApp(data, false); })
    .catch(err => {
      startApp(FALLBACK, true);
      els.error.hidden = false;
      els.errorHint.textContent =
        'Se muestran solo ' + FALLBACK.length + ' aleyas guardadas en la página. ' +
        'Conéctate a internet para descargar las 286. (' + err.message + ')';
    });
}

function startApp(data, partial) {
  state.verses = data;
  state.partial = partial;
  els.loading.hidden = true;
  applyFilter();
}

/* ============================================================
   6) العرض التدريجي بنافذة منزلقة
   نعرض شريحة متصلة [start ، start+shown) فقط، فتبقى الصفحة
   خفيفة مهما طالت السورة ويظل القفز لأي آية فورياً.
   ============================================================ */

function cardHTML(v, q) {
  const open = state.showTafsir ? ' is-open' : '';
  const flower = FLOWERS[(v.n - 1) % FLOWERS.length];

  // الحاشية التفسيرية تظهر فقط للآيات التي لها حاشية
  const notas = v.nota || [];
  const notaHTML = notas.length
    ? `<div class="tafsir__nota">
         <span class="tafsir__sublabel">🌹 ${notas.length > 1 ? 'Notas explicativas' : 'Nota explicativa'}</span>
         ${notas.map(t => `<p>${highlight(t, q)}</p>`).join('')}
       </div>`
    : '';

  return `
    <article class="card" id="ayah-${v.n}" data-n="${v.n}">
      <div class="card__ribbon" aria-hidden="true"></div>

      <div class="card__head">
        <span class="ayah-num" aria-label="Aleya ${v.n}">
          ${v.n}<span class="ayah-num__flower" aria-hidden="true">${flower}</span>
        </span>
        <span class="card__key">${CFG.surah}:${v.n}</span>
      </div>

      <p class="ayah-ar" dir="rtl" lang="ar">${esc(v.ar)}</p>

      <div class="ayah-es">
        <span class="ayah-es__label">🌸 Traducción comentada · Isa García</span>
        <p lang="es">${highlight(v.es, q)}</p>
      </div>

      <div class="tafsir${open}" id="tafsir-${v.n}">
        <div class="tafsir__main">
          <span class="tafsir__sublabel">🌺 Explicación · Noor International</span>
          <p lang="es">${highlight(v.ex, q)}</p>
        </div>
        ${notaHTML}
      </div>

      <div class="card__actions">
        <button type="button" class="btn js-tafsir" data-n="${v.n}"
                aria-expanded="${state.showTafsir}" aria-controls="tafsir-${v.n}">
          <span aria-hidden="true">📖</span>
          <span class="js-tafsir-label">${state.showTafsir ? 'Ocultar' : 'Explicación'}</span>
        </button>
        <button type="button" class="btn js-copy" data-n="${v.n}">
          <span aria-hidden="true">📋</span> Copiar
        </button>
        <button type="button" class="btn js-audio" data-n="${v.n}"
                aria-label="Escuchar la aleya ${v.n}">
          <span class="js-audio-icon" aria-hidden="true">▶</span>
          <span class="js-audio-label">Escuchar</span>
        </button>
      </div>
    </article>`;
}

/** إضافة الدفعة التالية أسفل النافذة */
function appendChunk() {
  const from = state.start + state.shown;
  if (from >= state.list.length) { els.loadMore.hidden = true; return; }

  const next = state.list.slice(from, from + CFG.pageSize);
  els.container.insertAdjacentHTML('beforeend', next.map(v => cardHTML(v, state.query)).join(''));
  state.shown += next.length;

  updateNavButtons();
  updateResults();
}

/** إضافة دفعة سابقة أعلى النافذة مع تعويض القفز البصري */
function prependChunk() {
  if (state.start === 0) return;

  const from = Math.max(0, state.start - CFG.pageSize);
  const chunk = state.list.slice(from, state.start);

  const hBefore = document.documentElement.scrollHeight;
  const yBefore = window.pageYOffset;

  els.container.insertAdjacentHTML('afterbegin', chunk.map(v => cardHTML(v, state.query)).join(''));
  state.shown += chunk.length;
  state.start = from;

  // نُبقي الآية التي ينظر إليها المستخدم في مكانها
  window.scrollTo({ top: yBefore + (document.documentElement.scrollHeight - hBefore), behavior: 'instant' });

  updateNavButtons();
  updateResults();
}

/** رسم النافذة من موضع محدد */
function renderWindow(startIdx) {
  els.container.innerHTML = '';
  stopAudio();
  state.start = Math.max(0, Math.min(startIdx, Math.max(0, state.list.length - 1)));
  state.shown = 0;
  els.empty.hidden = state.list.length > 0;
  appendChunk();
}

function updateNavButtons() {
  els.loadPrev.hidden = state.start === 0;
  if (!els.loadPrev.hidden) els.loadPrev.textContent = `🌸 Ver aleyas anteriores (${state.start})`;

  const remaining = state.list.length - (state.start + state.shown);
  els.loadMore.hidden = remaining === 0 || hasObserver;
  if (!els.loadMore.hidden) els.loadMore.textContent = `Ver más aleyas (${remaining}) 🌷`;
}

function updateResults() {
  if (!state.list.length) { els.results.textContent = ''; return; }

  const first = state.list[state.start].n;
  const last  = state.list[state.start + state.shown - 1].n;
  const range = state.shown === 1 ? `aleya ${first}` : `aleyas ${first}–${last}`;

  if (state.query) {
    const n = state.list.length;
    els.results.textContent = `🌸 ${n} resultado${n === 1 ? '' : 's'} · ${range}`;
  } else if (state.partial) {
    els.results.textContent = `🌸 ${state.list.length} aleyas guardadas · sin conexión`;
  } else {
    els.results.textContent = `🌸 Sura ${CFG.surahEs} · ${range} de ${CFG.total}`;
  }
}

/* مراقب التمرير: يحمّل الدفعة التالية تلقائياً */
const hasObserver = 'IntersectionObserver' in window;
if (hasObserver) {
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting) && state.list.length) appendChunk();
  }, { rootMargin: '700px 0px' });
  io.observe(els.sentinel);
}

els.loadMore.addEventListener('click', appendChunk);
els.loadPrev.addEventListener('click', prependChunk);

/* ============================================================
   7) البحث والتنقل
   ============================================================ */
function applyFilter() {
  const raw = state.query.trim();
  const qEs = normEs(raw), qAr = normAr(raw);

  state.list = !raw ? state.verses : state.verses.filter(v =>
       String(v.n) === raw
    || String(v.n).startsWith(raw)
    || normEs(v.es).includes(qEs)
    || normEs(v.ex).includes(qEs)
    || normEs((v.nota || []).join(' ')).includes(qEs)
    || normAr(v.ar).includes(qAr)
  );

  renderWindow(0);
}

els.search.addEventListener('input', debounce(function () {
  state.query = this.value;
  els.clear.hidden = this.value.length === 0;
  applyFilter();
}));

els.clear.addEventListener('click', () => {
  els.search.value = '';
  state.query = '';
  els.clear.hidden = true;
  applyFilter();
  els.search.focus();
});

/** الانتقال إلى آية برقمها */
function goToAyah(n) {
  n = parseInt(n, 10);
  if (!n || n < 1 || n > CFG.total) { toast('Número entre 1 y ' + CFG.total); return; }

  if (state.query) {
    state.query = ''; els.search.value = ''; els.clear.hidden = true;
    applyFilter();
  }

  const idx = state.list.findIndex(v => v.n === n);
  if (idx === -1) { toast('Aleya no disponible sin conexión 🌷'); return; }

  // إن كانت خارج النافذة المعروضة نعيد رسم النافذة حولها
  if (idx < state.start || idx >= state.start + state.shown) renderWindow(Math.max(0, idx - 1));

  const card = document.getElementById('ayah-' + n);
  if (!card) return;

  const offset = els.toolbar.offsetHeight + 12;
  window.scrollTo({ top: card.getBoundingClientRect().top + window.pageYOffset - offset, behavior: 'smooth' });
  card.classList.add('is-target');
  setTimeout(() => card.classList.remove('is-target'), 1500);
}

els.jumpBtn.addEventListener('click', () => goToAyah(els.jumpInput.value));
els.jumpInput.addEventListener('keydown', e => { if (e.key === 'Enter') goToAyah(els.jumpInput.value); });
els.chips.addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (chip) goToAyah(chip.dataset.jump);
});

// إظهار/إخفاء كل الشروح
els.toggleAll.addEventListener('click', function () {
  state.showTafsir = !state.showTafsir;
  this.setAttribute('aria-pressed', String(state.showTafsir));
  els.toggleLbl.textContent = state.showTafsir ? 'Ocultar explicación' : 'Ver explicación';

  document.querySelectorAll('.tafsir').forEach(b => b.classList.toggle('is-open', state.showTafsir));
  document.querySelectorAll('.js-tafsir').forEach(b => {
    b.setAttribute('aria-expanded', String(state.showTafsir));
    b.classList.toggle('is-active', state.showTafsir);
    b.querySelector('.js-tafsir-label').textContent = state.showTafsir ? 'Ocultar' : 'Explicación';
  });
});

els.retry.addEventListener('click', () => {
  els.error.hidden = true;
  els.container.innerHTML = '';
  loadData();
});

/* ============================================================
   8) أزرار البطاقات (تفويض حدث واحد للحاوية كلها)
   ============================================================ */
els.container.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const v = state.verses.find(x => x.n === Number(btn.dataset.n));
  if (!v) return;

  if (btn.classList.contains('js-tafsir')) toggleTafsir(btn, v.n);
  else if (btn.classList.contains('js-copy')) copyVerse(v);
  else if (btn.classList.contains('js-audio')) toggleAudio(btn, v);
});

function toggleTafsir(btn, n) {
  const box = document.getElementById('tafsir-' + n);
  const open = box.classList.toggle('is-open');
  btn.setAttribute('aria-expanded', String(open));
  btn.classList.toggle('is-active', open);
  btn.querySelector('.js-tafsir-label').textContent = open ? 'Ocultar' : 'Explicación';
}

/** نسخ الآية مع ترجمتها وتفسيرها */
function copyVerse(v) {
  let text = `${v.ar}\n\n`;
  text += `📖 Traducción (Isa García):\n${v.es}\n\n`;
  text += `🌺 Explicación (Noor International):\n${v.ex}\n`;
  if (v.nota && v.nota.length) text += `\n🌹 Nota explicativa:\n${v.nota.join('\n')}\n`;
  text += `\n— Corán ${CFG.surah}:${v.n} · Sura ${CFG.surahEs} 🌸`;

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => toast('🌸 Aleya y explicación copiadas')).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

/** بديل النسخ للمتصفحات القديمة أو عند فتح الملف بـ file:// */
function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:-9999px;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); toast('🌸 Aleya y explicación copiadas'); }
  catch (err) { toast('No se pudo copiar'); }
  document.body.removeChild(ta);
}

function toggleAudio(btn, v) {
  // نعتمد على الحالة لا على player.paused: أثناء التحميل يبقى paused=true
  // فتؤدي الضغطة الثانية إلى إعادة التشغيل بدل الإيقاف.
  if (state.playing === v.n) { stopAudio(); return; }

  stopAudio();
  els.player.src = CFG.audio(v.n);
  state.playing = v.n;
  setAudioBtn(btn, true);

  const card = document.getElementById('ayah-' + v.n);
  if (card) card.classList.add('is-playing');

  els.player.play().catch(() => { stopAudio(); toast('No se pudo reproducir 🌷'); });
}

function stopAudio() {
  els.player.pause();
  document.querySelectorAll('.card.is-playing').forEach(c => c.classList.remove('is-playing'));
  document.querySelectorAll('.js-audio').forEach(b => setAudioBtn(b, false));
  state.playing = null;
}

function setAudioBtn(btn, playing) {
  btn.classList.toggle('is-active', playing);
  const i = btn.querySelector('.js-audio-icon');
  const l = btn.querySelector('.js-audio-label');
  if (i) i.textContent = playing ? '❚❚' : '▶';
  if (l) l.textContent = playing ? 'Pausar' : 'Escuchar';
}

els.player.addEventListener('ended', stopAudio);
els.player.addEventListener('error', () => {
  if (state.playing !== null) { stopAudio(); toast('Audio no disponible 🌷'); }
});

/* ---------- التمرير: ضغط شريط الأدوات + زر العودة للأعلى ---------- */
window.addEventListener('scroll', () => {
  const y = window.pageYOffset;
  els.toTop.hidden = y < 500;
  els.toolbar.classList.toggle('is-compact', y > 260);
}, { passive: true });

els.toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------- اختصارات لوحة المفاتيح ---------- */
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== els.search) { e.preventDefault(); els.search.focus(); }
  if (e.key === 'Escape' && document.activeElement === els.search) els.clear.click();
});

/* ============================================================
   9) التشغيل
   ============================================================ */
loadData();

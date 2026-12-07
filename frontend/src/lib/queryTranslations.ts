export type QueryLanguage = 'en' | 'hi' | 'ar' | 'ta' | 'sw';

export const QUERY_LANGUAGES: Array<{ id: QueryLanguage; label: string; dir: 'ltr' | 'rtl' }> = [
  { id: 'en', label: 'English', dir: 'ltr' },
  { id: 'hi', label: 'हिन्दी', dir: 'ltr' },
  { id: 'ar', label: 'العربية', dir: 'rtl' },
  { id: 'ta', label: 'தமிழ்', dir: 'ltr' },
  { id: 'sw', label: 'Kiswahili', dir: 'ltr' },
];

export interface QueryStrings {
  formTitle: string;
  formSubtitle: string;
  step1Media: string;
  takePhoto: string;
  uploadVideo: string;
  recordVoice: string;
  stopRecording: string;
  uploading: string;
  step2Text: string;
  optionalTag: string;
  textPlaceholder: string;
  step3Plant: string;
  plantStp: string;
  plantEtp: string;
  plantNotSure: string;
  step4Problem: string;
  probSettling: string;
  probFoam: string;
  probOdour: string;
  probHighCod: string;
  probOther: string;
  step5Phone: string;
  emailLabel: string;
  emailPlaceholder: string;
  errEmail: string;
  consentText: string;
  submitBtn: string;
  submittingBtn: string;
  errPhone: string;
  errMediaOrText: string;
  errConsent: string;
  errCaptcha: string;
  confirmTitle: string;
  confirmMessage: string;
  teasersHeading: string;
  teaserSettling: string;
  teaserFoam: string;
  teaserOdour: string;
  extrasHeading: string;
  extrasSaved: string;
  namePlaceholder: string;
  sizePlaceholder: string;
  locationPlaceholder: string;
  industryPlaceholder: string;
  saveExtrasBtn: string;
  savingBtn: string;
  matchedGuide: string;
  featuredCases: string;
  problemLabel: string;
  foundLabel: string;
  resultLabel: string;
  beforeLabel: string;
  afterLabel: string;
  getCallBtn: string;
  callRequestedBtn: string;
  askExpertBtn: string;
  askExpertHint: string;
  askExpertPlaceholder: string;
  addPhotoBtn: string;
  sendExpertBtn: string;
  submitAnother: string;
}

export const QUERY_TRANSLATIONS: Record<QueryLanguage, QueryStrings> = {
  en: {
    formTitle: 'Send Your Plant Problem',
    formSubtitle: 'Takes under a minute. Our wastewater engineers will reply personally.',
    step1Media: '1. Photo, Video, or Audio Note',
    takePhoto: 'Take / Upload Photo',
    uploadVideo: 'Video (up to 100 MB)',
    recordVoice: 'Record Voice Note',
    stopRecording: 'Stop Recording',
    uploading: 'Uploading',
    step2Text: '2. Tell us what you are seeing',
    optionalTag: '(optional)',
    textPlaceholder: 'Example: SV30 sample is not settling after 30 minutes...',
    step3Plant: '3. Plant type',
    plantStp: 'STP',
    plantEtp: 'ETP',
    plantNotSure: 'Not sure',
    step4Problem: '4. What is the problem?',
    probSettling: 'Settling',
    probFoam: 'Foam',
    probOdour: 'Odour',
    probHighCod: 'High COD',
    probOther: 'Other',
    step5Phone: '5. Phone or WhatsApp number',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@company.com (to receive a confirmation email)',
    errEmail: 'Please enter a valid email address.',
    consentText:
      'I agree to Superweld storing my submitted media and contact details solely to review my wastewater issue and reply personally.',
    submitBtn: 'Send to Engineers',
    submittingBtn: 'Submitting...',
    errPhone: 'Please enter a valid phone or WhatsApp number.',
    errMediaOrText: 'Please upload a photo/video/audio note or tell us what you are seeing.',
    errConsent: 'Please accept the privacy notice to submit your query.',
    errCaptcha: 'Please complete the CAPTCHA verification.',
    confirmTitle: 'Thank you. We have received your problem.',
    confirmMessage:
      'Our engineers have solved similar cases and will reply to you soon, usually within 24 hours.',
    teasersHeading: 'While you wait — common field insights',
    teaserSettling: 'SV30 not settling? It is usually one of three causes.',
    teaserFoam: 'White or brown foam overflowing? See how we cleared it.',
    teaserOdour: 'Rotten-egg smell near the tank? Fix anaerobic pockets fast.',
    extrasHeading: 'Optional details (helps our engineer prepare faster)',
    extrasSaved: 'Extra plant details saved. Thank you!',
    namePlaceholder: 'Your name (optional)',
    sizePlaceholder: 'Plant size, e.g. 100 KLD (optional)',
    locationPlaceholder: 'City / Location (optional)',
    industryPlaceholder: 'Industry, e.g. Hotel, Textile (optional)',
    saveExtrasBtn: 'Save Optional Details',
    savingBtn: 'Saving...',
    matchedGuide: 'Matched Field Guide',
    featuredCases: 'Featured Case Studies',
    problemLabel: 'Problem:',
    foundLabel: 'What we found:',
    resultLabel: 'Result:',
    beforeLabel: 'Before',
    afterLabel: 'After',
    getCallBtn: 'Get a call from an expert',
    callRequestedBtn: 'Expert Call Requested (Priority)',
    askExpertBtn: 'Ask an expert',
    askExpertHint: 'Send a written note, voice recording, or photo to the same lead:',
    askExpertPlaceholder: 'Type your question for our engineer...',
    addPhotoBtn: 'Add Photo',
    sendExpertBtn: 'Send to Expert',
    submitAnother: 'Submit another plant problem',
  },
  hi: {
    formTitle: 'अपने प्लांट की समस्या भेजें',
    formSubtitle: 'एक मिनट से भी कम समय लगता है। हमारे इंजीनियर व्यक्तिगत रूप से उत्तर देंगे।',
    step1Media: '1. फोटो, वीडियो या वॉइस नोट',
    takePhoto: 'फोटो खींचें / अपलोड करें',
    uploadVideo: 'वीडियो (100 MB तक)',
    recordVoice: 'वॉइस नोट रिकॉर्ड करें',
    stopRecording: 'रिकॉर्डिंग रोकें',
    uploading: 'अपलोड हो रहा है',
    step2Text: '2. बताएं आप क्या देख रहे हैं',
    optionalTag: '(वैकल्पिक)',
    textPlaceholder: 'उदाहरण: 30 मिनट बाद भी SV30 सैंपल नीचे नहीं बैठ रहा...',
    step3Plant: '3. प्लांट का प्रकार',
    plantStp: 'STP',
    plantEtp: 'ETP',
    plantNotSure: 'पता नहीं',
    step4Problem: '4. समस्या क्या है?',
    probSettling: 'सेटलिंग',
    probFoam: 'झाग (Foam)',
    probOdour: 'बदबू',
    probHighCod: 'हाई COD',
    probOther: 'अन्य',
    step5Phone: '5. फ़ोन या व्हाट्सएप नंबर',
    emailLabel: 'ईमेल पता',
    emailPlaceholder: 'you@company.com (पुष्टिकरण ईमेल पाने के लिए)',
    errEmail: 'कृपया सही ईमेल पता दर्ज करें।',
    consentText:
      'मैं सहमत हूँ कि सुपरवेल्ड मेरी समस्या की समीक्षा करने और व्यक्तिगत रूप से उत्तर देने के लिए मेरा मीडिया और संपर्क विवरण सुरक्षित रखे।',
    submitBtn: 'इंजीनियर को भेजें',
    submittingBtn: 'भेजा जा रहा है...',
    errPhone: 'कृपया सही फ़ोन या व्हाट्सएप नंबर दर्ज करें।',
    errMediaOrText: 'कृपया फोटो/वीडियो/वॉइस नोट अपलोड करें या समस्या लिखें।',
    errConsent: 'कृपया आगे बढ़ने के लिए गोपनीयता सहमति चुनें।',
    errCaptcha: 'कृपया CAPTCHA सत्यापन पूरा करें।',
    confirmTitle: 'धन्यवाद। हमें आपकी समस्या प्राप्त हो गई है।',
    confirmMessage:
      'हमारे इंजीनियरों ने ऐसे ही मामले हल किए हैं और वे आमतौर पर 24 घंटे के भीतर आपसे संपर्क करेंगे।',
    teasersHeading: 'इस बीच — सामान्य फील्ड जानकारी देखें',
    teaserSettling: 'SV30 सेटल नहीं हो रहा? आमतौर पर इसके तीन कारण होते हैं।',
    teaserFoam: 'सफेद या भूरा झाग बाहर आ रहा है? जानें हमने इसे कैसे ठीक किया।',
    teaserOdour: 'टैंक के पास सड़े अंडे जैसी बदबू? एनारोबिक पॉकेट्स को जल्दी ठीक करें।',
    extrasHeading: 'अतिरिक्त जानकारी (वैकल्पिक — इंजीनियर की तैयारी में मदद करता है)',
    extrasSaved: 'प्लांट विवरण सहेजा गया। धन्यवाद!',
    namePlaceholder: 'आपका नाम (वैकल्पिक)',
    sizePlaceholder: 'प्लांट क्षमता, जैसे 100 KLD (वैकल्पिक)',
    locationPlaceholder: 'शहर / स्थान (वैकल्पिक)',
    industryPlaceholder: 'उद्योग, जैसे होटल, टेक्सटाइल (वैकल्पिक)',
    saveExtrasBtn: 'वैकल्पिक विवरण सहेजें',
    savingBtn: 'सहेजा जा रहा है...',
    matchedGuide: 'संबंधित फील्ड गाइड',
    featuredCases: 'प्रमुख केस स्टडीज़',
    problemLabel: 'समस्या:',
    foundLabel: 'हमने क्या पाया:',
    resultLabel: 'परिणाम:',
    beforeLabel: 'पहले',
    afterLabel: 'बाद में',
    getCallBtn: 'विशेषज्ञ से कॉल प्राप्त करें',
    callRequestedBtn: 'कॉल अनुरोध दर्ज (प्राथमिकता)',
    askExpertBtn: 'विशेषज्ञ से पूछें',
    askExpertHint: 'इसी लीड में लिखित संदेश, वॉइस या फोटो भेजें:',
    askExpertPlaceholder: 'हमारे इंजीनियर के लिए अपना प्रश्न लिखें...',
    addPhotoBtn: 'फोटो जोड़ें',
    sendExpertBtn: 'विशेषज्ञ को भेजें',
    submitAnother: 'एक और समस्या भेजें',
  },
  ar: {
    formTitle: 'أرسل مشكلة محطة المعالجة',
    formSubtitle: 'يستغرق أقل من دقيقة. سيرد عليك مهندسونا شخصياً.',
    step1Media: '1. صورة أو فيديو أو رسالة صوتية',
    takePhoto: 'التقاط / رفع صورة',
    uploadVideo: 'فيديو (حتى 100 ميجابايت)',
    recordVoice: 'تسجيل رسالة صوتية',
    stopRecording: 'إيقاف التسجيل',
    uploading: 'جاري الرفع',
    step2Text: '2. أخبرنا بما تراه',
    optionalTag: '(اختياري)',
    textPlaceholder: 'مثال: عينة SV30 لا تترسب بعد 30 دقيقة...',
    step3Plant: '3. نوع المحطة',
    plantStp: 'STP',
    plantEtp: 'ETP',
    plantNotSure: 'غير متأكد',
    step4Problem: '4. ما هي المشكلة؟',
    probSettling: 'الترسيب',
    probFoam: 'الرغوة',
    probOdour: 'الرائحة',
    probHighCod: 'ارتفاع COD',
    probOther: 'أخرى',
    step5Phone: '5. رقم الهاتف أو واتساب',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'you@company.com (لتلقي رسالة تأكيد)',
    errEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
    consentText:
      'أوافق على قيام Superweld بحفظ الوسائط وبيانات الاتصال الخاصة بي فقط لمراجعة مشكلة المياه العادمة والرد شخصياً.',
    submitBtn: 'إرسال إلى المهندسين',
    submittingBtn: 'جاري الإرسال...',
    errPhone: 'يرجى إدخال رقم هاتف أو واتساب صحيح.',
    errMediaOrText: 'يرجى رفع صورة/فيديو/صوت أو وصف ما تراه.',
    errConsent: 'يرجى الموافقة على إشعار الخصوصية قبل الإرسال.',
    errCaptcha: 'يرجى إكمال التحقق CAPTCHA.',
    confirmTitle: 'شكراً لك. لقد استلمنا مشكلتك.',
    confirmMessage:
      'لقد حل مهندسونا حالات مشابهة وسيتواصلون معك قريباً، عادةً خلال 24 ساعة.',
    teasersHeading: 'أثناء انتظارك — حالات ميدانية شائعة',
    teaserSettling: 'عينة SV30 لا تترسب؟ غالباً ما يكون أحد ثلاثة أسباب.',
    teaserFoam: 'رغوة بيضاء أو بنية تفيض؟ شاهد كيف قمنا بإزالتها.',
    teaserOdour: 'رائحة كريهة قرب الخزان؟ عالج الجيوب اللاهوائية بسرعة.',
    extrasHeading: 'تفاصيل إضافية (اختيارية — تساعد المهندس على الاستعداد)',
    extrasSaved: 'تم حفظ تفاصيل المحطة الإضافية. شكراً لك!',
    namePlaceholder: 'اسمك (اختياري)',
    sizePlaceholder: 'سعة المحطة مثل 100 KLD (اختياري)',
    locationPlaceholder: 'المدينة / الموقع (اختياري)',
    industryPlaceholder: 'القطاع مثل فندق، نسيج (اختياري)',
    saveExtrasBtn: 'حفظ التفاصيل الاختيارية',
    savingBtn: 'جاري الحفظ...',
    matchedGuide: 'الدليل الميداني المطابق',
    featuredCases: 'دراسات حالة مختارة',
    problemLabel: 'المشكلة:',
    foundLabel: 'ما وجدناه:',
    resultLabel: 'النتيجة:',
    beforeLabel: 'قبل',
    afterLabel: 'بعد',
    getCallBtn: 'احصل على مكالمة من خبير',
    callRequestedBtn: 'تم طلب مكالمة خبير (أولوية)',
    askExpertBtn: 'اسأل خبيراً',
    askExpertHint: 'أرسل ملاحظة مكتوبة أو صوتية أو صورة إلى نفس الطلب:',
    askExpertPlaceholder: 'اكتب سؤالك لمهندسنا...',
    addPhotoBtn: 'إضافة صورة',
    sendExpertBtn: 'إرسال للخبير',
    submitAnother: 'إرسال مشكلة أخرى',
  },
  ta: {
    formTitle: 'உங்கள் பிளாண்ட் பிரச்சனையை அனுப்பவும்',
    formSubtitle: 'ஒரு நிமிடத்திற்குள் அனுப்பலாம். எங்கள் பொறியாளர்கள் நேரடியாக பதிலளிப்பார்கள்.',
    step1Media: '1. புகைப்படம், வீடியோ அல்லது குரல் பதிவு',
    takePhoto: 'புகைப்படம் எடுக்க / பதிவேற்ற',
    uploadVideo: 'வீடியோ (100 MB வரை)',
    recordVoice: 'குரல் பதிவு செய்ய',
    stopRecording: 'பதிவை நிறுத்த',
    uploading: 'பதிவேற்றப்படுகிறது',
    step2Text: '2. நீங்கள் பார்ப்பதை எழுதவும்',
    optionalTag: '(விருப்பம்)',
    textPlaceholder: 'உதாரணம்: 30 நிமிடங்களுக்குப் பிறகும் SV30 கீழே படியவில்லை...',
    step3Plant: '3. பிளாண்ட் வகை',
    plantStp: 'STP',
    plantEtp: 'ETP',
    plantNotSure: 'தெரியவில்லை',
    step4Problem: '4. பிரச்சனை என்ன?',
    probSettling: 'படியாமை',
    probFoam: 'நுரை',
    probOdour: 'துர்நாற்றம்',
    probHighCod: 'அதிக COD',
    probOther: 'மற்றவை',
    step5Phone: '5. தொலைபேசி அல்லது வாட்ஸ்அப் எண்',
    emailLabel: 'மின்னஞ்சல் முகவரி',
    emailPlaceholder: 'you@company.com (உறுதிப்படுத்தல் மின்னஞ்சல் பெற)',
    errEmail: 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    consentText:
      'எனது கழிவுநீர் பிரச்சனையை ஆய்வு செய்து பதிலளிக்க மட்டுமே எனது தகவல்களையும் ஊடகங்களையும் Superweld சேமிக்க சம்மதிக்கிறேன்.',
    submitBtn: 'பொறியாளர்களுக்கு அனுப்பவும்',
    submittingBtn: 'அனுப்பப்படுகிறது...',
    errPhone: 'சரியான தொலைபேசி அல்லது வாட்ஸ்அப் எண்ணை உள்ளிடவும்.',
    errMediaOrText: 'புகைப்படம்/வீடியோ/குரல் பதிவு அல்லது விளக்கத்தை உள்ளிடவும்.',
    errConsent: 'தயவுசெய்து தனியுரிமை ஒப்புதலைத் தேர்ந்தெடுக்கவும்.',
    errCaptcha: 'CAPTCHA சரிபார்ப்பை முடிக்கவும்.',
    confirmTitle: 'நன்றி. உங்கள் பிரச்சனை எங்களுக்கு கிடைத்துள்ளது.',
    confirmMessage:
      'எங்கள் பொறியாளர்கள் இதுபோன்ற பல பிரச்சனைகளைத் தீர்த்துள்ளனர்; பொதுவாக 24 மணி நேரத்திற்குள் உங்களைத் தொடர்பு கொள்வார்கள்.',
    teasersHeading: 'நீங்கள் காத்திருக்கும்போது — பொதுவான தகவல்கள்',
    teaserSettling: 'SV30 படியவில்லையா? பொதுவாக மூன்று காரணங்களில் ஒன்றாக இருக்கும்.',
    teaserFoam: 'வெள்ளை அல்லது பழுப்பு நுரை வழிகிறதா? நாங்கள் தீர்த்த விதம்.',
    teaserOdour: 'தொட்டி அருகே துர்நாற்றமா? விரைவாகச் சரிசெய்யுங்கள்.',
    extrasHeading: 'கூடுதல் விவரங்கள் (விருப்பம் — பொறியாளருக்கு உதவும்)',
    extrasSaved: 'கூடுதல் விவரங்கள் சேமிக்கப்பட்டன. நன்றி!',
    namePlaceholder: 'உங்கள் பெயர் (விருப்பம்)',
    sizePlaceholder: 'பிளாண்ட் அளவு எ.கா. 100 KLD (விருப்பம்)',
    locationPlaceholder: 'நகரம் / இடம் (விருப்பம்)',
    industryPlaceholder: 'தொழில் எ.கா. ஹோட்டல் (விருப்பம்)',
    saveExtrasBtn: 'விவரங்களைச் சேமிக்கவும்',
    savingBtn: 'சேமிக்கப்படுகிறது...',
    matchedGuide: 'பொருத்தமான வழிகாட்டி',
    featuredCases: 'சிறப்பு ஆய்வுகள்',
    problemLabel: 'பிரச்சனை:',
    foundLabel: 'கண்டறிந்தது:',
    resultLabel: 'முடிவு:',
    beforeLabel: 'முன்பு',
    afterLabel: 'பின்பு',
    getCallBtn: 'நிபுணரிடம் அழைப்பு பெறவும்',
    callRequestedBtn: 'நிபுணர் அழைப்பு கோரப்பட்டது (முன்னுரிமை)',
    askExpertBtn: 'நிபுணரிடம் கேளுங்கள்',
    askExpertHint: 'அதே கோரிக்கையில் உரை, குரல் அல்லது புகைப்படம் அனுப்பவும்:',
    askExpertPlaceholder: 'உங்கள் கேள்வியை இங்கே தட்டச்சு செய்யவும்...',
    addPhotoBtn: 'புகைப்படம் சேர்',
    sendExpertBtn: 'நிபுணருக்கு அனுப்பவும்',
    submitAnother: 'மற்றொரு பிரச்சனையை அனுப்பவும்',
  },
  sw: {
    formTitle: 'Tuma Tatizo la Mtambo Wako',
    formSubtitle: 'Inachukua chini ya dakika moja. Wahandisi wetu watakujibu binafsi.',
    step1Media: '1. Picha, Video, au Ujumbe wa Sauti',
    takePhoto: 'Piga / Pakia Picha',
    uploadVideo: 'Video (hadi 100 MB)',
    recordVoice: 'Rekodi Sauti',
    stopRecording: 'Simamisha',
    uploading: 'Inapakia',
    step2Text: '2. Tuambie unachoona',
    optionalTag: '(hiari)',
    textPlaceholder: 'Mfano: Sampuli ya SV30 haitulii baada ya dakika 30...',
    step3Plant: '3. Aina ya mtambo',
    plantStp: 'STP',
    plantEtp: 'ETP',
    plantNotSure: 'Sina uhakika',
    step4Problem: '4. Tatizo ni nini?',
    probSettling: 'Kutotulia',
    probFoam: 'Povu',
    probOdour: 'Harufu mbaya',
    probHighCod: 'COD ya juu',
    probOther: 'Nyingine',
    step5Phone: '5. Namba ya simu au WhatsApp',
    emailLabel: 'Barua pepe',
    emailPlaceholder: 'you@company.com (kupokea barua pepe ya uthibitisho)',
    errEmail: 'Tafadhali weka barua pepe sahihi.',
    consentText:
      'Ninakubali Superweld kuhifadhi picha/video na mawasiliano yangu kwa ajili ya kuchunguza tatizo na kunijibu binafsi.',
    submitBtn: 'Tuma kwa Wahandisi',
    submittingBtn: 'Inatuma...',
    errPhone: 'Tafadhali weka namba sahihi ya simu au WhatsApp.',
    errMediaOrText: 'Tafadhali pakia picha/video/sauti au eleza unachoona.',
    errConsent: 'Tafadhali kubali ilani ya faragha kabla ya kutuma.',
    errCaptcha: 'Tafadhali kamilisha uthibitisho wa CAPTCHA.',
    confirmTitle: 'Asante. Tumepokea tatizo lako.',
    confirmMessage:
      'Wahandisi wetu wameshatatua matatizo kama haya na watakujibu hivi karibuni, kwa kawaida ndani ya saa 24.',
    teasersHeading: 'Unaposubiri — mambo muhimu ya uwanjani',
    teaserSettling: 'SV30 haitulii? Mara nyingi ni mojawapo ya sababu tatu.',
    teaserFoam: 'Povu jeupe au kahawia linafurika? Tazama jinsi tulivyoliondoa.',
    teaserOdour: 'Harufu mbaya karibu na tanki? Rekebisha haraka.',
    extrasHeading: 'Maelezo ya ziada (hiari — humsaidia mhandisi kujiandaa)',
    extrasSaved: 'Maelezo ya ziada yamehifadhiwa. Asante!',
    namePlaceholder: 'Jina lako (hiari)',
    sizePlaceholder: 'Ukubwa wa mtambo k.m. 100 KLD (hiari)',
    locationPlaceholder: 'Mji / Eneo (hiari)',
    industryPlaceholder: 'Sekta k.m. Hoteli, Kiwanda (hiari)',
    saveExtrasBtn: 'Hifadhi Maelezo ya Hiari',
    savingBtn: 'Inahifadhi...',
    matchedGuide: 'Mwongozo Unaolingana',
    featuredCases: 'Mifano ya Kazi Zetu',
    problemLabel: 'Tatizo:',
    foundLabel: 'Tulichogundua:',
    resultLabel: 'Matokeo:',
    beforeLabel: 'Kabla',
    afterLabel: 'Baada',
    getCallBtn: 'Pata simu kutoka kwa mtaalamu',
    callRequestedBtn: 'Simu ya Mtaalamu Imeombwa (Kipaumbele)',
    askExpertBtn: 'Muulize mtaalamu',
    askExpertHint: 'Tuma ujumbe, sauti, au picha kwenye ombi hilihili:',
    askExpertPlaceholder: 'Andika swali lako kwa mhandisi wetu...',
    addPhotoBtn: 'Ongeza Picha',
    sendExpertBtn: 'Tuma kwa Mtaalamu',
    submitAnother: 'Tuma tatizo lingine',
  },
};

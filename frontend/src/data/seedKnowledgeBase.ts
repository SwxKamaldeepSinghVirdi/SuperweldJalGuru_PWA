import type {
  ComicStrip,
  KnowledgeBasePayload,
  ProblemItem,
  ProductItem,
  QuestionBankItem
} from '../types/jalguru';

const SEED_DATE = '2026-11-27T00:00:00.000Z';

export const HERO_IMAGE_URL = '/src/assets/images/hero_wastewater_plant_1795850510495.jpg';
export const HEALTHY_TANK_IMAGE_URL = '/src/assets/images/healthy_aeration_tank_1795850513323.jpg';
export const CLARIFIER_IMAGE_URL = '/src/assets/images/sludge_clarifier_reference_1795850514868.jpg';

export const SEED_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-bioclean-stp',
    name: 'Bio Fresh',
    category: 'Odor Control & STP/ETP Bio-Culture',
    composition: {
      en: 'High-potency facultative & aerobic Bacillus consortium (5 x 10^9 CFU/g) with natural enzymes and micronutrients.',
      hi: 'उच्च क्षमता वाला फैकल्टेटिव और एरोबिक बैसिलस कंसोर्टियम (5 x 10^9 CFU/g) प्राकृतिक एंजाइम और सूक्ष्म पोषक तत्वों के साथ।'
    },
    whatItDoes: {
      en: 'Rapidly digests organic BOD/COD load, eliminates H2S rotten-egg odor, and restores brown floc biology in domestic and commercial STPs.',
      hi: 'घरेलू और कमर्शियल STP में BOD/COD लोड को तेजी से कम करता है, सड़े अंडे जैसी बदबू (H2S) दूर करता है और स्वस्थ भूरे स्लज को बहाल करता है।'
    },
    applicationAreas: ['domestic_stp', 'commercial_stp', 'grey_water'],
    usageSteps: {
      en: [
        'Dissolve the calculated dose in 20–50 L of clean, chlorine-free water and aerate or stir gently for 30 minutes.',
        'Pour evenly across the aeration tank inlet and high-turbulence zones.',
        'Maintain Dissolved Oxygen (DO) above 2.0 mg/L and pH between 6.8 and 8.0 for best colonization.'
      ],
      hi: [
        'गणना की गई मात्रा को 20–50 लीटर क्लोरीन-मुक्त पानी में घोलें और 30 मिनट तक हल्की हवा दें या हिलाएं।',
        'घोल को एरेशन टैंक के इनलेट और तेज हलचल वाले हिस्से में समान रूप से डालें।',
        'बेहतर परिणाम के लिए DO को 2.0 mg/L से ऊपर और pH को 6.8–8.0 के बीच बनाए रखें।'
      ]
    },
    precautions: {
      en: 'Do not mix directly with chlorine, biocides, or strong acids/alkalis. Store in a cool, dry place below 35°C.',
      hi: 'क्लोरीन, बायोसाइड या तेज एसिड/क्षार के साथ सीधे न मिलाएं। 35°C से कम सूखे और ठंडे स्थान पर रखें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/bio-fresh/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/Biofresh-front-new.jpg',
    dosingRule: {
      minPerKL: 10,
      maxPerKL: 20,
      unit: 'g',
      scheduleEn: 'Shock dose on Day 1–3, then 25% maintenance dose twice weekly',
      scheduleHi: 'दिन 1–3 पर शॉक डोज, फिर सप्ताह में दो बार 25% मेंटेनेंस डोज',
      notesEn: '10–20 g per KL of aeration tank volume based on odor and BOD severity.',
      notesHi: 'बदबू और BOD की गंभीरता के अनुसार प्रति KL एरेशन वॉल्यूम में 10–20 ग्राम।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-bioboost-etp',
    name: 'Super 24',
    category: 'Industrial Refractory COD Blend',
    composition: {
      en: 'Adapted Pseudomonas, Bacillus, and specialized oxidative enzyme matrix formulated for industrial effluents.',
      hi: 'औद्योगिक अपशिष्ट (ETP) के लिए अनुकूलित स्यूडोमोनास, बैसिलस और विशेष ऑक्सीडेटिव एंजाइम मैट्रिक्स।'
    },
    whatItDoes: {
      en: 'Breaks down complex industrial organics, high COD, surfactants, and color bodies in chemical, pharma, food, and textile ETPs.',
      hi: 'फार्मा, केमिकल, फूड और टेक्सटाइल ETP में जटिल कार्बनिक पदार्थों, हाई COD और झाग पैदा करने वाले तत्वों को तोड़ता है।'
    },
    applicationAreas: ['industrial_etp', 'commercial_stp'],
    usageSteps: {
      en: [
        'Pre-hydrate the culture in lukewarm, non-chlorinated water (1:20 ratio) for 45 minutes.',
        'Check C:N:P ratio (target 100:5:1) and correct nutrient deficiency before dosing.',
        'Dose at the equalization outlet or aeration tank head across 5 consecutive days during upset recovery.'
      ],
      hi: [
        'कल्चर को गुनगुने, क्लोरीन-मुक्त पानी (1:20 अनुपात) में 45 मिनट तक भिगोएं।',
        'डोजिंग से पहले C:N:P अनुपात (लक्ष्य 100:5:1) जांचें और पोषक तत्व की कमी दूर करें।',
        'सुधार के दौरान लगातार 5 दिनों तक इक्वलाइजेशन आउटलेट या एरेशन टैंक में डालें।'
      ]
    },
    precautions: {
      en: 'Ensure influent temperature is below 42°C and free residual chlorine is zero before dosing.',
      hi: 'डोजिंग से पहले इनलेट पानी का तापमान 42°C से कम और फ्री क्लोरीन शून्य होना सुनिश्चित करें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-24/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/super-24.jpeg',
    dosingRule: {
      minPerKL: 15,
      maxPerKL: 30,
      unit: 'g',
      scheduleEn: 'Daily for 5–7 days until outlet COD stabilizes, then weekly maintenance',
      scheduleHi: 'आउटलेट COD स्थिर होने तक 5–7 दिन रोजाना, फिर साप्ताहिक मेंटेनेंस',
      notesEn: '15–30 g per KL of aeration tank volume.',
      notesHi: 'प्रति KL एरेशन टैंक वॉल्यूम में 15–30 ग्राम।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-nitromax',
    name: 'Super AMMONIL',
    category: 'Autotrophic Nitrifying Culture',
    composition: {
      en: 'Stabilized liquid consortium of Nitrosomonas and Nitrobacter nitrifying bacteria with carbonate buffer co-factors.',
      hi: 'नाइट्रोसोमोनास और नाइट्रोबैक्टर नाइट्रिफाइंग बैक्टीरिया का स्थिर लिक्विड कंसोर्टियम और कार्बोनेट बफर।'
    },
    whatItDoes: {
      en: 'Converts toxic Ammoniacal Nitrogen (NH3-N) to nitrite and nitrate to meet strict PCB discharge norms.',
      hi: 'PCB डिस्चार्ज मानकों को पूरा करने के लिए जहरीले अमोनिया-N (NH3-N) को नाइट्राइट और नाइट्रेट में बदलता है।'
    },
    applicationAreas: ['domestic_stp', 'commercial_stp', 'industrial_etp'],
    usageSteps: {
      en: [
        'Shake container gently before pouring directly into the well-aerated zone of the aeration tank.',
        'Maintain DO >= 2.5 mg/L and alkalinity above 100 mg/L as CaCO3 (nitrifiers consume alkalinity).',
        'Reduce sludge wasting temporarily so slow-growing nitrifying bacteria remain in the system.'
      ],
      hi: [
        'कंटेनर को हल्के से हिलाएं और सीधे एरेशन टैंक के अच्छी हवा वाले हिस्से में डालें।',
        'DO >= 2.5 mg/L और क्षारीयता (Alkalinity) 100 mg/L से ऊपर बनाए रखें।',
        'अस्थायी रूप से स्लज वेस्टेज कम करें ताकि धीमी गति से बढ़ने वाले नाइट्रिफायर्स सिस्टम में बने रहें।'
      ]
    },
    precautions: {
      en: 'Nitrifiers are sensitive to pH below 6.8 and DO below 1.8 mg/L. Avoid direct sunlight storage.',
      hi: 'नाइट्रिफायर्स 6.8 से कम pH और 1.8 mg/L से कम DO के प्रति संवेदनशील होते हैं। सीधी धूप से दूर रखें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-ammonil/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/Super-Ammonil.jpg',
    dosingRule: {
      minPerKL: 25,
      maxPerKL: 50,
      unit: 'mL',
      scheduleEn: 'Day 1, Day 3, Day 5 until NH3-N drops below 5 mg/L',
      scheduleHi: 'दिन 1, दिन 3 और दिन 5 जब तक NH3-N 5 mg/L से नीचे न आ जाए',
      notesEn: '25–50 mL per KL of aeration tank volume.',
      notesHi: 'प्रति KL एरेशन टैंक वॉल्यूम में 25–50 mL।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-lipoclear',
    name: 'Super Foam Not',
    category: 'Oil, Grease & Foam Bio-Digester',
    composition: {
      en: 'Concentrated lipase-producing microbes + biosurfactant-free lipid-cleaving enzyme blend.',
      hi: 'केंद्रित लाइपेज-उत्पादक माइक्रोब्स और विशेष लिपिड-विघटनकारी एंजाइम मिश्रण।'
    },
    whatItDoes: {
      en: 'Liquefies kitchen fats, oil & grease (FOG) and breaks down stubborn Nocardia-driven brown greasy foam.',
      hi: 'रसोई के तेल, घी, ग्रीस (FOG) को घोलता है और जिद्दी भूरे चिपचिपे झाग (ब्राउन फोम) को खत्म करता है।'
    },
    applicationAreas: ['domestic_stp', 'commercial_stp', 'industrial_etp', 'grey_water'],
    usageSteps: {
      en: [
        'Manually skim excess floating grease crust from the oil-and-grease trap and aeration surface first.',
        'Dose 40% in the grease trap / collection sump and 60% into the aeration tank.',
        'Spray diluted solution lightly over persistent surface scum mats to accelerate breakdown.'
      ],
      hi: [
        'पहले ऑयल-ग्रीस ट्रैप और टैंक की सतह पर जमी अतिरिक्त ग्रीस की परत को मैन्युअल रूप से निकालें।',
        '40% डोज ग्रीस ट्रैप/कलेक्शन टैंक में और 60% एरेशन टैंक में डालें।',
        'सतह पर जमे जिद्दी झाग पर हल्का घोल छिड़कें।'
      ]
    },
    precautions: {
      en: 'Avoid high-dose caustic degreasers alongside LipoClear as high pH > 9.5 deactivates enzymes.',
      hi: 'LipoClear के साथ तेज कास्टिक डिक्रीजर का उपयोग न करें क्योंकि pH > 9.5 एंजाइम को निष्क्रिय करता है।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-foam-not/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2026/02/Superfoam-not-product-mockups-1-scaled.jpg',
    dosingRule: {
      minPerKL: 10,
      maxPerKL: 25,
      unit: 'g',
      scheduleEn: 'Daily for 4 days, then weekly in grease trap & aeration inlet',
      scheduleHi: '4 दिनों तक रोजाना, फिर ग्रीस ट्रैप और एरेशन इनलेट में साप्ताहिक',
      notesEn: '10–25 g per KL depending on oil & grease load.',
      notesHi: 'तेल और ग्रीस लोड के अनुसार प्रति KL 10–25 ग्राम।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-flocsettle',
    name: 'Super Settler',
    category: 'Bio-Flocculant & Settling Aid',
    composition: {
      en: 'Bio-polymeric EPS-producing bacterial blend with natural mineral floc-bridging co-factors.',
      hi: 'प्राकृतिक मिनरल फ्लॉक-ब्रिजिंग सह-कारकों के साथ बायो-पॉलिमर EPS उत्पादक बैक्टीरिया मिश्रण।'
    },
    whatItDoes: {
      en: 'Improves SV30 and SVI, stops pin-floc carryover and rising sludge blankets in the secondary clarifier.',
      hi: 'SV30 और SVI को सुधारता है, सेकेंडरी क्लेरिफायर में तैरते स्लज और बारीक कणों के बहाव को रोकता है।'
    },
    applicationAreas: ['domestic_stp', 'commercial_stp', 'industrial_etp'],
    usageSteps: {
      en: [
        'Verify clarifier scraper speed and Return Activated Sludge (RAS) pump flow rate.',
        'Disperse FlocSettle Bio in clean water and add at the aeration tank outlet / clarifier launder feed.',
        'Track 30-minute settling test (SV30) daily; target 200–350 mL/L for healthy settling.'
      ],
      hi: [
        'क्लेरिफायर स्क्रैपर की गति और RAS (रिटर्न एक्टिवेटेड स्लज) पंप प्रवाह की जांच करें।',
        'FlocSettle Bio को साफ पानी में घोलें और एरेशन टैंक के आउटलेट या क्लेरिफायर फीड चैनल में डालें।',
        'रोजाना SV30 टेस्ट करें; स्वस्थ सेटलिंग के लिए 200–350 mL/L का लक्ष्य रखें।'
      ]
    },
    precautions: {
      en: 'Do not overdose synthetic cationic polymers simultaneously without jar testing.',
      hi: 'जार टेस्ट के बिना एक साथ सिंथेटिक कैटायनिक पॉलिमर की अधिक मात्रा न डालें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-settler/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/super-settler.jpg',
    dosingRule: {
      minPerKL: 8,
      maxPerKL: 15,
      unit: 'g',
      scheduleEn: 'Days 1–4 until SV30 settles cleanly below 350 mL/L',
      scheduleHi: 'दिन 1–4 जब तक SV30 350 mL/L से नीचे साफ सेटल न हो जाए',
      notesEn: '8–15 g per KL of aeration tank volume.',
      notesHi: 'प्रति KL एरेशन टैंक वॉल्यूम में 8–15 ग्राम।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-startup-pro',
    name: 'Super MLSS Booster',
    category: 'Rapid Commissioning Seed Culture',
    composition: {
      en: 'Balanced starter consortium of heterotrophs, floc-formers, bio-available trace minerals, and carrier media.',
      hi: 'हेटरोट्रॉफ्स, फ्लॉक-फॉर्मर्स, बायो-उपलब्ध ट्रेस मिनरल्स और कैरियर मीडिया का संतुलित स्टार्टर कंसोर्टियम।'
    },
    whatItDoes: {
      en: 'Builds active MLSS biomass in 7–10 days for newly commissioned or completely washed-out STP/ETP plants without importing septic cow dung or tanker sludge.',
      hi: 'नए या पूरी तरह बंद रहे STP/ETP प्लांट में गोबर या टैंकर स्लज के बिना 7–10 दिनों में सक्रिय MLSS बायोमास तैयार करता है।'
    },
    applicationAreas: ['domestic_stp', 'commercial_stp', 'industrial_etp', 'grey_water'],
    usageSteps: {
      en: [
        'Fill aeration tank to 50–70% operating level with screened wastewater and run blowers continuously.',
        'Pre-soak StartUp-Pro for 30 minutes and distribute across the aeration basin.',
        'Start at 25–30% hydraulic flow for the first 4 days and step up gradually as MLSS reaches 1,500+ mg/L.'
      ],
      hi: [
        'एरेशन टैंक को 50–70% स्तर तक छने हुए पानी से भरें और ब्लोअर लगातार चलाएं।',
        'StartUp-Pro को 30 मिनट भिगोकर एरेशन टैंक में चारों ओर डालें।',
        'पहले 4 दिन 25–30% फ्लो पर चलाएं और MLSS 1,500+ mg/L पहुंचने पर धीरे-धीरे बढ़ाएं।'
      ]
    },
    precautions: {
      en: 'Avoid wasting sludge during the first 14 days of commissioning.',
      hi: 'कमीशनिंग के पहले 14 दिनों के दौरान स्लज बर्बाद (Waste) न करें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-mlss-booster/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2025/12/MLSS-Booster-image.jpeg',
    dosingRule: {
      minPerKL: 20,
      maxPerKL: 35,
      unit: 'g',
      scheduleEn: 'Split dosing across Day 1, Day 3, Day 6, and Day 10',
      scheduleHi: 'दिन 1, दिन 3, दिन 6 और दिन 10 में विभाजित डोजिंग',
      notesEn: '20–35 g per KL total commissioning charge.',
      notesHi: 'कुल कमीशनिंग चार्ज के लिए प्रति KL 20–35 ग्राम।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-toxshield',
    name: 'Oxysuper',
    category: 'Shock & Toxicity Bio-Buffer',
    composition: {
      en: 'Spore-forming shock-tolerant bacteria combined with activated bio-carbon carrier and stress-protective osmoprotectants.',
      hi: 'एक्टिवेटेड बायो-कार्बन कैरियर और स्ट्रेस-सुरक्षात्मक ऑस्मोप्रोटेक्टेंट्स के साथ स्पोर-फॉर्मिंग शॉक-रोधी बैक्टीरिया।'
    },
    whatItDoes: {
      en: 'Adsorbs toxic chemical slugs (bleach, phenolics, solvents, heavy cleaning agents) and re-seeds viable microbes fast.',
      hi: 'जहरीले केमिकल शॉक (ब्लीच, फिनाइल, सॉल्वेंट्स, तेज क्लीनर) को सोखता है और जीवित बैक्टीरिया को तेजी से पुनर्जीवित करता है।'
    },
    applicationAreas: ['industrial_etp', 'commercial_stp', 'domestic_stp'],
    usageSteps: {
      en: [
        'Divert any ongoing toxic/bleach discharge to equalization or holding tank and neutralize pH to 6.8–7.8.',
        'Apply ToxShield into the aeration tank first to bind residual inhibitors.',
        'Follow with BioClean-STP or BioBoost-ETP after 6–12 hours once DO begins stabilizing.'
      ],
      hi: [
        'जारी जहरीले/ब्लीच डिस्चार्ज को होल्डिंग टैंक में रोकें और pH को 6.8–7.8 पर न्यूट्रल करें।',
        'बचे हुए केमिकल अवरोधकों को बांधने के लिए पहले एरेशन टैंक में ToxShield डालें।',
        'DO स्थिर होने पर 6–12 घंटे बाद BioClean-STP या BioBoost-ETP डालें।'
      ]
    },
    precautions: {
      en: 'Always inspect influent pH and ORP before restarting normal feed flow.',
      hi: 'सामान्य फीड प्रवाह फिर से शुरू करने से पहले हमेशा इनलेट pH और ORP की जांच करें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/oxysuper/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/03/Oxy-Super.jpg',
    dosingRule: {
      minPerKL: 15,
      maxPerKL: 30,
      unit: 'g',
      scheduleEn: 'Immediate shock recovery dose on Day 1 & Day 2',
      scheduleHi: 'दिन 1 और दिन 2 पर तत्काल शॉक रिकवरी डोज',
      notesEn: '15–30 g per KL of aeration tank volume.',
      notesHi: 'प्रति KL एरेशन टैंक वॉल्यूम में 15–30 ग्राम।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-superflow-powder',
    name: 'Superflow – Powder',
    category: 'Drain Line & Oil/Grease Bio-Powder',
    composition: {
      en: 'Concentrated lipase & protease producing bio-powder for drain lines, grease traps, and FOG-heavy inlets.',
      hi: 'ड्रेन लाइन, ग्रीस ट्रैप और तेल-ग्रीस वाले इनलेट के लिए लाइपेज और प्रोटिएज उत्पादक बायो-पाउडर।'
    },
    whatItDoes: {
      en: 'Clears organic blockages, digests accumulated fats, oils & grease (FOG), and prevents drain line odor.',
      hi: 'जैविक रुकावटों को साफ करता है, जमा तेल-ग्रीस (FOG) को पचाता है और ड्रेन लाइन की बदबू रोकता है।'
    },
    applicationAreas: ['domestic_stp', 'commercial_stp', 'grey_water'],
    usageSteps: {
      en: [
        'Mix the required dose in lukewarm, non-chlorinated water and let stand for 20 minutes.',
        'Pour into grease traps, kitchen drains, or collection sumps during low-flow hours.'
      ],
      hi: [
        'आवश्यक मात्रा को गुनगुने, क्लोरीन-मुक्त पानी में मिलाएं और 20 मिनट रखें।',
        'कम फ्लो के समय ग्रीस ट्रैप, किचन ड्रेन या कलेक्शन टैंक में डालें।'
      ]
    },
    precautions: {
      en: 'Avoid pouring harsh acid/caustic drain cleaners immediately before or after dosing.',
      hi: 'डोजिंग से ठीक पहले या बाद में तेज एसिड/कास्टिक ड्रेन क्लीनर न डालें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/superflow-powder/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2026/05/suprflow-powder-pic.jpg',
    dosingRule: {
      minPerKL: 10,
      maxPerKL: 20,
      unit: 'g',
      scheduleEn: 'Daily for 3–5 days, then weekly preventive maintenance',
      scheduleHi: '3–5 दिन रोजाना, फिर साप्ताहिक मेंटेनेंस',
      notesEn: '10–20 g per KL of collection/grease trap capacity.',
      notesHi: 'कलेक्शन/ग्रीस ट्रैप क्षमता के प्रति KL में 10–20 ग्राम।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-superflow-liquid',
    name: 'Superflow Liquid',
    category: 'Liquid Drain & FOG Bio-Treatment',
    composition: {
      en: 'Ready-to-dose liquid microbial consortium specialized for grease traps, lift stations, and drain lines.',
      hi: 'ग्रीस ट्रैप, लिफ्ट स्टेशन और ड्रेन लाइन के लिए तैयार लिक्विड माइक्रोबियल कंसोर्टियम।'
    },
    whatItDoes: {
      en: 'Liquefies fats, oils, and grease continuously in commercial kitchens, hotels, and STP collection sumps.',
      hi: 'होटल, कमर्शियल किचन और STP कलेक्शन टैंक में तेल व ग्रीस को लगातार घोलता है।'
    },
    applicationAreas: ['commercial_stp', 'domestic_stp', 'grey_water'],
    usageSteps: {
      en: [
        'Shake well and dose directly into the grease trap or drain line via dosing pump or manual pour.',
        'Apply at night or low-flow periods for maximum contact time.'
      ],
      hi: [
        'अच्छी तरह हिलाएं और डोजिंग पंप या सीधे ग्रीस ट्रैप/ड्रेन में डालें।',
        'अधिकतम संपर्क समय के लिए रात या कम फ्लो के समय उपयोग करें।'
      ]
    },
    precautions: {
      en: 'Store away from direct sunlight; do not mix with disinfectants.',
      hi: 'सीधी धूप से दूर रखें; कीटाणुनाशक के साथ न मिलाएं।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-flow-liquid/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/superflow-produc-main.jpg',
    dosingRule: {
      minPerKL: 20,
      maxPerKL: 40,
      unit: 'mL',
      scheduleEn: 'Daily automated or manual dosing at grease trap inlet',
      scheduleHi: 'ग्रीस ट्रैप इनलेट पर दैनिक डोजिंग',
      notesEn: '20–40 mL per KL of sump/grease trap volume.',
      notesHi: 'प्रति KL संप/ग्रीस ट्रैप वॉल्यूम में 20–40 mL।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-super-nutrients',
    name: 'Super Nutrients',
    category: 'Bio-Nutrient & Urea/DAP Replacement',
    composition: {
      en: 'Balanced macro- and micro-nutrient formulation engineered to replace raw Urea and DAP in biological ETPs/STPs.',
      hi: 'जैविक ETP/STP में कच्चे यूरिया और DAP की जगह लेने वाला संतुलित मैक्रो और माइक्रो न्यूट्रिएंट।'
    },
    whatItDoes: {
      en: 'Corrects C:N:P nutrient deficiency in nutrient-starved industrial effluents without causing ammonia spikes or slime bulking.',
      hi: 'पोषक तत्वों की कमी वाले औद्योगिक ETP में अमोनिया बढ़ाए बिना C:N:P संतुलन ठीक करता है।'
    },
    applicationAreas: ['industrial_etp', 'commercial_stp'],
    usageSteps: {
      en: [
        'Dissolve in water and feed continuously or in split doses into the equalization/aeration inlet.',
        'Monitor outlet NH3-N and PO4-P to fine-tune dosing.'
      ],
      hi: [
        'पानी में घोलकर इक्वलाइजेशन या एरेशन इनलेट में लगातार या विभाजित मात्रा में डालें।',
        'डोजिंग समायोजित करने के लिए आउटलेट NH3-N और PO4-P की निगरानी करें।'
      ]
    },
    precautions: {
      en: 'Avoid over-dosing beyond biological BOD requirement.',
      hi: 'जैविक BOD आवश्यकता से अधिक मात्रा न डालें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-nutrients/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/super-Nutrient.jpg',
    dosingRule: {
      minPerKL: 10,
      maxPerKL: 25,
      unit: 'g',
      scheduleEn: 'Daily proportional to influent BOD load',
      scheduleHi: 'इनलेट BOD लोड के अनुसार दैनिक डोजिंग',
      notesEn: '10–25 g per KL of aeration volume depending on nutrient deficit.',
      notesHi: 'पोषक कमी के अनुसार प्रति KL 10–25 ग्राम।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-super-nano-nitrogen',
    name: 'Super Nano Nitrogen',
    category: 'Liquid Urea/DAP Replacement',
    composition: {
      en: 'Bio-available liquid nitrogen supplement formulated for rapid microbial uptake in low-nitrogen ETPs.',
      hi: 'कम नाइट्रोजन वाले ETP में बैक्टीरिया द्वारा तेजी से अवशोषित होने वाला लिक्विड नाइट्रोजन सप्लीमेंट।'
    },
    whatItDoes: {
      en: 'Replaces conventional urea dosing cleanly, preventing excess free ammonia carryover in treated effluent.',
      hi: 'पारंपरिक यूरिया की जगह लेता है और ट्रीटेड पानी में अतिरिक्त अमोनिया को बढ़ने से रोकता है।'
    },
    applicationAreas: ['industrial_etp', 'commercial_stp'],
    usageSteps: {
      en: [
        'Dilute with clean water or dose directly into the aeration tank inlet.',
        'Maintain DO >= 2.0 mg/L for optimal biomass growth.'
      ],
      hi: [
        'साफ पानी में घोलें या सीधे एरेशन टैंक इनलेट में डालें।',
        'बेहतर बायोमास वृद्धि के लिए DO >= 2.0 mg/L बनाए रखें।'
      ]
    },
    precautions: {
      en: 'Store in a cool, shaded area with cap tightly closed.',
      hi: 'ठंडी, छायादार जगह पर ढक्कन कसकर बंद करके रखें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-nano-nitrogen/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2026/02/super-nito-nitrogen-product.jpg',
    dosingRule: {
      minPerKL: 15,
      maxPerKL: 35,
      unit: 'mL',
      scheduleEn: 'Daily split dosing with influent feed',
      scheduleHi: 'इनलेट फीड के साथ दैनिक डोजिंग',
      notesEn: '15–35 mL per KL based on C:N ratio.',
      notesHi: 'C:N अनुपात के अनुसार प्रति KL 15–35 mL।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-super-floc-cationic',
    name: 'Super Floc Cationic',
    category: 'Cationic Sludge Dewatering Flocculant',
    composition: {
      en: 'High-molecular-weight cationic polyelectrolyte designed for biological sludge dewatering and clarification.',
      hi: 'जैविक स्लज डीवाटरिंग और क्लेरिफिकेशन के लिए उच्च आणविक भार वाला कैटायनिक पॉलीइलेक्ट्रोलाइट।'
    },
    whatItDoes: {
      en: 'Accelerates floc formation in filter presses, centrifuges, and secondary clarifiers for dry sludge cake.',
      hi: 'फिल्टर प्रेस, सेंट्रीफ्यूज और क्लेरिफायर में फ्लॉक निर्माण तेज करता है जिससे सूखा स्लज केक मिलता है।'
    },
    applicationAreas: ['domestic_stp', 'commercial_stp', 'industrial_etp'],
    usageSteps: {
      en: [
        'Prepare a 0.1–0.2% stock solution in clean water with gentle mixing for 45 minutes.',
        'Confirm optimal dose via jar test before feeding into dewatering unit.'
      ],
      hi: [
        'साफ पानी में 0.1–0.2% घोल बनाकर 45 मिनट तक हल्के से मिलाएं।',
        'डीवाटरिंग यूनिट में डालने से पहले जार टेस्ट से सही मात्रा जांचें।'
      ]
    },
    precautions: {
      en: 'Clean spills immediately as polymer solutions become slippery when wet.',
      hi: 'फैलने पर तुरंत साफ करें क्योंकि पॉलीमर का घोल फिसलन भरा होता है।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-floc-cationic/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/Super-Floc.jpg',
    dosingRule: {
      minPerKL: 2,
      maxPerKL: 6,
      unit: 'g',
      scheduleEn: 'Continuous inline dosing during dewatering / clarification',
      scheduleHi: 'डीवाटरिंग / क्लेरिफिकेशन के दौरान निरंतर डोजिंग',
      notesEn: '2–6 g per KL (verify via jar test).',
      notesHi: 'प्रति KL 2–6 ग्राम (जार टेस्ट से पुष्टि करें)।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-super-floc-anionic',
    name: 'Super Floc Anionic',
    category: 'Anionic Clarification Flocculant',
    composition: {
      en: 'High-purity anionic polyelectrolyte for rapid settling of inorganic & physico-chemical suspended solids.',
      hi: 'अकार्बनिक और रासायनिक सस्पेंडेड सॉलिड्स को तेजी से बैठाने के लिए एनियोनिक पॉलीइलेक्ट्रोलाइट।'
    },
    whatItDoes: {
      en: 'Improves TSS removal and turbidity in primary clarifiers, tube settlers, and ETP physico-chemical stages.',
      hi: 'प्राइमरी क्लेरिफायर, ट्यूब सेटलर और ETP में TSS और गंदलापन तेजी से कम करता है।'
    },
    applicationAreas: ['industrial_etp', 'commercial_stp'],
    usageSteps: {
      en: [
        'Dissolve at 0.1% concentration using slow-speed agitation until completely hydrated.',
        'Dose downstream of coagulant flash-mix in the flocculation zone.'
      ],
      hi: [
        'धीमी गति से मिलाते हुए 0.1% घोल तैयार करें।',
        'फ्लॉक्यूलेशन जोन में कोएगुलेंट के बाद डालें।'
      ]
    },
    precautions: {
      en: 'Do not use high-shear centrifugal pumps for dosing prepared polymer solution.',
      hi: 'तैयार पॉलीमर घोल के लिए हाई-शियर पंप का उपयोग न करें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-floc/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/Super-Floc.jpg',
    dosingRule: {
      minPerKL: 2,
      maxPerKL: 5,
      unit: 'g',
      scheduleEn: 'Continuous inline dosing in flocculator',
      scheduleHi: 'फ्लॉक्यूलेटर में निरंतर डोजिंग',
      notesEn: '2–5 g per KL (verify via jar test).',
      notesHi: 'प्रति KL 2–5 ग्राम (जार टेस्ट से पुष्टि करें)।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-super-ch4',
    name: 'Super CH4',
    category: 'Anaerobic Digester & Biogas Booster',
    composition: {
      en: 'Specialized methanogenic and hydrolytic anaerobic bacterial consortium for UASB, anaerobic digesters, and septic tanks.',
      hi: 'UASB, एनारोबिक डाइजेस्टर और सेप्टिक टैंक के लिए विशेष मीथेनोजेनिक एनारोबिक बैक्टीरिया कंसोर्टियम।'
    },
    whatItDoes: {
      en: 'Accelerates anaerobic COD reduction, boosts biogas (CH4) yield, and reduces sludge volume in anaerobic reactors.',
      hi: 'एनारोबिक रिएक्टर में COD कम करता है, बायोगैस (CH4) उत्पादन बढ़ाता है और स्लज की मात्रा घटाता है।'
    },
    applicationAreas: ['industrial_etp', 'domestic_stp'],
    usageSteps: {
      en: [
        'Mix in oxygen-free water and feed directly into the anaerobic reactor or septic inlet.',
        'Maintain anaerobic pH between 6.8 and 7.5 and avoid oxygen ingress.'
      ],
      hi: [
        'बिना हवा वाले पानी में मिलाकर सीधे एनारोबिक रिएक्टर या सेप्टिक इनलेट में डालें।',
        'pH 6.8–7.5 के बीच बनाए रखें और ऑक्सीजन प्रवेश रोकें।'
      ]
    },
    precautions: {
      en: 'Do not aerate the prepared Super CH4 slurry.',
      hi: 'तैयार Super CH4 घोल में हवा (Aeration) न दें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/super-ch4/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/Super-Ch4.jpeg',
    dosingRule: {
      minPerKL: 15,
      maxPerKL: 30,
      unit: 'g',
      scheduleEn: 'Initial seeding Days 1–3, then weekly maintenance',
      scheduleHi: 'दिन 1–3 प्रारंभिक सीडिंग, फिर साप्ताहिक मेंटेनेंस',
      notesEn: '15–30 g per KL of anaerobic digester volume.',
      notesHi: 'एनारोबिक डाइजेस्टर वॉल्यूम के प्रति KL में 15–30 ग्राम।'
    },
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prod-bio-drainx',
    name: 'Bio Drainx',
    category: 'Drain Line & FOG Bio-Cleaner',
    composition: {
      en: 'Bio-enzymatic drain and trap maintenance blend targeting kitchen grease, starch, and organic scum.',
      hi: 'किचन ग्रीस, स्टार्च और जैविक कचरे को साफ करने वाला बायो-एंजाइम ड्रेन मिश्रण।'
    },
    whatItDoes: {
      en: 'Keeps hotel, hospital, and residential drain lines free-flowing and prevents grease-trap overflow into STPs.',
      hi: 'होटल, अस्पताल और सोसायटी की ड्रेन लाइन को साफ रखता है और STP में ग्रीस ओवरफ्लो रोकता है।'
    },
    applicationAreas: ['commercial_stp', 'domestic_stp', 'grey_water'],
    usageSteps: {
      en: [
        'Pour directly into floor drains, sink traps, or grease interceptors at end of kitchen shift.',
        'Flush gently with a small volume of lukewarm water.'
      ],
      hi: [
        'किचन शिफ्ट के अंत में सीधे फ्लोर ड्रेन, सिंक ट्रैप या ग्रीस इंटरसेप्टर में डालें।',
        'हल्के गुनगुने पानी से धीरे-धीरे फ्लश करें।'
      ]
    },
    precautions: {
      en: 'Avoid simultaneous use with bleach or acid drain openers.',
      hi: 'ब्लीच या एसिड ड्रेन क्लीनर के साथ एक साथ उपयोग न करें।'
    },
    datasheetUrl: 'https://www.superweld.in/product/bio-drain/',
    imageUrl: 'https://www.superweld.in/wp-content/uploads/2023/02/bio-drainx.jpg',
    dosingRule: {
      minPerKL: 15,
      maxPerKL: 30,
      unit: 'mL',
      scheduleEn: 'Daily or alternate-day drain & grease trap dosing',
      scheduleHi: 'दैनिक या एक दिन छोड़कर ड्रेन और ग्रीस ट्रैप डोजिंग',
      notesEn: '15–30 mL per KL of trap/sump volume.',
      notesHi: 'प्रति KL ट्रैप/संप वॉल्यूम में 15–30 mL।'
    },
    published: true,
    updatedAt: SEED_DATE
  }
];

export const SEED_PROBLEMS: ProblemItem[] = [
  {
    id: 'prob-rotten-egg-smell',
    slug: 'rotten-egg-smell',
    name: { en: 'Rotten-egg smell (H2S odor)', hi: 'सड़े अंडे जैसी बदबू (H2S)' },
    description: {
      en: 'Pungent sulfur or rotten-egg odor coming from equalization, aeration, or sludge holding tanks.',
      hi: 'इक्वलाइजेशन, एरेशन या स्लज टैंक से तीखी गंधक या सड़े अंडे जैसी बदबू आना।'
    },
    likelyCauses: {
      en: [
        'Low Dissolved Oxygen (< 1.5 mg/L) causing anaerobic septic zones',
        'Sulfate-reducing bacteria (SRB) thriving in dead corners or choked diffusers',
        'Stagnant sludge accumulation in equalization tank or clarifier bottom'
      ],
      hi: [
        'कम घुलित ऑक्सीजन (DO < 1.5 mg/L) जिससे एनेरोबिक/सड़न की स्थिति बनती है',
        'बंद डिफ्यूजर या कोनों में सल्फेट-रिड्यूसिंग बैक्टीरिया का बढ़ना',
        'इक्वलाइजेशन टैंक या क्लेरिफायर के तल में स्लज का जमा होना'
      ]
    },
    whyItHappens: {
      en: 'When aerobic bacteria run out of dissolved oxygen, anaerobic microbes switch to sulfate for respiration and release Hydrogen Sulfide (H2S) gas—smelling like rotten eggs and corroding concrete and metal.',
      hi: 'जब एरोबिक बैक्टीरिया को पर्याप्त ऑक्सीजन नहीं मिलती, तो एनेरोबिक बैक्टीरिया सल्फेट का उपयोग करने लगते हैं और हाइड्रोजन सल्फाइड (H2S) गैस छोड़ते हैं—जिससे सड़े अंडे जैसी बदबू आती है।'
    },
    checksToday: {
      en: [
        'Measure Dissolved Oxygen (DO) in all four corners of the aeration tank.',
        'Inspect blower pressure, air header leaks, and submerged diffuser bubbling uniformity.',
        'Check equalization tank mixing and pump out old septic sludge pockets.'
      ],
      hi: [
        'एरेशन टैंक के चारों कोनों में घुलित ऑक्सीजन (DO) मापें।',
        'ब्लोअर प्रेशर, पाइप लीकेज और डिफ्यूजर के बुलबुलों की एकरूपता जांचें।',
        'इक्वलाइजेशन टैंक की मिक्सिंग जांचें और जमा पुराना स्लज बाहर निकालें।'
      ]
    },
    keywords: ['smell', 'odor', 'odour', 'rotten', 'egg', 'h2s', 'badbu', 'gandh', 'stink', 'septic', 'बदबू', 'अंडे'],
    imageUrl: '/src/assets/images/comic_rotten_egg_smell_1795850511676.jpg',
    mappedProducts: [
      {
        productId: 'prod-bioclean-stp',
        priority: 1,
        rationale: {
          en: 'Outcompetes odor-causing sulfate reducers and digests septic organics rapidly.',
          hi: 'बदबू फैलाने वाले बैक्टीरिया को पछाड़ता है और सड़े कार्बनिक पदार्थों को तेजी से पचाता है।'
        }
      },
      {
        productId: 'prod-bioboost-etp',
        priority: 2,
        rationale: {
          en: 'Recommended for high-strength industrial ETPs with sulfur or chemical odor.',
          hi: 'हाई-स्ट्रेंथ औद्योगिक ETP में रासायनिक या सल्फर बदबू के लिए उपयुक्त।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-white-foam',
    slug: 'white-foam',
    name: { en: 'Billowing white foam', hi: 'सफेद उफनता हुआ झाग' },
    description: {
      en: 'Crisp white or light frothy foam building up rapidly on top of the aeration tank.',
      hi: 'एरेशन टैंक की सतह पर तेजी से बनने वाला सफेद या हल्का झाग।'
    },
    likelyCauses: {
      en: [
        'Young sludge / low MLSS (< 1,200 mg/L) during start-up or after washout',
        'High detergent, soap, or surfactant load from laundry/kitchen/process wash',
        'High F/M (Food-to-Microorganism) ratio outpacing available biomass'
      ],
      hi: [
        'कम MLSS (< 1,200 mg/L) या नया स्लज (स्टार्ट-अप या वॉशआउट के बाद)',
        'लॉन्ड्री, किचन या धुलाई से अधिक डिटर्जेंट और सर्फेक्टेंट लोड आना',
        'उपलब्ध बैक्टीरिया की तुलना में भोजन (F/M अनुपात) बहुत अधिक होना'
      ]
    },
    whyItHappens: {
      en: 'When there are too few active bacteria for the incoming organic or detergent load, surfactants lower water surface tension and trap aeration air into tall white foam pillows.',
      hi: 'जब आने वाले लोड और डिटर्जेंट की तुलना में बैक्टीरिया कम होते हैं, तो पानी की सतह का तनाव घट जाता है और हवा के बुलबुले सफेद झाग बनकर ऊपर तैरने लगते हैं।'
    },
    checksToday: {
      en: [
        'Measure MLSS and SV30 to verify whether biomass concentration has dropped.',
        'Reduce sludge wasting (WAS) immediately so biomass can rebuild.',
        'Check housekeeping/laundry chemical usage for sudden surfactant spikes.'
      ],
      hi: [
        'MLSS और SV30 जांचें कि क्या बायोमास की मात्रा कम हो गई है।',
        'स्लज वेस्टेज (WAS) तुरंत कम करें ताकि बायोमास बढ़ सके।',
        'हाउसकीपिंग या लॉन्ड्री से अचानक बढ़े डिटर्जेंट की जांच करें।'
      ]
    },
    keywords: ['white foam', 'froth', 'detergent', 'soap', 'bubbles', 'jhaag', 'safed', 'झाग', 'सफेद'],
    imageUrl: '/src/assets/images/comic_foam_trouble_1795850512467.jpg',
    mappedProducts: [
      {
        productId: 'prod-startup-pro',
        priority: 1,
        rationale: {
          en: 'Rapidly rebuilds missing MLSS biomass to restore balanced F/M ratio.',
          hi: 'F/M अनुपात को संतुलित करने के लिए कम हुए MLSS बायोमास को तेजी से बढ़ाता है।'
        }
      },
      {
        productId: 'prod-bioclean-stp',
        priority: 2,
        rationale: {
          en: 'Degrades residual organics and stabilizes foaming in active STPs.',
          hi: 'बचे हुए कार्बनिक पदार्थों को पचाता है और STP में झाग को नियंत्रित करता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-brown-greasy-foam',
    slug: 'brown-greasy-foam',
    name: { en: 'Thick brown greasy foam', hi: 'गाढ़ा भूरा चिपचिपा झाग' },
    description: {
      en: 'Persistent, viscous dark-brown or tan scum/foam accumulating across aeration and clarifier bays.',
      hi: 'एरेशन और क्लेरिफायर में जमा होने वाला जिद्दी, गाढ़ा भूरा या चिपचिपा झाग।'
    },
    likelyCauses: {
      en: [
        'Filamentous Nocardia / Microthrix growth fed by oil, fats, and grease (FOG)',
        'Old sludge age (high SRT / excessive MLSS > 5,000 mg/L)',
        'Bypassed or uncleaned oil & grease trap upstream'
      ],
      hi: [
        'तेल और ग्रीस (FOG) पर पनपने वाले फिलामेंटस नोकार्डिया बैक्टीरिया',
        'बहुत पुराना स्लज (अधिक SRT या MLSS > 5,000 mg/L)',
        'इनलेट पर ऑयल-ग्रीस ट्रैप का जाम या बाईपास होना'
      ]
    },
    whyItHappens: {
      en: 'Hydrophobic filamentous bacteria attach to microscopic grease droplets and trap air bubbles, creating a sticky brown chocolate-mousse foam that refuses to collapse on its own.',
      hi: 'तैलीय पदार्थों को पसंद करने वाले रेशेदार बैक्टीरिया ग्रीस की बूंदों और हवा से चिपक जाते हैं, जिससे भूरा मूस जैसा गाढ़ा झाग बनता है जो आसानी से नहीं बैठता।'
    },
    checksToday: {
      en: [
        'Clean the upstream oil & grease trap and skim surface scum physically.',
        'Check MLSS and sludge wasting schedule—waste old sludge if MLSS > 4,500 mg/L.',
        'Check DO levels (keep >= 2.0 mg/L) to discourage low-DO filaments.'
      ],
      hi: [
        'इनलेट का ऑयल-ग्रीस ट्रैप साफ करें और सतह का झाग निकालें।',
        'MLSS जांचें—यदि 4,500 mg/L से अधिक हो तो पुराना स्लज बाहर निकालें।',
        'DO >= 2.0 mg/L बनाए रखें।'
      ]
    },
    keywords: ['brown foam', 'greasy foam', 'scum', 'nocardia', 'sticky foam', 'bhura jhaag', 'भूरा झाग', 'चिपचिपा'],
    imageUrl: '/src/assets/images/comic_foam_trouble_1795850512467.jpg',
    mappedProducts: [
      {
        productId: 'prod-lipoclear',
        priority: 1,
        rationale: {
          en: 'Breaks down the lipid/grease food source fueling filamentous brown foam.',
          hi: 'भूरे झाग को बढ़ाने वाले तेल और ग्रीस को सीधे तोड़कर खत्म करता है।'
        }
      },
      {
        productId: 'prod-flocsettle',
        priority: 2,
        rationale: {
          en: 'Helps compact dispersed biomass and improve settling after scum skimming.',
          hi: 'झाग हटाने के बाद बायोमास को एक साथ बांधने और सेटलिंग सुधारने में मदद करता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-sludge-not-settling',
    slug: 'sludge-not-settling',
    name: { en: 'Sludge not settling / High SV30', hi: 'स्लज नीचे नहीं बैठना (High SV30)' },
    description: {
      en: 'Sludge stays suspended in the SV30 cylinder (> 450 mL/L) or washes out as turbid effluent.',
      hi: 'SV30 जार में स्लज नीचे नहीं बैठता (> 450 mL/L) और आउटलेट पानी गंदा बाहर जाता है।'
    },
    likelyCauses: {
      en: [
        'Filamentous bulking from low DO or nutrient (N/P) imbalance',
        'Pin-floc dispersion due to over-aeration or toxic shock',
        'Low EPS (extracellular polymeric substances) binding weak flocs'
      ],
      hi: [
        'कम DO या पोषक तत्वों (N/P) की कमी से फिलामेंटस बल्किंग',
        'अधिक हवा (Over-aeration) या केमिकल शॉक से बारीक पिन-फ्लॉक बनना',
        'फ्लॉक को बांधने वाले प्राकृतिक EPS की कमी'
      ]
    },
    whyItHappens: {
      en: 'Healthy bacteria secrete sticky natural polymers (EPS) that clump cells into heavy flocs that sink quickly in the clarifier. Stress, low DO, or nutrient imbalance breaks those flocs apart.',
      hi: 'स्वस्थ बैक्टीरिया चिपचिपा पदार्थ (EPS) बनाते हैं जिससे कण भारी होकर नीचे बैठ जाते हैं। तनाव, कम DO या पोषक कमी से यह फ्लॉक टूट जाता है।'
    },
    checksToday: {
      en: [
        'Run a 30-minute settling test (SV30) and record sludge blanket level at 5, 15, and 30 minutes.',
        'Check DO and pH in the aeration tank.',
        'Inspect Return Activated Sludge (RAS) pump flow so sludge does not stay under-returned.'
      ],
      hi: [
        '30 मिनट का SV30 सेटलिंग टेस्ट करें और 5, 15, 30 मिनट पर स्तर नोट करें।',
        'एरेशन टैंक में DO और pH की जांच करें।',
        'RAS (रिटर्न स्लज) पंप के प्रवाह की जांच करें।'
      ]
    },
    keywords: ['settling', 'sv30', 'svi', 'bulking', 'turbid', 'pin floc', 'carryover', 'baith', 'नहीं बैठना'],
    imageUrl: '/src/assets/images/comic_sludge_settling_1795850513184.jpg',
    mappedProducts: [
      {
        productId: 'prod-flocsettle',
        priority: 1,
        rationale: {
          en: 'Restores dense floc structure and accelerates clarifier settling.',
          hi: 'मजबूत फ्लॉक बनाता है और क्लेरिफायर में स्लज सेटलिंग को तेज करता है।'
        }
      },
      {
        productId: 'prod-bioclean-stp',
        priority: 2,
        rationale: {
          en: 'Re-establishes healthy floc-forming bacteria over filamentous competitors.',
          hi: 'रेशेदार बैक्टीरिया की जगह स्वस्थ फ्लॉक-फॉर्मिंग बैक्टीरिया को बढ़ाता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-black-tank-water',
    slug: 'black-tank-water',
    name: { en: 'Black or dark grey tank water', hi: 'टैंक का पानी काला या गहरा स्लेटी होना' },
    description: {
      en: 'Aeration mixed liquor turns dark grey or black instead of healthy chocolate-brown.',
      hi: 'एरेशन टैंक का पानी स्वस्थ भूरे रंग की जगह काला या गहरा स्लेटी दिखना।'
    },
    likelyCauses: {
      en: [
        'Severe oxygen starvation (DO < 1.0 mg/L) or blower/diffuser failure',
        'Septic influent or sulfide precipitation with iron/metals',
        'Dead biomass accumulating in aeration corners'
      ],
      hi: [
        'गंभीर ऑक्सीजन की कमी (DO < 1.0 mg/L) या ब्लोअर/डिफ्यूजर खराबी',
        'सड़ा हुआ इनलेट पानी या सल्फाइड का आयरन/धातु से मिलना',
        'एरेशन टैंक के कोनों में मृत बायोमास का जमाव'
      ]
    },
    whyItHappens: {
      en: 'Healthy activated sludge is warm chocolate-brown because oxygen-breathing microbes thrive. When aeration fails, anaerobic decay forms dark iron-sulfide precipitates, turning the basin black.',
      hi: 'स्वस्थ स्लज ऑक्सीजन की मौजूदगी में चॉकलेट-भूरा रहता है। ऑक्सीजन बंद होते ही सल्फाइड धातुओं से मिलकर काला रंग बनाती है और बैक्टीरिया मरने लगते हैं।'
    },
    checksToday: {
      en: [
        'Check blowers, VFD frequency, belts, and diffuser air distribution immediately.',
        'Measure DO—target at least 2.0 mg/L throughout the basin.',
        'Verify if high-COD shock or septic tanker load entered the plant.'
      ],
      hi: [
        'ब्लोअर, VFD, बेल्ट और डिफ्यूजर एयर फ्लो की तुरंत जांच करें।',
        'DO मापें—टैंक में कम से कम 2.0 mg/L ऑक्सीजन सुनिश्चित करें।',
        'जांचें कि क्या कोई हाई-COD या सेप्टिक टैंकर लोड अंदर आया है।'
      ]
    },
    keywords: ['black', 'dark', 'grey', 'septic', 'kala', 'kaala', 'काला', 'स्लेटी'],
    imageUrl: '/src/assets/images/comic_rotten_egg_smell_1795850511676.jpg',
    mappedProducts: [
      {
        productId: 'prod-bioclean-stp',
        priority: 1,
        rationale: {
          en: 'Re-seeds aerobic bacteria once aeration is restored to bring back brown floc.',
          hi: 'हवा बहाल होते ही एरोबिक बैक्टीरिया को पुनर्जीवित कर भूरा फ्लॉक वापस लाता है।'
        }
      },
      {
        productId: 'prod-toxshield',
        priority: 2,
        rationale: {
          en: 'Binds anaerobic toxins/sulfides during severe septic blackening.',
          hi: 'गंभीर कालापन और सल्फाइड विषाक्तता के दौरान विषैले तत्वों को सोखता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-high-ammonia',
    slug: 'high-ammonia',
    name: { en: 'High Ammonia-N in outlet', hi: 'आउटलेट में हाई अमोनिया-N' },
    description: {
      en: 'Outlet Ammoniacal Nitrogen exceeds discharge limits (> 5 mg/L) even when BOD looks acceptable.',
      hi: 'BOD ठीक दिखने पर भी आउटलेट में अमोनिया-N मानक (> 5 mg/L) से अधिक रहना।'
    },
    likelyCauses: {
      en: [
        'Insufficient DO (< 2.0 mg/L) inhibiting slow-growing nitrifying bacteria',
        'Low alkalinity (< 80 mg/L) or pH dropping below 6.8 during nitrification',
        'Excessive sludge wasting washing out Nitrosomonas and Nitrobacter'
      ],
      hi: [
        'कम DO (< 2.0 mg/L) जिससे धीमे बढ़ने वाले नाइट्रिफाइंग बैक्टीरिया रुक जाते हैं',
        'कम क्षारीयता (Alkalinity < 80 mg/L) या pH का 6.8 से नीचे गिरना',
        'अधिक स्लज निकालने से नाइट्रिफायर्स का बाहर बह जाना'
      ]
    },
    whyItHappens: {
      en: 'Removing ammonia requires specialized autotrophic bacteria that grow 10x slower than BOD-eating microbes and need higher oxygen (DO >= 2.5 mg/L) plus carbonate alkalinity.',
      hi: 'अमोनिया हटाने वाले बैक्टीरिया सामान्य बैक्टीरिया से 10 गुना धीमे बढ़ते हैं और उन्हें अधिक ऑक्सीजन (DO >= 2.5 mg/L) व क्षारीयता चाहिए।'
    },
    checksToday: {
      en: [
        'Check DO (raise toward 2.5–3.0 mg/L) and pH (maintain 7.2–7.8).',
        'Test inlet & outlet NH3-N and alkalinity.',
        'Pause aggressive sludge wasting for 5–7 days to increase sludge age (SRT).'
      ],
      hi: [
        'DO (2.5–3.0 mg/L की ओर बढ़ाएं) और pH (7.2–7.8) जांचें।',
        'इनलेट और आउटलेट NH3-N तथा क्षारीयता टेस्ट करें।',
        'स्लज आयु बढ़ाने के लिए 5–7 दिन स्लज वेस्टेज कम करें।'
      ]
    },
    keywords: ['ammonia', 'nh3', 'nh4', 'tkn', 'nitrogen', 'अमोनिया', 'नाइट्रोजन'],
    mappedProducts: [
      {
        productId: 'prod-nitromax',
        priority: 1,
        rationale: {
          en: 'Direct high-count Nitrosomonas & Nitrobacter culture to restore nitrification.',
          hi: 'नाइट्रिफिकेशन को तुरंत बहाल करने के लिए सीधा नाइट्रोसोमोनास और नाइट्रोबैक्टर कल्चर।'
        }
      },
      {
        productId: 'prod-bioclean-stp',
        priority: 2,
        rationale: {
          en: 'Reduces competing carbonaceous BOD load so nitrifiers can establish.',
          hi: 'कार्बनिक BOD लोड कम करता है ताकि अमोनिया हटाने वाले बैक्टीरिया काम कर सकें।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-high-bod-cod',
    slug: 'high-bod-cod',
    name: { en: 'High BOD / COD in treated water', hi: 'ट्रीटेड पानी में हाई BOD / COD' },
    description: {
      en: 'Final outlet BOD or COD exceeds PCB standards despite continuous plant operation.',
      hi: 'प्लांट लगातार चलने के बावजूद आउटलेट पानी में BOD या COD मानक से ज्यादा आना।'
    },
    likelyCauses: {
      en: [
        'Active MLSS concentration too low or biologically inactive',
        'Hydraulic overload (short retention time) or refractory industrial organics',
        'Nutrient deficiency (lack of Nitrogen or Phosphorus in industrial ETPs)'
      ],
      hi: [
        'सक्रिय MLSS बायोमास की कमी या निष्क्रिय बैक्टीरिया',
        'अधिक फ्लो (कम रिटेंशन समय) या जटिल औद्योगिक केमिकल लोड',
        'औद्योगिक ETP में नाइट्रोजन या फॉस्फोरस पोषक तत्वों की कमी'
      ]
    },
    whyItHappens: {
      en: 'If bacteria lack population density, oxygen, retention time, or trace nutrients, dissolved organics pass straight through the aeration basin untreated.',
      hi: 'यदि टैंक में पर्याप्त सक्रिय बैक्टीरिया, ऑक्सीजन, समय या पोषक तत्व नहीं हैं, तो घुले हुए कार्बनिक पदार्थ बिना पचे आउटलेट में निकल जाते हैं।'
    },
    checksToday: {
      en: [
        'Compare filtered vs. unfiltered outlet COD to check if solids carryover is causing the spike.',
        'Check MLSS, DO, pH, and hydraulic flow rate (KLD).',
        'Verify Urea/DAP nutrient dosing if treating industrial ETP effluent.'
      ],
      hi: [
        'फ़िल्टर किए और बिना फ़िल्टर आउटलेट COD की तुलना करें ताकि पता चले कि गंदगी स्लज बहने से है या घुले लोड से।',
        'MLSS, DO, pH और फ्लो (KLD) जांचें।',
        'औद्योगिक ETP में यूरिया/DAP पोषक डोजिंग की जांच करें।'
      ]
    },
    keywords: ['bod', 'cod', 'discharge', 'pcb', 'norm', 'effluent', 'बीओडी', 'सीओडी'],
    mappedProducts: [
      {
        productId: 'prod-bioboost-etp',
        priority: 1,
        rationale: {
          en: 'High-strength enzymatic & microbial blend engineered for stubborn COD/BOD.',
          hi: 'जिद्दी COD/BOD को कम करने के लिए विशेष एंजाइम और बैक्टीरिया मिश्रण।'
        }
      },
      {
        productId: 'prod-bioclean-stp',
        priority: 2,
        rationale: {
          en: 'Ideal primary BOD/COD digester for domestic and commercial STPs.',
          hi: 'घरेलू और कमर्शियल STP में BOD/COD घटाने के लिए सर्वोत्तम।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-oil-grease',
    slug: 'oil-grease',
    name: { en: 'Oil & grease layer / FOG buildup', hi: 'तेल और ग्रीस की परत (FOG)' },
    description: {
      en: 'Floating oil slicks, solidified fat mats, or kitchen grease coating tanks and diffusers.',
      hi: 'टैंक की सतह पर तैरता तेल, जमी हुई चर्बी या किचन ग्रीस की परत।'
    },
    likelyCauses: {
      en: [
        'Clogged or undersized oil & grease trap in kitchen/canteen or process line',
        'Lack of lipase-producing microbes to break down long-chain fatty acids',
        'Emulsified oils breaking free after pH shifts'
      ],
      hi: [
        'किचन/कैंटीन या प्रोसेस लाइन में ऑयल-ग्रीस ट्रैप का भरा होना',
        'फैटी एसिड तोड़ने वाले लाइपेज बैक्टीरिया की कमी',
        'pH बदलने पर इमल्सीफाइड तेल का सतह पर आ जाना'
      ]
    },
    whyItHappens: {
      en: 'Oil and grease coat microbial flocs like a waterproof film, blocking oxygen transfer into cells and causing both high COD and sticky scum.',
      hi: 'तेल और ग्रीस बैक्टीरिया के चारों ओर परत बना लेते हैं जिससे ऑक्सीजन अंदर नहीं जा पाती और बदबू व हाई COD बढ़ता है।'
    },
    checksToday: {
      en: [
        'Skim floating oil/fat manually from the grease trap and equalization tank.',
        'Check grease trap baffle plates and clean collection sumps.',
        'Confirm temperature and pH in the grease trap before dosing enzymes.'
      ],
      hi: [
        'ग्रीस ट्रैप और इक्वलाइजेशन टैंक से तैरता तेल/चर्बी हाथ से निकालें।',
        'ग्रीस ट्रैप की बैफल प्लेट और कलेक्शन सम्प साफ करें।',
        'एंजाइम डालने से पहले पानी का तापमान और pH जांचें।'
      ]
    },
    keywords: ['oil', 'grease', 'fog', 'fat', 'kitchen', 'slick', 'tel', 'chiknai', 'तेल', 'ग्रीस'],
    mappedProducts: [
      {
        productId: 'prod-lipoclear',
        priority: 1,
        rationale: {
          en: 'Directly cleaves fats, oils, and kitchen grease into water-soluble intermediates.',
          hi: 'तेल, चर्बी और किचन ग्रीस को तोड़कर आसानी से पचने योग्य बनाता है।'
        }
      },
      {
        productId: 'prod-bioboost-etp',
        priority: 2,
        rationale: {
          en: 'Digests emulsified industrial hydrocarbons and elevated COD.',
          hi: 'इमल्सीफाइड इंडस्ट्रियल ऑयल और बढ़े हुए COD को कम करता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-sludge-floating-clarifier',
    slug: 'sludge-floating-clarifier',
    name: { en: 'Sludge floating in clarifier', hi: 'क्लेरिफायर में स्लज का ऊपर तैरना' },
    description: {
      en: 'Large chunks or blankets of sludge rising to the surface of the secondary clarifier with fine bubbles.',
      hi: 'सेकेंडरी क्लेरिफायर की सतह पर स्लज के बड़े टुकड़ों का बुलबुलों के साथ ऊपर तैरना।'
    },
    likelyCauses: {
      en: [
        'Rising sludge denitrification (nitrate turning into N2 gas bubbles inside settled sludge)',
        'Low RAS pumping rate leaving sludge sitting too long at the clarifier bottom',
        'Scraper arm malfunction or septic sludge buildup'
      ],
      hi: [
        'डिनाइट्रिफिकेशन (क्लेरिफायर के तल में नाइट्रेट से N2 गैस के बुलबुले बनना)',
        'कम RAS पंपिंग से स्लज का क्लेरिफायर में ज्यादा देर तक पड़े रहना',
        'स्क्रैपर आर्म में खराबी या स्लज का सड़ना'
      ]
    },
    whyItHappens: {
      en: 'When settled sludge sits too long without oxygen at the clarifier floor, bacteria convert nitrate into nitrogen gas bubbles that attach to sludge clumps and float them like balloons.',
      hi: 'जब क्लेरिफायर के तल में स्लज ज्यादा देर तक पड़ा रहता है, तो बैक्टीरिया नाइट्रेट से नाइट्रोजन गैस बनाते हैं। गैस के बुलबुले स्लज को गुब्बारे की तरह ऊपर ले आते हैं।'
    },
    checksToday: {
      en: [
        'Increase Return Activated Sludge (RAS) pump flow to return sludge faster to aeration.',
        'Verify clarifier scraper rotation and check if sludge hopper is choked.',
        'Check DO at the aeration outlet (should be ~2.0 mg/L entering clarifier).'
      ],
      hi: [
        'RAS पंप का प्रवाह बढ़ाएं ताकि स्लज जल्दी एरेशन टैंक में वापस जाए।',
        'क्लेरिफायर स्क्रैपर की गति जांचें और देखें कि हॉपर जाम तो नहीं है।',
        'एरेशन आउटलेट पर DO (~2.0 mg/L) जांचें।'
      ]
    },
    keywords: ['floating', 'clarifier', 'rising sludge', 'denitrification', 'blanket', 'tair', 'क्लेरिफायर', 'तैरना'],
    imageUrl: '/src/assets/images/comic_sludge_settling_1795850513184.jpg',
    mappedProducts: [
      {
        productId: 'prod-flocsettle',
        priority: 1,
        rationale: {
          en: 'Increases floc density and settling speed to minimize clarifier residence time.',
          hi: 'फ्लॉक का घनत्व और बैठने की गति बढ़ाता है ताकि क्लेरिफायर में स्लज रुके नहीं।'
        }
      },
      {
        productId: 'prod-bioclean-stp',
        priority: 2,
        rationale: {
          en: 'Stabilizes aeration biology and prevents septic gas pockets.',
          hi: 'एरेशन बायोलॉजी को स्थिर करता है और सेप्टिक गैस बनने से रोकता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-shock-toxic-load',
    slug: 'shock-toxic-load',
    name: { en: 'Shock or toxic chemical load', hi: 'केमिकल शॉक या जहरीला लोड' },
    description: {
      en: 'Sudden spike in DO (bacteria stopped breathing), pH swing, or biomass die-off after chemical/bleach/solvent entry.',
      hi: 'अचानक केमिकल, ब्लीच या सॉल्वेंट आने से pH बिगड़ना या बैक्टीरिया का मर जाना।'
    },
    likelyCauses: {
      en: [
        'Slug discharge of bleach, disinfectants, strong acids/alkalis, or solvents',
        'Equalization tank bypassed or insufficient mixing prior to aeration',
        'Sudden high-COD batch dump overwhelming biomass'
      ],
      hi: [
        'ब्लीच, फिनाइल, तेज एसिड/क्षार या सॉल्वेंट का अचानक बहाव',
        'इक्वलाइजेशन टैंक का बाईपास होना या पर्याप्त मिक्सिंग न होना',
        'अचानक भारी इंडस्ट्रियल बैच लोड आ जाना'
      ]
    },
    whyItHappens: {
      en: 'Toxic chemicals rupture microbial cell walls or block respiration enzymes—noticeable when DO suddenly spikes above 5–6 mg/L because dead bacteria are no longer consuming oxygen.',
      hi: 'जहरीले केमिकल बैक्टीरिया की कोशिकाओं को नष्ट कर देते हैं। अक्सर अचानक DO 5–6 mg/L से ऊपर चला जाता है क्योंकि बैक्टीरिया ऑक्सीजन लेना बंद कर देते हैं।'
    },
    checksToday: {
      en: [
        'Check inlet pH, ORP/chlorine, and divert toxic batches to holding tank immediately.',
        'Neutralize aeration tank pH back into 6.8–7.8 before re-seeding microbes.',
        'Inspect clarifier effluent for dead pin-floc washout.'
      ],
      hi: [
        'इनलेट pH और क्लोरीन जांचें तथा जहरीले बैच को तुरंत होल्डिंग टैंक में रोकें।',
        'नए बैक्टीरिया डालने से पहले एरेशन टैंक का pH 6.8–7.8 पर लाएं।',
        'क्लेरिफायर आउटलेट में मृत कणों के बहाव की जांच करें।'
      ]
    },
    keywords: ['shock', 'toxic', 'bleach', 'acid', 'alkali', 'chemical', 'die off', 'zeher', 'शॉक', 'केमिकल'],
    mappedProducts: [
      {
        productId: 'prod-toxshield',
        priority: 1,
        rationale: {
          en: 'Detoxifies residual inhibitors and protects re-seeded microbes.',
          hi: 'बचे हुए जहरीले केमिकल को बांधता है और नए बैक्टीरिया को बचाता है।'
        }
      },
      {
        productId: 'prod-bioboost-etp',
        priority: 2,
        rationale: {
          en: 'Re-establishes robust COD-degrading biomass in industrial ETP recovery.',
          hi: 'औद्योगिक ETP रिकवरी में मजबूत बायोमास को तेजी से वापस लाता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'prob-new-plant-startup',
    slug: 'new-plant-startup',
    name: { en: 'New plant start-up / Commissioning', hi: 'नया प्लांट स्टार्ट-अप / कमीशनिंग' },
    description: {
      en: 'Commissioning a newly built STP/ETP or restarting after complete tank cleaning/shutdown.',
      hi: 'नए बने STP/ETP को चालू करना या पूरी सफाई के बाद दोबारा शुरू करना।'
    },
    likelyCauses: {
      en: [
        'Zero or negligible MLSS biomass (< 500 mg/L) in aeration tank',
        'Unseeded MBBR media or bare MBR/ASP basin needing rapid biofilm growth',
        'Avoidance of messy septic cow-dung or unknown tanker sludge seeding'
      ],
      hi: [
        'एरेशन टैंक में MLSS बायोमास की कमी (< 500 mg/L)',
        'नया MBBR मीडिया या खाली ASP टैंक जिसमें बायोफिल्म विकसित करना हो',
        'गंदे गोबर या अनजान टैंकर स्लज से बचने की आवश्यकता'
      ]
    },
    whyItHappens: {
      en: 'Natural bacteria take 4–6 weeks to colonize a fresh tank on their own. Using targeted bio-culture establishes clean, odor-free treatment performance in 7–10 days.',
      hi: 'नए टैंक में प्राकृतिक बैक्टीरिया विकसित होने में 4–6 सप्ताह लगते हैं। सही स्टार्टर कल्चर से 7–10 दिनों में बिना बदबू के ट्रीटमेंट शुरू हो जाता है।'
    },
    checksToday: {
      en: [
        'Flush construction debris and ensure zero residual chlorine from hydro-testing.',
        'Verify blower operation and maintain DO >= 2.0 mg/L continuously.',
        'Keep RAS running and avoid sludge wasting for the first 2 weeks.'
      ],
      hi: [
        'निर्माण मलबा साफ करें और हाइड्रो-टेस्टिंग की बची क्लोरीन हटाएं।',
        'ब्लोअर चालू रखें और लगातार DO >= 2.0 mg/L बनाए रखें।',
        'RAS चालू रखें और पहले 2 सप्ताह स्लज बाहर न निकालें।'
      ]
    },
    keywords: ['startup', 'start-up', 'commissioning', 'new plant', 'restart', 'naya plant', 'नया प्लांट', 'स्टार्टअप'],
    mappedProducts: [
      {
        productId: 'prod-startup-pro',
        priority: 1,
        rationale: {
          en: 'Complete commissioning seed consortium for rapid MLSS & biofilm development.',
          hi: 'तेजी से MLSS और बायोफिल्म बनाने के लिए पूर्ण स्टार्ट-अप कल्चर।'
        }
      },
      {
        productId: 'prod-nitromax',
        priority: 2,
        rationale: {
          en: 'Add from Week 2 if strict ammonia limits apply during commissioning.',
          hi: 'कमीशनिंग में अमोनिया मानक लागू होने पर दूसरे सप्ताह से जोड़ें।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  }
];

export const SEED_COMICS: ComicStrip[] = [
  {
    id: 'comic-01',
    episodeNumber: 1,
    title: {
      en: 'The Case of the Rotten-Egg Smell',
      hi: 'सड़े अंडे जैसी बदबू का रहस्य'
    },
    topicTag: {
      en: 'Aeration & H2S Control',
      hi: 'एरेशन और बदबू नियंत्रण'
    },
    imageUrl: '/src/assets/images/comic_rotten_egg_smell_1795850511676.jpg',
    summary: {
      en: 'JalGuru follows a rotten-egg smell to a dark aeration basin and uses the oxygen reading to decide what the operator should check first.',
      hi: 'जलगुरु सड़े अंडे जैसी बदबू की जाँच करते हुए काले पड़े एरेशन टैंक तक पहुँचते हैं। ऑक्सीजन की रीडिंग से वे तय करते हैं कि पहले क्या जाँचना है।'
    },
    panels: [
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'The operator tells me the residents noticed a rotten-egg smell overnight. The aeration basin has turned black, too. Let’s start with the oxygen reading.',
          hi: 'ऑपरेटर बताते हैं कि रात से सड़े अंडे जैसी बदबू आ रही है। एरेशन टैंक का पानी भी काला पड़ गया है। चलिए, पहले ऑक्सीजन की रीडिंग देखते हैं।'
        },
        tip: {
          en: 'Clue: Black mixed liquor + H2S odor',
          hi: 'संकेत: काला पानी + H2S बदबू'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Look at your oxygen gauge—DO dropped to 0.7 mg/L! Choked diffusers starved the good bacteria so anaerobic sulfur microbes took over.',
          hi: 'ऑक्सीजन मीटर देखो—DO 0.7 mg/L पर गिर गया है! डिफ्यूजर चोक होने से अच्छे बैक्टीरिया भूखे रह गए और सल्फर बैक्टीरिया बढ़ गए।'
        },
        tip: {
          en: 'Root Cause: Severe oxygen starvation',
          hi: 'मुख्य कारण: गंभीर ऑक्सीजन की कमी'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Do not pour microbes into a zero-air tank first. Flush diffuser headers, clean the blowers, and lift DO above 2.0 mg/L across all corners.',
          hi: 'बिना हवा वाले टैंक में सीधे कल्चर न डालें। पहले डिफ्यूजर और ब्लोअर साफ कर चारों कोनों में DO >= 2.0 mg/L लाएं।'
        },
        tip: {
          en: 'Target DO: >= 2.0 mg/L · pH 6.8–8.0',
          hi: 'लक्ष्य DO: >= 2.0 mg/L · pH 6.8–8.0'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Pre-soak Superweld BioClean-STP (10–20 g/KL) and dose across the aeration head. Within 48 hours odor clears and brown floc returns!',
          hi: 'Superweld BioClean-STP (10–20 ग्राम/KL) को घोलकर टैंक में डालें। 48 घंटे में बदबू खत्म होकर भूरा फ्लॉक लौट आता है!'
        },
        tip: {
          en: 'Result: Odor cleared in 48–72 hrs',
          hi: 'परिणाम: 48–72 घंटे में बदबू खत्म'
        }
      }
    ],
    relatedProblemId: 'prob-rotten-egg-smell',
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'comic-02',
    episodeNumber: 2,
    title: {
      en: 'White Foam vs. Brown Greasy Foam',
      hi: 'सफेद झाग बनाम भूरा चिपचिपा झाग'
    },
    topicTag: {
      en: 'Foam & Grease Science',
      hi: 'झाग और ग्रीस विज्ञान'
    },
    imageUrl: '/src/assets/images/comic_foam_trouble_1795850512467.jpg',
    summary: {
      en: 'When foam spills onto a walkway, JalGuru examines its color and texture to distinguish low biomass from a grease problem.',
      hi: 'रास्ते पर झाग फैलने पर जलगुरु उसका रंग और बनावट देखकर समझते हैं कि वजह कम बायोमास है या तेल और ग्रीस।'
    },
    panels: [
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Foam is spilling onto the walkway. The engineer reaches for antifoam, so I ask them to pause and compare the color and texture with me.',
          hi: 'झाग रास्ते पर फैल रहा है। इंजीनियर एंटीफोम लेने जाते हैं, तो मैं उनसे रुककर मेरे साथ झाग का रंग और बनावट देखने को कहता हूँ।'
        },
        tip: {
          en: 'Warning: Antifoam only masks symptoms',
          hi: 'चेतावनी: एंटीफोम केवल अस्थायी राहत है'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Hold on—check the foam color and beaker! Crisp white froth means low MLSS biomass, while sticky dark brown foam is fed by kitchen oil & grease.',
          hi: 'रुकिए—रंग और बीकर जांचें! हल्का सफेद झाग कम MLSS दिखाता है, जबकि चिपचिपा भूरा झाग तेल और ग्रीस (FOG) से बनता है।'
        },
        tip: {
          en: 'Check: Grease trap + MLSS + SV30',
          hi: 'जांचें: ग्रीस ट्रैप + MLSS + SV30'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Skim floating brown Nocardia scum off the surface physically and clean the kitchen oil-grease trap so fresh fat stops entering.',
          hi: 'टैंक के ऊपर जमा भूरा मैल हाथ से निकालें और किचन ग्रीस ट्रैप साफ करें ताकि नया तेल-चर्बी अंदर न आए।'
        },
        tip: {
          en: 'Stop FOG before aeration inlet',
          hi: 'एरेशन से पहले तेल-ग्रीस रोकें'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Dose Superweld LipoClear (10–25 g/KL) to digest trapped fats, or StartUp-Pro if white foam shows low MLSS. Walkways stay foam-free!',
          hi: 'भूरे ग्रीस झाग में Superweld LipoClear (10–25 ग्राम/KL) और कम MLSS वाले सफेद झाग में StartUp-Pro डालें। टैंक साफ रहेगा!'
        },
        tip: {
          en: 'Result: Foam collapses cleanly',
          hi: 'परिणाम: झाग जड़ से समाप्त'
        }
      }
    ],
    relatedProblemId: 'prob-brown-greasy-foam',
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'comic-03',
    episodeNumber: 3,
    title: {
      en: 'Why Sludge Floats in the Clarifier',
      hi: 'क्लेरिफायर में स्लज क्यों तैरने लगता है?'
    },
    topicTag: {
      en: 'SV30 & Clarifier Settling',
      hi: 'SV30 और क्लेरिफायर सेटलिंग'
    },
    imageUrl: '/src/assets/images/comic_sludge_settling_1795850513184.jpg',
    summary: {
      en: 'JalGuru compares a settling jar with the clarifier and spots the tiny bubbles that lift the sludge back to the surface.',
      hi: 'जलगुरु सेटलिंग जार और क्लेरिफायर की तुलना करते हैं और उन छोटे बुलबुलों को पहचानते हैं जो स्लज को फिर सतह पर ले आते हैं।'
    },
    panels: [
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'The aeration basin looks normal, but sludge is floating back to the top of both the settling jar and the clarifier. I take a closer look at what’s rising with it.',
          hi: 'एरेशन टैंक सामान्य दिख रहा है, लेकिन सेटलिंग जार और क्लेरिफायर, दोनों में स्लज फिर ऊपर आ रहा है। मैं ध्यान से देखता हूँ कि उसके साथ क्या ऊपर उठ रहा है।'
        },
        tip: {
          en: 'Clue: Rising sludge chunks + bubbles',
          hi: 'संकेत: बुलबुलों संग तैरते स्लज थक्के'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Look closely at the jar on the left—fine nitrogen gas bubbles are lifting the floc! Sludge stayed too long at the clarifier floor without returning.',
          hi: 'बाएं जार को ध्यान से देखो—बारीक नाइट्रोजन गैस के बुलबुले स्लज को ऊपर उठा रहे हैं! स्लज तल में ज्यादा देर पड़ा रहा।'
        },
        tip: {
          en: 'Cause: Clarifier denitrification',
          hi: 'कारण: क्लेरिफायर डिनाइट्रिफिकेशन'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Increase your Return Activated Sludge (RAS) pump flow, inspect the scraper arm speed, and target SV30 between 200 and 350 mL/L.',
          hi: 'RAS रिटर्न पंप का प्रवाह बढ़ाएं, स्क्रैपर की गति जांचें और SV30 को 200–350 mL/L के बीच लाएं।'
        },
        tip: {
          en: 'Target SV30: 200–350 mL/L',
          hi: 'लक्ष्य SV30: 200–350 mL/L'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Dose Superweld FlocSettle Bio (8–15 g/KL) for 4 days to build dense natural polymer flocs that sink fast—crystal clear water overflows!',
          hi: '4 दिन तक Superweld FlocSettle Bio (8–15 ग्राम/KL) डालें—घने फ्लॉक तुरंत बैठते हैं और वी-नॉच से साफ पानी निकलता है!'
        },
        tip: {
          en: 'Result: Clear V-notch overflow',
          hi: 'परिणाम: साफ क्लेरिफायर ओवरफ्लो'
        }
      }
    ],
    relatedProblemId: 'prob-sludge-floating-clarifier',
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'comic-04',
    episodeNumber: 4,
    title: {
      en: 'The Hidden Ammonia Spike',
      hi: 'छुपा हुआ अमोनिया (NH3-N) स्पाइक'
    },
    topicTag: {
      en: 'Nitrification & Compliance',
      hi: 'नाइट्रिफिकेशन और PCB मानक'
    },
    imageUrl: '/src/assets/images/comic_ammonia_spike_1795852164313.jpg',
    summary: {
      en: 'Clear-looking outlet water hides a high ammonia reading. JalGuru follows the lab results back to the aeration basin.',
      hi: 'साफ दिखने वाले आउटलेट के पानी में अमोनिया अधिक है। जलगुरु लैब रिपोर्ट के संकेतों को एरेशन टैंक तक ले जाते हैं।'
    },
    panels: [
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'The outlet looks clear and BOD is below 15 mg/L, but the lab flagged high ammonia. I ask the operator to pull up the aeration and sludge-wasting logs.',
          hi: 'आउटलेट का पानी साफ दिख रहा है और BOD 15 mg/L से कम है, लेकिन लैब रिपोर्ट में अमोनिया अधिक है। मैं ऑपरेटर से एरेशन और स्लज निकालने का रिकॉर्ड माँगता हूँ।'
        },
        tip: {
          en: 'Alert: Outlet NH3-N > 5 mg/L',
          hi: 'चेतावनी: आउटलेट NH3-N > 5 mg/L'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Ammonia-eating Nitrosomonas bacteria grow 10x slower than BOD microbes! Over-wasting sludge or DO below 2.0 mg/L knocks them right out.',
          hi: 'अमोनिया खाने वाले नाइट्रिफाइंग बैक्टीरिया 10 गुना धीमे बढ़ते हैं! कम DO या ज्यादा स्लज बाहर निकालने से वे खत्म हो जाते हैं।'
        },
        tip: {
          en: 'Cause: Low DO + high sludge wasting',
          hi: 'कारण: कम DO + अधिक स्लज वेस्टेज'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Pause aggressive sludge wasting for 5–7 days, raise aeration DO to 2.5–3.0 mg/L, and keep pH/alkalinity steady between 7.2 and 7.8.',
          hi: '5–7 दिन स्लज वेस्टेज रोकें, टैंक में DO को 2.5–3.0 mg/L तक बढ़ाएं और pH को 7.2–7.8 के बीच संतुलित रखें।'
        },
        tip: {
          en: 'Target: DO 2.5–3.0 · pH 7.2–7.8',
          hi: 'लक्ष्य: DO 2.5–3.0 · pH 7.2–7.8'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Dose liquid Superweld NitroMax (25–50 mL/KL) on Days 1, 3, and 5. Outlet Ammonia-N drops below 5 mg/L to pass PCB norms easily!',
          hi: 'दिन 1, 3 और 5 को तरल Superweld NitroMax (25–50 mL/KL) डालें। आउटलेट NH3-N 5 mg/L से नीचे आकर PCB मानक पास होगा!'
        },
        tip: {
          en: 'Result: NH3-N < 5 mg/L in 5 days',
          hi: 'परिणाम: 5 दिन में NH3-N < 5 mg/L'
        }
      }
    ],
    relatedProblemId: 'prob-high-ammonia',
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'comic-05',
    episodeNumber: 5,
    title: {
      en: 'The Chemical Shock Load Mystery',
      hi: 'केमिकल शॉक लोड और बैक्टीरिया की रक्षा'
    },
    topicTag: {
      en: 'ETP Shock Recovery',
      hi: 'शॉक लोड और टॉक्सिसिटी रिकवरी'
    },
    imageUrl: '/src/assets/images/comic_toxic_shock_1795852165785.jpg',
    summary: {
      en: 'JalGuru investigates a sudden jump in dissolved oxygen after cleaning chemicals enter the ETP and helps the team decide what to check before restarting.',
      hi: 'सफाई के रसायन ETP में पहुँचने के बाद घुलित ऑक्सीजन अचानक बढ़ती है। जलगुरु कारण की जाँच करते हैं और टीम को दोबारा चालू करने से पहले की जाँच बताते हैं।'
    },
    panels: [
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'The ETP team tells me bleach and detergent reached the inlet during cleaning. COD is climbing, and DO reads 6.4 mg/L. I ask what entered the tank and when.',
          hi: 'ETP टीम बताती है कि सफाई के दौरान ब्लीच और डिटर्जेंट इनलेट तक पहुँच गए। COD बढ़ रहा है और DO 6.4 mg/L है। मैं पूछता हूँ कि टैंक में क्या और कब पहुँचा।'
        },
        tip: {
          en: 'Clue: DO spikes when microbes die',
          hi: 'संकेत: बैक्टीरिया मरने पर DO बढ़ता है'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'High DO means bacteria stopped breathing! Oxidizers and solvents ruptured the biomass so nobody is consuming oxygen anymore.',
          hi: 'ऊंचा DO मतलब बैक्टीरिया सांस नहीं ले रहे! ब्लीच और केमिकल ने बायोमास नष्ट कर दिया, इसलिए ऑक्सीजन खर्च ही नहीं हो रही।'
        },
        tip: {
          en: 'Cause: Toxic inhibition washout',
          hi: 'कारण: केमिकल टॉक्सिसिटी शॉक'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Divert toxic batches to the holding tank first, check chlorine/ORP, and neutralize pH back inside 6.8–7.8 before adding new culture.',
          hi: 'पहले जहरीले बैच को होल्डिंग टैंक में रोकें, क्लोरीन जांचें और नया कल्चर डालने से पहले pH को 6.8–7.8 पर स्थिर करें।'
        },
        tip: {
          en: 'Divert slug + neutralize pH',
          hi: 'जहरीला प्रवाह रोकें + pH सही करें'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Add Superweld ToxShield (15–30 g/KL) to adsorb toxins, followed by BioBoost-ETP. Active COD removal restarts rapidly without full shutdown!',
          hi: 'विषैले तत्व सोखने के लिए Superweld ToxShield (15–30 ग्राम/KL) और फिर BioBoost-ETP डालें—प्लांट तेजी से रिकवर होगा!'
        },
        tip: {
          en: 'Product: ToxShield + BioBoost-ETP',
          hi: 'उत्पाद: ToxShield + BioBoost-ETP'
        }
      }
    ],
    relatedProblemId: 'prob-shock-toxic-load',
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'comic-06',
    episodeNumber: 6,
    title: {
      en: 'Starting a New STP Without Cow Dung',
      hi: 'बिना गोबर के नया STP कैसे शुरू करें?'
    },
    topicTag: {
      en: 'Clean Plant Commissioning',
      hi: 'नया प्लांट स्टार्ट-अप गाइड'
    },
    imageUrl: '/src/assets/images/comic_clean_startup_1795852165005.jpg',
    summary: {
      en: 'On commissioning day, JalGuru helps the operator work through a cleaner start-up plan for a new STP.',
      hi: 'प्लांट चालू करने के दिन जलगुरु ऑपरेटर के साथ नए STP को साफ तरीके से शुरू करने की योजना बनाते हैं।'
    },
    panels: [
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'I arrive at a new 150 KL STP just as the operator is deciding how to seed it. A contractor has suggested cow dung and septic sludge. I ask the team to walk through the start-up checks with me first.',
          hi: 'मैं नए 150 KL STP पर पहुँचता हूँ, जहाँ ऑपरेटर शुरुआती कल्चर का तरीका तय कर रहे हैं। ठेकेदार ने गोबर और सेप्टिक स्लज सुझाया है। मैं टीम से पहले मेरे साथ स्टार्ट-अप की जाँच करने को कहता हूँ।'
        },
        tip: {
          en: 'Avoid grit, pathogens & choked pumps',
          hi: 'गंदगी, कीड़े और जाम पंप से बचें'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Never use cow dung! It brings sand, straw, foul H2S gas, and chokes diffusers—while true wastewater strains take weeks to grow.',
          hi: 'गोबर कभी न डालें! इससे रेत, बदबूदार गैस और डिफ्यूजर जाम होते हैं, और ट्रीटमेंट के सही बैक्टीरिया बनने में हफ्तों लगते हैं।'
        },
        tip: {
          en: 'Cow dung chokes diffusers & MBR/MBBR',
          hi: 'गोबर डिफ्यूजर और MBBR मीडिया जाम करता है'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Flush hydro-test chlorine completely, fill raw sewage, run blowers to hold DO >= 2.0 mg/L, and stop sludge wasting for the first 14 days.',
          hi: 'हाइड्रो-टेस्ट की क्लोरीन पूरी तरह धोएं, ब्लोअर से DO >= 2.0 mg/L रखें और पहले 14 दिन स्लज बाहर न निकालें।'
        },
        tip: {
          en: 'Keep RAS on · Zero wasting 14 days',
          hi: 'RAS चालू रखें · 14 दिन वेस्टेज बंद'
        }
      },
      {
        speaker: { en: 'JalGuru', hi: 'जलगुरु' },
        caption: {
          en: 'Mix Superweld StartUp-Pro (20–35 g/KL) in clean lukewarm water and dose on Days 1, 3, 6, and 10—healthy brown MLSS blooms in 7–10 days!',
          hi: 'Superweld StartUp-Pro (20–35 ग्राम/KL) को गुनगुने पानी में घोलकर दिन 1, 3, 6 और 10 को डालें—7–10 दिन में स्वस्थ भूरा MLSS तैयार!'
        },
        tip: {
          en: 'Result: Clean MLSS in 7–10 days',
          hi: 'परिणाम: 7–10 दिन में साफ कमीशनिंग'
        }
      }
    ],
    relatedProblemId: 'prob-new-plant-startup',
    published: true,
    updatedAt: SEED_DATE
  }
];

export const SEED_QUESTION_BANK: QuestionBankItem[] = [
  {
    id: 'qb-aeration-status',
    questionKey: 'aeration_status',
    question: {
      en: 'How is the aeration / blower system behaving?',
      hi: 'एरेशन और ब्लोअर सिस्टम की स्थिति कैसी है?'
    },
    plantTypes: ['domestic_stp', 'commercial_stp', 'industrial_etp', 'grey_water'],
    triggerKeywords: ['blower', 'power outage', 'aeration', 'dead zone', 'anoxic', 'septicity', 'trip'],
    options: [
      {
        id: 'power_outage_trip',
        label: { en: 'Recent power outage or blower trip', hi: 'हाल ही में बिजली गई या ब्लोअर बंद हुआ' },
        mappedProblemIds: ['prob-rotten-egg-smell', 'prob-black-tank-water'],
        mappedProductIds: ['prod-bioclean-stp', 'prod-super-nutrients'],
        troubleshootingSteps: {
          en: [
            'Restore continuous aeration immediately and measure Dissolved Oxygen (DO) until it exceeds 2.0 mg/L.',
            'Check diffuser headers for pressure spikes or settled solids blocking air flow.',
            'Dose Bio Fresh once DO stabilizes above 1.5 mg/L to clear H2S odor and revive facultative bacteria.'
          ],
          hi: [
            'तुरंत लगातार एरेशन चालू करें और DO को 2.0 mg/L से ऊपर लाएं।',
            'डिफ्यूज़र हेडर में ब्लॉकेज या प्रेशर बदलाव की जांच करें।',
            'DO 1.5 mg/L से ऊपर स्थिर होने पर बदबू हटाने और बैक्टीरिया को पुनर्जीवित करने के लिए Bio Fresh डालें।'
          ]
        },
        solutionSummary: {
          en: 'Blower downtime turns the aeration basin septic/anaerobic, producing H2S gas and black water. Restoring DO first prevents culture suffocation.',
          hi: 'ब्लोअर बंद होने से टैंक में ऑक्सीजन खत्म होकर सेप्टिक स्थिति बनती है। पहले DO बहाल करके फिर बायो-कल्चर डालें।'
        }
      },
      {
        id: 'uneven_bubbles',
        label: { en: 'Uneven bubbling / dead zones in tank', hi: 'टैंक में असमान बबलिंग / डेड ज़ोन' },
        mappedProblemIds: ['prob-black-tank-water', 'prob-sludge-not-settling'],
        mappedProductIds: ['prod-bioclean-stp'],
        troubleshootingSteps: {
          en: [
            'Inspect air manifold valves and purge clogged fine-bubble diffusers.',
            'Verify corner mixing so sludge does not settle and turn septic in dead zones.'
          ],
          hi: [
            'एयर मैनिफोल्ड वाल्व जांचें और चोक हुए डिफ्यूज़र साफ करें।',
            'टैंक के कोनों में मिक्सिंग सुनिश्चित करें ताकि स्लज जमा होकर सड़े नहीं।'
          ]
        },
        solutionSummary: {
          en: 'Dead zones create localized anaerobic pockets even when blowers run. Clearing diffusers restores uniform mixing.',
          hi: 'डेड ज़ोन में स्लज सड़ने से बदबू और काले पानी की समस्या होती है; डिफ्यूज़र साफ करने से मिक्सिंग सुधरती है।'
        }
      },
      {
        id: 'blowers_normal',
        label: { en: 'Blowers running normally', hi: 'ब्लोअर सामान्य चल रहे हैं' },
        mappedProblemIds: ['prob-rotten-egg-smell', 'prob-high-bod-cod'],
        mappedProductIds: ['prod-bioclean-stp', 'prod-bioboost-etp'],
        troubleshootingSteps: {
          en: [
            'Verify Dissolved Oxygen (DO) at multiple depths (target >= 2.0 mg/L) to rule out high organic load outpacing blower capacity.',
            'Inspect equalization tank and sludge holding tank for stagnant septic pockets generating H2S.',
            'Dose Bio Fresh to outcompete sulfate-reducing bacteria and control odor.'
          ],
          hi: [
            'टैंक की अलग-अलग गहराई पर DO जांचें (लक्ष्य >= 2.0 mg/L) ताकि हाई ऑर्गेनिक लोड की पुष्टि हो सके।',
            'इक्वलाइजेशन टैंक और स्लज होल्डिंग टैंक में रुके हुए सेप्टिक स्लज की जांच करें।',
            'बदबू और सल्फेट-रिड्यूसिंग बैक्टीरिया को नियंत्रित करने के लिए Bio Fresh डालें।'
          ]
        },
        solutionSummary: {
          en: 'Even with normal blower operation, high organic shock or septic equalization/sludge tanks can generate odor.',
          hi: 'ब्लोअर सामान्य चलने पर भी हाई COD लोड या इक्वलाइजेशन टैंक में सेप्टिक स्थिति से बदबू आ सकती है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'qb-foam-appearance',
    questionKey: 'foam_appearance',
    question: {
      en: 'What does the foam look like?',
      hi: 'झाग देखने में कैसा है?'
    },
    plantTypes: ['domestic_stp', 'commercial_stp', 'industrial_etp', 'grey_water'],
    triggerKeywords: ['white foam', 'brown foam', 'greasy foam', 'detergent', 'nocardia', 'scum'],
    options: [
      {
        id: 'white_frothy',
        label: { en: 'White & frothy (detergent / startup)', hi: 'सफेद और हल्का झाग (डिटर्जेंट / स्टार्टअप)' },
        mappedProblemIds: ['prob-white-foam'],
        mappedProductIds: ['prod-startup-pro', 'prod-bioclean-stp'],
        troubleshootingSteps: {
          en: [
            'Check MLSS concentration; white billowy foam usually indicates low MLSS (< 1,500 mg/L) or high surfactant/detergent load.',
            'Stop sludge wasting temporarily so healthy biomass builds up.',
            'Dose StartUp-Pro or Bio Fresh to accelerate floc formation and break down surfactants.'
          ],
          hi: [
            'MLSS की जांच करें; सफेद झाग अक्सर कम MLSS (< 1,500 mg/L) या ज़्यादा डिटर्जेंट लोड का संकेत होता है।',
            'बायोमास बढ़ाने के लिए कुछ दिनों के लिए स्लज वेस्टेज रोकें।',
            'सर्फैक्टेंट तोड़ने और फ्लॉक बनाने के लिए StartUp-Pro या Bio Fresh डालें।'
          ]
        },
        solutionSummary: {
          en: 'White frothy foam is typical of young/low-MLSS biomass or laundry/detergent surfactants. Building MLSS resolves it.',
          hi: 'सफेद झाग कम बायोमास या डिटर्जेंट के कारण होता है; MLSS बढ़ने पर यह अपने-आप कम हो जाता है।'
        }
      },
      {
        id: 'brown_greasy',
        label: { en: 'Thick brown & greasy (FOG / old sludge)', hi: 'गाढ़ा भूरा और चिकना झाग (तेल-ग्रीस / पुराना स्लज)' },
        mappedProblemIds: ['prob-brown-greasy-foam', 'prob-oil-grease'],
        mappedProductIds: ['prod-lipoclear', 'prod-superflow-powder'],
        troubleshootingSteps: {
          en: [
            'Skim floating brown/greasy scum from the aeration and clarifier surface physically.',
            'Check MLSS and SRT; if MLSS is > 4,500 mg/L, increase controlled sludge wasting.',
            'Dose LipoClear / Superflow to digest trapped oil, grease, and filamentous lipid buildup.'
          ],
          hi: [
            'एरेशन और क्लेरिफायर की सतह से तैरता भूरा/चिकना झाग शारीरिक रूप से हटाएं।',
            'MLSS जांचें; यदि MLSS > 4,500 mg/L है तो नियंत्रित स्लज वेस्टेज बढ़ाएं।',
            'तेल-ग्रीस और फिलामेंटस झाग को तोड़ने के लिए LipoClear / Superflow डालें।'
          ]
        },
        solutionSummary: {
          en: 'Thick brown greasy foam is driven by oil/grease (FOG) and over-aged Nocardia/filamentous sludge.',
          hi: 'गाढ़ा भूरा चिकना झाग तेल-ग्रीस और पुराने स्लज (Nocardia) के कारण बनता है।'
        }
      },
      {
        id: 'dark_scum',
        label: { en: 'Dark / black floating scum', hi: 'काला / गहरा तैरता मैल' },
        mappedProblemIds: ['prob-black-tank-water', 'prob-sludge-floating-clarifier'],
        mappedProductIds: ['prod-bioclean-stp', 'prod-flocsettle'],
        troubleshootingSteps: {
          en: [
            'Measure DO immediately (target >= 2.0 mg/L) and inspect for septic/anaerobic sludge rising to the surface.',
            'Skim floating dark scum and increase RAS return rate to prevent sludge stagnation.',
            'Dose Bio Fresh to restore aerobic biology and Super Settler if floc remains weak.'
          ],
          hi: [
            'तुरंत DO जांचें (लक्ष्य >= 2.0 mg/L) और सतह पर उठ रहे सेप्टिक स्लज की जांच करें।',
            'तैरता काला मैल हटाएं और स्लज को रोकने के लिए RAS फ्लो बढ़ाएं।',
            'एरोबिक बायोलॉजी बहाल करने के लिए Bio Fresh और फ्लॉक सेटल करने के लिए Super Settler डालें।'
          ]
        },
        solutionSummary: {
          en: 'Dark or black floating scum indicates septic anaerobic pockets or denitrification gas lifting dead sludge.',
          hi: 'काला तैरता मैल सेप्टिक स्थिति या डीनाइट्रीफिकेशन गैस से ऊपर उठते मृत स्लज का संकेत है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'qb-clarifier-behavior',
    questionKey: 'clarifier_behavior',
    question: {
      en: 'What is happening in the clarifier / settling tank?',
      hi: 'क्लेरिफायर / सेटलिंग टैंक में क्या दिख रहा है?'
    },
    plantTypes: ['domestic_stp', 'commercial_stp', 'industrial_etp', 'grey_water'],
    triggerKeywords: ['clarifier', 'rising sludge', 'pin-floc', 'pinfloc', 'turbid', 'sludge blanket'],
    options: [
      {
        id: 'sludge_chunks_rising',
        label: { en: 'Sludge chunks floating to the top', hi: 'स्लज के थक्के ऊपर तैर रहे हैं' },
        mappedProblemIds: ['prob-sludge-floating-clarifier'],
        mappedProductIds: ['prod-flocsettle', 'prod-nitromax'],
        troubleshootingSteps: {
          en: [
            'Check Return Activated Sludge (RAS) pump flow; increase RAS return rate to reduce sludge detention time in the clarifier.',
            'Measure aeration outlet DO (avoid over-aeration > 4.5 mg/L or septic pockets causing denitrification gas bubbles).',
            'Check scraper mechanism and dose FlocSettle if floc remains dispersed.'
          ],
          hi: [
            'RAS पंप का फ्लो जांचें और क्लेरिफायर में स्लज रुकने का समय कम करने के लिए RAS रिटर्न बढ़ाएं।',
            'एरेशन आउटलेट DO जांचें ताकि डीनाइट्रीफिकेशन गैस के बुलबुले स्लज को ऊपर न उठाएं।',
            'स्क्रैपर मैकेनिज्म जांचें और बेहतर सेटलिंग के लिए FlocSettle डालें।'
          ]
        },
        solutionSummary: {
          en: 'Rising sludge chunks in the clarifier are commonly caused by denitrification nitrogen bubbles trapping sludge when RAS is too slow.',
          hi: 'क्लेरिफायर में स्लज के थक्के तैरना अक्सर धीमे RAS और डीनाइट्रीफिकेशन गैस के कारण होता है।'
        }
      },
      {
        id: 'fine_pinfloc',
        label: { en: 'Fine cloudy particles escaping outlet', hi: 'आउटलेट से बारीक गंदगी बाहर जा रही है' },
        mappedProblemIds: ['prob-sludge-not-settling'],
        mappedProductIds: ['prod-flocsettle', 'prod-super-floc-cationic'],
        troubleshootingSteps: {
          en: [
            'Perform a 30-minute SV30 jar test and check F/M ratio.',
            'Ensure aeration turbulence is not shearing delicate biological floc.',
            'Dose FlocSettle to rebuild dense, fast-settling bio-floc.'
          ],
          hi: [
            '30 मिनट का SV30 जार टेस्ट करें और F/M अनुपात जांचें।',
            'सुनिश्चित करें कि तेज़ एरेशन से जैविक फ्लॉक टूट न रहा हो।',
            'घने और जल्दी बैठने वाले फ्लॉक बनाने के लिए FlocSettle का उपयोग करें।'
          ]
        },
        solutionSummary: {
          en: 'Pin-floc carryover indicates dispersed growth, high turbulence, or nutrient/flocculant deficiency.',
          hi: 'बारीक गंदगी (पिन-फ्लॉक) कमजोर फ्लॉक बनने या अधिक टर्बुलेंस के कारण होती है।'
        }
      },
      {
        id: 'blanket_overflow',
        label: { en: 'Sludge blanket overflowing weir', hi: 'स्लज ब्लैंकेट ओवरफ्लो हो रहा है' },
        mappedProblemIds: ['prob-sludge-not-settling', 'prob-sludge-floating-clarifier'],
        mappedProductIds: ['prod-flocsettle', 'prod-super-floc-cationic'],
        troubleshootingSteps: {
          en: [
            'Increase Return Activated Sludge (RAS) and Waste Activated Sludge (WAS) pumping immediately to lower the clarifier sludge blanket.',
            'Check MLSS and SV30; high MLSS (> 4,500 mg/L) or hydraulic surge pushes the blanket over the weir.',
            'Dose Super Settler (and Super Floc Cationic if dewatering is needed) to compact the sludge blanket.'
          ],
          hi: [
            'क्लेरिफायर स्लज ब्लैंकेट कम करने के लिए तुरंत RAS और WAS पंपिंग बढ़ाएं।',
            'MLSS और SV30 जांचें; अधिक MLSS (> 4,500 mg/L) या तेज़ फ्लो से ब्लैंकेट ओवरफ्लो होता है।',
            'स्लज ब्लैंकेट को तेजी से बैठाने के लिए Super Settler (और डीवाटरिंग हेतु Super Floc Cationic) का उपयोग करें।'
          ]
        },
        solutionSummary: {
          en: 'Sludge blanket overflow happens when RAS/WAS cannot keep up with solids loading or SV30 exceeds clarifier capacity.',
          hi: 'जब RAS/WAS कम हो या SV30 बहुत बढ़ जाए, तो स्लज ब्लैंकेट वियर से ओवरफ्लो होने लगता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'qb-shock-load',
    questionKey: 'shock_load',
    question: {
      en: 'Was there a recent chemical, solvent, or pH shock load?',
      hi: 'क्या हाल ही में कोई केमिकल, सॉल्वेंट या pH शॉक लोड आया है?'
    },
    plantTypes: ['industrial_etp'],
    triggerKeywords: ['shock', 'solvent', 'biocide', 'chemical', 'ph spike', 'toxic', 'pharma', 'textile'],
    options: [
      {
        id: 'yes_chemical_shock',
        label: { en: 'Yes — biocide, solvent, or pH spike', hi: 'हाँ — बायोसाइड, सॉल्वेंट या pH अचानक बदला' },
        mappedProblemIds: ['prob-shock-toxic-load', 'prob-high-bod-cod'],
        mappedProductIds: ['prod-toxshield', 'prod-bioboost-etp'],
        troubleshootingSteps: {
          en: [
            'Divert or equalize high-toxicity/extreme-pH effluent in the equalization tank before it reaches the aeration basin.',
            'Neutralize pH strictly to 6.8–7.8 and confirm zero residual chlorine/biocide.',
            'Re-seed damaged biomass with ToxShield and Super 24 over 3–5 days.'
          ],
          hi: [
            'तेज़ केमिकल या असामान्य pH वाले पानी को एरेशन टैंक में जाने से पहले इक्वलाइजेशन टैंक में रोकें/मिलाएं।',
            'pH को 6.8–7.8 के बीच न्यूट्रलाइज़ करें और क्लोरीन/बायोसाइड शून्य सुनिश्चित करें।',
            'क्षतिग्रस्त बायोमास को बहाल करने के लिए 3–5 दिनों तक ToxShield और Super 24 डालें।'
          ]
        },
        solutionSummary: {
          en: 'Chemical/pH shock kills nitrifiers and sensitive heterotrophs. Equalization + neutralization must precede re-seeding.',
          hi: 'केमिकल या pH शॉक से बैक्टीरिया मर जाते हैं; न्यूट्रलाइज़ेशन के बाद ही री-सीडिंग करें।'
        }
      },
      {
        id: 'high_tds_color',
        label: { en: 'High TDS or heavy dye/color load', hi: 'हाई TDS या ज़्यादा रंग/डाई लोड' },
        mappedProblemIds: ['prob-high-bod-cod', 'prob-shock-toxic-load'],
        mappedProductIds: ['prod-bioboost-etp', 'prod-super-floc-anionic'],
        troubleshootingSteps: {
          en: [
            'Check TDS, COD, and pH in the equalization tank; dilute extreme TDS streams if possible.',
            'Optimize physico-chemical coagulation/flocculation upstream using Super Floc Anionic to strip dye/color before biological treatment.',
            'Dose Super 24 to degrade refractory organics and stabilize outlet COD.'
          ],
          hi: [
            'इक्वलाइजेशन टैंक में TDS, COD और pH जांचें; संभव हो तो अत्यधिक TDS को डाइल्यूट करें।',
            'बायोलॉजिकल टैंक से पहले रंग/डाई हटाने के लिए Super Floc Anionic के साथ प्राइमरी क्लेरिफिकेशन बेहतर करें।',
            'कठिन COD को तोड़ने के लिए Super 24 का उपयोग करें।'
          ]
        },
        solutionSummary: {
          en: 'High TDS and textile/pharma dyes inhibit unadapted bacteria. Upstream color precipitation + Super 24 bio-augmentation restores COD removal.',
          hi: 'हाई TDS और डाई से सामान्य बैक्टीरिया धीमे पड़ जाते हैं; प्राइमरी कलर रिमूवल और Super 24 से COD सुधरता है।'
        }
      },
      {
        id: 'steady_load',
        label: { en: 'No — steady influent quality', hi: 'नहीं — इनलेट सामान्य है' },
        mappedProblemIds: ['prob-high-bod-cod'],
        mappedProductIds: ['prod-bioboost-etp', 'prod-super-nutrients'],
        troubleshootingSteps: {
          en: [
            'Check C:N:P nutrient balance (target 100:5:1) and aeration DO (>= 2.0 mg/L).',
            'Measure MLSS and retention time to ensure biomass is sufficient for the steady COD load.',
            'Supplement with Super Nutrients and Super 24 if biological activity is sluggish.'
          ],
          hi: [
            'C:N:P पोषक तत्व अनुपात (100:5:1) और DO (>= 2.0 mg/L) की जांच करें।',
            'MLSS और रिटेंशन टाइम जांचें ताकि लोड के अनुसार पर्याप्त बायोमास रहे।',
            'जैविक गतिविधि बढ़ाने के लिए Super Nutrients और Super 24 डालें।'
          ]
        },
        solutionSummary: {
          en: 'With steady influent, poor treatment usually points to nutrient deficiency (N/P), low DO, or low active MLSS.',
          hi: 'सामान्य इनलेट होने पर भी समस्या का कारण पोषक तत्वों की कमी, कम DO या कम MLSS होता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'qb-fog-presence',
    questionKey: 'fog_presence',
    question: {
      en: 'Is oil, grease, or kitchen fat (FOG) entering the tank?',
      hi: 'क्या टैंक में तेल, ग्रीस या चिकनाई (FOG) आ रही है?'
    },
    plantTypes: ['commercial_stp', 'industrial_etp'],
    triggerKeywords: ['oil', 'grease', 'fog', 'dairy', 'kitchen', 'fat', 'lipase'],
    options: [
      {
        id: 'heavy_fog',
        label: { en: 'Heavy floating oil / grease layer', hi: 'तेल / ग्रीस की मोटी परत दिख रही है' },
        mappedProblemIds: ['prob-oil-grease', 'prob-brown-greasy-foam'],
        mappedProductIds: ['prod-lipoclear', 'prod-superflow-powder', 'prod-superflow-liquid'],
        troubleshootingSteps: {
          en: [
            'Clean the oil & grease trap upstream and skim any free-floating oil layer.',
            'Dose LipoClear or Superflow to hydrolyze emulsified fats and prevent sludge coating.'
          ],
          hi: [
            'अपस्ट्रीम ऑयल-ग्रीस ट्रैप साफ करें और तैरते हुए तेल को हटाएं।',
            'जमे हुए फैट को पचाने और स्लज कोटिंग रोकने के लिए LipoClear या Superflow डालें।'
          ]
        },
        solutionSummary: {
          en: 'Unchecked oil & grease coats biological floc and blocks oxygen transfer; enzyme + lipase cultures break FOG down.',
          hi: 'तेल और ग्रीस फ्लॉक पर परत बनाकर ऑक्सीजन रोकता है; एंजाइम कल्चर इसे तोड़कर साफ करते हैं।'
        }
      },
      {
        id: 'moderate_fog',
        label: { en: 'Moderate kitchen / dairy fat', hi: 'मध्यम मात्रा में चिकनाई आती है' },
        mappedProblemIds: ['prob-oil-grease'],
        mappedProductIds: ['prod-superflow-liquid', 'prod-bio-drainx'],
        troubleshootingSteps: {
          en: [
            'Maintain a regular grease-trap skimming schedule (at least twice weekly).',
            'Dose Superflow Liquid or Bio Drainx at low-flow hours in the grease trap and collection sump to prevent buildup.'
          ],
          hi: [
            'ग्रीस ट्रैप की नियमित सफाई (सप्ताह में कम से कम दो बार) सुनिश्चित करें।',
            'चिकनाई जमने से रोकने के लिए कम फ्लो के समय Superflow Liquid या Bio Drainx डालें।'
          ]
        },
        solutionSummary: {
          en: 'Preventive enzyme dosing in grease traps keeps moderate kitchen/dairy fat from reaching and coating the aeration tank.',
          hi: 'ग्रीस ट्रैप में नियमित एंजाइम डोजिंग से चिकनाई एरेशन टैंक तक नहीं पहुंचती।'
        }
      },
      {
        id: 'minimal_fog',
        label: { en: 'Minimal — oil trap works well', hi: 'बहुत कम — ऑयल ट्रैप ठीक काम कर रहा है' },
        mappedProblemIds: ['prob-high-bod-cod'],
        mappedProductIds: ['prod-bioclean-stp'],
        troubleshootingSteps: {
          en: [
            'Continue routine grease-trap inspection and focus troubleshooting on aeration DO and MLSS balance.',
            'Use Bio Fresh for routine BOD/COD and odor control.'
          ],
          hi: [
            'ग्रीस ट्रैप की नियमित जांच जारी रखें और एरेशन DO तथा MLSS संतुलन पर ध्यान दें।',
            'नियमित BOD/COD और बदबू नियंत्रण के लिए Bio Fresh का उपयोग करें।'
          ]
        },
        solutionSummary: {
          en: 'FOG is not the primary bottleneck; focus on standard aerobic biology and DO maintenance.',
          hi: 'तेल-ग्रीस मुख्य समस्या नहीं है; सामान्य एरोबिक बायोलॉजी और DO पर ध्यान दें।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'qb-primary-problem',
    questionKey: 'primary_problem',
    question: {
      en: 'What is the main operational problem you are facing?',
      hi: 'प्लांट में मुख्य समस्या क्या आ रही है?'
    },
    plantTypes: ['domestic_stp', 'commercial_stp', 'industrial_etp', 'grey_water'],
    triggerKeywords: ['odor', 'smell', 'foam', 'settling', 'bod', 'cod', 'ammonia', 'startup'],
    options: [
      {
        id: 'odor',
        label: { en: 'Foul Odor / Rotten-Egg Smell', hi: 'तेज़ बदबू / सड़े अंडे जैसी गंध' },
        mappedProblemIds: ['prob-rotten-egg-smell', 'prob-black-tank-water'],
        mappedProductIds: ['prod-bioclean-stp', 'prod-toxshield'],
        troubleshootingSteps: {
          en: [
            'Measure Dissolved Oxygen (DO) across all aeration zones and restore DO >= 2.0 mg/L.',
            'Clean stagnant sludge pockets in the equalization tank and check diffuser uniformity.',
            'Dose Bio Fresh once aeration is active to eliminate H2S odor.'
          ],
          hi: [
            'एरेशन टैंक में DO जांचें और इसे >= 2.0 mg/L तक लाएं।',
            'इक्वलाइजेशन टैंक से रुका हुआ स्लज साफ करें और डिफ्यूज़र जांचें।',
            'H2S बदबू दूर करने के लिए Bio Fresh डालें।'
          ]
        },
        solutionSummary: {
          en: 'Foul H2S odor stems from anaerobic septic zones; restoring DO and dosing Bio Fresh eliminates odor rapidly.',
          hi: 'सड़े अंडे जैसी बदबू ऑक्सीजन की कमी से होती है; DO बहाल करके Bio Fresh डालने से बदबू खत्म होती है।'
        }
      },
      {
        id: 'foam',
        label: { en: 'Excessive Foam Formation', hi: 'टैंक में ज़्यादा झाग बनना' },
        mappedProblemIds: ['prob-white-foam', 'prob-brown-greasy-foam'],
        mappedProductIds: ['prod-lipoclear', 'prod-startup-pro'],
        troubleshootingSteps: {
          en: [
            'Identify whether foam is white/frothy (low MLSS / detergent) or thick brown/greasy (FOG / old sludge).',
            'Adjust sludge wasting accordingly and skim heavy surface scum.',
            'Dose Super MLSS Booster for white startup foam or Super Foam Not for brown greasy foam.'
          ],
          hi: [
            'पहचानें कि झाग सफेद (कम MLSS/डिटर्जेंट) है या गाढ़ा भूरा (तेल-ग्रीस/पुराना स्लज)।',
            'उसी के अनुसार स्लज वेस्टेज नियंत्रित करें और सतह का मैल हटाएं।',
            'सफेद झाग के लिए Super MLSS Booster और भूरे झाग के लिए Super Foam Not डालें।'
          ]
        },
        solutionSummary: {
          en: 'Foam type determines the remedy: build MLSS for white foam, or waste old sludge and digest FOG for brown foam.',
          hi: 'झाग के प्रकार के अनुसार उपचार करें: सफेद झाग में MLSS बढ़ाएं, भूरे झाग में तेल-ग्रीस और पुराना स्लज कम करें।'
        }
      },
      {
        id: 'settling',
        label: { en: 'Poor Settling / Rising Sludge / Cloudy Outlet', hi: 'स्लज न बैठना / गंदा आउटलेट पानी' },
        mappedProblemIds: ['prob-sludge-not-settling', 'prob-sludge-floating-clarifier'],
        mappedProductIds: ['prod-flocsettle', 'prod-super-floc-cationic'],
        troubleshootingSteps: {
          en: [
            'Run a 30-minute SV30 jar test and check RAS return pumping rate.',
            'Verify DO (2.0–3.0 mg/L) and pH (6.8–7.8) to prevent filamentous bulking or denitrification.',
            'Dose Super Settler to rebuild dense, fast-settling biological flocs.'
          ],
          hi: [
            '30 मिनट का SV30 जार टेस्ट करें और RAS पंप फ्लो जांचें।',
            'फिलामेंटस बल्किंग रोकने के लिए DO (2.0–3.0 mg/L) और pH (6.8–7.8) बनाए रखें।',
            'स्लज को तेजी से बैठाने के लिए Super Settler डालें।'
          ]
        },
        solutionSummary: {
          en: 'Poor settling and cloudy effluent are resolved by balancing RAS, controlling DO, and strengthening bio-floc with Super Settler.',
          hi: 'RAS फ्लो सुधारने, DO नियंत्रित करने और Super Settler के उपयोग से स्लज सेटलिंग और आउटलेट स्पष्टता सुधरती है।'
        }
      },
      {
        id: 'high_bod_cod',
        label: { en: 'High BOD / COD in Outlet', hi: 'आउटलेट में हाई BOD / COD' },
        mappedProblemIds: ['prob-high-bod-cod'],
        mappedProductIds: ['prod-bioboost-etp', 'prod-bioclean-stp', 'prod-super-nutrients'],
        troubleshootingSteps: {
          en: [
            'Compare filtered vs. unfiltered outlet COD to distinguish solids carryover from dissolved organics.',
            'Check MLSS, DO (>= 2.0 mg/L), hydraulic retention time, and C:N:P nutrient balance.',
            'Dose Super 24 (industrial ETP) or Bio Fresh (STP) with Super Nutrients if deficient.'
          ],
          hi: [
            'फिल्टर और अनफिल्टर आउटलेट COD की तुलना करें।',
            'MLSS, DO (>= 2.0 mg/L), रिटेंशन टाइम और C:N:P पोषक तत्व जांचें।',
            'ETP में Super 24 या STP में Bio Fresh (और जरूरत पड़ने पर Super Nutrients) डालें।'
          ]
        },
        solutionSummary: {
          en: 'High outlet BOD/COD indicates insufficient active biomass, low DO, nutrient deficiency, or refractory organics.',
          hi: 'हाई BOD/COD कम बायोमास, कम DO, पोषक तत्व की कमी या कठिन केमिकल लोड का संकेत है।'
        }
      },
      {
        id: 'high_ammonia',
        label: { en: 'High Ammonia (NH3-N)', hi: 'हाई अमोनिया (NH3-N)' },
        mappedProblemIds: ['prob-high-ammonia'],
        mappedProductIds: ['prod-nitromax', 'prod-bioclean-stp'],
        troubleshootingSteps: {
          en: [
            'Raise aeration DO to >= 2.5 mg/L and maintain alkalinity > 100 mg/L as CaCO3 (pH 7.2–7.8).',
            'Pause sludge wasting for 5–7 days to increase sludge age (SRT) for slow-growing nitrifiers.',
            'Dose Super AMMONIL into the well-aerated zone on Day 1, 3, and 5.'
          ],
          hi: [
            'एरेशन DO को >= 2.5 mg/L तक बढ़ाएं और एल्केलिनिटी > 100 mg/L (pH 7.2–7.8) बनाए रखें।',
            'नाइट्रीफाइंग बैक्टीरिया को बढ़ने देने के लिए 5–7 दिन स्लज वेस्टेज रोकें।',
            'दिन 1, 3 और 5 पर अच्छी हवा वाले टैंक में Super AMMONIL डालें।'
          ]
        },
        solutionSummary: {
          en: 'Nitrification requires high DO (>= 2.5 mg/L), adequate alkalinity, longer SRT, and specialized Super AMMONIL nitrifiers.',
          hi: 'अमोनिया कम करने के लिए उच्च DO, पर्याप्त एल्केलिनिटी और Super AMMONIL नाइट्रीफाइंग कल्चर आवश्यक है।'
        }
      },
      {
        id: 'startup',
        label: { en: 'New Plant / Restart Commissioning', hi: 'नया प्लांट / रीस्टार्ट कमीशनिंग' },
        mappedProblemIds: ['prob-new-plant-startup'],
        mappedProductIds: ['prod-startup-pro', 'prod-nitromax'],
        troubleshootingSteps: {
          en: [
            'Flush construction debris and confirm zero residual chlorine from hydro-testing.',
            'Maintain continuous aeration (DO >= 2.0 mg/L) and avoid sludge wasting for the first 14 days.',
            'Seed with Super MLSS Booster (split doses Day 1, 3, 6, 10) for rapid 7–10 day commissioning.'
          ],
          hi: [
            'टैंक से मलबा साफ करें और हाइड्रो-टेस्टिंग का क्लोरीन शून्य सुनिश्चित करें।',
            'लगातार एरेशन (DO >= 2.0 mg/L) चलाएं और पहले 14 दिन स्लज वेस्ट न करें।',
            '7–10 दिनों में तेज कमीशनिंग के लिए Super MLSS Booster की विभाजित डोज दें।'
          ]
        },
        solutionSummary: {
          en: 'Targeted bio-seeding with Super MLSS Booster builds active MLSS in 7–10 days without septic cow dung or tanker sludge.',
          hi: 'Super MLSS Booster से गोबर या टैंकर स्लज के बिना 7–10 दिनों में स्वच्छ और सक्रिय MLSS तैयार होता है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'qb-process-type',
    questionKey: 'process_type',
    question: {
      en: 'Which biological treatment process does your plant use?',
      hi: 'आपका प्लांट किस बायोलॉजिकल प्रोसेस पर चलता है?'
    },
    plantTypes: ['domestic_stp', 'commercial_stp', 'industrial_etp', 'grey_water'],
    triggerKeywords: ['asp', 'mbbr', 'sbr', 'mbr', 'biofilm', 'membrane'],
    options: [
      {
        id: 'asp',
        label: { en: 'ASP (Activated Sludge Process)', hi: 'ASP (एक्टिवेटेड स्लज प्रोसेस)' },
        mappedProblemIds: ['prob-sludge-not-settling', 'prob-high-bod-cod'],
        mappedProductIds: ['prod-bioclean-stp', 'prod-flocsettle'],
        troubleshootingSteps: {
          en: [
            'Maintain MLSS between 2,500–3,500 mg/L and monitor SV30 (target 200–350 mL/L) daily.',
            'Keep Return Activated Sludge (RAS) running continuously at 50–100% of influent flow.'
          ],
          hi: [
            'MLSS को 2,500–3,500 mg/L और SV30 को 200–350 mL/L के बीच बनाए रखें।',
            'RAS पंपिंग को इनलेट फ्लो के 50–100% पर लगातार चालू रखें।'
          ]
        },
        solutionSummary: {
          en: 'ASP relies on suspended floc balance and steady RAS return; protect floc settleability and MLSS age.',
          hi: 'ASP में संतुलित MLSS और लगातार RAS रिटर्न सबसे महत्वपूर्ण है।'
        }
      },
      {
        id: 'mbbr',
        label: { en: 'MBBR (Moving Bed Biofilm)', hi: 'MBBR (मूविंग बेड बायोफिल्म)' },
        mappedProblemIds: ['prob-new-plant-startup', 'prob-high-ammonia'],
        mappedProductIds: ['prod-startup-pro', 'prod-nitromax'],
        troubleshootingSteps: {
          en: [
            'Verify coarse/medium bubble air distribution keeps all MBBR media rolling uniformly without dead corners.',
            'Avoid high shear or shock dosing that strips young biofilm off plastic media.'
          ],
          hi: [
            'सुनिश्चित करें कि एयर बबलिंग से सभी MBBR मीडिया समान रूप से घूम रहे हैं।',
            'मीडिया से बायोफिल्म हटने से बचाने के लिए केमिकल शॉक या अत्यधिक टर्बुलेंस से बचें।'
          ]
        },
        solutionSummary: {
          en: 'MBBR depends on healthy biofilm attached to carrier media; uniform media rolling and DO >= 2.5 mg/L accelerate colonization.',
          hi: 'MBBR में मीडिया पर बायोफिल्म बनना जरूरी है; समान रोलिंग और पर्याप्त DO से तेजी से सुधार होता है।'
        }
      },
      {
        id: 'sbr',
        label: { en: 'SBR (Sequencing Batch Reactor)', hi: 'SBR (सीक्वेंसिंग बैच रिएक्टर)' },
        mappedProblemIds: ['prob-sludge-not-settling', 'prob-high-ammonia'],
        mappedProductIds: ['prod-flocsettle', 'prod-nitromax'],
        troubleshootingSteps: {
          en: [
            'Verify Fill, React, Settle, and Decant cycle timers; ensure the Settle phase has zero aeration turbulence.',
            'Dose bio-culture at the start of the React (aeration) phase for maximum contact time.'
          ],
          hi: [
            'Fill, React, Settle और Decant साइकिल टाइमर जांचें; सेटल फेज़ में एरेशन पूरी तरह बंद रहना चाहिए।',
            'अधिकतम संपर्क समय के लिए React (एरेशन) फेज़ की शुरुआत में बायो-कल्चर डालें।'
          ]
        },
        solutionSummary: {
          en: 'SBR performance hinges on accurate cycle timing and clean settling before decanting.',
          hi: 'SBR में सही साइकिल टाइमिंग और डिकैंट से पहले शांत सेटलिंग आवश्यक है।'
        }
      },
      {
        id: 'mbr',
        label: { en: 'MBR (Membrane Bioreactor)', hi: 'MBR (मेम्ब्रेन बायोरिएक्टर)' },
        mappedProblemIds: ['prob-high-bod-cod', 'prob-white-foam'],
        mappedProductIds: ['prod-bioclean-stp', 'prod-lipoclear'],
        troubleshootingSteps: {
          en: [
            'Check Trans-Membrane Pressure (TMP) and ensure only membrane-safe bio-cultures (no harsh polymers/powders that foul membranes) are dosed.',
            'Keep oil & grease strictly out of the MBR basin to prevent irreversible membrane fouling.'
          ],
          hi: [
            'TMP (Trans-Membrane Pressure) जांचें और केवल मेम्ब्रेन-सुरक्षित बायो-कल्चर का उपयोग करें।',
            'मेम्ब्रेन चोक होने से बचाने के लिए तेल और ग्रीस को MBR टैंक में न जाने दें।'
          ]
        },
        solutionSummary: {
          en: 'MBR operates at high MLSS (6,000–10,000 mg/L) and requires strict FOG control and membrane-compatible bio-augmentation.',
          hi: 'MBR उच्च MLSS पर चलता है; इसमें तेल-ग्रीस नियंत्रण और मेम्ब्रेन-अनुकूल बायो-कल्चर जरूरी है।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'qb-industry-sector-etp',
    questionKey: 'industry_sector_etp',
    question: {
      en: 'Which industry sector is this ETP serving?',
      hi: 'यह ETP किस उद्योग क्षेत्र के लिए है?'
    },
    plantTypes: ['industrial_etp'],
    triggerKeywords: ['dairy', 'food', 'pharma', 'chemical', 'textile', 'sugar', 'distillery', 'paper', 'pulp', 'automobile'],
    options: [
      {
        id: 'dairy_food',
        label: { en: 'Dairy, Food & Beverage', hi: 'डेयरी, फूड और बेवरेज' },
        mappedProblemIds: ['prob-oil-grease', 'prob-high-bod-cod'],
        mappedProductIds: ['prod-lipoclear', 'prod-bioboost-etp'],
        troubleshootingSteps: {
          en: [
            'Check DAF / oil & grease trap efficiency to remove milk fat and edible oils before aeration.',
            'Maintain pH 6.8–7.8 (dairy whey/CIP washes cause rapid acid swings) and dose Super Foam Not + Super 24.'
          ],
          hi: [
            'एरेशन से पहले मिल्क फैट और तेल हटाने के लिए DAF / ऑयल ट्रैप की जांच करें।',
            'pH 6.8–7.8 बनाए रखें और Super Foam Not व Super 24 का उपयोग करें।'
          ]
        },
        solutionSummary: {
          en: 'Food & dairy ETPs carry high biodegradable BOD/COD, fats, and CIP pH swings requiring FOG digestion and robust COD cultures.',
          hi: 'फूड और डेयरी ETP में हाई BOD, चिकनाई और pH बदलाव के लिए FOG डाइजेस्टर व Super 24 आवश्यक हैं।'
        }
      },
      {
        id: 'pharma_chemical',
        label: { en: 'Pharma & Chemical', hi: 'फार्मा और केमिकल' },
        mappedProblemIds: ['prob-shock-toxic-load', 'prob-high-bod-cod'],
        mappedProductIds: ['prod-toxshield', 'prod-bioboost-etp'],
        troubleshootingSteps: {
          en: [
            'Segregate high-TDS/solvent streams and equalize batch discharges thoroughly before biological treatment.',
            'Use Oxysuper to buffer chemical toxicity and Super 24 for refractory COD reduction.'
          ],
          hi: [
            'हाई-TDS और सॉल्वेंट वाले पानी को अलग रखें और इक्वलाइजेशन टैंक में अच्छी तरह मिलाएं।',
            'केमिकल टॉक्सिसिटी कम करने के लिए Oxysuper और COD के लिए Super 24 डालें।'
          ]
        },
        solutionSummary: {
          en: 'Pharma/chemical effluents contain solvents and APIs that shock biomass; toxicity buffering + adapted Super 24 is essential.',
          hi: 'फार्मा/केमिकल पानी में सॉल्वेंट बायोमास को नुकसान पहुंचाते हैं; Oxysuper और Super 24 से स्थिरता आती है।'
        }
      },
      {
        id: 'textile_dyeing',
        label: { en: 'Textile & Dyeing', hi: 'टेक्सटाइल और डाइंग' },
        mappedProblemIds: ['prob-high-bod-cod', 'prob-shock-toxic-load'],
        mappedProductIds: ['prod-bioboost-etp', 'prod-super-floc-anionic'],
        troubleshootingSteps: {
          en: [
            'Cool hot dye-bath effluent below 40°C and neutralize alkaline pH into 6.8–7.8.',
            'Optimize primary physico-chemical color removal with Super Floc Anionic and augment aeration with Super 24.'
          ],
          hi: [
            'गर्म डाई पानी को 40°C से कम करें और क्षारीय pH को 6.8–7.8 पर लाएं।',
            'रंग हटाने के लिए Super Floc Anionic और COD कम करने के लिए Super 24 का उपयोग करें।'
          ]
        },
        solutionSummary: {
          en: 'Textile ETPs face high temperature, high pH, dyes, and surfactants; temperature/pH control plus Super 24 restores compliance.',
          hi: 'टेक्सटाइल ETP में तापमान, pH और डाई नियंत्रण के साथ Super 24 प्रभावी परिणाम देता है।'
        }
      },
      {
        id: 'sugar_distillery',
        label: { en: 'Sugar & Distillery', hi: 'शुगर और डिस्टिलरी' },
        mappedProblemIds: ['prob-high-bod-cod', 'prob-rotten-egg-smell'],
        mappedProductIds: ['prod-super-ch4', 'prod-bioboost-etp'],
        troubleshootingSteps: {
          en: [
            'Verify anaerobic digester / UASB pH (6.8–7.5) and VFA/alkalinity ratio; seed with Super CH4 if biogas drops.',
            'Polish anaerobic effluent in the aerobic stage with Super 24 and Super Nutrients.'
          ],
          hi: [
            'UASB / एनारोबिक डाइजेस्टर का pH (6.8–7.5) जांचें और बायोगैस बढ़ाने के लिए Super CH4 डालें।',
            'एरोबिक स्टेज में अंतिम COD कम करने के लिए Super 24 और Super Nutrients का उपयोग करें।'
          ]
        },
        solutionSummary: {
          en: 'High-strength sugar/distillery spent wash needs healthy anaerobic methanogenesis (Super CH4) followed by aerobic polishing (Super 24).',
          hi: 'शुगर और डिस्टिलरी में पहले Super CH4 से एनारोबिक ट्रीटमेंट और फिर Super 24 से एरोबिक पॉलिशिंग की जाती है।'
        }
      },
      {
        id: 'paper_pulp',
        label: { en: 'Paper & Pulp', hi: 'पेपर और पल्प' },
        mappedProblemIds: ['prob-high-bod-cod', 'prob-sludge-not-settling'],
        mappedProductIds: ['prod-bioboost-etp', 'prod-super-nutrients', 'prod-flocsettle'],
        troubleshootingSteps: {
          en: [
            'Correct Nitrogen & Phosphorus deficiency (paper effluent is carbon-rich, nutrient-poor) using Super Nutrients.',
            'Dose Super 24 for lignin/cellulose COD breakdown and Super Settler for fiber-sludge settling.'
          ],
          hi: [
            'पेपर ETP में नाइट्रोजन और फॉस्फोरस की कमी पूरी करने के लिए Super Nutrients डालें।',
            'सेल्यूलोज़/COD तोड़ने के लिए Super 24 और स्लज बैठाने के लिए Super Settler उपयोग करें।'
          ]
        },
        solutionSummary: {
          en: 'Paper & pulp effluents are nutrient-starved and high in fibrous COD; balanced nutrients + Super 24 prevent bulking.',
          hi: 'पेपर और पल्प पानी में पोषक तत्वों की कमी होती है; Super Nutrients और Super 24 से बल्किंग रुकती है।'
        }
      },
      {
        id: 'auto_engineering',
        label: { en: 'Automobile & Engineering', hi: 'ऑटोमोबाइल और इंजीनियरिंग' },
        mappedProblemIds: ['prob-oil-grease', 'prob-shock-toxic-load'],
        mappedProductIds: ['prod-lipoclear', 'prod-super-floc-anionic', 'prod-bioboost-etp'],
        troubleshootingSteps: {
          en: [
            'Ensure oil-skimmer and physico-chemical stage remove cutting oils, coolants, and heavy metals upstream.',
            'Dose Super Foam Not for residual emulsified oil and Super 24 for soluble organics.'
          ],
          hi: [
            'कटिंग ऑयल, कूलेंट और भारी धातुओं को प्राइमरी ट्रीटमेंट व ऑयल स्किमर से पहले हटाएं।',
            'बचे हुए तेल के लिए Super Foam Not और COD के लिए Super 24 डालें।'
          ]
        },
        solutionSummary: {
          en: 'Auto/engineering plants discharge emulsified coolants and oils; upstream physico-chemical separation + bio-augmentation is key.',
          hi: 'ऑटोमोबाइल ETP में कूलेंट और तेल को प्राइमरी स्टेज में अलग करके Super 24 से बायोलॉजिकल ट्रीटमेंट करें।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'qb-industry-sector-commercial',
    questionKey: 'industry_sector_commercial',
    question: {
      en: 'What type of commercial facility is this STP serving?',
      hi: 'यह कमर्शियल STP किस प्रकार के परिसर में है?'
    },
    plantTypes: ['commercial_stp'],
    triggerKeywords: ['hotel', 'resort', 'kitchen', 'hospital', 'mall', 'office', 'campus', 'school'],
    options: [
      {
        id: 'hotel_hospitality',
        label: { en: 'Hotel / Resort / Kitchen', hi: 'होटल / रिसॉर्ट / किचन' },
        mappedProblemIds: ['prob-oil-grease', 'prob-rotten-egg-smell'],
        mappedProductIds: ['prod-lipoclear', 'prod-bio-drainx', 'prod-bioclean-stp'],
        troubleshootingSteps: {
          en: [
            'Keep kitchen grease traps clean and dose Bio Drainx / Super Foam Not to digest food fats.',
            'Dose Bio Fresh in aeration to handle peak weekend occupancy loads without odor.'
          ],
          hi: [
            'किचन ग्रीस ट्रैप साफ रखें और चिकनाई पचाने के लिए Bio Drainx / Super Foam Not डालें।',
            'पीक लोड के दौरान बदबू रोकने के लिए एरेशन में Bio Fresh का उपयोग करें।'
          ]
        },
        solutionSummary: {
          en: 'Hotels generate heavy kitchen FOG and fluctuating occupancy loads; upstream grease control + Bio Fresh keeps reuse water odor-free.',
          hi: 'होटलों में किचन की चिकनाई और बदलते लोड के लिए ग्रीस कंट्रोल और Bio Fresh जरूरी है।'
        }
      },
      {
        id: 'hospital_healthcare',
        label: { en: 'Hospital / Healthcare', hi: 'अस्पताल / हेल्थकेयर' },
        mappedProblemIds: ['prob-shock-toxic-load', 'prob-white-foam'],
        mappedProductIds: ['prod-toxshield', 'prod-bioclean-stp'],
        troubleshootingSteps: {
          en: [
            'Check equalization tank for disinfectant/bleach/sanitizer shock from laundry and ward cleaning.',
            'Buffer toxicity with Oxysuper and re-seed with Bio Fresh once free chlorine is zero.'
          ],
          hi: [
            'वार्ड और लॉन्ड्री से आने वाले ब्लीच/डिसइन्फेक्टेंट शॉक के लिए इक्वलाइजेशन टैंक जांचें।',
            'फ्री क्लोरीन शून्य होने पर Oxysuper और Bio Fresh से बायोमास बहाल करें।'
          ]
        },
        solutionSummary: {
          en: 'Hospital STPs frequently experience disinfectant/biocide slugs; Oxysuper protects and restores biological activity.',
          hi: 'अस्पतालों के STP में डिसइन्फेक्टेंट शॉक आम है; Oxysuper और Bio Fresh से प्लांट जल्दी रिकवर होता है।'
        }
      },
      {
        id: 'mall_office',
        label: { en: 'Mall / IT Park / Office', hi: 'मॉल / आईटी पार्क / ऑफिस' },
        mappedProblemIds: ['prob-high-ammonia', 'prob-rotten-egg-smell'],
        mappedProductIds: ['prod-nitromax', 'prod-bioclean-stp'],
        troubleshootingSteps: {
          en: [
            'Account for low weekend/night flow and high restroom urea load (ammonia spikes).',
            'Maintain aeration DO >= 2.5 mg/L and dose Super AMMONIL + Bio Fresh for odor-free flushing/cooling tower reuse.'
          ],
          hi: [
            'वीकेंड/रात के कम फ्लो और हाई अमोनिया लोड के अनुसार एरेशन नियंत्रित करें।',
            'रीसाइक्लिंग पानी को बदबू-मुक्त रखने के लिए Super AMMONIL और Bio Fresh डालें।'
          ]
        },
        solutionSummary: {
          en: 'Office/mall STPs have high restroom urea/ammonia and low-BOD ratios; Super AMMONIL keeps outlet ammonia compliant.',
          hi: 'मॉल और ऑफिस STP में यूरिया/अमोनिया अधिक होता है; Super AMMONIL से अमोनिया नियंत्रित रहता है।'
        }
      },
      {
        id: 'campus_institution',
        label: { en: 'School / University / Campus', hi: 'स्कूल / कॉलेज / कैंपस' },
        mappedProblemIds: ['prob-new-plant-startup', 'prob-rotten-egg-smell'],
        mappedProductIds: ['prod-startup-pro', 'prod-bioclean-stp'],
        troubleshootingSteps: {
          en: [
            'During vacation/low-occupancy periods, keep blowers on intermittent/reduced cycle to avoid biomass starvation.',
            'Re-activate quickly after breaks with Bio Fresh or Super MLSS Booster.'
          ],
          hi: [
            'छुट्टियों के दौरान बायोमास को जीवित रखने के लिए एरेशन को नियंत्रित साइकिल पर चलाएं।',
            'छुट्टियों के बाद प्लांट को जल्दी सक्रिय करने के लिए Bio Fresh या Super MLSS Booster डालें।'
          ]
        },
        solutionSummary: {
          en: 'Campus STPs experience seasonal shutdowns; maintenance dosing after breaks prevents septic odor and washout.',
          hi: 'स्कूल/कैंपस STP में छुट्टियों के बाद री-एक्टिवेशन डोजिंग से बदबू और स्टार्टअप समस्या नहीं होती।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  },
  {
    id: 'qb-industry-sector-domestic',
    questionKey: 'industry_sector_domestic',
    question: {
      en: 'What kind of residential / reuse site is this?',
      hi: 'यह किस प्रकार की आवासीय / रीसाइक्लिंग साइट है?'
    },
    plantTypes: ['domestic_stp', 'grey_water'],
    triggerKeywords: ['apartment', 'society', 'township', 'villa', 'residential', 'flushing', 'gardening'],
    options: [
      {
        id: 'apartment_society',
        label: { en: 'Residential Society / Apartment', hi: 'रेजिडेंशियल सोसायटी / अपार्टमेंट' },
        mappedProblemIds: ['prob-rotten-egg-smell', 'prob-white-foam'],
        mappedProductIds: ['prod-bioclean-stp', 'prod-flocsettle'],
        troubleshootingSteps: {
          en: [
            'Check morning/evening laundry detergent peaks and maintain DO >= 2.0 mg/L.',
            'Dose Bio Fresh to eliminate basement/STP room odor and keep flushing/gardening reuse water clear.'
          ],
          hi: [
            'सुबह-शाम लॉन्ड्री डिटर्जेंट के पीक लोड पर नजर रखें और DO >= 2.0 mg/L बनाए रखें।',
            'बेसमेंट में बदबू रोकने और रीसाइक्लिंग पानी साफ रखने के लिए Bio Fresh डालें।'
          ]
        },
        solutionSummary: {
          en: 'Apartment STPs need odor-free operation and clear water for flushing/gardening; Bio Fresh + Super Settler maintain consistent quality.',
          hi: 'अपार्टमेंट STP में बदबू-मुक्त संचालन और साफ रीसाइक्लिंग पानी के लिए Bio Fresh व Super Settler श्रेष्ठ हैं।'
        }
      },
      {
        id: 'township',
        label: { en: 'Integrated Township', hi: 'टाउनशिप' },
        mappedProblemIds: ['prob-high-bod-cod', 'prob-sludge-not-settling'],
        mappedProductIds: ['prod-bioclean-stp', 'prod-flocsettle', 'prod-nitromax'],
        troubleshootingSteps: {
          en: [
            'Monitor daily MLSS, SV30, and outlet NH3-N across large equalization and aeration basins.',
            'Use Bio Fresh for baseline BOD/odor and Super Settler for clarifier clarity.'
          ],
          hi: [
            'बड़े टैंकों में रोजाना MLSS, SV30 और आउटलेट NH3-N की जांच करें।',
            'नियमित BOD/बदबू नियंत्रण के लिए Bio Fresh और क्लेरिफायर के लिए Super Settler डालें।'
          ]
        },
        solutionSummary: {
          en: 'Large townships benefit from scheduled preventive bio-augmentation to maintain PCB norms and reuse water quality.',
          hi: 'बड़ी टाउनशिप में नियमित बायो-डोजिंग से PCB मानक और रीसाइक्लिंग गुणवत्ता बनी रहती है।'
        }
      },
      {
        id: 'villa_small',
        label: { en: 'Independent Building / Villa', hi: 'इंडिपेंडेंट बिल्डिंग / विला' },
        mappedProblemIds: ['prob-rotten-egg-smell', 'prob-new-plant-startup'],
        mappedProductIds: ['prod-bioclean-stp', 'prod-superflow-liquid'],
        troubleshootingSteps: {
          en: [
            'Ensure compact air pump/blower runs continuously without timer shutoff.',
            'Dose small weekly maintenance charges of Bio Fresh (and Superflow Liquid in kitchen traps).'
          ],
          hi: [
            'सुनिश्चित करें कि छोटा एयर ब्लोअर लगातार चालू रहे।',
            'सप्ताह में एक बार Bio Fresh (और किचन ट्रैप में Superflow Liquid) की छोटी मेंटेनेंस डोज दें।'
          ]
        },
        solutionSummary: {
          en: 'Small packaged STPs have short retention times and recover fast with continuous aeration and weekly Bio Fresh maintenance.',
          hi: 'छोटे पैकेज्ड STP में लगातार एरेशन और साप्ताहिक Bio Fresh डोजिंग से बदबू नहीं होती।'
        }
      }
    ],
    published: true,
    updatedAt: SEED_DATE
  }
];

export const SEED_KNOWLEDGE_BASE: KnowledgeBasePayload = {
  problems: SEED_PROBLEMS,
  products: SEED_PRODUCTS,
  comics: SEED_COMICS,
  questionBank: SEED_QUESTION_BANK
};

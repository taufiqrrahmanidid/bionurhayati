import type {
  CompanyProfileData,
  ProcessStep,
  ProductItem,
  ReactorSpec,
  ServiceItem,
} from '../types/cms';

export const ASSET_PATHS = {
  logo: '/assets/aistudio/BNH_logo_25_bb6afe63.png',
  heroFacility: '/src/assets/images/hero_nature_treatment_1796745053661.jpg',
  techReactor: '/src/assets/images/tech_ewwtp_reactor_1796745056542.jpg',
  organicAgro: '/src/assets/images/product_organic_agro_1796745054030.jpg',
  seawaterMineral: '/src/assets/images/product_seawater_mineral_1796745057062.jpg',
} as const;

export const DEFAULT_COMPANY_PROFILE: CompanyProfileData = {
  companyName: 'PT. BIO NUR HAYATI',
  tagline: 'A Nature Treatment Company',
  heroTitleId: 'Rekayasa Teknologi Pengolahan Limbah & Pemuliaan Alam',
  heroTitleEn: 'Waste Treatment Engineering & Nature Restoration Technology',
  heroSubtitleId:
    'Mengadopsi Siklus Alam Semesta (Natural System) untuk mengonversi limbah dan material organik menjadi sumber daya produktif, lestari, dan bernilai guna tinggi bagi ekosistem.',
  heroSubtitleEn:
    'Adopting the Universal Natural System to convert industrial waste and organic materials into productive, sustainable, and high-value resources for the ecosystem.',
  forewordTitleId: 'Kata Pengantar Manajemen',
  forewordTitleEn: 'Management Foreword',
  forewordBodyId:
    'Pengolahan air limbah, material organik, dan pemanfaatan sumber daya alam tidak lepas dari sebuah hidup sehat, begitu pula sebaliknya—kehidupan yang sehat membutuhkan tata kelola limbah yang tepat agar tidak mencemari lingkungan yang pada akhirnya memengaruhi kualitas hidup kita semua. PT. Bio Nur Hayati hadir dengan filosofi “Pemuliaan Alam”, mengadopsi Siklus Alam Semesta (Natural System) untuk mengonversi limbah dan material organik kembali menjadi sumber daya produktif, lestari, dan bernilai guna tinggi bagi ekosistem.',
  forewordBodyEn:
    'Wastewater treatment, organic material management, and natural resource utilization are inseparable from healthy living—just as healthy living depends on responsible waste stewardship so our environment remains unpolluted. PT. Bio Nur Hayati stands on the philosophy of “Nature Restoration”, adopting the Universal Natural System to transform waste and organic matter back into productive, sustainable, and high-value resources for the ecosystem.',
  aboutBody1Id:
    'PT. Bio Nur Hayati adalah perusahaan rekayasa lingkungan dan pengolahan limbah (A Nature Treatment Company) yang berfokus pada pemulihan ekosistem melalui teknologi pengolahan material organik, pengelolaan air limbah industri, pengelolaan limbah peternakan terintegrasi, serta pemanfaatan potensi alam melalui produk inovasi ekstrak murni air laut.',
  aboutBody1En:
    'PT. Bio Nur Hayati is an environmental engineering and waste treatment company (A Nature Treatment Company) focused on ecosystem restoration through organic material processing, industrial wastewater management, integrated livestock waste treatment, and pure seawater extract innovations.',
  aboutBody2Id:
    'Didirikan atas kesadaran pentingnya kelestarian alam, kami mengadopsi prinsip Natural System (Siklus Alam Semesta): mengembalikan sisa aktivitas produksi dan domestik kembali ke alam dalam kondisi yang aman, produktif, dan bernilai guna tinggi bagi sektor industri, peternakan komersial, maupun pertanian.',
  aboutBody2En:
    'Founded on deep awareness of ecological preservation, we apply the Natural System principle: returning industrial and domestic byproducts safely to nature in productive, high-utility forms for manufacturing, commercial livestock, and agriculture.',
  visionId: [
    'Turut menjaga kelestarian alam.',
    'Mengembangkan Natural System (Siklus Alam Semesta).',
    'Pemuliaan Alam sebagai gaya hidup.',
  ],
  visionEn: [
    'Actively preserving the natural environment.',
    'Developing the Universal Natural System.',
    'Making Nature Restoration an everyday way of life.',
  ],
  missionId: [
    'Menumbuhkan kesadaran dan tanggung jawab terhadap lingkungan.',
    'Menekan biaya hidup dan operasional melalui pelestarian alam.',
    'Menumbuhkan pola hidup sehat, tanggap, dan peduli lingkungan.',
    'Mengembangkan teknologi berbasis PEMULIAAN ALAM.',
  ],
  missionEn: [
    'Fostering environmental awareness and stewardship.',
    'Lowering living and operational costs through ecological preservation.',
    'Cultivating a healthy, responsive, and environmentally conscious lifestyle.',
    'Engineering practical technology rooted in Nature Restoration.',
  ],
  philosophyId:
    'Kami percaya bahwa setiap sisa dari aktivitas kehidupan memiliki tempatnya kembali di alam. Melalui teknologi yang selaras dengan hukum alam, kami memuliakan lingkungan untuk kehidupan yang lebih sehat, mandiri, dan berkelanjutan bagi generasi masa depan.',
  philosophyEn:
    'We believe every byproduct of human activity belongs back in nature in a clean, beneficial form. Through technology aligned with natural law, we restore the environment for healthier, self-reliant, and sustainable living for future generations.',
  ewwtpDescId:
    'Proses destabilisasi kontaminan, partikel tersuspensi, dan emulsi menggunakan arus listrik searah (DC) melalui elektrode reaktif. Mendorong reaksi oksidasi-reduksi yang mengkoagulasikan polutan secara cepat tanpa ketergantungan pada bahan kimia berbahaya.',
  ewwtpDescEn:
    'Electro-coagulation destabilizes contaminants, suspended solids, and emulsions using direct current (DC) across reactive electrodes—driving rapid oxidation-reduction coagulation without reliance on hazardous chemical coagulants.',
  ewtpDescId:
    'Teknologi purifikasi lanjutan untuk mengolah air hasil proses EWWTP maupun sumber air baku bermasalah (berbau, berwarna, dan lengket) menjadi air bersih yang layak pakai kembali (water re-use) untuk kebutuhan operasional maupun industri.',
  ewtpDescEn:
    'Advanced purification engineered to polish EWWTP effluent or challenging raw water sources (odor, discoloration, stickiness) into clean, reusable process water for industrial and operational circulation.',
  whatsappNumber: '628113337383',
  whatsappDisplay: '0811 333 7383',
  email: 'asktobnh@gmail.com',
  serviceCoverageId: 'Nasional — Industri, Peternakan & Agro',
  serviceCoverageEn: 'Nationwide — Industrial, Livestock & Agro',
  safetyWarningId:
    'PERINGATAN: Hanya untuk pemakaian luar, jangan terkena kelopak mata, jangan diminum.',
  safetyWarningEn:
    'WARNING: For external use only. Avoid contact with eyes. Do not ingest.',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-organic',
    order: 1,
    code: '01',
    metaId: 'Nitrogen (N) ±10% · Pemulihan Tanah',
    metaEn: 'Nitrogen (N) ±10% · Soil Restoration',
    titleId: 'Pengolahan Material Organik — POC & POP',
    titleEn: 'Organic Material Processing — Liquid & Solid Bio-Fertilizer',
    descriptionId:
      'Transformasi material organik dan biomassa menjadi Pupuk Organik Padat (POP) dan Pupuk Organik Cair (POC) unggulan dengan kandungan Nitrogen (N) kurang lebih 10% untuk pemulihan unsur hara dan kesuburan tanah secara alami.',
    descriptionEn:
      'Transforming organic matter and biomass into high-grade Solid Organic Fertilizer (POP) and Liquid Organic Fertilizer (POC) with approximately 10% Nitrogen (N) to restore soil nutrients and natural fertility.',
    ctaLabelId: 'Lihat Katalog POP & POC',
    ctaLabelEn: 'Explore POP & POC Catalog',
    targetSection: 'produk',
  },
  {
    id: 'srv-wastewater',
    order: 2,
    code: '02',
    metaId: 'EWWTP & EWTP · 50–520 m³/hari',
    metaEn: 'EWWTP & EWTP · 50–520 m³/day',
    titleId: 'Pengelolaan Air Limbah Industri',
    titleEn: 'Industrial Wastewater Management',
    descriptionId:
      'Rekayasa sistem IPAL modern berbasis teknologi EWWTP (Elektro-koagulasi) dan EWTP untuk mereduksi parameter COD, BOD, TSS, logam berat, dan zat warna secara efektif, aman, dan memenuhi standar baku mutu lingkungan.',
    descriptionEn:
      'Modern WWTP engineering built on EWWTP (Electro-coagulation) and EWTP to reliably reduce COD, BOD, TSS, heavy metals, and color pigments while meeting environmental discharge standards.',
    ctaLabelId: 'Simulasi Kapasitas Reaktor',
    ctaLabelEn: 'Simulate Reactor Capacity',
    targetSection: 'teknologi',
  },
  {
    id: 'srv-livestock',
    order: 3,
    code: '03',
    metaId: 'Sapi, Ayam Broiler & Layer',
    metaEn: 'Cattle, Broiler & Layer Farms',
    titleId: 'Pengelolaan Limbah Peternakan',
    titleEn: 'Integrated Livestock Waste Management',
    descriptionId:
      'Solusi penanganan limbah terpadu untuk peternakan Sapi, Ayam Broiler, dan Ayam Layer guna mengeliminasi bau amonia menyengat, menekan populasi lalat, serta mengonversi limbah menjadi pupuk organik bermutu tinggi.',
    descriptionEn:
      'End-to-end waste treatment for cattle, broiler, and layer poultry operations—eliminating harsh ammonia odor, curbing fly populations, and converting manure into nutrient-rich organic fertilizer.',
    ctaLabelId: 'Konsultasi Limbah Peternakan',
    ctaLabelEn: 'Consult Livestock Solutions',
    targetSection: 'kontak',
  },
  {
    id: 'srv-protein',
    order: 4,
    code: '04',
    metaId: '40–50% Protein · Larva BSF & Mikroba',
    metaEn: '40–50% Protein · BSF Larvae & Microbes',
    titleId: 'Sumber Alternatif Protein Tinggi',
    titleEn: 'High-Protein Alternative Bioconversion',
    descriptionId:
      'Biokonversi biomassa dan material organik melalui organisme pengurai (larva BSF & mikroba) untuk memproduksi sumber protein alternatif berkualitas tinggi (40–50% protein) bagi pakan ternak serta bahan pengaya pupuk organik.',
    descriptionEn:
      'Bioconversion of organic biomass via Black Soldier Fly (BSF) larvae and beneficial microbes to yield 40–50% high-protein animal feed supplements and organic nutrient enhancers.',
    ctaLabelId: 'Ajukan Kemitraan Biokonversi',
    ctaLabelEn: 'Inquire Bioconversion Partnership',
    targetSection: 'kontak',
  },
];

export const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-pop',
    order: 1,
    category: 'fertilizer',
    metaId: 'Nitrogen (N) ±10% · 100% Organik',
    metaEn: 'Nitrogen (N) ±10% · 100% Organic',
    nameId: 'Pupuk Organik Padat (POP)',
    nameEn: 'Solid Organic Fertilizer (POP)',
    subtitleId: 'Nutrisi Tanah Granular Kaya Unsur Hara',
    subtitleEn: 'Nutrient-Rich Granular Soil Restoration Formula',
    descriptionId:
      'Formulasi pupuk organik padat matang hasil konversi material organik yang diperkaya mikroba fungsional dan asam humat dengan kandungan Nitrogen (N) kurang lebih 10%.',
    descriptionEn:
      'Matured solid organic fertilizer engineered from converted biomass, enriched with functional soil microbes, humic acid, and approximately 10% natural Nitrogen (N).',
    compositionId: 'Nitrogen (N) ±10%, Asam Humat, Mikroba Fungsional, Bahan Organik Murni',
    compositionEn: 'Nitrogen (N) ±10%, Humic Acid, Functional Microbes, Pure Organic Matter',
    usageId: 'Cocok untuk tanaman pangan, hortikultura, dan perkebunan (sawit, kopi, karet).',
    usageEn: 'Ideal for food crops, horticulture, and commercial plantations (oil palm, coffee, rubber).',
    highlightsId: [
      'Memperbaiki struktur fisik, kimia, dan biologi tanah secara berkelanjutan',
      'Meningkatkan Kapasitas Tukar Kation (KTK) & daya ikat air tanah',
      'Pelepasan unsur hara secara perlahan (controlled release)',
      'Teruji laboratorium dan 100% bahan organik alami',
    ],
    highlightsEn: [
      'Sustainably restores physical, chemical, and biological soil structure',
      'Boosts Cation Exchange Capacity (CEC) and soil moisture retention',
      'Provides steady, controlled-release nutrient availability',
      'Laboratory tested and formulated from 100% natural organic inputs',
    ],
    imageUrl: ASSET_PATHS.organicAgro,
  },
  {
    id: 'prod-poc',
    order: 2,
    category: 'fertilizer',
    metaId: 'Nitrogen (N) ±10% · Bio-Stimulan Aktif',
    metaEn: 'Nitrogen (N) ±10% · Active Bio-Stimulant',
    nameId: 'Pupuk Organik Cair (POC)',
    nameEn: 'Liquid Organic Fertilizer (POC)',
    subtitleId: 'Formula Cair Konsentrat & Bio-Stimulan Alami',
    subtitleEn: 'Concentrated Liquid Bio-Nutrient & Growth Stimulant',
    descriptionId:
      'Pupuk cair organik hasil fermentasi terkontrol yang kaya Nitrogen (N) kurang lebih 10%, asam amino, unsur hara mikro esensial, dan zat pengatur tumbuh (ZPT) alami.',
    descriptionEn:
      'Controlled-fermentation liquid organic fertilizer packed with approximately 10% Nitrogen (N), amino acids, essential micronutrients, and natural plant growth regulators.',
    compositionId: 'Nitrogen (N) ±10%, Asam Amino, Unsur Hara Mikro Esensial, ZPT Alami',
    compositionEn: 'Nitrogen (N) ±10%, Amino Acids, Essential Micronutrients, Natural PGR',
    usageId: 'Praktis diaplikasikan melalui metode kocor perakaran maupun semprot kabut (foliar).',
    usageEn: 'Easy application via root drenching or fine foliar mist spraying.',
    highlightsId: [
      'Penyerapan unsur hara sangat cepat melalui jaringan akar dan stomata daun',
      'Merangsang pertumbuhan vegetatif, perakaran aktif, dan pembungaan',
      'Meningkatkan daya tahan tanaman terhadap stres lingkungan & cuaca',
      'Efisien untuk pertanian intensif dan perkebunan skala luas',
    ],
    highlightsEn: [
      'Rapid nutrient absorption through both root networks and leaf stomata',
      'Stimulates vigorous vegetative growth, active rooting, and flowering',
      'Strengthens crop resilience against environmental and weather stress',
      'Cost-efficient for intensive farming and large-scale plantations',
    ],
    imageUrl: ASSET_PATHS.organicAgro,
  },
  {
    id: 'prod-magnesium',
    order: 3,
    category: 'seawater',
    metaId: 'Transdermal Therapy · Ekstrak Air Laut',
    metaEn: 'Transdermal Therapy · Pure Seawater Extract',
    nameId: 'Pasta Magnesium Chlorida',
    nameEn: 'Magnesium Chloride Paste',
    subtitleId: 'Material Treatment Kesehatan Tubuh Luar',
    subtitleEn: 'External Transdermal Mineral Body Care',
    descriptionId:
      'Pasta mineral murni hasil ekstraksi air laut berkadar magnesium alami tinggi, diformulasikan khusus sebagai material treatment kesehatan tubuh luar secara transdermal untuk merelaksasi otot tegang, meredakan kram, pegal-pegal, nyeri sendi, serta mendukung detoksifikasi kulit.',
    descriptionEn:
      'Pure mineral paste extracted from seawater rich in natural magnesium, formulated specifically for external transdermal therapy to relax tense muscles, relieve cramps, body aches, and joint soreness while supporting natural skin detoxification.',
    compositionId: '100% Mineral Magnesium Chlorida Alami Hasil Ekstraksi Murni Air Laut',
    compositionEn: '100% Pure Natural Magnesium Chloride Extracted from Seawater',
    usageId: 'Aplikasikan sebagai balur, kompres, atau masker tubuh luar secara merata.',
    usageEn: 'Apply evenly as an external body rub, compress, or mineral body mask.',
    highlightsId: [
      '100% mineral murni alami hasil ekstraksi air laut',
      'Konsistensi lembut, stabil, dan cepat meresap melalui pori kulit',
      'Membantu relaksasi otot, meredakan kram, pegal, dan nyeri sendi',
      'Mendukung regenerasi dan detoksifikasi sel kulit luar',
    ],
    highlightsEn: [
      '100% pure natural mineral derived from seawater extraction',
      'Smooth, stable consistency with rapid transdermal absorption',
      'Relaxes tight muscles and eases cramps, fatigue, and joint discomfort',
      'Supports natural external skin cell regeneration and detoxification',
    ],
    imageUrl: ASSET_PATHS.seawaterMineral,
  },
  {
    id: 'prod-disinfectant',
    order: 4,
    category: 'seawater',
    metaId: 'Non-Alkohol · Konsentrat 1:9',
    metaEn: 'Alcohol-Free · 1:9 Concentrate',
    nameId: 'Disinfectant Spray',
    nameEn: 'Natural Disinfectant Spray',
    subtitleId: 'Teknologi Elektro-Oksidasi Air Laut',
    subtitleEn: 'Seawater Electro-Oxidation Surface Sanitizer',
    descriptionId:
      'Disinfektan ramah lingkungan bebas alkohol yang membunuh kuman, bakteri, dan patogen secara cepat tanpa meninggalkan residu kimia berbahaya.',
    descriptionEn:
      'Eco-friendly, alcohol-free disinfectant powered by seawater electro-oxidation to eliminate germs, bacteria, and pathogens rapidly without harmful chemical residue.',
    compositionId: 'NaOCl, H₂O₂ (Ekstrak Murni Air Laut)',
    compositionEn: 'NaOCl, H₂O₂ (Pure Seawater Extract)',
    usageId: 'Diencerkan dengan air bersih (rasio 1:9), lalu semprotkan merata pada permukaan media atau benda.',
    usageEn: 'Dilute with clean water at a 1:9 ratio, then spray evenly across target surfaces or equipment.',
    highlightsId: [
      'Bebas alkohol dan larut sempurna dalam air',
      'Efektif membasmi bakteri dan patogen secara cepat',
      'Tidak korosif pada penggunaan wajar',
      'Aman bagi ekosistem dan tanpa residu kimia berbahaya',
    ],
    highlightsEn: [
      'Alcohol-free and completely water-soluble',
      'Rapidly neutralizes surface bacteria and pathogens',
      'Non-corrosive under standard usage dilutions',
      'Environmentally safe with zero hazardous chemical residue',
    ],
    imageUrl: ASSET_PATHS.seawaterMineral,
  },
  {
    id: 'prod-sanitizer',
    order: 5,
    category: 'seawater',
    metaId: '100% Bebas Alkohol · Dengan Gliserin',
    metaEn: '100% Alcohol-Free · With Glycerin',
    nameId: 'Hand Sanitizer Alami',
    nameEn: 'Natural Hand Sanitizer',
    subtitleId: 'Pembersih Tangan Higienis & Lembut di Kulit',
    subtitleEn: 'Gentle Marine-Derived Moisturizing Hand Sanitizer',
    descriptionId:
      'Pembersih tangan higienis berbasis ekstraksi air laut modern dengan tambahan gliserin alami sehingga lembut di kulit, melembapkan tanpa iritasi, dan tidak lengket.',
    descriptionEn:
      'Hygienic hand cleanser crafted from modern seawater extraction paired with natural glycerin—keeping hands soft, moisturized, non-sticky, and irritation-free.',
    compositionId: 'NaOCl, H₂O₂, Gliserin sebagai Pelembap Alami',
    compositionEn: 'NaOCl, H₂O₂, Natural Moisturizing Glycerin',
    usageId: 'Semprotkan atau tuangkan pada telapak tangan, ratakan ke seluruh permukaan hingga kering alami.',
    usageEn: 'Spray or dispense onto palms and rub across hands until naturally dry.',
    highlightsId: [
      '100% bebas alkohol, tidak membuat kulit kering',
      'Diperkaya gliserin alami untuk menjaga kelembapan kulit',
      'Formula ringan, tidak lengket, dan nyaman dipakai rutin',
      'Aman untuk aktivitas harian keluarga maupun perkantoran',
    ],
    highlightsEn: [
      '100% alcohol-free formula prevents dry or cracked skin',
      'Enriched with natural glycerin for lasting skin hydration',
      'Lightweight, non-sticky feel ideal for frequent daily use',
      'Gentle hygiene for households, workplaces, and commercial facilities',
    ],
    imageUrl: ASSET_PATHS.seawaterMineral,
  },
];

export const DEFAULT_REACTORS: ReactorSpec[] = [
  {
    id: 'reactor-50',
    order: 1,
    capacityM3: 50,
    wasteModel: 'D 15 S / F',
    cleanModel: 'W 15 S / F',
    powerSpec: '2 x 900 W',
  },
  {
    id: 'reactor-120',
    order: 2,
    capacityM3: 120,
    wasteModel: 'D 55 S / F',
    cleanModel: 'W 55 S / F',
    powerSpec: '2 x 1500 W',
  },
  {
    id: 'reactor-240',
    order: 3,
    capacityM3: 240,
    wasteModel: 'D 100 S / F',
    cleanModel: 'W 100 S / F',
    powerSpec: '2 x 2500 W',
  },
  {
    id: 'reactor-520',
    order: 4,
    capacityM3: 520,
    wasteModel: 'D 240 S / F',
    cleanModel: 'W 240 S / F',
    powerSpec: '2 x 3500 W',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: 1,
    shortTitleId: 'Bak Penampung Air Limbah',
    shortTitleEn: 'Equalization Tank',
    titleId: 'Bak Penampung Air Limbah (Equalization Tank)',
    titleEn: 'Wastewater Equalization Tank',
    descriptionId:
      'Menampung dan menghomogenkan fluktuasi debit serta konsentrasi air limbah dari berbagai jalur produksi maupun operasional sebelum masuk ke unit pemrosesan utama.',
    descriptionEn:
      'Collects and homogenizes flow rate and pollutant concentration fluctuations from diverse production or operational streams prior to main treatment.',
    paramId: 'Stabilisasi Debit & pH',
    paramEn: 'Flow & pH Stabilization',
  },
  {
    step: 2,
    shortTitleId: 'Bar Screen & Pemisah Padatan',
    shortTitleEn: 'Bar Screen & Solid Separator',
    titleId: 'Bar Screen & Pemisah Padatan Kasar',
    titleEn: 'Bar Screen & Coarse Solid Separation',
    descriptionId:
      'Menyaring material padatan berukuran besar, serat kasar, atau sampah non-terlarut secara mekanis untuk melindungi kinerja elektrode dan pompa reaktor.',
    descriptionEn:
      'Mechanically screens coarse solids, fibers, and undissolved debris to safeguard downstream pumps and reactive electro-coagulation plates.',
    paramId: 'Filtrasi Mekanis Awal',
    paramEn: 'Primary Mechanical Screening',
  },
  {
    step: 3,
    shortTitleId: 'Reaktor EWWTP (20–60 Menit)',
    shortTitleEn: 'EWWTP Reactor (20–60 Min)',
    titleId: 'Reaktor Utama EWWTP (Waktu Retensi 20–60 Menit)',
    titleEn: 'EWWTP Main Reactor (20–60 Min Retention)',
    descriptionId:
      'Inti proses elektro-koagulasi menggunakan arus listrik searah (DC). Mendestabilisasi muatan koloid polutan, logam berat, dan zat warna hingga membentuk flok mikro tanpa bahan kimia berbahaya.',
    descriptionEn:
      'Core direct-current (DC) electro-coagulation chamber. Destabilizes colloidal pollutants, heavy metals, and dyes into cohesive micro-flocs without hazardous chemicals.',
    paramId: 'Elektro-Koagulasi DC',
    paramEn: 'DC Electro-Coagulation',
  },
  {
    step: 4,
    shortTitleId: 'Bak Pengendapan Akhir',
    shortTitleEn: 'Final Clarifier Basin',
    titleId: 'Bak Pengendapan Akhir (Clarifier)',
    titleEn: 'Final Clarification & Settling Basin',
    descriptionId:
      'Memisahkan flok kontaminan yang telah menggumpal dari air olahan jernih. Volume lumpur (sludge) yang dihasilkan jauh lebih sedikit dan stabil dibanding metode kimia konvensional.',
    descriptionEn:
      'Separates coagulated flocs from clarified water. Produces significantly lower, more stable sludge volume compared to conventional chemical flocculation.',
    paramId: 'Separasi Padat-Cair',
    paramEn: 'Solid-Liquid Separation',
  },
  {
    step: 5,
    shortTitleId: 'Filter & Unit Re-Use / EWTP',
    shortTitleEn: 'Polishing Filter & EWTP Re-Use',
    titleId: 'Filter Lanjutan & Unit Re-Use / EWTP',
    titleEn: 'Advanced Filtration & EWTP Water Re-Use',
    descriptionId:
      'Purifikasi tahap akhir melalui media filtrasi khusus dan unit EWTP untuk menghilangkan sisa bau, warna, serta rasa lengket sehingga air memenuhi baku mutu atau siap digunakan kembali (water re-use).',
    descriptionEn:
      'Final polishing via specialty filtration media and EWTP purification to remove residual odor, color, and tackiness—meeting discharge compliance or enabling closed-loop water re-use.',
    paramId: 'Water Re-Use / Baku Mutu',
    paramEn: 'Water Re-Use / Compliance',
  },
];

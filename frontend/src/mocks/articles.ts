import type { Article, ArticleSeed, ArticleStatus, Location } from "@/types";
import { mockAuthors, mockCategories, mockTags } from "@/mocks/categories";
import { mockLocations } from "@/mocks/locations";

const seeds: ArticleSeed[] = [
  { title: "राइट टाउन में सुबह के समय बदला यातायात मार्ग", slug: "wright-town-morning-traffic-route-update", excerpt: "शहर के व्यस्त हिस्से में सुबह की आवाजाही सुगम रखने के लिए यातायात व्यवस्था में बदलाव किया गया।", categorySlug: "trending", areaSlug: "wright-town", tagSlugs: ["traffic", "transport"] },
  { title: "नेपियर टाउन में चोरी की शिकायत, जांच में जुटी पुलिस", slug: "napier-town-theft-complaint-police-investigation", excerpt: "स्थानीय निवासियों की शिकायत के बाद पुलिस ने मौके की जानकारी जुटाकर जांच शुरू की।", categorySlug: "apradh", areaSlug: "napier-town", tagSlugs: ["police", "public-safety"] },
  { title: "रानीताल में स्थानीय कलाकारों की शाम", slug: "ranital-local-artists-evening", excerpt: "शहर के कलाकारों ने संगीत और रंगमंच की प्रस्तुतियों के साथ दर्शकों को जोड़ा।", categorySlug: "manoranjan", areaSlug: "ranital", tagSlugs: ["culture", "festival"] },
  { title: "ग्वारीघाट मार्ग पर सुरक्षा जांच के बाद यातायात बहाल", slug: "gwarighat-road-safety-check-traffic-restored", excerpt: "सुरक्षा जांच पूरी होने के बाद मार्ग पर वाहनों की आवाजाही सामान्य कर दी गई।", categorySlug: "durghatna", areaSlug: "gwarighat", tagSlugs: ["traffic", "public-safety"] },
  { title: "नागरिक सुविधाओं पर वार्ड बैठक में उठे सवाल", slug: "ward-meeting-civic-services-questions", excerpt: "बैठक में सफाई, पेयजल और सड़क मरम्मत से जुड़ी स्थानीय प्राथमिकताओं पर चर्चा हुई।", categorySlug: "rajniti", areaSlug: "civil-lines", tagSlugs: ["municipal-corporation", "civic-issue"] },
  { title: "गढ़ा की स्कूल टीम ने जिला स्तरीय मुकाबला जीता", slug: "garha-school-team-wins-district-match", excerpt: "स्कूल की टीम ने शानदार तालमेल दिखाते हुए जिला स्तरीय प्रतियोगिता में जीत दर्ज की।", categorySlug: "khel", areaSlug: "garha", tagSlugs: ["sports", "students"] },
  { title: "गोरखपुर में विद्यार्थियों के लिए प्रवेश सहायता शिविर", slug: "gorakhpur-student-admission-help-camp", excerpt: "शिविर में विद्यार्थियों को आवेदन प्रक्रिया और जरूरी दस्तावेजों की जानकारी दी गई।", categorySlug: "shiksha", areaSlug: "gorakhpur", tagSlugs: ["education", "students"] },
  { title: "सदर बाज़ार में सप्ताहांत ग्राहकों की बढ़ी आवाजाही", slug: "sadar-market-weekend-footfall-rises", excerpt: "स्थानीय दुकानदारों के मुताबिक सप्ताहांत पर खरीदारी के लिए अधिक लोग बाजार पहुंचे।", categorySlug: "karobar", areaSlug: "sadar", tagSlugs: ["market", "civic-issue"] },
  { title: "हनुमानताल में उत्सव की तैयारियों को लेकर बैठक", slug: "hanumantal-festival-preparations-meeting", excerpt: "आयोजन से पहले सफाई, रोशनी और भीड़ प्रबंधन की व्यवस्थाओं पर चर्चा की गई।", categorySlug: "dharm", areaSlug: "hanumantal", tagSlugs: ["festival", "municipal-corporation"] },
  { title: "बरगी के आसपास घूमने लायक सात प्राकृतिक ठिकाने", slug: "seven-natural-getaways-near-bargi", excerpt: "बरगी और आसपास के इलाकों की हरियाली और जलाशयों से जुड़े आकर्षक ठिकानों पर एक नज़र।", categorySlug: "web-stories", areaSlug: "bargi", tagSlugs: ["environment", "weather"] },
  { title: "मदन महल स्टेशन के पास पार्किंग व्यवस्था में बदलाव", slug: "madan-mahal-station-parking-arrangement-update", excerpt: "यात्रियों की सुविधा के लिए स्टेशन के आसपास पार्किंग और पिक-अप व्यवस्था को नए सिरे से तय किया गया।", categorySlug: "trending", areaSlug: "madan-mahal", tagSlugs: ["transport", "traffic"] },
  { title: "घमापुर में वाहन चोरी के मामले में पूछताछ जारी", slug: "ghamapur-vehicle-theft-inquiry-continues", excerpt: "वाहन चोरी की शिकायत मिलने के बाद पुलिस आसपास के इलाकों से जानकारी जुटा रही है।", categorySlug: "apradh", areaSlug: "ghamapur", tagSlugs: ["police", "public-safety"] },
  { title: "कटंगा में बच्चों के लिए खुला नाट्य कार्यशाला मंच", slug: "katanga-children-theatre-workshop", excerpt: "कार्यशाला में बच्चों ने अभिनय, कहानी और मंच प्रस्तुति की बुनियादी बातें सीखीं।", categorySlug: "manoranjan", areaSlug: "katanga", tagSlugs: ["culture", "students"] },
  { title: "अधारताल चौराहे पर सड़क सुरक्षा जागरूकता अभियान", slug: "adhartal-intersection-road-safety-campaign", excerpt: "अभियान के दौरान वाहन चालकों को हेलमेट, संकेतों और सुरक्षित गति के बारे में जागरूक किया गया।", categorySlug: "durghatna", areaSlug: "adhartal", tagSlugs: ["traffic", "public-safety"] },
  { title: "रांझी क्षेत्र की पेयजल समस्या पर जनप्रतिनिधियों से चर्चा", slug: "ranjhi-water-supply-issue-discussion", excerpt: "स्थानीय लोगों ने नियमित जलापूर्ति की मांग रखी और समाधान के लिए विभागीय बैठक की जानकारी दी गई।", categorySlug: "rajniti", areaSlug: "ranjhi", tagSlugs: ["civic-issue", "municipal-corporation"] },
  { title: "विजय नगर के खिलाड़ियों ने संभागीय प्रतियोगिता में पदक जीते", slug: "vijay-nagar-athletes-medals-divisional-event", excerpt: "क्षेत्र के खिलाड़ियों ने अलग-अलग स्पर्धाओं में पदक जीतकर शहर का नाम रोशन किया।", categorySlug: "khel", areaSlug: "vijay-nagar", tagSlugs: ["sports", "students"] },
  { title: "रिछाई के विद्यार्थियों के लिए विज्ञान प्रदर्शनी", slug: "richhai-students-science-exhibition", excerpt: "प्रदर्शनी में विद्यार्थियों ने पर्यावरण, ऊर्जा और रोजमर्रा की तकनीक पर मॉडल प्रस्तुत किए।", categorySlug: "shiksha", areaSlug: "richhai", tagSlugs: ["education", "students", "environment"] },
  { title: "बलदेवबाग के व्यापारियों ने बाजार सफाई पर रखी बात", slug: "baldevbagh-traders-market-cleanliness", excerpt: "व्यापारियों ने कचरा संग्रह और बाजार की नियमित सफाई के लिए बेहतर व्यवस्था की मांग की।", categorySlug: "karobar", areaSlug: "baldevbagh", tagSlugs: ["market", "civic-issue"] },
  { title: "ग्वारीघाट में घाटों की सफाई और रोशनी की तैयारी", slug: "gwarighat-ghat-cleaning-lighting-arrangements", excerpt: "आगामी आयोजन को देखते हुए घाट क्षेत्र में सफाई और रोशनी की व्यवस्थाओं का निरीक्षण किया गया।", categorySlug: "dharm", areaSlug: "gwarighat", tagSlugs: ["festival", "municipal-corporation"] },
  { title: "पाटन के आसपास बारिश के बाद दिखे पांच खूबसूरत नज़ारे", slug: "five-scenic-spots-after-rain-near-patan", excerpt: "बारिश के बाद पाटन और आसपास के ग्रामीण इलाकों में हरियाली और जलधाराओं का सुंदर नज़ारा दिखा।", categorySlug: "web-stories", areaSlug: "patan", tagSlugs: ["weather", "environment"] },
  { title: "सिविल लाइंस में सुबह की सैर के लिए सुरक्षित मार्ग तय", slug: "civil-lines-morning-walk-safe-route", excerpt: "सुबह टहलने वालों की सुविधा को देखते हुए प्रमुख रास्तों पर संकेत और सुरक्षित पार-पथ चिह्नित किए गए।", categorySlug: "trending", areaSlug: "civil-lines", tagSlugs: ["traffic", "public-safety"] },
  { title: "गोहलपुर में ऑनलाइन ठगी की शिकायत पर जांच", slug: "gohalpur-online-fraud-complaint-inquiry", excerpt: "शिकायतकर्ता से जानकारी लेकर पुलिस ने डिजिटल लेनदेन से जुड़े तथ्यों की पड़ताल शुरू की।", categorySlug: "apradh", areaSlug: "gohalpur", tagSlugs: ["police", "public-safety"] },
  { title: "मदन महल में लोक संगीत कार्यक्रम को मिला अच्छा प्रतिसाद", slug: "madan-mahal-folk-music-program-response", excerpt: "स्थानीय कलाकारों की प्रस्तुतियों में लोक धुनों और शहर की सांस्कृतिक पहचान की झलक देखने को मिली।", categorySlug: "manoranjan", areaSlug: "madan-mahal", tagSlugs: ["culture", "festival"] },
  { title: "खमरिया मार्ग पर मरम्मत के दौरान वाहनों की धीमी रफ्तार", slug: "khamaria-road-repair-slow-traffic", excerpt: "सड़क मरम्मत के चलते कुछ समय के लिए वाहनों की रफ्तार धीमी रही और यात्रियों को वैकल्पिक रास्ते सुझाए गए।", categorySlug: "durghatna", areaSlug: "khamaria", tagSlugs: ["traffic", "transport"] },
  { title: "शास्त्री ब्रिज क्षेत्र के विकास कार्यों की समीक्षा", slug: "shastri-bridge-area-development-review", excerpt: "समीक्षा बैठक में सड़क, नाली और पैदल यात्रियों की सुविधाओं से जुड़े कामों की प्रगति देखी गई।", categorySlug: "rajniti", areaSlug: "shastri-bridge", tagSlugs: ["municipal-corporation", "civic-issue"] },
  { title: "उखरी की युवा टीम ने फुटबॉल लीग में दर्ज की जीत", slug: "ukhri-youth-team-football-league-win", excerpt: "उखरी की टीम ने तेज खेल और मजबूत रक्षा के दम पर स्थानीय फुटबॉल लीग का मुकाबला अपने नाम किया।", categorySlug: "khel", areaSlug: "ukhri", tagSlugs: ["sports", "students"] },
  { title: "चेरीताल स्कूल में करियर मार्गदर्शन सत्र", slug: "cherital-school-career-guidance-session", excerpt: "विशेषज्ञों ने विद्यार्थियों से पढ़ाई की योजना, कौशल और आगे के विकल्पों पर बातचीत की।", categorySlug: "shiksha", areaSlug: "cherital", tagSlugs: ["education", "students"] },
  { title: "सुहागी के छोटे कारोबारों में त्योहार से पहले रौनक", slug: "suhagi-small-businesses-festival-season", excerpt: "स्थानीय दुकानों में त्योहार से पहले सजावट और घरेलू सामान की खरीदारी बढ़ने लगी है।", categorySlug: "karobar", areaSlug: "suhagi", tagSlugs: ["market", "festival"] },
  { title: "गुप्तेश्वर मंदिर क्षेत्र में भीड़ प्रबंधन की व्यवस्था", slug: "gupteshwar-temple-crowd-management", excerpt: "श्रद्धालुओं की सुविधा के लिए प्रवेश, निकास और पैदल आवाजाही के रास्तों को व्यवस्थित किया गया।", categorySlug: "dharm", areaSlug: "gupteshwar", tagSlugs: ["festival", "public-safety"] },
  { title: "शहपुरा की झीलों और पहाड़ियों पर दिखी सर्दियों की धूप", slug: "winter-sunshine-lakes-hills-near-shahpura", excerpt: "सर्दियों की साफ सुबह में शहपुरा के आसपास की झीलों और पहाड़ियों पर पर्यटकों की आवाजाही रही।", categorySlug: "web-stories", areaSlug: "shahpura", tagSlugs: ["weather", "environment"] },
  { title: "सदर में शाम के व्यस्त समय के लिए नई यातायात योजना", slug: "sadar-evening-peak-traffic-plan", excerpt: "व्यस्त समय में जाम कम करने के लिए प्रमुख मोड़ों पर यातायात संकेत और मार्गदर्शन बढ़ाया गया।", categorySlug: "trending", areaSlug: "sadar", tagSlugs: ["traffic", "transport"] },
  { title: "हनुमानताल इलाके में मारपीट की सूचना, पुलिस ने दर्ज किए बयान", slug: "hanumantal-assault-report-police-statements", excerpt: "स्थानीय विवाद की सूचना पर पुलिस ने संबंधित लोगों के बयान दर्ज कर मामले की जांच शुरू की।", categorySlug: "apradh", areaSlug: "hanumantal", tagSlugs: ["police", "public-safety"] },
  { title: "सिविल लाइंस में खुले मंच पर कविता और संगीत की प्रस्तुतियां", slug: "civil-lines-open-stage-poetry-music", excerpt: "खुले मंच पर शहर के नए और अनुभवी कलाकारों ने कविता, संगीत और कहानी सुनाई।", categorySlug: "manoranjan", areaSlug: "civil-lines", tagSlugs: ["culture", "festival"] },
  { title: "तिलवारा पुल के पास सावधानी संकेत बढ़ाए गए", slug: "tilwara-bridge-safety-signs-added", excerpt: "यात्रियों की सुरक्षा के लिए पुल के पास चेतावनी संकेत और रात में दिखाई देने वाले चिन्ह लगाए गए।", categorySlug: "durghatna", areaSlug: "tilwara", tagSlugs: ["traffic", "public-safety"] },
  { title: "बड़ा फुहारा क्षेत्र के बाजार सुधार पर चर्चा", slug: "bada-fuhara-market-improvement-discussion", excerpt: "स्थानीय व्यापारियों और निवासियों ने बाजार में पैदल रास्ते, सफाई और पार्किंग सुधार पर सुझाव दिए।", categorySlug: "rajniti", areaSlug: "bada-fuhara", tagSlugs: ["market", "civic-issue"] },
  { title: "रानीताल स्टेडियम में युवा खिलाड़ियों का अभ्यास शिविर", slug: "ranital-stadium-youth-training-camp", excerpt: "अभ्यास शिविर में युवाओं को फिटनेस, खेल तकनीक और टीमवर्क का प्रशिक्षण दिया जा रहा है।", categorySlug: "khel", areaSlug: "ranital", tagSlugs: ["sports", "students"] },
  { title: "राइट टाउन में पुस्तकालय ने शुरू की परीक्षा तैयारी कक्षा", slug: "wright-town-library-exam-preparation-class", excerpt: "पुस्तकालय की नई कक्षा में विद्यार्थियों को अध्ययन सामग्री और मार्गदर्शन उपलब्ध कराया जाएगा।", categorySlug: "shiksha", areaSlug: "wright-town", tagSlugs: ["education", "students"] },
  { title: "पनागर मंडी में सब्जियों की आवक से बाजार को सहारा", slug: "panagar-market-produce-arrivals-support-trade", excerpt: "स्थानीय मंडी में ताजी उपज की आवक बढ़ने से खरीदारों और छोटे कारोबारियों को विकल्प मिले।", categorySlug: "karobar", areaSlug: "panagar", tagSlugs: ["market", "environment"] },
  { title: "मझौली में सामुदायिक आयोजन से पहले सफाई अभियान", slug: "majholi-community-event-cleanup-drive", excerpt: "आयोजन स्थल और आसपास की गलियों में सफाई के लिए स्थानीय लोगों ने सामूहिक अभियान चलाया।", categorySlug: "dharm", areaSlug: "majholi", tagSlugs: ["festival", "civic-issue"] },
  { title: "कुंडम के आसपास मानसून में घूमने के छह रास्ते", slug: "six-monsoon-routes-around-kundam", excerpt: "कुंडम के आसपास के जंगल, झरने और ग्रामीण रास्ते प्रकृति प्रेमियों के लिए खास अनुभव देते हैं।", categorySlug: "web-stories", areaSlug: "kundam", tagSlugs: ["weather", "environment"] },
];

function requireRecord<T>(record: T | undefined, label: string): T {
  if (record === undefined) {
    throw new Error(`Missing mock record: ${label}`);
  }
  return record;
}

function getSEO(title: string, description: string, image: string) {
  const preview = { title, description, image };
  return {
    focusKeyword: "जबलपुर खबर",
    metaTitle: `${title} | जबलपुर ब्रेकिंग`,
    metaDescription: description,
    canonicalUrl: null,
    includeInSitemap: true,
    noindex: false,
    nofollow: false,
    showTOC: false,
    og: preview,
    twitter: preview,
  };
}

export const mockArticles: Article[] = seeds.map((seed, index) => {
  const category = requireRecord(
    mockCategories.find((item) => item.slug === seed.categorySlug),
    `category ${seed.categorySlug}`,
  );
  const area = requireRecord(
    mockLocations.find((item) => item.slug === seed.areaSlug && (item.type === "area" || item.type === "nearby")),
    `area ${seed.areaSlug}`,
  );
  const parentLocation: Location | undefined = mockLocations.find((item) => item.id === area.parentId);
  const image = `https://picsum.photos/seed/jabalpur-breaking-${index + 1}/1200/675`;
  const status: ArticleStatus =
    index < 32
      ? "published"
      : index < 34
        ? "scheduled"
        : index < 36
          ? "pending"
          : index < 38
            ? "draft"
            : index === 38
              ? "unpublished"
              : "archived";

  return {
    id: `article-${String(index + 1).padStart(2, "0")}`,
    title: seed.title,
    slug: seed.slug,
    oldSlugs: [],
    excerpt: seed.excerpt,
    content: {
      json: {
        type: "doc",
        content: [{ type: "paragraph", content: [{ type: "text", text: seed.excerpt }] }],
      },
      html: `<p>${seed.excerpt}</p>`,
    },
    categoryId: category.id,
    location: {
      zoneId: parentLocation?.type === "zone" ? parentLocation.id : null,
      areaId: area.type === "area" ? area.id : null,
    },
    nearbyAreaId: area.type === "nearby" ? area.id : null,
    tagIds: mockTags.filter((tag) => seed.tagSlugs.includes(tag.slug)).map((tag) => tag.id),
    authorId: index % 4 === 1 ? "author-crime-desk" : index % 4 === 2 ? "author-culture-desk" : "author-city-desk",
    publishAt: new Date(Date.UTC(2026, 9, 27 + index, 2, 0)).toISOString(),
    featuredImage: { url: image, alt: seed.title, caption: "जबलपुर की स्थानीय खबर" },
    status,
    flags: {
      isBreaking: index === 0 || index === 10 || index === 20 || index === 30,
      isFeatured: index % 8 === 0,
      isTrending: index % 10 === 0,
    },
    views: 840 + index * 263,
    seo: getSEO(seed.title, seed.excerpt, image),
    links: [],
    seoScore: 74 + (index % 25),
  };
});
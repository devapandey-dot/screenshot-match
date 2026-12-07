import type { Location, LocationTreeNode } from "@/types";

const zones: Array<{
  id: string;
  name: string;
  slug: string;
  areas: Array<[name: string, slug: string]>;
}> = [
  {
    id: "zone-west",
    name: "जबलपुर पश्चिम",
    slug: "west",
    areas: [
      ["नेपियर टाउन", "napier-town"],
      ["राइट टाउन", "wright-town"],
      ["सिविल लाइंस", "civil-lines"],
      ["सदर", "sadar"],
      ["मदन महल", "madan-mahal"],
      ["शास्त्री ब्रिज", "shastri-bridge"],
      ["कटंगा", "katanga"],
      ["बलदेवबाग", "baldevbagh"],
    ],
  },
  {
    id: "zone-north",
    name: "जबलपुर उत्तर",
    slug: "north",
    areas: [
      ["गोरखपुर", "gorakhpur"],
      ["घमापुर", "ghamapur"],
      ["हनुमानताल", "hanumantal"],
      ["गोहलपुर", "gohalpur"],
      ["चेरीताल", "cherital"],
      ["बड़ा फुहारा", "bada-fuhara"],
      ["अंधेरदेव", "andherdev"],
    ],
  },
  {
    id: "zone-east",
    name: "जबलपुर पूर्व",
    slug: "east",
    areas: [
      ["रांझी", "ranjhi"],
      ["खमरिया", "khamaria"],
      ["व्हीकल फैक्ट्री क्षेत्र", "vehicle-factory-area"],
      ["गन कैरिज फैक्ट्री क्षेत्र", "gun-carriage-factory-area"],
      ["रिछाई", "richhai"],
      ["सुहागी", "suhagi"],
    ],
  },
  {
    id: "zone-cantt",
    name: "जबलपुर कैंट",
    slug: "cantt",
    areas: [
      ["यादव कॉलोनी", "yadav-colony"],
      ["शांति नगर", "shanti-nagar"],
      ["संजीवनी नगर", "sanjeevani-nagar"],
      ["विजय नगर", "vijay-nagar"],
      ["उखरी", "ukhri"],
      ["प्रेम नगर", "prem-nagar"],
      ["गुप्तेश्वर", "gupteshwar"],
      ["रानीताल", "ranital"],
    ],
  },
  {
    id: "zone-south",
    name: "जबलपुर दक्षिण",
    slug: "south",
    areas: [
      ["गढ़ा", "garha"],
      ["अधारताल", "adhartal"],
      ["कंचघर", "kanchghar"],
      ["बिलहरी", "bilhari"],
      ["महाराजपुर", "maharajpur"],
      ["धनवंतरी नगर", "dhanvantari-nagar"],
      ["तिलवारा", "tilwara"],
      ["तिलहरी", "tilhari"],
      ["ग्वारीघाट", "gwarighat"],
    ],
  },
];

const nearbyAreas: Array<[name: string, slug: string]> = [
  ["कुंडम", "kundam"],
  ["पाटन", "patan"],
  ["मझौली", "majholi"],
  ["शहपुरा", "shahpura"],
  ["पनागर", "panagar"],
  ["सिहोरा", "sihora"],
  ["बरगी", "bargi"],
];

export const mockLocations: Location[] = [
  {
    id: "jabalpur",
    name: "जबलपुर",
    slug: "jabalpur",
    type: "city",
    parentId: null,
    order: 0,
    isActive: true,
  },
  ...zones.flatMap((zone, zoneIndex) => [
    {
      id: zone.id,
      name: zone.name,
      slug: zone.slug,
      type: "zone" as const,
      parentId: "jabalpur",
      order: zoneIndex + 1,
      isActive: true,
    },
    ...zone.areas.map(([name, slug], areaIndex) => ({
      id: `${zone.slug}-${slug}`,
      name,
      slug,
      type: "area" as const,
      parentId: zone.id,
      order: areaIndex + 1,
      isActive: true,
    })),
  ]),
  ...nearbyAreas.map(([name, slug], index) => ({
    id: `nearby-${slug}`,
    name,
    slug,
    type: "nearby" as const,
    parentId: "jabalpur",
    order: index + 1,
    isActive: true,
  })),
];

function makeTree(parentId: string | null): LocationTreeNode[] {
  return mockLocations
    .filter((location) => location.parentId === parentId)
    .sort((left, right) => left.order - right.order)
    .map((location) => ({ ...location, children: makeTree(location.id) }));
}

export const mockLocationTree = makeTree(null);
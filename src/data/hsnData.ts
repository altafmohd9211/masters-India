export type GstSlab = '5%' | '12%' | '18%' | '28%';
export type CodeKind = 'HSN' | 'SAC';

export interface HsnCandidate {
  code: string;
  kind: CodeKind;
  description: string;
  gstSlab: GstSlab;
  confidence: number;
  rationale: string;
  chapter: string;
  misclassificationAlert?: string;
}

export interface SavedCatalogItem {
  id: string;
  inputQuery: string;
  code: string;
  kind: CodeKind;
  description: string;
  gstSlab: GstSlab;
  savedAt: string;
}

export interface HsnExamplePreset {
  label: string;
  candidates: HsnCandidate[];
}

export const HSN_EXAMPLES: HsnExamplePreset[] = [
  {
    label: "Men's cotton polo t-shirt navy blue",
    candidates: [
      {
        code: '610510',
        kind: 'HSN',
        description: "Men's or boys' shirts, knitted or crocheted — of cotton (incl. polo t-shirts)",
        gstSlab: '5%',
        confidence: 94,
        chapter: 'Chapter 61',
        rationale:
          'Knitted cotton collared polo shirts fall under 6105.10; attracts 5% GST if sale value ≤ ₹1,000 per piece.',
        misclassificationAlert:
          'Price threshold alert: Taxable value above ₹1,000/piece shifts the GST slab from 5% to 12% under Notification 01/2017-CT(R).',
      },
      {
        code: '610910',
        kind: 'HSN',
        description: 'T-shirts, singlets and other vests, knitted or crocheted — of cotton',
        gstSlab: '5%',
        confidence: 86,
        chapter: 'Chapter 61',
        rationale:
          'Crew-neck / collarless cotton t-shirts map to 6109.10; commonly cross-used with polos in retail ERPs.',
      },
      {
        code: '620520',
        kind: 'HSN',
        description: "Men's or boys' shirts, not knitted or crocheted (woven) — of cotton",
        gstSlab: '12%',
        confidence: 58,
        chapter: 'Chapter 62',
        rationale:
          'Applies only if the garment uses woven fabric rather than knitted pique cotton jersey.',
      },
    ],
  },
  {
    label: 'Annual cloud server hosting & SaaS fee',
    candidates: [
      {
        code: '998315',
        kind: 'SAC',
        description: 'Hosting and information technology (IT) infrastructure provisioning services',
        gstSlab: '18%',
        confidence: 96,
        chapter: 'Group 99831',
        rationale:
          'Directly covers cloud compute, virtual server hosting, managed storage, and IaaS annual subscriptions.',
      },
      {
        code: '998314',
        kind: 'SAC',
        description: 'Information technology (IT) design and development services (incl. SaaS access)',
        gstSlab: '18%',
        confidence: 88,
        chapter: 'Group 99831',
        rationale:
          'Used when the contract is bundled primarily as cloud-hosted SaaS application access with configuration.',
      },
      {
        code: '998313',
        kind: 'SAC',
        description: 'Information technology (IT) consulting and support services',
        gstSlab: '18%',
        confidence: 64,
        chapter: 'Group 99831',
        rationale:
          'Relevant only if a separate SLA maintenance or technical support line item is billed alongside hosting.',
        misclassificationAlert:
          'Cross-border check: If billed by a foreign vendor without Indian registration, evaluate OIDAR vs. RCM IGST @ 18%.',
      },
    ],
  },
  {
    label: 'Restaurant catering for corporate event',
    candidates: [
      {
        code: '996334',
        kind: 'SAC',
        description: 'Event catering services — food and beverage supply at off-site/corporate venues',
        gstSlab: '18%',
        confidence: 93,
        chapter: 'Group 99633',
        rationale:
          'B2B outdoor/event catering for corporate conferences falls under 996334 with 18% GST and ITC eligibility subject to Sec. 17(5).',
        misclassificationAlert:
          'ITC & rate alert: Standard restaurant service (5% no-ITC) differs from outdoor catering; confirm supplier is not charging 5% with ineligible split.',
      },
      {
        code: '996331',
        kind: 'SAC',
        description: 'Services provided by restaurants, cafes and similar eating facilities',
        gstSlab: '5%',
        confidence: 74,
        chapter: 'Group 99633',
        rationale:
          'Applies to dine-in or takeaway restaurant supply without dedicated event setup; 5% applies without supplier ITC.',
      },
      {
        code: '996337',
        kind: 'SAC',
        description: 'Other contract food services (canteen, cafeteria & institutional dining)',
        gstSlab: '5%',
        confidence: 52,
        chapter: 'Group 99633',
        rationale:
          'Used for recurring workplace canteen contracts rather than one-off corporate event catering.',
      },
    ],
  },
  {
    label: 'Industrial lithium-ion battery pack 48V',
    candidates: [
      {
        code: '850760',
        kind: 'HSN',
        description: 'Lithium-ion electric accumulators, including separators therefor',
        gstSlab: '18%',
        confidence: 97,
        chapter: 'Chapter 85',
        rationale:
          'All industrial lithium-ion battery packs (including 48V telecom, forklift, and solar storage) are unified under 8507.60 at 18%.',
        misclassificationAlert:
          'Common error: Vendors still apply legacy 28% (lead-acid rate) instead of the rationalized 18% GST rate for Li-ion batteries.',
      },
      {
        code: '850780',
        kind: 'HSN',
        description: 'Other electric accumulators (non-lithium / nickel / specialty packs)',
        gstSlab: '28%',
        confidence: 62,
        chapter: 'Chapter 85',
        rationale:
          'Covers residual battery chemistries not specified under lead-acid, Ni-Cd, or lithium-ion headings.',
      },
      {
        code: '850440',
        kind: 'HSN',
        description: 'Static converters, BMS chargers, and power supply units',
        gstSlab: '18%',
        confidence: 49,
        chapter: 'Chapter 85',
        rationale:
          'Applies only when an external 48V battery charger or inverter is invoiced separately from the cell pack.',
      },
    ],
  },
];

interface KeywordRule {
  keywords: string[];
  candidates: HsnCandidate[];
}

const KEYWORD_RULES: KeywordRule[] = [
  {
    keywords: ['laptop', 'computer', 'server', 'macbook', 'desktop', 'workstation', 'tablet'],
    candidates: [
      {
        code: '847130',
        kind: 'HSN',
        description: 'Portable automatic data processing machines (laptops / notebooks ≤ 10 kg)',
        gstSlab: '18%',
        confidence: 94,
        chapter: 'Chapter 84',
        rationale: 'Covers business laptops, ultrabooks, and portable computing hardware at 18% GST.',
      },
      {
        code: '847150',
        kind: 'HSN',
        description: 'Processing units other than portable laptops (rack servers / desktops)',
        gstSlab: '18%',
        confidence: 76,
        chapter: 'Chapter 84',
        rationale: 'Use when billing tower workstations or on-premise rack server units separately.',
      },
      {
        code: '847330',
        kind: 'HSN',
        description: 'Parts and accessories of ADP machines (RAM, SSD, docking stations)',
        gstSlab: '18%',
        confidence: 58,
        chapter: 'Chapter 84',
        rationale: 'Relevant for spare parts, internal storage upgrades, or replacement boards.',
      },
    ],
  },
  {
    keywords: ['freight', 'transport', 'logistics', 'shipping', 'courier', 'cargo', 'truck', 'gta'],
    candidates: [
      {
        code: '996511',
        kind: 'SAC',
        description: 'Road transport services of goods including Goods Transport Agency (GTA)',
        gstSlab: '5%',
        confidence: 92,
        chapter: 'Group 99651',
        rationale: 'Default GTA road freight rate is 5% under RCM (no ITC) unless forward charge 12% is opted.',
        misclassificationAlert:
          'RCM check: Verify whether the transporter opted for 12% forward charge (FCM) or 5% reverse charge (RCM) declaration on the invoice.',
      },
      {
        code: '996511',
        kind: 'SAC',
        description: 'Road transport services of goods — Forward Charge (with ITC)',
        gstSlab: '12%',
        confidence: 81,
        chapter: 'Group 99651',
        rationale: 'Applies when GTA opts into Annexure V forward charge billing with full ITC eligibility.',
      },
      {
        code: '996812',
        kind: 'SAC',
        description: 'Courier services (express parcel and document delivery)',
        gstSlab: '18%',
        confidence: 65,
        chapter: 'Group 99681',
        rationale: 'Express door-to-door courier shipments fall under 996812 at 18% GST rather than GTA.',
      },
    ],
  },
  {
    keywords: ['software', 'saas', 'cloud', 'hosting', 'aws', 'azure', 'subscription', 'license', 'api'],
    candidates: HSN_EXAMPLES[1].candidates,
  },
  {
    keywords: ['shirt', 't-shirt', 'tshirt', 'polo', 'cotton', 'apparel', 'garment', 'uniform', 'jeans', 'fabric'],
    candidates: HSN_EXAMPLES[0].candidates,
  },
  {
    keywords: ['catering', 'restaurant', 'food', 'lunch', 'dinner', 'event', 'hotel', 'cafe', 'tea', 'coffee'],
    candidates: HSN_EXAMPLES[2].candidates,
  },
  {
    keywords: ['battery', 'lithium', 'li-ion', '48v', 'ups', 'inverter', 'solar', 'accumulator', 'cell'],
    candidates: HSN_EXAMPLES[3].candidates,
  },
  {
    keywords: ['cement', 'concrete', 'construction', 'bricks', 'sand', 'steel', 'rod', 'tmt'],
    candidates: [
      {
        code: '252329',
        kind: 'HSN',
        description: 'Portland cement (OPC / PPC grades) and hydraulic cements',
        gstSlab: '28%',
        confidence: 91,
        chapter: 'Chapter 25',
        rationale: 'Cement consistently attracts 28% GST; watch for Sec. 17(5) blocked credit on immovable property construction.',
        misclassificationAlert:
          'Blocked ITC alert: Under Sec. 17(5)(c)/(d), GST on construction materials for own building capex is generally ineligible for ITC.',
      },
      {
        code: '721420',
        kind: 'HSN',
        description: 'Bars and rods of iron or non-alloy steel (TMT / ribbed bars)',
        gstSlab: '18%',
        confidence: 74,
        chapter: 'Chapter 72',
        rationale: 'Applicable if the line item refers to reinforcement steel bars rather than cement.',
      },
      {
        code: '995411',
        kind: 'SAC',
        description: 'General construction services of commercial/industrial buildings',
        gstSlab: '18%',
        confidence: 55,
        chapter: 'Group 99541',
        rationale: 'Composite works contracts supplying both materials and labor fall under SAC 9954.',
      },
    ],
  },
  {
    keywords: ['audit', 'legal', 'consulting', 'advisory', 'ca', 'accounting', 'tax', 'retainer', 'professional'],
    candidates: [
      {
        code: '998221',
        kind: 'SAC',
        description: 'Financial auditing services (statutory, internal, and tax audit)',
        gstSlab: '18%',
        confidence: 93,
        chapter: 'Group 99822',
        rationale: 'Statutory and tax audit engagements billed by CA firms attract 18% GST under forward charge.',
      },
      {
        code: '998222',
        kind: 'SAC',
        description: 'Accounting and bookkeeping services',
        gstSlab: '18%',
        confidence: 80,
        chapter: 'Group 99822',
        rationale: 'Monthly accounting retainers and MIS preparation services map to 998222.',
      },
      {
        code: '998211',
        kind: 'SAC',
        description: 'Legal advisory and representation services',
        gstSlab: '18%',
        confidence: 62,
        chapter: 'Group 99821',
        rationale: 'Note: Individual advocate / law firm representation fees generally trigger RCM under Notification 13/2017-CT(R).',
        misclassificationAlert:
          'RCM check: Legal services from a firm of advocates require recipient GST payment under Reverse Charge Mechanism.',
      },
    ],
  },
  {
    keywords: ['car', 'vehicle', 'sedan', 'suv', 'tyre', 'tire', 'spare', 'automotive', 'ac', 'air conditioner'],
    candidates: [
      {
        code: '870322',
        kind: 'HSN',
        description: 'Motor vehicles principally designed for transport of persons (petrol/diesel)',
        gstSlab: '28%',
        confidence: 88,
        chapter: 'Chapter 87',
        rationale: 'Passenger vehicles fall in the 28% slab plus applicable compensation cess; ITC is blocked under Sec. 17(5)(a).',
        misclassificationAlert:
          'Blocked credit & cess: Confirm compensation cess rate and verify whether ITC restriction under Sec. 17(5)(a) applies.',
      },
      {
        code: '841510',
        kind: 'HSN',
        description: 'Air conditioning machines (window, split, or industrial HVAC units)',
        gstSlab: '28%',
        confidence: 71,
        chapter: 'Chapter 84',
        rationale: 'Standard split/window air conditioners attract 28% GST across commercial purchases.',
      },
      {
        code: '870899',
        kind: 'HSN',
        description: 'Other parts and accessories of motor vehicles',
        gstSlab: '28%',
        confidence: 60,
        chapter: 'Chapter 87',
        rationale: 'Applies to genuine replacement parts or accessories invoiced separately from the vehicle.',
      },
    ],
  },
  {
    keywords: ['medical', 'pharma', 'medicine', 'tablet', 'diagnostic', 'surgical', 'hospital', 'health'],
    candidates: [
      {
        code: '300490',
        kind: 'HSN',
        description: 'Medicaments put up in measured doses for retail sale',
        gstSlab: '12%',
        confidence: 90,
        chapter: 'Chapter 30',
        rationale: 'Most formulated allopathic medicines carry 12% GST (life-saving list at 5%).',
      },
      {
        code: '901890',
        kind: 'HSN',
        description: 'Medical, surgical, or veterinary instruments and appliances',
        gstSlab: '12%',
        confidence: 77,
        chapter: 'Chapter 90',
        rationale: 'Diagnostic equipment and surgical tools typically fall under 9018 at 12% GST.',
      },
      {
        code: '300590',
        kind: 'HSN',
        description: 'Wadding, gauze, bandages and similar medical dressings',
        gstSlab: '5%',
        confidence: 54,
        chapter: 'Chapter 30',
        rationale: 'Sterile consumables and first-aid bandages may qualify for the concessional 5% slab.',
      },
    ],
  },
];

export function classifyItemDescription(rawInput: string): HsnCandidate[] {
  const cleaned = rawInput.trim();
  const normalized = cleaned.toLowerCase();

  // Exact match with one of the 4 curated examples
  const preset = HSN_EXAMPLES.find((ex) => ex.label.toLowerCase() === normalized);
  if (preset) {
    return preset.candidates;
  }

  // Score keyword rules
  let bestRule: KeywordRule | null = null;
  let bestScore = 0;

  for (const rule of KEYWORD_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (normalized.includes(kw)) {
        score += kw.length > 4 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore > 0) {
    return bestRule.candidates.map((cand, idx) => ({
      ...cand,
      confidence: Math.max(45, cand.confidence - (bestScore >= 2 ? 0 : idx * 3 + 4)),
    }));
  }

  // Heuristic service vs goods fallback
  const looksLikeService =
    /\b(fee|service|services|maintenance|amc|support|install|installation|repair|training|rent|rental|lease|commission|agency|charges|marketing|design|ads)\b/.test(
      normalized,
    );

  if (looksLikeService) {
    return [
      {
        code: '998399',
        kind: 'SAC',
        description: 'Other professional, technical, and business services n.e.c.',
        gstSlab: '18%',
        confidence: 72,
        chapter: 'Group 99839',
        rationale: `Fallback SAC for "${cleaned.slice(0, 46)}" — residual business services default to 18% GST.`,
        misclassificationAlert:
          'Verify exact nature of supply: Custom descriptions should be cross-checked against vendor invoice SAC and contract scope.',
      },
      {
        code: '998719',
        kind: 'SAC',
        description: 'Maintenance and repair services of other machinery and equipment',
        gstSlab: '18%',
        confidence: 58,
        chapter: 'Group 99871',
        rationale: 'Use if the invoice covers physical asset upkeep, AMC, or on-site repair charges.',
      },
      {
        code: '998599',
        kind: 'SAC',
        description: 'Other support services n.e.c. (outsourced operations & admin)',
        gstSlab: '18%',
        confidence: 47,
        chapter: 'Group 99859',
        rationale: 'Relevant for manpower support, facility management, or administrative facilitation fees.',
      },
    ];
  }

  return [
    {
      code: '392690',
      kind: 'HSN',
      description: 'Other articles of plastics and miscellaneous industrial goods',
      gstSlab: '18%',
      confidence: 69,
      chapter: 'Chapter 39',
      rationale: `Keyword fallback for "${cleaned.slice(0, 46)}" — most unscheduled industrial goods attract the 18% standard rate.`,
      misclassificationAlert:
        'Manual review recommended: Add material composition (steel, cotton, paper, electronic) for a higher-confidence HSN match.',
    },
    {
      code: '847989',
      kind: 'HSN',
      description: 'Machines and mechanical appliances having individual functions n.e.c.',
      gstSlab: '18%',
      confidence: 56,
      chapter: 'Chapter 84',
      rationale: 'Common classification for general-purpose factory equipment and assemblies.',
    },
    {
      code: '482090',
      kind: 'HSN',
      description: 'Stationery, printed packing inserts, and miscellaneous paper articles',
      gstSlab: '12%',
      confidence: 44,
      chapter: 'Chapter 48',
      rationale: 'Consider if the item is paper-based office supplies, labels, or printed commercial material.',
    },
  ];
}

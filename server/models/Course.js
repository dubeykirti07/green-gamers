import mongoose from 'mongoose';

const LessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    checklist: { type: [String], default: [] }
  },
  { _id: false }
);

const CourseSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      default: 'General Ecology'
    },
    description: {
      type: String,
      required: true
    },
    requiredXp: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    rewardXp: {
      type: Number,
      default: 400,
      min: 0
    },
    badgeName: {
      type: String,
      required: true
    },
    durationMinutes: {
      type: Number,
      default: 20
    },
    lessons: {
      type: [LessonSchema],
      default: []
    }
  },
  { timestamps: true }
);

export const Course = mongoose.model('Course', CourseSchema);

const SEED_COURSES = [
  {
    slug: 'balcony-indoor-plant-basics',
    title: 'Balcony & Indoor Plant Basics',
    category: 'Indoor & Urban Care',
    description:
      'Master light zones, drainage fundamentals, and watering rhythms for thriving apartment and balcony gardens.',
    requiredXp: 0,
    rewardXp: 400,
    badgeName: 'Balcony Botanist',
    durationMinutes: 20,
    lessons: [
      {
        title: '1. Reading Light & Microclimates',
        content:
          'Every balcony and windowsill has distinct light zones that shift across the day and seasons. Direct morning sun (east-facing) is gentle and ideal for herbs and flowering ornamentals, whereas harsh afternoon sun (west-facing) can scorch shade-loving foliage like Peace Lily or Pothos.\n\nRotate your pots 90 degrees every week so all sides receive even light, preventing lopsided, leggy stems. Avoid placing tropical plants directly beneath AC vents or beside drafty windows where sudden temperature drops stress leaf tissue.',
        checklist: [
          'Map morning vs. afternoon sunlight hours across your balcony or windowsill',
          'Group humidity-loving species like Peace Lily and Pothos together',
          'Rotate indoor pots 90 degrees weekly for balanced canopy growth'
        ]
      },
      {
        title: '2. Drainage & Smart Watering',
        content:
          'Overwatering suffocates roots faster than underwatering because waterlogged soil displaces the oxygen pockets roots need to respire. Always choose containers with unobstructed bottom drainage holes and elevate pots slightly on pot feet or pebbles if saucers trap standing water.\n\nBefore watering, perform the finger-knuckle test: insert your finger 3–5 cm into the potting mix. Water deeply until excess drains out the bottom only when the top layer feels dry, and empty saucer runoff after 15 minutes.',
        checklist: [
          'Perform the 3–5 cm finger-knuckle soil moisture test before watering',
          'Empty saucer runoff after 15 minutes to prevent root rot',
          'Use terracotta or breathable fabric pots for moisture-sensitive plants'
        ]
      }
    ]
  },
  {
    slug: 'medicinal-kitchen-herb-care',
    title: 'Medicinal & Kitchen Herb Care',
    category: 'Edible & Healing',
    description:
      'Grow Tulsi, Mint, Coriander, Aloe Vera, and Curry Leaf organically on kitchen windowsills and terraces.',
    requiredXp: 400,
    rewardXp: 420,
    badgeName: 'Herb Guardian',
    durationMinutes: 22,
    lessons: [
      {
        title: '1. Sun, Pruning & Bushy Canopy Growth',
        content:
          'Culinary and medicinal herbs such as Holy Basil (Tulsi), Mint, and Curry Leaf thrive on 4–6 hours of bright sunlight daily. When herbs bolt into flower spikes, energy shifts away from leaf production and foliage can turn bitter.\n\nPinch off flower buds and trim just above a leaf node using clean scissors. This stimulates two new lateral shoots per cut, creating a dense, bushy canopy with higher essential oil concentration.',
        checklist: [
          'Provide 4–6 hours of direct or bright filtered sunlight daily',
          'Pinch flower spikes off Tulsi and Mint weekly to keep leaves dense',
          'Harvest no more than one-third of a herb plant at a single time'
        ]
      },
      {
        title: '2. Organic Feeding & Container Hygiene',
        content:
          'Because kitchen herbs are harvested frequently, avoid synthetic chemical pesticides and heavy salts. Feed every 2–3 weeks with diluted vermicompost tea or seaweed extract to replenish trace minerals.\n\nKeep Mint in its own dedicated container because its aggressive underground runners will quickly overtake neighboring herbs.',
        checklist: [
          'Plant Mint in an isolated container to prevent runner overcrowding',
          'Apply diluted vermicompost or compost tea every 2–3 weeks',
          'Remove yellowed lower leaves promptly to improve stem airflow'
        ]
      }
    ]
  },
  {
    slug: 'organic-soil-composting',
    title: 'Organic Soil & Composting',
    category: 'Soil Science',
    description:
      'Build living, aerated potting mixes and turn household kitchen scraps into nutrient-rich black gold.',
    requiredXp: 410,
    rewardXp: 430,
    badgeName: 'Soil Alchemist',
    durationMinutes: 25,
    lessons: [
      {
        title: '1. Crafting the Ideal Potting Blend',
        content:
          'Healthy container soil must balance three properties: moisture retention, nutrient availability, and structural aeration. Pure garden clay compacts quickly in pots, starving roots of oxygen and causing stunted growth.\n\nA reliable all-purpose blend combines 40% cocopeat or screened garden loam, 40% well-aged compost or vermicompost, and 20% perlite, pumice, or coarse river sand. Top-dress established pots with a handful of worm castings every 4 weeks.',
        checklist: [
          'Mix a balanced 40% compost / 40% coco-loam / 20% aeration blend',
          'Top-dress potted plants with worm castings every 4 weeks',
          'Avoid using compacted, unamended clay soil in containers'
        ]
      },
      {
        title: '2. Home Composting Ratios & Troubleshooting',
        content:
          'Successful aerobic composting depends on balancing nitrogen-rich "greens" (vegetable peels, fruit scraps, coffee grounds) with carbon-rich "browns" (dry leaves, shredded cardboard, sawdust) at roughly a 1:2 volume ratio.\n\nIf your bin smells sour or attracts flies, it is too wet or lacks browns—stir in dry leaves and aerate thoroughly. Finished compost should smell like damp forest earth and crumble easily.',
        checklist: [
          'Maintain roughly 1 part greens to 2 parts browns in your compost bin',
          'Keep compost damp like a wrung sponge, never dripping wet',
          'Aerate the bin weekly to fuel beneficial aerobic microbes'
        ]
      }
    ]
  },
  {
    slug: 'pest-leaf-disease-mastery',
    title: 'Pest & Leaf Disease Mastery',
    category: 'Plant Health',
    description:
      'Diagnose fungal spots, aphids, and nutrient deficiencies early and treat them with eco-safe remedies.',
    requiredXp: 430,
    rewardXp: 450,
    badgeName: 'Leaf Detective',
    durationMinutes: 26,
    lessons: [
      {
        title: '1. Early Symptom Triage & Isolation',
        content:
          'Most severe pest outbreaks start small on the undersides of new leaves. Inspect leaf undersides weekly for sticky honeydew (aphids or scale), fine webbing (spider mites), or white cottony clusters (mealybugs).\n\nImmediately isolate any affected plant away from healthy neighbors to prevent spread. Prune heavily damaged leaves and dispose of them in sealed trash—never toss diseased foliage into your home compost.',
        checklist: [
          'Inspect leaf undersides weekly using a phone flashlight or magnifier',
          'Quarantine infected plants for at least 10–14 days',
          'Discard diseased leaves in trash rather than home compost'
        ]
      },
      {
        title: '2. Eco-Safe Neem & Soap Treatments',
        content:
          'Cold-pressed neem oil mixed with a few drops of mild liquid castile soap disrupts pest feeding and reproduction without harming beneficial pollinators when applied responsibly.\n\nAlways spray during early morning or late evening—never in direct midday sun, which can cause leaf burn. Repeat applications every 5–7 days for 3 cycles to break the pest egg-laying cycle.',
        checklist: [
          'Mix 5 ml cold-pressed neem oil + 2 ml mild soap per liter of water',
          'Spray only at dawn or dusk to protect bees and prevent sun scorch',
          'Repeat treatment every 5–7 days for 3 full cycles'
        ]
      }
    ]
  },
  {
    slug: 'rainwater-harvesting-drip-irrigation',
    title: 'Rainwater Harvesting & Drip Irrigation',
    category: 'Water Conservation',
    description:
      'Capture rooftop and balcony runoff and build low-cost drip irrigation systems for zero-waste watering.',
    requiredXp: 450,
    rewardXp: 460,
    badgeName: 'Hydro Steward',
    durationMinutes: 24,
    lessons: [
      {
        title: '1. Capturing & Storing Rainwater Safely',
        content:
          'Rainwater is naturally soft, chlorine-free, and slightly acidic—making it far superior to hard tap water for container and garden plants. Even a small balcony gutter or terrace downspout can fill a covered 50–200 liter food-grade barrel during a single monsoon shower.\n\nAlways fit a fine mesh screen over the barrel inlet to block leaves and mosquitoes, and use stored rainwater within 2–3 weeks to keep it fresh.',
        checklist: [
          'Install a fine mesh mosquito screen on rainwater collection barrels',
          'Use first-flush diversion or let initial roof dust wash away',
          'Label non-potable harvested water clearly for garden use only'
        ]
      },
      {
        title: '2. DIY Gravity Drip & Mulch Retention',
        content:
          'Overhead watering loses up to 40% of moisture to evaporation and splashes soil-borne fungi onto leaves. Gravity-fed drip lines or terracotta olla pots deliver water slowly right to the root zone.\n\nPair drip irrigation with a 3–5 cm layer of dry leaf mulch or cocopeat on top of the soil to cut surface evaporation in half.',
        checklist: [
          'Place drip emitters near the root zone rather than wetting foliage',
          'Apply 3–5 cm of organic mulch to lock in soil moisture',
          'Flush drip lines monthly to prevent mineral or algae clogs'
        ]
      }
    ]
  },
  {
    slug: 'native-pollinator-biodiversity-gardens',
    title: 'Native Pollinator & Biodiversity Gardens',
    category: 'Biodiversity',
    description:
      'Design layered native plantings that attract bees, butterflies, and beneficial predatory insects.',
    requiredXp: 460,
    rewardXp: 475,
    badgeName: 'Pollinator Ally',
    durationMinutes: 25,
    lessons: [
      {
        title: '1. Choosing Native Nectar & Host Plants',
        content:
          'Native pollinators—including solitary bees, stingless bees, and butterflies—have co-evolved with local flowering species. Exotic double-petaled hybrids often produce little accessible nectar.\n\nInclude staggered-bloom natives such as Marigold, Lantana (native varieties), Milkweed, Jasmine, and Curry Leaf so nectar and host leaves are available across all seasons.',
        checklist: [
          'Plant at least 3 native flowering species with overlapping bloom seasons',
          'Include host plants for butterfly caterpillars alongside nectar flowers',
          'Avoid systemic neonicotinoid pesticides on any flowering plant'
        ]
      },
      {
        title: '2. Micro-Habitats & Shallow Watering Stations',
        content:
          'Pollinators need safe drinking spots just as much as nectar. Place a shallow dish filled with clean pebbles and water so bees and butterflies can land without drowning.\n\nLeave a small bundle of hollow bamboo stems or undisturbed dry twigs in a quiet corner to shelter solitary native bees.',
        checklist: [
          'Set up a pebble-filled shallow water dish and refresh it every 2 days',
          'Provide hollow bamboo or dry-stem shelter for solitary bees',
          'Tolerate minor caterpillar leaf nibbling as a sign of a living ecosystem'
        ]
      }
    ]
  },
  {
    slug: 'urban-canopy-microclimate-planning',
    title: 'Urban Canopy & Microclimate Planning',
    category: 'Urban Forestry',
    description:
      'Reduce urban heat islands by matching native shade trees to street, campus, and courtyard microclimates.',
    requiredXp: 475,
    rewardXp: 490,
    badgeName: 'Canopy Architect',
    durationMinutes: 28,
    lessons: [
      {
        title: '1. Site Assessment & Root-Zone Space',
        content:
          'Before planting a sapling in an urban courtyard or roadside, evaluate overhead utility lines, underground pipes, and soil compaction. Large-canopy natives like Neem, Peepal, and Arjuna need wide, unsealed soil basins (at least 1.2 m × 1.2 m) so roots can anchor deeply without buckling pavement.\n\nFor narrow streets or balconies, choose compact native trees or tall shrubs like Ashoka, Hibiscus, or Curry Leaf.',
        checklist: [
          'Verify overhead wire clearance and underground utility safety before digging',
          'Leave at least a 1.2 m × 1.2 m permeable soil basin around street trees',
          'Match mature canopy spread to available horizontal space'
        ]
      },
      {
        title: '2. Heat-Island Cooling & Windbreak Layering',
        content:
          'Multi-layered greening—combining groundcover, mid-story shrubs, and upper-canopy trees—cools ambient air through evapotranspiration and shades heat-absorbing concrete.\n\nPosition deciduous or dense evergreen trees on the west and south-west sides of buildings to block peak afternoon solar gain.',
        checklist: [
          'Prioritize west and south-west exposures for afternoon shade trees',
          'Combine groundcover, shrubs, and trees for multi-layer cooling',
          'Protect young saplings with breathable bamboo or wire tree guards'
        ]
      }
    ]
  },
  {
    slug: 'large-scale-native-plantation',
    title: 'Large-Scale Native Plantation & Sapling Survival',
    category: 'NGO & Reforestation',
    description:
      'Plan community plantation drives, select native species, and track 90-day sapling survival.',
    requiredXp: 480,
    rewardXp: 500,
    badgeName: 'Canopy Commander',
    durationMinutes: 30,
    lessons: [
      {
        title: '1. Pit Preparation, Mulching & Staking',
        content:
          'Most plantation drives fail not during planting, but because of rushed pit prep. Dig pits at least 45 cm × 45 cm × 45 cm 1–2 weeks before planting so sunlight aerates the soil. Backfill with native topsoil mixed with 20% compost.\n\nWater deeply immediately after transplanting, build a raised soil saucer ring to trap rain, and mulch around the base while keeping mulch 5 cm away from the stem.',
        checklist: [
          'Dig 45 cm cube pits and amend backfill with 20% organic compost',
          'Apply a 5–7 cm organic mulch ring leaving a 5 cm gap around the stem',
          'Stake saplings gently on the windward side using soft jute ties'
        ]
      },
      {
        title: '2. Post-Plantation Survival Audits',
        content:
          'Planting 1,000 saplings means little if only 200 survive the first dry season. Assign each batch to local caretakers and schedule structured survival audits at Day 30, Day 90, and Day 180.\n\nRecord height, leaf vigor, and mortality causes (drought, grazing, or waterlogging) so future drives continuously improve.',
        checklist: [
          'Log batch survival counts at Day 30, Day 90, and Day 180',
          'Pair each drive with local individual caretakers from the directory',
          'Schedule dry-season supplemental watering for the first 18 months'
        ]
      }
    ]
  }
];

export const ensureCoursesSeeded = async () => {
  await Promise.all(
    SEED_COURSES.map((course) =>
      Course.updateOne(
        { slug: course.slug },
        {
          $set: {
            title: course.title,
            category: course.category,
            description: course.description,
            requiredXp: course.requiredXp,
            rewardXp: course.rewardXp,
            badgeName: course.badgeName,
            durationMinutes: course.durationMinutes,
            lessons: course.lessons
          }
        },
        { upsert: true }
      )
    )
  );
};

export default Course;

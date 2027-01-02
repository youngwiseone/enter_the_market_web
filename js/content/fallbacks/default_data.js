export const DEFAULT_DATA = {
  player: {
    cash: 0,               // The free carrot also makes partial saves playable.
    capacity: 10,          // starting storage capacity (10 units)
    capacityUsed: 0,       // current used storage
    day: 1,
    week: 1,
    year: 1,
    netWorth: 0,
    theme: 'default',      // selected theme
    uiSkin: 'classic',     // selected UI skin
    screensaver: 'default', // selected screensaver
    energy: 5,
    energyMax: 5,
    playerLevel: 1,
    playerXp: 0
    ,
    alwaysShowGridItemInfo: false,
    // Tracks whether the welcome message has been shown on first load
    welcomeShown: false
  },
  // Items and shop will be populated at runtime from JSON files in
  // web_enter_the_market/data. If loading from JSON fails (e.g. due to
  // file protocol restrictions), these fallback items ensure the game
  // remains playable. The images are embedded as base64 strings.
  items: [
    {
      id: 1,
      name: 'Pumpkin',
      price: 18,
      rarity: 'common',
      plantStageImages: [
        'plants/pumpkin_plant1.png',
        'plants/pumpkin_plant2.png',
        'plants/pumpkin_plant3.png',
        'plants/pumpkin_plant4.png',
        'plants/pumpkin_plant5.png',
        'plants/pumpkin_plant6.png'
      ],
      harvestImage: 'items/pumpkin.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 2,
      name: 'Tomato',
      price: 2,
      rarity: 'common',
      harvestImage: 'items/tomato.png',
      growDays: 6,
      plantStages: 6
    },
    {
      id: 3,
      name: 'Corn',
      price: 8,
      rarity: 'common',
      harvestImage: 'items/corn.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 4,
      name: 'Carrot',
      price: 1,
      rarity: 'common',
      harvestImage: 'items/carrot.png',
      growDays: 6,
      plantStages: 6
    },
    {
      id: 5,
      name: 'Potato',
      price: 3,
      rarity: 'common',
      harvestImage: 'items/potato.png',
      growDays: 6,
      plantStages: 6
    },
    {
      id: 6,
      name: 'Onion',
      price: 2,
      rarity: 'common',
      harvestImage: 'items/onion.png',
      growDays: 6,
      plantStages: 6
    },
    {
      id: 7,
      name: 'Cabbage',
      price: 9,
      rarity: 'common',
      harvestImage: 'items/cabbage.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 8,
      name: 'Broccoli',
      price: 34,
      rarity: 'common',
      harvestImage: 'items/broccoli.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 9,
      name: 'Cucumber',
      price: 10,
      rarity: 'common',
      harvestImage: 'items/cucumber.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 10,
      name: 'Zucchini',
      price: 11,
      rarity: 'common',
      harvestImage: 'items/zucchini.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 11,
      name: 'Eggplant',
      price: 20,
      rarity: 'common',
      harvestImage: 'items/eggplant.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 12,
      name: 'Garlic',
      price: 4,
      rarity: 'common',
      harvestImage: 'items/garlic.png',
      growDays: 6,
      plantStages: 6
    },
    {
      id: 13,
      name: 'Lettuce',
      price: 22,
      rarity: 'common',
      harvestImage: 'items/lettuce.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 14,
      name: 'Spinach',
      price: 5,
      rarity: 'common',
      harvestImage: 'items/spinach.png',
      growDays: 6,
      plantStages: 6
    },
    {
      id: 15,
      name: 'Radish',
      price: 3,
      rarity: 'common',
      harvestImage: 'items/radish.png',
      growDays: 6,
      plantStages: 6
    },
    {
      id: 16,
      name: 'Green Pepper',
      price: 24,
      rarity: 'common',
      harvestImage: 'items/green_pepper.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 17,
      name: 'Beetroot',
      price: 12,
      rarity: 'common',
      harvestImage: 'items/beetroot.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 18,
      name: 'Pea',
      price: 38,
      rarity: 'common',
      harvestImage: 'items/pea.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 19,
      name: 'Spring Onion',
      price: 42,
      rarity: 'common',
      harvestImage: 'items/spring_onion.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 20,
      name: 'Red Onion',
      price: 46,
      rarity: 'common',
      harvestImage: 'items/red_onion.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 21,
      name: 'Turnip',
      price: 50,
      rarity: 'common',
      harvestImage: 'items/turnip.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 22,
      name: 'Capsicum',
      price: 55,
      rarity: 'common',
      harvestImage: 'items/capsicum.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 23,
      name: 'Chilli',
      price: 60,
      rarity: 'common',
      harvestImage: 'items/chilli.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 24,
      name: 'Celery',
      price: 66,
      rarity: 'common',
      harvestImage: 'items/celery.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 25,
      name: 'Squash',
      price: 72,
      rarity: 'common',
      harvestImage: 'items/squash.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 26,
      name: 'Kumara',
      price: 79,
      rarity: 'common',
      harvestImage: 'items/kumara.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 27,
      name: 'Red Cabbage',
      price: 87,
      rarity: 'common',
      harvestImage: 'items/red_cabbage.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 28,
      name: 'Leek',
      price: 96,
      rarity: 'common',
      harvestImage: 'items/leek.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 29,
      name: 'Taro',
      price: 106,
      rarity: 'common',
      harvestImage: 'items/taro.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 30,
      name: 'Asparagus',
      price: 118,
      rarity: 'common',
      harvestImage: 'items/asparagus.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 31,
      name: 'Artichoke',
      price: 132,
      rarity: 'common',
      harvestImage: 'items/artichoke.png',
      growDays: 6,
      plantStages: 6,
      goalLocked: true
    },
    {
      id: 33, name: 'Water Retention Fertiliser', type: 'fertiliser', table_key: 'utility', price: 10,
      description: "Apply to a growing crop for $10 and 1 energy. Each stack keeps it watered for one extra day after watering, for this crop's lifetime. Stacks until enough moisture remains to finish growing.",
      image: 'items/utility/fertiliser_water.png', goalLocked: false
    },
    {
      id: 34, name: 'Speed Grow Fertiliser', type: 'fertiliser', table_key: 'utility', price: 12,
      description: "Apply to a growing crop for $12 and 1 energy. Each stack permanently reduces this crop's required watered days by one. Stacks while more than one day remains.",
      image: 'items/utility/fertiliser_grow.png', goalLocked: false
    },
    {
      id: 35, name: 'Quality Fertiliser', type: 'fertiliser', table_key: 'utility', price: 15,
      description: 'Apply before maturity for $15 and 1 energy. Each stack shifts 5 percentage points from lower rarity chances toward higher rarities for this crop. Stacks; cannot change quality once revealed.',
      image: 'items/utility/fertiliser_quality.png', goalLocked: false
    },
    {"id":36,"name":"Strawberry","price":148,"rarity":"common","harvestImage":"items/produce/strawberry.png","growDays":3,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":37,"name":"Blueberry","price":166,"rarity":"common","harvestImage":"items/produce/blueberry.png","growDays":4,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":38,"name":"Lemon","price":185,"rarity":"common","harvestImage":"items/produce/lemon.png","growDays":4,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":39,"name":"Cherry","price":208,"rarity":"common","harvestImage":"items/produce/cherry.png","growDays":3,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":40,"name":"Grapes","price":233,"rarity":"common","harvestImage":"items/produce/grapes.png","growDays":5,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":41,"name":"Watermelon","price":261,"rarity":"common","harvestImage":"items/produce/watermelon.png","growDays":5,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":42,"name":"Pineapple","price":292,"rarity":"common","harvestImage":"items/produce/pineapple.png","growDays":5,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":43,"name":"Mango","price":327,"rarity":"common","harvestImage":"items/produce/mango.png","growDays":4,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":44,"name":"Kiwifruit","price":366,"rarity":"common","harvestImage":"items/produce/kiwifruit.png","growDays":3,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":45,"name":"Coconut","price":410,"rarity":"common","harvestImage":"items/produce/coconut.png","growDays":6,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":46,"name":"Passionfruit","price":459,"rarity":"common","harvestImage":"items/produce/passionfruit.png","growDays":4,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":47,"name":"Dragon Fruit","price":514,"rarity":"common","harvestImage":"items/produce/dragon_fruit.png","growDays":5,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":48,"name":"Durian","price":576,"rarity":"common","harvestImage":"items/produce/durian.png","growDays":6,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":49,"name":"Wasabi","price":645,"rarity":"common","harvestImage":"items/produce/wasabi.png","growDays":3,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":50,"name":"Black Truffle","price":723,"rarity":"common","harvestImage":"items/produce/black_truffle.png","growDays":5,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":51,"name":"Saffron","price":809,"rarity":"common","harvestImage":"items/produce/saffron.png","growDays":4,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":52,"name":"Ghost Pepper","price":906,"rarity":"common","harvestImage":"items/produce/ghost_pepper.png","growDays":5,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":53,"name":"Moon Melon","price":1015,"rarity":"common","harvestImage":"items/produce/moon_melon.png","growDays":6,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"},
    {"id":54,"name":"Golden Carrot","price":1137,"rarity":"common","harvestImage":"items/produce/golden_carrot.png","growDays":6,"plantStages":6,"goalLocked":true,"type":"produce","table_key":"produce_market"}
  ],
  // Precompute shop fallback from the fallback items. This ensures
  // default quantities and pricing are available even if JSON fails
  // to load. These entries are overwritten by loadJSONData() when
  // external data is successfully fetched.
  shop: [
    { itemId: 1, quantity: 100, price: 18, priceSum: 0, daysCount: 0 },
    { itemId: 2, quantity: 100, price: 2, priceSum: 0, daysCount: 0 },
    { itemId: 3, quantity: 100, price: 8, priceSum: 0, daysCount: 0 },
    { itemId: 4, quantity: 100, price: 1, priceSum: 0, daysCount: 0 },
    { itemId: 5, quantity: 100, price: 3, priceSum: 0, daysCount: 0 },
    { itemId: 6, quantity: 100, price: 2, priceSum: 0, daysCount: 0 },
    { itemId: 7, quantity: 100, price: 9, priceSum: 0, daysCount: 0 },
    { itemId: 8, quantity: 100, price: 34, priceSum: 0, daysCount: 0 },
    { itemId: 9, quantity: 100, price: 10, priceSum: 0, daysCount: 0 },
    { itemId: 10, quantity: 100, price: 11, priceSum: 0, daysCount: 0 },
    { itemId: 11, quantity: 100, price: 20, priceSum: 0, daysCount: 0 },
    { itemId: 12, quantity: 100, price: 4, priceSum: 0, daysCount: 0 },
    { itemId: 13, quantity: 100, price: 22, priceSum: 0, daysCount: 0 },
    { itemId: 14, quantity: 100, price: 5, priceSum: 0, daysCount: 0 },
    { itemId: 15, quantity: 100, price: 3, priceSum: 0, daysCount: 0 },
    { itemId: 16, quantity: 100, price: 24, priceSum: 0, daysCount: 0 },
    { itemId: 17, quantity: 100, price: 12, priceSum: 0, daysCount: 0 },
    { itemId: 18, quantity: 100, price: 38, priceSum: 0, daysCount: 0 },
    { itemId: 19, quantity: 100, price: 42, priceSum: 0, daysCount: 0 },
    { itemId: 20, quantity: 100, price: 46, priceSum: 0, daysCount: 0 },
    { itemId: 21, quantity: 100, price: 50, priceSum: 0, daysCount: 0 },
    { itemId: 22, quantity: 100, price: 55, priceSum: 0, daysCount: 0 },
    { itemId: 23, quantity: 100, price: 60, priceSum: 0, daysCount: 0 },
    { itemId: 24, quantity: 100, price: 66, priceSum: 0, daysCount: 0 },
    { itemId: 25, quantity: 100, price: 72, priceSum: 0, daysCount: 0 },
    { itemId: 26, quantity: 100, price: 79, priceSum: 0, daysCount: 0 },
    { itemId: 27, quantity: 100, price: 87, priceSum: 0, daysCount: 0 },
    { itemId: 28, quantity: 100, price: 96, priceSum: 0, daysCount: 0 },
    { itemId: 29, quantity: 100, price: 106, priceSum: 0, daysCount: 0 },
    { itemId: 30, quantity: 100, price: 118, priceSum: 0, daysCount: 0 },
    { itemId: 31, quantity: 100, price: 132, priceSum: 0, daysCount: 0 },
    { itemId: 36, quantity: 100, price: 148, priceSum: 0, daysCount: 0 },
    { itemId: 37, quantity: 100, price: 166, priceSum: 0, daysCount: 0 },
    { itemId: 38, quantity: 100, price: 185, priceSum: 0, daysCount: 0 },
    { itemId: 39, quantity: 100, price: 208, priceSum: 0, daysCount: 0 },
    { itemId: 40, quantity: 100, price: 233, priceSum: 0, daysCount: 0 },
    { itemId: 41, quantity: 100, price: 261, priceSum: 0, daysCount: 0 },
    { itemId: 42, quantity: 100, price: 292, priceSum: 0, daysCount: 0 },
    { itemId: 43, quantity: 100, price: 327, priceSum: 0, daysCount: 0 },
    { itemId: 44, quantity: 100, price: 366, priceSum: 0, daysCount: 0 },
    { itemId: 45, quantity: 100, price: 410, priceSum: 0, daysCount: 0 },
    { itemId: 46, quantity: 100, price: 459, priceSum: 0, daysCount: 0 },
    { itemId: 47, quantity: 100, price: 514, priceSum: 0, daysCount: 0 },
    { itemId: 48, quantity: 100, price: 576, priceSum: 0, daysCount: 0 },
    { itemId: 49, quantity: 100, price: 645, priceSum: 0, daysCount: 0 },
    { itemId: 50, quantity: 100, price: 723, priceSum: 0, daysCount: 0 },
    { itemId: 51, quantity: 100, price: 809, priceSum: 0, daysCount: 0 },
    { itemId: 52, quantity: 100, price: 906, priceSum: 0, daysCount: 0 },
    { itemId: 53, quantity: 100, price: 1015, priceSum: 0, daysCount: 0 },
    { itemId: 54, quantity: 100, price: 1137, priceSum: 0, daysCount: 0 }
  ],
  goals: [
    {
      id: 'market-timing-challenge',
      name: 'Market Timing',
      description: 'Optional: earn $5 realised crop profit on at least 2 sale days in 14 days',
      type: 'economy',
      optional: true,
      goal: { metric: 'tradingChallengeWon', operator: '>=', value: 1 },
      reward: { setFlag: 'market_timing_achieved' },
      message: 'Market Timing complete! You made $5 trading profit across at least two sale days.'
    },
    {
      id: 'day-2-watering',
      name: 'Early Riser',
      description: 'Reach Day 2 to gain watering can',
      type: 'feature',
      goal: { metric: 'day', operator: '>=', value: 2 },
      reward: { unlockTool: 'watering' },
      message: 'Goal complete: Watering Can is now available.'
    },
    {
      id: 'tomato-first-harvest',
      name: 'Tomato Starter',
      description: 'Harvest 1 Tomato',
      type: 'economy',
      goal: { metric: 'itemsHarvested.2', operator: '>=', value: 1 },
      reward: { freePurchases: { itemId: 2, count: 2 } },
      message: 'Goal complete: Next 2 Tomato purchases are free.'
    },
    {
      id: 'diversified-grower',
      name: 'Diversified Grower',
      description: 'Harvest Tomato, Carrot, Potato, and Onion at least once',
      type: 'economy',
      goal: {
        all: [
          { metric: 'itemsHarvested.2', operator: '>=', value: 1 },
          { metric: 'itemsHarvested.4', operator: '>=', value: 1 },
          { metric: 'itemsHarvested.5', operator: '>=', value: 1 },
          { metric: 'itemsHarvested.6', operator: '>=', value: 1 }
        ]
      },
      reward: {
        freePurchases: { itemId: 2, count: 2 }
      },
      message: 'Goal complete: Two free tomato seeds.'
    },
    {
      id: 'steady-expander',
      name: 'Steady Expander',
      description: 'Reach Day 6 and unlock 6 farm tiles',
      type: 'economy',
      goal: {
        all: [
          { metric: 'day', operator: '>=', value: 6 },
          { metric: 'gridUnlockedCount', operator: '>=', value: 6 }
        ]
      },
      reward: { cashBonus: 0.04 },
      message: 'Goal complete: Expansion bonus of 40 G.'
    },
    {
      id: 'premium-first-harvest',
      name: 'Premium First Harvest',
      description: 'Harvest Broccoli once',
      type: 'economy',
      goal: { metric: 'itemsHarvested.8', operator: '>=', value: 1 },
      reward: {
        gardenPrize: 'pot',
        setFlag: 'premium_first_harvest'
      },
      message: 'Goal complete: Sunflowers for your garden.'
    },
    {
      id: 'unlock-tier2-first-expansion',
      name: 'Growth Contract',
      description: 'Reach Day 3 and $220 cash',
      type: 'economy',
      goal: {
        all: [
          { metric: 'day', operator: '>=', value: 3 },
          { metric: 'cash', operator: '>=', value: 220 }
        ]
      },
      reward: {freePurchases: {itemId: 5,count: 4}},
      message: 'Goal complete: Four free potato seeds.'
    },
    {
      id: 'unlock-tier3-growth',
      name: 'Supply Chain Win',
      description: 'Harvest 14 crops and reach $400 cash',
      type: 'economy',
      goal: {
        all: [
          { metric: 'harvestCount', operator: '>=', value: 14 },
          { metric: 'cash', operator: '>=', value: 400 }
        ]
      },
      reward: {gardenPrize: 'straw'},
      message: 'Goal complete: Straw hat for your pet.'
    },
    {
      id: 'unlock-tier4-elite',
      name: 'Elite Futures',
      description: 'Reach $1,200 cash and unlock 8 farm tiles',
      type: 'economy',
      goal: {
        all: [
          { metric: 'cash', operator: '>=', value: 1200 },
          { metric: 'gridUnlockedCount', operator: '>=', value: 8 }
        ]
      },
      reward: {gardenPrize: 'lamp'},
      message: 'Goal complete: Fox lantern for your garden.'
    },
    {
      id: 'cash-150-theme',
      name: 'Pocket Profit',
      description: 'Reach $150 cash',
      type: 'cosmetic',
      goal: { metric: 'cash', operator: '>=', value: 150 },
      reward: { grantCosmetic: 'theme-mono' },
      message: 'Goal complete: Monochrome Green theme awarded.'
    },
    {
      id: 'cash-1000-boost',
      name: 'Early Momentum',
      description: 'Reach $300 cash',
      type: 'cosmetic',
      goal: { metric: 'cash', operator: '>=', value: 300 },
      reward: { grantCosmetic: 'theme-sophisticated' },
      message: 'Goal complete: Sophisticated theme awarded.'
    },
    {
      id: 'cash-10000-boost',
      name: 'Market Veteran',
      description: 'Reach $1,000 cash',
      type: 'cosmetic',
      goal: { metric: 'cash', operator: '>=', value: 1000 },
      reward: { grantCosmetic: 'theme-marble' },
      message: 'Goal complete: Marble theme awarded.'
    },
    {
      id: 'cash-100000-boost',
      name: 'Tycoon',
      description: 'Reach $5,000 cash',
      type: 'cosmetic',
      goal: { metric: 'cash', operator: '>=', value: 5000 },
      reward: { grantCosmetic: 'theme-gold' },
      message: 'Goal complete: Gold theme awarded.'
    },
    {
      id: 'cash-1000000-boost',
      name: 'Legendary Broker',
      description: 'Reach $25,000 cash',
      type: 'cosmetic',
      goal: { metric: 'cash', operator: '>=', value: 25000 },
      reward: {
        grantCosmetic: 'theme-diamond',
        setFlag: 'cash_millionaire'
      },
      message: 'Goal complete: Diamond theme awarded and Millionaire status unlocked.'
    }
  ],
  // Player inventory starts empty. Each entry holds the item id and
  // quantity owned. Additional metadata such as average cost could be
  // stored to calculate profit/loss on sales.
  inventory: [],
  // News events templates. Each entry contains a headline and article
  // template along with an impact percent and duration. When news
  // events are generated (on Thursdays), random items from the current
  // items list are inserted into the templates. The keyword 'sku' in
  // the headline and article is replaced with the selected item name.
  newsEvents: [
    {
      headline: 'Surging demand for sku leads to price hike',
      article: 'In a bustling twist, tech‑savvy adventurers are lining up to purchase sku after a famous alchemist praised its quality. Expect prices to soar!',
      impact: 20,
      duration: 5
    },
    {
      headline: 'Abundant harvest floods market with sku',
      article: 'Farmers report an extraordinary yield of sku this season, leading to a glut in supply. Merchants slash prices to move stock.',
      impact: -15,
      duration: 4
    },
    {
      headline: 'Industrial boom drives up demand for sku',
      article: 'A manufacturing boom has increased the need for sku. Traders anticipate shortages and begin hoarding supplies.',
      impact: 25,
      duration: 3
    },
    {
      headline: 'Strike at the mines reduces sku output',
      article: 'Workers at several mines producing sku have gone on strike, halting operations. Production delays will likely raise prices.',
      impact: 10,
      duration: 4
    },
    {
      headline: 'Recycling initiative cuts cost of sku',
      article: 'A new recycling program floods the market with reclaimed sku, lowering production costs and consumer prices.',
      impact: -20,
      duration: 5
    },
    {
      headline: 'Technological breakthrough reduces need for sku',
      article: 'Innovators have found a way to replace sku in many devices, decreasing its demand. Sellers may need to discount to stay competitive.',
      impact: -10,
      duration: 3
    }
  ],
  messages: [
    { id: 'chapter.feedback', type: 'progress', icon: 'chat', speaker: 'player', emotion: 'neutral', category: 'progress', priority: 'normal', template: '{text}', replaceKey: 'chapter-feedback', replaceScope: 'global' },
    {
      id: 'system.fallback_forgot',
      type: 'system',
      icon: 'chat',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'system',
      priority: 'low',
      template: 'I was gonna say something, but I forgot'
    },
    {
      id: 'intro.welcome_new_game',
      type: 'intro',
      icon: 'sparkle',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'tutorial',
      priority: 'high',
      maxPerDay: 1,
      template: 'Welcome to the Market!'
    },
    {
      id: 'tip.day1.mine_pickaxe',
      type: 'tip',
      icon: 'pickaxe',
      speaker: 'player',
      emotion: 'mining',
      category: 'tips',
      priority: 'normal',
      cooldownMs: 90000,
      replaceKey: 'tip:mine-pickaxe',
      replaceScope: 'global',
      template: 'Tip: Click the pickaxe button, then click a farm tile to mine.'
    },
    {
      id: 'tip.day1.plant_after_mine',
      type: 'tip',
      icon: 'sprout',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'tips',
      priority: 'normal',
      cooldownMs: 90000,
      replaceKey: 'tip:plant-after-mine',
      replaceScope: 'global',
      template: 'Tip: You can plant items on tiles you have freed up!'
    },
    {
      id: 'tip.day1.select_market_then_tile',
      type: 'tip',
      icon: 'sprout',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'tips',
      priority: 'normal',
      cooldownMs: 90000,
      replaceKey: 'tip:select-market-then-tile',
      replaceScope: 'global',
      template: 'Tip: Click an item from Market, then click a free tile to plant.'
    },
    {
      id: 'tip.day1.water_crops',
      type: 'tip',
      icon: 'watering',
      speaker: 'player',
      emotion: 'watering',
      category: 'tips',
      priority: 'normal',
      cooldownMs: 90000,
      replaceKey: 'tip:water-crops',
      replaceScope: 'global',
      template: 'Tip: Use the watering can tool on planted crops to help them grow.'
    },
    {
      id: 'tip.day1.harvest_ready',
      type: 'tip',
      icon: 'sprout',
      speaker: 'player',
      emotion: 'excited',
      category: 'tips',
      priority: 'normal',
      cooldownMs: 90000,
      replaceKey: 'tip:harvest-ready',
      replaceScope: 'global',
      template: 'Tip: A crop is ready. Click it with gloves to harvest.'
    },
    {
      id: 'tip.low_energy_rest',
      type: 'tip',
      icon: 'clock',
      speaker: 'player',
      emotion: 'tired',
      category: 'tips',
      priority: 'low',
      cooldownMs: 70000,
      replaceKey: 'tip:low-energy',
      replaceScope: 'global',
      template: 'Low energy. Rest to start the next day and refill energy.'
    },
    {
      id: 'idle.session_time',
      type: 'idle',
      icon: 'clock',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'idle',
      priority: 'low',
      cooldownMs: 60000,
      template: 'You have played for {sessionDuration} this session!'
    },
    {
      id: 'idle.grow_hype',
      type: 'idle',
      icon: 'chat',
      speaker: 'player',
      emotion: 'excited',
      category: 'idle',
      priority: 'low',
      cooldownMs: 60000,
      template: 'I love seeing all the {itemNamePlural} growing!'
    },
    {
      id: 'commerce.buy_streak_seed',
      type: 'market',
      icon: 'chat',
      speaker: 'farmer',
      emotion: 'produce',
      category: 'progress',
      priority: 'normal',
      template: 'Wow, buying lots of {itemName} I see!'
    },
    {
      id: 'commerce.buy_streak_seed_mixed',
      type: 'market',
      icon: 'chat',
      speaker: 'farmer',
      emotion: 'produce',
      category: 'progress',
      priority: 'normal',
      template: 'Mixing it up I see!'
    },
    {
      id: 'idle.rain_crops_sparkle',
      type: 'idle',
      icon: 'sparkle',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'idle',
      priority: 'low',
      cooldownMs: 60000,
      template: 'The rain makes your crops sparkle!'
    },
    {
      id: 'idle.rain_cosy_noises',
      type: 'idle',
      icon: 'chat',
      speaker: 'player',
      emotion: 'neutral',
      category: 'idle',
      priority: 'low',
      cooldownMs: 60000,
      template: '*Cosy rain noises*'
    },
    {
      id: 'idle.rain_free_watering',
      type: 'idle',
      icon: 'watering',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'idle',
      priority: 'low',
      cooldownMs: 60000,
      template: 'Rain day perk: no watering rounds today.'
    },
    {
      id: 'idle.rain_muddy_boots',
      type: 'idle',
      icon: 'chat',
      speaker: 'player',
      emotion: 'neutral',
      category: 'idle',
      priority: 'low',
      cooldownMs: 60000,
      template: 'Muddy boots, happy crops.'
    },
    {
      id: 'weather.rain_today',
      type: 'weather',
      icon: 'watering',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'weather',
      priority: 'normal',
      replaceKey: 'weather:today',
      replaceScope: 'day',
      template: "It's raining today! No watering needed!"
    },
    {
      id: 'weather.storm_tomorrow_warning',
      type: 'weather',
      icon: 'chat',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'weather',
      priority: 'low',
      replaceKey: 'weather:forecast',
      replaceScope: 'day',
      template: 'Looks like clouds on the horizon.'
    },
    {
      id: 'weather.rain_muddy_ground_pickaxe',
      type: 'weather',
      icon: 'pickaxe',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'weather',
      priority: 'low',
      replaceKey: 'weather:pickaxe-rain',
      replaceScope: 'day',
      template: 'Muddy ground today: mining costs +1 energy.'
    },
    {
      id: 'progress.infrastructure_refilled',
      type: 'farm',
      icon: 'watering',
      speaker: 'player',
      emotion: 'watering',
      category: 'progress',
      priority: 'normal',
      replaceKey: 'progress:water',
      replaceScope: 'day',
      template: '{itemName} tank days: {currentUnits}/{capacityUnits} (+{addedUnits})'
    },
    {
      id: 'progress.infrastructure_tank_full',
      type: 'farm',
      icon: 'watering',
      speaker: 'player',
      emotion: 'watering',
      category: 'progress',
      priority: 'normal',
      replaceKey: 'progress:water',
      replaceScope: 'day',
      template: '{itemName} tank full for watering days! ({currentUnits}/{capacityUnits})'
    },
    {
      id: 'progress.sprinkler_out_of_water',
      type: 'farm',
      icon: 'watering',
      speaker: 'farmer',
      emotion: 'watering',
      category: 'progress',
      priority: 'normal',
      replaceKey: 'progress:sprinkler-dry',
      replaceScope: 'day',
      template: 'Sprinkler is out of tank days. Refill it with the watering can!'
    },
    {
      id: 'progress.sprinkler_tank_low',
      type: 'farm',
      icon: 'watering',
      speaker: 'farmer',
      emotion: 'watering',
      category: 'progress',
      priority: 'low',
      replaceKey: 'progress:sprinkler-low',
      replaceScope: 'day',
      template: 'Sprinkler tank days low: {currentUnits}/{capacityUnits}'
    },
    {
      id: 'progress.sprinklers_empty_at_dawn',
      type: 'farm',
      icon: 'watering',
      speaker: 'farmer',
      emotion: 'watering',
      category: 'progress',
      priority: 'low',
      replaceKey: 'progress:sprinklers-empty-dawn',
      replaceScope: 'day',
      template: '{sprinklerCount} sprinkler(s) had no tank days at dawn. Refill with the watering can.'
    },
    {
      id: 'tip.sprinkler_dawn_refill',
      type: 'tip',
      icon: 'watering',
      speaker: 'farmer',
      emotion: 'neutral',
      category: 'tips',
      priority: 'normal',
      replaceKey: 'tip:sprinkler-basics',
      replaceScope: 'global',
      template: 'Sprinklers water at dawn and use 1 tank day when they water at least one crop. Refill with the watering can.'
    },
    {
      id: 'progress.sprinklers_dawn_watered',
      type: 'farm',
      icon: 'watering',
      speaker: 'farmer',
      emotion: 'watering',
      category: 'progress',
      priority: 'normal',
      replaceKey: 'progress:sprinklers-dawn',
      replaceScope: 'day',
      template: 'Dawn sprinklers: {sprinklerCount} active, watered {cropsWatered} crop(s), used {waterUnitsConsumed} tank day(s){bonusText}.'
    },
    {
      id: 'progress.sprinklers_rain_refilled',
      type: 'weather',
      icon: 'watering',
      speaker: 'farmer',
      emotion: 'watering',
      category: 'weather',
      priority: 'low',
      replaceKey: 'weather:sprinkler-refill',
      replaceScope: 'day',
      template: 'Rain refilled {sprinklersRefilled} sprinkler tank(s) (+{waterUnitsAdded} tank days).'
    }
  ],
  // History of news events by week. This structure records which
  // events were generated on each week so that players can browse
  // previous news. Each entry is an array of event objects.
  newsHistory: [],
  // Store items for cosmetics. These definitions include pricing and
  // unlocked state. When adding more themes or skins, populate this
  // list accordingly.
  store: {
    cosmetics: [
      { id: 'theme-default', name: 'Default', type: 'theme', price: 0, unlocked: true },
      { id: 'theme-mono',    name: 'Monochrome Green', type: 'theme', price: 500, unlocked: false },
      { id: 'theme-aqua',    name: 'Aquatic Blue', type: 'theme', price: 500, unlocked: false },
      { id: 'theme-flame',   name: 'Flame Vixen', type: 'theme', price: 500, unlocked: false },
      { id: 'theme-coder',   name: 'Coder Black', type: 'theme', price: 500, unlocked: false },
      { id: 'theme-hotdog',  name: 'Hotdog Stand', type: 'theme', price: 500, unlocked: false },
      { id: 'theme-teal',    name: 'Teal Breeze', type: 'theme', price: 500, unlocked: false },
      { id: 'theme-sophisticated', name: 'Sophisticated Look', type: 'theme', price: 5000, unlocked: false },
      { id: 'theme-marble',  name: 'Marble Luxe', type: 'theme', price: 20000, unlocked: false },
      { id: 'theme-gold',    name: 'Gold Dynasty', type: 'theme', price: 200000, unlocked: false },
      { id: 'theme-diamond', name: 'Diamond Apex', type: 'theme', price: 2000000, unlocked: false }
    ]
  }
};

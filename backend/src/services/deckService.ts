import type {
  Card,
  CardType,
  EncounterCard,
  MythosCard,
  AssetCard,
  SpellCard,
  ConditionCard,
  ContactCard,
  EventCard,
  RumorCard,
  DeckConfig,
  Deck,
} from '../../../shared/types';

// Утилита для перемешивания (Fisher-Yates)
export function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Создание колоды из массива карт
export function createDeck<T extends Card>(cards: T[]): Deck<T> {
  return {
    cards: shuffle(cards),
    discard: [],
  };
}

// Розыгрыш карты из колоды
export function drawCard<T extends Card>(deck: Deck<T>): T | null {
  if (deck.cards.length === 0) {
    if (deck.discard.length === 0) return null;
    // Перемешиваем сброс и формируем новую колоду
    deck.cards = shuffle(deck.discard);
    deck.discard = [];
  }
  return deck.cards.pop() ?? null;
}

// Сброс карты
export function discardCard<T extends Card>(deck: Deck<T>, card: T): void {
  deck.discard.push(card);
}

// Создание стартовых колод для игры
export function createInitialDecks(ancientId: string): DeckConfig {
  return {
    encounter: createDeck(generateEncounterCards()),
    mythos: createDeck(generateMythosCards(ancientId)),
    asset: createDeck(generateAssetCards()),
    spell: createDeck(generateSpellCards()),
    condition: createDeck(generateConditionCards()),
    contact: createDeck(generateContactCards()),
    event: createDeck(generateEventCards()),
    rumor: createDeck(generateRumorCards()),
  };
}

// Генерация карт столкновений (пример)
function generateEncounterCards(): EncounterCard[] {
  const cards: EncounterCard[] = [
    {
      id: 'enc_1',
      type: 'encounter',
      name: 'Странные символы',
      description: 'На стене вы замечаете странные символы, которые словно светятся в темноте.',
      location: 'arkham',
      tests: [{ skill: 'observation', difficulty: 4 }],
      flavorText: 'Знание — это проклятие, которое нельзя отменить.',
    },
    {
      id: 'enc_2',
      type: 'encounter',
      name: 'Встреча в переулке',
      description: 'Тёмная фигура преграждает вам путь.',
      location: 'london',
      tests: [{ skill: 'strength', difficulty: 3 }, { skill: 'sneak', difficulty: 3 }],
      flavorText: 'Иногда бегство — лучший выбор.',
    },
    {
      id: 'enc_3',
      type: 'encounter',
      name: 'Запретная книга',
      description: 'В старой библиотеке вы находите книгу с запретными знаниями.',
      location: 'paris',
      tests: [{ skill: 'willpower', difficulty: 5 }],
      flavorText: 'Некоторые знания лучше оставить нераскрытыми.',
    },
    {
      id: 'enc_4',
      type: 'encounter',
      name: 'Таинственный незнакомец',
      description: 'Человек в плаще предлагает вам странную сделку.',
      location: 'cairo',
      tests: [{ skill: 'influence', difficulty: 4 }],
      flavorText: 'Доверие — опасная вещь в этих краях.',
    },
    {
      id: 'enc_5',
      type: 'encounter',
      name: 'Древний артефакт',
      description: 'Среди руин вы замечаете артефакт, излучающий тёмную энергию.',
      location: 'istanbul',
      tests: [{ skill: 'luck', difficulty: 3 }],
      flavorText: 'Удача может быть как даром, так и проклятием.',
    },
    {
      id: 'enc_6',
      type: 'encounter',
      name: 'Шёпот теней',
      description: 'Тени вокруг вас будто движутся сами по себе.',
      location: 'shanghai',
      tests: [{ skill: 'willpower', difficulty: 4 }, { skill: 'observation', difficulty: 3 }],
      flavorText: 'Тени помнят то, что люди забыли.',
    },
    {
      id: 'enc_7',
      type: 'encounter',
      name: 'Культист',
      description: 'Последователь Древнего преграждает вам путь.',
      location: 'tokyo',
      tests: [{ skill: 'strength', difficulty: 4 }, { skill: 'influence', difficulty: 4 }],
      flavorText: 'Фанатизм — страшная сила.',
    },
    {
      id: 'enc_8',
      type: 'encounter',
      name: 'Закрытые врата',
      description: 'Портал закрыт, но вы чувствуете, что он может открыться.',
      location: 'newyork',
      tests: [{ skill: 'observation', difficulty: 5 }],
      flavorText: 'Врата между мирами тонки, как паутина.',
    },
  ];
  return cards;
}

// Генерация карт мифоса
function generateMythosCards(ancientId: string): MythosCard[] {
  const cards: MythosCard[] = [
    {
      id: 'mythos_1',
      type: 'mythos',
      name: 'Звёзды сошлись',
      description: 'Звёзды выстраиваются в зловещую конфигурацию.',
      mythosEffect: 'Добавьте 1 жетон Doom на дорожку Doom.',
      doom: 1,
    },
    {
      id: 'mythos_2',
      type: 'mythos',
      name: 'Пробуждение зла',
      description: 'Древнее зло пробуждается.',
      mythosEffect: 'Поместите жетон Монстра в локацию Каир.',
      spawnLocation: 'cairo',
    },
    {
      id: 'mythos_3',
      type: 'mythos',
      name: 'Тьма наступает',
      description: 'Тьма окутывает мир.',
      mythosEffect: 'Все игроки теряют 1 единицу рассудка.',
    },
    {
      id: 'mythos_4',
      type: 'mythos',
      name: 'Сдвиг реальности',
      description: 'Реальность искажается.',
      mythosEffect: 'Переместите всех монстров на одну соседнюю локацию.',
    },
    {
      id: 'mythos_5',
      type: 'mythos',
      name: 'Дары бездны',
      description: 'Щедрый дар от Древних.',
      mythosEffect: 'Каждый игрок получает карту Ассета.',
    },
    {
      id: 'mythos_6',
      type: 'mythos',
      name: 'Печать слабеет',
      description: 'Печать, удерживающая Древнего, слабеет.',
      mythosEffect: 'Добавьте 2 жетона Doom на дорожку Doom.',
      doom: 2,
    },
    {
      id: 'mythos_7',
      type: 'mythos',
      name: 'Нашествие',
      description: 'Монстры появляются по всему миру.',
      mythosEffect: 'Появляется монстр в каждой локации с порталом.',
      spawnLocation: 'random',
    },
    {
      id: 'mythos_8',
      type: 'mythos',
      name: 'Безумие',
      description: 'Шёпот Древного сводит с ума.',
      mythosEffect: 'Каждый игрок должен пройти проверку Воли или потерять 1 рассудок.',
    },
    {
      id: 'mythos_9',
      type: 'mythos',
      name: 'Эпидемия',
      description: 'Болезнь распространяется по городу.',
      mythosEffect: 'Все исследователи в одной локации теряют 1 здоровье.',
    },
    {
      id: 'mythos_10',
      type: 'mythos',
      name: 'Тайные знания',
      description: 'Древние тексты открывают свои секреты.',
      mythosEffect: 'Каждый игрок может получить 1 улику.',
    },
  ];
  return cards;
}

// Генерация карт ассетов
function generateAssetCards(): AssetCard[] {
  return [
    { id: 'asset_1', type: 'asset', name: 'Старый пистолет', description: '+2 к броскам Силы в бою.', bonuses: { strength: 2 }, hands: 1, cost: 2 },
    { id: 'asset_2', type: 'asset', name: 'Библиотека', description: '+2 к броскам Наблюдательности.', bonuses: { observation: 2 }, hands: 0, cost: 3 },
    { id: 'asset_3', type: 'asset', name: 'Амулет защиты', description: '+1 ко всем проверкам.', bonuses: { willpower: 1, strength: 1, sneak: 1 }, hands: 0, cost: 4 },
    { id: 'asset_4', type: 'asset', name: 'Карта', description: '+1 к броскам Удачи при путешествии.', bonuses: { luck: 1 }, hands: 0, cost: 1 },
    { id: 'asset_5', type: 'asset', name: 'Двуствольный дробовик', description: '+3 к броскам Силы в бою.', bonuses: { strength: 3 }, hands: 2, cost: 3 },
    { id: 'asset_6', type: 'asset', name: 'Талисман удачи', description: '+2 к броскам Удачи.', bonuses: { luck: 2 }, hands: 0, cost: 2 },
    { id: 'asset_7', type: 'asset', name: 'Записная книжка', description: '+2 к броскам Влияния.', bonuses: { influence: 2 }, hands: 0, cost: 2 },
    { id: 'asset_8', type: 'asset', name: 'Фонарь', description: '+1 к броскам Наблюдательности.', bonuses: { observation: 1 }, hands: 1, cost: 1 },
    { id: 'asset_9', type: 'asset', name: 'Револьвер', description: '+2 к Силе, можно использовать дважды за раунд.', bonuses: { strength: 2 }, hands: 1, cost: 3 },
    { id: 'asset_10', type: 'asset', name: 'Магический фолиант', description: '+2 к Воле, позволяет учить заклинания.', bonuses: { willpower: 2 }, hands: 1, cost: 4 },
    { id: 'asset_11', type: 'asset', name: 'Аптечка', description: 'Восстанавливает 1 здоровье.', bonuses: {}, hands: 1, cost: 2 },
    { id: 'asset_12', type: 'asset', name: 'Деньги', description: 'Можно потратить на покупку предметов.', bonuses: {}, hands: 0, cost: 0 },
    { id: 'asset_13', type: 'asset', name: 'Улики', description: 'Помогают раскрыть заговор.', bonuses: {}, hands: 0, cost: 0 },
    { id: 'asset_14', type: 'asset', name: 'Благословение', description: '+1 ко всем характеристикам.', bonuses: { willpower: 1, influence: 1, observation: 1, strength: 1, sneak: 1, luck: 1 }, hands: 0, cost: 5 },
    { id: 'asset_15', type: 'asset', name: 'Проклятие', description: '-1 ко всем характеристикам.', bonuses: { willpower: -1, influence: -1, observation: -1, strength: -1, sneak: -1, luck: -1 }, hands: 0, cost: 0 },
  ];
}

// Генерация карт заклинаний
function generateSpellCards(): SpellCard[] {
  return [
    { id: 'spell_1', type: 'spell', name: 'Знак Старейшин', description: 'Добавьте 2 к любому броску.', sanityCost: 1, staminaCost: 0, bonuses: { luck: 2 } },
    { id: 'spell_2', type: 'spell', name: 'Отпугивание', description: 'Автоматически победите в одной проверке Силы.', sanityCost: 2, staminaCost: 1, bonuses: { strength: 4 } },
    { id: 'spell_3', type: 'spell', name: 'Ясновидение', description: 'Посмотрите верхнюю карту колоды Мифоса.', sanityCost: 1, staminaCost: 0, bonuses: { observation: 3 } },
    { id: 'spell_4', type: 'spell', name: 'Барьер разума', description: 'Защитите себя от ужаса.', sanityCost: 0, staminaCost: 1, bonuses: { willpower: 3 } },
    { id: 'spell_5', type: 'spell', name: 'Теневой шаг', description: 'Телепортируйтесь в соседнюю локацию.', sanityCost: 2, staminaCost: 0, bonuses: { sneak: 4 } },
    { id: 'spell_6', type: 'spell', name: 'Лечение', description: 'Восстановите 2 здоровья.', sanityCost: 1, staminaCost: 0, bonuses: {} },
    { id: 'spell_7', type: 'spell', name: 'Восстановление рассудка', description: 'Восстановите 2 рассудка.', sanityCost: 0, staminaCost: 1, bonuses: {} },
    { id: 'spell_8', type: 'spell', name: 'Огненный шар', description: 'Нанесите 2 урона всем монстрам в локации.', sanityCost: 2, staminaCost: 2, bonuses: { strength: 3 } },
    { id: 'spell_9', type: 'spell', name: 'Защита от зла', description: 'Иммунитет к ужасу на 1 раунд.', sanityCost: 1, staminaCost: 0, bonuses: { willpower: 2 } },
    { id: 'spell_10', type: 'spell', name: 'Призыв удачного момента', description: 'Автоматический успех следующей проверки.', sanityCost: 3, staminaCost: 1, bonuses: { luck: 5 } },
  ];
}

// Генерация карт условий
function generateConditionCards(): ConditionCard[] {
  return [
    { id: 'cond_1', type: 'condition', name: 'Повреждена рука', description: 'Вы ранены.', penalty: { strength: -1 }, isNegative: true },
    { id: 'cond_2', type: 'condition', name: 'Ночной кошмар', description: 'Вы не спали.', penalty: { willpower: -1, observation: -1 }, isNegative: true },
    { id: 'cond_3', type: 'condition', name: 'Паранойя', description: 'Вы никому не доверяете.', penalty: { influence: -2 }, isNegative: true },
    { id: 'cond_4', type: 'condition', name: 'Благословение', description: 'Древний благосклонен к вам.', penalty: { luck: 1 }, isNegative: false },
    { id: 'cond_5', type: 'condition', name: 'Оккультное знание', description: 'Вы познали тайны.', penalty: { observation: 1, willpower: 1 }, isNegative: false },
    { id: 'cond_6', type: 'condition', name: 'Истощение', description: 'Вы устали.', penalty: { strength: -1, willpower: -1 }, isNegative: true },
    { id: 'cond_7', type: 'condition', name: 'Вдохновение', description: 'Вы полны решимости.', penalty: { willpower: 1, influence: 1 }, isNegative: false },
    { id: 'cond_8', type: 'condition', name: 'Ранен', description: 'Серьёзная рана.', penalty: { strength: -2, sneak: -1 }, isNegative: true },
    { id: 'cond_9', type: 'condition', name: 'Безумие', description: 'Ваш разум повреждён.', penalty: { willpower: -2, observation: -1 }, isNegative: true },
    { id: 'cond_10', type: 'condition', name: 'Удача', description: 'Фортуна на вашей стороне.', penalty: { luck: 2 }, isNegative: false },
  ];
}

// Генерация карт контактов
function generateContactCards(): ContactCard[] {
  return [
    { id: 'contact_1', type: 'contact', name: 'Профессор Армитедж', description: 'Библиотекарь Мискатоникского университета.', location: 'arkham', provideBonus: 'library_access' },
    { id: 'contact_2', type: 'contact', name: 'Инспектор Леграс', description: 'Полицейский из Нового Орлеана.', location: 'newyork', provideBonus: 'police_backup' },
    { id: 'contact_3', type: 'contact', name: 'Гарри Гудини', description: 'Мастер побега.', location: 'london', provideBonus: 'escape_artist' },
    { id: 'contact_4', type: 'contact', name: 'Алистер', description: 'Британский оккультист.', location: 'london', provideBonus: 'occult_knowledge' },
    { id: 'contact_5', type: 'contact', name: 'Доктор Мухаммед', description: 'Археолог из Каира.', location: 'cairo', provideBonus: 'archaeological_expertise' },
    { id: 'contact_6', type: 'contact', name: 'Мария Чен', description: 'Член тайного общества в Шанхае.', location: 'shanghai', provideBonus: 'secret_society' },
    { id: 'contact_7', type: 'contact', name: 'Детектив Браун', description: 'Частный детектив.', location: 'chicago', provideBonus: 'investigation_bonus' },
    { id: 'contact_8', type: 'contact', name: 'Графиня Волкова', description: 'Русская аристократка.', location: 'moscow', provideBonus: 'aristocrat_connection' },
    { id: 'contact_9', type: 'contact', name: 'Шейх Аль-Рашид', description: 'Богатый торговец.', location: 'mecca', provideBonus: 'wealth' },
    { id: 'contact_10', type: 'contact', name: 'Ямамото Сан', description: 'Мастер боевых искусств.', location: 'tokyo', provideBonus: 'martial_arts_training' },
  ];
}

// Генерация карт событий
function generateEventCards(): EventCard[] {
  return [
    { id: 'event_1', type: 'event', name: 'Землетрясение', description: 'Все игроки в текущей локации должны пройти проверку Ловкости.', trigger: 'mythos', effect: 'all_players_dex_check' },
    { id: 'event_2', type: 'event', name: 'Эпидемия', description: 'Все игроки теряют 1 выносливость.', trigger: 'mythos', effect: 'all_players_damage' },
    { id: 'event_3', type: 'event', name: 'Благодатный знак', description: 'Все игроки восстанавливают 1 рассудок.', trigger: 'upkeep', effect: 'all_players_heal_sanity' },
    { id: 'event_4', type: 'event', name: 'Поставки', description: 'Каждый игрок получает 1 ресурс.', trigger: 'upkeep', effect: 'all_players_resource' },
    { id: 'event_5', type: 'event', name: 'Внезапная атака', description: 'Монстр появляется в случайной локации.', trigger: 'encounter', effect: 'random_monster_spawn' },
    { id: 'event_6', type: 'event', name: 'Находка', description: 'Каждый игрок получает 1 улику.', trigger: 'action', effect: 'all_players_clue' },
    { id: 'event_7', type: 'event', name: 'Тайное общество', description: 'Игроки могут получить помощь от тайного общества.', trigger: 'action', effect: 'secret_society_help' },
    { id: 'event_8', type: 'event', name: 'Портал открывается', description: 'Новый портал появляется в случайной локации.', trigger: 'mythos', effect: 'random_portal_spawn' },
  ];
}

// Генерация карт слухов
function generateRumorCards(): RumorCard[] {
  return [
    { id: 'rumor_1', type: 'rumor', name: 'Ритуал в пустыне', description: 'Культисты проводят ритуал.', doomPerTurn: 1, resolution: 'Проведите проверку Наблюдательности 5 в локации Каир.', location: 'cairo' },
    { id: 'rumor_2', type: 'rumor', name: 'Тень над портом', description: 'Странные корабли прибывают ночью.', doomPerTurn: 1, resolution: 'Проведите проверку Силы 4 в локации Лондон.', location: 'london' },
    { id: 'rumor_3', type: 'rumor', name: 'Шёпот в подземельях', description: 'Что-то движется под городом.', doomPerTurn: 2, resolution: 'Проведите проверку Воли 5 в локации Париж.', location: 'paris' },
    { id: 'rumor_4', type: 'rumor', name: 'Культ Ктулху', description: 'Последователи Древного активизировались.', doomPerTurn: 1, resolution: 'Уничтожьте монстра в любой локации.', location: 'random' },
    { id: 'rumor_5', type: 'rumor', name: 'Проклятие Йига', description: 'Змеи нападают на путешественников.', doomPerTurn: 1, resolution: 'Проведите проверку Удачи 4.', location: 'africa' },
    { id: 'rumor_6', type: 'rumor', name: 'Тайные эксперименты', description: 'Учёные проводят опасные опыты.', doomPerTurn: 2, resolution: 'Проведите проверку Наблюдательности 5 в Москве.', location: 'moscow' },
    { id: 'rumor_7', type: 'rumor', name: 'Врата в бездну', description: 'Портал в иное измерение открывается.', doomPerTurn: 3, resolution: 'Закройте портал в любой локации.', location: 'random' },
  ];
}

// Получить случайную карту определённого типа
export function getRandomCard<T extends Card>(cards: T[]): T | null {
  if (cards.length === 0) return null;
  return cards[Math.floor(Math.random() * cards.length)];
}

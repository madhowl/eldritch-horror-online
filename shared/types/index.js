"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SKILL_NAMES = exports.LOCATIONS = exports.ANCIENT_ONES = exports.INVESTIGATORS = void 0;
// Доступные исследователи
exports.INVESTIGATORS = [
    { id: 'agatha', name: 'Агата Крэнстон', uniqueCard: true, stats: { willpower: 3, influence: 3, observation: 2, strength: 1, sneak: 2, luck: 2 }, maxSanity: 8, maxStamina: 5, startingLocation: 'arkham', abilities: ['elder_sign_bonus'] },
    { id: 'ashcan', name: 'Эшкан Пит', uniqueCard: true, stats: { willpower: 2, influence: 1, observation: 2, strength: 2, sneak: 3, luck: 3 }, maxSanity: 7, maxStamina: 6, startingLocation: 'arkham', abilities: ['dog_companion'] },
    { id: 'daisy', name: 'Дейзи Уокер', uniqueCard: true, stats: { willpower: 4, influence: 2, observation: 3, strength: 1, sneak: 1, luck: 2 }, maxSanity: 9, maxStamina: 4, startingLocation: 'arkham', abilities: ['library_access'] },
    { id: 'gloria', name: 'Глория Голдберг', uniqueCard: true, stats: { willpower: 2, influence: 3, observation: 2, strength: 2, sneak: 2, luck: 2 }, maxSanity: 7, maxStamina: 6, startingLocation: 'arkham', abilities: ['author_bonus'] },
    { id: 'jim', name: 'Дим Кули', uniqueCard: true, stats: { willpower: 2, influence: 1, observation: 2, strength: 3, sneak: 2, luck: 3 }, maxSanity: 7, maxStamina: 7, startingLocation: 'arkham', abilities: ['detective_bonus'] },
    { id: 'mohammed', name: 'Мохаммед Эбед', uniqueCard: true, stats: { willpower: 2, influence: 2, observation: 3, strength: 2, sneak: 2, luck: 2 }, maxSanity: 7, maxStamina: 6, startingLocation: 'cairo', abilities: ['desert_survival'] },
    { id: 'sister_mary', name: 'Сестра Мэри', uniqueCard: true, stats: { willpower: 4, influence: 3, observation: 1, strength: 1, sneak: 1, luck: 3 }, maxSanity: 8, maxStamina: 5, startingLocation: 'arkham', abilities: ['faith'] },
    { id: 'vincent', name: 'Винсин Ли', uniqueCard: true, stats: { willpower: 3, influence: 1, observation: 2, strength: 3, sneak: 2, luck: 2 }, maxSanity: 6, maxStamina: 8, startingLocation: 'shanghai', abilities: ['martial_arts'] },
];
exports.ANCIENT_ONES = [
    { id: 'azathoth', name: 'Азатот', doomTrack: 13, awakenRating: 30, combatRating: -3, horrorRating: 5, abilities: ['sleeping'], description: 'Слепой безумный бог' },
    { id: 'cthulhu', name: 'Ктулху', doomTrack: 10, awakenRating: 26, combatRating: -4, horrorRating: 6, abilities: ['rising', 'dreams'], description: 'Великий спящий' },
    { id: 'hastur', name: 'Хастур', doomTrack: 10, awakenRating: 28, combatRating: -4, horrorRating: 5, abilities: ['rising', 'madness'], description: 'Неименуемый' },
    { id: 'nyarlathotep', name: 'Ньярлатотеп', doomTrack: 12, awakenRating: 28, combatRating: -3, horrorRating: 4, abilities: ['chaos', 'masks'], description: 'Ползучий хаос' },
    { id: 'shub', name: 'Шуб-Ниггурат', doomTrack: 14, awakenRating: 30, combatRating: -3, horrorRating: 4, abilities: ['fertility', 'offspring'], description: 'Чёрный козёл лесов' },
    { id: 'yig', name: 'Йиг', doomTrack: 10, awakenRating: 20, combatRating: -2, horrorRating: 4, abilities: ['curse'], description: 'Отец змей' },
    { id: 'yog', name: 'Йог-Сотот', doomTrack: 12, awakenRating: 30, combatRating: -5, horrorRating: 5, abilities: ['gate_key'], description: 'Врата и ключ' },
];
exports.LOCATIONS = [
    { id: 'london', name: 'Лондон', region: 'europe', connections: ['paris', 'rome', 'istanbul'], encounterDeck: [] },
    { id: 'paris', name: 'Париж', region: 'europe', connections: ['london', 'rome'], encounterDeck: [] },
    { id: 'rome', name: 'Рим', region: 'europe', connections: ['london', 'paris', 'istanbul', 'cairo'], encounterDeck: [] },
    { id: 'istanbul', name: 'Стамбул', region: 'europe', connections: ['london', 'rome', 'cairo', 'moscow'], encounterDeck: [] },
    { id: 'cairo', name: 'Каир', region: 'africa', connections: ['rome', 'istanbul', 'mecca', 'kongo'], encounterDeck: [] },
    { id: 'mecca', name: 'Мекка', region: 'africa', connections: ['cairo'], encounterDeck: [] },
    { id: 'kongo', name: 'Конго', region: 'africa', connections: ['cairo', 'buenosaires'], encounterDeck: [] },
    { id: 'moscow', name: 'Москва', region: 'russia', connections: ['istanbul', 'petrograd'], encounterDeck: [] },
    { id: 'petrograd', name: 'Петроград', region: 'russia', connections: ['moscow'], encounterDeck: [] },
    { id: 'shanghai', name: 'Шанхай', region: 'asia', connections: ['tokyo', 'beijing', 'sydney'], encounterDeck: [] },
    { id: 'beijing', name: 'Пекин', region: 'asia', connections: ['shanghai', 'tokyo'], encounterDeck: [] },
    { id: 'tokyo', name: 'Токио', region: 'asia', connections: ['shanghai', 'beijing', 'sydney'], encounterDeck: [] },
    { id: 'sydney', name: 'Сидней', region: 'australia', connections: ['tokyo', 'shanghai'], encounterDeck: [] },
    { id: 'sanfrancisco', name: 'Сан-Франциско', region: 'usa', connections: ['chicago', 'mexico', 'honolulu'], encounterDeck: [] },
    { id: 'chicago', name: 'Чикаго', region: 'usa', connections: ['sanfrancisco', 'newyork', 'mexico'], encounterDeck: [] },
    { id: 'newyork', name: 'Нью-Йорк', region: 'usa', connections: ['chicago', 'arkham'], encounterDeck: [] },
    { id: 'arkham', name: 'Аркхэм', region: 'usa', connections: ['newyork'], encounterDeck: [] },
    { id: 'mexico', name: 'Мехико', region: 'southamerica', connections: ['sanfrancisco', 'chicago', 'buenosaires'], encounterDeck: [] },
    { id: 'buenosaires', name: 'Буэнос-Айрес', region: 'southamerica', connections: ['mexico', 'kongo'], encounterDeck: [] },
    { id: 'rio', name: 'Рио-де-Жанейро', region: 'southamerica', connections: ['buenosaires'], encounterDeck: [] },
    { id: 'honolulu', name: 'Гонолулу', region: 'pacific', connections: ['sanfrancisco', 'tokyo'], encounterDeck: [] },
];
exports.SKILL_NAMES = {
    willpower: 'Воля',
    influence: 'Влияние',
    observation: 'Наблюдательность',
    strength: 'Сила',
    sneak: 'Скрытность',
    luck: 'Удача',
};
//# sourceMappingURL=index.js.map
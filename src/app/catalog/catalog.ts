import { core } from './core.ts';

export const catalogVersion = 1;
export type Entry = {
  id: string;
  locale: 'es-ES';
  lemma: string;
  partOfSpeech:
    | 'noun'
    | 'verb'
    | 'number'
    | 'expression'
    | 'adverb'
    | 'adjective'
    | 'proper noun'
    | 'pronoun'
    | 'determiner'
    | 'preposition'
    | 'conjunction'
    | 'interrogative';
  gender?: 'masculine' | 'feminine';
  article?: string;
  plural?: string;
  example: { es: string; en: string };
};
export type Card = {
  id: string;
  entryId: string;
  direction: 'en-es' | 'es-en';
  prompt: { en: string };
  cue?: { en: string };
  articleRule: 'required-definite' | 'none';
  accepted: string[];
};
export const entries: Record<string, Entry> = {};
export const cards: Record<string, Card> = {};

// Codes are permanent. Never renumber when reordering or retiring content.
function add(
  code: string,
  prompt: string,
  cue: string,
  answer: string,
  es: string,
  en: string,
  details: Omit<Entry, 'id' | 'locale' | 'example'>,
  alternatives: string[] = [],
) {
  const id = 'c' + code;
  const entryId = 'v' + code;
  if (cards[id] || entries[entryId]) throw new Error('Duplicate code ' + code);
  entries[entryId] = { id: entryId, locale: 'es-ES', example: { es, en }, ...details };
  cards[id] = {
    id,
    entryId,
    direction: 'en-es',
    prompt: { en: prompt },
    cue: cue ? { en: cue } : undefined,
    articleRule: details.article ? 'required-definite' : 'none',
    accepted: [answer, ...alternatives],
  };
}
function noun(
  code: string,
  prompt: string,
  cue: string,
  answer: string,
  singular: string,
  plural: string,
  es: string,
  en: string,
  ...alternatives: string[]
) {
  const [article, ...parts] = singular.split(' ');
  const lemma = parts.join(' ');
  add(
    code,
    prompt,
    cue,
    answer,
    es,
    en,
    {
      partOfSpeech: 'noun',
      gender: article === 'la' || lemma === 'agua' || lemma === 'hambre' ? 'feminine' : 'masculine',
      lemma,
      article,
      plural,
    },
    alternatives,
  );
}
function word(
  code: string,
  partOfSpeech: Exclude<Entry['partOfSpeech'], 'noun'>,
  prompt: string,
  cue: string,
  answer: string,
  es: string,
  en: string,
  ...alternatives: string[]
) {
  add(code, prompt, cue, answer, es, en, { partOfSpeech, lemma: answer }, alternatives);
}

noun(
  '001',
  'the station',
  'transport',
  'la estación',
  'la estación',
  'estaciones',
  'El tren sale de la estación.',
  'The train leaves the station.',
  'la estación de tren',
);
noun(
  '002',
  'the bag',
  'shopping',
  'la bolsa',
  'la bolsa',
  'bolsas',
  'Llevo una bolsa de tela.',
  'I carry a cloth bag.',
  'la bolsa de compras',
);
noun(
  '003',
  'the computer',
  '',
  'el ordenador',
  'el ordenador',
  'ordenadores',
  'El ordenador está en la mesa.',
  'The computer is on the table.',
  'la computadora',
  'el computador',
);
word('004', 'number', 'nine', '', 'nueve', 'Son las nueve.', 'It’s nine o’clock.');
noun(
  '005',
  'love',
  'feeling',
  'el amor',
  'el amor',
  'amores',
  'El amor es importante.',
  'Love is important.',
);
word(
  '006',
  'expression',
  'by the way',
  '',
  'por cierto',
  'Por cierto, ¿qué hora es?',
  'By the way, what time is it?',
  'a propósito',
);
noun(
  '007',
  'the year',
  '',
  'el año',
  'el año',
  'años',
  'Este año viajo a Madrid.',
  'This year I’m travelling to Madrid.',
);
noun(
  '008',
  'the key',
  'door',
  'la llave',
  'la llave',
  'llaves',
  'No encuentro la llave.',
  'I can’t find the key.',
);
word('009', 'verb', 'to eat', '', 'comer', 'Vamos a comer juntos.', 'Let’s eat together.');
noun(
  '010',
  'the bread',
  '',
  'el pan',
  'el pan',
  'panes',
  'Compramos el pan aquí.',
  'We buy bread here.',
);
word('011', 'adverb', 'today', '', 'hoy', 'Hoy hace sol.', 'It’s sunny today.');
noun(
  '012',
  'the mobile phone',
  '',
  'el móvil',
  'el móvil',
  'móviles',
  'Mi móvil no tiene batería.',
  'My phone is out of battery.',
  'el teléfono móvil',
  'el celular',
  'el teléfono celular',
);
word('013', 'expression', 'please', '', 'por favor', 'Un café, por favor.', 'A coffee, please.');
noun(
  '014',
  'the street',
  '',
  'la calle',
  'la calle',
  'calles',
  'La calle es estrecha.',
  'The street is narrow.',
);
word('015', 'number', 'twenty', '', 'veinte', 'Tengo veinte euros.', 'I have twenty euros.');
noun(
  '016',
  'the coffee',
  'drink',
  'el café',
  'el café',
  'cafés',
  'El café está caliente.',
  'The coffee is hot.',
);
word('017', 'verb', 'to sleep', '', 'dormir', 'Necesito dormir más.', 'I need to sleep more.');
noun(
  '018',
  'the book',
  '',
  'el libro',
  'el libro',
  'libros',
  'Estoy leyendo un libro.',
  'I’m reading a book.',
);
word(
  '019',
  'expression',
  'good morning',
  '',
  'buenos días',
  '¡Buenos días, Ana!',
  'Good morning, Ana!',
  'buen día',
);
noun(
  '020',
  'the train',
  '',
  'el tren',
  'el tren',
  'trenes',
  'El tren llega tarde.',
  'The train is late.',
);
word(
  '021',
  'verb',
  'to write',
  '',
  'escribir',
  'Voy a escribir una carta.',
  'I’m going to write a letter.',
);
noun(
  '022',
  'the table',
  'furniture',
  'la mesa',
  'la mesa',
  'mesas',
  'Pon el vaso en la mesa.',
  'Put the glass on the table.',
);
word('023', 'adverb', 'tomorrow', '', 'mañana', 'Nos vemos mañana.', 'See you tomorrow.');
noun(
  '024',
  'the milk',
  '',
  'la leche',
  'la leche',
  'leches',
  'La leche está en la nevera.',
  'The milk is in the fridge.',
);
word(
  '025',
  'expression',
  'you’re welcome',
  'reply to thanks',
  'de nada',
  '—Gracias. —De nada.',
  '“Thank you.” “You’re welcome.”',
  'no hay de qué',
  'con gusto',
  'no hay por qué',
);
noun(
  '026',
  'the window',
  'building',
  'la ventana',
  'la ventana',
  'ventanas',
  'Abre la ventana, por favor.',
  'Open the window, please.',
);

noun(
  '027',
  'the head',
  'body',
  'la cabeza',
  'la cabeza',
  'cabezas',
  'Me duele la cabeza.',
  'My head hurts.',
);
noun(
  '028',
  'the hands',
  'body',
  'las manos',
  'la mano',
  'manos',
  'Lávate las manos.',
  'Wash your hands.',
);
noun('029', 'the eyes', '', 'los ojos', 'el ojo', 'ojos', 'Cierra los ojos.', 'Close your eyes.');
noun(
  '030',
  'the mouth',
  'body',
  'la boca',
  'la boca',
  'bocas',
  'Abre la boca.',
  'Open your mouth.',
);
noun(
  '031',
  'the leg',
  'body',
  'la pierna',
  'la pierna',
  'piernas',
  'Estira la pierna derecha.',
  'Stretch your right leg.',
);
noun(
  '032',
  'the foot',
  'body',
  'el pie',
  'el pie',
  'pies',
  'Me duele el pie izquierdo.',
  'My left foot hurts.',
);
noun(
  '033',
  'the nose',
  'body',
  'la nariz',
  'la nariz',
  'narices',
  'Tengo la nariz fría.',
  'My nose is cold.',
);
noun(
  '034',
  'the arm',
  'body',
  'el brazo',
  'el brazo',
  'brazos',
  'Levanta el brazo.',
  'Raise your arm.',
);
noun(
  '035',
  'the back',
  'body',
  'la espalda',
  'la espalda',
  'espaldas',
  'Mantén la espalda recta.',
  'Keep your back straight.',
);
noun(
  '036',
  'the teeth',
  '',
  'los dientes',
  'el diente',
  'dientes',
  'Me cepillo los dientes.',
  'I brush my teeth.',
);
noun(
  '037',
  'the wrist',
  'body',
  'la muñeca',
  'la muñeca',
  'muñecas',
  'Llevo un reloj en la muñeca.',
  'I wear a watch on my wrist.',
);
noun(
  '038',
  'the ankle',
  '',
  'el tobillo',
  'el tobillo',
  'tobillos',
  'Me he torcido el tobillo.',
  'I’ve twisted my ankle.',
);
noun(
  '039',
  'the eyelid',
  '',
  'el párpado',
  'el párpado',
  'párpados',
  'Me tiembla el párpado.',
  'My eyelid is twitching.',
);
noun(
  '040',
  'the knuckle',
  'finger',
  'el nudillo',
  'el nudillo',
  'nudillos',
  'Me he hecho daño en el nudillo.',
  'I’ve hurt my knuckle.',
);

noun(
  '041',
  'the apple',
  '',
  'la manzana',
  'la manzana',
  'manzanas',
  'Como una manzana.',
  'I’m eating an apple.',
);
noun(
  '042',
  'the cheese',
  '',
  'el queso',
  'el queso',
  'quesos',
  'Me gusta el queso.',
  'I like cheese.',
);
noun(
  '043',
  'the egg',
  '',
  'el huevo',
  'el huevo',
  'huevos',
  'Queda un huevo.',
  'There’s one egg left.',
);
noun(
  '044',
  'the tomato',
  '',
  'el tomate',
  'el tomate',
  'tomates',
  'Corta el tomate.',
  'Cut the tomato.',
);
noun(
  '045',
  'the soup',
  '',
  'la sopa',
  'la sopa',
  'sopas',
  'La sopa está caliente.',
  'The soup is hot.',
);
noun(
  '046',
  'the juice',
  '',
  'el zumo',
  'el zumo',
  'zumos',
  'Un zumo de naranja, por favor.',
  'An orange juice, please.',
  'el jugo',
);
noun(
  '047',
  'the chickpea',
  '',
  'el garbanzo',
  'el garbanzo',
  'garbanzos',
  'Me gustan los garbanzos.',
  'I like chickpeas.',
);
noun(
  '048',
  'the aubergine',
  '',
  'la berenjena',
  'la berenjena',
  'berenjenas',
  'Asa la berenjena.',
  'Roast the aubergine.',
);
noun(
  '049',
  'the mussel',
  '',
  'el mejillón',
  'el mejillón',
  'mejillones',
  'Pedimos mejillones.',
  'We ordered mussels.',
  'el chorito',
);
noun(
  '050',
  'the yolk',
  'egg',
  'la yema',
  'la yema',
  'yemas',
  'Separa la yema.',
  'Separate the yolk.',
);
noun(
  '051',
  'the door',
  '',
  'la puerta',
  'la puerta',
  'puertas',
  'Cierra la puerta.',
  'Close the door.',
);
noun(
  '052',
  'the chair',
  '',
  'la silla',
  'la silla',
  'sillas',
  'La silla es cómoda.',
  'The chair is comfortable.',
);
noun('053', 'the bed', '', 'la cama', 'la cama', 'camas', 'Haz la cama.', 'Make the bed.');
noun(
  '054',
  'the kitchen',
  '',
  'la cocina',
  'la cocina',
  'cocinas',
  'Estoy en la cocina.',
  'I’m in the kitchen.',
);
noun(
  '055',
  'the bathroom',
  '',
  'el baño',
  'el baño',
  'baños',
  '¿Dónde está el baño?',
  'Where is the bathroom?',
  'el cuarto de baño',
  'el aseo',
);
noun(
  '056',
  'the house',
  '',
  'la casa',
  'la casa',
  'casas',
  'Mi casa es pequeña.',
  'My house is small.',
);
noun(
  '057',
  'the drawer',
  '',
  'el cajón',
  'el cajón',
  'cajones',
  'Abre el cajón.',
  'Open the drawer.',
  'la gaveta',
);
noun(
  '058',
  'the plug socket',
  '',
  'el enchufe',
  'el enchufe',
  'enchufes',
  'Hay un enchufe aquí.',
  'There’s a socket here.',
  'el tomacorriente',
  'la toma de corriente',
);
noun(
  '059',
  'the pillow',
  '',
  'la almohada',
  'la almohada',
  'almohadas',
  'Necesito otra almohada.',
  'I need another pillow.',
);
noun(
  '060',
  'the tap',
  'water',
  'el grifo',
  'el grifo',
  'grifos',
  'Cierra el grifo.',
  'Turn off the tap.',
  'la llave',
  'la llave de agua',
  'la canilla',
);
noun(
  '061',
  'the shirt',
  'button-up',
  'la camisa',
  'la camisa',
  'camisas',
  'Llevo una camisa blanca.',
  'I’m wearing a white shirt.',
);
noun(
  '062',
  'the T-shirt',
  '',
  'la camiseta',
  'la camiseta',
  'camisetas',
  'Me gusta tu camiseta.',
  'I like your T-shirt.',
  'la playera',
  'la remera',
  'la polera',
);
noun(
  '063',
  'the shoe',
  '',
  'el zapato',
  'el zapato',
  'zapatos',
  'Me falta un zapato.',
  'I’m missing a shoe.',
);
noun(
  '064',
  'the dress',
  '',
  'el vestido',
  'el vestido',
  'vestidos',
  'El vestido es azul.',
  'The dress is blue.',
);
noun(
  '065',
  'the skirt',
  '',
  'la falda',
  'la falda',
  'faldas',
  'Llevo una falda.',
  'I’m wearing a skirt.',
  'la pollera',
);
noun(
  '066',
  'the coat',
  '',
  'el abrigo',
  'el abrigo',
  'abrigos',
  'Ponte el abrigo.',
  'Put your coat on.',
);
noun(
  '067',
  'the sock',
  '',
  'el calcetín',
  'el calcetín',
  'calcetines',
  'Busco el otro calcetín.',
  'I’m looking for the other sock.',
  'la media',
);
noun(
  '068',
  'the scarf',
  '',
  'la bufanda',
  'la bufanda',
  'bufandas',
  'Hace falta una bufanda.',
  'You need a scarf.',
);
noun(
  '069',
  'the zip',
  'clothing',
  'la cremallera',
  'la cremallera',
  'cremalleras',
  'Sube la cremallera.',
  'Zip it up.',
  'el cierre',
  'el zíper',
);
noun(
  '070',
  'the sleeve',
  '',
  'la manga',
  'la manga',
  'mangas',
  'La manga es larga.',
  'The sleeve is long.',
);
noun(
  '071',
  'the shoelace',
  '',
  'el cordón',
  'el cordón',
  'cordones',
  'Átate los cordones.',
  'Tie your shoelaces.',
  'el cordón del zapato',
  'la agujeta',
  'el pasador',
);
noun(
  '072',
  'the buckle',
  '',
  'la hebilla',
  'la hebilla',
  'hebillas',
  'La hebilla es de metal.',
  'The buckle is metal.',
);
noun(
  '073',
  'the dog',
  'masculine',
  'el perro',
  'el perro',
  'perros',
  'El perro está dormido.',
  'The dog is asleep.',
);
noun(
  '074',
  'the cat',
  'masculine',
  'el gato',
  'el gato',
  'gatos',
  'Tengo un gato.',
  'I have a cat.',
);
noun(
  '075',
  'the horse',
  '',
  'el caballo',
  'el caballo',
  'caballos',
  'El caballo corre.',
  'The horse is running.',
);
noun(
  '076',
  'the cow',
  '',
  'la vaca',
  'la vaca',
  'vacas',
  'La vaca come hierba.',
  'The cow eats grass.',
);
noun(
  '077',
  'the duck',
  'masculine',
  'el pato',
  'el pato',
  'patos',
  'El pato nada.',
  'The duck is swimming.',
);
noun(
  '078',
  'the rabbit',
  'masculine',
  'el conejo',
  'el conejo',
  'conejos',
  'El conejo salta.',
  'The rabbit jumps.',
);
noun(
  '079',
  'the fish',
  'living animal',
  'el pez',
  'el pez',
  'peces',
  'El pez nada muy rápido.',
  'The fish swims very fast.',
);
noun(
  '080',
  'the sheep',
  'singular',
  'la oveja',
  'la oveja',
  'ovejas',
  'La oveja es blanca.',
  'The sheep is white.',
);
noun(
  '081',
  'the bat',
  'animal',
  'el murciélago',
  'el murciélago',
  'murciélagos',
  'El murciélago vuela de noche.',
  'The bat flies at night.',
);
noun(
  '082',
  'the hedgehog',
  '',
  'el erizo',
  'el erizo',
  'erizos',
  'El erizo tiene púas.',
  'The hedgehog has spines.',
);
noun(
  '083',
  'the squirrel',
  '',
  'la ardilla',
  'la ardilla',
  'ardillas',
  'La ardilla sube al árbol.',
  'The squirrel climbs the tree.',
);
noun(
  '084',
  'the penguin',
  '',
  'el pingüino',
  'el pingüino',
  'pingüinos',
  'El pingüino no vuela.',
  'The penguin doesn’t fly.',
);
word('085', 'number', 'zero', '', 'cero', 'Estamos a cero grados.', 'It’s zero degrees.');
word('086', 'number', 'one', 'counting', 'uno', 'Cuenta desde uno.', 'Count from one.');
word('087', 'number', 'two', '', 'dos', 'Tengo dos hermanas.', 'I have two sisters.');
word('088', 'number', 'three', '', 'tres', 'Son las tres.', 'It’s three o’clock.');
word('089', 'number', 'four', '', 'cuatro', 'Somos cuatro.', 'There are four of us.');
word('090', 'number', 'five', '', 'cinco', 'Dame cinco minutos.', 'Give me five minutes.');
word('091', 'number', 'six', '', 'seis', 'Salgo a las seis.', 'I leave at six.');
word(
  '092',
  'number',
  'seven',
  '',
  'siete',
  'Una semana tiene siete días.',
  'A week has seven days.',
);
word(
  '093',
  'number',
  'eight',
  '',
  'ocho',
  'El tren llega a las ocho.',
  'The train arrives at eight.',
);
word('094', 'number', 'ten', '', 'diez', 'Son diez euros.', 'That’s ten euros.');
word('095', 'number', 'eleven', '', 'once', 'Hay once personas.', 'There are eleven people.');
word(
  '096',
  'number',
  'twelve',
  '',
  'doce',
  'Un año tiene doce meses.',
  'A year has twelve months.',
);
word(
  '097',
  'number',
  'fifteen',
  '',
  'quince',
  'Quedan quince minutos.',
  'There are fifteen minutes left.',
);
word(
  '098',
  'number',
  'sixteen',
  '',
  'dieciséis',
  'Tiene dieciséis años.',
  'She’s sixteen years old.',
);
word(
  '099',
  'number',
  'twenty-two',
  '',
  'veintidós',
  'Hay veintidós sillas.',
  'There are twenty-two chairs.',
);
word('100', 'number', 'thirty', '', 'treinta', 'Cuesta treinta euros.', 'It costs thirty euros.');
word(
  '101',
  'number',
  'one hundred',
  'standalone',
  'cien',
  'Son cien metros.',
  'It’s one hundred metres.',
);
word(
  '102',
  'number',
  'five hundred',
  'masculine',
  'quinientos',
  'Son quinientos euros.',
  'That’s five hundred euros.',
);
word(
  '103',
  'number',
  'seven hundred',
  'masculine',
  'setecientos',
  'Hay setecientos libros.',
  'There are seven hundred books.',
);
word('104', 'number', 'one thousand', '', 'mil', 'Cuesta mil euros.', 'It costs a thousand euros.');
word('105', 'adjective', 'red', '', 'rojo', 'El coche es rojo.', 'The car is red.');
word('106', 'adjective', 'blue', '', 'azul', 'El cielo es azul.', 'The sky is blue.');
word('107', 'adjective', 'yellow', '', 'amarillo', 'El sol es amarillo.', 'The sun is yellow.');
word('108', 'adjective', 'green', '', 'verde', 'El árbol es verde.', 'The tree is green.');
word('109', 'adjective', 'white', '', 'blanco', 'El papel es blanco.', 'The paper is white.');
word('110', 'adjective', 'black', '', 'negro', 'El gato es negro.', 'The cat is black.');
word(
  '111',
  'adjective',
  'brown',
  'color',
  'marrón',
  'El abrigo es marrón.',
  'The coat is brown.',
  'café',
  'castaño',
);
word('112', 'adjective', 'grey', '', 'gris', 'El día está gris.', 'It’s a grey day.');
word(
  '113',
  'adjective',
  'turquoise',
  'color',
  'turquesa',
  'Me gusta el azul turquesa.',
  'I like turquoise blue.',
);
word(
  '114',
  'adjective',
  'scarlet',
  '',
  'escarlata',
  'Lleva un vestido escarlata.',
  'She’s wearing a scarlet dress.',
);
word('115', 'adjective', 'beige', '', 'beis', 'El sofá es beis.', 'The sofa is beige.', 'beige');
word(
  '116',
  'adjective',
  'navy blue',
  '',
  'azul marino',
  'Mi traje es azul marino.',
  'My suit is navy blue.',
);
noun(
  '117',
  'the mother',
  '',
  'la madre',
  'la madre',
  'madres',
  'Su madre es médica.',
  'His mother is a doctor.',
);
noun(
  '118',
  'the father',
  '',
  'el padre',
  'el padre',
  'padres',
  'Mi padre vive aquí.',
  'My father lives here.',
);
noun(
  '119',
  'the brother',
  '',
  'el hermano',
  'el hermano',
  'hermanos',
  'Mi hermano estudia.',
  'My brother is studying.',
);
noun(
  '120',
  'the sister',
  '',
  'la hermana',
  'la hermana',
  'hermanas',
  'Mi hermana canta.',
  'My sister sings.',
);
noun(
  '121',
  'the son',
  '',
  'el hijo',
  'el hijo',
  'hijos',
  'Su hijo está en casa.',
  'Her son is at home.',
);
noun(
  '122',
  'the daughter',
  '',
  'la hija',
  'la hija',
  'hijas',
  'Mi hija lee mucho.',
  'My daughter reads a lot.',
);
noun(
  '123',
  'the grandfather',
  '',
  'el abuelo',
  'el abuelo',
  'abuelos',
  'Mi abuelo cocina.',
  'My grandfather cooks.',
);
noun(
  '124',
  'the grandmother',
  '',
  'la abuela',
  'la abuela',
  'abuelas',
  'Mi abuela vive en León.',
  'My grandmother lives in León.',
);
noun(
  '125',
  'the niece',
  '',
  'la sobrina',
  'la sobrina',
  'sobrinas',
  'Mi sobrina tiene seis años.',
  'My niece is six.',
);
noun(
  '126',
  'the nephew',
  '',
  'el sobrino',
  'el sobrino',
  'sobrinos',
  'Mi sobrino juega aquí.',
  'My nephew plays here.',
);
noun(
  '127',
  'the father-in-law',
  '',
  'el suegro',
  'el suegro',
  'suegros',
  'Mi suegro llega hoy.',
  'My father-in-law arrives today.',
);
noun(
  '128',
  'the stepmother',
  '',
  'la madrastra',
  'la madrastra',
  'madrastras',
  'Mi madrastra habla inglés.',
  'My stepmother speaks English.',
);
noun(
  '129',
  'the car',
  '',
  'el coche',
  'el coche',
  'coches',
  'El coche está fuera.',
  'The car is outside.',
  'el auto',
  'el automóvil',
  'el carro',
);
noun(
  '130',
  'the bus',
  '',
  'el autobús',
  'el autobús',
  'autobuses',
  'Vamos en autobús.',
  'We’re going by bus.',
  'el bus',
  'el colectivo',
  'la guagua',
  'el camión',
  'el ómnibus',
);
noun(
  '131',
  'the plane',
  'transport',
  'el avión',
  'el avión',
  'aviones',
  'El avión despega.',
  'The plane takes off.',
);
noun(
  '132',
  'the bicycle',
  '',
  'la bicicleta',
  'la bicicleta',
  'bicicletas',
  'Voy en bicicleta.',
  'I go by bicycle.',
  'la bici',
);
noun(
  '133',
  'the airport',
  '',
  'el aeropuerto',
  'el aeropuerto',
  'aeropuertos',
  'El aeropuerto está lejos.',
  'The airport is far away.',
);
noun(
  '134',
  'the metro',
  'transport',
  'el metro',
  'el metro',
  'metros',
  'Cojo el metro cada día.',
  'I take the metro every day.',
  'el subte',
  'el subterráneo',
);
noun(
  '135',
  'the platform',
  'train',
  'el andén',
  'el andén',
  'andenes',
  'El tren sale del andén dos.',
  'The train leaves from platform two.',
);
noun(
  '136',
  'the roundabout',
  'road',
  'la rotonda',
  'la rotonda',
  'rotondas',
  'Gira en la rotonda.',
  'Turn at the roundabout.',
  'la glorieta',
);
noun(
  '137',
  'the pavement',
  'sidewalk',
  'la acera',
  'la acera',
  'aceras',
  'Camina por la acera.',
  'Walk on the pavement.',
  'la banqueta',
  'la vereda',
);
noun(
  '138',
  'the traffic light',
  '',
  'el semáforo',
  'el semáforo',
  'semáforos',
  'El semáforo está en rojo.',
  'The traffic light is red.',
);
word(
  '139',
  'adjective',
  'happy',
  '',
  'feliz',
  'Soy feliz aquí.',
  'I’m happy here.',
  'contento',
  'alegre',
);
word('140', 'adjective', 'sad', '', 'triste', 'Hoy estoy triste.', 'I’m sad today.');
word(
  '141',
  'adjective',
  'angry',
  '',
  'enfadado',
  'Está enfadado conmigo.',
  'He’s angry with me.',
  'enojado',
  'bravo',
  'molesto',
);
word('142', 'adjective', 'nervous', '', 'nervioso', 'Estoy nervioso.', 'I’m nervous.');
noun(
  '143',
  'the fear',
  '',
  'el miedo',
  'el miedo',
  'miedos',
  'Tengo miedo.',
  'I’m afraid.',
  'el temor',
);
noun(
  '144',
  'the joy',
  '',
  'la alegría',
  'la alegría',
  'alegrías',
  '¡Qué alegría verte!',
  'What a joy to see you!',
  'el gozo',
);
word(
  '145',
  'adjective',
  'worried',
  '',
  'preocupado',
  'Está preocupado por ti.',
  'He’s worried about you.',
);
word('146', 'adjective', 'relieved', '', 'aliviado', 'Me siento aliviado.', 'I feel relieved.');
noun(
  '147',
  'the envy',
  '',
  'la envidia',
  'la envidia',
  'envidias',
  'Siento envidia.',
  'I feel envious.',
);
noun(
  '148',
  'the pride',
  '',
  'el orgullo',
  'el orgullo',
  'orgullos',
  'Lo dice con orgullo.',
  'She says it with pride.',
);
word(
  '149',
  'adjective',
  'overwhelmed',
  '',
  'agobiado',
  'Estoy agobiado con el trabajo.',
  'I’m overwhelmed with work.',
  'abrumado',
);
word('150', 'verb', 'to speak', '', 'hablar', 'Quiero hablar contigo.', 'I want to speak to you.');
word('151', 'verb', 'to read', '', 'leer', 'Me gusta leer.', 'I like to read.');
word('152', 'verb', 'to go', '', 'ir', 'Tengo que ir al banco.', 'I have to go to the bank.');
word(
  '153',
  'verb',
  'to drink',
  '',
  'beber',
  'Quiero beber agua.',
  'I want to drink water.',
  'tomar',
);
word('154', 'verb', 'to buy', '', 'comprar', 'Voy a comprar pan.', 'I’m going to buy bread.');
word('155', 'verb', 'to open', '', 'abrir', '¿Puedes abrir la puerta?', 'Can you open the door?');
word(
  '156',
  'verb',
  'to close',
  '',
  'cerrar',
  'Hay que cerrar la ventana.',
  'We need to close the window.',
);
word(
  '157',
  'verb',
  'to choose',
  '',
  'elegir',
  'Puedes elegir el color.',
  'You can choose the color.',
  'escoger',
  'seleccionar',
);
word(
  '158',
  'verb',
  'to remember',
  'non-reflexive',
  'recordar',
  'Intento recordar su nombre.',
  'I’m trying to remember her name.',
);
word(
  '159',
  'verb',
  'to lend',
  '',
  'prestar',
  '¿Me puedes prestar un boli?',
  'Can you lend me a pen?',
);
word(
  '160',
  'verb',
  'to return',
  'an item',
  'devolver',
  'Voy a devolver el libro.',
  'I’m going to return the book.',
);
word(
  '161',
  'verb',
  'to take advantage of',
  '',
  'aprovechar',
  'Quiero aprovechar el tiempo.',
  'I want to make the most of the time.',
);
word(
  '162',
  'verb',
  'to postpone',
  '',
  'aplazar',
  'Vamos a aplazar la reunión.',
  'We’re going to postpone the meeting.',
  'posponer',
  'postergar',
);
word(
  '163',
  'verb',
  'to save',
  'money',
  'ahorrar',
  'Necesito ahorrar dinero.',
  'I need to save money.',
);
word(
  '164',
  'verb',
  'to find out',
  'investigate',
  'averiguar',
  'Voy a averiguar el precio.',
  'I’m going to find out the price.',
  'indagar',
);
word(
  '165',
  'expression',
  'thank you',
  '',
  'gracias',
  'Muchas gracias por venir.',
  'Thank you very much for coming.',
);
word(
  '166',
  'expression',
  'see you later',
  '',
  'hasta luego',
  '¡Hasta luego, Luis!',
  'See you later, Luis!',
  'nos vemos',
  'hasta más tarde',
);
word(
  '167',
  'expression',
  'good night',
  '',
  'buenas noches',
  '¡Buenas noches, mamá!',
  'Good night, Mum!',
);
word(
  '168',
  'expression',
  'of course',
  '',
  'por supuesto',
  'Por supuesto que sí.',
  'Of course!',
  'claro',
  'claro que sí',
  'desde luego',
);
word(
  '169',
  'expression',
  'excuse me',
  'informal singular',
  'perdona',
  'Perdona, ¿qué hora es?',
  'Excuse me, what time is it?',
  'disculpa',
  'perdón',
  'con permiso',
);
word(
  '170',
  'expression',
  'just in case',
  '',
  'por si acaso',
  'Lleva un paraguas por si acaso.',
  'Take an umbrella just in case.',
);
word(
  '171',
  'expression',
  'from time to time',
  '',
  'de vez en cuando',
  'Voy allí de vez en cuando.',
  'I go there from time to time.',
  'de vez en vez',
  'de cuando en cuando',
);
word(
  '172',
  'expression',
  'at least',
  '',
  'al menos',
  'Necesito al menos una hora.',
  'I need at least an hour.',
  'por lo menos',
);
word(
  '173',
  'expression',
  'all of a sudden',
  '',
  'de repente',
  'De repente empezó a llover.',
  'All of a sudden it started raining.',
  'de pronto',
  'de golpe',
  'de súbito',
);

const originalGroups = {
  general: {
    name: 'General',
    level: 'Essentials',
    ids: [
      'c002',
      'c004',
      'c027',
      'c001',
      'c006',
      'c003',
      'c005',
      'c028',
      'c007',
      'c008',
      'c009',
      'c010',
      'c011',
      'c012',
      'c013',
      'c029',
      'c014',
      'c015',
      'c016',
      'c017',
      'c018',
      'c019',
      'c020',
      'c030',
      'c021',
      'c022',
      'c023',
      'c024',
      'c025',
      'c026',
    ],
  },
  body: {
    name: 'Body parts',
    level: 'Essentials',
    ids: ['c027', 'c028', 'c029', 'c030', 'c031', 'c032', 'c033', 'c034', 'c035', 'c036'],
  },
  advanced: { name: 'Body parts', level: 'Advanced', ids: ['c037', 'c038', 'c039', 'c040'] },
  food: {
    name: 'Food & drinks',
    level: 'Essentials',
    ids: ['c010', 'c016', 'c024', 'c041', 'c042', 'c043', 'c044', 'c045', 'c046'],
  },
  foodAdvanced: { name: 'Food & drinks', level: 'Advanced', ids: ['c047', 'c048', 'c049', 'c050'] },
  home: {
    name: 'Home',
    level: 'Essentials',
    ids: ['c008', 'c022', 'c026', 'c051', 'c052', 'c053', 'c054', 'c055', 'c056'],
  },
  homeAdvanced: { name: 'Home', level: 'Advanced', ids: ['c057', 'c058', 'c059', 'c060'] },
  clothing: {
    name: 'Clothing',
    level: 'Essentials',
    ids: ['c061', 'c062', 'c063', 'c064', 'c065', 'c066', 'c067', 'c068'],
  },
  clothingAdvanced: { name: 'Clothing', level: 'Advanced', ids: ['c069', 'c070', 'c071', 'c072'] },
  animals: {
    name: 'Animals',
    level: 'Essentials',
    ids: ['c073', 'c074', 'c075', 'c076', 'c077', 'c078', 'c079', 'c080'],
  },
  animalsAdvanced: { name: 'Animals', level: 'Advanced', ids: ['c081', 'c082', 'c083', 'c084'] },
  numbers: {
    name: 'Numbers',
    level: 'Essentials',
    ids: [
      'c004',
      'c015',
      'c085',
      'c086',
      'c087',
      'c088',
      'c089',
      'c090',
      'c091',
      'c092',
      'c093',
      'c094',
    ],
  },
  numbersIntermediate: {
    name: 'Numbers',
    level: 'Intermediate',
    ids: ['c095', 'c096', 'c097', 'c098', 'c099', 'c100'],
  },
  numbersAdvanced: { name: 'Numbers', level: 'Advanced', ids: ['c101', 'c102', 'c103', 'c104'] },
  colors: {
    name: 'Colors',
    level: 'Essentials',
    ids: ['c105', 'c106', 'c107', 'c108', 'c109', 'c110', 'c111', 'c112'],
  },
  colorsAdvanced: { name: 'Colors', level: 'Advanced', ids: ['c113', 'c114', 'c115', 'c116'] },
  family: {
    name: 'Family',
    level: 'Essentials',
    ids: ['c117', 'c118', 'c119', 'c120', 'c121', 'c122', 'c123', 'c124'],
  },
  familyAdvanced: { name: 'Family', level: 'Advanced', ids: ['c125', 'c126', 'c127', 'c128'] },
  travel: {
    name: 'Transport',
    level: 'Essentials',
    ids: ['c001', 'c020', 'c014', 'c129', 'c130', 'c131', 'c132', 'c133', 'c134'],
  },
  travelAdvanced: { name: 'Transport', level: 'Advanced', ids: ['c135', 'c136', 'c137', 'c138'] },
  emotions: {
    name: 'Emotions',
    level: 'Essentials',
    ids: ['c005', 'c139', 'c140', 'c141', 'c142', 'c143', 'c144', 'c145'],
  },
  emotionsAdvanced: { name: 'Emotions', level: 'Advanced', ids: ['c146', 'c147', 'c148', 'c149'] },
  verbs: {
    name: 'Common verbs',
    level: 'Essentials',
    ids: ['c009', 'c017', 'c021', 'c150', 'c151', 'c152', 'c153', 'c154', 'c155', 'c156'],
  },
  verbsIntermediate: {
    name: 'Common verbs',
    level: 'Intermediate',
    ids: ['c157', 'c158', 'c159', 'c160'],
  },
  verbsAdvanced: { name: 'Common verbs', level: 'Advanced', ids: ['c161', 'c162', 'c163', 'c164'] },
  expressions: {
    name: 'Expressions',
    level: 'Essentials',
    ids: ['c006', 'c013', 'c019', 'c025', 'c165', 'c166', 'c167', 'c168', 'c169'],
  },
  expressionsAdvanced: {
    name: 'Expressions',
    level: 'Advanced',
    ids: ['c170', 'c171', 'c172', 'c173'],
  },
};
export type Group = keyof typeof originalGroups | keyof typeof core;
type Level = { name: string; level: string; ids: string[] };
export const groups = { ...originalGroups } as Record<Group, Level>;
for (const key of Object.keys(core) as (keyof typeof core)[]) {
  const { name, level, rows } = core[key];
  const group = (groups[key] ??= { name, level, ids: [] });
  for (const [code, part, prompt, cue, answer, plural, es, en, ...variants] of rows) {
    if (part === 'noun') {
      noun(String(code), prompt, cue, answer, answer, plural, es, en, ...variants);
    } else {
      word(String(code), part, prompt, cue, answer, es, en, ...variants);
    }
    group.ids.push('c' + code);
  }
}
export const groupKeys = Object.keys(groups) as Group[];
export const allIds = Object.keys(cards);
export function pool(keys: Group[]) {
  return [...new Set(keys.flatMap((k) => groups[k].ids))];
}
export const collections = [...new Set(groupKeys.map((k) => groups[k].name))].map((name) => {
  const levels = ['Essentials', 'Intermediate', 'Advanced'];
  const keys = groupKeys
    .filter((k) => groups[k].name === name)
    .sort((a, b) => levels.indexOf(groups[a].level) - levels.indexOf(groups[b].level));
  return { name, keys, ids: pool(keys) };
});
export type Collection = (typeof collections)[number];

// Rotate through topics so a new learner encounters more than the first set.
// Keep the order stable when resuming or checking the queue again.
export const reviewOrder = [
  ...new Set(
    Array.from({ length: Math.max(...collections.map((c) => c.ids.length)) }, (_, i) =>
      collections.flatMap((c) => c.ids.slice(i, i + 1)),
    ).flat(),
  ),
];

// LETTER ECHO — the word data.
//
// Each round deals one "mother word" of seven letters. Hidden inside it is a
// fixed list of ordinary English words of three letters or more, each one
// spelled with the mother's letters (a letter may be used only as many times
// as the mother holds it). The lists below are the whole dictionary of the
// game: a guess scores exactly when it is on the current mother's list, so
// feedback is never a matter of opinion. Every list was checked by a script
// against its mother's letter counts before the game shipped.
//
// The mother word itself is always on its own list, and finding it pays the
// jackpot. Words are stored alphabetically; the board shows them grouped by
// length, so the order here is only for the data file.

export const MOTHERS = [
  {
    word: 'LETTERS',
    answers: [
      'else', 'let', 'letter', 'letters', 'reel', 'reset', 'rest', 'set',
      'steel', 'steer', 'street', 'tee', 'test', 'tester', 'tree', 'trees',
    ],
  },
  {
    word: 'GARDENS',
    answers: [
      'age', 'ages', 'anger', 'danger', 'dare', 'dear', 'den', 'drag',
      'ear', 'earn', 'era', 'gander', 'garden', 'gardens', 'gear', 'grade',
      'grand', 'near', 'rag', 'rage', 'range', 'read', 'red', 'rend',
      'sad', 'sage', 'sand', 'sea', 'sedan', 'send', 'snare',
    ],
  },
  {
    word: 'COUNTER',
    answers: [
      'cone', 'core', 'corn', 'count', 'counter', 'court', 'crone', 'cure',
      'cute', 'note', 'once', 'outer', 'recon', 'recount', 'rent', 'rote',
      'route', 'tenor', 'tone', 'toner', 'tore', 'tour', 'true', 'tune',
      'turn',
    ],
  },
  {
    word: 'DIAMOND',
    answers: [
      'add', 'aid', 'aim', 'dad', 'dam', 'diamond', 'did', 'dim', 'domain',
      'mad', 'maid', 'main', 'man', 'mid', 'mind', 'moan', 'monad', 'nod',
      'nomad', 'odd',
    ],
  },
  {
    word: 'HARVEST',
    answers: [
      'art', 'ash', 'ear', 'earth', 'eat', 'era', 'harvest', 'has', 'hat',
      'have', 'hear', 'heart', 'heat', 'hare', 'hate', 'rates', 'rat',
      'save', 'saver', 'sea', 'set', 'share', 'shave', 'she', 'star',
      'stare', 'tar', 'tea', 'tears', 'the', 'trash',
    ],
  },
  {
    word: 'PLASTIC',
    answers: [
      'apt', 'cap', 'caps', 'cast', 'cat', 'cats', 'clap', 'clip', 'last',
      'lip', 'lips', 'list', 'pact', 'pail', 'past', 'pat', 'pit', 'pits',
      'plastic', 'sail', 'sat', 'scalp', 'silt', 'sit', 'slap',
      'slip', 'tail', 'tap', 'taps', 'tip',
    ],
  },
  {
    word: 'JOURNEY',
    answers: [
      'enjoy', 'euro', 'journey', 'joy', 'jury', 'one', 'ore', 'run',
      'rune', 'rye', 'urn', 'yen', 'yon', 'yore', 'you', 'your',
    ],
  },
  {
    word: 'BLANKET',
    answers: [
      'able', 'ante', 'bake', 'bale', 'balk', 'bank', 'bean', 'beak',
      'beat', 'belt', 'bent', 'blank', 'blanket', 'bleak', 'lane',
      'late', 'lean', 'neat', 'taken', 'tale', 'talk', 'tank', 'teak',
      'teal',
    ],
  },
];

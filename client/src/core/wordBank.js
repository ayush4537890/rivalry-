// client/src/core/wordBank.js — Bundled Offline Dictionaries (Zero Database Required)

// Connected 4-letter words for Word Ladder (rich adjacency graph)
export const WORDS_4 = [
  'CODE', 'CORE', 'CORK', 'WORK', 'WORD', 'WORN', 'BORN', 'BARN', 'BARK', 'DARK',
  'DARE', 'DATE', 'DATA', 'GATE', 'GAME', 'NAME', 'SAME', 'SOME', 'COME', 'HOME',
  'HOLE', 'HOLD', 'COLD', 'GOLD', 'GOOD', 'FOOD', 'FOOT', 'BOOT', 'BOOK', 'LOOK',
  'LOCK', 'LUCK', 'DUCK', 'DUSK', 'DUST', 'MUST', 'MOST', 'POST', 'PORT', 'SORT',
  'SOFT', 'SOFA', 'SODA', 'NODE', 'MODE', 'MADE', 'MAKE', 'TAKE', 'CAKE', 'LAKE',
  'LATE', 'RATE', 'RACE', 'FACE', 'FACT', 'FAST', 'LAST', 'LIST', 'LOST', 'COST',
  'CAST', 'CART', 'CARD', 'HARD', 'HAND', 'LAND', 'SAND', 'SEND', 'MEND', 'MIND',
  'FIND', 'FINE', 'LINE', 'LINK', 'SINK', 'SING', 'RING', 'KING', 'WING', 'WIND',
  'WIDE', 'SIDE', 'RIDE', 'HIDE', 'HIVE', 'LIVE', 'LOVE', 'MOVE', 'MORE', 'SORE',
  'TORE', 'TONE', 'BONE', 'DONE', 'NONE', 'NOTE', 'VOTE', 'TIME', 'DIME', 'LIME',
  'FIRE', 'WIRE', 'HIRE', 'TIRE', 'TREE', 'FREE', 'FLEE', 'BLUE', 'GLUE', 'TRUE',
  'STAR', 'STAY', 'PLAY', 'PLAN', 'CLAN', 'CLAP', 'SLAP', 'SNAP', 'SHIP', 'SHOP',
  'STOP', 'STEP', 'STEM', 'TEAM', 'BEAM', 'SEAM', 'SEAT', 'HEAT', 'BEAT', 'NEAT',
  'HEAD', 'READ', 'LEAD', 'LOAD', 'ROAD', 'TOAD', 'GOAD', 'GOAL', 'COAL', 'COAT',
  'BOAT', 'GOAT', 'MOAT', 'MEAT', 'MEET', 'FEET', 'FEEL', 'HEEL', 'PEEL', 'REEL',
];

// 5-letter words for Wordle Clone
export const WORDS_5 = [
  'APPLE', 'ARRAY', 'AUDIO', 'BENCH', 'BRAIN', 'BRAVE', 'BREAD', 'BRICK', 'BUILD', 'CACHE',
  'CHAIR', 'CHART', 'CHESS', 'CLEAN', 'CLOCK', 'CLOUD', 'COUNT', 'CRAFT', 'CRANE', 'CRASH',
  'CROWN', 'CYCLE', 'DEBUG', 'DEPTH', 'DIGIT', 'DRAFT', 'DREAM', 'DRIVE', 'EAGLE', 'EARTH',
  'ENTRY', 'EQUAL', 'ERROR', 'EVENT', 'EXACT', 'FIELD', 'FLASH', 'FLOAT', 'FLOOR', 'FOCUS',
  'FORCE', 'FRAME', 'FRESH', 'FRONT', 'FRUIT', 'GHOST', 'GIANT', 'GLASS', 'GLOBE', 'GRACE',
  'GRADE', 'GRAPH', 'GREEN', 'GROUP', 'GUARD', 'GUESS', 'GUIDE', 'HAPPY', 'HEART', 'HEAVY',
  'HOUSE', 'INDEX', 'INPUT', 'ISSUE', 'JOINT', 'JUDGE', 'KNIFE', 'KNOCK', 'LABEL', 'LASER',
  'LAYER', 'LEARN', 'LEVEL', 'LIGHT', 'LIMIT', 'LOGIC', 'LUCKY', 'MAGIC', 'MATCH', 'MERGE',
  'METAL', 'MODEL', 'MONEY', 'MONTH', 'MOTOR', 'MOUSE', 'MUSIC', 'NERVE', 'NIGHT', 'NOISE',
  'NORTH', 'NURSE', 'OCEAN', 'ORDER', 'OTHER', 'PAINT', 'PANEL', 'PAPER', 'PARTY', 'PATCH',
  'PEACE', 'PHASE', 'PHONE', 'PHOTO', 'PIANO', 'PIECE', 'PILOT', 'PITCH', 'PIXEL', 'PLACE',
  'PLAIN', 'PLANE', 'PLANT', 'PLATE', 'POINT', 'POWER', 'PRESS', 'PRICE', 'PRIDE', 'PRIME',
  'PRINT', 'PRIZE', 'PROOF', 'PROUD', 'PULSE', 'QUEEN', 'QUERY', 'QUEUE', 'QUICK', 'QUIET',
  'RADIO', 'RANGE', 'RAPID', 'RATIO', 'REACH', 'REACT', 'READY', 'RIGHT', 'RIVAL', 'RIVER',
  'ROBOT', 'ROUND', 'ROUTE', 'ROYAL', 'SCALE', 'SCENE', 'SCOPE', 'SCORE', 'SENSE', 'SERVE',
  'SHAPE', 'SHARE', 'SHARP', 'SHEET', 'SHELF', 'SHELL', 'SHIFT', 'SHINE', 'SHIRT', 'SHOCK',
  'SHOOT', 'SHORT', 'SHOUT', 'SIGHT', 'SKILL', 'SLATE', 'SLEEP', 'SLICE', 'SLIDE', 'SMALL',
  'SMART', 'SMILE', 'SMOKE', 'SOLID', 'SOLVE', 'SOUND', 'SOUTH', 'SPACE', 'SPARK', 'SPEAK',
  'SPEED', 'SPEND', 'SPICE', 'SPIKE', 'SPLIT', 'SPORT', 'STACK', 'STAGE', 'STAMP', 'STAND',
  'START', 'STATE', 'STEAM', 'STEEL', 'STICK', 'STILL', 'STOCK', 'STONE', 'STORE', 'STORM',
  'STORY', 'STRIP', 'STUDY', 'STYLE', 'SUGAR', 'SUITE', 'SUPER', 'SWEET', 'SWING', 'TABLE',
  'TASTE', 'TEACH', 'THANK', 'THEME', 'THING', 'THINK', 'THREE', 'THROW', 'TIGER', 'TIMER',
  'TITLE', 'TODAY', 'TOKEN', 'TOTAL', 'TOUCH', 'TOUGH', 'TOWER', 'TRACK', 'TRADE', 'TRAIN',
  'TREAT', 'TREND', 'TRIAL', 'TRICK', 'TRUCK', 'TRUST', 'TRUTH', 'TWICE', 'ULTRA', 'UNDER',
  'UNION', 'UNITY', 'UPPER', 'URBAN', 'USAGE', 'VALID', 'VALUE', 'VIDEO', 'VIRUS', 'VISIT',
  'VITAL', 'VOICE', 'WATCH', 'WATER', 'WHEEL', 'WHERE', 'WHILE', 'WHITE', 'WHOLE', 'WORLD',
  'WORRY', 'WORTH', 'WRITE', 'WRONG', 'YIELD', 'YOUNG', 'YOUTH', 'ZEBRA',
];

export const HANGMAN_CATEGORIES = {
  'Computer Science': [
    'ALGORITHM', 'BINARY', 'COMPILER', 'DATABASE', 'DEBUGGER', 'ENCRYPTION', 'FIREWALL',
    'FUNCTION', 'HASHMAP', 'ITERATION', 'JAVASCRIPT', 'LINKEDLIST', 'MINIMAX', 'POINTER',
    'PROTOCOL', 'QUEUE', 'RECURSION', 'SPRINGBOOT', 'STACK', 'VARIABLE',
  ],
  'Space & Science': [
    'ASTEROID', 'BLACKHOLE', 'CONSTELLATION', 'ECLIPSE', 'GALAXY', 'GRAVITY', 'METEOR',
    'NEBULA', 'ORBITAL', 'PLANET', 'QUASAR', 'RADIATION', 'SATELLITE', 'SUPERNOVA',
    'TELESCOPE', 'UNIVERSE',
  ],
  'Countries': [
    'ARGENTINA', 'AUSTRALIA', 'BRAZIL', 'CANADA', 'DENMARK', 'EGYPT', 'FRANCE', 'GERMANY',
    'ICELAND', 'INDIA', 'INDONESIA', 'ITALY', 'JAPAN', 'MEXICO', 'NORWAY', 'PORTUGAL',
    'SINGAPORE', 'SWITZERLAND', 'THAILAND',
  ],
};

export const TYPING_WORDS = [
  'algorithm', 'binary', 'stack', 'queue', 'hashmap', 'matrix', 'pointer', 'vector',
  'compile', 'runtime', 'latency', 'network', 'browser', 'render', 'react', 'spring',
  'java', 'script', 'puzzle', 'arcade', 'rivalry', 'victory', 'streak', 'trophy',
  'search', 'greedy', 'dynamic', 'merge', 'quick', 'bubble', 'heap', 'graph', 'vertex',
  'edge', 'bridge', 'shortest', 'depth', 'breadth', 'backtrack', 'pruning', 'alpha',
  'beta', 'seed', 'random', 'shuffle', 'cipher', 'token', 'buffer', 'cache', 'memory',
  'thread', 'async', 'promise', 'module', 'export', 'import', 'packet', 'socket',
];

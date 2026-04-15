/**
 * DATA.JS - Track Builder
 * =========================
 * 12 câu Sentence Builder.
 * Kéo thả "thanh ray" vào đúng vị trí trên đường ray.
 */

const QUESTIONS = [
  { pieces: ["at the bus stop", "gather", "people", "in the morning"], answer: ["people", "gather", "at the bus stop", "in the morning"], sentence: "People gather at the bus stop in the morning.", vocabWord: "gather", vocabDef: "to come together in one place" },
  { pieces: ["his team", "in the game", "he", "supports"], answer: ["he", "supports", "his team", "in the game"], sentence: "He supports his team in the game.", vocabWord: "supports", vocabDef: "to help or encourage someone" },
  { pieces: ["in team success", "plays a part", "hard work"], answer: ["hard work", "plays a part", "in team success"], sentence: "Hard work plays a part in team success.", vocabWord: "plays a part", vocabDef: "to have a role or contribute to something" },
  { pieces: ["maps", "depend on", "we", "when traveling"], answer: ["we", "depend on", "maps", "when traveling"], sentence: "We depend on maps when traveling.", vocabWord: "depend on", vocabDef: "to rely on or need something" },
  { pieces: ["grows rice well", "the farm", "this year", "It", "is fertile"], answer: ["the farm", "grows rice well", "this year", "It", "is fertile"], sentence: "The farm grows rice well this year. It is fertile.", vocabWord: "fertile", vocabDef: "good for growing crops" },
  { pieces: ["has many tasks", "she", "at school", "today", "It is", "considerable"], answer: ["she", "has many tasks", "at school", "today", "It is", "considerable"], sentence: "She has many tasks at school today. It is considerable.", vocabWord: "considerable", vocabDef: "large in amount or size" },
  { pieces: ["in the morning", "they", "go to pray", "They are", "religious", "often"], answer: ["they", "often", "go to pray", "in the morning", "They are", "religious"], sentence: "They often go to pray in the morning. They are religious.", vocabWord: "religious", vocabDef: "relating to religion or belief in God" },
  { pieces: ["from long ago", "we see", "old photos", "It is", "historical"], answer: ["we see", "old photos", "from long ago", "It is", "historical"], sentence: "We see old photos from long ago. It is historical.", vocabWord: "historical", vocabDef: "relating to or belonging to the past" },
  { pieces: ["in the field", "they dig", "old bones", "It is", "archaeological"], answer: ["they dig", "old bones", "in the field", "It is", "archaeological"], sentence: "They dig old bones in the field. It is archaeological.", vocabWord: "archaeological", vocabDef: "relating to the study of ancient remains" },
  { pieces: ["in this school", "she is", "the main teacher", "is principal"], answer: ["she is", "the main teacher", "in this school", "is principal"], sentence: "She is the main teacher in this school. She is principal.", vocabWord: "principal", vocabDef: "the head teacher of a school" },
  { pieces: ["needs help", "the small child", "every day", "It is", "dependent"], answer: ["the small child", "needs help", "every day", "It is", "dependent"], sentence: "The small child needs help every day. It is dependent.", vocabWord: "dependent", vocabDef: "needing help or support from others" },
  { pieces: ["new shops", "the town", "builds", "every year", "It is", "developing"], answer: ["the town", "builds", "new shops", "every year", "It is", "developing"], sentence: "The town builds new shops every year. It is developing.", vocabWord: "developing", vocabDef: "growing and becoming more advanced" }
];

import type { Book, Category, Coupon } from "../types";
import { colorFor, hashStr } from "../lib/format";

export const CATEGORIES: Category[] = [
  { name: "Fiction", icon: "Feather", blurb: "Timeless novels and modern literary voices." },
  { name: "Non-Fiction", icon: "Compass", blurb: "True stories, memoirs and big ideas." },
  { name: "Science & Technology", icon: "Atom", blurb: "From black holes to bioengineering." },
  { name: "Programming & IT", icon: "Terminal", blurb: "Craft better software, one chapter at a time." },
  { name: "Business & Finance", icon: "Briefcase", blurb: "Strategy, startups and smart money." },
  { name: "Self-Help", icon: "Sprout", blurb: "Habits, focus and personal growth." },
  { name: "Psychology", icon: "Brain", blurb: "Understand how the mind really works." },
  { name: "History", icon: "Landmark", blurb: "Journey through the stories of humankind." },
  { name: "Fantasy", icon: "Sparkles", blurb: "Dragons, magic and epic quests." },
  { name: "Romance", icon: "Heart", blurb: "Love stories that linger long after the last page." },
  { name: "Mystery & Thriller", icon: "Eye", blurb: "Twists, clues and sleepless nights." },
  { name: "Education & Academic", icon: "GraduationCap", blurb: "Trusted textbooks for serious study." },
  { name: "Children & Young Adults", icon: "Rocket", blurb: "Adventures for curious young readers." },
  { name: "Competitive Exams", icon: "Trophy", blurb: "Prep guides to help you ace the test." },
];

export const DEFAULT_COUPONS: Coupon[] = [
  { code: "BOOK10", type: "percent", value: 10, minOrder: 299, active: true, description: "10% off on orders above ₹299" },
  { code: "READ20", type: "percent", value: 20, minOrder: 799, active: true, description: "20% off on orders above ₹799" },
  { code: "WELCOME50", type: "flat", value: 50, minOrder: 399, active: true, oncePerCustomer: true, description: "₹50 off your first order above ₹399" },
];

// title | author | category | isbn | MRP | disc% | rating | ratingCount | pub | pages | publisher | flags(b=bestseller,t=trending,e=editor) | description
type Row = [string, string, string, string, number, number, number, number, string, number, string, string, string];

const ROWS: Row[] = [
  ["The Alchemist", "Paulo Coelho", "Fiction", "9780062315007", 399, 15, 4.6, 18420, "1988-04", 208, "HarperOne", "b", "A young shepherd follows his dream across the desert in search of treasure and discovers the true meaning of his journey."],
  ["To Kill a Mockingbird", "Harper Lee", "Fiction", "9780061120084", 450, 20, 4.8, 22150, "1960-07", 336, "Harper Perennial", "e", "Scout Finch grows up in the American South and learns about courage, prejudice and justice in this beloved classic."],
  ["1984", "George Orwell", "Fiction", "9780451524935", 299, 25, 4.7, 25310, "1949-06", 328, "Signet Classics", "bt", "A chilling vision of a totalitarian future where Big Brother is always watching and truth is rewritten."],
  ["The Great Gatsby", "F. Scott Fitzgerald", "Fiction", "9780743273565", 350, 30, 4.4, 14800, "1925-04", 180, "Scribner", "", "Jazz-age glamour and obsession collide as Jay Gatsby chases a dream that was never within reach."],
  ["Educated", "Tara Westover", "Non-Fiction", "9780399590504", 599, 20, 4.7, 16200, "2018-02", 352, "Random House", "et", "A memoir of a girl raised by survivalists who teaches herself enough to earn a PhD from Cambridge."],
  ["Steve Jobs", "Walter Isaacson", "Non-Fiction", "9781451648539", 899, 15, 4.5, 9800, "2011-10", 656, "Simon & Schuster", "", "The authorised biography of Apple's co-founder, built on forty interviews over two years."],
  ["Born a Crime", "Trevor Noah", "Non-Fiction", "9780399588174", 550, 35, 4.8, 12700, "2016-11", 304, "Spiegel & Grau", "t", "Hilarious and heartbreaking stories of growing up mixed-race in apartheid South Africa."],
  ["A Brief History of Time", "Stephen Hawking", "Science & Technology", "9780553380163", 499, 20, 4.6, 11200, "1988-03", 256, "Bantam", "b", "From the Big Bang to black holes, Hawking explains the universe's biggest questions in plain language."],
  ["Cosmos", "Carl Sagan", "Science & Technology", "9780345539434", 699, 25, 4.7, 8700, "1980-10", 432, "Ballantine Books", "e", "A poetic voyage through 13 billion years of cosmic evolution and humanity's place within it."],
  ["The Selfish Gene", "Richard Dawkins", "Science & Technology", "9780198788607", 799, 10, 4.4, 5400, "1976-05", 544, "Oxford University Press", "", "The landmark book that reframed evolution from the gene's-eye view and coined the word 'meme'."],
  ["Astrophysics for People in a Hurry", "Neil deGrasse Tyson", "Science & Technology", "9780393609394", 450, 30, 4.5, 9100, "2017-05", 224, "W. W. Norton", "t", "The universe, distilled into short, witty chapters you can finish between meetings."],
  ["Clean Code", "Robert C. Martin", "Programming & IT", "9780132350884", 2499, 25, 4.7, 7300, "2008-08", 464, "Prentice Hall", "be", "A handbook of agile software craftsmanship: write code that is readable, maintainable and honest."],
  ["The Pragmatic Programmer", "David Thomas & Andrew Hunt", "Programming & IT", "9780135957059", 2799, 20, 4.7, 4100, "2019-09", 352, "Addison-Wesley", "e", "Timeless tips and techniques that take developers from journeyman to master."],
  ["Eloquent JavaScript", "Marijn Haverbeke", "Programming & IT", "9781593279509", 2199, 30, 4.6, 3200, "2018-12", 472, "No Starch Press", "t", "A modern introduction to programming with JavaScript, with projects from games to a pixel editor."],
  ["Introduction to Algorithms", "Cormen, Leiserson, Rivest & Stein", "Programming & IT", "9780262046305", 4999, 15, 4.6, 2900, "2022-04", 1312, "MIT Press", "", "The definitive, comprehensive reference on algorithms used in courses and interviews worldwide."],
  ["Designing Data-Intensive Applications", "Martin Kleppmann", "Programming & IT", "9781449373320", 3499, 20, 4.8, 3600, "2017-03", 616, "O'Reilly Media", "bt", "The big ideas behind reliable, scalable and maintainable data systems, explained with rare clarity."],
  ["Python Crash Course", "Eric Matthes", "Programming & IT", "9781718502703", 2599, 35, 4.7, 5100, "2023-01", 552, "No Starch Press", "b", "A hands-on, project-based introduction to Python: build a game, visualise data and deploy a web app."],
  ["The Psychology of Money", "Morgan Housel", "Business & Finance", "9780857197689", 499, 30, 4.7, 21500, "2020-09", 256, "Harriman House", "bt", "Timeless lessons on wealth, greed and happiness told through 19 short stories."],
  ["Rich Dad Poor Dad", "Robert T. Kiyosaki", "Business & Finance", "9781612680194", 499, 25, 4.6, 30100, "1997-04", 336, "Plata Publishing", "b", "What the rich teach their kids about money that the poor and middle class do not."],
  ["The Lean Startup", "Eric Ries", "Business & Finance", "9780307887894", 699, 20, 4.4, 8200, "2011-09", 336, "Crown Business", "", "How today's entrepreneurs use continuous innovation to build radically successful businesses."],
  ["Zero to One", "Peter Thiel", "Business & Finance", "9780804139298", 599, 30, 4.5, 9600, "2014-09", 224, "Crown Business", "e", "Notes on startups, or how to build the future by creating something truly new."],
  ["The Intelligent Investor", "Benjamin Graham", "Business & Finance", "9780060555665", 799, 20, 4.6, 7700, "1949-01", 640, "Harper Business", "", "The definitive book on value investing and protecting yourself from big mistakes."],
  ["Atomic Habits", "James Clear", "Self-Help", "9780735211292", 599, 30, 4.9, 41200, "2018-10", 320, "Avery", "bte", "An easy and proven way to build good habits and break bad ones, one tiny change at a time."],
  ["Deep Work", "Cal Newport", "Self-Help", "9781455586691", 549, 20, 4.5, 9300, "2016-01", 304, "Grand Central Publishing", "", "Rules for focused success in a distracted world: master the skill that will define the decade."],
  ["The Subtle Art of Not Giving a F*ck", "Mark Manson", "Self-Help", "9780062457714", 499, 35, 4.3, 17800, "2016-09", 224, "HarperOne", "t", "A counterintuitive approach to living a good life by caring about fewer, better things."],
  ["Think and Grow Rich", "Napoleon Hill", "Self-Help", "9781585424337", 299, 40, 4.5, 15500, "1937-03", 238, "Tarcher Perigee", "b", "The classic 13 principles of success distilled from interviews with more than 500 achievers."],
  ["Thinking, Fast and Slow", "Daniel Kahneman", "Psychology", "9780374533557", 699, 25, 4.6, 14100, "2011-10", 499, "Farrar, Straus and Giroux", "b", "A Nobel laureate reveals the two systems that drive the way we think and decide."],
  ["Man's Search for Meaning", "Viktor E. Frankl", "Psychology", "9780807014295", 350, 20, 4.8, 19600, "1946-01", 165, "Beacon Press", "e", "A psychiatrist's memoir of Auschwitz and the search for purpose in the worst of circumstances."],
  ["Influence: The Psychology of Persuasion", "Robert B. Cialdini", "Psychology", "9780061241895", 650, 25, 4.5, 10400, "1984-01", 336, "Harper Business", "", "Six universal principles of persuasion, and how to spot them working on you."],
  ["Mindset", "Carol S. Dweck", "Psychology", "9780345472328", 599, 30, 4.5, 8800, "2006-02", 288, "Ballantine Books", "t", "How a simple belief about talent can change the way you learn, work and live."],
  ["Sapiens", "Yuval Noah Harari", "History", "9780062316097", 699, 25, 4.7, 28300, "2011-01", 464, "Harper", "be", "A brief history of humankind, from the Stone Age to the age of artificial intelligence."],
  ["Guns, Germs, and Steel", "Jared Diamond", "History", "9780393354324", 799, 15, 4.4, 7000, "1997-03", 528, "W. W. Norton", "", "Why did some civilisations thrive while others fell? A sweeping look at the fates of human societies."],
  ["A People's History of the United States", "Howard Zinn", "History", "9780062397345", 850, 10, 4.5, 4900, "1980-01", 784, "Harper Perennial", "", "American history told from the perspective of workers, women, immigrants and the marginalised."],
  ["The Diary of a Young Girl", "Anne Frank", "History", "9780553296983", 299, 30, 4.7, 13000, "1947-06", 283, "Bantam", "t", "The unforgettable wartime diary of a young girl hiding in an Amsterdam annex."],
  ["The Hobbit", "J.R.R. Tolkien", "Fantasy", "9780547928227", 599, 25, 4.8, 24500, "1937-09", 300, "Houghton Mifflin", "be", "Bilbo Baggins leaves the comfort of his hobbit-hole for a dragon-guarded treasure and a grand adventure."],
  ["A Game of Thrones", "George R.R. Martin", "Fantasy", "9780553593716", 799, 30, 4.6, 21000, "1996-08", 835, "Bantam", "b", "Noble houses wage a war for the Iron Throne while an ancient threat stirs in the north."],
  ["The Name of the Wind", "Patrick Rothfuss", "Fantasy", "9780756404741", 699, 20, 4.7, 11800, "2007-03", 662, "DAW Books", "t", "The tale of Kvothe, a legendary magician, told in his own words: music, magic and mystery."],
  ["Dune", "Frank Herbert", "Fantasy", "9780441013593", 799, 25, 4.6, 19800, "1965-08", 688, "Ace", "bt", "On the desert planet Arrakis, young Paul Atreides is drawn into a battle for the galaxy's most precious resource."],
  ["Harry Potter and the Sorcerer's Stone", "J.K. Rowling", "Fantasy", "9780590353427", 599, 15, 4.9, 38900, "1997-06", 309, "Scholastic", "b", "A boy discovers he is a wizard and begins his first year at Hogwarts School of Witchcraft and Wizardry."],
  ["Pride and Prejudice", "Jane Austen", "Romance", "9780141439518", 250, 30, 4.6, 20500, "1813-01", 480, "Penguin Classics", "e", "Elizabeth Bennet and Mr Darcy spar, misjudge and slowly fall in love in Austen's sparkling comedy of manners."],
  ["The Notebook", "Nicholas Sparks", "Romance", "9780446605236", 399, 25, 4.3, 11200, "1996-10", 214, "Grand Central Publishing", "", "A tender, enduring love story told across a lifetime in a quiet North Carolina town."],
  ["Outlander", "Diana Gabaldon", "Romance", "9780440212560", 699, 20, 4.5, 9000, "1991-06", 850, "Delta", "", "A nurse is swept back to 1743 Scotland and into a passionate, perilous love."],
  ["It Ends with Us", "Colleen Hoover", "Romance", "9781501110368", 499, 35, 4.4, 26400, "2016-08", 384, "Atria Books", "bt", "A brave, emotional story about love, resilience and the strength it takes to break a cycle."],
  ["Gone Girl", "Gillian Flynn", "Mystery & Thriller", "9780307588371", 499, 30, 4.2, 18200, "2012-05", 432, "Crown", "b", "On their fifth anniversary, Amy disappears, and her husband becomes the prime suspect."],
  ["The Girl with the Dragon Tattoo", "Stieg Larsson", "Mystery & Thriller", "9780307454546", 550, 20, 4.3, 12100, "2005-08", 672, "Vintage", "", "A disgraced journalist and a brilliant hacker investigate a decades-old disappearance."],
  ["And Then There Were None", "Agatha Christie", "Mystery & Thriller", "9780062073488", 350, 25, 4.7, 17600, "1939-11", 272, "William Morrow", "e", "Ten strangers on an island. One by one, they die. The bestselling mystery of all time."],
  ["The Da Vinci Code", "Dan Brown", "Mystery & Thriller", "9780307474278", 450, 30, 4.2, 15700, "2003-03", 689, "Anchor", "", "A murder in the Louvre opens a trail of symbols, secrets and hidden history."],
  ["The Silent Patient", "Alex Michaelides", "Mystery & Thriller", "9781250301697", 499, 35, 4.5, 16800, "2019-02", 336, "Celadon Books", "t", "A famous painter shoots her husband and then never speaks again. A psychotherapist is determined to find out why."],
  ["Fundamentals of Physics", "Halliday, Resnick & Walker", "Education & Academic", "9781118230718", 3999, 15, 4.5, 1800, "2013-08", 1424, "Wiley", "", "The classic university physics text, with clear explanations and thousands of practice problems."],
  ["Campbell Biology", "Urry, Cain, Wasserman et al.", "Education & Academic", "9780134093413", 5499, 10, 4.6, 1400, "2016-10", 1488, "Pearson", "", "The world's most successful majors biology textbook, with stunning illustrations."],
  ["Thomas' Calculus", "George B. Thomas Jr.", "Education & Academic", "9780321587992", 3499, 20, 4.4, 1200, "2009-07", 1200, "Pearson", "", "A rigorous but approachable calculus text with a strong focus on real-world applications."],
  ["Organic Chemistry", "Clayden, Greeves & Warren", "Education & Academic", "9780198728726", 4299, 15, 4.6, 900, "2012-03", 1234, "Oxford University Press", "e", "A modern, mechanism-driven approach to organic chemistry loved by students and lecturers."],
  ["Charlotte's Web", "E. B. White", "Children & Young Adults", "9780064400558", 299, 25, 4.8, 15300, "1952-10", 192, "HarperCollins", "e", "The tale of Wilbur the pig and the extraordinary spider who becomes his friend."],
  ["The Little Prince", "Antoine de Saint-Exupéry", "Children & Young Adults", "9780156012195", 299, 20, 4.8, 20100, "1943-04", 96, "Harcourt", "b", "A pilot meets a golden-haired prince from a tiny asteroid in this poetic tale for all ages."],
  ["Matilda", "Roald Dahl", "Children & Young Adults", "9780142410370", 350, 30, 4.7, 13400, "1988-10", 240, "Puffin", "t", "A brilliant little girl with a magical gift takes on a cruel headmistress and her neglectful parents."],
  ["Wonder", "R. J. Palacio", "Children & Young Adults", "9780375869020", 450, 25, 4.8, 22900, "2012-02", 320, "Knopf", "b", "Auggie Pullman starts fifth grade and teaches everyone around him the power of kindness."],
  ["The Hunger Games", "Suzanne Collins", "Children & Young Adults", "9780439023528", 499, 35, 4.6, 33600, "2008-09", 374, "Scholastic Press", "t", "Katniss volunteers to take her sister's place in a televised fight to the death."],
  ["Quantitative Aptitude for Competitive Examinations", "R. S. Aggarwal", "Competitive Exams", "9789352534029", 850, 25, 4.6, 12400, "2017-01", 770, "S. Chand", "b", "The go-to guide for number systems, percentages, ratios and data interpretation with thousands of solved problems."],
  ["Indian Polity", "M. Laxmikanth", "Competitive Exams", "9789353165246", 1050, 20, 4.7, 9800, "2019-01", 1000, "McGraw Hill Education", "be", "Comprehensive coverage of the Constitution and political system, essential for civil services aspirants."],
  ["Objective General English", "S. P. Bakshi", "Competitive Exams", "9789351767190", 650, 30, 4.4, 5200, "2018-06", 640, "Arihant", "", "Grammar, vocabulary and comprehension practice crafted for SSC, banking and other exams."],
  ["Lucent's General Knowledge", "Dr. Binay Karna", "Competitive Exams", "9789385805431", 450, 20, 4.5, 7400, "2020-01", 760, "Lucent Publication", "", "A compact reference of history, geography, science and current affairs for quick revision."],
];

const DAY = 86400000;
const BASE = Date.UTC(2025, 0, 1);

export function buildSeedBooks(): Book[] {
  return ROWS.map((r, i) => {
    const [title, author, category, isbn, price, discount, rating, ratingCount, pubDate, pages, publisher, flags, description] = r;
    const h = hashStr(title);
    const stock = h % 13 === 0 ? 0 : h % 7 === 0 ? 4 : 18 + (h % 40);
    const formats = ["Hardcover", "Paperback"];
    if (h % 3 !== 0) formats.push("eBook (demo)");
    return {
      id: "bk-" + String(i + 1).padStart(3, "0"),
      title, author, category, description, price, discount, rating, ratingCount,
      popularity: Math.round(ratingCount / 100 + (flags.includes("b") ? 120 : 0) + rating * 10),
      stock,
      isbn,
      cover: `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`,
      publisher, language: "English", pages, pubDate, formats,
      color: colorFor(title),
      bestseller: flags.includes("b"),
      trending: flags.includes("t"),
      editorPick: flags.includes("e"),
      addedAt: BASE + ((i * 37) % ROWS.length) * DAY,
    };
  });
}

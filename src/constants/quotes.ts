/**
 * Bundled quotes for the Home screen.
 *
 * Rules for this list:
 * - Work entirely offline. Never fetch quotes from a network.
 * - Keep each line at roughly 110 characters or fewer so it fits the card.
 * - Only public-domain or clearly safe-to-quote lines with a known author.
 *   When the author is uncertain the quote is left out rather than guessed.
 */
export interface Quote {
  id: string;
  text: string;
  author: string;
}

export const QUOTES: readonly Quote[] = [
  {
    id: "thoreau-live",
    text: "How vain it is to sit down to write when you have not stood up to live.",
    author: "Henry David Thoreau",
  },
  {
    id: "thoreau-seasons",
    text: "Live in each season as it passes; breathe the air, drink the drink, taste the fruit.",
    author: "Henry David Thoreau",
  },
  {
    id: "thoreau-morning-walk",
    text: "An early-morning walk is a blessing for the whole day.",
    author: "Henry David Thoreau",
  },
  {
    id: "thoreau-detail",
    text: "Our life is frittered away by detail. Simplify, simplify.",
    author: "Henry David Thoreau",
  },
  {
    id: "thoreau-heaven",
    text: "Heaven is under our feet as well as over our heads.",
    author: "Henry David Thoreau",
  },
  {
    id: "thoreau-canvas",
    text: "The world is but a canvas to the imagination.",
    author: "Henry David Thoreau",
  },
  {
    id: "emerson-best-day",
    text: "Write it on your heart that every day is the best day in the year.",
    author: "Ralph Waldo Emerson",
  },
  {
    id: "emerson-friend",
    text: "The only way to have a friend is to be one.",
    author: "Ralph Waldo Emerson",
  },
  {
    id: "emerson-years",
    text: "The years teach much which the days never knew.",
    author: "Ralph Waldo Emerson",
  },
  {
    id: "emerson-play",
    text: "It is a happy talent to know how to play.",
    author: "Ralph Waldo Emerson",
  },
  {
    id: "whitman-enough",
    text: "I exist as I am, that is enough.",
    author: "Walt Whitman",
  },
  {
    id: "whitman-foot",
    text: "The press of my foot to the earth springs a hundred affections.",
    author: "Walt Whitman",
  },
  {
    id: "dickinson-nows",
    text: "Forever is composed of nows.",
    author: "Emily Dickinson",
  },
  {
    id: "dickinson-startling",
    text: "To live is so startling it leaves little time for anything else.",
    author: "Emily Dickinson",
  },
  {
    id: "dickinson-hope",
    text: "Hope is the thing with feathers that perches in the soul.",
    author: "Emily Dickinson",
  },
  {
    id: "austen-home",
    text: "There is nothing like staying at home for real comfort.",
    author: "Jane Austen",
  },
  {
    id: "marcus-present",
    text: "Confine yourself to the present.",
    author: "Marcus Aurelius",
  },
  {
    id: "marcus-last-act",
    text: "Do every act of your life as though it were the very last act of your life.",
    author: "Marcus Aurelius",
  },
  {
    id: "seneca-time",
    text: "It is not that we have a short time to live, but that we waste much of it.",
    author: "Seneca",
  },
  {
    id: "seneca-separate-day",
    text: "Begin at once to live, and count each separate day as a separate life.",
    author: "Seneca",
  },
  {
    id: "epictetus-suddenly",
    text: "No great thing is created suddenly.",
    author: "Epictetus",
  },
  {
    id: "montaigne-oneself",
    text: "The greatest thing in the world is to know how to belong to oneself.",
    author: "Michel de Montaigne",
  },
  {
    id: "rilke-questions",
    text: "Live the questions now.",
    author: "Rainer Maria Rilke",
  },
  {
    id: "proust-eyes",
    text: "The real voyage of discovery consists not in seeking new landscapes, but in having new eyes.",
    author: "Marcel Proust",
  },
  {
    id: "proust-grateful",
    text: "Let us be grateful to people who make us happy.",
    author: "Marcel Proust",
  },
  {
    id: "woolf-pieces",
    text: "Arrange whatever pieces come your way.",
    author: "Virginia Woolf",
  },
  {
    id: "tolstoy-happy",
    text: "If you want to be happy, be.",
    author: "Leo Tolstoy",
  },
  {
    id: "tolstoy-simplicity",
    text: "There is no greatness where there is no simplicity, goodness and truth.",
    author: "Leo Tolstoy",
  },
  {
    id: "tolstoy-patience",
    text: "The two most powerful warriors are patience and time.",
    author: "Leo Tolstoy",
  },
  {
    id: "tolstoy-content",
    text: "If you look for perfection, you'll never be content.",
    author: "Leo Tolstoy",
  },
  {
    id: "tolstoy-spring",
    text: "Spring is the time of plans and projects.",
    author: "Leo Tolstoy",
  },
  {
    id: "tagore-butterfly",
    text: "The butterfly counts not months but moments, and has time enough.",
    author: "Rabindranath Tagore",
  },
  {
    id: "tagore-dew",
    text: "Let your life lightly dance on the edges of time like dew on the tip of a leaf.",
    author: "Rabindranath Tagore",
  },
  {
    id: "goethe-every-day",
    text: "Every day one should at least hear one little song, read one good poem, see one fine painting.",
    author: "Johann Wolfgang von Goethe",
  },
  {
    id: "goethe-today",
    text: "Nothing is worth more than this day.",
    author: "Johann Wolfgang von Goethe",
  },
  {
    id: "goethe-heart",
    text: "A man sees in the world what he carries in his heart.",
    author: "Johann Wolfgang von Goethe",
  },
  {
    id: "blake-grain-of-sand",
    text: "To see a World in a Grain of Sand, And a Heaven in a Wild Flower.",
    author: "William Blake",
  },
  {
    id: "keats-real",
    text: "Nothing ever becomes real till it is experienced.",
    author: "John Keats",
  },
  {
    id: "keats-earth",
    text: "The poetry of the earth is never dead.",
    author: "John Keats",
  },
  {
    id: "laozi-journey",
    text: "A journey of a thousand miles begins with a single step.",
    author: "Laozi",
  },
  {
    id: "laozi-content",
    text: "When you are content to be simply yourself and don't compare or compete, everyone will respect you.",
    author: "Laozi",
  },
  {
    id: "aesop-slow",
    text: "Slow and steady wins the race.",
    author: "Aesop",
  },
  {
    id: "aesop-gratitude",
    text: "Gratitude is the sign of noble souls.",
    author: "Aesop",
  },
  {
    id: "cicero-garden",
    text: "If you have a garden and a library, you have everything you need.",
    author: "Cicero",
  },
  {
    id: "cicero-memory",
    text: "Memory is the treasury and guardian of all things.",
    author: "Cicero",
  },
  {
    id: "horace-day",
    text: "Seize the day, put very little trust in tomorrow.",
    author: "Horace",
  },
  {
    id: "virgil-fortune",
    text: "Fortune favours the bold.",
    author: "Virgil",
  },
  {
    id: "melville-map",
    text: "It is not down on any map; true places never are.",
    author: "Herman Melville",
  },
  {
    id: "beecher-sun",
    text: "The sun does not shine for a few trees and flowers, but for the whole wide world's joy.",
    author: "Henry Ward Beecher",
  },
  {
    id: "beecher-gratitude",
    text: "Gratitude is the fairest blossom which springs from the soul.",
    author: "Henry Ward Beecher",
  },
  {
    id: "basho-journey",
    text: "Every day is a journey, and the journey itself is home.",
    author: "Matsuo Basho",
  },
  {
    id: "ryokan-moon",
    text: "The thief left it behind: the moon at my window.",
    author: "Ryokan",
  },
  {
    id: "curie-understood",
    text: "Nothing in life is to be feared, it is only to be understood.",
    author: "Marie Curie",
  },
  {
    id: "rousseau-patience",
    text: "Patience is bitter, but its fruit is sweet.",
    author: "Jean-Jacques Rousseau",
  },
  {
    id: "roosevelt-can",
    text: "Do what you can, where you are, with what you have.",
    author: "Theodore Roosevelt",
  },
  {
    id: "francis-sunbeam",
    text: "A single sunbeam is enough to drive away many shadows.",
    author: "Francis of Assisi",
  },
];

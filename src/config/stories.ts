export interface StoryQuestion {
  prompt: string;
  /** Four options; the first one is the right answer (the game shuffles them). */
  options: [string, string, string, string];
}

export interface Story {
  id: string;
  text: string;
  questions: StoryQuestion[];
}

/**
 * Short stories with three questions each. In every language the first option of a question is the
 * right one, so translations must keep that order.
 */
export const stories: Story[] = [
  {
    id: "baker",
    text: "Marta, a baker from Lisbon, wakes at 4:30 every morning. She makes 120 rolls and 15 loaves before the shop opens at 7. Her blue van carries bread to the café on Maple Street.",
    questions: [
      { prompt: "What time does Marta wake up?", options: ["4:30", "5:30", "4:00", "6:00"] },
      { prompt: "How many rolls does she make?", options: ["120", "150", "100", "60"] },
      { prompt: "What color is her van?", options: ["Blue", "Red", "White", "Green"] },
    ],
  },
  {
    id: "hike",
    text: "Tom and his sister Ella hiked to Lake Verde on Saturday. They carried three sandwiches, two apples and a red umbrella. After four hours they reached a wooden cabin where a man named Hugo gave them tea.",
    questions: [
      {
        prompt: "Which lake did they hike to?",
        options: ["Lake Verde", "Lake Blue", "Mount Verde", "Green Valley"],
      },
      { prompt: "How many apples did they carry?", options: ["Two", "Three", "Four", "One"] },
      { prompt: "Who gave them tea?", options: ["Hugo", "Hector", "Oscar", "Marco"] },
    ],
  },
  {
    id: "library",
    text: "The new library on Pine Avenue opens on the 14th of March. It has 9,000 books, a garden on the roof and a reading room for children. The librarian, Mrs. Okafor, was a teacher for thirty years.",
    questions: [
      {
        prompt: "Which avenue is the library on?",
        options: ["Pine Avenue", "Oak Avenue", "Pine Street", "Maple Road"],
      },
      {
        prompt: "What is on the roof?",
        options: ["A garden", "A café", "A terrace", "A telescope"],
      },
      {
        prompt: "For how long was the librarian a teacher?",
        options: ["Thirty years", "Twenty years", "Ten years", "Forty years"],
      },
    ],
  },
  {
    id: "clinic",
    text: "On Tuesday, Dr. Silva saw seven patients before lunch. The first one, Mr. Costa, brought his parrot, Pepe. The clinic's phone rang at 11:20: it was the pharmacy about an order of 40 boxes.",
    questions: [
      {
        prompt: "How many patients did Dr. Silva see before lunch?",
        options: ["Seven", "Six", "Nine", "Five"],
      },
      { prompt: "What is the parrot's name?", options: ["Pepe", "Paco", "Pedro", "Coco"] },
      { prompt: "At what time did the phone ring?", options: ["11:20", "11:02", "10:20", "12:20"] },
    ],
  },
  {
    id: "bicycle",
    text: "Nina bought a second-hand bicycle for 85 euros from a neighbor called Boris. It is orange, with a small bell and a basket. She rides it to the market every Sunday, a trip of six kilometers.",
    questions: [
      {
        prompt: "How much did the bicycle cost?",
        options: ["85 euros", "58 euros", "75 euros", "95 euros"],
      },
      { prompt: "What color is it?", options: ["Orange", "Yellow", "Purple", "Pink"] },
      {
        prompt: "How far is the market?",
        options: ["Six kilometers", "Four kilometers", "Eight kilometers", "Ten kilometers"],
      },
    ],
  },
  {
    id: "train",
    text: "The train to Porto leaves from platform 8 at 9:45. Carlos packed a green suitcase, a camera and a book about whales. His seat, number 32, is next to the window in the third carriage.",
    questions: [
      { prompt: "Which platform does the train leave from?", options: ["8", "6", "3", "9"] },
      { prompt: "What is Carlos's seat number?", options: ["32", "23", "42", "31"] },
      { prompt: "What is his book about?", options: ["Whales", "Trains", "Birds", "Stars"] },
    ],
  },
  {
    id: "fair",
    text: "At the school fair, class 5B sold lemonade, cupcakes and handmade cards. They earned 210 dollars, which will pay for a trip to the science museum in May. Their teacher, Mr. Reyes, baked the chocolate cupcakes.",
    questions: [
      { prompt: "Which class sold things at the fair?", options: ["5B", "5A", "6B", "4B"] },
      {
        prompt: "How much money did they earn?",
        options: ["210 dollars", "120 dollars", "240 dollars", "201 dollars"],
      },
      {
        prompt: "Who baked the cupcakes?",
        options: ["Mr. Reyes", "Mr. Ramos", "Mrs. Reyes", "Mr. Rivera"],
      },
    ],
  },
  {
    id: "captain",
    text: "Old Captain Alves sailed the ship Aurora for twenty-two years. His route went from Cape Town to Sydney, with a stop at an island of penguins. He always kept a brass compass and a photo of his daughter, Lucía.",
    questions: [
      {
        prompt: "What was the ship called?",
        options: ["Aurora", "Aurelia", "Albatross", "Atlantic"],
      },
      {
        prompt: "For how many years did he sail it?",
        options: ["Twenty-two", "Twelve", "Thirty-two", "Twenty"],
      },
      {
        prompt: "What did he always keep with him?",
        options: ["A brass compass", "A silver watch", "A wooden pipe", "A paper map"],
      },
    ],
  },
];

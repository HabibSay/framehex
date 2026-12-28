/** After the address of the site */
export const API_PATH = "api/v1/";

/** One example of each address, after API_PATH */
export const API_ADDRESSES = [
  {
    path: "closest?hex=3b82f6",
    description: "The closest color of every framework to a HEX code, nearest first.",
  },
  {
    path: "colors/tailwind-blue-500.json",
    description: "One color in every format, with its contrast and its closest color in the other frameworks.",
  },
  {
    path: "palette?framework=tailwind",
    description: "Five colors that go together, each with a role. They are new each time.",
  },
  {
    path: "palette?hex=3b82f6",
    description: "The same around your own color, which stays the main one.",
  },
  {
    path: "palette?colors=open-red-5,fff",
    description: "Which of your colors are readable together, and the shade that fixes the others.",
  },
  { path: "colors.json", description: "Every color." },
  { path: "frameworks.json", description: "Every framework, with its id and its number of colors." },
  { path: "frameworks/tailwind.json", description: "The colors of one framework." },
];

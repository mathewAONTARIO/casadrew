export const prints = [
  { id: "accra", name: "Accra" },
  { id: "ocho-rios", name: "Ocho Rios" },
  { id: "kingston-ii", name: "Kingston II" },
  { id: "fort-hairoun", name: "Fort Hairoun" },
  { id: "shibuya-ii", name: "Shibuya II" },
  { id: "tokyo", name: "Tokyo" },
  { id: "shibuya", name: "Shibuya" },
  { id: "eternal", name: "Eternal" },
  { id: "shibuya-iii", name: "Shibuya III" },
  { id: "new-york", name: "New York" },
  { id: "main-event", name: "Main Event" },
  { id: "kingston", name: "Kingston" },
].map(print => ({
  ...print,
  price: 500,
  image: `/images/prints/${print.id}.jpeg`,
}));

export const magazine = {
  id: "magazine-vol1",
  name: "casadrew* Mag Vol 1",
  price: 2000,
  image: "/images/magazine/magazine-vol1.jpeg",
};

export const products = [magazine, ...prints];
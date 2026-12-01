export type MemberId = "maya" | "jordan" | "leo" | "nova";

export type FamilyMember = {
  id: MemberId;
  name: string;
  role: string;
  initials: string;
  color: string;
};

export type Chore = {
  id: string;
  title: string;
  assigneeId: MemberId;
  due: string;
  done: boolean;
};

export type ShopItem = {
  id: string;
  name: string;
  aisle: string;
  checked: boolean;
  addedBy: MemberId;
};

export type FamilyEvent = {
  id: string;
  title: string;
  when: string;
  where: string;
  who: MemberId[];
};

export type Announcement = {
  id: string;
  from: MemberId;
  text: string;
  at: string;
};

export const members: FamilyMember[] = [
  {
    id: "maya",
    name: "Maya",
    role: "Mom · planner",
    initials: "M",
    color: "#2f6f5e",
  },
  {
    id: "jordan",
    name: "Jordan",
    role: "Dad · cook",
    initials: "J",
    color: "#3d5a80",
  },
  {
    id: "leo",
    name: "Leo",
    role: "Kid · soccer",
    initials: "L",
    color: "#c47b2b",
  },
  {
    id: "nova",
    name: "Nova",
    role: "Kid · art",
    initials: "N",
    color: "#8b5e73",
  },
];

export const seedChores: Chore[] = [
  {
    id: "c1",
    title: "Unload dishwasher",
    assigneeId: "leo",
    due: "Today · evening",
    done: false,
  },
  {
    id: "c2",
    title: "Pack soccer bag",
    assigneeId: "leo",
    due: "Tomorrow · 7:30am",
    done: false,
  },
  {
    id: "c3",
    title: "Water patio herbs",
    assigneeId: "nova",
    due: "Today · after school",
    done: true,
  },
  {
    id: "c4",
    title: "Meal prep Sunday lunches",
    assigneeId: "jordan",
    due: "Sun · 4:00pm",
    done: false,
  },
  {
    id: "c5",
    title: "Confirm dentist for Nova",
    assigneeId: "maya",
    due: "Fri · morning",
    done: false,
  },
];

export const seedShop: ShopItem[] = [
  {
    id: "s1",
    name: "Oat milk",
    aisle: "Dairy",
    checked: false,
    addedBy: "jordan",
  },
  {
    id: "s2",
    name: "Blueberries",
    aisle: "Produce",
    checked: false,
    addedBy: "maya",
  },
  {
    id: "s3",
    name: "Tortillas",
    aisle: "Bakery",
    checked: true,
    addedBy: "leo",
  },
  {
    id: "s4",
    name: "Sketch markers",
    aisle: "Stationery",
    checked: false,
    addedBy: "nova",
  },
  {
    id: "s5",
    name: "Dish pods",
    aisle: "Household",
    checked: false,
    addedBy: "maya",
  },
];

export const seedEvents: FamilyEvent[] = [
  {
    id: "e1",
    title: "Leo soccer practice",
    when: "Wed · 5:30–6:45pm",
    where: "River Field 2",
    who: ["leo", "jordan"],
  },
  {
    id: "e2",
    title: "Family pizza Friday",
    when: "Fri · 6:00pm",
    where: "Home kitchen",
    who: ["maya", "jordan", "leo", "nova"],
  },
  {
    id: "e3",
    title: "Nova art club",
    when: "Sat · 10:00am",
    where: "Community studio",
    who: ["nova", "maya"],
  },
];

export const seedAnnouncements: Announcement[] = [
  {
    id: "a1",
    from: "maya",
    text: "Grandma calls at 7 — leave the living room quiet for ten minutes.",
    at: "Today · 8:12am",
  },
  {
    id: "a2",
    from: "jordan",
    text: "Taco bar tonight. Pick your toppings on the fridge list.",
    at: "Yesterday · 4:40pm",
  },
];

export function memberById(id: MemberId) {
  return members.find((m) => m.id === id)!;
}

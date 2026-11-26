// Hearth & Ledger — seed data for the Linden household.
// Two months of real-looking figures so the dashboard, budgets, goals and
// reports all have something honest to show on first load. Everything the
// household edits afterwards is saved to localStorage under 'hl-data-v1'
// and replaces this seed; "Reset demo data" in the footer restores it.

export const HOUSEHOLD = {
  name: 'The Linden Household',
  members: ['Mara', 'Jonas', 'Theo (9)', 'Wren (6)'],
  currency: 'USD',
  month: '2026-11',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1f4d3a', icon: '⌂' },
  { id: 'groceries', label: 'Groceries', color: '#4a7c59', icon: '◍' },
  { id: 'transport', label: 'Transport', color: '#2e6f8e', icon: '➤' },
  { id: 'utilities', label: 'Utilities', color: '#b98a2f', icon: '☀' },
  { id: 'dining', label: 'Dining out', color: '#c96f4a', icon: '✦' },
  { id: 'entertainment', label: 'Entertainment', color: '#7a5c9e', icon: '♪' },
  { id: 'health', label: 'Health', color: '#3f8f7a', icon: '+' },
  { id: 'kids', label: 'Kids & school', color: '#d97b9c', icon: '✎' },
  { id: 'pets', label: 'Pets', color: '#8a6d4b', icon: '●' },
  { id: 'savings', label: 'Savings', color: '#5b7a5e', icon: '⬢' },
  { id: 'other', label: 'Other', color: '#8a8f98', icon: '○' },
];

export const BUDGETS = {
  // Monthly limits for November 2026, per category (housing is fixed rent).
  '2026-11': {
    housing: 1850, groceries: 720, transport: 310, utilities: 265,
    dining: 240, entertainment: 150, health: 180, kids: 220,
    pets: 95, savings: 1200, other: 120,
  },
  '2026-10': {
    housing: 1850, groceries: 700, transport: 300, utilities: 250,
    dining: 220, entertainment: 150, health: 160, kids: 200,
    pets: 90, savings: 1200, other: 120,
  },
};

export const GOALS = [
  { id: 'g-emergency', name: 'Emergency fund', target: 12000, saved: 8450, deadline: '2027-06-30', note: 'Six months of essentials, kept in a separate savings account.' },
  { id: 'g-holiday', name: 'Summer cabin trip', target: 2800, saved: 1975, deadline: '2027-06-01', note: 'A week by the lake: cabin, fuel, food and a canoe day.' },
  { id: 'g-sofa', name: 'New living-room sofa', target: 1400, saved: 620, deadline: '2027-02-28', note: 'The old one has survived two kids and one very guilty dog.' },
  { id: 'g-bikes', name: 'Bikes for Theo & Wren', target: 650, saved: 650, deadline: '2026-12-20', note: 'Done — both bikes are under the stairs, wrapped.' },
];

export const MONTHS = [
  { id: '2026-06', label: 'Jun 2026', income: 6720, spent: 4810 },
  { id: '2026-07', label: 'Jul 2026', income: 6810, spent: 5240 },
  { id: '2026-08', label: 'Aug 2026', income: 6790, spent: 5125 },
  { id: '2026-09', label: 'Sep 2026', income: 6850, spent: 4990 },
  { id: '2026-10', label: 'Oct 2026', income: 6900, spent: 4812 },
  { id: '2026-11', label: 'Nov 2026', income: 6850, spent: 5489 },
];

// Transactions: id, date, description, category, amount (positive = money out,
// negative = money in), type 'expense' | 'income'. November is the live month;
// October is kept so the Reports page can compare the two months honestly.
export const TRANSACTIONS = [
  // ---- November 2026: income ----
  { id: 't-n01', date: '2026-11-01', description: "Mara's salary — Northwind Studio", category: 'other', amount: -3950, type: 'income' },
  { id: 't-n02', date: '2026-11-01', description: "Jonas's salary — City Library", category: 'other', amount: -2700, type: 'income' },
  { id: 't-n03', date: '2026-11-15', description: 'Freelance illustration — Fern Press', category: 'other', amount: -200, type: 'income' },
  // ---- November 2026: housing & utilities ----
  { id: 't-n04', date: '2026-11-01', description: 'Rent — 14 Alder Street', category: 'housing', amount: 1850, type: 'expense' },
  { id: 't-n05', date: '2026-11-03', description: 'Electricity — City Power', category: 'utilities', amount: 96.4, type: 'expense' },
  { id: 't-n06', date: '2026-11-05', description: 'Water & sewer', category: 'utilities', amount: 58.2, type: 'expense' },
  { id: 't-n07', date: '2026-11-08', description: 'Internet — Fiber 300', category: 'utilities', amount: 59, type: 'expense' },
  { id: 't-n08', date: '2026-11-12', description: 'Gas heating', category: 'utilities', amount: 44.75, type: 'expense' },
  // ---- November 2026: groceries ----
  { id: 't-n09', date: '2026-11-02', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 148.6, type: 'expense' },
  { id: 't-n10', date: '2026-11-07', description: 'Farmers market', category: 'groceries', amount: 52.3, type: 'expense' },
  { id: 't-n11', date: '2026-11-09', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 162.45, type: 'expense' },
  { id: 't-n12', date: '2026-11-14', description: 'Bulk pantry — rice, oats, oil', category: 'groceries', amount: 88.9, type: 'expense' },
  { id: 't-n13', date: '2026-11-16', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 141.2, type: 'expense' },
  { id: 't-n14', date: '2026-11-21', description: 'Thanksgiving groceries', category: 'groceries', amount: 96.8, type: 'expense' },
  { id: 't-n15', date: '2026-11-23', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 118.55, type: 'expense' },
  // ---- November 2026: transport ----
  { id: 't-n16', date: '2026-11-02', description: 'Metro cards — Mara & Jonas', category: 'transport', amount: 68, type: 'expense' },
  { id: 't-n17', date: '2026-11-06', description: 'Fuel — family car', category: 'transport', amount: 54.2, type: 'expense' },
  { id: 't-n18', date: '2026-11-13', description: 'Fuel — family car', category: 'transport', amount: 48.75, type: 'expense' },
  { id: 't-n19', date: '2026-11-18', description: 'Car service — oil & brakes', category: 'transport', amount: 132.5, type: 'expense' },
  { id: 't-n20', date: '2026-11-24', description: 'Taxi — airport run', category: 'transport', amount: 31.4, type: 'expense' },
  // ---- November 2026: dining, entertainment, health, kids, pets ----
  { id: 't-n21', date: '2026-11-07', description: 'Pizza night — Crust & Co.', category: 'dining', amount: 42.8, type: 'expense' },
  { id: 't-n22', date: '2026-11-11', description: 'Lunch — Mara & work friend', category: 'dining', amount: 28.5, type: 'expense' },
  { id: 't-n23', date: '2026-11-15', description: 'Sunday brunch — The Copper Pot', category: 'dining', amount: 86.4, type: 'expense' },
  { id: 't-n24', date: '2026-11-19', description: 'Takeaway Thai — Basil Leaf', category: 'dining', amount: 54.9, type: 'expense' },
  { id: 't-n25', date: '2026-11-22', description: 'Birthday dinner for Jonas', category: 'dining', amount: 113.6, type: 'expense' },
  { id: 't-n26', date: '2026-11-06', description: 'Cinema — family film night', category: 'entertainment', amount: 46, type: 'expense' },
  { id: 't-n27', date: '2026-11-10', description: 'Streaming — films & music', category: 'entertainment', amount: 27.98, type: 'expense' },
  { id: 't-n28', date: '2026-11-17', description: 'Board game — The Quarry Trail', category: 'entertainment', amount: 38.5, type: 'expense' },
  { id: 't-n29', date: '2026-11-21', description: 'Museum tickets — Natural History', category: 'entertainment', amount: 32, type: 'expense' },
  { id: 't-n30', date: '2026-11-04', description: 'Pharmacy — inhaler refill', category: 'health', amount: 24.6, type: 'expense' },
  { id: 't-n31', date: '2026-11-12', description: 'Dentist — Wren check-up', category: 'health', amount: 85, type: 'expense' },
  { id: 't-n32', date: '2026-11-20', description: 'Gym — family membership', category: 'health', amount: 49, type: 'expense' },
  { id: 't-n33', date: '2026-11-05', description: 'School lunches — November', category: 'kids', amount: 96, type: 'expense' },
  { id: 't-n34', date: '2026-11-14', description: 'Theo — football boots', category: 'kids', amount: 58.9, type: 'expense' },
  { id: 't-n35', date: '2026-11-18', description: 'Wren — art class supplies', category: 'kids', amount: 34.75, type: 'expense' },
  { id: 't-n36', date: '2026-11-09', description: 'Vet — Biscuit annual check', category: 'pets', amount: 72, type: 'expense' },
  { id: 't-n37', date: '2026-11-16', description: 'Dog food & treats', category: 'pets', amount: 41.3, type: 'expense' },
  { id: 't-n38', date: '2026-11-24', description: 'Transfer to emergency fund', category: 'savings', amount: 1200, type: 'expense' },
  { id: 't-n39', date: '2026-11-25', description: 'New kettle — old one gave up', category: 'other', amount: 46.99, type: 'expense' },
  { id: 't-n40', date: '2026-11-26', description: 'Haircuts — Mara & Theo', category: 'other', amount: 58, type: 'expense' },
  // ---- October 2026 (for the comparison chart) ----
  { id: 't-o01', date: '2026-10-01', description: "Mara's salary — Northwind Studio", category: 'other', amount: -3950, type: 'income' },
  { id: 't-o02', date: '2026-10-01', description: "Jonas's salary — City Library", category: 'other', amount: -2700, type: 'income' },
  { id: 't-o03', date: '2026-10-15', description: 'Freelance illustration — Fern Press', category: 'other', amount: -250, type: 'income' },
  { id: 't-o04', date: '2026-10-01', description: 'Rent — 14 Alder Street', category: 'housing', amount: 1850, type: 'expense' },
  { id: 't-o05', date: '2026-10-03', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 152.1, type: 'expense' },
  { id: 't-o06', date: '2026-10-10', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 139.8, type: 'expense' },
  { id: 't-o07', date: '2026-10-17', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 158.4, type: 'expense' },
  { id: 't-o08', date: '2026-10-24', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 131.55, type: 'expense' },
  { id: 't-o09', date: '2026-10-06', description: 'Electricity — City Power', category: 'utilities', amount: 88.3, type: 'expense' },
  { id: 't-o10', date: '2026-10-08', description: 'Internet — Fiber 300', category: 'utilities', amount: 59, type: 'expense' },
  { id: 't-o11', date: '2026-10-12', description: 'Water & sewer', category: 'utilities', amount: 54.6, type: 'expense' },
  { id: 't-o12', date: '2026-10-15', description: 'Gas heating', category: 'utilities', amount: 39.9, type: 'expense' },
  { id: 't-o13', date: '2026-10-04', description: 'Fuel — family car', category: 'transport', amount: 51.6, type: 'expense' },
  { id: 't-o14', date: '2026-10-11', description: 'Metro cards — Mara & Jonas', category: 'transport', amount: 68, type: 'expense' },
  { id: 't-o15', date: '2026-10-19', description: 'Fuel — family car', category: 'transport', amount: 47.3, type: 'expense' },
  { id: 't-o16', date: '2026-10-26', description: 'Car wash & tyre check', category: 'transport', amount: 29.5, type: 'expense' },
  { id: 't-o17', date: '2026-10-09', description: 'Dinner — The Copper Pot', category: 'dining', amount: 74.2, type: 'expense' },
  { id: 't-o18', date: '2026-10-16', description: 'Pizza night — Crust & Co.', category: 'dining', amount: 39.6, type: 'expense' },
  { id: 't-o19', date: '2026-10-23', description: 'Takeaway Thai — Basil Leaf', category: 'dining', amount: 48.3, type: 'expense' },
  { id: 't-o20', date: '2026-10-30', description: 'Halloween treats & pumpkins', category: 'dining', amount: 31.9, type: 'expense' },
  { id: 't-o21', date: '2026-10-07', description: 'Cinema — family film night', category: 'entertainment', amount: 44, type: 'expense' },
  { id: 't-o22', date: '2026-10-10', description: 'Streaming — films & music', category: 'entertainment', amount: 27.98, type: 'expense' },
  { id: 't-o23', date: '2026-10-21', description: 'Concert tickets — school band', category: 'entertainment', amount: 58, type: 'expense' },
  { id: 't-o24', date: '2026-10-05', description: 'Pharmacy — vitamins', category: 'health', amount: 31.4, type: 'expense' },
  { id: 't-o25', date: '2026-10-13', description: 'Dentist — Jonas check-up', category: 'health', amount: 92, type: 'expense' },
  { id: 't-o26', date: '2026-10-20', description: 'Gym — family membership', category: 'health', amount: 49, type: 'expense' },
  { id: 't-o27', date: '2026-10-06', description: 'School lunches — October', category: 'kids', amount: 96, type: 'expense' },
  { id: 't-o28', date: '2026-10-18', description: 'Theo — football kit', category: 'kids', amount: 64.5, type: 'expense' },
  { id: 't-o29', date: '2026-10-25', description: 'Wren — storybooks', category: 'kids', amount: 27.9, type: 'expense' },
  { id: 't-o30', date: '2026-10-11', description: 'Dog food & treats', category: 'pets', amount: 38.6, type: 'expense' },
  { id: 't-o31', date: '2026-10-24', description: 'Transfer to emergency fund', category: 'savings', amount: 1200, type: 'expense' },
  { id: 't-o32', date: '2026-10-27', description: 'Library fines & printing', category: 'other', amount: 18.4, type: 'expense' },
];

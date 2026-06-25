import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const stores = [
  {
    name: "Takealot",
    slug: "takealot",
    baseUrl: "https://www.takealot.com",
    logoUrl: "https://ui.takealot.com/static/images/takealot-logo.svg",
  },
  {
    name: "Makro",
    slug: "makro",
    baseUrl: "https://www.makro.co.za",
    logoUrl: null,
  },
  {
    name: "Amazon.co.za",
    slug: "amazon",
    baseUrl: "https://www.amazon.co.za",
    logoUrl: null,
  },
  {
    name: "Woolworths",
    slug: "woolworths",
    baseUrl: "https://www.woolworths.co.za",
    logoUrl: null,
  },
  {
    name: "Incredible Connection",
    slug: "incredible-connection",
    baseUrl: "https://www.incredible.co.za",
    logoUrl: null,
  },
  {
    name: "Loot",
    slug: "loot",
    baseUrl: "https://www.loot.co.za",
    logoUrl: null,
  },
  {
    name: "Game",
    slug: "game",
    baseUrl: "https://www.game.co.za",
    logoUrl: null,
  },
  {
    name: "Checkers",
    slug: "checkers",
    baseUrl: "https://www.checkers.co.za",
    logoUrl: null,
  },
  {
    name: "Bob Shop",
    slug: "bobshop",
    baseUrl: "https://www.bobshop.co.za",
    logoUrl: null,
  },
  {
    name: "Evetech",
    slug: "evetech",
    baseUrl: "https://www.evetech.co.za",
    logoUrl: null,
  },
  {
    name: "Superbalist",
    slug: "superbalist",
    baseUrl: "https://www.superbalist.com",
    logoUrl: null,
  },
  {
    name: "Bash",
    slug: "bash",
    baseUrl: "https://www.bash.com",
    logoUrl: null,
  },
];

async function main() {
  for (const store of stores) {
    await prisma.store.upsert({
      where: { slug: store.slug },
      update: { name: store.name, baseUrl: store.baseUrl, logoUrl: store.logoUrl },
      create: store,
    });
  }
  console.log(`Seeded ${stores.length} stores`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

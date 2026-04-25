import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const envPath = path.join(rootDir, ".env.local");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  return Object.fromEntries(
    fs
      .readFileSync(filePath, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => {
        const separatorIndex = line.indexOf("=");
        if (separatorIndex === -1) {
          return [line, ""];
        }

        return [
          line.slice(0, separatorIndex),
          line.slice(separatorIndex + 1).replace(/^["']|["']$/g, "")
        ];
      })
  );
}

const fileEnv = loadEnvFile(envPath);
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || fileEnv.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || fileEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const ownerEmail = process.env.SEED_OWNER_EMAIL || "owner@venuemate.pk";
const ownerPassword = process.env.SEED_OWNER_PASSWORD;
const venueQuery = process.env.SEED_VENUE_QUERY || "SHN";

const seedPackageNames = [
  "Royal Barat Grandeur",
  "Mehndi Garden Luxe",
  "Walima Modern Elegance"
];

const seedItemNames = [
  "Royal Couple Stage",
  "Floral Aisle Walkway",
  "Statement Entrance Arch",
  "Premium Portrait Backdrop",
  "Colorful Mehndi Stage",
  "Dholki Corner",
  "Marigold Entrance",
  "Floor Seating Lounge",
  "Minimalist Reception Stage",
  "White Floral Runners",
  "Ambient Warm Lighting",
  "Reception Backdrop"
];

const seedAddonNames = [
  "Extended Floral Canopy",
  "Cold Spark Entry Moment",
  "VIP Sofa Upgrade",
  "Mehndi Photo Booth",
  "Live Floral Jhoola",
  "Extra Fairy Lights",
  "LED Wall Upgrade",
  "Premium Centerpiece Set",
  "Welcome Signage"
];

const packages = [
  {
    name: "Royal Barat Grandeur",
    themeType: "Barat",
    eventType: "Wedding",
    price: 325000,
    coverImageUrl: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=80",
    shortDescription: "Regal Barat decor with floral aisle, entrance arch, and premium stage.",
    description: "A formal Barat setting with a premium stage, layered floral aisle, statement entrance arch, and portrait-ready backdrop.",
    galleryImages: [
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1200&q=80"
    ],
    items: [
      ["Royal Couple Stage", "Stage Decor", "Layered stage with gold accents, sofa seating, and floral framing.", "Included in base package"],
      ["Floral Aisle Walkway", "Floral Decor", "Premium aisle runner with dense side florals and candle-style accents.", "Included in base package"],
      ["Statement Entrance Arch", "Entrance Decor", "Grand floral welcome arch for guest arrival and portraits.", "Included in base package"],
      ["Premium Portrait Backdrop", "Backdrop/Photo Booth", "Coordinated backdrop wall for couple portraits and family photos.", "Included in base package"]
    ],
    addons: [
      ["Extended Floral Canopy", "Floral", "Adds overhead floral coverage for a more immersive entry or stage zone.", 65000],
      ["Cold Spark Entry Moment", "Lighting", "Cold spark machines for couple entrance coordination.", 45000],
      ["VIP Sofa Upgrade", "Seating", "Premium sofa set with side tables for the couple and immediate family.", 35000]
    ],
    options: [
      {
        name: "Color Palette",
        type: "select",
        required: true,
        values: [
          ["Ivory and Gold", 0],
          ["Maroon and Antique Gold", 18000],
          ["Blush and Champagne", 12000]
        ]
      },
      { name: "Couple Initials", type: "text", required: false, values: [] }
    ]
  },
  {
    name: "Mehndi Garden Luxe",
    themeType: "Mehndi",
    eventType: "Mehndi",
    price: 245000,
    coverImageUrl: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1400&q=80",
    shortDescription: "Vibrant Mehndi decor with marigold accents, dholki corner, and festive seating.",
    description: "A colorful Mehndi environment with festive stage styling, dholki corner, marigold entrance, and comfortable floor seating.",
    galleryImages: [
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80"
    ],
    items: [
      ["Colorful Mehndi Stage", "Stage Decor", "Bright stage with traditional fabric, florals, and seating.", "Included in base package"],
      ["Dholki Corner", "Seating/Table Decor", "Styled floor seating corner for family dholki moments.", "Included in base package"],
      ["Marigold Entrance", "Entrance Decor", "Yellow-orange floral entrance with festive drapes.", "Included in base package"],
      ["Floor Seating Lounge", "Seating/Table Decor", "Low seating setup with cushions and accent tables.", "Included in base package"]
    ],
    addons: [
      ["Mehndi Photo Booth", "Photo Booth", "Dedicated photo corner with props and floral frame.", 30000],
      ["Live Floral Jhoola", "Stage Upgrade", "Decorative swing setup for bride entry and portraits.", 55000],
      ["Extra Fairy Lights", "Lighting", "Additional warm lighting for garden-style ambience.", 22000]
    ],
    options: [
      {
        name: "Theme Colors",
        type: "select",
        required: true,
        values: [
          ["Yellow, Green, and Orange", 0],
          ["Fuchsia, Orange, and Gold", 10000],
          ["Emerald, Mustard, and Pink", 15000]
        ]
      },
      { name: "Signage Text", type: "text", required: false, values: [] }
    ]
  },
  {
    name: "Walima Modern Elegance",
    themeType: "Walima",
    eventType: "Walima",
    price: 285000,
    coverImageUrl: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1400&q=80",
    shortDescription: "Modern Walima decor with white florals, ambient lights, and reception backdrop.",
    description: "A polished Walima setup with minimalist stage styling, white floral runners, ambient lighting, and reception backdrop.",
    galleryImages: [
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80"
    ],
    items: [
      ["Minimalist Reception Stage", "Stage Decor", "Clean white stage with modern lines and soft floral details.", "Included in base package"],
      ["White Floral Runners", "Floral Decor", "Elegant table and aisle floral runners in white tones.", "Included in base package"],
      ["Ambient Warm Lighting", "Lighting Decor", "Soft warm lighting for a refined dinner atmosphere.", "Included in base package"],
      ["Reception Backdrop", "Backdrop/Photo Booth", "Neutral backdrop designed for couple and family portraits.", "Included in base package"]
    ],
    addons: [
      ["LED Wall Upgrade", "Lighting", "Large LED screen for couple visuals and event branding.", 80000],
      ["Premium Centerpiece Set", "Floral", "Upgraded guest table centerpieces with premium florals.", 42000],
      ["Welcome Signage", "Signage", "Personalized welcome board at reception entrance.", 18000]
    ],
    options: [
      {
        name: "Floral Tone",
        type: "select",
        required: true,
        values: [
          ["White and Green", 0],
          ["White and Blush", 12000],
          ["White and Champagne", 16000]
        ]
      },
      { name: "Backdrop Wording", type: "text", required: false, values: [] }
    ]
  }
];

function assertConfig() {
  const missing = [];
  if (!supabaseUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!anonKey) missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!ownerPassword) missing.push("SEED_OWNER_PASSWORD");

  if (missing.length > 0) {
    throw new Error(`Missing required env: ${missing.join(", ")}`);
  }
}

async function request(pathname, options = {}) {
  const url = new URL(pathname, supabaseUrl);
  if (options.query) {
    for (const [key, value] of Object.entries(options.query)) {
      url.searchParams.append(key, value);
    }
  }

  const response = await fetch(url, {
    method: options.method || "GET",
    headers: {
      apikey: anonKey,
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.body ? { "Content-Type": "application/json", Prefer: "return=representation" } : {}),
      ...(options.prefer ? { Prefer: options.prefer } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const text = await response.text();
  const json = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = json?.message || json?.msg || text || response.statusText;
    throw new Error(`${options.method || "GET"} ${url.pathname} failed: ${message}`);
  }

  return json;
}

async function signIn() {
  const response = await request("/auth/v1/token", {
    method: "POST",
    query: { grant_type: "password" },
    body: { email: ownerEmail, password: ownerPassword }
  });

  return response;
}

async function assertStructuredTables(token) {
  const tables = [
    "decor_items",
    "decor_package_items",
    "decor_addons",
    "decor_package_addons",
    "decor_customization_options",
    "decor_customization_values"
  ];

  for (const table of tables) {
    await request(`/rest/v1/${table}`, {
      token,
      query: { select: "id", limit: "1" }
    });
  }
}

async function deleteByName(table, token, venueId, name) {
  await request(`/rest/v1/${table}`, {
    method: "DELETE",
    token,
    prefer: "return=minimal",
    query: {
      venue_id: `eq.${venueId}`,
      name: `eq.${name}`
    }
  });
}

async function insertOne(table, token, body) {
  const rows = await request(`/rest/v1/${table}`, {
    method: "POST",
    token,
    body
  });

  return rows[0];
}

async function seedPackage(token, venueId, decorPackage) {
  const packageRow = await insertOne("decor_packages", token, {
    venue_id: venueId,
    name: decorPackage.name,
    description: decorPackage.description,
    price: decorPackage.price,
    image_url: decorPackage.coverImageUrl,
    theme_type: decorPackage.themeType,
    suitable_event_type: decorPackage.eventType,
    base_price: decorPackage.price,
    cover_image_url: decorPackage.coverImageUrl,
    short_description: decorPackage.shortDescription,
    status: "active",
    gallery_images: decorPackage.galleryImages
  });

  for (const [displayOrder, item] of decorPackage.items.entries()) {
    const itemRow = await insertOne("decor_items", token, {
      venue_id: venueId,
      name: item[0],
      category: item[1],
      description: item[2],
      is_active: true
    });

    await insertOne("decor_package_items", token, {
      package_id: packageRow.id,
      item_id: itemRow.id,
      display_order: displayOrder,
      included_note: item[3]
    });
  }

  for (const [displayOrder, addon] of decorPackage.addons.entries()) {
    const addonRow = await insertOne("decor_addons", token, {
      venue_id: venueId,
      name: addon[0],
      category: addon[1],
      description: addon[2],
      extra_price: addon[3],
      is_active: true
    });

    await insertOne("decor_package_addons", token, {
      package_id: packageRow.id,
      addon_id: addonRow.id,
      display_order: displayOrder
    });
  }

  for (const [displayOrder, option] of decorPackage.options.entries()) {
    const optionRow = await insertOne("decor_customization_options", token, {
      package_id: packageRow.id,
      option_name: option.name,
      option_type: option.type,
      is_required: option.required,
      display_order: displayOrder
    });

    for (const [valueOrder, value] of option.values.entries()) {
      await insertOne("decor_customization_values", token, {
        option_id: optionRow.id,
        value_label: value[0],
        price_delta: value[1],
        display_order: valueOrder,
        is_active: true
      });
    }
  }

  return packageRow;
}

async function getTableCount(table, token, query) {
  const rows = await request(`/rest/v1/${table}`, {
    token,
    query: { select: "id", ...query }
  });

  return rows.length;
}

async function main() {
  assertConfig();

  console.log("Signing in as owner...");
  const auth = await signIn();
  const token = auth.access_token;
  const userId = auth.user?.id;

  console.log("Checking structured decor tables...");
  await assertStructuredTables(token);

  const venues = await request("/rest/v1/venues", {
    token,
    query: {
      select: "id,name,owner_id,status",
      name: `ilike.*${venueQuery}*`,
      ...(userId ? { owner_id: `eq.${userId}` } : {})
    }
  });

  const venue = venues[0];
  if (!venue) {
    throw new Error(`No venue found for owner ${ownerEmail} matching "${venueQuery}".`);
  }

  console.log(`Seeding decor for ${venue.name} (${venue.id})...`);

  for (const name of seedPackageNames) {
    await deleteByName("decor_packages", token, venue.id, name);
  }

  for (const name of seedItemNames) {
    await deleteByName("decor_items", token, venue.id, name);
  }

  for (const name of seedAddonNames) {
    await deleteByName("decor_addons", token, venue.id, name);
  }

  const createdPackages = [];
  for (const decorPackage of packages) {
    createdPackages.push(await seedPackage(token, venue.id, decorPackage));
  }

  const packageIds = createdPackages.map((row) => row.id);
  const packageFilter = `in.(${packageIds.join(",")})`;

  const itemLinkCount = await getTableCount("decor_package_items", token, { package_id: packageFilter });
  const addonLinkCount = await getTableCount("decor_package_addons", token, { package_id: packageFilter });
  const optionCount = await getTableCount("decor_customization_options", token, { package_id: packageFilter });

  console.log("Seed complete.");
  console.log(`Packages: ${createdPackages.length}`);
  console.log(`Included items: ${itemLinkCount}`);
  console.log(`Add-ons: ${addonLinkCount}`);
  console.log(`Customization options: ${optionCount}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

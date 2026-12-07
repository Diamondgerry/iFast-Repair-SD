import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Lock, LogOut, Plus, RefreshCw, Trash2, Pencil, ImagePlus, X } from "lucide-react";
import { Bolt } from "@/components/Logo";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function formatApiErrorDetail(detail) {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e))).filter(Boolean).join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}

const money = (v) => `$${((v || 0) / 100).toFixed(2)}`;
const dt = (v) =>
  v ? new Date(v).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";

// Cascading Category -> Brand -> Model -> Official Factory Colors (2014 - 2026)
const DEVICE_CATALOG = {
  Phones: {
    APPLE: {
      "iPhone 18 Pro Max": ["Black Titanium", "White Titanium", "Natural Titanium", "Desert Titanium"],
      "iPhone 18 Pro": ["Black Titanium", "White Titanium", "Natural Titanium", "Desert Titanium"],
      "iPhone 18 Plus": ["Black", "White", "Pink", "Teal", "Ultramarine"],
      "iPhone 18": ["Black", "White", "Pink", "Teal", "Ultramarine"],
      "iPhone 17 Pro Max": ["Black Titanium", "White Titanium", "Natural Titanium", "Sky Blue Titanium"],
      "iPhone 17 Pro": ["Black Titanium", "White Titanium", "Natural Titanium", "Sky Blue Titanium"],
      "iPhone 17 Air": ["Space Black", "Starlight", "Sky Blue", "Light Gold"],
      "iPhone 17": ["Black", "White", "Pink", "Teal", "Ultramarine"],
      "iPhone 16 Pro Max": ["Black Titanium", "White Titanium", "Natural Titanium", "Desert Titanium"],
      "iPhone 16 Pro": ["Black Titanium", "White Titanium", "Natural Titanium", "Desert Titanium"],
      "iPhone 16 Plus": ["Black", "White", "Pink", "Teal", "Ultramarine"],
      "iPhone 16": ["Black", "White", "Pink", "Teal", "Ultramarine"],
      "iPhone 16e": ["Black", "White"],
      "iPhone 15 Pro Max": ["Black Titanium", "White Titanium", "Blue Titanium", "Natural Titanium"],
      "iPhone 15 Pro": ["Black Titanium", "White Titanium", "Blue Titanium", "Natural Titanium"],
      "iPhone 15 Plus": ["Black", "Blue", "Green", "Yellow", "Pink"],
      "iPhone 15": ["Black", "Blue", "Green", "Yellow", "Pink"],
      "iPhone 14 Pro Max": ["Space Black", "Silver", "Gold", "Deep Purple"],
      "iPhone 14 Pro": ["Space Black", "Silver", "Gold", "Deep Purple"],
      "iPhone 14 Plus": ["Midnight", "Starlight", "Blue", "Purple", "Yellow", "(PRODUCT)RED"],
      "iPhone 14": ["Midnight", "Starlight", "Blue", "Purple", "Yellow", "(PRODUCT)RED"],
      "iPhone SE (3rd Gen)": ["Midnight", "Starlight", "(PRODUCT)RED"],
      "iPhone 13 Pro Max": ["Graphite", "Gold", "Silver", "Sierra Blue", "Alpine Green"],
      "iPhone 13 Pro": ["Graphite", "Gold", "Silver", "Sierra Blue", "Alpine Green"],
      "iPhone 13": ["Midnight", "Starlight", "Blue", "Pink", "Green", "(PRODUCT)RED"],
      "iPhone 13 mini": ["Midnight", "Starlight", "Blue", "Pink", "Green", "(PRODUCT)RED"],
      "iPhone 12 Pro Max": ["Graphite", "Silver", "Gold", "Pacific Blue"],
      "iPhone 12 Pro": ["Graphite", "Silver", "Gold", "Pacific Blue"],
      "iPhone 12": ["Black", "White", "Blue", "Green", "Purple", "(PRODUCT)RED"],
      "iPhone 12 mini": ["Black", "White", "Blue", "Green", "Purple", "(PRODUCT)RED"],
      "iPhone SE (2nd Gen)": ["Black", "White", "(PRODUCT)RED"],
      "iPhone 11 Pro Max": ["Space Gray", "Silver", "Gold", "Midnight Green"],
      "iPhone 11 Pro": ["Space Gray", "Silver", "Gold", "Midnight Green"],
      "iPhone 11": ["Black", "White", "Purple", "Yellow", "Green", "(PRODUCT)RED"],
      "iPhone XS Max": ["Space Gray", "Silver", "Gold"],
      "iPhone XS": ["Space Gray", "Silver", "Gold"],
      "iPhone XR": ["Black", "White", "Blue", "Yellow", "Coral", "(PRODUCT)RED"],
      "iPhone X": ["Space Gray", "Silver"],
      "iPhone 8 Plus": ["Space Gray", "Silver", "Gold", "(PRODUCT)RED"],
      "iPhone 8": ["Space Gray", "Silver", "Gold", "(PRODUCT)RED"],
      "iPhone 7 Plus": ["Jet Black", "Black", "Silver", "Gold", "Rose Gold", "(PRODUCT)RED"],
      "iPhone 7": ["Jet Black", "Black", "Silver", "Gold", "Rose Gold", "(PRODUCT)RED"],
      "iPhone SE (1st Gen)": ["Space Gray", "Silver", "Gold", "Rose Gold"],
      "iPhone 6s Plus": ["Space Gray", "Silver", "Gold", "Rose Gold"],
      "iPhone 6s": ["Space Gray", "Silver", "Gold", "Rose Gold"],
      "iPhone 6 Plus": ["Space Gray", "Silver", "Gold"],
      "iPhone 6": ["Space Gray", "Silver", "Gold"],
    },
    SAMSUNG: {
      "Galaxy S26 Ultra": ["Titanium Black", "Titanium Gray", "Titanium Silverblue", "Titanium Whitesilver"],
      "Galaxy S26+": ["Navy", "Icy Blue", "Mint", "Silver Shadow"],
      "Galaxy S26": ["Navy", "Icy Blue", "Mint", "Silver Shadow"],
      "Galaxy S25 Ultra": ["Titanium Silverblue", "Titanium Black", "Titanium Whitesilver", "Titanium Gray", "Titanium Jadegreen", "Titanium Jetblack", "Titanium Pinkgold"],
      "Galaxy S25+": ["Navy", "Icy Blue", "Mint", "Silver Shadow", "Blueblack", "Coralred", "Pinkgold"],
      "Galaxy S25": ["Navy", "Icy Blue", "Mint", "Silver Shadow", "Blueblack", "Coralred", "Pinkgold"],
      "Galaxy S24 Ultra": ["Titanium Black", "Titanium Gray", "Titanium Violet", "Titanium Yellow", "Titanium Blue", "Titanium Green", "Titanium Orange"],
      "Galaxy S24+": ["Onyx Black", "Marble Gray", "Cobalt Violet", "Amber Yellow", "Jade Green", "Sapphire Blue", "Sandstone Orange"],
      "Galaxy S24": ["Onyx Black", "Marble Gray", "Cobalt Violet", "Amber Yellow", "Jade Green", "Sapphire Blue", "Sandstone Orange"],
      "Galaxy S24 FE": ["Blue", "Graphite", "Gray", "Mint", "Yellow"],
      "Galaxy S23 Ultra": ["Phantom Black", "Cream", "Green", "Lavender", "Graphite", "Sky Blue", "Lime", "Red"],
      "Galaxy S23+": ["Phantom Black", "Cream", "Green", "Lavender", "Graphite", "Lime"],
      "Galaxy S23": ["Phantom Black", "Cream", "Green", "Lavender", "Graphite", "Lime"],
      "Galaxy S23 FE": ["Mint", "Cream", "Graphite", "Purple", "Indigo", "Tangerine"],
      "Galaxy S22 Ultra": ["Phantom Black", "Phantom White", "Burgundy", "Green", "Graphite", "Sky Blue", "Red"],
      "Galaxy S22+": ["Phantom Black", "Phantom White", "Green", "Pink Gold", "Graphite", "Cream", "Violet", "Sky Blue"],
      "Galaxy S22": ["Phantom Black", "Phantom White", "Green", "Pink Gold", "Graphite", "Cream", "Violet", "Sky Blue"],
      "Galaxy S21 Ultra": ["Phantom Black", "Phantom Silver", "Phantom Titanium", "Phantom Navy", "Phantom Brown"],
      "Galaxy S21+": ["Phantom Black", "Phantom Silver", "Phantom Violet", "Phantom Pink", "Phantom Gold", "Phantom Red"],
      "Galaxy S21": ["Phantom Gray", "Phantom White", "Phantom Violet", "Phantom Pink"],
      "Galaxy S21 FE": ["Olive", "Lavender", "White", "Graphite"],
      "Galaxy S20 Ultra": ["Cosmic Gray", "Cosmic Black", "Cloud White"],
      "Galaxy S20+": ["Cosmic Gray", "Cosmic Black", "Cloud Blue", "Cloud White", "Aura Red"],
      "Galaxy S20": ["Cosmic Gray", "Cloud Blue", "Cloud Pink", "Cloud White"],
      "Galaxy S20 FE": ["Cloud Navy", "Cloud Lavender", "Cloud Mint", "Cloud Red", "Cloud White", "Cloud Orange"],
      "Galaxy S10+": ["Prism White", "Prism Black", "Prism Green", "Prism Blue", "Ceramic Black", "Ceramic White"],
      "Galaxy S10": ["Prism White", "Prism Black", "Prism Green", "Prism Blue", "Canary Yellow", "Flamingo Pink"],
      "Galaxy S10e": ["Prism White", "Prism Black", "Prism Green", "Prism Blue", "Canary Yellow", "Flamingo Pink"],
      "Galaxy S9+": ["Midnight Black", "Coral Blue", "Titanium Gray", "Lilac Purple", "Sunrise Gold"],
      "Galaxy S9": ["Midnight Black", "Coral Blue", "Titanium Gray", "Lilac Purple", "Sunrise Gold"],
      "Galaxy S8+": ["Midnight Black", "Orchid Gray", "Arctic Silver", "Coral Blue", "Maple Gold"],
      "Galaxy S8": ["Midnight Black", "Orchid Gray", "Arctic Silver", "Coral Blue", "Maple Gold"],
      "Galaxy Note 20 Ultra": ["Mystic Bronze", "Mystic Black", "Mystic White"],
      "Galaxy Note 20": ["Mystic Bronze", "Mystic Green", "Mystic Gray"],
      "Galaxy Note 10+": ["Aura Glow", "Aura White", "Aura Black", "Aura Blue"],
      "Galaxy Note 10": ["Aura Glow", "Aura White", "Aura Black", "Aura Pink", "Aura Red"],
      "Galaxy Note 9": ["Ocean Blue", "Midnight Black", "Lavender Purple", "Metallic Copper"],
      "Galaxy Note 8": ["Midnight Black", "Maple Gold", "Orchid Gray", "Deepsea Blue"],
      "Galaxy Z Fold 7": ["Silver Shadow", "Navy", "Phantom Black", "Crafted Black"],
      "Galaxy Z Flip 7": ["Silver Shadow", "Mint", "Blue", "Yellow", "Peach"],
      "Galaxy Z Fold 6": ["Silver Shadow", "Pink", "Navy", "Crafted Black", "White"],
      "Galaxy Z Flip 6": ["Silver Shadow", "Yellow", "Blue", "Mint", "Crafted Black", "White", "Peach"],
      "Galaxy Z Fold 5": ["Icy Blue", "Phantom Black", "Cream", "Gray", "Blue"],
      "Galaxy Z Flip 5": ["Mint", "Graphite", "Cream", "Lavender", "Gray", "Blue", "Green", "Yellow"],
      "Galaxy Z Fold 4": ["Graygreen", "Phantom Black", "Beige", "Burgundy"],
      "Galaxy Z Flip 4": ["Bora Purple", "Graphite", "Pink Gold", "Blue"],
      "Galaxy Z Fold 3": ["Phantom Black", "Phantom Green", "Phantom Silver"],
      "Galaxy Z Flip 3": ["Cream", "Green", "Lavender", "Phantom Black", "Gray", "White", "Pink"],
      "Galaxy A55 5G": ["Awesome Iceblue", "Awesome Lilac", "Awesome Lemon", "Awesome Navy"],
      "Galaxy A54 5G": ["Awesome Lime", "Awesome Graphite", "Awesome Violet", "Awesome White"],
      "Galaxy A53 5G": ["Awesome Black", "Awesome White", "Awesome Blue", "Awesome Peach"],
      "Galaxy A35 5G": ["Awesome Iceblue", "Awesome Lilac", "Awesome Lemon", "Awesome Navy"],
      "Galaxy A25 5G": ["Blue Black", "Blue", "Light Blue", "Yellow"],
      "Galaxy A16 5G": ["Blue Black", "Light Gray", "Gold", "Light Green"],
      "Galaxy A15 5G": ["Brave Black", "Optimistic Blue", "Magical Blue", "Personality Yellow"],
      "Galaxy A14 5G": ["Black", "Light Green", "Dark Red", "Silver"],
      "Galaxy A13 5G": ["Black", "Blue", "White", "Peach"],
    },
    GOOGLE: {
      "Pixel 10 Pro XL": ["Obsidian", "Porcelain", "Hazel", "Rose Quartz"],
      "Pixel 10 Pro": ["Obsidian", "Porcelain", "Hazel", "Rose Quartz"],
      "Pixel 10": ["Obsidian", "Porcelain", "Wintergreen", "Peony"],
      "Pixel 9 Pro Fold": ["Obsidian", "Porcelain"],
      "Pixel 9 Pro XL": ["Obsidian", "Porcelain", "Hazel", "Rose Quartz"],
      "Pixel 9 Pro": ["Obsidian", "Porcelain", "Hazel", "Rose Quartz"],
      "Pixel 9": ["Obsidian", "Porcelain", "Wintergreen", "Peony"],
      "Pixel 9a": ["Obsidian", "Porcelain", "Iris", "Peony"],
      "Pixel 8 Pro": ["Obsidian", "Porcelain", "Bay", "Mint"],
      "Pixel 8": ["Obsidian", "Hazel", "Rose", "Mint"],
      "Pixel 8a": ["Obsidian", "Porcelain", "Bay", "Aloe"],
      "Pixel Fold": ["Obsidian", "Porcelain"],
      "Pixel 7 Pro": ["Obsidian", "Snow", "Hazel"],
      "Pixel 7": ["Obsidian", "Snow", "Lemongrass"],
      "Pixel 7a": ["Charcoal", "Snow", "Sea", "Coral"],
      "Pixel 6 Pro": ["Stormy Black", "Cloudy White", "Sorta Sunny"],
      "Pixel 6": ["Stormy Black", "Kinda Coral", "Sorta Seafoam"],
      "Pixel 6a": ["Charcoal", "Chalk", "Sage"],
      "Pixel 5": ["Just Black", "Sorta Sage"],
      "Pixel 4a (5G)": ["Just Black", "Clearly White"],
      "Pixel 4 XL": ["Clearly White", "Just Black", "Oh So Orange"],
      "Pixel 3a XL": ["Just Black", "Clearly White", "Purple-ish"],
    },
    MOTOROLA: {
      "Razr+ (2024 / 2025)": ["Midnight Blue", "Spring Green", "Peach Fuzz", "Hot Pink", "Mocha Mousse"],
      "Razr (2024 / 2025)": ["Koala Grey", "Beach Sand", "Spritz Orange"],
      "Edge+ (2023 / 2024)": ["Interstellar Black", "Midnight Blue"],
      "Moto G Stylus 5G (2024)": ["Caramel Latte", "Scarlet Wave"],
      "Moto G Stylus 5G (2023)": ["Cosmic Black", "Rose Champagne"],
      "Moto G Power 5G (2024)": ["Midnight Blue", "Pale Lilac"],
      "Moto G Play (2024)": ["Sapphire Blue"],
    },
    ONEPLUS: {
      "OnePlus 13": ["Midnight Ocean", "Black Eclipse", "Arctic Dawn"],
      "OnePlus 13R": ["Nebula Noir", "Astral Trail"],
      "OnePlus Open": ["Voyager Black", "Emerald Dusk", "Crimson Shadow"],
      "OnePlus 12": ["Silky Black", "Flowy Emerald", "Glacial White"],
      "OnePlus 12R": ["Cool Blue", "Iron Gray", "Sunset Dune"],
      "OnePlus 11 5G": ["Titan Black", "Eternal Green"],
      "OnePlus 10 Pro": ["Volcanic Black", "Emerald Forest"],
      "OnePlus 9 Pro": ["Morning Mist", "Pine Green", "Stellar Black"],
      "OnePlus Nord N30 5G": ["Chromatic Gray", "Pastel Lime"],
    },
    TCL: {
      "TCL 50 XL 5G": ["Space Gray"],
      "TCL 50 XE 5G": ["Midnight Blue"],
      "TCL 40 XL": ["Dark Gray"],
      "TCL Stylus 5G": ["Lunar Black"],
    },
  REVVL: {
    "REVVL 8": ["Icy Silver"],
    "REVVL 7 Pro": ["Azurite Blue"],
    "REVVL 7": ["Artic Gray"],
    "REVVL 6X Pro 5G": ["Moonlit Ocean"],
    "REVVL 6X 5G": ["Lunar Gray"],
    "REVVL 6 Pro 5G": ["Dark Shadow"],
    "REVVL 6 5G": ["China Blue"],
  },
},

  Tablets: {
    APPLE: {
      "iPad Pro 13-inch (M4)": ["Space Black", "Silver"],
      "iPad Pro 11-inch (M4)": ["Space Black", "Silver"],
      "iPad Pro 12.9-inch (3rd–6th Gen)": ["Space Gray", "Silver"],
      "iPad Pro 11-inch (1st–4th Gen)": ["Space Gray", "Silver"],
      "iPad Air 13-inch (M2/M3)": ["Space Gray", "Starlight", "Purple", "Blue"],
      "iPad Air 11-inch (M2/M3)": ["Space Gray", "Starlight", "Purple", "Blue"],
      "iPad Air (4th Gen)": ["Space Gray", "Silver", "Rose Gold", "Green", "Sky Blue", "Starlight", "Purple", "Pink"],
      "iPad Air (5th Gen)": ["Space Gray", "Silver", "Rose Gold", "Green", "Sky Blue", "Starlight", "Purple", "Pink"],
      "iPad (10th Gen)": ["Silver", "Blue", "Pink", "Yellow"],
      "iPad (7th Gen)": ["Space Gray", "Silver", "Gold"],
      "iPad (8th gen)": ["Space Gray", "Silver", "Gold"],
      "iPad (9th Gen)": ["Space Gray", "Silver", "Gold"],
      "iPad mini (A17 Pro / 6th Gen)": ["Space Gray", "Starlight", "Purple", "Blue", "Pink"],
    },
    SAMSUNG: {
      "Galaxy Tab S10 Ultra": ["Moonstone Gray", "Platinum Silver"],
      "Galaxy Tab S10+": ["Moonstone Gray", "Platinum Silver"],
      "Galaxy Tab S9 Ultra": ["Graphite", "Beige"],
      "Galaxy Tab S9+": ["Graphite", "Beige"],
      "Galaxy Tab S9": ["Graphite", "Beige"],
      "Galaxy Tab S9 FE+": ["Gray", "Silver", "Lavender", "Mint"],
      "Galaxy Tab S9 FE": ["Gray", "Silver", "Lavender", "Mint"],
      "Galaxy Tab S8 Ultra": ["Graphite"],
      "Galaxy Tab S8+": ["Graphite", "Silver", "Pink Gold"],
      "Galaxy Tab S8": ["Graphite", "Silver", "Pink Gold"],
      'Galaxy Tab S7 FE': ['Mystic Black', 'Mystic Silver', 'Mystic Green', 'Mystic Pink'],
      'Galaxy Tab S7': ['Mystic Black', 'Mystic Bronze', 'Mystic Silver', 'Mystic Navy'],
      "Galaxy Tab A9+": ["Graphite", "Silver", "Navy"],
      "Galaxy Tab A8": ["Gray", "Silver", "Pink Gold"],
    },
    GOOGLE: {
      "Pixel Tablet": ["Porcelain", "Hazel", "Rose"],
    },
    MICROSOFT: {
      "Surface Pro 11": ["Platinum", "Black", "Sapphire", "Dune"],
      "Surface Pro 9": ["Platinum", "Graphite", "Sapphire", "Forest"],
      "Surface Go 4": ["Platinum"],
    },
    TCL: {
      "TCL TAB 10 5G": ["Midnight Blue"],
      "TCL NXTPAPER 11": ["Dark Gray", "Digital Lavender"],
    },
  },

  Smartwatches: {
    APPLE: {
      "Apple Watch Ultra 2": ["Natural Titanium", "Black Titanium"],
      "Apple Watch Ultra": ["Natural Titanium"],
      "Apple Watch Series 10": ["Jet Black", "Rose Gold", "Silver", "Slate Titanium", "Gold Titanium", "Natural Titanium"],
      "Apple Watch Series 9": ["Midnight", "Starlight", "Silver", "Pink", "(PRODUCT)RED", "Graphite", "Gold"],
      "Apple Watch Series 8": ["Midnight", "Starlight", "Silver", "(PRODUCT)RED", "Graphite", "Gold"],
      "Apple Watch Series 7": ["Midnight", "Starlight", "Green", "Blue", "(PRODUCT)RED", "Graphite", "Silver", "Gold"],
      "Apple Watch Series 6": ["Space Gray", "Silver", "Gold", "Blue", "(PRODUCT)RED", "Graphite"],
      "Apple Watch SE (2nd Gen)": ["Midnight", "Starlight", "Silver"],
      "Apple Watch SE (1st Gen)": ["Space Gray", "Silver", "Gold"],
    },
    SAMSUNG: {
      "Galaxy Watch Ultra": ["Titanium Gray", "Titanium White", "Titanium Silver"],
      "Galaxy Watch 7": ["Green", "Silver", "Cream"],
      "Galaxy Watch 6 Classic": ["Black", "Silver"],
      "Galaxy Watch 6": ["Graphite", "Silver", "Gold"],
      "Galaxy Watch 5 Pro": ["Black Titanium", "Gray Titanium"],
      "Galaxy Watch 5": ["Graphite", "Silver", "Sapphire", "Pink Gold"],
      "Galaxy Watch 4 Classic": ["Black", "Silver"],
      "Galaxy Watch 4": ["Black", "Silver", "Green", "Pink Gold"],
    },
    GOOGLE: {
      "Pixel Watch 3": ["Matte Black", "Polished Silver", "Champagne Gold", "Matte Hazel"],
      "Pixel Watch 2": ["Matte Black", "Polished Silver", "Champagne Gold"],
      "Pixel Watch": ["Matte Black", "Polished Silver", "Champagne Gold"],
    },
  },

  Laptops: {
    APPLE: {
      "MacBook Pro 16-inch (M4 Pro / M4 Max)": ["Space Black", "Silver"],
      "MacBook Pro 14-inch (M4 / M4 Pro / M4 Max)": ["Space Black", "Silver"],
      "MacBook Pro 16-inch (M3 Pro / M3 Max)": ["Space Black", "Silver"],
      "MacBook Pro 14-inch (M3 / M3 Pro / M3 Max)": ["Space Black", "Silver", "Space Gray"],
      "MacBook Pro 16-inch (M1 / M2 Pro & Max)": ["Space Gray", "Silver"],
      "MacBook Pro 14-inch (M1 / M2 Pro & Max)": ["Space Gray", "Silver"],
      "MacBook Pro 13-inch (M1 / M2 / Intel)": ["Space Gray", "Silver"],
      "Macboook Pro 13.3 inch A1989": ['Space Gray','Silver'],
      "MacBook Air 15-inch (M4)": ["Sky Blue", "Midnight", "Starlight", "Silver"],
      "MacBook Air 13-inch (M4)": ["Sky Blue", "Midnight", "Starlight", "Silver"],
      "MacBook Air 15-inch (M2 / M3)": ["Midnight", "Starlight", "Space Gray", "Silver"],
      "MacBook Air 13-inch (M2 / M3)": ["Midnight", "Starlight", "Space Gray", "Silver"],
      "MacBook Air 13-inch (M1 / Intel)": ["Space Gray", "Silver", "Gold"],
    },
    SAMSUNG: {
      "Galaxy Book5 Pro 360": ["Gray", "Silver"],
      "Galaxy Book4 Ultra": ["Moonstone Gray"],
      "Galaxy Book4 Pro 360": ["Moonstone Gray", "Platinum Silver"],
      "Galaxy Book4 Pro": ["Moonstone Gray", "Platinum Silver"],
      "Galaxy Book3 Pro 360": ["Graphite", "Beige"],
      "Galaxy Book3 360": ["Graphite", "Silver"],
    },
    DELL: {
      "XPS 16 (9640)": ["Platinum", "Graphite"],
      "XPS 14 (9440)": ["Platinum", "Graphite"],
      "XPS 13 (9340 / 9345)": ["Platinum", "Graphite"],
      "XPS 15 (9530 / 9520)": ["Platinum Silver", "Frost White"],
      "XPS 13 Plus (9320)": ["Platinum", "Graphite"],
      "Inspiron 16 Plus": ["Ice Blue", "Dark Green"],
      "Inspiron 15": ["Carbon Black", "Platinum Silver"],
      "Latitude 7440 / 7450": ["Aluminum Titan Gray"],
      "XPS 13 9360" : ['Platinum Silver', 'Rose Gold'],
    },
    HP: {
      "Spectre x360 16": ["Nightfall Black", "Slate Blue"],
      "Spectre x360 14": ["Nightfall Black", "Slate Blue", "Natural Silver"],
      "Envy x360 15 / 16": ["Natural Silver", "Nightfall Black", "Glacier Silver"],
      "OmniBook Ultra Flip 14": ["Eclipse Gray", "Atmospheric Blue"],
      "Pavilion 15": ["Natural Silver", "Warm Gold", "Fog Blue"],
      "EliteBook 840 G10 / G11": ["Silver"],
      "Envy x360 13 2021": ['Natural Silver', 'Pale Gold'],
      "EliteBook x360 2018": ['Silver'],
    },
    LENOVO: {
      "ThinkPad X1 Carbon (Gen 11 / Gen 12)": ["Deep Black"],
      "ThinkPad T14 / T14s": ["Thunder Black", "Storm Grey"],
      "Yoga 9i 2-in-1 (14-inch)": ["Cosmic Blue", "Luna Grey", "Oatmeal"],
      "Yoga 7i 2-in-1 (14 / 16-inch)": ["Storm Grey", "Tidal Teal"],
      "Legion Pro 5i / 7i": ["Onyx Grey", "Eclipse Black"],
      "IdeaPad Slim 5": ["Cloud Grey", "Abyss Blue"],
    },
    ASUS: {
      "ROG Zephyrus G16": ["Eclipse Gray", "Platinum White"],
      "ROG Zephyrus G14": ["Eclipse Gray", "Platinum White"],
      "ROG Strix Scar 17 G732L": ['Black'],
      "Zenbook 14 OLED": ["Ponder Blue", "Foggy Silver", "Jasper Gray"],
      "Zenbook Duo (Dual Screen)": ["Inkwell Gray"],
      "Vivobook S 15 / S 16": ["Neutral Black", "Cool Silver", "Mist Blue"],
    },
    MICROSOFT: {
      "Surface Laptop 7 (13.8 / 15-inch)": ["Platinum", "Black", "Sapphire", "Dune"],
      "Surface Laptop 6": ["Platinum", "Black"],
      "Surface Laptop 5": ["Platinum", "Matte Black", "Sage", "Sandstone"],
      "Surface Laptop Studio 2": ["Platinum"],
    },
    ACER: {
      "Swift Go 14 / 16": ["Pure Silver", "Steel Gray"],
      "Predator Helios Neo 16": ["Obsidian Black"],
      "Nitro V 15": ["Obsidian Black"],
      "Aspire 5": ["Steel Gray"],
    },
  },
};

const STORAGE_OPTIONS = [
  "N/A",
  "8GB",
  "16GB",
  "32GB",
  "64GB",
  "128GB",
  "256GB",
  "512GB",
  "1TB",
  "2TB",
  "4TB",
  "8TB",
];

const CARRIER_OPTIONS = [
  "Unlocked",
  "AT&T",
  "T-Mobile",
  "Verizon",
  "Boost Mobile",
  "Cricket Wireless",
  "Metro by T-Mobile",
  "Mint Mobile",
  "Spectrum Mobile",
  "Xfinity Mobile",
  "UScellular",
  "Consumer Cellular",
  "Visible",
  "Straight Talk",
  "Total Wireless",
  "Google Fi",
  "Simple Mobile",
  "Gen Mobile",
  "Wi-Fi Only",
];

function getColorHex(colorName = "") {
  const c = colorName.toLowerCase();
  if (c.includes("white") || c.includes("starlight") || c.includes("snow") || c.includes("porcelain") || c.includes("chalk") || c.includes("frost") || c.includes("oatmeal")) return "#F5F5F7";
  if (c.includes("silver") || c.includes("gray") || c.includes("grey") || c.includes("graphite") || c.includes("natural") || c.includes("titanium") || c.includes("platinum") || c.includes("luna")) return "#8E8E93";
  if (c.includes("gold") || c.includes("desert") || c.includes("amber") || c.includes("bronze") || c.includes("sand") || c.includes("champagne") || c.includes("dune")) return "#D4AF37";
  if (c.includes("yellow") || c.includes("lemon") || c.includes("sunny")) return "#FACC15";
  if (c.includes("blue") || c.includes("navy") || c.includes("ultramarine") || c.includes("bay") || c.includes("sea") || c.includes("indigo") || c.includes("sapphire") || c.includes("ponder") || c.includes("abyss")) return "#2563EB";
  if (c.includes("teal") || c.includes("mint") || c.includes("green") || c.includes("emerald") || c.includes("olive") || c.includes("jade") || c.includes("sage") || c.includes("forest")) return "#10B981";
  if (c.includes("pink") || c.includes("rose") || c.includes("coral") || c.includes("peach") || c.includes("peony")) return "#F472B6";
  if (c.includes("purple") || c.includes("violet") || c.includes("lavender") || c.includes("lilac") || c.includes("iris") || c.includes("orchid")) return "#8B5CF6";
  if (c.includes("red") || c.includes("burgundy") || c.includes("crimson")) return "#DC2626";
  if (c.includes("orange") || c.includes("tangerine") || c.includes("copper")) return "#F97316";
  return "#2C2C2E";
}

const EMPTY_ITEM = {
  item_type: "device",
  category: "Phones",
  brand: "APPLE",
  model: "iPhone 16 Pro",
  sku: "",
  price: "",
  in_stock: true,
  color: "Black Titanium",
  color_hex: "#2C2C2E",
  grade: "A",
  grade_label: "Like New",
  storage: "256GB",
  carrier: "Unlocked",
  battery: 100,
  image: "",
};

export default function AdminPage() {
  const [user, setUser] = useState(undefined);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("payments");
  const [creds, setCreds] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [newItem, setNewItem] = useState(EMPTY_ITEM);
  const [editingItemId, setEditingItemId] = useState(null);
  const [savingItem, setSavingItem] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const { data: d } = await axios.get(`${API}/admin/data`, { withCredentials: true });
      setData(d);
      return true;
    } catch (err) {
      if (err.response?.status === 401) {
        setUser(null);
        setData(null);
      }
      return false;
    }
  }, []);

  useEffect(() => {
    axios
      .get(`${API}/auth/me`, { withCredentials: true })
      .then((r) => {
        setUser(r.data);
        loadData();
      })
      .catch(() => setUser(null));
  }, [loadData]);

  const onLogin = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { data: u } = await axios.post(`${API}/auth/login`, creds, { withCredentials: true });
      setUser(u);
      await loadData();
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
    } catch (err) {
      /* cookie already cleared */
    }
    setUser(null);
    setData(null);
  };

  const deleteReview = async (id) => {
    try {
      await axios.delete(`${API}/admin/reviews/${id}`, { withCredentials: true });
      toast.success("Review deleted.");
      await loadData();
    } catch (err) {
      toast.error("Couldn't delete the review.");
    }
  };

  const updateAppointmentStatus = async (appointment, status) => {
    try {
      await axios.patch(
        `${API}/admin/appointments/${appointment.id}/status?status=${encodeURIComponent(status)}`,
        {},
        { withCredentials: true }
      );
      toast.success(`Appointment marked ${status.replaceAll("_", " ")}.`);
      await loadData();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Couldn't update appointment status.");
    }
  };

  const deleteAppointment = async (appointment) => {
    const customer = appointment.name || "this customer";
    if (!window.confirm(`Permanently delete the ${appointment.status} appointment for ${customer}? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API}/admin/appointments/${appointment.id}`, { withCredentials: true });
      toast.success("Appointment deleted. Its time slot is now available again.");
      await loadData();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Couldn't delete the appointment.");
    }
  };

  const addInventoryItem = async (e) => {
    e.preventDefault();
    if (savingItem) return;
    setSavingItem(true);
    try {
      const payload = {
        ...newItem,
        price: parseFloat(newItem.price) || 0,
        battery: parseInt(newItem.battery, 10) || 100,
      };
      if (editingItemId) {
        await axios.put(`${API}/admin/inventory/${editingItemId}`, payload, { withCredentials: true });
        toast.success("Inventory item updated!");
      } else {
        await axios.post(`${API}/admin/inventory`, payload, { withCredentials: true });
        toast.success("Added to live inventory!");
      }
      setNewItem(EMPTY_ITEM);
      setEditingItemId(null);
      await loadData();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setSavingItem(false);
    }
  };

  const editInventoryItem = (item) => {
    setNewItem({
      ...EMPTY_ITEM,
      ...item,
      price: String(item.price ?? ""),
      battery: String(item.battery ?? 100),
      image: item.image || "",
    });
    setEditingItemId(item.id);
    setTab("inventory");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelInventoryEdit = () => {
    setNewItem(EMPTY_ITEM);
    setEditingItemId(null);
  };

  const toggleInventoryStock = async (id) => {
    try {
      await axios.patch(`${API}/admin/inventory/${id}/toggle`, {}, { withCredentials: true });
      toast.success("Stock status updated.");
      await loadData();
    } catch (err) {
      toast.error("Couldn't update stock status.");
    }
  };

  const deleteInventoryItem = async (id) => {
    try {
      await axios.delete(`${API}/admin/inventory/${id}`, { withCredentials: true });
      toast.success("Item removed from inventory.");
      await loadData();
    } catch (err) {
      toast.error("Couldn't delete item.");
    }
  };

  // Cascading Category -> Brand -> Model -> Color options
  const categoryCatalog = DEVICE_CATALOG[newItem.category] || {};
  const availableBrands = Object.keys(categoryCatalog);
  const availableModels = categoryCatalog[newItem.brand] ? Object.keys(categoryCatalog[newItem.brand]) : [];
  const availableColors = categoryCatalog[newItem.brand]?.[newItem.model] || [];

  const handleCategoryChange = (e) => {
    const selectedCategory = e.target.value;
    const catBrands = DEVICE_CATALOG[selectedCategory] || {};
    const brands = Object.keys(catBrands);
    const firstBrand = brands[0] || "OTHER";
    const models = Object.keys(catBrands[firstBrand] || {});
    const firstModel = models[0] || "";
    const colors = catBrands[firstBrand]?.[firstModel] || [];
    const firstColor = colors[0] || "";
    const defaultCarrier = selectedCategory === "Laptops" ? "Wi-Fi Only" : "Unlocked";

    setNewItem((s) => ({
      ...s,
      category: selectedCategory,
      brand: firstBrand,
      model: firstModel,
      color: firstColor,
      color_hex: getColorHex(firstColor),
      carrier: defaultCarrier,
    }));
  };

  const handleBrandChange = (e) => {
    const selectedBrand = e.target.value;
    const models = Object.keys(categoryCatalog[selectedBrand] || {});
    const firstModel = models[0] || "";
    const colors = categoryCatalog[selectedBrand]?.[firstModel] || [];
    const firstColor = colors[0] || "";

    setNewItem((s) => ({
      ...s,
      brand: selectedBrand,
      model: firstModel,
      color: firstColor,
      color_hex: getColorHex(firstColor),
    }));
  };

  const handleModelChange = (e) => {
    const selectedModel = e.target.value;
    const colors = categoryCatalog[newItem.brand]?.[selectedModel] || [];
    const firstColor = colors[0] || "";

    setNewItem((s) => ({
      ...s,
      model: selectedModel,
      color: firstColor,
      color_hex: getColorHex(firstColor),
    }));
  };

  const handleColorChange = (e) => {
    const selectedColor = e.target.value;
    setNewItem((s) => ({
      ...s,
      color: selectedColor,
      color_hex: getColorHex(selectedColor),
    }));
  };

  if (user === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-ocean pt-20" data-testid="admin-checking">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/40">Checking session…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-ocean px-5 pt-20" data-testid="admin-login-page">
        <form onSubmit={onLogin} data-testid="admin-login-form" className="w-full max-w-sm border border-white/10 bg-brand-black p-8">
          <span className="grid h-10 w-10 place-items-center bg-brand-yellow">
            <Bolt className="h-5 w-5" />
          </span>
          <h1 className="mt-6 font-display text-xl font-black uppercase tracking-tight text-white">Admin access</h1>
          <p className="mt-2 text-xs text-white/45">Private area — owner only.</p>
          <div className="mt-6">
            <label htmlFor="ad-email" className="field-label">Email</label>
            <input
              id="ad-email"
              data-testid="admin-login-email"
              className="field"
              type="email"
              value={creds.email}
              onChange={(e) => setCreds((c) => ({ ...c, email: e.target.value }))}
              placeholder="admin@email.com"
              required
            />
          </div>
          <div className="mt-4">
            <label htmlFor="ad-password" className="field-label">Password</label>
            <input
              id="ad-password"
              data-testid="admin-login-password"
              className="field"
              type="password"
              value={creds.password}
              onChange={(e) => setCreds((c) => ({ ...c, password: e.target.value }))}
              placeholder="••••••••"
              required
            />
          </div>
          {error && (
            <p data-testid="admin-login-error" className="mt-4 border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs leading-relaxed text-red-300">
              {error}
            </p>
          )}
          <button
            type="submit"
            data-testid="admin-login-button"
            disabled={busy}
            className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="mt-4 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-white/35">
            <Lock className="h-3 w-3" /> Owner access only
          </p>
        </form>
      </div>
    );
  }

  const TABS = [
    {
      id: "payments",
      label: "Payments",
      rows: data?.payments || [],
      cols: [
        { label: "Date", render: (r) => dt(r.created_at) },
        { label: "Type", render: (r) => (r.kind === "phone_deposit" ? "Deposit" : r.kind === "phone_full" ? "Phone purchase" : "Invoice") },
        { label: "Customer", render: (r) => `${r.name || "—"}${r.phone ? ` · ${r.phone}` : ""}` },
        { label: "For", render: (r) => r.device || r.purpose || "—" },
        { label: "Amount", render: (r) => money(r.amount) },
        { label: "Status", render: (r) => r.payment_status },
      ],
    },
    {
      id: "inventory",
      label: "Inventory",
      rows: data?.inventory || [],
      cols: [
        {
          label: "Status",
          render: (r) => (
            <button
              type="button"
              onClick={() => toggleInventoryStock(r.id)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
                r.in_stock
                  ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                  : "border border-red-500/40 bg-red-500/20 text-red-300 hover:bg-red-500/30"
              }`}
            >
              {r.in_stock ? "IN STOCK" : "SOLD OUT"}
            </button>
          ),
        },
        { label: "Type / Cat", render: (r) => `${r.item_type === "accessory" ? "Accessory" : r.category} · ${r.brand || "—"}` },
        { label: "Model / Name", render: (r) => `${r.model} (${r.sku})` },
        { label: "Price", render: (r) => `$${Number(r.price || 0).toFixed(2)}` },
        { label: "Specs", render: (r) => (r.item_type === "accessory" ? "—" : `${r.storage || "—"} · ${r.color || "—"} · ${r.grade === "Renewed" ? "Renewed" : `Grade ${r.grade || "A"}`} · ${r.battery || 100}%`) },
        {
          label: "Manage",
          render: (r) => (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => editInventoryItem(r)}
                className="inline-flex items-center gap-1 text-brand-yellow transition-colors hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => deleteInventoryItem(r.id)}
                className="inline-flex items-center gap-1 text-red-400 transition-colors hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          ),
        },
      ],
    },
    {
      id: "sell",
      label: "Sell quotes",
      rows: data?.sell_quotes || [],
      cols: [
        { label: "Date", render: (r) => dt(r.created_at) },
        { label: "Name", render: (r) => r.name || "—" },
        { label: "Phone", render: (r) => r.phone || "—" },
        { label: "Device", render: (r) => r.device || "—" },
        { label: "Condition", render: (r) => r.condition || "—" },
        { label: "Storage", render: (r) => r.storage || "—" },
      ],
    },
    {
      id: "buy",
      label: "Buy quotes",
      rows: data?.buy_quotes || [],
      cols: [
        { label: "Date", render: (r) => dt(r.created_at) },
        { label: "Name", render: (r) => r.name || "—" },
        { label: "Phone", render: (r) => r.phone || "—" },
        { label: "Device", render: (r) => r.device || "—" },
        { label: "Budget", render: (r) => r.budget || "—" },
      ],
    },
    {
      id: "bookings",
      label: "Bookings",
      rows: data?.appointments || [],
      cols: [
        { label: "Requested", render: (r) => dt(r.created_at) },
        { label: "Name", render: (r) => r.name || "—" },
        { label: "Phone", render: (r) => r.phone || "—" },
        { label: "Device", render: (r) => r.device || "—" },
        { label: "Service", render: (r) => r.service || "—" },
        { label: "When", render: (r) => `${r.date || ""} · ${r.time || ""}` },
        {
          label: "Status",
          render: (r) => (
            <select
              value={r.status || "requested"}
              onChange={(e) => updateAppointmentStatus(r, e.target.value)}
              aria-label={`Status for ${r.name || "appointment"}`}
              className="rounded border border-white/20 bg-brand-surface px-2 py-1 text-[11px] text-white outline-none focus:border-brand-yellow"
            >
              <option value="requested">Requested</option>
              <option value="confirmed">Confirmed</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="rejected">Rejected</option>
            </select>
          ),
        },
        {
          label: "Manage",
          render: (r) => (["completed", "cancelled", "rejected"].includes((r.status || "").toLowerCase()) ? (
            <button
              type="button"
              onClick={() => deleteAppointment(r)}
              data-testid={`admin-delete-appointment-${r.id}`}
              className="inline-flex items-center gap-1 text-red-400 transition-colors hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          ) : (
            <span className="text-white/30">Available after completion</span>
          )),
        },
      ],
    },
    {
      id: "reviews",
      label: "Reviews",
      rows: data?.reviews || [],
      cols: [
        { label: "Date", render: (r) => dt(r.created_at) },
        { label: "Name", render: (r) => r.name || "—" },
        { label: "Rating", render: (r) => `${r.rating}/5` },
        { label: "Review", render: (r) => r.text },
        { label: "Device", render: (r) => r.device || "—" },
        {
          label: "",
          render: (r) => (
            <button
              type="button"
              onClick={() => deleteReview(r.id)}
              data-testid={`admin-delete-review-${r.id}`}
              className="inline-flex items-center gap-1 text-red-400 transition-colors hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          ),
        },
      ],
    },
  ];
  const active = TABS.find((t) => t.id === tab) || TABS[0];

  return (
    <div className="min-h-screen bg-brand-ocean pb-24 pt-28" data-testid="admin-dashboard">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Private dashboard</p>
            <h1 className="mt-4 font-display text-2xl font-black uppercase tracking-tight text-white md:text-4xl">
              Everything, <span className="text-brand-yellow">at a glance.</span>
            </h1>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.15em] text-white/40">
              Signed in as {user.email}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => loadData()}
              data-testid="admin-refresh-button"
              className="btn-ghost !px-4 !py-2.5"
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
            <button
              type="button"
              onClick={logout}
              data-testid="admin-logout-button"
              className="btn-ghost !px-4 !py-2.5"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-2" data-testid="admin-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              data-testid={`admin-tab-${t.id}`}
              className={`border px-4 py-2.5 font-sans text-xs font-extrabold uppercase tracking-[0.15em] transition-colors ${
                tab === t.id
                  ? "border-brand-yellow bg-brand-yellow text-black"
                  : "border-white/15 text-white/60 hover:border-brand-yellow/50 hover:text-brand-yellow"
              }`}
            >
              {t.label}
              <span className={`ml-2 font-mono text-[10px] ${tab === t.id ? "text-black/60" : "text-white/35"}`}>
                {t.rows.length}
              </span>
            </button>
          ))}
        </div>

        {tab === "inventory" && (
          <form onSubmit={addInventoryItem} className="mt-6 border border-white/15 bg-brand-black p-6">
            <h2 className="font-display text-sm font-black uppercase tracking-wider text-brand-yellow">
              {editingItemId ? "Edit Storefront Listing" : "Add Device or Accessory to Live Storefront"}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="field-label !text-brand-yellow">Listing Type</label>
                <select
                  className="field"
                  value={newItem.item_type}
                  onChange={(e) => {
                    const type = e.target.value;
                    if (type === "accessory") {
                      setNewItem((s) => ({ ...s, item_type: type, brand: "APPLE", model: "", color: "" }));
                    } else {
                      setNewItem(EMPTY_ITEM);
                    }
                  }}
                >
                  <option value="device" className="bg-brand-black">Device (Phone/Tablet/Watch/Laptop)</option>
                  <option value="accessory" className="bg-brand-black">Accessory</option>
                </select>
              </div>
              {newItem.item_type === "device" && (
                <div>
                  <label className="field-label !text-brand-yellow">Category</label>
                  <select
                    className="field"
                    value={newItem.category}
                    onChange={handleCategoryChange}
                  >
                    <option value="Phones" className="bg-brand-black">Phones</option>
                    <option value="Tablets" className="bg-brand-black">Tablets</option>
                    <option value="Smartwatches" className="bg-brand-black">Smartwatches</option>
                    <option value="Laptops" className="bg-brand-black">Laptops</option>
                  </select>
                </div>
              )}
              <div>
                <label className="field-label !text-brand-yellow">Brand</label>
                {newItem.item_type === "device" ? (
                  <select
                    className="field"
                    value={newItem.brand}
                    onChange={handleBrandChange}
                  >
                    {availableBrands.map((b) => (
                      <option key={b} value={b} className="bg-brand-black">
                        {b}
                      </option>
                    ))}
                    <option value="OTHER" className="bg-brand-black">OTHER</option>
                  </select>
                ) : (
                  <input
                    className="field"
                    value={newItem.brand}
                    onChange={(e) => setNewItem((s) => ({ ...s, brand: e.target.value }))}
                    placeholder="APPLE / ANKER / BELKIN"
                  />
                )}
              </div>
              <div>
                <label className="field-label !text-brand-yellow">
                  {newItem.item_type === "accessory" ? "Accessory Name *" : "Model Name *"}
                </label>
                {newItem.item_type === "device" && availableModels.length > 0 ? (
                  <select
                    className="field"
                    value={newItem.model}
                    onChange={handleModelChange}
                    required
                  >
                    {availableModels.map((m) => (
                      <option key={m} value={m} className="bg-brand-black">
                        {m}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="field"
                    value={newItem.model}
                    onChange={(e) => setNewItem((s) => ({ ...s, model: e.target.value }))}
                    placeholder={newItem.item_type === "accessory" ? "20W USB-C Fast Charger" : "Enter Model Name"}
                    required
                  />
                )}
              </div>
              <div>
                <label className="field-label !text-brand-yellow">SKU *</label>
                <input
                  className="field"
                  value={newItem.sku}
                  onChange={(e) => setNewItem((s) => ({ ...s, sku: e.target.value }))}
                  placeholder="#IF-IP16P-256"
                  required
                />
              </div>
              <div>
                <label className="field-label !text-brand-yellow">Price ($) *</label>
                <input
                  className="field"
                  type="number"
                  step="0.01"
                  value={newItem.price}
                  onChange={(e) => setNewItem((s) => ({ ...s, price: e.target.value }))}
                  placeholder="949"
                  required
                />
              </div>
              {newItem.item_type === "device" && (
                <>
                  <div>
                    <label className="field-label !text-brand-yellow">Color</label>
                    {availableColors.length > 0 ? (
                      <select
                        className="field"
                        value={newItem.color}
                        onChange={handleColorChange}
                      >
                        {availableColors.map((c) => (
                          <option key={c} value={c} className="bg-brand-black">
                            {c}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        className="field"
                        value={newItem.color}
                        onChange={handleColorChange}
                        placeholder="Black"
                      />
                    )}
                  </div>
                  <div>
                    <label className="field-label !text-brand-yellow">Storage</label>
                    <select
                      className="field"
                      value={newItem.storage}
                      onChange={(e) => setNewItem((s) => ({ ...s, storage: e.target.value }))}
                    >
                      {STORAGE_OPTIONS.map((cap) => (
                        <option key={cap} value={cap} className="bg-brand-black">
                          {cap}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label !text-brand-yellow">Carrier</label>
                    <select
                      className="field"
                      value={newItem.carrier}
                      onChange={(e) => setNewItem((s) => ({ ...s, carrier: e.target.value }))}
                    >
                      {CARRIER_OPTIONS.map((car) => (
                        <option key={car} value={car} className="bg-brand-black">
                          {car}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label !text-brand-yellow">Grade</label>
                    <select
                      className="field"
                      value={newItem.grade}
                      onChange={(e) => {
                        const g = e.target.value;
                        const labels = {
                          Renewed: "Renewed",
                          A: "Like New",
                          B: "Good",
                          C: "Fair",
                        };
                        setNewItem((s) => ({ ...s, grade: g, grade_label: labels[g] || "Like New" }));
                      }}
                    >
                      <option value="Renewed" className="bg-brand-black">Renewed</option>
                      <option value="A" className="bg-brand-black">A — Like New</option>
                      <option value="B" className="bg-brand-black">B — Good</option>
                      <option value="C" className="bg-brand-black">C — Fair</option>
                    </select>
                  </div>
                  <div>
                    <label className="field-label !text-brand-yellow">Battery %</label>
                    <input
                      className="field"
                      type="number"
                      min="1"
                      max="100"
                      value={newItem.battery}
                      onChange={(e) => setNewItem((s) => ({ ...s, battery: e.target.value }))}
                    />
                  </div>
                </>
              )}
              <div className="sm:col-span-2">
                <label className="field-label !text-brand-yellow">Device Photo (optional)</label>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-brand-yellow/50 bg-brand-yellow px-4 py-2.5 text-xs font-black uppercase tracking-wide text-black hover:bg-yellow-300">
                    <ImagePlus className="h-4 w-4" />
                    {newItem.image ? "Replace Photo" : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 4 * 1024 * 1024) {
                          toast.error("Please choose an image smaller than 4 MB.");
                          e.target.value = "";
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () => setNewItem((s) => ({ ...s, image: String(reader.result || "") }));
                        reader.onerror = () => toast.error("Couldn't read that image.");
                        reader.readAsDataURL(file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {newItem.image && (
                    <button
                      type="button"
                      onClick={() => setNewItem((s) => ({ ...s, image: "" }))}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 px-3 py-2.5 text-xs font-bold text-red-300 hover:bg-red-500/10"
                    >
                      <X className="h-3.5 w-3.5" /> Remove Photo
                    </button>
                  )}
                  <span className="text-xs text-white/45">JPG, PNG or WEBP · up to 4 MB</span>
                </div>
                {newItem.image && (
                  <div className="mt-3 flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
                    <img src={newItem.image} alt="Device preview" className="h-20 w-20 rounded-md object-contain" />
                    <span className="text-xs text-emerald-300">Photo ready to save</span>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="submit" disabled={savingItem} className="btn-primary">
                {editingItemId ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {savingItem ? "Saving…" : editingItemId ? "Save Changes" : "Add to Buy Page"}
              </button>
              {editingItemId && (
                <button type="button" onClick={cancelInventoryEdit} className="btn-ghost">
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        )}

        <div className="mt-6">
          {active.rows.length === 0 ? (
            <div
              className="border border-white/10 bg-brand-surface p-10 text-center font-mono text-xs uppercase tracking-[0.2em] text-white/40"
              data-testid="admin-table-empty"
            >
              Nothing here yet.
            </div>
          ) : (
            <div className="overflow-x-auto border border-white/10">
              <table className="w-full min-w-[860px] text-left">
                <thead>
                  <tr className="bg-brand-surface">
                    {active.cols.map((c) => (
                      <th
                        key={c.label}
                        className="px-4 py-3 font-sans text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand-yellow"
                      >
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {active.rows.map((row, i) => (
                    <tr key={row.id || row.session_id || i} className="border-t border-white/5 odd:bg-brand-black even:bg-brand-surface/40">
                      {active.cols.map((c) => (
                        <td key={c.label} className="max-w-[260px] px-4 py-3 align-top font-mono text-[11px] leading-relaxed text-white/70">
                          {c.render(row)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


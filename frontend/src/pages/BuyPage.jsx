import React, { useState } from 'react';
import {
  Search,
  Phone,
  MessageSquare,
  X,
  ShieldCheck,
  Wrench,
  Store,
  Smartphone,
  Tablet,
  Watch,
  Laptop,
  BatteryCharging,
  ArrowRight,
  ShoppingCart,
  Zap,
} from 'lucide-react';

const INITIAL_DEVICES = [
  {
    id: 1,
    category: 'Phones',
    brand: 'APPLE',
    model: 'iPhone 16 Pro',
    sku: '#IF-IP16P-256',
    price: 949,
    inStock: true,
    color: 'Black Titanium',
    colorHex: '#2C2C2E',
    grade: 'A',
    gradeLabel: 'Like New',
    storage: '256GB',
    carrier: 'Unlocked',
    battery: 100,
    image:
      'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-3inch-blacktitanium?wid=400&fmt=png-alpha',
  },
  {
    id: 2,
    category: 'Phones',
    brand: 'APPLE',
    model: 'iPhone 15 Pro Max',
    sku: '#IF-IP15PM-256',
    price: 829,
    inStock: true,
    color: 'Natural Titanium',
    colorHex: '#9A9893',
    grade: 'A',
    gradeLabel: 'Like New',
    storage: '256GB',
    carrier: 'Unlocked',
    battery: 96,
    image:
      'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-max-naturaltitanium-select?wid=400&fmt=png-alpha',
  },
];

const INITIAL_ACCESSORIES = [
  {
    id: 'acc-1',
    name: '20W USB-C Fast Charger + 6ft Braided Cable',
    price: 24.99,
    inStock: true,
    actionText: 'CHECK',
    sku: '#IF-ACC-20W',
    image:
      'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MHJA3?wid=400&fmt=png-alpha',
  },
  {
    id: 'acc-2',
    name: '9H Tempered Glass Screen Protector (2-Pack)',
    price: 19.99,
    inStock: true,
    actionText: 'CHECK',
    sku: '#IF-ACC-9H2P',
    image:
      'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/HR2W2?wid=400&fmt=png-alpha',
  },
  {
    id: 'acc-3',
    name: 'MagSafe Rugged Armor Case',
    price: 29.99,
    inStock: true,
    actionText: 'CHECK',
    sku: '#IF-ACC-MAGC',
    image:
      'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MA7E4?wid=400&fmt=png-alpha',
  },
  {
    id: 'acc-4',
    name: '15W Magnetic Wireless Charging Pad',
    price: 34.99,
    inStock: false,
    actionText: 'ASK US',
    sku: '#IF-ACC-15WP',
    image:
      'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MHXH3?wid=400&fmt=png-alpha',
  },
];

export default function BuyDevicesPage() {
  const [selectedCategory, setSelectedCategory] = useState('Phones');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All Brands');
  const [selectedPrice, setSelectedPrice] = useState('Any Price');
  const [sortBy, setSortBy] = useState('Newest');
  const [selectedGrade, setSelectedGrade] = useState('ALL');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [activeModalItem, setActiveModalItem] = useState(null);

  const categories = [
    { name: 'Phones', icon: Smartphone },
    { name: 'Tablets', icon: Tablet },
    { name: 'Smartwatches', icon: Watch },
    { name: 'Laptops', icon: Laptop },
  ];

  const filteredDevices = INITIAL_DEVICES.filter((device) => {
    if (device.category !== selectedCategory) return false;
    if (
      selectedBrand !== 'All Brands' &&
      device.brand !== selectedBrand.toUpperCase()
    ) {
      return false;
    }
    if (selectedGrade !== 'ALL' && device.grade !== selectedGrade) return false;
    if (selectedPrice === 'Under $500' && device.price >= 500) return false;
    if (
      selectedPrice === '$500 - $900' &&
      (device.price < 500 || device.price > 900)
    ) {
      return false;
    }
    if (selectedPrice === '$900+' && device.price <= 900) return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        device.model.toLowerCase().includes(q) ||
        device.storage.toLowerCase().includes(q) ||
        device.carrier.toLowerCase().includes(q) ||
        device.sku.toLowerCase().includes(q);
      if (!matchesQuery) return false;
    }

    return true;
  }).sort((a, b) => {
    if (sortBy === 'Price: Low to High') return a.price - b.price;
    if (sortBy === 'Price: High to Low') return b.price - a.price;
    return b.id - a.id;
  });

  const filteredAccessories = INITIAL_ACCESSORIES.filter((item) =>
    inStockOnly ? item.inStock : true
  );

  return (
    <div className="min-h-screen bg-[#060D18] text-white font-sans pb-16 selection:bg-[#FFD60A] selection:text-[#060D18]">
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#060D18]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FFD60A] flex items-center justify-center text-[#060D18]">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <span className="font-black text-lg tracking-tight text-white">
              iFast Repair<span className="text-[#FFD60A]">+</span>
            </span>
          </a>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-extrabold tracking-wider uppercase">
            <a href="/#services" className="text-slate-300 hover:text-white transition-colors">
              SERVICES
            </a>
            <a href="/sell" className="text-slate-300 hover:text-white transition-colors">
              SELL
            </a>
            <a href="/devices" className="text-[#FFD60A]">
              DEVICES
            </a>
            <a href="#accessories" className="text-slate-300 hover:text-white transition-colors">
              ACCESSORIES
            </a>
            <a href="/#reviews" className="text-slate-300 hover:text-white transition-colors">
              REVIEWS
            </a>
            <a href="/#visit" className="text-slate-300 hover:text-white transition-colors">
              VISIT
            </a>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3 sm:gap-5">
            <a
              href="tel:6196211111"
              className="hidden sm:flex items-center gap-2 text-xs font-extrabold text-white hover:text-[#FFD60A] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#FFD60A]" />
              (619) 621-1111
            </a>
            <a
              href="/checkout"
              className="hidden lg:flex items-center gap-1.5 text-xs font-extrabold text-slate-300 hover:text-white uppercase"
            >
              <ShoppingCart className="w-4 h-4" />
              CHECKOUT
            </a>
            <a
              href="/#quote"
              className="bg-[#FFD60A] hover:bg-[#f5cb00] text-[#060D18] text-xs font-black uppercase px-4 py-2.5 rounded-lg transition-colors"
            >
              FREE QUOTE
            </a>
          </div>
        </div>
      </header>

      {/* HERO & SHOP DEVICES SECTION */}
      <div className="relative">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8">
          {/* Page Title & Live Inventory Pill */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-wide text-[#FFD60A] uppercase">
                SHOP DEVICES
              </h1>
              <p className="text-slate-300 text-sm sm:text-base mt-1">
                Find your next device. Tested, inspected, and ready to go.
              </p>
            </div>
            <div className="self-start sm:self-center inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0A192F] border border-emerald-500/40 text-xs font-extrabold tracking-wider text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              LIVE INVENTORY
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-3 mb-6">
            {categories.map(({ name, icon: Icon }) => {
              const isActive = selectedCategory === name;
              return (
                <button
                  key={name}
                  onClick={() => setSelectedCategory(name)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FFD60A] text-[#060D18] shadow-lg shadow-yellow-500/20'
                      : 'bg-[#0B1526] text-slate-300 border border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {name}
                </button>
              );
            })}
          </div>

          {/* Search & Multi-Filter Bar */}
          <div className="bg-[#0B1526]/95 border border-slate-800 rounded-2xl p-4 mb-8 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              {/* Search Box */}
              <div className="lg:col-span-4 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search model, storage, carrier..."
                  className="w-full bg-[#060D18] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FFD60A]"
                />
              </div>

              {/* Dropdowns */}
              <div className="lg:col-span-5 grid grid-cols-3 gap-2.5">
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="bg-[#060D18] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#FFD60A]"
                >
                  <option>All Brands</option>
                  <option>Apple</option>
                  <option>Samsung</option>
                  <option>Google</option>
                </select>

                <select
                  value={selectedPrice}
                  onChange={(e) => setSelectedPrice(e.target.value)}
                  className="bg-[#060D18] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#FFD60A]"
                >
                  <option>Any Price</option>
                  <option>Under $500</option>
                  <option>$500 - $900</option>
                  <option>$900+</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-[#060D18] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#FFD60A]"
                >
                  <option>Newest</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                </select>
              </div>

              {/* Grade Pills */}
              <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-2">
                <span className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
                  GRADE
                </span>
                <div className="flex items-center gap-1.5">
                  {['ALL', 'A', 'B', 'C'].map((grade) => (
                    <button
                      key={grade}
                      onClick={() => setSelectedGrade(grade)}
                      className={`px-3 py-1.5 rounded-full text-xs font-black transition-colors cursor-pointer ${
                        selectedGrade === grade
                          ? 'bg-[#FFD60A] text-[#060D18]'
                          : 'bg-[#060D18] text-slate-300 border border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      {grade}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Device Cards Grid */}
          {filteredDevices.length === 0 ? (
            <div className="bg-[#0B1526] border border-slate-800 rounded-2xl p-12 text-center mb-12">
              <p className="text-slate-300 font-bold text-lg">
                No devices match your current filters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedBrand('All Brands');
                  setSelectedPrice('Any Price');
                  setSelectedGrade('ALL');
                }}
                className="mt-4 bg-[#FFD60A] text-[#060D18] font-black text-xs uppercase px-5 py-2.5 rounded-xl cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
              {filteredDevices.map((device) => (
                <div
                  key={device.id}
                  className="bg-[#0B1526] border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition-all flex flex-col justify-between shadow-lg"
                >
                  <div>
                    {/* Top Row: Stock Status & SKU */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-extrabold tracking-wide">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        IN STOCK
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {device.sku}
                      </span>
                    </div>

                    {/* Device Image + Details */}
                    <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                      <div className="w-32 h-40 bg-[#060D18] rounded-xl border border-slate-800 flex items-center justify-center p-2 shrink-0">
                        <img
                          src={device.image}
                          alt={device.model}
                          className="max-h-full object-contain"
                        />
                      </div>

                      <div className="flex-1 w-full text-center sm:text-left">
                        <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">
                          {device.brand}
                        </p>
                        <h2 className="text-xl font-extrabold text-white mt-0.5">
                          {device.model}
                        </h2>
                        <p className="text-3xl font-black text-[#FFD60A] mt-1 mb-4">
                          ${device.price}
                        </p>

                        {/* 4-Box Specs Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-left">
                          <div className="bg-[#060D18] border border-slate-800 rounded-lg p-2">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase">
                              COLOR
                            </span>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                                style={{ backgroundColor: device.colorHex }}
                              />
                              <span className="text-xs font-semibold text-white truncate">
                                {device.color}
                              </span>
                            </div>
                          </div>

                          <div className="bg-[#060D18] border border-slate-800 rounded-lg p-2">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase">
                              GRADE
                            </span>
                            <div className="flex items-center gap-1 mt-1">
                              <span className="w-4 h-4 rounded-full bg-[#FFD60A] text-[#060D18] text-[10px] font-black flex items-center justify-center shrink-0">
                                {device.grade}
                              </span>
                              <span className="text-xs font-semibold text-white truncate">
                                {device.gradeLabel}
                              </span>
                            </div>
                          </div>

                          <div className="bg-[#060D18] border border-slate-800 rounded-lg p-2">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase">
                              STORAGE
                            </span>
                            <span className="block text-xs font-semibold text-white mt-1">
                              {device.storage}
                            </span>
                          </div>

                          <div className="bg-[#060D18] border border-slate-800 rounded-lg p-2">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase">
                              CARRIER
                            </span>
                            <span className="block text-xs font-semibold text-white mt-1">
                              {device.carrier}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Battery Health & Check Availability Button */}
                  <div className="mt-5 pt-3 border-t border-slate-800/70">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 mb-3">
                      <BatteryCharging className="w-4 h-4" />
                      <span>{device.battery}% Battery</span>
                    </div>

                    <button
                      onClick={() =>
                        setActiveModalItem({
                          name: device.model,
                          sku: device.sku,
                        })
                      }
                      className="w-full bg-[#FFD60A] hover:bg-[#f5cb00] text-[#060D18] font-black text-sm py-3.5 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-[0.99] cursor-pointer"
                    >
                      <Search className="w-4 h-4 stroke-[2.5]" />
                      CHECK AVAILABILITY
                      <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Yellow Section Divider */}
          <div className="h-1 w-full bg-[#FFD60A] rounded-full mb-10" />

          {/* ACCESSORIES SECTION */}
          <section id="accessories">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-wide text-[#FFD60A] uppercase">
                  ACCESSORIES
                </h2>
                <p className="text-slate-300 text-sm mt-1">
                  Chargers, cables, cases and screen protection.
                </p>
              </div>
              <button
                onClick={() => setInStockOnly(!inStockOnly)}
                className={`self-start sm:self-center px-4 py-2 rounded-full text-xs font-extrabold border transition-colors cursor-pointer ${
                  inStockOnly
                    ? 'bg-[#FFD60A] text-[#060D18] border-[#FFD60A]'
                    : 'bg-[#0B1526] text-slate-200 border-slate-700 hover:border-slate-500'
                }`}
              >
                In-Stock Only
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredAccessories.map((acc) => (
                <div
                  key={acc.id}
                  className="bg-[#0B1526] border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="h-32 bg-white rounded-xl mb-3 flex items-center justify-center p-3 overflow-hidden">
                      <img
                        src={acc.image}
                        alt={acc.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug mb-3">
                      {acc.name}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xl font-black text-[#FFD60A]">
                      ${acc.price.toFixed(2)}
                    </span>
                    <button
                      onClick={() =>
                        setActiveModalItem({
                          name: acc.name,
                          sku: acc.sku,
                        })
                      }
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                        acc.actionText === 'CHECK'
                          ? 'bg-[#FFD60A] hover:bg-[#f5cb00] text-[#060D18]'
                          : 'bg-[#162238] hover:bg-[#1e2e4a] text-[#FFD60A] border border-slate-700'
                      }`}
                    >
                      {acc.actionText}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* QUICK CHECK POPUP MODAL */}
      {activeModalItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveModalItem(null)}
        >
          <div
            className="bg-[#0B1526] border border-slate-700 rounded-3xl max-w-md w-full p-6 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setActiveModalItem(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-xs font-extrabold tracking-widest text-[#FFD60A] uppercase">
              QUICK CHECK
            </p>
            <h3 className="text-2xl font-black text-white mt-1 leading-tight">
              Call us to confirm availability
            </h3>

            {/* Selected Device / Accessory Pill */}
            <div className="mt-4 bg-[#060D18] border border-slate-800 rounded-xl px-4 py-3 flex items-center justify-between gap-2">
              <span className="font-bold text-white text-sm truncate">
                {activeModalItem.name}
              </span>
              <span className="text-xs font-mono text-slate-400 shrink-0">
                {activeModalItem.sku}
              </span>
            </div>

            <p className="text-slate-300 text-sm mt-4 leading-relaxed">
              Inventory moves fast. Give us a quick call and we&apos;ll hold it
              for you while you head over.
            </p>

            {/* Primary Phone Call CTA */}
            <a
              href="tel:6196211111"
              className="mt-5 w-full bg-[#FFD60A] hover:bg-[#f5cb00] text-[#060D18] font-black text-lg py-4 rounded-xl flex items-center justify-center gap-2.5 shadow-lg shadow-yellow-500/15 transition-transform active:scale-[0.99]"
            >
              <Phone className="w-5 h-5 fill-current" />
              (619) 621-1111
            </a>
            <p className="text-center text-[11px] font-extrabold tracking-widest text-slate-400 uppercase mt-2">
              TAP TO CALL
            </p>

            {/* Secondary Actions: Text Us & Close */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <a
                href={`sms:6196211111?body=${encodeURIComponent(
                  `Hi iFast Repair+, is the ${activeModalItem.name} (${activeModalItem.sku}) still in stock?`
                )}`}
                className="bg-[#111E33] hover:bg-[#172842] border border-slate-700 text-white font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-slate-300" />
                Text us
              </a>
              <button
                onClick={() => setActiveModalItem(null)}
                className="bg-transparent hover:bg-slate-800/60 border border-slate-700 text-white font-bold text-sm py-3 rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 mt-6 pt-5 border-t border-slate-800 text-center">
              <div className="flex flex-col items-center gap-1.5">
                <ShieldCheck className="w-5 h-5 text-[#FFD60A]" />
                <span className="text-[11px] font-semibold text-slate-300">
                  30-Day Warranty
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Wrench className="w-5 h-5 text-[#FFD60A]" />
                <span className="text-[11px] font-semibold text-slate-300">
                  Free Diagnostics
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Store className="w-5 h-5 text-[#FFD60A]" />
                <span className="text-[11px] font-semibold text-slate-300">
                  In-Store Pickup
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

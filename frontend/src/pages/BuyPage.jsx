import React, { useState, useEffect } from 'react';
import axios from 'axios';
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
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const BRANDS_BY_CATEGORY = {
  Phones: ['Apple', 'Samsung', 'Google', 'Motorola', 'OnePlus', 'TCL', 'REVVL', 'Other'],
  Tablets: ['Apple', 'Samsung', 'Microsoft', 'Lenovo', 'TCL', 'Amazon', 'Google', 'Other'],
  Smartwatches: ['Apple', 'Samsung', 'Google', 'Other'],
  Laptops: ['Apple', 'Dell', 'HP', 'Lenovo', 'ASUS', 'Acer', 'Microsoft', 'MSI', 'Razer', 'Samsung', 'Other'],
};

export default function BuyPage() {
  const [devices, setDevices] = useState([]);
  const [accessories, setAccessories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState('Phones');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All Brands');
  const [selectedPrice, setSelectedPrice] = useState('Any Price');
  const [sortBy, setSortBy] = useState('Newest');
  const [selectedGrade, setSelectedGrade] = useState('ALL');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [activeModalItem, setActiveModalItem] = useState(null);

  useEffect(() => {
    let active = true;
    axios
      .get(`${API}/inventory`)
      .then((res) => {
        if (!active) return;
        const items = Array.isArray(res.data) ? res.data : [];
        const liveDevices = items
          .filter((item) => (item.item_type || 'device') === 'device')
          .map((item) => ({
            id: item.id,
            category: item.category || 'Phones',
            brand: (item.brand || 'Other').trim(),
            model: item.model || '',
            sku: item.sku || '',
            price: Number(item.price) || 0,
            inStock: item.in_stock !== false,
            color: item.color || 'Standard',
            colorHex: item.color_hex || '#2C2C2E',
            grade: item.grade || 'A',
            gradeLabel: item.grade_label || 'Like New',
            storage: item.storage || '—',
            carrier: item.carrier || 'Unlocked',
            battery: Number(item.battery) || 100,
            image: item.image || '',
          }));

        const liveAccessories = items
          .filter((item) => item.item_type === 'accessory')
          .map((item) => ({
            id: item.id,
            name: item.model || '',
            price: Number(item.price) || 0,
            inStock: item.in_stock !== false,
            actionText: item.in_stock !== false ? 'CHECK' : 'ASK US',
            sku: item.sku || '',
            image: item.image || '',
          }));

        setDevices(liveDevices);
        setAccessories(liveAccessories);
      })
      .catch(() => {
        if (!active) return;
        setDevices([]);
        setAccessories([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = [
    { name: 'Phones', icon: Smartphone },
    { name: 'Tablets', icon: Tablet },
    { name: 'Smartwatches', icon: Watch },
    { name: 'Laptops', icon: Laptop },
  ];

  // Build brand dropdown dynamically for the selected category, keeping preset options + any custom brands added in Admin
  const presetBrands = BRANDS_BY_CATEGORY[selectedCategory] || ['Apple', 'Samsung', 'Google', 'Other'];
  const customCategoryBrands = devices
    .filter((d) => d.category === selectedCategory && d.brand)
    .map((d) => d.brand)
    .filter((b) => !presetBrands.some((p) => p.toLowerCase() === b.toLowerCase()));
  const activeBrandOptions = Array.from(new Set([...presetBrands, ...customCategoryBrands]));

  const filteredDevices = devices
    .filter((device) => {
      if (inStockOnly && !device.inStock) return false;
      if (device.category !== selectedCategory) return false;
      if (
        selectedBrand !== 'All Brands' &&
        (device.brand || '').toUpperCase() !== selectedBrand.toUpperCase()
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
          device.brand.toLowerCase().includes(q) ||
          device.storage.toLowerCase().includes(q) ||
          device.carrier.toLowerCase().includes(q) ||
          device.sku.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'Price: Low to High') return a.price - b.price;
      if (sortBy === 'Price: High to Low') return b.price - a.price;
      return 0;
    });

  const filteredAccessories = accessories.filter((item) =>
    inStockOnly ? item.inStock : true
  );

  return (
    <div className="min-h-screen bg-[#060D18] text-white font-sans pb-12 selection:bg-[#FFD60A] selection:text-[#060D18]">
      <div className="relative">
        {/* Subtle City Skyline Gradient Backdrop */}
        <div
          className="absolute inset-x-0 top-0 h-64 bg-cover bg-center opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#060D18]/40 via-[#060D18]/80 to-[#060D18] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-24">
          {/* Page Title & Live Inventory Pill */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-wide text-[#FFD60A] uppercase">
                SHOP DEVICES
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm mt-0.5">
                Find your next device. Tested, inspected, and ready to go.
              </p>
            </div>
            <div className="self-start sm:self-center inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A192F] border border-emerald-500/40 text-[11px] font-extrabold tracking-wider text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              LIVE INVENTORY
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-2.5 mb-5">
            {categories.map(({ name, icon: Icon }) => {
              const isActive = selectedCategory === name;
              return (
                <button
                  key={name}
                  onClick={() => {
                    setSelectedCategory(name);
                    setSelectedBrand('All Brands');
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FFD60A] text-[#060D18] shadow-md shadow-yellow-500/20'
                      : 'bg-[#0B1526] text-slate-300 border border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {name}
                </button>
              );
            })}
          </div>

          {/* Search & Multi-Filter Bar */}
          <div className="bg-[#0B1526]/95 border border-slate-800 rounded-xl p-3.5 mb-6 shadow-lg">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">
              {/* Search Box */}
              <div className="lg:col-span-4 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search model, storage, carrier..."
                  className="w-full bg-[#060D18] border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FFD60A]"
                />
              </div>

              {/* Dropdowns */}
              <div className="lg:col-span-5 grid grid-cols-3 gap-2">
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="bg-[#060D18] border border-slate-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-[#FFD60A]"
                >
                  <option value="All Brands">All Brands</option>
                  {activeBrandOptions.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedPrice}
                  onChange={(e) => setSelectedPrice(e.target.value)}
                  className="bg-[#060D18] border border-slate-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-[#FFD60A]"
                >
                  <option>Any Price</option>
                  <option>Under $500</option>
                  <option>$500 - $900</option>
                  <option>$900+</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-[#060D18] border border-slate-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-[#FFD60A]"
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
                <div className="flex items-center gap-1">
                  {['ALL', 'A', 'B', 'C', 'Renewed'].map((grade) => (
                    <button
                      key={grade}
                      onClick={() => setSelectedGrade(grade)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-black transition-colors cursor-pointer ${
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
          {loading ? (
            <div className="bg-[#0B1526] border border-slate-800 rounded-xl p-10 text-center mb-10">
              <p className="text-slate-400 font-mono text-xs uppercase tracking-widest">
                Loading live inventory...
              </p>
            </div>
          ) : filteredDevices.length === 0 ? (
            <div className="bg-[#0B1526] border border-slate-800 rounded-xl p-8 text-center mb-10">
              <p className="text-slate-200 font-bold text-base">
                No {selectedCategory.toLowerCase()} currently listed matching your filters.
              </p>
              <p className="text-slate-400 text-xs sm:text-sm mt-1">
                Inventory updates daily — call or text (619) 621-1111 to ask about incoming stock.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                {(searchQuery ||
                  selectedBrand !== 'All Brands' ||
                  selectedPrice !== 'Any Price' ||
                  selectedGrade !== 'ALL') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedBrand('All Brands');
                      setSelectedPrice('Any Price');
                      setSelectedGrade('ALL');
                    }}
                    className="bg-[#FFD60A] text-[#060D18] font-black text-xs uppercase px-4 py-2 rounded-lg cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
                <a
                  href="tel:6196211111"
                  className="bg-[#111E33] border border-slate-700 text-white font-bold text-xs uppercase px-4 py-2 rounded-lg"
                >
                  Call (619) 621-1111
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-10">
              {filteredDevices.map((device) => (
                <div
                  key={device.id}
                  className="bg-[#0B1526] border border-slate-800 hover:border-slate-700 rounded-2xl p-4 transition-all flex flex-col justify-between shadow-lg"
                >
                  <div>
                    {/* Top Row: Stock Status & SKU */}
                    <div className="flex items-center justify-between mb-3">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-extrabold tracking-wide ${
                        device.inStock
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                          : "bg-red-500/15 border-red-500/30 text-red-300"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${device.inStock ? "bg-emerald-400" : "bg-red-400"}`} />
                        {device.inStock ? "IN STOCK" : "SOLD OUT"}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {device.sku}
                      </span>
                    </div>

                    {/* Device Image + Details */}
                    <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                      <div className="w-28 h-36 bg-[#060D18] rounded-xl border border-slate-800 flex items-center justify-center p-2 shrink-0 overflow-hidden">
                        {device.image ? (
                          <img
                            src={device.image}
                            alt={device.model}
                            className="max-h-full object-contain"
                          />
                        ) : (
                          <Smartphone className="w-10 h-10 text-slate-600" />
                        )}
                      </div>

                      <div className="flex-1 w-full text-center sm:text-left">
                        <p className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">
                          {device.brand}
                        </p>
                        <h2 className="text-lg font-extrabold text-white mt-0.5">
                          {device.model}
                        </h2>
                        <p className="text-2xl font-black text-[#FFD60A] mt-0.5 mb-3">
                          ${device.price}
                        </p>

                        {/* 4-Box Specs Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-left">
                          <div className="bg-[#060D18] border border-slate-800 rounded-lg p-1.5">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase">
                              COLOR
                            </span>
                            <div className="flex items-center gap-1 mt-0.5">
                              <span
                                className="w-2 h-2 rounded-full shrink-0 border border-white/20"
                                style={{ backgroundColor: device.colorHex }}
                              />
                              <span className="text-[11px] font-semibold text-white truncate">
                                {device.color}
                              </span>
                            </div>
                          </div>

                          <div className="bg-[#060D18] border border-slate-800 rounded-lg p-1.5">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase">
                              GRADE
                            </span>
                            <div className="flex items-center gap-1 mt-0.5">
                              <span className="w-3.5 h-3.5 rounded-full bg-[#FFD60A] text-[#060D18] text-[9px] font-black flex items-center justify-center shrink-0">
                                {String(device.grade).toLowerCase() === "renewed" ? "R" : device.grade}
                              </span>
                              <span className="text-[11px] font-semibold text-white truncate">
                                {device.gradeLabel}
                              </span>
                            </div>
                          </div>

                          <div className="bg-[#060D18] border border-slate-800 rounded-lg p-1.5">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase">
                              STORAGE
                            </span>
                            <span className="block text-[11px] font-semibold text-white mt-0.5">
                              {device.storage}
                            </span>
                          </div>

                          <div className="bg-[#060D18] border border-slate-800 rounded-lg p-1.5">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase">
                              CARRIER
                            </span>
                            <span className="block text-[11px] font-semibold text-white mt-0.5">
                              {device.carrier}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Battery Health & Check Availability Button */}
                  <div className="mt-4 pt-2.5 border-t border-slate-800/70">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 mb-2.5">
                      <BatteryCharging className="w-3.5 h-3.5" />
                      <span>{device.battery}% Battery</span>
                    </div>

                    <button
                      onClick={() =>
                        setActiveModalItem({
                          name: device.model,
                          sku: device.sku,
                        })
                      }
                      className={`w-full font-black text-xs sm:text-sm py-3 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-[0.99] cursor-pointer ${
                        device.inStock
                          ? "bg-[#FFD60A] hover:bg-[#f5cb00] text-[#060D18]"
                          : "bg-slate-700 hover:bg-slate-600 text-white"
                      }`}
                    >
                      <Search className="w-3.5 h-3.5 stroke-[2.5]" />
                      {device.inStock ? "CHECK AVAILABILITY" : "ASK ABOUT RESTOCK"}
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Yellow Section Divider */}
          <div className="h-0.5 w-full bg-[#FFD60A] rounded-full mb-8" />

          {/* ACCESSORIES SECTION */}
          <section id="accessories">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-wide text-[#FFD60A] uppercase">
                  ACCESSORIES
                </h2>
                <p className="text-slate-300 text-xs sm:text-sm mt-0.5">
                  Chargers, cables, cases and screen protection.
                </p>
              </div>
              <button
                onClick={() => setInStockOnly(!inStockOnly)}
                className={`self-start sm:self-center px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-colors cursor-pointer ${
                  inStockOnly
                    ? 'bg-[#FFD60A] text-[#060D18] border-[#FFD60A]'
                    : 'bg-[#0B1526] text-slate-200 border-slate-700 hover:border-slate-500'
                }`}
              >
                In-Stock Only
              </button>
            </div>

            {filteredAccessories.length === 0 ? (
              <div className="bg-[#0B1526] border border-slate-800 rounded-xl p-8 text-center">
                <p className="text-slate-300 text-xs sm:text-sm">
                  No accessories listed right now — call (619) 621-1111 or visit us in-store for chargers, cases & screen protectors.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredAccessories.map((acc) => (
                  <div
                    key={acc.id}
                    className="bg-[#0B1526] border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="h-28 bg-white rounded-lg mb-2.5 flex items-center justify-center p-2.5 overflow-hidden">
                        {acc.image ? (
                          <img
                            src={acc.image}
                            alt={acc.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <Zap className="w-8 h-8 text-slate-400" />
                        )}
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-white leading-snug mb-2.5">
                        {acc.name}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between pt-1.5">
                      <span className="text-lg font-black text-[#FFD60A]">
                        ${acc.price.toFixed(2)}
                      </span>
                      <button
                        onClick={() =>
                          setActiveModalItem({
                            name: acc.name,
                            sku: acc.sku,
                          })
                        }
                        className={`px-3 py-1 rounded-lg text-[11px] font-black transition-colors cursor-pointer ${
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
            )}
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
            className="bg-[#0B1526] border border-slate-700 rounded-2xl max-w-md w-full p-5 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActiveModalItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-[11px] font-extrabold tracking-widest text-[#FFD60A] uppercase">
              QUICK CHECK
            </p>
            <h3 className="text-xl font-black text-white mt-1 leading-tight">
              Call us to confirm availability
            </h3>

            <div className="mt-3.5 bg-[#060D18] border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="font-bold text-white text-xs sm:text-sm truncate">
                {activeModalItem.name}
              </span>
              <span className="text-xs font-mono text-slate-400 shrink-0">
                {activeModalItem.sku}
              </span>
            </div>

            <p className="text-slate-300 text-xs sm:text-sm mt-3.5 leading-relaxed">
              Inventory moves fast. Give us a quick call and we&apos;ll hold it
              for you while you head over.
            </p>

            <a
              href="tel:6196211111"
              className="mt-4 w-full bg-[#FFD60A] hover:bg-[#f5cb00] text-[#060D18] font-black text-base py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/15 transition-transform active:scale-[0.99]"
            >
              <Phone className="w-4 h-4 fill-current" />
              (619) 621-1111
            </a>
            <p className="text-center text-[10px] font-extrabold tracking-widest text-slate-400 uppercase mt-1.5">
              TAP TO CALL
            </p>

            <div className="grid grid-cols-2 gap-2.5 mt-3.5">
              <a
                href={`sms:6196211111?body=${encodeURIComponent(
                  `Hi iFast Repair+, is the ${activeModalItem.name} (${activeModalItem.sku}) still in stock?`
                )}`}
                className="bg-[#111E33] hover:bg-[#172842] border border-slate-700 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-slate-300" />
                Text us
              </a>
              <button
                onClick={() => setActiveModalItem(null)}
                className="bg-transparent hover:bg-slate-800/60 border border-slate-700 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-slate-800 text-center">
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[#FFD60A]" />
                <span className="text-[11px] font-semibold text-slate-300">
                  30-Day Warranty
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Wrench className="w-4 h-4 text-[#FFD60A]" />
                <span className="text-[11px] font-semibold text-slate-300">
                  Free Diagnostics
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Store className="w-4 h-4 text-[#FFD60A]" />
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




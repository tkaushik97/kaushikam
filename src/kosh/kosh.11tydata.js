// कोश के पृष्ठों का डेटा: data/ का मूल डेटा और lekh.js का लिखा हुआ भाग।
import fs from "node:fs";
import { places } from "./lekh.js";
import { buildList, groupOf } from "./suchi-data.js";
import { buildMore } from "./anya-data.js";

const STAR = {
  "दृढ़": "स्थान की पहचान पक्की",
  "सम्भाव्य": "पहचान सम्भावित",
  "दुर्बल": "पहचान का आधार कमज़ोर",
  "विवादित": "एक से अधिक दावेदार",
  "जाँच शेष": "पहचान अभी जाँची नहीं गई",
};

function reference(u) {
  const page = u.sanskaran_prishth?.match(/मुद्रित पृष्ठ ([\d-]+)/)?.[1];
  const parts = [];
  // परिशिष्ट की पहचान उसकी पंक्ति-संख्या से है, अध्याय-श्लोक से नहीं।
  const appendix = u.khand?.includes("परिशिष्ट");
  const number = appendix ? "" : [u.skandh ?? u.ansh, u.adhyay, u.shlok].filter((x) => x != null).join(".");
  if (u.khand && !u.khand.startsWith(u.granth) && !u.granth.includes("प्राचीन")) parts.push(u.khand);
  if (number) parts.push(u.granth.includes("वार्ता") ? `वार्ता ${number}` : number);
  if (page) parts.push(`मुद्रित पृष्ठ ${page}`);
  return [u.granth, ...parts].join(", ");
}

function load() {
  const base = new URL("./data/", import.meta.url);
  const read = (name) => JSON.parse(fs.readFileSync(new URL(`${name}.json`, base), "utf8"));
  const byId = (rows) => new Map(rows.map((r) => [r.id, r]));
  const sthal = byId(read("sthal")), ullekh = byId(read("ullekh")), srot = byId(read("srot"));

  const ulk = (n) => `ULK-${String(n).padStart(5, "0")}`;
  const quote = (n, id) => {
    const u = ullekh.get(ulk(n));
    const link = u?.sthal.find((s) => s.id === id);
    if (!link) throw new Error(`${ulk(n)} does not mention ${id}`);
    return {
      id: u.id,
      lines: u.mool_path.split(" । "),
      meaning: /[।?!….]$/.test(u.hindi_arth) ? u.hindi_arth : u.hindi_arth.replace(/,$/, "") + " …", // वाक्य अगले श्लोक में पूरा होता है
      ref: reference(u),
      doubtful: link.prakar === "सन्दिग्ध",
    };
  };

  const sthalPages = places.map((place) => {
    const record = sthal.get(place.id);
    const used = new Set(place.srot);
    const cite = (n) => {
      const u = ullekh.get(ulk(n));
      used.add(u?.srot).add(u?.mool_path_srot);
      return quote(n, place.id);
    };
    const groups = (list) => (list ?? []).map((g) => ({ ...g, quotes: g.ids.map(cite) }));
    const granth = groups(place.granth), parampara = groups(place.parampara);
    const counts = new Map();
    for (const id of record.ullekh) {
      const name = ullekh.get(id).granth;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    const point = record.sthan.nirdeshank.match(/^(\d+\.\d+), (\d+\.\d+)/);
    const points = place.points ?? (point ? [{ name: record.sthan.gram_nagar, lat: point[1], lon: point[2] }] : []);
    if (points.length) used.add("SRT-0078");
    used.delete(undefined);
    used.delete(null);
    return {
      ...place, record, granth, parampara, points,
      group: groupOf(record.prakar),
      star: record.pahchan_vishvasniyata,
      label: STAR[record.pahchan_vishvasniyata],
      counts: [...counts].map(([name, n]) => ({ name, n })),
      total: record.ullekh.length,
      // केवल सचमुच देखे गए स्रोत "स्रोत" में; बाकी अलग से "मिलान शेष" में।
      sources: [...used].sort().map((id) => srot.get(id)).filter((r) => !/नहीं देखी गई|नहीं देखा गया/.test(r.sthiti)),
      pending: [...used].sort().map((id) => srot.get(id)).filter((r) => /नहीं देखी गई|नहीं देखा गया/.test(r.sthiti)),
    };
  });
  // एक ही वस्तु की सूची; हर एक से एक पृष्ठ बनता है।
  return {
    sthalPages,
    koshSuchi: [buildList([...sthal.values()], ullekh, sthalPages, STAR)],
    koshAnya: [buildMore({ sthal, ullekh, srot, pages: sthalPages, quote })],
  };
}

export default load();

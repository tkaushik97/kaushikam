// ग्रन्थ-सूची, विवादित स्थल, वन-सूचियाँ और विधि के पृष्ठों का डेटा।
import { PARIVAR, VIVAD, EK_NAAM, VAN, SANKHYA } from "./lekh2.js";

const UNSEEN = /नहीं देखी गई|नहीं देखा गया/;
const HELPER = /विश्वकोश|वेब-लेख|द्वितीयक (स्रोत|अध्ययन)|आधुनिक|शोध-लेख|पाण्डुलिपि-सूची/;
const known = (s) => s && !/जाँच शेष|पुष्टि शेष|अज्ञात/.test(s);

export function buildMore({ sthal, ullekh, srot, pages, quote }) {
  const slug = new Map(pages.map((p) => [p.id, p.slug]));
  const link = (id) => (slug.has(id) ? `/kosh/${slug.get(id)}/` : `/kosh/sthal/#${id}`);
  const place = (n) => {
    const id = `STH-${String(n).padStart(4, "0")}`;
    if (!sthal.has(id)) throw new Error(`${id} sthal.json में नहीं है`);
    return link(id);
  };

  const texts = new Map();
  for (const u of ullekh.values()) {
    if (!texts.has(u.granth)) texts.set(u.granth, { naam: u.granth, n: 0, places: new Map() });
    const t = texts.get(u.granth);
    t.n++;
    for (const s of u.sthal) t.places.set(s.id, (t.places.get(s.id) ?? 0) + 1);
  }
  const parivar = PARIVAR.map(([naam, baat, names]) => ({
    naam, baat,
    granth: names.map((name) => {
      const t = texts.get(name);
      if (!t) throw new Error(`"${name}" ullekh.json में नहीं है (lekh2.js)`);
      texts.delete(name);
      return { ...t, places: [...t.places.keys()].map((id) => ({ naam: sthal.get(id).prachalit_naam, url: link(id) })).sort((a, b) => a.naam.localeCompare(b.naam, "hi")) };
    }),
  }));
  if (texts.size) throw new Error(`इन ग्रन्थों का परिवार तय नहीं: ${[...texts.keys()].join(", ")} (lekh2.js)`);

  const quoted = new Set([...ullekh.values()].flatMap((u) => [u.srot, u.mool_path_srot]));
  const rows = [...srot.values()].map((r) => ({
    id: r.id, naam: r.shirshak, url: r.kadi[0], prakar: r.prakar.replace(/ \(ODbL.*| *; Epigraphia.*/, ""),
    kaun: known(r.sampadak) ? r.sampadak : "", varsh: known(r.varsh) ? r.varsh : "",
    license: /ODbL/.test(r.prakar) ? "ODbL" : r.tippani?.match(/CC BY(?:-[A-Z]+)* \d\.\d/)?.[0],
    group: UNSEEN.test(r.sthiti) ? 2 : HELPER.test(r.prakar) && !quoted.has(r.id) ? 1 : 0,
  }));
  const srotGroups = [
    ["पढ़े गए ग्रन्थ, अभिलेख और मानचित्र", "उद्धरण इन्हीं से हैं, या इनमें खोज की गई।"],
    ["सहायक लेख और अध्ययन", "ये सूत्र और पृष्ठभूमि के लिए हैं। किसी स्थल का प्रमाण इन पर अकेले नहीं टिका है।"],
    ["जो पुस्तकें अभी नहीं देखी गईं", "इनसे मिलान शेष है। इनका नाम इसलिए है कि आगे की जाँच इन्हीं से होनी है।"],
  ].map(([naam, baat], i) => ({ naam, baat, rows: rows.filter((r) => r.group === i) }));

  const vivad = VIVAD.map((v) => {
    if (sthal.get(v.id).pahchan_vishvasniyata !== "विवादित") throw new Error(`${v.id} अब विवादित नहीं है (lekh2.js)`);
    return { ...v, quotes: v.ids.map((n) => quote(n, v.id)), davedar: v.davedar.map(([naam, baat, lat, lon]) => ({ naam, baat, lat, lon })) };
  });
  const missing = [...sthal.values()].filter((s) => s.pahchan_vishvasniyata === "विवादित" && !vivad.some((v) => v.id === s.id));
  if (missing.length) throw new Error(`विवादित पृष्ठ में नहीं: ${missing.map((s) => s.id)}`);

  const van = VAN.map((v) => ({ ...v, suchi: v.suchi.map((s) => ({ ...s, naam: s.naam.map(([naam, n]) => ({ naam, url: n ? place(n) : "" })) })) }));
  const all = [...ullekh.values()];
  return {
    parivar, srotGroups, vivad, ekNaam: EK_NAAM, van, sankhya: SANKHYA,
    n: {
      sthal: sthal.size, ullekh: all.length, srot: srot.size, granth: parivar.reduce((n, p) => n + p.granth.length, 0),
      chitra: all.filter((u) => /चित्र से (मिलाया|पढ़ा) गया/.test(u.milan)).length,
      nirdeshank: [...sthal.values()].filter((s) => /^\d/.test(s.sthan.nirdeshank)).length,
      shesh: [...sthal.values()].filter((s) => s.pahchan_vishvasniyata === "जाँच शेष").length,
    },
  };
}

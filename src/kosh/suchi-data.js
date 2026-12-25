// कोश के मुखपृष्ठ और स्थल-सूची का डेटा: सभी 247 स्थल, थोड़े से प्रकारों में बाँटे हुए।
const GROUPS = [
  ["van", "वन", ["वन", "वन और तीर्थ", "वन (सन्दिग्ध)", "वन-स्थल", "वन-खण्ड", "सीमा-वन", "वन या देवस्थल", "पुष्प-वन या सरोवर"]],
  ["kund", "कुण्ड, सरोवर और कूप", ["कुण्ड", "कुंड", "सरोवर", "तालाब", "कूप", "ह्रद", "यमुना का ह्रद"]],
  ["ghat", "यमुना, घाट और तीर्थ", ["नदी", "घाट", "तीर्थ", "यमुना तीर्थ", "यमुना-तीर्थ", "तीर्थ-समूह", "तीर्थ और कुण्ड", "तीर्थ और घाट"]],
  ["gram", "ग्राम, नगर और प्रदेश", ["ग्राम", "नगर", "नगरी", "गोप-बस्ती", "प्रदेश", "ग्राम या नगर", "ग्राम या पर्वत", "ग्राम या वन", "वन या पर्वत-क्षेत्र", "सीमा-स्थान"]],
  ["parvat", "पर्वत, शिला और वृक्ष", ["पर्वत", "पर्वत या परिक्रमा-स्थल", "पर्वत-तीर्थ", "गोवर्धन का भाग", "शिला", "शिला-मण्डप", "वट-वृक्ष", "वट", "वृक्ष", "वृक्ष (सन्दिग्ध)"]],
  ["dev", "मन्दिर और देव-स्थल", ["देव-प्रतिमा", "देवस्थल", "देव-स्थल", "देवीस्थल", "देवी और सरोवर", "शिव", "शिवस्थल", "शिवलिङ्ग", "तीर्थ और शिव"]],
  ["lila", "लीला-स्थल और अन्य", ["लीला-स्थल", "कथा-स्थल", "जन्म-स्थल", "यज्ञस्थल और उपवन", "रेतीला तट", "मार्ग", "आश्रम", "स्थल", "स्थान", "क्षेत्र"]],
];
export const groupOf = (prakar) => GROUPS.find(([, , kinds]) => kinds.includes(prakar))?.[0];
const STARS = [
  ["dridh", "दृढ़", "नाम और स्थान का मेल स्पष्ट है।"],
  ["sambhavya", "सम्भाव्य", "प्रमाण मिलते हैं, पर पूरे नहीं।"],
  ["durbal", "दुर्बल", "आधार बहुत कम है, जैसे केवल एक विवरण, मानचित्र या नाम की समानता।"],
  ["vivadit", "विवादित", "एक से अधिक स्थान दावा करते हैं।"],
  ["shesh", "जाँच शेष", "ग्रन्थ में नाम मिला है, आज का स्थान अभी नहीं खोजा गया।"],
];
const known = (s) => s && !/^(जाँच शेष|स्रोत प्राप्त नहीं)/.test(s);

// मुखपृष्ठ पर परिचय के साथ दिखने वाले स्थल; बाकी केवल नाम से, प्रकार के अनुसार।
const HOME = ["mathura", "vrindavan", "govardhan", "gokul", "radhakund", "yamuna"];

export function buildList(sthal, ullekh, pages, label) {
  const slug = new Map(pages.map((p) => [p.id, p.slug]));
  const rows = sthal.map((s) => {
    const group = GROUPS.find(([, , kinds]) => kinds.includes(s.prakar));
    if (!group) throw new Error(`${s.id}: प्रकार "${s.prakar}" किसी वर्ग में नहीं है (suchi-data.js)`);
    const star = STARS.find(([, name]) => name === s.pahchan_vishvasniyata);
    const texts = [...new Set(s.ullekh.map((id) => ullekh.get(id).granth))];
    const { gram_nagar: place, janapad } = s.sthan;
    return {
      id: s.id, naam: s.prachalit_naam, prakar: s.prakar, slug: slug.get(s.id),
      group: group[0], star: star[0], label: label[star[1]],
      place: known(place) ? place + (known(janapad) && !place.startsWith(janapad) ? `, ज़िला ${janapad}` : "") : "",
      total: s.ullekh.length,
      texts: texts.slice(0, 3).join(", ") + (texts.length > 3 ? ` और ${texts.length - 3} अन्य` : ""),
      names: [s.prachalit_naam, s.sanskrit_naam, s.prachin_naam, s.brajbhasha_naam, ...s.anya_naam].filter(known).join(" | "),
    };
  }).sort((a, b) => a.naam.localeCompare(b.naam, "hi"));
  const count = (key, value) => rows.filter((r) => r[key] === value).length;
  return {
    rows,
    total: ullekh.size,
    granth: new Set([...ullekh.values()].map((u) => u.granth)).size,
    groups: GROUPS.map(([key, naam]) => ({ key, naam, n: count("group", key) })),
    stars: STARS.map(([key, name, baat]) => ({ key, naam: label[name], baat, n: count("star", key) })),
    main: HOME.map((s) => pages.find((p) => p.slug === s)).map((p) => ({ slug: p.slug, naam: p.naam, prakar: p.prakar, saar: p.katha?.vivaran ?? p.saar[0], shirshak: p.katha?.shirshak ?? p.naam, label: p.label })),
    pageCount: pages.length,
    more: GROUPS.map(([key, naam]) => ({
      naam,
      pages: pages.filter((p) => p.group === key && !HOME.includes(p.slug)).map((p) => ({ slug: p.slug, naam: p.naam })).sort((a, b) => a.naam.localeCompare(b.naam, "hi")),
    })).filter((g) => g.pages.length),
  };
}

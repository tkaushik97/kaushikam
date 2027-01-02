// मुखपृष्ठ के वृक्ष के लिए हर स्थल का क्षेत्र।
// क्षेत्र वही है जो ग्रन्थ या स्थल का रिकॉर्ड बताता है; पता न हो तो स्थल "agyat" में रहता है, अनुमान से नहीं रखा जाता।
// कोई पृष्ठ छूट जाए या दो बार आए तो साइट नहीं बनेगी।
export const KSHETRA = [
  ["mathura", "मथुरा नगर", `mathura vishram-ghat janmasthan keshavdev dhruv-tila asikund bhuteshwar dirghvishnu swayambhu mahavidya
    gokarna varaha-dev krishnaganga gatashram rangbhumi samudrik-kup panchasthal sanketakeshwari padmanabha kans-karagar
    vaikunth-tirth chakratirth vataswami potara-kund shivtal vimukt ram-tirth sansarmokshan prayag-tirth kankhal tinduk rishitirth
    mokshatirth bodhini kotitirth navatirth sanyaman dharapatan nagtirth ghantabharan somtirth prachi-saraswati dashashwamedh
    vighnaraj anant-tirth`],
  ["mathura-paas", "मथुरा के आसपास", `madhuvan talvan bahulavan mansar-bahulavan satoha akrur-ghat akrur-hrad gadavasan`],
  ["vrindavan", "वृन्दावन", `vrindavan kaliyadah vanshivat keshi-ghat govind-dev dwadashaditya gopishwar rasasthali rasmandal
    praskandan mansarovar govindaswami-tirth imlitala brahmakund-vrindavan`],
  ["govardhan", "गोवर्धन और राधाकुण्ड", `govardhan radhakund shyamkund manasi-ganga govindkund kusum-sarovar haridev sakhisthal
    chandrasarovar shringarmandal annakut apsara-sarovar krishnakund lalitakund brahmakund naradkund gopalkund kusumakar chitrashila
    puchhakund haristhal danghati chakratirth-govardhan sankarshankund arit gantholi vrinda-ashram rudrakund anyor punchhri
    bilchhu-kund dandavati-shila gopalpur-govardhan parasoli`],
  ["barsana", "बरसाना और नन्दगाँव", `barsana nandgaon nandishwar pavan-sarovar sanket sanketvat vihvalkund vrishbhanupur nandigram
    nandishwar-asthani unchagaon triveni dehakund sakhikup sakhigiri bhanokhar kirtisar priyakund dohinikund chikitsavan
    danlila-sthal manlila-sthal vilas-sthal sankari-khor gahvarvan`],
  ["kamyavan", "काम्यवन (कामां)", `kamyavan vimalkund kamsar kashikund gayakund dharmakund lankakund adibadri kameshwar`],
  ["kosi", "कोसी और छाता की ओर", `khadirvan kokilavan sheshshayi dadhigram nandghat`],
  ["mat", "माँट और लोहवन", `mat bhandir bhandirvan bhadravan belvan lohvan`],
  ["gokul", "गोकुल और महावन", `gokul mahavan brihadvan raval ramanreti yamalarjun gopishwar-yamalarjun gop-kup gokulesh baldev
    thakurani-ghat govind-ghat jasoda-ghat gopalpur-raval nandakup chintaharan brahmand-ghat saraswat-kund saraswati-shila vishnukund
    karnakup krishnakund-mahavan naradsthan putana-sthan trinavart-sthan nandaharmya nandageh ramanghat mathuranath-kshetra
    shesh-janmasthan yogmaya-janmasthal`],
  ["braj", "पूरा ब्रज और उसकी सीमा", `vraja mathura-mandal shursen yamuna hasyavan upaharvan jahnuvan bhuvanvan yayavar shaukari-vateshwar`],
  ["agyat", "स्थान ज्ञात या तय नहीं", `kumudvan shrivan kadambkhandi chirghat khelatirth yajnasthal bhojansthal ambikavan saraswati rohit-parvat
    ishikatavi munjatavi brahma-hrad vatsakridanak dirghpur nandavan chakrabhanupur vishakhakund kushvan kundavan motikund
    unmatta-radhasthali dan-nirvartan govindasthal kadambeshwar kshunnahar ramghat sarpasthali vatsaharasthali chaturmukh
    durvasa-sthal brahmaparvat rudraparvat ator chandravati tattvaprakash vatsatirth kamkund balasthan kishorikund akshayavat ramkund
    bhaktabhojan tarkshya-govind gulal-kund govindswami-kadamkhandi mai-ghat gaughat varsh yamun manya shreyask gopik gopavan
    madhushring kunjavan dadhivan rahakridavan venuvan padmavan`],
].map(([key, naam, slugs]) => ({ key, naam, slugs: slugs.split(/\s+/) }));

// वराहपुराण के क्रम में बारह वन।
const BARAH = "madhuvan talvan kumudvan kamyavan bahulavan bhadravan khadirvan mahavan lohvan belvan bhandirvan vrindavan".split(" ");

// दोनों वृक्ष: प्रकार → क्षेत्र → नाम, और क्षेत्र → प्रकार → नाम। हर स्थल दोनों में ठीक एक बार।
export function buildTree(pages, groups) {
  const of = new Map();
  for (const k of KSHETRA) for (const s of k.slugs) {
    if (of.has(s)) throw new Error(`kshetra: ${s} दो बार`);
    if (!pages.some((p) => p.slug === s)) throw new Error(`kshetra: ${s} नाम का पृष्ठ नहीं है`);
    of.set(s, k.key);
  }
  for (const p of pages) if (!of.has(p.slug)) throw new Error(`kshetra: ${p.slug} का क्षेत्र नहीं दिया`);
  const names = (list) => list.map((p) => ({ slug: p.slug, naam: p.naam })).sort((a, b) => a.naam.localeCompare(b.naam, "hi"));
  const branch = (naam, list, order = names) => ({ naam, n: list.length, pages: order(list) });
  const full = (list) => list.filter((b) => b.n);
  const barah = BARAH.map((s) => pages.find((p) => p.slug === s));
  return {
    prakar: full(groups.map(({ key, naam }) => {
      const mine = pages.filter((p) => p.group === key);
      return { naam, n: mine.length, shakha: key === "van"
        ? [branch("बारह प्रमुख वन", barah, (l) => l.map((p) => ({ slug: p.slug, naam: p.naam }))), branch("दूसरे वन", mine.filter((p) => !barah.includes(p)))]
        : full(KSHETRA.map((k) => branch(k.naam, mine.filter((p) => of.get(p.slug) === k.key)))) };
    })),
    kshetra: KSHETRA.map((k) => {
      const mine = pages.filter((p) => of.get(p.slug) === k.key);
      return { naam: k.naam, n: mine.length, shakha: full(groups.map((g) => branch(g.naam, mine.filter((p) => p.group === g.key)))) };
    }),
  };
}

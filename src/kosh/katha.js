// स्थलों की कथाएँ, स्थल के slug से; हर क्षेत्र की अलग फ़ाइल katha/ में।
// नियम: केवल वही जो स्रोत में है; न कल्पना, न पाठक को सम्बोधन।
// bhag: [{ h?, p: [], shlok?: { id, arth? } या { lines, arth }, ant?: [] }]
// kahan: [भाग, स्रोत और श्लोक, SRT-संख्या या कड़ी]; aage: दूसरे स्थलों के slug।
// नया रूप (naya: true): कथा पहले, शोध अलग पृष्ठ पर। star: परत का नाम (शास्त्र, परम्परा, इतिहास);
// chitra: असली पुराना चित्र; sandeh: क्या पक्का नहीं; agla: { slug, baat } अगली कथा; tippani: स्रोत के साथ टिप्पणियाँ।
import fs from "node:fs";
const dir = new URL("./katha/", import.meta.url);
export const katha = {};
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort()) {
  const { default: part } = await import(new URL(f, dir));
  for (const [slug, k] of Object.entries(part)) {
    if (katha[slug]) throw new Error(`katha: ${slug} दो बार लिखा है (${f})`);
    katha[slug] = k;
  }
}

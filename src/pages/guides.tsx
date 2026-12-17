import { guides } from "../data/corporate";
import { ButtonLink, ContentSections, PageHero } from "../components/PageParts";

export default function GuidePage({ page }: { page: keyof typeof guides }) {
  const guide = guides[page];
  return <><PageHero eyebrow={guide.eyebrow} title={guide.title} intro={guide.intro} /><section className="section shell"><div className="max-w-4xl"><ContentSections sections={guide.sections} /><div className="mt-7"><ButtonLink route="contact">Contact AUREX →</ButtonLink></div></div></section></>;
}

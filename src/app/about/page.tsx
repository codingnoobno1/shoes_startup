import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { categoryDefinitions, products } from "@/data/catalog";
import { inr } from "@/lib/money";
import { fetchStoreConfig, resolveMediaUrl } from "@/lib/storefront-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Luca Brasi Brand — About Us",
  description: "Our Philosophy, Meet the Luca Brasi Team, and The Luca Brasi Quality Commitment.",
};

const supportingTeamMembers = [
  {
    initials: "TD",
    name: "Head of Design & Tailoring",
    role: "Apparel Silhouettes & Material Selection",
    bio: "Oversees cotton sateen shirting, structured blazer cuts, and consistent sizing across every seasonal drop.",
  },
  {
    initials: "OP",
    name: "Operations & Dealer Network Lead",
    role: "Quality Control & Pan-India Fulfillment",
    bio: "Directs pre-dispatch inspections, Pan-India courier partnerships, and authorised dealer onboarding across India.",
  },
];

const qualityPillars = [
  {
    step: "01",
    title: "Genuine Material Selection",
    detail: "Full-grain leather hides, long-staple cotton sateen, and fine wool-blend shells chosen for breathability and long wear.",
  },
  {
    step: "02",
    title: "Disciplined Product Development",
    detail: "Balanced lasts, structured collars, reinforced stitching, and cushioned footbeds engineered for real Indian working days.",
  },
  {
    step: "03",
    title: "Multi-Point Inspection Before Dispatch",
    detail: "Every pair and garment passes colour, sizing, finishing, and protective packaging verification before leaving Yamuna Nagar.",
  },
];

export default async function AboutPage() {
  const storeConfig = await fetchStoreConfig();
  const founderName = storeConfig.ownerName?.trim() || "Tarun";
  const founderRole = storeConfig.ownerTitle?.trim() || "Founder & Managing Director, Luca Brasi International";
  const founderBio =
    storeConfig.ownerDescription?.trim() ||
    "Leads Luca Brasi International's product vision, footwear sourcing standards, and nationwide retail & dealership expansion from Yamuna Nagar, Haryana.";
  const founderInitial = founderName.charAt(0).toUpperCase() || "T";
  const founderPhoto = storeConfig.ownerPhotoUrl?.trim() ? resolveMediaUrl(storeConfig.ownerPhotoUrl) : "";

  return (
    <>
      <section className="editorialHero">
        <span className="eyebrow">The Luca Brasi Brand</span>
        <h1>Our Philosophy. Our People.<br /><em>Our Quality.</em></h1>
        <p>
          Luca Brasi International is an international-standard men&apos;s fashion house built around genuine leather footwear, tailored cotton shirts, blazers, and refined everyday essentials.
        </p>
      </section>

      <section className="storyGrid" id="philosophy">
        <div className="storyImage">
          <Image src="/products/navy-blazer.jpg" alt="Luca Brasi tailored menswear" fill sizes="(max-width: 800px) 100vw, 50vw" />
        </div>
        <div className="storyCopy">
          <span className="eyebrow">01 · Our Philosophy</span>
          <h2>Quiet authority,<br />crafted to endure.</h2>
          <p>
            Luca Brasi International began with a straightforward conviction: distinguished menswear should rely on clean proportion, authentic materials, and honest craftsmanship rather than loud branding.
          </p>
          <p>
            Headquartered at 218, Lakshmi Garden, Yamuna Nagar, Haryana, our vision is to bring international formalwear discipline—from full-grain Oxfords to crisp cotton sateen shirts and sharp blazers—directly to modern Indian men and trusted retail partners nationwide.
          </p>
          <Link className="textLink" href="/">Explore the collection <span>→</span></Link>
        </div>
      </section>

      <section className="brandSectionBand" id="team">
        <div className="brandSectionHead">
          <span className="eyebrow">02 · Meet the Luca Brasi Team</span>
          <h2>The people behind the house.</h2>
          <p>Experienced leadership across leather development, tailoring, quality assurance, and Pan-India distribution.</p>
        </div>
        <div className="teamGrid">
          <article className="teamCard">
            {founderPhoto ? (
              <div className="teamAvatar teamAvatarPhoto">
                <Image src={founderPhoto} alt={founderName} width={52} height={52} />
              </div>
            ) : (
              <div className="teamAvatar">{founderInitial}</div>
            )}
            <span className="teamRole">{founderRole}</span>
            <h3>{founderName}</h3>
            <p>{founderBio}</p>
          </article>
          {supportingTeamMembers.map((member) => (
            <article className="teamCard" key={member.name}>
              <div className="teamAvatar">{member.initials}</div>
              <span className="teamRole">{member.role}</span>
              <h3>{member.name}</h3>
              <p>{member.bio}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="brandSectionBand" id="quality">
        <div className="brandSectionHead">
          <span className="eyebrow">03 · The Luca Brasi Quality Commitment</span>
          <h2>Materials, craft &amp; consistency.</h2>
          <p>Every Luca Brasi product is developed to look sharp on day one and earn character season after season.</p>
        </div>
        <div className="qualityGrid">
          {qualityPillars.map((pillar) => (
            <article className="qualityCard" key={pillar.step}>
              <span>{pillar.step}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="brandSectionBand">
        <div className="brandSectionHead">
          <span className="eyebrow">Signature Categories &amp; Launch Edit</span>
          <h2>Built for the complete wardrobe.</h2>
        </div>
        <div className="brandCategoryStrip">
          {categoryDefinitions.filter((c) => c.active).map((cat) => (
            <Link key={cat.slug} href="/" className="brandCatPill">
              <strong>{cat.name}</strong>
              <small>{cat.description}</small>
            </Link>
          ))}
        </div>
        <div className="brandFeaturedRow">
          {products.slice(0, 3).map((item) => (
            <Link key={item.id} href={`/product/${item.slug}`} className="brandFeaturedMini">
              <div className="brandMiniImg"><Image src={item.image} alt={item.name} fill sizes="120px" /></div>
              <div>
                <span>{item.category}</span>
                <strong>{item.name}</strong>
                <small>{inr.format(item.price)} · {item.offer}</small>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { categoryDefinitions, products } from "@/data/catalog";
import { inr } from "@/lib/money";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Luca Brasi Brand — About Us",
  description: "Our Philosophy, Meet the Luca Brasi Team, and The Luca Brasi Quality Commitment.",
};

const teamMembers = [
  {
    photo: "/team/tarun-sharma.png",
    name: "Tarun Sharma",
    role: "Founder",
    bio: "Tarun Sharma, Founder of Luca Brasi International, brings more than 15 years of experience in corporate affairs and public relations. His professional experience includes working with Reliance Industries as a Consultant – Corporate Affairs, bringing an established understanding of corporate relationships, institutional engagement and business environments to the brand. At Luca Brasi, he is focused on building a professionally positioned footwear and apparel brand grounded in credibility, thoughtful growth and long-term business relationships.",
  },
  {
    photo: "/team/deepak-sharma.png",
    name: "Deepak Sharma",
    role: "Quality & Product Consultant",
    bio: "Deepak Sharma, Quality & Product Consultant at Luca Brasi, brings over 20 years of experience in quality management and operational excellence across engineering organisations and multinational environments. His professional experience includes quality roles with Air Liquide, Petrofac and HCL. His expertise spans quality management systems, ISO standards, audits, supplier quality, process improvement and Six Sigma. At Luca Brasi, he guides product quality, supplier evaluation and the development of robust quality practices and standard operating procedures (SOPs).",
  },
];

const qualityPillars = [
  {
    step: "01",
    title: "Carefully Selected Materials",
    detail: "International design is paired with carefully selected materials, refined finishing and comfort across footwear and apparel.",
  },
  {
    step: "02",
    title: "Structured Product Evaluation",
    detail: "Each product is shaped by structured evaluation and quality assurance so it can meet high quality expectations.",
  },
  {
    step: "03",
    title: "Defined Operating Standards",
    detail: "Clearly defined standard operating procedures guide development, supplier coordination, customer experience and B2B partnerships.",
  },
];

export default async function AboutPage() {
  return (
    <>
      <section className="editorialHero">
        <span className="eyebrow">The Luca Brasi Brand</span>
        <h1>Our Philosophy. Our People.<br /><em>Our Quality.</em></h1>
        <p>
          International design, carefully selected materials and dependable quality across footwear and apparel.
        </p>
      </section>

      <section className="storyGrid" id="philosophy">
        <div className="storyImage">
          <Image src="/products/navy-blazer.jpg" alt="Luca Brasi tailored menswear" fill sizes="(max-width: 800px) 100vw, 50vw" />
        </div>
        <div className="storyCopy">
          <span className="eyebrow">01 · Our Philosophy</span>
          <h2>Built on consistency,<br />integrity &amp; detail.</h2>
          <p>
            At Luca Brasi, our philosophy is to bring together international design, carefully selected materials and dependable quality across footwear and apparel. We place particular emphasis on genuine leather footwear, refined finishing, comfort and products made to meet high quality expectations.
          </p>
          <p>
            Our approach is guided by structured product evaluation, quality assurance and clearly defined standard operating procedures (SOPs). These practices inform every part of our business—from product development and supplier coordination to customer experience and B2B partnerships. We believe a strong brand is built through consistency, integrity and attention to detail.
          </p>
          <Link className="textLink" href="/shop">Explore the collection <span>→</span></Link>
        </div>
      </section>

      <section className="brandSectionBand" id="team">
        <div className="brandSectionHead">
          <span className="eyebrow">02 · The People Behind Luca Brasi</span>
          <h2>The people behind the house.</h2>
          <p>Experienced leadership across corporate affairs, quality management, supplier evaluation and product development.</p>
        </div>
        <div className="teamGrid">
          {teamMembers.map((member) => (
            <article className="teamCard" key={member.name}>
              <div className="teamPortrait">
                <Image src={member.photo} alt={`Portrait of ${member.name}`} width={160} height={200} />
              </div>
              <span className="teamRole">{member.role}</span>
              <h3>{member.name}</h3>
              <p>{member.bio}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="brandSectionBand" id="quality">
        <div className="brandSectionHead">
          <span className="eyebrow">03 · Our Quality Approach</span>
          <h2>Standards that support every step.</h2>
          <p>From product development to B2B partnerships, the same quality practices guide how Luca Brasi works.</p>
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
            <Link key={cat.slug} href={`/shop?category=${encodeURIComponent(cat.slug)}`} className="brandCatPill">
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

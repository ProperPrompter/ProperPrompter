
import Link from 'next/link';
export default function HomePage() {
  return (
    <section className="hero">
      <h1>hi. i am proper.</h1>
      <p>Creative storytelling content creator. Character driven videos, brand collabs, and internet worldbuilding.</p>
      <div className="flex">
        <Link href="/videos" className="button">See videos</Link>
        <Link href="/characters" className="button">Meet characters</Link>
      </div>
    </section>
  );
}

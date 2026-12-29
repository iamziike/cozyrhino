import { Campsite } from "@/components/campsite";
import { ContactRoom } from "@/components/contact-room";
import { Ladder } from "@/components/ladder";
import { site } from "@/constants/site";

export default function HomePage() {
  return (
    <>
      <main>
        <Campsite />
        <div className="mx-auto max-w-5xl px-5">
          <Ladder />
          <ContactRoom />
        </div>
      </main>
      <footer className="px-5 py-12 text-center text-xl text-cream">
        © {new Date().getFullYear()} {site.name}
      </footer>
    </>
  );
}

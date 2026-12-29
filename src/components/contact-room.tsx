import { Lantern } from "@/components/lantern";
import { Mailbox } from "@/components/mailbox";
import { site } from "@/constants/site";

export function ContactRoom() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="group relative overflow-hidden text-(--wall-text) pixel-corners bg-wall"
    >
      <Lantern />
      <div className="relative flex flex-col justify-between gap-8 px-6 pt-10 sm:flex-row sm:items-end sm:px-12 sm:pt-14">
        <div className="sm:pb-14">
          <h2 id="contact-title" className="text-5xl sm:text-7xl">
            Say hello
          </h2>
          <p className="mt-4 max-w-sm text-2xl max-sm:pr-20">
            Found a bug, have an idea, or want to work together? Write to me.
          </p>
          <a href={`mailto:${site.email}`} className="mt-8 pixel-button">
            {site.email}
          </a>
          <p className="mt-6">
            <a
              href={site.githubUrl}
              className="text-2xl underline decoration-[3px] underline-offset-4 hover:no-underline"
            >
              GitHub
            </a>
          </p>
        </div>
        <Mailbox />
      </div>
      <div className="relative h-[calc(8*var(--pixel))] bg-bark" />
    </section>
  );
}

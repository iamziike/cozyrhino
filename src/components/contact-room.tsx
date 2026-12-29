import { Mailbox } from "@/components/mailbox";
import { Room } from "@/components/room";
import { site } from "@/constants/site";

export function ContactRoom() {
  return (
    <Room id="contact" title="Say hello" wallClassName="bg-peach">
      <div className="group mt-4 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="sm:pb-12">
          <p className="max-w-sm text-2xl">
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
    </Room>
  );
}

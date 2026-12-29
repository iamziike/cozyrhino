import { PixelArt } from "@/components/pixel-art";
import { Room } from "@/components/room";
import { computer, gameConsole } from "@/sprites/burrow";

const crafts = [
  {
    name: "Apps",
    description: "Small tools for things you do every day.",
    picture: computer
  },
  {
    name: "Games",
    description: "Something to play when the work is done.",
    picture: gameConsole
  }
];

export function WorkshopRoom() {
  return (
    <Room id="workshop" title="The workshop" wallClassName="bg-honey">
      <ul className="mt-8 grid gap-12 sm:grid-cols-2">
        {crafts.map(({ name, description, picture }) => (
          <li key={name} className="flex flex-col justify-between gap-8">
            <div>
              <h3 className="font-pixel text-4xl leading-none">{name}</h3>
              <p className="mt-2 max-w-xs text-lg text-balance">
                {description}
              </p>
            </div>
            <PixelArt rows={picture} />
          </li>
        ))}
      </ul>
    </Room>
  );
}

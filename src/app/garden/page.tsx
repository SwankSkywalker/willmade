import type { Metadata } from "next";
import { garden } from  "#site/content";
import { Doorway, GardenAnnouncer } from "@/components/garden/doorway";
import { MDXContent } from "@/components/mdx-components";
import { formatDate} from "@/lib/utils";

export const metadata: Metadata = {
  title: "Garden | Willmade",
  description: "Doorways to a room you didn't know existed.",
};

export default function GardenPage() {
  const plants = garden
    .filter((plant) => plant.published)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="container relative max-w-5xl px-4 py-6 sm:px-8 lg:py-10">
      <p
        lang="ja"
        aria-hidden="true"
        className="absolute right-8 top-10 hidden text-2xl text-muted-foreground [writing-mode:vertical-rl] lg:block"
      >
        庭
      </p>
      <h1 className="text-4xl font-black italic lg:text-5xl">Garden</h1>
      <p className="mt-4 text-xl font-bold text-muted-foreground">
        doorways to a room that doesn&apos;t exist.
      </p>
      <GardenAnnouncer />

      {plants.length > 0 ? (
        <ul className="mt-12 space-y-24 border-l-[3px] border-[#6BAFA0] pl-4 sm:pl-8 lg:space-y-40">
          {plants.map((plant) => (
            <li key={plant.slug} className="lg:even:pl-48">
              <Doorway
                title={plant.title}
                description={plant.description}
                door={plant.door}
                world={plant.world}
                layers={plant.layers}
              >
                <h2 className="text-2xl font-bold">{plant.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  <time dateTime={plant.date}>{formatDate(plant.date)}</time>
                  {" . "}
                  {plant.stage}
                </p>
                <div className="prose mt-4 dark:prose-invert">
                  <MDXContent code={plant.body} />
                </div>
              </Doorway>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-12">nothing sowed.</p>
      )}
    </div>
  );
}

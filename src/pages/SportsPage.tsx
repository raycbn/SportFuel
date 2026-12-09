import { useParams } from "react-router-dom";
import { FuelLink as Link } from "@/components/FuelLink";
import { Seo, breadcrumbLd } from "@/components/Seo";
import type { SportId } from "@/features/nutrition-engine";
import { SPORT_LABELS } from "@/lib/labels";
import { ft, useFt } from "@/i18n";

const getPages = (): Record<string, { sport: SportId; intro: string; extra: string; points: string[] }> => ({
  cycling: {
    sport: "cycling",
    intro: ft("ui.d00db2b"),
    extra: ft("ui.f93f46d"),
    points: [ft("ui.39a2fe6"), ft("ui.f435754"), ft("ui.5cabd47")],
  },
  running: {
    sport: "running",
    intro: ft("ui.d003b7a"),
    extra: ft("ui.69c1271"),
    points: [ft("ui.76696c3"), ft("ui.618f1cc"), ft("ui.e6477b1")],
  },
  trail: {
    sport: "trail",
    intro: ft("ui.2c0cb2f"),
    extra: ft("ui.43e8bc9"),
    points: [ft("ui.50dc7ce"), ft("ui.a8327c2"), ft("ui.45736d3")],
  },
  hiking: {
    sport: "hiking",
    intro: ft("ui.b0f835b"),
    extra: ft("ui.d099fb2"),
    points: [
      ft("ui.948e231"),
      ft("ui.0ba8e89"),
      ft("ui.af72f8f"),
    ],
  },
  triathlon: {
    sport: "triathlon",
    intro: ft("ui.a62568f"),
    extra: ft("ui.69b6cd4"),
    points: [
      ft("ui.b23906b"),
      ft("ui.183bc7c"),
      ft("ui.ca39e9d"),
    ],
  },
  football: {
    sport: "football",
    intro: ft("ui.62d6c32"),
    extra: ft("ui.2d19a4c"),
    points: [
      ft("ui.1ad6a0c"),
      ft("ui.9c60317"),
      ft("ui.c4e93c3"),
    ],
  },
});

export function SportsIndexPage() {
  useFt();
  return (
    <div className="sf-container py-12">
      <Seo title={ft("ui.e77dae3")} description={ft("ui.4a99dc8")} path="/sports" />
      <h1 className="font-display text-4xl">{ft("ui.a6706ea")}</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {Object.entries(getPages()).map(([slug, page]) => (
          <Link key={slug} to={`/sports/${slug}`} className="sf-card p-5">
            <h2 className="font-display text-2xl">{SPORT_LABELS[page.sport]}</h2>
            <p className="mt-2 text-sm text-ink-700">{page.intro}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SportDetailPage() {
  useFt();
  const { slug } = useParams();
  const page = slug ? getPages()[slug] : undefined;
  if (!page) {
    return (
      <div className="sf-container py-16">
        <h1 className="font-display text-3xl">{ft("ui.3843277")}</h1>
        <p className="mt-3">{ft("ui.328e7f0")}</p>
        <Link to="/sports" className="mt-4 inline-block text-fuel-700">
          {ft("ui.84a715a")}
        </Link>
      </div>
    );
  }
  return (
    <div className="sf-container max-w-3xl py-12">
      <Seo
        title={ft("ui.sport.metaTitle", { sport: SPORT_LABELS[page.sport] })}
        description={page.intro}
        path={`/sports/${slug}`}
        jsonLd={[breadcrumbLd([{ name: ft("ui.4f70d8c"), path: "/" }, { name: ft("ui.a6706ea"), path: "/sports" }, { name: SPORT_LABELS[page.sport], path: `/sports/${slug}` }])]}
      />
      <h1 className="font-display text-4xl">{SPORT_LABELS[page.sport]}</h1>
      <p className="mt-4 text-lg text-ink-700">{page.intro}</p>
      <p className="mt-4">{page.extra}</p>
      <ul className="mt-6 list-disc space-y-2 pl-5 text-ink-700">
        {page.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <Link to={`/planner?sport=${page.sport}`} className="sf-btn mt-8 inline-flex bg-fuel-600 text-white">
        {ft("ui.sport.createFor", { sport: SPORT_LABELS[page.sport].toLowerCase() })}
      </Link>
    </div>
  );
}

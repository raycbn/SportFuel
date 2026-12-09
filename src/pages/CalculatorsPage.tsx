import { FuelLink as Link } from "@/components/FuelLink";
import { Seo, breadcrumbLd } from "@/components/Seo";
import { ft, useFt } from "@/i18n";

const items = () => [
  { to: "/calculadora-carbohidratos-deporte", title: ft("ui.53078be"), text: ft("ui.8747d27") },
  { to: "/calculadora-hidratacion-deporte", title: ft("ui.9a0cc67"), text: ft("ui.5aaa829") },
  { to: "/calculators/sweat-rate", title: ft("ui.69cd1f3"), text: ft("ui.f1568cc") },
  { to: "/planner", title: ft("ui.b0360f2"), text: ft("ui.e5f4083") },
];

export function CalculatorsPage() {
  useFt();
  return (
    <div className="sf-container py-12">
      <Seo
        title={ft("ui.6a5702a")}
        description={ft("ui.6c18a78")}
        path="/calculators"
        jsonLd={[breadcrumbLd([{ name: ft("ui.4f70d8c"), path: "/" }, { name: ft("ui.394cc85"), path: "/calculators" }])]}
      />
      <h1 className="font-display text-4xl">{ft("ui.394cc85")}</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {items().map((item) => (
          <Link key={item.to} to={item.to} className="sf-card p-6">
            <h2 className="font-display text-2xl">{item.title}</h2>
            <p className="mt-2 text-ink-700">{item.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

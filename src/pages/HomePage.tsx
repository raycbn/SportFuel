import { FuelLink as Link } from "@/components/FuelLink";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { Seo, faqLd, webAppLd } from "@/components/Seo";
import { ft, useFt } from "@/i18n";

const faqs = () => [
  {
    q: ft("ui.86f7d75"),
    a: ft("ui.8b7ddbc"),
  },
  {
    q: ft("ui.ead4a27"),
    a: ft("ui.eb837bc"),
  },
  {
    q: ft("ui.4ae676f"),
    a: ft("ui.0024161"),
  },
  {
    q: ft("ui.d119b8c"),
    a: ft("ui.eacd2cc"),
  },
];

export function HomePage() {
  useFt();
  return (
    <>
      <Seo
        title={ft("ui.c71d819")}
        description={ft("ui.1263f52")}
        path="/"
        jsonLd={[webAppLd(), faqLd(faqs())]}
      />
      <section className="bg-ink-900 text-white">
        <div className="sf-container grid gap-10 py-16 md:grid-cols-[1.2fr_0.8fr] md:items-center md:py-24">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-fuel-300">{ft("ui.d4f4f8c")}</p>
            <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{ft("ui.d93a266")}</h1>
            <p className="mt-4 max-w-xl text-lg text-white/75">
              {ft("ui.279f3f1")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/planner" className="sf-btn bg-fuel-500 text-center text-white hover:bg-fuel-400">
                {ft("ui.7f3204a")}
              </Link>
              <Link to="/calculators" className="sf-btn border border-white/20 text-center">
                {ft("ui.c484f5e")}
              </Link>
            </div>
          </div>
          <div className="sf-card p-6 text-ink-900">
            <p className="text-xs uppercase tracking-wide text-fuel-700">{ft("ui.26ddead")}</p>
            <p className="mt-2 font-display text-2xl">{ft("ui.ae939ef")}</p>
            <p className="mt-3 text-sm">{ft("ui.3ef3de5")}</p>
            <p className="mt-4 text-xs text-ink-700">{ft("ui.2dd2838")}</p>
          </div>
        </div>
      </section>

      <section className="sf-container grid gap-6 py-14 md:grid-cols-3">
        {[
          [ft("ui.46dc9d4"), ft("ui.a34bd4a")],
          [ft("ui.3695651"), ft("ui.de40958")],
          [ft("ui.90ec4e4"), ft("ui.3759139")],
        ].map(([title, text]) => (
          <article key={title} className="sf-card p-6">
            <h2 className="font-display text-xl">{title}</h2>
            <p className="mt-2 text-ink-700">{text}</p>
          </article>
        ))}
      </section>

      <section className="bg-white py-14">
        <div className="sf-container">
          <h2 className="font-display text-3xl">{ft("ui.a6706ea")}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {(
              [
                ["/sports/cycling", ft("ui.b8cb317")],
                ["/sports/running", ft("ui.73989d9")],
                ["/sports/trail", ft("ui.4c9c67f")],
                ["/sports/hiking", ft("ui.7ae0d48")],
                ["/sports/triathlon", ft("ui.e68678c")],
                ["/sports/football", ft("ui.277364c")],
              ] as const
            ).map(([to, label]) => (
              <Link key={to} to={to} className="sf-card p-5 font-semibold hover:border-fuel-400">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sf-container grid gap-6 py-14 md:grid-cols-2">
        <article className="sf-card p-6">
          <h2 className="font-display text-2xl">{ft("ui.394cc85")}</h2>
          <ul className="mt-4 space-y-2">
            <li>
              <Link className="text-fuel-700 underline" to="/calculadora-carbohidratos-deporte">
                {ft("ui.53078be")}
              </Link>
            </li>
            <li>
              <Link className="text-fuel-700 underline" to="/calculadora-hidratacion-deporte">
                {ft("ui.9a0cc67")}
              </Link>
            </li>
            <li>
              <Link className="text-fuel-700 underline" to="/calculadora-tasa-sudoracion">
                {ft("ui.69cd1f3")}
              </Link>
            </li>
          </ul>
        </article>
        <article className="sf-card p-6">
          <h2 className="font-display text-2xl">{ft("ui.bf0c097")}</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-700">
            <li>{ft("ui.33d8386")}</li>
            <li>{ft("ui.5fc9332")}</li>
            <li>{ft("ui.feb95ea")}</li>
            <li>{ft("ui.e0f201a")}</li>
          </ul>
        </article>
      </section>

      <section className="bg-white py-14">
        <div className="sf-container">
          <h2 className="font-display text-3xl">{ft("ui.049a2f6")}</h2>
          <p className="mt-3 max-w-3xl text-ink-700">
            {ft("ui.b38ee0b")}
          </p>
          <Link to="/blog" className="mt-4 inline-block font-semibold text-fuel-700">
            {ft("ui.a4df24f")}
          </Link>
        </div>
      </section>

      <section className="sf-container py-14">
        <h2 className="font-display text-3xl">{ft("ui.a4d114c")}</h2>
        <dl className="mt-6 space-y-4">
          {faqs().map((faq) => (
            <div key={faq.q} className="sf-card p-5">
              <dt className="font-semibold">{faq.q}</dt>
              <dd className="mt-2 text-ink-700">{faq.a}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8">
          <DisclaimerBanner />
        </div>
        <div className="mt-8 text-center">
          <Link to="/planner" className="sf-btn inline-flex bg-fuel-600 text-white">
            {ft("ui.7f3204a")}
          </Link>
        </div>
      </section>
    </>
  );
}

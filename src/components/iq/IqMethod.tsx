import { BookOpen, FlaskConical, ShieldCheck } from "lucide-react";

import { useI18n } from "@/lib/i18n/preferences";
import { DOMAINS } from "@/lib/iq/types";

/** Published sources behind the test's structure. Titles stay in the original language. */
const REFERENCES = [
  "Carroll, J. B. (1993). Human Cognitive Abilities: A Survey of Factor-Analytic Studies. Cambridge University Press.",
  "McGrew, K. S. (2009). CHC theory and the human cognitive abilities project: Standing on the shoulders of the giants of psychometric intelligence research. Intelligence, 37(1), 1–10.",
  "Condon, D. M., & Revelle, W. (2014). The International Cognitive Ability Resource: Development and initial validation of a public-domain measure. Intelligence, 43, 52–64.",
  "Naglieri, J. A., et al. (2004). Psychological testing on the Internet: New problems, old issues. American Psychologist, 59(3), 150–162.",
];

/** Explains, in plain words, what the test is built on and what it cannot claim to be. */
export function IqMethod() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="iq-method" className="panel space-y-6 p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose text-primary">
          <FlaskConical className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="iq-method" className="text-xl font-extrabold text-foreground">
            {t("iq.m.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("iq.m.intro")}</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <caption className="sr-only">{t("iq.m.tableCaption")}</caption>
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground uppercase">
              <th scope="col" className="py-2 pr-3 font-bold">
                {t("iq.m.colPart")}
              </th>
              <th scope="col" className="py-2 pr-3 font-bold">
                {t("iq.m.colChc")}
              </th>
              <th scope="col" className="py-2 font-bold">
                {t("iq.m.colTask")}
              </th>
            </tr>
          </thead>
          <tbody>
            {DOMAINS.map((domain) => (
              <tr key={domain} className="border-b border-border/60 align-top">
                <th scope="row" className="py-2 pr-3 font-bold text-foreground">
                  {t(`iq.d.${domain}`)}
                </th>
                <td className="py-2 pr-3 text-foreground">{t(`iq.m.chc.${domain}`)}</td>
                <td className="py-2 text-muted-foreground">{t(`iq.dHint.${domain}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-xl bg-surface-2 p-4">
          <h3 className="flex items-center gap-2 font-extrabold text-foreground">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            {t("iq.m.scoreTitle")}
          </h3>
          <p className="text-sm text-muted-foreground">{t("iq.m.scoreText")}</p>
        </div>
        <div className="space-y-2 rounded-xl bg-surface-2 p-4">
          <h3 className="flex items-center gap-2 font-extrabold text-foreground">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            {t("iq.m.notTitle")}
          </h3>
          <p className="text-sm text-muted-foreground">{t("iq.m.notText")}</p>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="flex items-center gap-2 font-extrabold text-foreground">
          <BookOpen className="size-4 text-primary" aria-hidden="true" />
          {t("iq.m.refs")}
        </h3>
        <ul className="list-disc space-y-1 pl-5 text-[13px] text-muted-foreground">
          {REFERENCES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

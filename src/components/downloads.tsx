// Numbered step heading on the Deployment page.
export const StepHead = ({ n, title, sub }: { n: number; title: string; sub?: string }) => (
  <div className="stephead"><span className="n" aria-hidden="true">{n}</span><div><h2>{title}</h2>{sub && <p className="small muted">{sub}</p>}</div></div>
);

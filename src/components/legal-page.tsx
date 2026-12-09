import { Container } from "@/components/layout/container";

export function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated?: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <Container className="max-w-3xl py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      {updated && <p className="mt-2 text-sm text-muted-foreground">Last updated: {updated}</p>}
      {intro && <p className="mt-4 text-lg leading-8 text-slate-600">{intro}</p>}
      <div className="prose-content mt-6">{children}</div>
    </Container>
  );
}

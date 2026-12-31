import type { Metadata } from "next";
import { EmptyState } from "@/components/ui";
import { createAdminClient } from "@/utils/supabase/admin";

export const metadata: Metadata = {
  title: "Feedback",
};

export default async function AdminFeedbackPage() {
  const admin = createAdminClient();

  const { data } = await admin
    .from("feedback")
    .select("id, message, status, created_at, profiles(email, full_name)")
    .order("created_at", { ascending: false })
    .limit(200);

  const feedbacks = data ?? [];

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h1 className="font-display text-display-md tracking-[-0.03em] text-ink">
          Feedback
        </h1>
        <p className="mt-0.5 text-[15px] font-medium text-ink-muted">
          Sugestões e comentários enviados pelos usuários no painel.
        </p>
      </div>

      <section className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-surface p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-semibold text-ink">
            Sugestões dos usuários
          </h2>
          <span className="inline-flex h-5 items-center rounded-md bg-accent-soft px-2 text-caption leading-none font-semibold text-accent-text">
            {feedbacks.length}
          </span>
        </div>

        {feedbacks.length === 0 ? (
          <EmptyState
            icon="mail"
            title="Nenhuma sugestão enviada ainda"
            text="Quando os usuários enviarem sugestões pelo painel, elas aparecerão aqui."
          />
        ) : (
          <div className="divide-y divide-line">
            {feedbacks.map((f) => {
              const prof = Array.isArray(f.profiles)
                ? f.profiles[0]
                : f.profiles;
              const isBrandRequest = f.message.startsWith(
                "[SOLICITAÇÃO DE MARCA:",
              );
              return (
                <div key={f.id} className="flex flex-col gap-1 py-3">
                  <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-ink-muted">
                    <div className="flex items-center gap-2">
                      {isBrandRequest && (
                        <span className="inline-flex h-5 items-center rounded-md bg-warning-soft px-2 text-caption leading-none font-semibold text-warning">
                          Solicitação de marca
                        </span>
                      )}
                      <span className="font-semibold text-ink-soft">
                        {prof?.full_name || prof?.email || "Visitante"}
                      </span>
                    </div>
                    <span className="tabular-nums">
                      {new Date(f.created_at).toLocaleString("pt-BR")}
                    </span>
                  </div>
                  <p className="text-[14px] whitespace-pre-wrap text-ink">
                    {f.message}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

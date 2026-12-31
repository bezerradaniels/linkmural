"use client";

import { setFeedbackReviewedAction } from "@/app/(site)/admin/actions";
import { useAdminAction } from "@/components/admin/useAdminAction";
import { Button } from "@/components/ui";

const READ = "Sugestão marcada como lida";
const UNREAD = "Sugestão marcada como nova";

export function FeedbackReviewButton({
  id,
  author,
  reviewed,
}: {
  id: string;
  author: string;
  reviewed: boolean;
}) {
  const { run, busyKey } = useAdminAction();
  const label = reviewed ? "Marcar como nova" : "Marcar como lida";
  return (
    <Button
      variant="outline"
      loading={busyKey === id}
      aria-label={`${label}: sugestão de ${author}`}
      onClick={() =>
        run(
          id,
          () => setFeedbackReviewedAction(id, !reviewed),
          reviewed ? UNREAD : READ,
          {
            action: () => setFeedbackReviewedAction(id, reviewed),
            successMessage: reviewed ? READ : UNREAD,
          },
        )
      }
    >
      {label}
    </Button>
  );
}

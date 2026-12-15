import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";
import { createLeadPostController } from "@/lib/leadpost";

export default function LeadPostTracker() {
  const router = useRouter();
  useEffect(() => {
    const controller = createLeadPostController();
    // Runs before push/replace/pop navigation commits, including programmatic navigation.
    const unblock = router.history.block({
      blockerFn: ({ nextLocation }) => {
        controller.beforeNavigate(nextLocation.href);
        return false;
      },
      enableBeforeUnload: false,
    });
    const unsubscribe = router.subscribe("onResolved", controller.refresh);
    return () => { unblock(); unsubscribe(); controller.dispose(); };
  }, [router]);
  return null;
}
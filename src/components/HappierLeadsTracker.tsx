import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";
import { createHappierLeadsController } from "@/lib/happierleads";

export default function HappierLeadsTracker() {
  const router = useRouter();
  useEffect(() => {
    const controller = createHappierLeadsController();
    // Runs before push/replace/pop navigation commits; a true result cancels the in-app
    // page change because the controller has started a full page load instead.
    const unblock = router.history.block({
      blockerFn: ({ nextLocation }) => controller.beforeNavigate(nextLocation.href),
      enableBeforeUnload: false,
    });
    const unsubscribe = router.subscribe("onResolved", controller.refresh);
    return () => { unblock(); unsubscribe(); controller.dispose(); };
  }, [router]);
  return null;
}

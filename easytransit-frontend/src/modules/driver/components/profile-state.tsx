"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { LoadingBlock } from "@/components/ui/spinner";
import { useDriver } from "../driver-context";

/**
 * Shared handling for the three non-ready profile states. Returns null when
 * the profile is loaded and the caller should render its own content.
 */
export function ProfileStateGate({ onSetup }: { onSetup?: () => void }) {
  const { profile, loading, error, profileMissingSuspected, reload } = useDriver();

  if (loading) return <LoadingBlock label="Loading your profile" />;
  if (profile) return null;

  if (profileMissingSuspected) {
    return (
      <Alert
        tone="warning"
        title="Your profile could not be loaded"
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={reload}>
              Try again
            </Button>
            {onSetup && <Button onClick={onSetup}>Set up my profile</Button>}
          </div>
        }
      >
        The server returned an error instead of your profile. This is what happens when no profile has been saved yet,
        but it can also be a temporary fault. If you have already saved a profile, try again instead of setting it up
        again, because saving replaces your vehicle photographs and restarts verification.
      </Alert>
    );
  }

  return (
    <Alert
      tone="error"
      title="Could not load your profile"
      action={
        <Button variant="secondary" onClick={reload}>
          Try again
        </Button>
      }
    >
      {error?.message ?? "Unknown error."}
    </Alert>
  );
}

"use client";

import { useState } from "react";
import { PageHeader, Section, DescriptionList } from "@/components/ui/page-header";
import { Alert } from "@/components/ui/alert";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProfileForm } from "@/modules/driver/components/profile-form";
import { ProfileStateGate } from "@/modules/driver/components/profile-state";
import { useDriver } from "@/modules/driver/driver-context";

export default function DriverProfilePage() {
  const { profile, loading, reload } = useDriver();
  const [setupRequested, setSetupRequested] = useState(false);

  const showSetup = !loading && !profile && setupRequested;

  return (
    <>
      <PageHeader
        title="Profile and vehicle"
        description="Your contact details, vehicle information and photographs. Administrators see these when they verify you."
      />

      {!profile && !showSetup && <ProfileStateGate onSetup={() => setSetupRequested(true)} />}

      {showSetup && (
        <Section title="Set up your profile">
          <ProfileForm
            existing={null}
            onSaved={() => {
              setSetupRequested(false);
              reload();
            }}
          />
        </Section>
      )}

      {profile && (
        <div className="space-y-6">
          <Section title="Verification status">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={profile.vehicle.verificationStatus} />
              <span className="text-sm text-ink-soft">
                {profile.vehicle.verificationStatus === "approved"
                  ? "You can go online and publish journeys."
                  : profile.vehicle.verificationStatus === "rejected"
                    ? "An administrator rejected your verification."
                    : "An administrator has not approved you yet."}
              </span>
            </div>
            {profile.vehicle.verificationStatus === "rejected" && profile.vehicle.verificationNotes && (
              <Alert tone="error" title="Administrator feedback" className="mt-4">
                {profile.vehicle.verificationNotes}
              </Alert>
            )}
          </Section>

          <Section title="Account">
            <DescriptionList
              items={[
                { label: "Full name", value: profile.fullName },
                { label: "Email address", value: profile.email ?? "Not available" },
                { label: "Phone number", value: profile.phoneNumber },
                { label: "Vehicle plate number", value: profile.vehicle.plateNumber },
                { label: "Passenger seats", value: profile.vehicle.passengerSeats },
              ]}
            />
          </Section>

          <Section title="Edit profile and vehicle">
            <ProfileForm existing={profile} onSaved={reload} />
          </Section>
        </div>
      )}
    </>
  );
}

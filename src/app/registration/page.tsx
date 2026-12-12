"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PixelButton from "@/components/ui/PixelButton";
import TeamView from "@/components/registration/TeamView";
import RegistrationForm from "@/components/registration/RegistrationForm";
import RegistrationMaintenance, { MAINTENANCE_MODE } from "@/components/registration/RegistrationMaintenance";
import { useRegistration } from "@/hooks/useRegistration";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { getScheduledRegistrationState } from "@/lib/site";


export default function RegistrationPage() {
  const {
    phase, setPhase, error, serverError, team, teamName, setTeamName, members, setMembers, fieldErrors,
    startGoogleLogin, isGoogleLoading, googleError, checkTeam, submitRegistration,
    deleteTeam, startEditing, logout, handleBlur,
    dataSharingConsent, setDataSharingConsent, rulesAccepted, setRulesAccepted
  } = useRegistration();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const router = useRouter();
  const isLoggedIn = phase !== "idle" && phase !== "checking" && phase !== "error";

  // Check if registration is closed/upcoming and redirect accordingly
  useEffect(() => {
    async function checkRegistrationStatus() {
      try {
        const res = await fetch("/api/registration/status");
        const data = await res.json().catch(() => null);
        if (data && typeof data.registration_open === "boolean") {
          const isUpcoming = data.registration_state === "upcoming";
          if (!data.registration_open && (phase === "noTeam" || (isUpcoming && phase === "idle"))) {
            router.replace("/registration-closed");
          }
          return;
        }
      } catch (e) {
        // Fallback to automatic schedule below
      }

      const scheduledState = getScheduledRegistrationState();
      if (scheduledState === "upcoming" && (phase === "idle" || phase === "noTeam")) {
        router.replace("/registration-closed");
      } else if (scheduledState === "closed" && phase === "noTeam") {
        router.replace("/registration-closed");
      }
    }
    checkRegistrationStatus();
  }, [phase, router]);

  // Show maintenance page if:
  // 1. MAINTENANCE_MODE flag is true (manual toggle)
  // 2. Server returned 503 (maintenance) or 500+ (server error)
  const showMaintenancePage = MAINTENANCE_MODE || serverError !== null;

  // If maintenance mode is on, show maintenance page for ALL states
  if (showMaintenancePage) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar
          isLoggedIn={false}
          showAuthButton={false}
          onSignIn={startGoogleLogin}
        />
        <main className="flex-grow bg-dots-about relative overflow-hidden">
          <div className="container-lg py-12 relative z-10 px-4">
            <header className="text-center mb-10">
              <h1 className="font-pixel text-4xl sm:text-6xl text-teal-bright pixel-outline drop-shadow-sm">
                REGISTRATION
              </h1>
              <div className="h-1 w-24 bg-teal-bright mx-auto mt-4 rounded-full opacity-60"></div>
            </header>
            <div className="rounded-xl2 border border-line/60 bg-white shadow-soft transition-all duration-300 hover:shadow-lg p-5 sm:p-12">
              <RegistrationMaintenance />
              {/* Show retry button if it's a server error (not manual maintenance) */}
              {serverError && !MAINTENANCE_MODE && (
                <div className="mt-6 text-center">
                  <button
                    onClick={checkTeam}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-teal-bright text-white font-pixel text-sm rounded-lg hover:bg-teal-600 transition-colors"
                  >
                    TRY AGAIN
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar
        isLoggedIn={isLoggedIn}
        showAuthButton={true}
        onSignIn={startGoogleLogin}
      />
      <main className="flex-grow bg-dots-about relative overflow-hidden">
        <div className="container-lg py-12 relative z-10 px-4">
          <header className="text-center mb-10">
            <h1 className="font-pixel text-4xl sm:text-6xl text-teal-bright pixel-outline drop-shadow-sm">
              REGISTRATION
            </h1>
            <div className="h-1 w-24 bg-teal-bright mx-auto mt-4 rounded-full opacity-60"></div>
          </header>

          {(error || googleError) && (
            <div className="mb-8 rounded-2xl border border-red/20 bg-red/5 p-4 text-sm text-red font-semibold text-center animate-pulse">
              {error || googleError}
            </div>
          )}

          <div className="rounded-xl2 border border-line/60 bg-white shadow-soft transition-all duration-300 hover:shadow-lg p-5 sm:p-12">
            {phase === "idle" && (
              <div className="flex flex-col items-center gap-8 text-center py-8">
                <div className="bg-teal-bright/10 p-6 rounded-full mb-2">
                  <div className="w-12 h-12 rounded-full bg-teal-bright animate-bounce" style={{ animationDuration: "3s" }} />
                </div>
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-ink font-pixel">Welcome, Contestant!</h2>
                  <p className="text-muted max-w-md mx-auto font-medium">
                    To assume your position in the NUCPA, please authenticate with your Google account.
                  </p>
                </div>
                <div className="flex flex-row flex-wrap justify-center gap-4 mt-2">
                  <PixelButton onClick={startGoogleLogin} variant="primary" size="sm">
                    {isGoogleLoading ? "CONNECTING..." : "GOOGLE LOGIN"}
                  </PixelButton>
                  <PixelButton href="/" variant="outline-red" size="sm">
                    RETURN HOME
                  </PixelButton>
                </div>
              </div>
            )}

            {phase === "checking" && (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-16 h-16 border-4 border-teal-bright border-t-transparent rounded-full animate-spin"></div>
                <p className="text-ink font-pixel animate-pulse">ACCESSING CONTEST RECORDS...</p>
              </div>
            )}

            {phase === "hasTeam" && team && (
              <TeamView
                team={team}
                onLogout={logout}
                onEdit={startEditing}
                onDelete={() => setIsDeleteModalOpen(true)}
                onRefresh={checkTeam}
              />
            )}

            {(phase === "noTeam" || phase === "editing") && (
              <RegistrationForm
                isEditing={phase === "editing"}
                applicationStatus={team?.application_status}
                teamName={teamName}
                setTeamName={setTeamName}
                members={members}
                setMembers={setMembers}
                fieldErrors={fieldErrors}
                onSubmit={submitRegistration}
                onLogout={logout}
                onCancel={phase === "editing" ? () => setPhase("hasTeam") : undefined}
                onBlurField={handleBlur}
                rulesAccepted={rulesAccepted}
                setRulesAccepted={setRulesAccepted}
                dataSharingConsent={dataSharingConsent}
                setDataSharingConsent={setDataSharingConsent}
              />
            )}

            {phase === "error" && (
              <div className="text-center py-12">
                <p className="font-pixel text-red font-bold text-lg mb-6">Something went wrong.</p>
                <div className="flex flex-wrap justify-center gap-4">
                  <PixelButton onClick={checkTeam} variant="primary" size="sm">
                    RETRY
                  </PixelButton>
                  <PixelButton onClick={logout} variant="ghost" size="sm">
                    LOGOUT SESSION
                  </PixelButton>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="WITHDRAW REGISTRATION?"
        message="Are you sure you want to withdraw your registration? This will remove all your data and you will need to register again."
        onConfirm={() => {
          setIsDeleteModalOpen(false);
          deleteTeam();
        }}
        confirmText="YES, WITHDRAW"
        cancelText="KEEP TEAM"
      />

      <Footer />
    </div>
  );
}

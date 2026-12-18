"use client";

import { useState, useCallback } from "react";
import { TeamDetails } from "@/data/registration";

export type DashboardRole = "ADMIN" | "STAFF";

export function useAdmin() {
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
    const [adminRole, setAdminRole] = useState<DashboardRole | null>(null);
    const [adminEmail, setAdminEmail] = useState<string | null>(null);
    const [canDeleteTeam, setCanDeleteTeam] = useState<boolean>(false);
    const [canToggleRegistration, setCanToggleRegistration] = useState<boolean>(false);
    const [canToggleAttendance, setCanToggleAttendance] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [teams, setTeams] = useState<TeamDetails[]>([]);
    const [registrationOpen, setRegistrationOpen] = useState<boolean | null>(null);
    const [autoRegistrationSchedule, setAutoRegistrationSchedule] = useState<boolean | null>(null);
    const [attendanceConfirmationOpen, setAttendanceConfirmationOpen] = useState<boolean | null>(null);

    const checkAdminStatus = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/registration/check-admin/");
            if (res.ok) {
                const data = await res.json();
                setIsAdmin(Boolean(data.is_admin));
                setAdminRole(data.role === "ADMIN" || data.role === "STAFF" ? data.role : null);
                setAdminEmail(data.email || null);
                setCanDeleteTeam(Boolean(data.can_delete_team));
                setCanToggleRegistration(Boolean(data.can_toggle_registration));
                setCanToggleAttendance(Boolean(data.can_toggle_attendance));
            } else {
                setIsAdmin(false);
                setAdminRole(null);
                setAdminEmail(null);
                setCanDeleteTeam(false);
                setCanToggleRegistration(false);
                setCanToggleAttendance(false);
            }
        } catch {
            setIsAdmin(false);
            setAdminRole(null);
            setAdminEmail(null);
            setCanDeleteTeam(false);
            setCanToggleRegistration(false);
            setCanToggleAttendance(false);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await fetch("/api/auth/logout-admin", { method: "POST" });
        } finally {
            setIsAdmin(false);
            setAdminRole(null);
            setAdminEmail(null);
            setCanDeleteTeam(false);
            setCanToggleRegistration(false);
            setCanToggleAttendance(false);
            setTeams([]);
        }
    }, []);

    const fetchTeams = useCallback(async (
        search?: string,
        filters?: {
            application_status?: string,
            online_status?: string,
            onsite_status?: string,
            university?: string,
            has_foreigners?: boolean,
            is_nu_team?: boolean,
            documents_complete?: string,
            created_at_after?: string,
            created_at_before?: string,
            ordering?: string,
            attendance_confirmed?: string,
            registration_package?: string,
        }
    ) => {
        setIsLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            if (search) params.append("search", search);
            if (filters?.application_status) params.append("application_status", filters.application_status);
            if (filters?.online_status) params.append("online_status", filters.online_status);
            if (filters?.onsite_status) params.append("onsite_status", filters.onsite_status);

            if (filters?.university) params.append("university", filters.university);
            if (filters?.has_foreigners) params.append("has_foreigners", "true");
            if (filters?.is_nu_team) params.append("is_nu_team", "true");
            if (filters?.documents_complete) params.append("documents_complete", filters.documents_complete);
            if (filters?.created_at_after) params.append("created_at_after", filters.created_at_after);
            if (filters?.created_at_before) params.append("created_at_before", filters.created_at_before);
            if (filters?.ordering) params.append("ordering", filters.ordering);
            if (filters?.attendance_confirmed) params.append("attendance_confirmed", filters.attendance_confirmed);
            if (filters?.registration_package) params.append("registration_package", filters.registration_package);

            const query = params.toString() ? `?${params.toString()}` : "";
            const res = await fetch(`/api/registration/teams/${query}`, {
                headers: { "X-Admin-Access": "true" }
            });
            if (!res.ok) throw new Error("Failed to fetch teams");
            const data = await res.json();
            setTeams(data);
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Failed to fetch teams");
        } finally {
            setIsLoading(false);
        }
    }, []);

    const updateTeamStatus = async (
        teamId: number,
        updates: {
            application_status?: "PENDING" | "APPROVED" | "REJECTED",
            online_status?: "NOT_ELIGIBLE" | "ELIGIBLE",
            onsite_status?: "NOT_QUALIFIED" | "WAITING_LIST" | "QUALIFIED_PENDING" | "QUALIFIED_PAID",
            rejection_note?: string,
            rank?: number | null,
            attendance_confirmed?: boolean | null,
            registration_package?: string,
            tshirt_size_1?: string,
            tshirt_size_2?: string
        }
    ) => {
        setError(null);
        try {
            const res = await fetch(`/api/registration/teams/${teamId}/`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "X-Admin-Access": "true"
                },
                body: JSON.stringify(updates),
            });
            if (!res.ok) throw new Error("Failed to update team");

            // Use actual backend response to capture cascaded status changes
            const updatedTeam = await res.json();
            setTeams(prev => prev.map(t => t.id === teamId ? { ...t, ...updatedTeam } : t));
            return true;
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Failed to update team");
            return false;
        }
    };

    const deleteTeam = async (teamId: number) => {
        if (!canDeleteTeam) return false;
        if (!window.confirm("Are you sure you want to PERMANENTLY delete this team? This cannot be undone.")) return false;

        setError(null);
        try {
            const res = await fetch(`/api/registration/teams/${teamId}/`, {
                method: "DELETE",
                headers: { "X-Admin-Access": "true" }
            });
            if (!res.ok) throw new Error("Failed to delete team");

            setTeams(prev => prev.filter(t => t.id !== teamId));
            return true;
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Failed to delete team");
            return false;
        }
    };

    const fetchRegistrationStatus = useCallback(async () => {
        try {
            const res = await fetch("/api/registration/status");
            if (res.ok) {
                const data = await res.json();
                setRegistrationOpen(data.registration_open);
                setAutoRegistrationSchedule(data.auto_registration_schedule ?? null);
                setAttendanceConfirmationOpen(data.attendance_confirmation_open ?? false);
            }
        } catch {
            // Fail silently
        }
    }, []);

    const toggleRegistration = async (mode?: "auto") => {
        if (!canToggleRegistration) return null;
        setError(null);
        try {
            const res = await fetch("/api/registration/toggle-registration", {
                method: "POST",
                ...(mode === "auto"
                    ? {
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ mode: "auto" }),
                    }
                    : {}),
            });
            if (!res.ok) throw new Error("Failed to toggle registration");
            const data = await res.json();
            setRegistrationOpen(data.registration_open);
            if (typeof data.auto_registration_schedule === "boolean") {
                setAutoRegistrationSchedule(data.auto_registration_schedule);
            }
            return data;
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Failed to toggle registration");
            return null;
        }
    };

    const toggleAttendanceConfirmation = async () => {
        if (!canToggleAttendance) return null;
        setError(null);
        try {
            const res = await fetch("/api/registration/toggle-attendance-confirmation", {
                method: "POST",
            });
            if (!res.ok) throw new Error("Failed to toggle attendance confirmation");
            const data = await res.json();
            setAttendanceConfirmationOpen(data.attendance_confirmation_open);
            return data;
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Failed to toggle attendance confirmation");
            return null;
        }
    };

    return {
        isAdmin,
        adminRole,
        adminEmail,
        canDeleteTeam,
        canToggleRegistration,
        canToggleAttendance,
        isLoading,
        error,
        teams,
        registrationOpen,
        autoRegistrationSchedule,
        attendanceConfirmationOpen,
        logout,
        checkAdminStatus,
        fetchTeams,
        updateTeamStatus,
        deleteTeam,
        fetchRegistrationStatus,
        toggleRegistration,
        toggleAttendanceConfirmation,
    };
}

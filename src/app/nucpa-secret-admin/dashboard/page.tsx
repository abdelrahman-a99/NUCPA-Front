"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/hooks/useAdmin";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PixelButton from "@/components/ui/PixelButton";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { UNIVERSITY_CHOICES } from "@/data/registration";
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList
} from "recharts";

// Chart colors
const CHART_COLORS = [
    "#14b8a6", "#8b5cf6", "#f59e0b", "#ec4899", "#3b82f6",
    "#10b981", "#f97316", "#6366f1", "#84cc16", "#06b6d4"
];

// Country code to flag emoji helper
const getFlagEmoji = (countryCode: string) => {
    if (!countryCode || countryCode.length !== 2) return "🌍";
    const codePoints = countryCode
        .toUpperCase()
        .split("")
        .map((char) => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
};

// Format date for display
const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export default function AdminDashboardPage() {
    const {
        isAdmin,
        adminRole,
        adminEmail,
        canDeleteTeam,
        canToggleRegistration,
        canToggleAttendance,
        isLoading,
        teams,
        fetchTeams,
        updateTeamStatus,
        deleteTeam,
        checkAdminStatus,
        logout,
        registrationOpen,
        autoRegistrationSchedule,
        attendanceConfirmationOpen,
        fetchRegistrationStatus,
        toggleRegistration,
        toggleAttendanceConfirmation,
    } = useAdmin();
    const [search, setSearch] = useState("");
    const [isExporting, setIsExporting] = useState(false);

    // Filter State
    const [appStatus, setAppStatus] = useState("");
    const [onlineStatus, setOnlineStatus] = useState("");
    const [onsiteStatus, setOnsiteStatus] = useState("");

    // Advanced Filters
    const [ordering, setOrdering] = useState("-created_at");
    const [university, setUniversity] = useState("");
    const [hasForeigners, setHasForeigners] = useState(false);
    const [isNUTeam, setIsNUTeam] = useState(false);

    // Batch Selection State
    const [selectedTeams, setSelectedTeams] = useState<Set<number>>(new Set());
    const [isBatchProcessing, setIsBatchProcessing] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [batchRejectNote, setBatchRejectNote] = useState("");

    // New Filters
    const [docsStatus, setDocsStatus] = useState("all");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [attendanceFilter, setAttendanceFilter] = useState("");
    const [packageFilter, setPackageFilter] = useState("");

    // Charts Modal State
    const [showChartsModal, setShowChartsModal] = useState(false);

    // Export Modal State
    const [showExportModal, setShowExportModal] = useState(false);
    const [exportStatus, setExportStatus] = useState("");
    const [exportOnsiteStatus, setExportOnsiteStatus] = useState("");
    const [exportOnlineStatus, setExportOnlineStatus] = useState("");
    const [exportAttendance, setExportAttendance] = useState("");
    const [exportPackage, setExportPackage] = useState("");
    const [exportDateFrom, setExportDateFrom] = useState("");
    const [exportDateTo, setExportDateTo] = useState("");

    // CF Stats from dedicated API endpoint (stable data)
    const [cfStatsData, setCfStatsData] = useState<{ name: string; value: number; color: string }[] | null>(null);
    const [cfStatsLoading, setCfStatsLoading] = useState(false);

    // Active stat filter (for highlighting)
    const [activeStatFilter, setActiveStatFilter] = useState<string | null>(null);

    const router = useRouter();

    useEffect(() => {
        checkAdminStatus();
    }, [checkAdminStatus]);

    useEffect(() => {
        if (isAdmin === false) {
            router.push("/nucpa-secret-admin/login");
        } else if (isAdmin === true) {
            fetchTeams();
        }
    }, [isAdmin, router, fetchTeams]);

    // Fetch registration status when admin is authenticated
    useEffect(() => {
        if (isAdmin === true) {
            fetchRegistrationStatus();
        }
    }, [isAdmin, fetchRegistrationStatus]);

    const handleSearch = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        fetchTeams(search, {
            application_status: appStatus || undefined,
            online_status: onlineStatus || undefined,
            onsite_status: onsiteStatus || undefined,
            university: university || undefined,
            has_foreigners: hasForeigners || undefined,
            is_nu_team: isNUTeam || undefined,
            documents_complete: docsStatus === "all" ? undefined : docsStatus === "complete" ? "true" : "false",
            created_at_after: dateFrom || undefined,
            created_at_before: dateTo || undefined,
            ordering,
            attendance_confirmed: attendanceFilter || undefined,
            registration_package: packageFilter || undefined,
        });
    };

    // Trigger search when filters change
    useEffect(() => {
        if (isAdmin) {
            fetchTeams(search, {
                application_status: appStatus || undefined,
                online_status: onlineStatus || undefined,
                onsite_status: onsiteStatus || undefined,
                university: university || undefined,
                has_foreigners: hasForeigners || undefined,
                is_nu_team: isNUTeam || undefined,
                documents_complete: docsStatus === "all" ? undefined : docsStatus === "complete" ? "true" : "false",
                created_at_after: dateFrom || undefined,
                created_at_before: dateTo || undefined,
                ordering,
                attendance_confirmed: attendanceFilter || undefined,
                registration_package: packageFilter || undefined,
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [appStatus, onlineStatus, onsiteStatus, university, hasForeigners, isNUTeam, docsStatus, dateFrom, dateTo, ordering, attendanceFilter, packageFilter]);

    // Stat card click handlers - filter the team list
    const handleStatClick = (statType: string) => {
        // Clear all filters first
        setSearch("");
        setUniversity("");
        setHasForeigners(false);
        setIsNUTeam(false);
        setAttendanceFilter("");
        setPackageFilter("");
        setDocsStatus("all");
        setDateFrom("");
        setDateTo("");

        // Set active filter for highlighting
        if (activeStatFilter === statType) {
            // Clicking same filter clears it
            setActiveStatFilter(null);
            setAppStatus("");
            setOnlineStatus("");
            setOnsiteStatus("");
            setDocsStatus("all");
            setAttendanceFilter("");
            setPackageFilter("");
            return;
        }

        setActiveStatFilter(statType);

        switch (statType) {
            case "total":
                setAppStatus("");
                setOnlineStatus("");
                setOnsiteStatus("");
                break;
            case "pending":
                setAppStatus("PENDING");
                setOnlineStatus("");
                setOnsiteStatus("");
                break;
            case "approved":
                setAppStatus("APPROVED");
                setOnlineStatus("");
                setOnsiteStatus("");
                break;
            case "paid":
                setAppStatus("");
                setOnlineStatus("");
                setOnsiteStatus("QUALIFIED_PAID");
                break;
            case "foreign":
                setAppStatus("");
                setOnlineStatus("");
                setOnsiteStatus("");
                setHasForeigners(true);
                break;
            case "missing_docs":
                setAppStatus("");
                setOnlineStatus("");
                setOnsiteStatus("");
                setDocsStatus("missing");
                break;
            case "ready":
                setAppStatus("");
                setOnlineStatus("ELIGIBLE");
                setOnsiteStatus("");
                break;
            case "confirmed":
                setAppStatus("");
                setOnlineStatus("");
                setOnsiteStatus("");
                setAttendanceFilter("confirmed");
                break;
            default:
                setAppStatus("");
                setOnlineStatus("");
                setOnsiteStatus("");
        }
    };

    // Enhanced Stats with useMemo for performance
    const stats = useMemo(() => {
        const totalTeams = teams.length;
        const pendingTeams = teams.filter(t => t.application_status === 'PENDING').length;
        const approvedTeams = teams.filter(t => t.application_status === 'APPROVED').length;
        const paidTeams = teams.filter(t => t.onsite_status === 'QUALIFIED_PAID').length;
        const readyTeams = teams.filter(t => t.online_status === 'ELIGIBLE').length;
        const foreignTeams = teams.filter(t => t.has_foreigners === true).length;
        const incompleteDocsTeams = teams.filter(t => t.documents_complete === false).length;
        const confirmedTeams = teams.filter(t => (t as any).attendance_confirmed === true).length;
        const declinedTeams = teams.filter(t => (t as any).attendance_confirmed === false).length;

        // Count unique universities that actually have teams
        const allUniversities = new Set<string>();
        teams.forEach(t => {
            const unis = t.universities;
            if (Array.isArray(unis)) {
                unis.forEach((u: string) => allUniversities.add(u));
            }
        });
        const universitiesCount = allUniversities.size;

        return { totalTeams, pendingTeams, approvedTeams, paidTeams, readyTeams, foreignTeams, incompleteDocsTeams, universitiesCount, confirmedTeams, declinedTeams };
    }, [teams]);

    // Chart data: University distribution (Metric: Member Count)
    const universityChartData = useMemo(() => {
        const uniCount: Record<string, number> = {};
        let totalMembers = 0;

        teams.forEach(t => {
            const unis = t.universities;
            if (Array.isArray(unis)) {
                unis.forEach(u => {
                    uniCount[u] = (uniCount[u] || 0) + 1;
                    totalMembers++;
                });
            }
        });

        const sortedUnis = Object.entries(uniCount).sort((a, b) => b[1] - a[1]);

        const mainData: { name: string; value: number; percentage: string }[] = [];
        let otherCount = 0;

        sortedUnis.forEach(([name, value]) => {
            if (value >= 5) {
                mainData.push({
                    name,
                    value,
                    percentage: totalMembers > 0 ? ((value / totalMembers) * 100).toFixed(1) : "0"
                });
            } else {
                otherCount += value;
            }
        });

        if (otherCount > 0) {
            mainData.push({
                name: "Other Universities",
                value: otherCount,
                percentage: totalMembers > 0 ? ((otherCount / totalMembers) * 100).toFixed(1) : "0"
            });
        }

        return mainData;
    }, [teams]);

    // Chart data: Registration timeline (last 14 days)
    const registrationChartData = useMemo(() => {
        const now = new Date();
        const days: { date: string; count: number }[] = [];
        for (let i = 13; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().slice(0, 10);
            days.push({ date: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }), count: 0 });
        }
        teams.forEach(t => {
            const regDate = new Date(t.created_at).toISOString().slice(0, 10);
            const idx = days.findIndex((d, i) => {
                const checkDate = new Date();
                checkDate.setDate(checkDate.getDate() - (13 - i));
                return checkDate.toISOString().slice(0, 10) === regDate;
            });
            if (idx >= 0) days[idx].count++;
        });
        return days;
    }, [teams]);

    // Fetch CF stats from dedicated API endpoint when charts modal opens
    useEffect(() => {
        if (showChartsModal && !cfStatsData && !cfStatsLoading) {
            const fetchCfStats = async () => {
                setCfStatsLoading(true);
                try {
                    const res = await fetch('/api/registration/cf-stats/', {
                        headers: { "X-Admin-Access": "true" }
                    });
                    if (res.ok) {
                        const data = await res.json();
                        setCfStatsData(data.distribution);
                    } else {
                        console.error('Failed to fetch CF stats');
                        setCfStatsData([]);
                    }
                } catch (error) {
                    console.error('Failed to fetch CF stats:', error);
                    // Fallback: use empty data
                    setCfStatsData([]);
                }
                setCfStatsLoading(false);
            };
            fetchCfStats();
        }
    }, [showChartsModal, cfStatsData, cfStatsLoading]);

    // Chart data: Use the API response if available
    const cfSkillData = cfStatsData || [];

    // Enhanced Status Funnel Data (Operation Decision Making)
    const funnelChartData = useMemo(() => [
        { name: "Registered", value: stats.totalTeams, color: "#94a3b8" },
        { name: "Approved", value: stats.approvedTeams, color: "#14b8a6" },
        { name: "Eligible", value: stats.readyTeams, color: "#8b5cf6" },
        { name: "Paid/Final", value: stats.paidTeams, color: "#10b981" },
    ], [stats]);

    // Batch selection handlers
    const toggleTeamSelection = (teamId: number) => {
        setSelectedTeams(prev => {
            const newSet = new Set(prev);
            if (newSet.has(teamId)) {
                newSet.delete(teamId);
            } else {
                newSet.add(teamId);
            }
            return newSet;
        });
    };

    const toggleSelectAll = () => {
        if (selectedTeams.size === teams.length) {
            setSelectedTeams(new Set());
        } else {
            setSelectedTeams(new Set(teams.map(t => t.id)));
        }
    };

    const handleBatchApprove = async () => {
        if (selectedTeams.size === 0) return;
        if (!confirm(`Are you sure you want to APPROVE ${selectedTeams.size} teams?`)) return;

        setIsBatchProcessing(true);
        try {
            for (const teamId of selectedTeams) {
                await updateTeamStatus(teamId, { application_status: 'APPROVED' });
            }
            setSelectedTeams(new Set());
            fetchTeams();
        } catch (e) {
            alert("Some teams failed to update.");
        } finally {
            setIsBatchProcessing(false);
        }
    };

    const handleBatchReject = async () => {
        if (selectedTeams.size === 0 || !batchRejectNote.trim()) return;

        setIsBatchProcessing(true);
        try {
            for (const teamId of selectedTeams) {
                await updateTeamStatus(teamId, {
                    application_status: 'REJECTED',
                    rejection_note: batchRejectNote.trim()
                });
            }
            setSelectedTeams(new Set());
            setShowRejectModal(false);
            setBatchRejectNote("");
            fetchTeams();
        } catch (e) {
            alert("Some teams failed to update.");
        } finally {
            setIsBatchProcessing(false);
        }
    };

    // Export to CSV from Backend with filters
    const handleExportCSV = async () => {
        try {
            setIsExporting(true);

            // Build query params
            const params = new URLSearchParams();
            if (exportStatus) params.append('status', exportStatus);
            if (exportOnsiteStatus) params.append('onsite_status', exportOnsiteStatus);
            if (exportOnlineStatus) params.append('online_status', exportOnlineStatus);
            if (exportAttendance) params.append('attendance_confirmed', exportAttendance);
            if (exportPackage) params.append('registration_package', exportPackage);
            if (exportDateFrom) params.append('date_from', exportDateFrom);
            if (exportDateTo) params.append('date_to', exportDateTo);

            const queryString = params.toString();
            const url = `/api/registration/export-csv/${queryString ? `?${queryString}` : ''}`;

            const res = await fetch(url);

            if (!res.ok) {
                if (res.status === 403) alert("Permission Denied: Admins only.");
                else alert("Failed to download CSV.");
                return;
            }

            const blob = await res.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;

            // Build filename with filter info
            let filename = `nucpa_teams_export_${new Date().toISOString().slice(0, 10)}`;
            if (exportStatus) filename += `_${exportStatus.toLowerCase()}`;
            filename += '.csv';

            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(blobUrl);

            // Close modal after successful export
            setShowExportModal(false);
        } catch (e) {
            console.error(e);
            alert("An error occurred while exporting.");
        } finally {
            setIsExporting(false);
        }
    };

    if (isAdmin === null || (isLoading && teams.length === 0)) {
        return (
            <div className="min-h-screen flex flex-col bg-bg">
                <Navbar />
                <div className="flex-grow flex items-center justify-center">
                    <div className="font-pixel text-teal animate-pulse">BOOTING SYSTEM...</div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-bg">
            <Navbar />
            <main className="flex-grow py-12 px-4 sm:px-8">
                <div className="mx-auto w-full max-w-[1600px]">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                        <div>
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h1 className="font-pixel text-3xl sm:text-5xl text-ink2">ADMIN CONSOLE</h1>
                                {adminRole && (
                                    <span
                                        className={cn(
                                            "px-3 py-1 rounded-full font-pixel text-[10px] sm:text-xs border uppercase tracking-wider",
                                            adminRole === "ADMIN"
                                                ? "bg-teal/10 text-teal border-teal/30"
                                                : "bg-amber-50 text-amber-800 border-amber-300"
                                        )}
                                    >
                                        {adminRole === "ADMIN" ? "FULL ADMIN" : "MODERATOR"}
                                    </span>
                                )}
                            </div>
                            <p className="text-muted text-sm font-bold uppercase tracking-widest flex flex-wrap items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-teal-bright animate-ping"></span>
                                Real-time Registration Data
                                {adminEmail && (
                                    <span className="normal-case tracking-normal text-xs text-ink2/70 font-semibold">
                                        ({adminEmail})
                                    </span>
                                )}
                            </p>
                        </div>

                        <div className="flex gap-4 flex-wrap items-center">
                            {/* Registration Toggle Button (Full Admin Only) */}
                            {canToggleRegistration && (
                                <>
                                    <button
                                        onClick={async () => {
                                            const action = registrationOpen ? "CLOSE" : "OPEN";
                                            const autoWarning = autoRegistrationSchedule
                                                ? " This will switch registration from AUTO schedule to MANUAL override."
                                                : "";
                                            if (confirm(`Are you sure you want to manually ${action} registration?${autoWarning}`)) {
                                                await toggleRegistration();
                                            }
                                        }}
                                        className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-lg font-pixel text-xs transition-all duration-200 border-2 ${registrationOpen === null
                                            ? "border-gray-300 text-gray-400 bg-gray-50"
                                            : registrationOpen
                                                ? "border-green-400 text-green-700 bg-green-50 hover:bg-green-100 hover:border-green-500"
                                                : "border-red-400 text-red-700 bg-red-50 hover:bg-red-100 hover:border-red-500"
                                            }`}
                                        disabled={registrationOpen === null}
                                        title={
                                            autoRegistrationSchedule === true
                                                ? "Controlled automatically by timeline schedule (click to manually override)"
                                                : autoRegistrationSchedule === false
                                                    ? "Manual override active (click to toggle)"
                                                    : undefined
                                        }
                                    >
                                        <span className="relative flex h-2.5 w-2.5">
                                            {registrationOpen ? (
                                                <>
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                                                </>
                                            ) : (
                                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                                            )}
                                        </span>
                                        {registrationOpen === null
                                            ? "LOADING..."
                                            : `${registrationOpen ? "REG OPEN" : "REG CLOSED"}${
                                                autoRegistrationSchedule === true
                                                    ? " (AUTO)"
                                                    : autoRegistrationSchedule === false
                                                        ? " (MANUAL)"
                                                        : ""
                                            }`}
                                    </button>

                                    {/* Restore Automatic Registration Schedule Button (only shown during manual override) */}
                                    {autoRegistrationSchedule === false && (
                                        <button
                                            onClick={async () => {
                                                if (confirm("Restore automatic registration schedule (Dec 15, 2026 – Feb 2, 2027)?")) {
                                                    await toggleRegistration("auto");
                                                }
                                            }}
                                            className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg font-pixel text-xs transition-all duration-200 border-2 border-amber-400 text-amber-800 bg-amber-50 hover:bg-amber-100 hover:border-amber-500"
                                            title="Re-enable automatic registration open/close schedule"
                                        >
                                            ↺ RESTORE AUTO
                                        </button>
                                    )}
                                </>
                            )}

                            {/* Attendance Confirmation Toggle Button (Full Admin Only) */}
                            {canToggleAttendance && (
                                <button
                                    onClick={async () => {
                                        const action = attendanceConfirmationOpen ? "CLOSE" : "OPEN";
                                        if (confirm(`Are you sure you want to ${action} attendance confirmation?`)) {
                                            await toggleAttendanceConfirmation();
                                        }
                                    }}
                                    className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-lg font-pixel text-xs transition-all duration-200 border-2 ${attendanceConfirmationOpen === null
                                        ? "border-gray-300 text-gray-400 bg-gray-50"
                                        : attendanceConfirmationOpen
                                            ? "border-green-400 text-green-700 bg-green-50 hover:bg-green-100 hover:border-green-500"
                                            : "border-red-400 text-red-700 bg-red-50 hover:bg-red-100 hover:border-red-500"
                                        }`}
                                    disabled={attendanceConfirmationOpen === null}
                                >
                                    <span className="relative flex h-2.5 w-2.5">
                                        {attendanceConfirmationOpen ? (
                                            <>
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                                            </>
                                        ) : (
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                                        )}
                                    </span>
                                    {attendanceConfirmationOpen === null ? "LOADING..." : attendanceConfirmationOpen ? "ATTEND OPEN" : "ATTEND CLOSED"}
                                </button>
                            )}
                            <PixelButton
                                onClick={() => setShowChartsModal(true)}
                                variant="ghost"
                                size="sm"
                                className="hidden md:flex"
                            >
                                📊 VIEW CHARTS
                            </PixelButton>
                            <PixelButton onClick={() => setShowExportModal(true)} variant="ghost" size="sm" className="hidden md:flex" disabled={isExporting}>
                                ⬇ EXPORT CSV
                            </PixelButton>
                            <PixelButton
                                onClick={async () => {
                                    await logout();
                                    router.replace("/nucpa-secret-admin/login");
                                }}
                                variant="outline-red"
                                size="sm"
                            >
                                LOGOUT
                            </PixelButton>
                        </div>
                    </div>

                    {/* Clickable Stats Grid - 2 rows */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <button
                            onClick={() => handleStatClick("total")}
                            className={cn(
                                "bg-white border-2 rounded-2xl p-5 shadow-sm flex items-center justify-between group transition-all text-left",
                                activeStatFilter === "total" ? "border-teal ring-4 ring-teal/20" : "border-line hover:border-teal/30"
                            )}
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Total Teams</p>
                                <p className="font-pixel text-3xl text-ink">{stats.totalTeams}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-bg flex items-center justify-center text-lg">👥</div>
                        </button>
                        <button
                            onClick={() => handleStatClick("pending")}
                            className={cn(
                                "bg-white border-2 rounded-2xl p-5 shadow-sm flex items-center justify-between group transition-all text-left",
                                activeStatFilter === "pending" ? "border-yellow-500 ring-4 ring-yellow-200" : "border-yellow-200 hover:border-yellow-400"
                            )}
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Pending Review</p>
                                <p className="font-pixel text-3xl text-yellow-600">{stats.pendingTeams}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center text-lg">⏳</div>
                        </button>
                        <button
                            onClick={() => handleStatClick("approved")}
                            className={cn(
                                "bg-white border-2 rounded-2xl p-5 shadow-sm flex items-center justify-between group transition-all text-left",
                                activeStatFilter === "approved" ? "border-teal ring-4 ring-teal/20" : "border-teal/20 hover:border-teal/50"
                            )}
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Approved</p>
                                <p className="font-pixel text-3xl text-teal">{stats.approvedTeams}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-teal/10 flex items-center justify-center text-lg">✅</div>
                        </button>
                        <button
                            onClick={() => handleStatClick("paid")}
                            className={cn(
                                "bg-white border-2 rounded-2xl p-5 shadow-sm flex items-center justify-between group transition-all text-left",
                                activeStatFilter === "paid" ? "border-green-500 ring-4 ring-green-200" : "border-green-200 hover:border-green-400"
                            )}
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Paid & Ready</p>
                                <p className="font-pixel text-3xl text-green-600">{stats.paidTeams}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-lg">💰</div>
                        </button>
                        <button
                            onClick={() => handleStatClick("confirmed")}
                            className={cn(
                                "bg-white border-2 rounded-2xl p-5 shadow-sm flex items-center justify-between group transition-all text-left",
                                activeStatFilter === "confirmed" ? "border-emerald-500 ring-4 ring-emerald-200" : "border-emerald-200 hover:border-emerald-400"
                            )}
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Confirmed</p>
                                <p className="font-pixel text-3xl text-emerald-600">{stats.confirmedTeams}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-lg">🎫</div>
                        </button>
                        <div className="bg-white border-2 border-purple-200 rounded-2xl p-5 shadow-sm flex items-center justify-between group hover:border-purple-400 transition-colors">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Universities</p>
                                <p className="font-pixel text-3xl text-purple-600">{stats.universitiesCount}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-lg">🏫</div>
                        </div>
                        <button
                            onClick={() => handleStatClick("foreign")}
                            className={cn(
                                "bg-white border-2 rounded-2xl p-5 shadow-sm flex items-center justify-between group transition-all text-left",
                                activeStatFilter === "foreign" ? "border-blue-500 ring-4 ring-blue-200" : "border-blue-200 hover:border-blue-400"
                            )}
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Foreign Teams</p>
                                <p className="font-pixel text-3xl text-blue-600">{stats.foreignTeams}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-lg">🌍</div>
                        </button>
                        <button
                            onClick={() => handleStatClick("missing_docs")}
                            className={cn(
                                "bg-white border-2 rounded-2xl p-5 shadow-sm flex items-center justify-between group transition-all text-left",
                                activeStatFilter === "missing_docs" ? "border-orange-500 ring-4 ring-orange-200" : "border-orange-200 hover:border-orange-400"
                            )}
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Missing Docs</p>
                                <p className="font-pixel text-3xl text-orange-600">{stats.incompleteDocsTeams}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-lg">📄</div>
                        </button>
                        <button
                            onClick={() => handleStatClick("ready")}
                            className={cn(
                                "bg-white border-2 rounded-2xl p-5 shadow-sm flex items-center justify-between group transition-all text-left",
                                activeStatFilter === "ready" ? "border-purple-500 ring-4 ring-purple-200" : "border-purple-200 hover:border-purple-400"
                            )}
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Online Ready</p>
                                <p className="font-pixel text-3xl text-purple-600">{stats.readyTeams}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-lg">🚀</div>
                        </button>
                    </div>

                    {/* Package & T-Shirt Summary */}
                    {(() => {
                        const confirmedTeams = teams.filter(t => t.attendance_confirmed === true);
                        if (confirmedTeams.length === 0) return null;

                        const pkgCounts: Record<string, number> = {};
                        const sizeCounts: Record<string, number> = {};
                        let totalNuMembers = 0;
                        let totalNonNuMembers = 0;
                        let totalFees = 0;

                        const basePrices: Record<string, number> = {
                            REG_ONLY: 400,
                            REG_1_TSHIRT: 650,
                            REG_2_TSHIRTS: 850
                        };

                        confirmedTeams.forEach(t => {
                            const pkg = t.registration_package || "Unknown";
                            pkgCounts[pkg] = (pkgCounts[pkg] || 0) + 1;
                            if (t.tshirt_size_1) sizeCounts[t.tshirt_size_1] = (sizeCounts[t.tshirt_size_1] || 0) + 1;
                            if (t.tshirt_size_2) sizeCounts[t.tshirt_size_2] = (sizeCounts[t.tshirt_size_2] || 0) + 1;

                            const nuCount = t.members?.filter(m => m.nu_student).length || 0;
                            totalNuMembers += nuCount;
                            totalNonNuMembers += (t.members?.length || 0) - nuCount;

                            const base = basePrices[pkg] || 0;
                            const discount = nuCount * 200;
                            totalFees += Math.max(0, base - discount);
                        });

                        const pkgLabels: Record<string, string> = {
                            REG_ONLY: "Registration Only",
                            REG_1_TSHIRT: "Reg + 1 T-Shirt",
                            REG_2_TSHIRTS: "Reg + 2 T-Shirts"
                        };
                        const sizeOrder = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];

                        return (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                {/* Package Distribution */}
                                <div className="bg-white border-2 border-purple-200 rounded-2xl p-6 shadow-sm">
                                    <h3 className="font-pixel text-sm text-purple-700 mb-4 uppercase tracking-widest">📦 Package Distribution ({confirmedTeams.length} confirmed)</h3>
                                    <div className="space-y-3">
                                        {Object.entries(pkgCounts).map(([pkg, count]) => (
                                            <div key={pkg} className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-ink2">{pkgLabels[pkg] || pkg}</span>
                                                <span className="font-pixel text-lg text-purple-600">{count}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* NU Student & Fees */}
                                <div className="bg-white border-2 border-blue-200 rounded-2xl p-6 shadow-sm">
                                    <h3 className="font-pixel text-sm text-blue-700 mb-4 uppercase tracking-widest">🎓 NU Students & Fees</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-ink2">NU Members</span>
                                            <span className="font-pixel text-lg text-blue-600">{totalNuMembers}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-ink2">Non-NU Members</span>
                                            <span className="font-pixel text-lg text-blue-600">{totalNonNuMembers}</span>
                                        </div>
                                        <div className="border-t border-blue-100 pt-3 flex items-center justify-between">
                                            <span className="text-xs font-bold text-ink2">Total Expected Fees</span>
                                            <span className="font-pixel text-lg text-green-600">{totalFees.toLocaleString()} EGP</span>
                                        </div>
                                    </div>
                                </div>

                                {/* T-Shirt Size Distribution */}
                                <div className="bg-white border-2 border-teal/20 rounded-2xl p-6 shadow-sm">
                                    <h3 className="font-pixel text-sm text-teal mb-4 uppercase tracking-widest">👕 T-Shirt Size Distribution</h3>
                                    {Object.keys(sizeCounts).length === 0 ? (
                                        <p className="text-xs text-muted">No t-shirt selections yet.</p>
                                    ) : (
                                        <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
                                            {sizeOrder.filter(s => sizeCounts[s]).map(size => (
                                                <div key={size} className="flex flex-col items-center bg-bg rounded-xl p-3 border border-line">
                                                    <span className="font-pixel text-lg text-teal">{sizeCounts[size]}</span>
                                                    <span className="text-[10px] font-bold text-muted uppercase">{size}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })()}

                    <div className="flex flex-col gap-4 mb-6">
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                            <h3 className="font-pixel text-xl text-ink2">TEAM LIST</h3>
                            <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
                                <input
                                    type="text"
                                    placeholder="Search teams or members..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="px-6 py-3 rounded-xl bg-white border-2 border-line focus:border-teal focus:ring-4 focus:ring-teal/10 outline-none transition-all w-full md:w-80 font-bold text-sm text-ink placeholder:text-muted/50 shadow-sm"
                                />
                                <PixelButton type="submit" variant="primary" size="sm" className="shrink-0">
                                    SEARCH
                                </PixelButton>
                            </form>
                        </div>

                        {/* Filters Row */}
                        <div className="flex flex-wrap gap-3 p-4 bg-white/50 border border-line rounded-xl items-center">
                            <span className="text-xs font-bold uppercase text-muted tracking-widest">FILTERS:</span>

                            {/* Sort Order */}
                            <select
                                value={ordering}
                                onChange={(e) => setOrdering(e.target.value)}
                                className="px-3 py-2 rounded-lg border border-line bg-white text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                                title="Sort Order"
                            >
                                <option value="-created_at">📅 Newest First</option>
                                <option value="created_at">📅 Oldest First</option>
                                <option value="team_name">🅰️ Name (A-Z)</option>
                                <option value="-team_name">🅰️ Name (Z-A)</option>
                            </select>

                            <select
                                value={appStatus}
                                onChange={(e) => { setAppStatus(e.target.value); setActiveStatFilter(null); }}
                                className="px-3 py-2 rounded-lg border border-line bg-white text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">ALL STATUSES</option>
                                <option value="PENDING">PENDING</option>
                                <option value="APPROVED">APPROVED</option>
                                <option value="REJECTED">REJECTED</option>
                            </select>

                            <select
                                value={onlineStatus}
                                onChange={(e) => { setOnlineStatus(e.target.value); setActiveStatFilter(null); }}
                                className="px-3 py-2 rounded-lg border border-line bg-white text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">ALL ONLINE ELIGIBILITY</option>
                                <option value="ELIGIBLE">ELIGIBLE</option>
                                <option value="NOT_ELIGIBLE">NOT ELIGIBLE</option>
                            </select>

                            <select
                                value={onsiteStatus}
                                onChange={(e) => { setOnsiteStatus(e.target.value); setActiveStatFilter(null); }}
                                className="px-3 py-2 rounded-lg border border-line bg-white text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">ALL ONSITE STATUS</option>
                                <option value="NOT_QUALIFIED">NOT QUALIFIED</option>
                                <option value="WAITING_LIST">WAITING LIST</option>
                                <option value="QUALIFIED_PENDING">QUALIFIED (PENDING)</option>
                                <option value="QUALIFIED_PAID">QUALIFIED (PAID)</option>
                            </select>

                            <select
                                value={attendanceFilter}
                                onChange={(e) => { setAttendanceFilter(e.target.value); setActiveStatFilter(null); }}
                                className="px-3 py-2 rounded-lg border border-line bg-white text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">ALL ATTENDANCE</option>
                                <option value="confirmed">✅ Confirmed</option>
                                <option value="declined">❌ Declined</option>
                                <option value="pending">⏳ Not Responded</option>
                            </select>

                            <select
                                value={packageFilter}
                                onChange={(e) => { setPackageFilter(e.target.value); setActiveStatFilter(null); }}
                                className="px-3 py-2 rounded-lg border border-line bg-white text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">ALL PACKAGES</option>
                                <option value="REG_ONLY">Reg Only</option>
                                <option value="REG_1_TSHIRT">Reg + 1 Shirt</option>
                                <option value="REG_2_TSHIRTS">Reg + 2 Shirts</option>
                            </select>

                            {/* Fixed University Filter */}
                            <select
                                value={university}
                                onChange={(e) => { setUniversity(e.target.value); setActiveStatFilter(null); }}
                                className="px-3 py-2 rounded-lg border border-line bg-white text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer max-w-[200px]"
                            >
                                <option value="">All Universities</option>
                                {UNIVERSITY_CHOICES.map((uni) => (
                                    <option key={uni.value} value={uni.value}>
                                        {uni.label}
                                    </option>
                                ))}
                            </select>

                            {/* Docs Filter */}
                            <select
                                value={docsStatus}
                                onChange={(e) => { setDocsStatus(e.target.value); setActiveStatFilter(null); }}
                                className="px-3 py-2 rounded-lg border border-line bg-white text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="all">📄 All Documents</option>
                                <option value="complete">✅ Complete</option>
                                <option value="missing">❌ Missing</option>
                            </select>

                            {/* Date Range */}
                            <div className="flex items-center gap-2 bg-white rounded-lg border border-line px-2 py-1">
                                <span className="text-xs font-bold text-muted">FROM:</span>
                                <input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => { setDateFrom(e.target.value); setActiveStatFilter(null); }}
                                    className="text-xs font-bold text-ink2 outline-none bg-transparent"
                                />
                            </div>
                            <div className="flex items-center gap-2 bg-white rounded-lg border border-line px-2 py-1">
                                <span className="text-xs font-bold text-muted">TO:</span>
                                <input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => { setDateTo(e.target.value); setActiveStatFilter(null); }}
                                    className="text-xs font-bold text-ink2 outline-none bg-transparent"
                                />
                            </div>

                            {/* Toggles */}
                            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-line bg-white cursor-pointer select-none hover:border-teal/50 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={hasForeigners}
                                    onChange={(e) => { setHasForeigners(e.target.checked); setActiveStatFilter(null); }}
                                    className="w-4 h-4 text-teal rounded border-gray-300 focus:ring-teal"
                                />
                                <span className="text-sm font-bold text-ink2">🌍 Has Foreigners</span>
                            </label>

                            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-line bg-white cursor-pointer select-none hover:border-teal/50 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={isNUTeam}
                                    onChange={(e) => { setIsNUTeam(e.target.checked); setActiveStatFilter(null); }}
                                    className="w-4 h-4 text-teal rounded border-gray-300 focus:ring-teal"
                                />
                                <span className="text-sm font-bold text-ink2">🏫 NU Teams</span>
                            </label>

                            {(appStatus || onlineStatus || onsiteStatus || university || hasForeigners || isNUTeam || docsStatus !== "all" || dateFrom || dateTo || activeStatFilter || attendanceFilter || packageFilter) && (
                                <button
                                    onClick={() => {
                                        setAppStatus("");
                                        setOnlineStatus("");
                                        setOnsiteStatus("");
                                        setUniversity("");
                                        setHasForeigners(false);
                                        setIsNUTeam(false);
                                        setDocsStatus("all");
                                        setDateFrom("");
                                        setDateTo("");
                                        setOrdering("-created_at");
                                        setActiveStatFilter(null);
                                        setAttendanceFilter("");
                                        setPackageFilter("");
                                    }}
                                    className="text-xs text-red-500 font-bold hover:underline ml-auto"
                                >
                                    CLEAR FILTERS
                                </button>
                            )}
                        </div>

                        {/* Batch Actions Bar */}
                        {selectedTeams.size > 0 && (
                            <div className="flex flex-wrap items-center gap-4 p-4 bg-teal/10 border-2 border-teal/30 rounded-xl">
                                <span className="font-bold text-teal">
                                    {selectedTeams.size} team{selectedTeams.size > 1 ? 's' : ''} selected
                                </span>
                                <div className="flex gap-2 ml-auto">
                                    <PixelButton
                                        onClick={handleBatchApprove}
                                        variant="primary"
                                        size="xs"
                                        disabled={isBatchProcessing}
                                    >
                                        {isBatchProcessing ? "⏳" : "✅"} APPROVE SELECTED
                                    </PixelButton>
                                    <PixelButton
                                        onClick={() => setShowRejectModal(true)}
                                        variant="outline-red"
                                        size="xs"
                                        disabled={isBatchProcessing}
                                    >
                                        ❌ REJECT SELECTED
                                    </PixelButton>
                                    <button
                                        onClick={() => setSelectedTeams(new Set())}
                                        className="text-sm text-muted hover:text-ink font-bold"
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="bg-white border-2 border-line rounded-[2rem] shadow-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1400px] text-left border-collapse">
                                <thead>
                                    <tr className="bg-bg/50 border-b-2 border-line">
                                        <th className="px-4 py-5 text-center">
                                            <input
                                                type="checkbox"
                                                checked={selectedTeams.size === teams.length && teams.length > 0}
                                                onChange={toggleSelectAll}
                                                className="w-4 h-4 text-teal rounded border-gray-300 focus:ring-teal cursor-pointer"
                                                title="Select All"
                                            />
                                        </th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted">Team</th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted">University</th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted">Registered</th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted text-center">Docs</th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted text-center">App</th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted text-center">Online</th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted text-center">Onsite</th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted text-center">Attend</th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted text-center">Pkg</th>
                                        <th className="px-4 py-5 text-[10px] font-bold uppercase tracking-widest text-muted text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line/50">
                                    {teams.length === 0 ? (
                                        <tr>
                                            <td colSpan={11} className="px-6 py-20 text-center text-muted font-pixel text-sm">
                                                NO TEAMS FOUND IN THE ARENA
                                            </td>
                                        </tr>
                                    ) : (
                                        teams.map((team) => {
                                            const teamAny = team as any;
                                            const universities = teamAny.universities || [];
                                            const nationalities = teamAny.nationalities || [];
                                            const docsComplete = teamAny.documents_complete;

                                            return (
                                                <tr key={team.id} className={cn(
                                                    "hover:bg-bg/30 transition-colors group",
                                                    selectedTeams.has(team.id) && "bg-teal/5"
                                                )}>
                                                    <td className="px-4 py-4 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedTeams.has(team.id)}
                                                            onChange={() => toggleTeamSelection(team.id)}
                                                            className="w-4 h-4 text-teal rounded border-gray-300 focus:ring-teal cursor-pointer"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="font-pixel text-base text-ink group-hover:text-teal transition-colors">
                                                            {team.team_name}
                                                        </div>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="text-[10px] text-muted font-bold">ID: #{team.id}</span>
                                                            {nationalities.map((nat: string, idx: number) => (
                                                                <span key={idx} title={nat} className="text-sm">
                                                                    {getFlagEmoji(nat)}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        {/* Show all universities */}
                                                        <div className="flex flex-col gap-0.5">
                                                            {universities.length === 0 ? (
                                                                <span className="text-sm text-muted">—</span>
                                                            ) : (
                                                                universities.map((uni: string, idx: number) => (
                                                                    <div key={idx} className="text-sm font-bold text-ink2 truncate max-w-[180px]" title={uni}>
                                                                        {uni}
                                                                    </div>
                                                                ))
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="text-sm text-ink2">{formatDate(team.created_at)}</div>
                                                    </td>
                                                    <td className="px-4 py-4 text-center">
                                                        <span className={cn(
                                                            "text-lg",
                                                            docsComplete === true ? "text-green-500" : docsComplete === false ? "text-red-500" : "text-gray-300"
                                                        )}>
                                                            {docsComplete === true ? "✅" : docsComplete === false ? "❌" : "—"}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 text-center">
                                                        <span className={cn(
                                                            "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                                                            team.application_status === 'APPROVED' ? "bg-teal/10 text-teal border-teal/20" :
                                                                team.application_status === 'REJECTED' ? "bg-red/10 text-red border-red/20" :
                                                                    "bg-yellow-50 text-yellow-600 border-yellow-200"
                                                        )}>
                                                            {team.application_status || "PENDING"}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 text-center">
                                                        <span className={cn(
                                                            "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                                                            team.online_status === 'ELIGIBLE' ? "bg-purple-50 text-purple-600 border-purple-100" : "bg-gray-100 text-gray-400 border-gray-200"
                                                        )}>
                                                            {team.online_status === 'ELIGIBLE' ? 'ELIGIBLE' : 'NOT'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 text-center">
                                                        <span className={cn(
                                                            "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                                                            team.onsite_status === 'QUALIFIED_PAID' ? "bg-green-50 text-green-600 border-green-200" :
                                                                team.onsite_status === 'QUALIFIED_PENDING' ? "bg-orange-50 text-orange-600 border-orange-200" :
                                                                    team.onsite_status === 'WAITING_LIST' ? "bg-blue-50 text-blue-600 border-blue-200" :
                                                                        "bg-gray-100 text-gray-400 border-gray-200"
                                                        )}>
                                                            {team.onsite_status === 'QUALIFIED_PAID' ? 'PAID' :
                                                                team.onsite_status === 'QUALIFIED_PENDING' ? 'PENDING' :
                                                                    team.onsite_status === 'WAITING_LIST' ? 'WAITLIST' : 'NOT'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 text-center">
                                                        {teamAny.attendance_confirmed === true ? (
                                                            <span className="text-lg" title="Confirmed">✅</span>
                                                        ) : teamAny.attendance_confirmed === false ? (
                                                            <span className="text-lg" title="Declined">❌</span>
                                                        ) : (
                                                            <span className="text-lg text-gray-300" title="Not responded">—</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 text-center">
                                                        {teamAny.registration_package ? (
                                                            <span className={cn(
                                                                "px-2 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider border",
                                                                teamAny.registration_package === 'REG_ONLY' ? "bg-gray-100 text-gray-600 border-gray-200" :
                                                                    teamAny.registration_package === 'REG_1_TSHIRT' ? "bg-purple-50 text-purple-600 border-purple-200" :
                                                                        "bg-indigo-50 text-indigo-600 border-indigo-200"
                                                            )}>
                                                                {teamAny.registration_package === 'REG_ONLY' ? 'REG' :
                                                                    teamAny.registration_package === 'REG_1_TSHIRT' ? '1 TEE' : '2 TEES'}
                                                            </span>
                                                        ) : (
                                                            <span className="text-sm text-gray-300">—</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Link href={`/nucpa-secret-admin/dashboard/${team.id}`}>
                                                                <PixelButton variant="primary" size="xs">VIEW</PixelButton>
                                                            </Link>
                                                            {canDeleteTeam && (
                                                                <PixelButton
                                                                    variant="outline-red"
                                                                    size="xs"
                                                                    onClick={() => deleteTeam(team.id)}
                                                                >
                                                                    DEL
                                                                </PixelButton>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />

            {/* Charts Modal */}
            {showChartsModal && (
                <div className="fixed inset-0 bg-bg z-50 overflow-y-auto animate-in fade-in duration-200">
                    <div className="min-h-screen w-full p-4 md:p-8">
                        <div className="max-w-7xl mx-auto">
                            <div className="flex items-center justify-between mb-8 sticky top-0 bg-bg/95 backdrop-blur-sm py-4 z-10 border-b border-line">
                                <div>
                                    <h3 className="font-pixel text-3xl text-ink2">📊 Analytics Dashboard</h3>
                                    <p className="text-muted text-sm font-bold uppercase tracking-widest mt-1">
                                        Full-screen Data Visualization
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowChartsModal(false)}
                                    className="w-12 h-12 rounded-xl bg-white border-2 border-line hover:border-red-400 hover:bg-red-50 hover:text-red-500 flex items-center justify-center text-xl transition-all shadow-sm"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
                                {/* University Distribution Bar Chart */}
                                <div className="bg-white border-2 border-line rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow">
                                    <h4 className="font-pixel text-xl text-ink2 mb-6 flex items-center gap-2">
                                        🏫 University Affiliation
                                        <span className="text-xs font-sans text-muted font-normal bg-gray-100 px-2 py-1 rounded-full">Total Members</span>
                                    </h4>
                                    <div className="h-[500px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-line">
                                        <ResponsiveContainer width="100%" height={Math.max(400, universityChartData.length * 40)} id="uni-dist-container">
                                            <BarChart
                                                data={universityChartData}
                                                layout="vertical"
                                                margin={{ left: 20, right: 30, top: 10, bottom: 10 }}
                                                id="uni-dist-chart"
                                            >
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} vertical={true} />
                                                <XAxis type="number" hide />
                                                <YAxis
                                                    dataKey="name"
                                                    type="category"
                                                    tick={{ fontSize: 11, fontWeight: 600, fill: '#334155' }}
                                                    width={150}
                                                    axisLine={false}
                                                    tickLine={false}
                                                />
                                                <Tooltip
                                                    cursor={{ fill: '#f1f5f9' }}
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                    formatter={(value, name, props) => [`${value} Members (${props.payload.percentage}%)`, "Count"]}
                                                />
                                                <Bar
                                                    dataKey="value"
                                                    radius={[0, 4, 4, 0]}
                                                    animationDuration={1000}
                                                >
                                                    {universityChartData.map((entry, index) => (
                                                        <Cell
                                                            key={`cell-${index}`}
                                                            fill={entry.name === "Other Universities" ? "#94a3b8" : CHART_COLORS[index % CHART_COLORS.length]}
                                                        />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Registration Timeline Bar Chart */}
                                <div className="bg-white border-2 border-line rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow">
                                    <h4 className="font-pixel text-xl text-ink2 mb-6 flex items-center gap-2">
                                        📅 Registrations
                                        <span className="text-xs font-sans text-muted font-normal bg-gray-100 px-2 py-1 rounded-full">Last 14 Days</span>
                                    </h4>
                                    <div className="h-96">
                                        <ResponsiveContainer width="100%" height="100%" id="reg-timeline-container">
                                            <BarChart data={registrationChartData} barSize={32} id="reg-timeline-chart">
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                                <XAxis
                                                    dataKey="date"
                                                    tick={{ fontSize: 12, fill: '#64748b' }}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    dy={10}
                                                />
                                                <YAxis
                                                    tick={{ fontSize: 12, fill: '#64748b' }}
                                                    allowDecimals={false}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    dx={-10}
                                                />
                                                <Tooltip
                                                    cursor={{ fill: '#f1f5f9' }}
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                    formatter={(value) => [`${value} Registrations`, "Count"]}
                                                />
                                                <Bar dataKey="count" fill="#14b8a6" radius={[6, 6, 0, 0]} animationDuration={1000} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Registration Funnel - Operational Insights */}
                                <div className="bg-white border-2 border-line rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow">
                                    <h4 className="font-pixel text-xl text-ink2 mb-6 flex items-center gap-2">
                                        📊 Registration Funnel
                                        <span className="text-xs font-sans text-muted font-normal bg-gray-100 px-2 py-1 rounded-full">Conversion Drop-off</span>
                                    </h4>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%" id="reg-funnel-container">
                                            <BarChart data={funnelChartData} layout="vertical" barSize={32} id="reg-funnel-chart">
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} vertical={true} />
                                                <XAxis type="number" hide />
                                                <YAxis
                                                    dataKey="name"
                                                    type="category"
                                                    tick={{ fontSize: 12, fontWeight: 600, fill: '#64748b' }}
                                                    width={100}
                                                    axisLine={false}
                                                    tickLine={false}
                                                />
                                                <Tooltip
                                                    cursor={{ fill: '#f1f5f9' }}
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                    formatter={(value) => [`${value} Teams`, "Count"]}
                                                />
                                                <Bar dataKey="value" radius={[0, 6, 6, 0]} animationDuration={1000} label={{ position: 'right', fill: '#64748b', fontSize: 12, fontWeight: 'bold' }}>
                                                    {funnelChartData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <p className="text-[10px] text-muted font-bold uppercase mt-4 text-center">Identifies where teams need encouragement</p>
                                </div>

                                {/* Codeforces Skill Distribution - Academic Insights */}
                                <div className="bg-white border-2 border-line rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow">
                                    <h4 className="font-pixel text-xl text-ink2 mb-6 flex items-center gap-2">
                                        🚀 CF Skill Level
                                        <span className="text-xs font-sans text-muted font-normal bg-gray-100 px-2 py-1 rounded-full">Problem-Setters guide</span>
                                    </h4>
                                    <div className="h-96">
                                        <ResponsiveContainer width="100%" height="100%" id="cf-skill-container">
                                            <BarChart data={cfSkillData} id="cf-skill-chart" margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                                <XAxis
                                                    dataKey="name"
                                                    tick={{ fontSize: 9, fill: '#64748b', fontWeight: 600 }}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    interval={0}
                                                    angle={-25}
                                                    textAnchor="end"
                                                    height={60}
                                                />
                                                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                                <Tooltip
                                                    cursor={{ fill: '#f1f5f9' }}
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                    formatter={(value) => [`${value} Members`, "Count"]}
                                                />
                                                <Bar dataKey="value" radius={[6, 6, 0, 0]} animationDuration={1000}>
                                                    <LabelList
                                                        dataKey="value"
                                                        position="top"
                                                        style={{ fontSize: 11, fontWeight: 'bold', fill: '#374151' }}
                                                        formatter={(value) => (typeof value === 'number' && value > 0 ? String(value) : '')}
                                                    />
                                                    {cfSkillData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <p className="text-[10px] text-muted font-bold uppercase mt-4 text-center">Helps balance problem difficulty</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Batch Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <h3 className="font-pixel text-xl text-ink2 mb-4">Reject {selectedTeams.size} Teams</h3>
                        <p className="text-sm text-muted mb-4">
                            Enter a rejection note that will be sent to all selected teams:
                        </p>
                        <textarea
                            value={batchRejectNote}
                            onChange={(e) => setBatchRejectNote(e.target.value)}
                            placeholder="Enter rejection reason..."
                            className="w-full p-4 border-2 border-line rounded-xl text-sm font-bold text-ink placeholder:text-muted/50 focus:border-red-400 focus:ring-4 focus:ring-red-100 outline-none resize-none h-32"
                        />
                        <div className="flex justify-end gap-3 mt-4">
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setBatchRejectNote("");
                                }}
                                className="px-4 py-2 text-sm font-bold text-muted hover:text-ink"
                            >
                                Cancel
                            </button>
                            <PixelButton
                                onClick={handleBatchReject}
                                variant="outline-red"
                                size="sm"
                                disabled={!batchRejectNote.trim() || isBatchProcessing}
                            >
                                {isBatchProcessing ? "⏳ PROCESSING..." : "❌ REJECT ALL"}
                            </PixelButton>
                        </div>
                    </div>
                </div>
            )}

            {/* Export Modal */}
            {showExportModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
                        <h3 className="font-pixel text-xl text-ink2 mb-4">⬇ Export Teams CSV</h3>
                        <p className="text-sm text-muted mb-6">
                            Choose filters for your export. Leave empty for full data export.
                        </p>

                        {/* Status Filter */}
                        <div className="mb-4">
                            <label className="block text-xs font-bold uppercase text-muted mb-2">Application Status</label>
                            <select
                                value={exportStatus}
                                onChange={(e) => setExportStatus(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-line rounded-xl text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">All Statuses (Full Export)</option>
                                <option value="APPROVED">Approved Only</option>
                                <option value="REJECTED">Rejected Only</option>
                                <option value="PENDING">Pending Only</option>
                            </select>
                        </div>

                        {/* Onsite Status Filter */}
                        <div className="mb-4">
                            <label className="block text-xs font-bold uppercase text-muted mb-2">Onsite Status</label>
                            <select
                                value={exportOnsiteStatus}
                                onChange={(e) => setExportOnsiteStatus(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-line rounded-xl text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">All Onsite Statuses</option>
                                <option value="NOT_QUALIFIED">Not Qualified</option>
                                <option value="WAITING_LIST">Waiting List</option>
                                <option value="QUALIFIED_PENDING">Qualified (Pending Payment)</option>
                                <option value="QUALIFIED_PAID">Qualified (Paid)</option>
                            </select>
                        </div>

                        {/* Online Status Filter */}
                        <div className="mb-4">
                            <label className="block text-xs font-bold uppercase text-muted mb-2">Online Status</label>
                            <select
                                value={exportOnlineStatus}
                                onChange={(e) => setExportOnlineStatus(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-line rounded-xl text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">All Online Statuses</option>
                                <option value="ELIGIBLE">Eligible</option>
                                <option value="NOT_ELIGIBLE">Not Eligible</option>
                            </select>
                        </div>

                        {/* Attendance Filter */}
                        <div className="mb-4">
                            <label className="block text-xs font-bold uppercase text-muted mb-2">Attendance</label>
                            <select
                                value={exportAttendance}
                                onChange={(e) => setExportAttendance(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-line rounded-xl text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">All Attendance</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="declined">Declined</option>
                                <option value="unknown">Not Responded</option>
                            </select>
                        </div>

                        {/* Package Filter */}
                        <div className="mb-4">
                            <label className="block text-xs font-bold uppercase text-muted mb-2">Registration Package</label>
                            <select
                                value={exportPackage}
                                onChange={(e) => setExportPackage(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-line rounded-xl text-sm font-bold text-ink2 outline-none focus:border-teal cursor-pointer"
                            >
                                <option value="">All Packages</option>
                                <option value="REG_ONLY">Registration Only</option>
                                <option value="REG_1_TSHIRT">Reg + 1 T-Shirt</option>
                                <option value="REG_2_TSHIRTS">Reg + 2 T-Shirts</option>
                            </select>
                        </div>

                        {/* Date Range */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="block text-xs font-bold uppercase text-muted mb-2">From Date</label>
                                <input
                                    type="date"
                                    value={exportDateFrom}
                                    onChange={(e) => setExportDateFrom(e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-line rounded-xl text-sm font-bold text-ink2 outline-none focus:border-teal"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-muted mb-2">To Date</label>
                                <input
                                    type="date"
                                    value={exportDateTo}
                                    onChange={(e) => setExportDateTo(e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-line rounded-xl text-sm font-bold text-ink2 outline-none focus:border-teal"
                                />
                            </div>
                        </div>

                        <div className="flex justify-between items-center">
                            <button
                                onClick={() => {
                                    setExportStatus("");
                                    setExportOnsiteStatus("");
                                    setExportOnlineStatus("");
                                    setExportAttendance("");
                                    setExportPackage("");
                                    setExportDateFrom("");
                                    setExportDateTo("");
                                }}
                                className="text-xs text-muted hover:text-ink font-bold"
                            >
                                Reset Filters
                            </button>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowExportModal(false)}
                                    className="px-4 py-2 text-sm font-bold text-muted hover:text-ink"
                                >
                                    Cancel
                                </button>
                                <PixelButton
                                    onClick={handleExportCSV}
                                    variant="primary"
                                    size="sm"
                                    disabled={isExporting}
                                >
                                    {isExporting ? "⏳ DOWNLOADING..." : "⬇ DOWNLOAD CSV"}
                                </PixelButton>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

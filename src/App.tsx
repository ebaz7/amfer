import React, { useState, useEffect } from "react";
import { 
  Database, 
  Key, 
  Terminal, 
  Settings, 
  HelpCircle, 
  Activity, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Clock, 
  Plus, 
  Trash2, 
  Save,
  Copy, 
  Check, 
  Shield, 
  Play, 
  Search, 
  AlertCircle, 
  Server, 
  UserCheck, 
  Code,
  Lock,
  Smartphone,
  Car,
  TrendingUp,
  Cpu,
  Download,
  BookOpen,
  Github,
  Upload,
  RotateCcw,
  Power,
  FileJson,
  Wrench,
  GitPullRequest,
  Bot
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  SystemStatus, 
  DatabaseConfig, 
  SayanLocalConfig, 
  ApiKey, 
  SayanReportQuery, 
  LogEntry 
} from "./types.ts";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<"manager-bot" | "dashboard" | "keys" | "playground" | "config" | "github" | "maintenance" | "installer" | "api-docs">("manager-bot");
  const [managerSubTab, setManagerSubTab] = useState<"github" | "backup" | "pool" | "restart" | "bat">("github");

  // GitHub Management State
  const [githubRepoUrl, setGithubRepoUrl] = useState("https://github.com/mohammad7375eh/sayan-gateway-management-panel.git");
  const [githubStatus, setGithubStatus] = useState<{
    success: boolean;
    repoUrl: string;
    lastCommit: string;
    hasGit: boolean;
  } | null>(null);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubLog, setGithubLog] = useState<string>("");

  // Backup & Maintenance State
  const [backupJsonText, setBackupJsonText] = useState("");
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState<{ success: boolean; message: string } | null>(null);
  const [poolResetting, setPoolResetting] = useState(false);
  const [restarting, setRestarting] = useState(false);
  const [actionNotify, setActionNotify] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // State
  const [status, setStatus] = useState<SystemStatus>({
    dbConnected: false,
    proxyConnected: false,
    uptime: "0",
    totalRequests: 0,
    successRate: 100
  });

  const [dbConfig, setDbConfig] = useState<DatabaseConfig>({
    host: "localhost",
    port: 1433,
    database: "SayanAccDB",
    user: "sa",
    pass: "",
    encrypt: false,
    trustServerCertificate: true
  });

  const [localConfig, setLocalConfig] = useState<SayanLocalConfig>({
    baseUrl: "http://127.0.0.1:8080/api",
    token: "Bearer ...",
    useProxy: false
  });

  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [queries, setQueries] = useState<SayanReportQuery[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  
  // UI actions state
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyScope, setNewKeyScope] = useState<"all" | "readonly" | "reports_only">("all");
  const [queryConsole, setQueryConsole] = useState("SELECT * FROM tblCustomer WHERE CurrentBalance > 100000000;");
  const [queryResult, setQueryResult] = useState<any>(null);
  const [queryLoading, setQueryLoading] = useState(false);
  const [forceReal, setForceReal] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Sayan Live BI Reports Module State
  const [selectedBiReport, setSelectedBiReport ] = useState<string>("customers");
  const [biSearch, setBiSearch] = useState<string>("");
  const [biResult, setBiResult] = useState<any>(null);
  const [biLoading, setBiLoading] = useState<boolean>(false);

  // Discovery State for MSSQL
  const [discoveryData, setDiscoveryData] = useState<{
    success: boolean;
    currentDb: string;
    databases: string[];
    tables: string[];
    views?: string[];
    error?: string;
  } | null>(null);
  const [discoveryLoading, setDiscoveryLoading] = useState(false);

  // BI Query Config state
  const [biConfigMap, setBiConfigMap] = useState<any>({});
  const [editingBiConfig, setEditingBiConfig] = useState<boolean>(false);
  const [tempBiQuery, setTempBiQuery] = useState<string>("");

  const loadBiConfig = async () => {
    try {
      const data = await fetchJson("/api/gateway/biconfig");
      if (data && typeof data === 'object' && !data.error) {
        setBiConfigMap(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveBiConfig = async () => {
    try {
      setBiLoading(true);
      const res = await fetch("/api/gateway/biconfig", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportKey: selectedBiReport, query: tempBiQuery })
      });
      const data = await res.json();
      if (data.success) {
        setBiConfigMap(data.biConfig);
        setEditingBiConfig(false);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBiLoading(false);
    }
  };

  // Helper to fetch JSON safely verifying content type to prevent non-JSON/HTML crashes
  const fetchJson = async (url: string) => {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await res.json();
      }
      return null;
    } catch (e) {
      console.warn(`Safe fetch failed for ${url}:`, e);
      return null;
    }
  };

  const fetchDiscovery = async () => {
    setDiscoveryLoading(true);
    try {
      const data = await fetchJson("/api/gateway/discover");
      if (data) {
        setDiscoveryData(data);
      }
    } catch (e) {
      console.error("Error fetching discovery metadata", e);
    } finally {
      setDiscoveryLoading(false);
    }
  };

  // New Custom Query Form
  const [newQueryName, setNewQueryName] = useState("");
  const [newQueryText, setNewQueryText] = useState("");
  const [newQueryDesc, setNewQueryDesc] = useState("");
  const [newQueryCat, setNewQueryCat] = useState<'فروش' | 'خرید' | 'مشتریان' | 'حسابداری' | 'انبارداری'>("فروش");

  // Fetch all initial data
  const loadAllData = async () => {
    setRefreshing(true);
    try {
      // Fetch Status
      const statusData = await fetchJson("/api/gateway/status");
      let currentDbConnected = false;
      if (statusData) {
        currentDbConnected = statusData.dbConnected;
        // convert uptime to readable
        const hours = Math.floor(statusData.uptime / 3600);
        const mins = Math.floor((statusData.uptime % 3600) / 60);
        const secs = Math.floor(statusData.uptime % 60);
        setStatus({
          dbConnected: statusData.dbConnected,
          dbError: statusData.dbError,
          proxyConnected: statusData.proxyConnected,
          uptime: `${hours}h ${mins}m ${secs}s`,
          totalRequests: statusData.totalRequests,
          successRate: statusData.successRate
        });
      }

      if (currentDbConnected) {
        await fetchDiscovery();
      } else {
        setDiscoveryData(null);
      }

      await loadBiConfig();

      // Fetch Config
      const configData = await fetchJson("/api/gateway/config");
      if (configData) {
        setDbConfig(configData.dbConfig);
        setLocalConfig(configData.localConfig);
      }

      // Fetch Keys
      const keysData = await fetchJson("/api/gateway/keys");
      if (keysData) {
        setApiKeys(keysData);
      }

      // Fetch Queries
      const queriesData = await fetchJson("/api/gateway/queries");
      if (queriesData) {
        setQueries(queriesData);
      }

      // Fetch Logs
      const logsData = await fetchJson("/api/gateway/logs");
      if (logsData) {
        setLogs(logsData);
      }

    } catch (e) {
      console.error("Error communicating with gateway APIs", e);
    } finally {
      setRefreshing(false);
    }
  };

  const fetchGithubStatus = async () => {
    try {
      const data = await fetchJson("/api/gateway/github/status");
      if (data) {
        setGithubStatus(data);
        if (data.repoUrl) setGithubRepoUrl(data.repoUrl);
      }
    } catch (e) {
      console.error("Failed to fetch github status", e);
    }
  };

  const handleResetPool = async () => {
    setPoolResetting(true);
    try {
      const res = await fetch("/api/gateway/pool/reset", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setActionNotify({ type: 'success', message: data.message });
        loadAllData();
      } else {
        setActionNotify({ type: 'error', message: data.message || "خطا در ریست استخر اتصال" });
      }
    } catch (e: any) {
      setActionNotify({ type: 'error', message: e.message || "ارتباط با سرور برقرار نشد" });
    } finally {
      setPoolResetting(false);
      setTimeout(() => setActionNotify(null), 5000);
    }
  };

  const handleRestartServer = async () => {
    if (!confirm("آیا از ریستارت کامل پروسه و سرویس پل سایان مطمئن هستید؟")) return;
    setRestarting(true);
    try {
      const res = await fetch("/api/gateway/system/restart", { method: "POST" });
      const data = await res.json();
      setActionNotify({ type: 'success', message: data.message || "سرویس در حال بازنشانی است..." });
      setTimeout(() => {
        loadAllData();
        setRestarting(false);
      }, 4000);
    } catch (e: any) {
      setActionNotify({ type: 'success', message: "دستور ریستارت ارسال شد. در حال برقراری مجدد ارتباط..." });
      setTimeout(() => {
        loadAllData();
        setRestarting(false);
      }, 4000);
    }
  };

  const handleExportBackup = () => {
    window.open("/api/gateway/backup/export", "_blank");
  };

  const handleImportBackup = async (backupDataObj?: any) => {
    setRestoreLoading(true);
    setRestoreMsg(null);
    try {
      let payload = backupDataObj;
      if (!payload) {
        if (!backupJsonText.trim()) {
          setRestoreMsg({ success: false, message: "لطفاً محتوای JSON بکاپ را وارد کنید یا فایل آن را آپلود نمایید." });
          setRestoreLoading(false);
          return;
        }
        payload = JSON.parse(backupJsonText);
      }

      const res = await fetch("/api/gateway/backup/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backup: payload })
      });
      const data = await res.json();
      if (data.success) {
        setRestoreMsg({ success: true, message: data.message });
        setBackupJsonText("");
        loadAllData();
      } else {
        setRestoreMsg({ success: false, message: data.error || "بازگردانی تنظیمات با خطا مواجه شد." });
      }
    } catch (err: any) {
      setRestoreMsg({ success: false, message: `ساختار داده‌های فایل بکاپ معتبر نیست: ${err.message}` });
    } finally {
      setRestoreLoading(false);
    }
  };

  const handleGithubUpdate = async () => {
    if (!confirm("آیا مایل به دریافت آخرین تغییرات سورس‌کد از گیت‌هاب و بیلد مجدد پروژه هستید؟")) return;
    setGithubLoading(true);
    setGithubLog("در حال برقراری ارتباط با گیت‌هاب و دریافت آخرین تغییرات کدهای نرم‌افزار...");
    try {
      const res = await fetch("/api/gateway/github/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl: githubRepoUrl })
      });
      const data = await res.json();
      if (data.success) {
        setGithubLog(`[موفقیت‌آمیز] ${data.message}\n\nخروجی بیلد سرور:\n${data.output || 'بدون لاگ اضافی'}`);
        setTimeout(() => loadAllData(), 3000);
      } else {
        setGithubLog(`[خطا] ${data.error || 'بروزرسانی از گیت‌هاب با خطا مواجه گردید.'}\n\nجزئیات:\n${data.details || ''}`);
      }
    } catch (err: any) {
      setGithubLog(`[خطای ارتباط] ${err.message}`);
    } finally {
      setGithubLoading(false);
    }
  };

  const handleGithubInstall = async () => {
    if (!githubRepoUrl.trim()) return;
    setGithubLoading(true);
    setGithubLog(`در حال اتصال و نصب از مخزن: ${githubRepoUrl}...`);
    try {
      const res = await fetch("/api/gateway/github/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl: githubRepoUrl })
      });
      const data = await res.json();
      if (data.success) {
        setGithubLog(`[نصب موفق] ${data.message}\n\n${data.output || ''}`);
        fetchGithubStatus();
      } else {
        setGithubLog(`[خطای نصب] ${data.error || 'اتصال به مخزن جدید برقرار نشد.'}\n${data.details || ''}`);
      }
    } catch (err: any) {
      setGithubLog(`[خطای ارتباط] ${err.message}`);
    } finally {
      setGithubLoading(false);
    }
  };

  const handleGithubUninstall = async () => {
    if (!confirm("آیا از آن‌اینستال و قطع ارتباط با مخزن گیت‌هاب اطمینان دارید؟")) return;
    setGithubLoading(true);
    try {
      const res = await fetch("/api/gateway/github/uninstall", { method: "POST" });
      const data = await res.json();
      setGithubLog(data.message);
      fetchGithubStatus();
    } catch (e: any) {
      setGithubLog(e.message);
    } finally {
      setGithubLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    fetchGithubStatus();
    // Auto refresh status every 15 seconds
    const interval = setInterval(loadAllData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleSaveConfigs = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus("saving");
    setSaveErrorMessage(null);
    try {
      const res = await fetch("/api/gateway/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dbConfig, localConfig })
      });
      
      const resData = await res.json();
      if (resData.success && resData.dbConnected) {
        setSaveStatus("success");
        setSaveErrorMessage(null);
        setTimeout(() => setSaveStatus(null), 4000);
        loadAllData();
      } else {
        setSaveStatus("error");
        setSaveErrorMessage(resData.dbError || resData.message || "اتصال برقرار نشد");
        loadAllData();
      }
    } catch (err: any) {
      setSaveStatus("error");
      setSaveErrorMessage(err.message || "خطا در برقراری ارتباط با سرور");
    }
  };

  const handleCreateApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    try {
      const res = await fetch("/api/gateway/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newKeyName, scope: newKeyScope })
      });
      if (res.ok) {
        setNewKeyName("");
        loadAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteApiKey = async (id: string) => {
    if (!confirm("آیا از حذف این کلید دسترسی مطمئن هستید؟ تراکنش‌های با این کلید متوقف خواهند شد.")) return;
    try {
      const res = await fetch(`/api/gateway/keys/${id}`, { method: "DELETE" });
      if (res.ok) {
        loadAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleApiKey = async (id: string) => {
    try {
      const res = await fetch(`/api/gateway/keys/${id}/toggle`, { method: "PUT" });
      if (res.ok) {
        loadAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddNewQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQueryName || !newQueryText) return;

    try {
      const res = await fetch("/api/gateway/queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newQueryName,
          queryText: newQueryText,
          description: newQueryDesc,
          category: newQueryCat
        })
      });
      if (res.ok) {
        setNewQueryName("");
        setNewQueryText("");
        setNewQueryDesc("");
        loadAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteQuery = async (id: string) => {
    if (!confirm("آیا از حذف این گزارش مطمئن هستید؟")) return;
    try {
      const res = await fetch(`/api/gateway/queries/${id}`, { method: "DELETE" });
      if (res.ok) {
        loadAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const clearGatewayLogs = async () => {
    if (!confirm("آیا مایل به پاک کردن کامل لاگ تراکنش‌ها هستید؟")) return;
    try {
      const res = await fetch("/api/gateway/logs/clear", { method: "POST" });
      if (res.ok) {
        loadAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRunTestQuery = async () => {
    if (!queryConsole.trim()) return;
    setQueryLoading(true);
    setQueryResult(null);
    try {
      const res = await fetch("/api/gateway/query/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ queryText: queryConsole, forceRealConnection: forceReal })
      });
      const data = await res.json();
      setQueryResult(data);
    } catch (e) {
      setQueryResult({ success: false, error: "امکان ارتباط با وب‌سرور مدیریت واسط برقرار نشد." });
    } finally {
      setQueryLoading(false);
    }
  };

  const handleRunBiReport = async (reportKey: string) => {
    setBiLoading(true);
    setBiResult(null);
    setSelectedBiReport(reportKey);

    try {
      // Connects to the specific, production resource-focused route representing the actual enterprise report
      const res = await fetch(`/api/gateway/reports/${reportKey}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      });
      const data = await res.json();
      setBiResult(data);
    } catch (e) {
      setBiResult({ success: false, error: "خطا در اتصال به درگاه واسط سایان. لطفاً مجدداً تلاش نمایید." });
    } finally {
      setBiLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: 'key' | 'code') => {
    navigator.clipboard.writeText(text);
    if (type === 'key') {
      setCopiedKey(text);
      setTimeout(() => setCopiedKey(null), 2500);
    } else {
      setCopiedCode(text);
      setTimeout(() => setCopiedCode(null), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#e4e4e7] font-sans antialiased selection:bg-blue-600 selection:text-white pb-12" style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }} dir="rtl">
      {/* Top Elegant Background Blur Glow */}
      <div className="absolute top-0 right-0 left-0 h-96 bg-gradient-to-b from-blue-600/5 via-transparent to-transparent pointer-events-none -z-10" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        
        {/* App Branding & Header */}
        <header className="flex flex-col md:flex-row items-center justify-between border-b border-[#27272a] pb-5 mb-6 gap-4 bg-[#18181b] p-4 rounded-xl shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center font-bold text-white shadow-md">
              S
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 bg-[#27272a] text-[#a1a1aa] border border-[#27272a] rounded text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  سرویس میانی پل ارتباطی
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">درگاه API سایان</span>
              </div>
              <h1 id="app-title" className="text-xl font-semibold tracking-tight text-white mt-1">
                درگاه واسط و کنترل پنل سایان (Sayan Bridge)
              </h1>
              <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                اتصال و دریافت گزارش‌های دوره حسابداری SQL Server و وب‌سرویس داخلی به اپلیکیشن‌های دیگر
              </p>
            </div>
          </div>

          {/* Quick Connection Badges and Refresh */}
          <div className="flex flex-wrap items-center gap-2">
            <button 
              onClick={handleResetPool} 
              disabled={poolResetting}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded text-xs transition duration-150 font-medium cursor-pointer"
              title="ریست اتصالات دیتابیس (رفع فوری تاخیر و کندی)"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${poolResetting ? 'animate-spin' : ''}`} />
              <span>ریست استخر SQL</span>
            </button>

            <button 
              onClick={handleRestartServer} 
              disabled={restarting}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded text-xs transition duration-150 font-medium cursor-pointer"
              title="ریستارت کامل سرویس و پروسه PM2"
            >
              <Power className={`w-3.5 h-3.5 ${restarting ? 'animate-spin' : ''}`} />
              <span>ریستارت سرویس</span>
            </button>

            <button 
              onClick={loadAllData} 
              disabled={refreshing}
              className="p-2 bg-[#27272a] hover:bg-[#18181b] hover:text-white disabled:opacity-50 text-[#a1a1aa] rounded border border-[#27272a] transition duration-150 relative cursor-pointer"
              title="بروزرسانی وضعیت"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-blue-400' : ''}`} />
            </button>

            {/* DB Badge */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-mono ${
              status.dbConnected 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
            }`}>
              <Database className="w-3.5 h-3.5" />
              <span>SQL: {status.dbConnected ? 'متصل (زنده)' : 'شبیه‌ساز فعال'}</span>
              <span className={`w-1.5 h-1.5 rounded-full ${status.dbConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            </div>

            {/* Proxy URL state */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-[#18181b] border border-[#27272a] text-blue-400 text-xs font-mono">
              <Activity className="w-3.5 h-3.5" />
              <span>پراکسی: فعال</span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            </div>
          </div>
        </header>

        {/* Global Notification Banner */}
        {actionNotify && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mb-4 p-3 rounded-lg border text-xs flex items-center justify-between ${
              actionNotify.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            <div className="flex items-center gap-2 font-medium">
              {actionNotify.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-red-400" />}
              <span>{actionNotify.message}</span>
            </div>
            <button onClick={() => setActionNotify(null)} className="text-zinc-400 hover:text-white px-2 py-0.5 text-sm">&times;</button>
          </motion.div>
        )}

        {/* Tab Navigation Menu */}
        <nav className="flex flex-wrap gap-1.5 border-b border-[#27272a] pb-3 mb-6">
          <button
            onClick={() => setActiveTab("manager-bot")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold transition duration-150 cursor-pointer ${
              activeTab === "manager-bot"
                ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white border border-purple-500/50 shadow-md"
                : "bg-purple-950/40 text-purple-300 hover:bg-purple-900/50 border border-purple-500/30"
            }`}
          >
            <Bot className="w-4 h-4 text-purple-300 animate-pulse" />
            <span>🤖 منیجر بات (Manager Bot)</span>
          </button>

          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition duration-150 cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-[#27272a] text-white border border-[#27272a] shadow-sm"
                : "text-[#a1a1aa] hover:bg-[#18181b] hover:text-[#e4e4e7]"
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-blue-500" />
            <span>پیش‌خوان و مانیتورینگ</span>
          </button>
          
          <button
            onClick={() => setActiveTab("playground")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition duration-150 cursor-pointer ${
              activeTab === "playground"
                ? "bg-[#27272a] text-white border border-[#27272a] shadow-sm"
                : "text-[#a1a1aa] hover:bg-[#18181b] hover:text-[#e4e4e7]"
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-blue-500" />
            <span>کنسول کوئری SQL</span>
          </button>

          <button
            onClick={() => setActiveTab("keys")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition duration-150 cursor-pointer ${
              activeTab === "keys"
                ? "bg-[#27272a] text-white border border-[#27272a] shadow-sm"
                : "text-[#a1a1aa] hover:bg-[#18181b] hover:text-[#e4e4e7]"
            }`}
          >
            <Key className="w-3.5 h-3.5 text-blue-500" />
            <span>کلیدهای API و مستندات اتصال</span>
          </button>

          <button
            onClick={() => setActiveTab("config")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition duration-150 cursor-pointer ${
              activeTab === "config"
                ? "bg-[#27272a] text-white border border-[#27272a] shadow-sm"
                : "text-[#a1a1aa] hover:bg-[#18181b] hover:text-[#e4e4e7]"
            }`}
          >
            <Settings className="w-3.5 h-3.5 text-blue-500" />
            <span>تنظیمات سرور و اتصال</span>
          </button>

          <button
            onClick={() => setActiveTab("github")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition duration-150 cursor-pointer ${
              activeTab === "github"
                ? "bg-[#27272a] text-purple-400 border border-purple-500/30 shadow-sm"
                : "text-purple-400 hover:bg-purple-950/20"
            }`}
          >
            <Github className="w-3.5 h-3.5" />
            <span>آپدیت و مدیریت گیت‌هاب</span>
          </button>

          <button
            onClick={() => setActiveTab("maintenance")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition duration-150 cursor-pointer ${
              activeTab === "maintenance"
                ? "bg-[#27272a] text-amber-400 border border-amber-500/30 shadow-sm"
                : "text-amber-400 hover:bg-amber-950/20"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>بکاپ، بازگردانی و بهینه‌سازی</span>
          </button>

          <button
            onClick={() => setActiveTab("installer")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition duration-150 cursor-pointer ${
              activeTab === "installer"
                ? "bg-[#27272a] text-emerald-400 border border-emerald-500/20 shadow-sm"
                : "text-emerald-400 hover:bg-emerald-950/15"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>آموزش نصب روی سرور (CMD Setup)</span>
          </button>

          <button
            onClick={() => setActiveTab("api-docs")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition duration-150 cursor-pointer mr-auto ${
              activeTab === "api-docs"
                ? "bg-[#27272a] text-blue-400 border border-blue-500/20 shadow-sm"
                : "text-blue-400 hover:bg-blue-950/15"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>مستندات اتصال (Developer API)</span>
          </button>
        </nav>

        {/* Outer Tab Container with Animations */}
        <div className="relative">
          <AnimatePresence mode="wait">

            {/* ======= TAB 0: MANAGER BOT (🤖 منیجر بات) ======= */}
            {activeTab === "manager-bot" && (
              <motion.div
                key="manager-bot"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 text-xs"
              >
                {/* Manager Bot Header */}
                <div className="bg-gradient-to-r from-purple-900/30 via-indigo-900/20 to-[#18181b] border border-purple-500/30 rounded-xl p-6 shadow-md relative overflow-hidden">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shadow-inner">
                        <Bot className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] px-2.5 py-0.5 rounded font-bold uppercase tracking-wider">
                            🤖 منیجر بات زنده (Sayan Manager Bot)
                          </span>
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] px-2 py-0.5 rounded font-mono">
                            نسخه فعال سرور
                          </span>
                        </div>
                        <h2 className="text-lg font-bold text-white mt-1">
                          ربات و کنترل‌پنل مدیریت خودکار واسط سایان
                        </h2>
                        <p className="text-[11px] text-zinc-300 mt-0.5">
                          مدیریت گیت‌هاب (نصب، انیستال، آپدیت)، پشتیبان‌گیری و بازگردانی تنظیمات، رفع کندی دیتابیس و ریستارت سرور
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleResetPool}
                        disabled={poolResetting}
                        className="px-3 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 rounded text-xs transition cursor-pointer flex items-center gap-1.5 font-medium"
                      >
                        <RotateCcw className={`w-3.5 h-3.5 ${poolResetting ? 'animate-spin' : ''}`} />
                        <span>ریست استخر SQL</span>
                      </button>
                      <button
                        onClick={handleRestartServer}
                        disabled={restarting}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 rounded text-xs transition cursor-pointer flex items-center gap-1.5 font-medium"
                      >
                        <Power className={`w-3.5 h-3.5 ${restarting ? 'animate-spin' : ''}`} />
                        <span>ریستارت سرویس</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sub-tab Navigation within Manager Bot */}
                <div className="flex flex-wrap gap-2 border-b border-[#27272a] pb-3">
                  <button
                    onClick={() => setManagerSubTab("github")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs transition cursor-pointer ${
                      managerSubTab === "github"
                        ? "bg-purple-600 text-white shadow-md"
                        : "bg-[#18181b] text-purple-300 hover:bg-[#27272a] border border-[#27272a]"
                    }`}
                  >
                    <Github className="w-4 h-4" />
                    <span>۱. نصب، انیستال و آپدیت از گیت‌هاب</span>
                  </button>

                  <button
                    onClick={() => setManagerSubTab("backup")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs transition cursor-pointer ${
                      managerSubTab === "backup"
                        ? "bg-amber-600 text-white shadow-md"
                        : "bg-[#18181b] text-amber-300 hover:bg-[#27272a] border border-[#27272a]"
                    }`}
                  >
                    <FileJson className="w-4 h-4" />
                    <span>۲. بکاپ و بازگردانی تنظیمات</span>
                  </button>

                  <button
                    onClick={() => setManagerSubTab("pool")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs transition cursor-pointer ${
                      managerSubTab === "pool"
                        ? "bg-emerald-600 text-white shadow-md"
                        : "bg-[#18181b] text-emerald-300 hover:bg-[#27272a] border border-[#27272a]"
                    }`}
                  >
                    <Activity className="w-4 h-4" />
                    <span>۳. تست پینگ، رفع کندی و ریست استخر</span>
                  </button>

                  <button
                    onClick={() => setManagerSubTab("restart")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs transition cursor-pointer ${
                      managerSubTab === "restart"
                        ? "bg-rose-600 text-white shadow-md"
                        : "bg-[#18181b] text-rose-300 hover:bg-[#27272a] border border-[#27272a]"
                    }`}
                  >
                    <Power className="w-4 h-4" />
                    <span>۴. ریستارت کامل پروسه و سرور</span>
                  </button>

                  <button
                    onClick={() => setManagerSubTab("bat")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs transition cursor-pointer ${
                      managerSubTab === "bat"
                        ? "bg-cyan-600 text-white shadow-md"
                        : "bg-[#18181b] text-cyan-300 hover:bg-[#27272a] border border-[#27272a]"
                    }`}
                  >
                    <Terminal className="w-4 h-4" />
                    <span>۵. فایل منوی ویندوز (manager-bot.bat)</span>
                  </button>
                </div>

                {/* Sub-tab 1: GitHub */}
                {managerSubTab === "github" && (
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#27272a] pb-3">
                      <h3 className="font-bold text-white text-xs flex items-center gap-2">
                        <Github className="w-4 h-4 text-purple-400" />
                        <span>مدیریت مخزن گیت‌هاب (امکان نصب، انیستال و آپدیت با آدرس دلخواه)</span>
                      </h3>
                      <button
                        onClick={fetchGithubStatus}
                        className="px-2.5 py-1 bg-[#27272a] hover:bg-[#09090b] text-purple-300 rounded border border-[#27272a] text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>بررسی وضعیت گیت</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#09090b] p-4 rounded-lg border border-[#27272a]">
                      <div>
                        <span className="text-[#71717a] block text-[10px] mb-1 font-mono">CURRENT REPOSITORY URL</span>
                        <p className="font-mono text-purple-300 text-xs truncate dir-ltr text-right">
                          {githubStatus?.repoUrl || githubRepoUrl}
                        </p>
                      </div>
                      <div>
                        <span className="text-[#71717a] block text-[10px] mb-1 font-mono">LAST COMMIT</span>
                        <p className="font-mono text-emerald-400 text-xs truncate dir-ltr text-right">
                          {githubStatus?.lastCommit || "در حال دریافت..."}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <label className="block text-xs font-semibold text-white">آدرس مخزن گیت‌هاب جهت نصب یا آپدیت (GitHub Repository URL):</label>
                      <input
                        type="text"
                        value={githubRepoUrl}
                        onChange={(e) => setGithubRepoUrl(e.target.value)}
                        placeholder="https://github.com/mohammad7375eh/sayan-gateway-management-panel.git"
                        className="w-full bg-[#09090b] border border-[#27272a] rounded px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-purple-500 dir-ltr text-left"
                      />

                      <div className="flex flex-wrap gap-2.5 pt-2">
                        <button
                          onClick={handleGithubUpdate}
                          disabled={githubLoading}
                          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-medium text-xs shadow transition cursor-pointer disabled:opacity-50"
                        >
                          <GitPullRequest className={`w-4 h-4 ${githubLoading ? 'animate-spin' : ''}`} />
                          <span>دریافت آپدیت و کامپایل خودکار (Git Pull & Build)</span>
                        </button>

                        <button
                          onClick={handleGithubInstall}
                          disabled={githubLoading}
                          className="flex items-center gap-2 px-4 py-2 bg-[#27272a] hover:bg-[#18181b] text-purple-300 border border-purple-500/30 rounded font-medium text-xs transition cursor-pointer disabled:opacity-50"
                        >
                          <Plus className="w-4 h-4" />
                          <span>نصب و اتصال مخزن جدید</span>
                        </button>

                        <button
                          onClick={handleGithubUninstall}
                          disabled={githubLoading}
                          className="flex items-center gap-2 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded font-medium text-xs transition cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>قطع اتصال و حذف نصب (Uninstall)</span>
                        </button>
                      </div>
                    </div>

                    {githubLog && (
                      <div className="mt-4 space-y-2">
                        <span className="text-xs font-semibold text-purple-400 flex items-center gap-1.5">
                          <Terminal className="w-3.5 h-3.5" />
                          <span>خروجی ترمینال عملیات گیت‌هاب:</span>
                        </span>
                        <pre className="p-3 bg-[#09090b] border border-[#27272a] rounded-lg text-emerald-400 font-mono text-[11px] whitespace-pre-wrap max-h-60 overflow-y-auto dir-ltr text-left">
                          {githubLog}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-tab 2: Backup */}
                {managerSubTab === "backup" && (
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 space-y-4">
                    <div className="border-b border-[#27272a] pb-3">
                      <h3 className="font-bold text-white text-xs flex items-center gap-2">
                        <FileJson className="w-4 h-4 text-amber-400" />
                        <span>پشتیبان‌گیری و بازگردانی تنظیمات کامل سیستم (Backup & Restore)</span>
                      </h3>
                      <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                        استخراج کامل اطلاعات سرور، کلیدهای API و گزارش‌ها جهت بازگردانی پس از نصب مجدد
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 space-y-3 flex flex-col justify-between">
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-white flex items-center gap-2">
                            <Download className="w-4 h-4 text-amber-400" />
                            <span>دانلود بکاپ کامل تنظیمات</span>
                          </h4>
                          <p className="text-[#a1a1aa] text-[11px] leading-relaxed">
                            دانلود یک فایل JSON شامل کلیدهای API، تنظیمات اتصال دیتابیس سایان و کوئری‌های ذخیره‌شده.
                          </p>
                        </div>
                        <button
                          onClick={handleExportBackup}
                          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>دانلود فایل بکاپ (JSON Export)</span>
                        </button>
                      </div>

                      <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 space-y-3">
                        <h4 className="text-xs font-bold text-white flex items-center gap-2">
                          <Upload className="w-4 h-4 text-blue-400" />
                          <span>بازگردانی تنظیمات از بکاپ</span>
                        </h4>
                        <div className="space-y-2">
                          <input
                            type="file"
                            accept=".json"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (evt) => {
                                  try {
                                    const parsed = JSON.parse(evt.target?.result as string);
                                    handleImportBackup(parsed);
                                  } catch (err: any) {
                                    setRestoreMsg({ success: false, message: "فایل انتخاب شده JSON معتبر نیست." });
                                  }
                                };
                                reader.readAsText(file);
                              }
                            }}
                            className="block w-full text-xs text-zinc-400 file:mr-4 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
                          />
                          <textarea
                            rows={3}
                            value={backupJsonText}
                            onChange={(e) => setBackupJsonText(e.target.value)}
                            placeholder="یا کد JSON بکاپ را اینجا Paste کنید..."
                            className="w-full bg-[#18181b] border border-[#27272a] rounded p-2 text-white font-mono text-[10px] focus:outline-none focus:border-blue-500 dir-ltr text-left"
                          />
                          <button
                            onClick={() => handleImportBackup()}
                            disabled={restoreLoading}
                            className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 text-xs"
                          >
                            <Upload className={`w-3.5 h-3.5 ${restoreLoading ? 'animate-spin' : ''}`} />
                            <span>بازگردانی داده‌های بکاپ</span>
                          </button>
                          {restoreMsg && (
                            <div className={`p-2 rounded text-[11px] font-medium ${restoreMsg.success ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                              {restoreMsg.message}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-tab 3: Connection Pool & Ping */}
                {managerSubTab === "pool" && (
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 space-y-4">
                    <div className="border-b border-[#27272a] pb-3">
                      <h3 className="font-bold text-white text-xs flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-400" />
                        <span>سیستم هوشمند حذف تاخیر پینگ و بازسازی استخر دیتابیس (Latency & Pool Fix)</span>
                      </h3>
                      <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                        بررسی مکانیسم‌های فعال نگه داشتن دیتابیس بدون افت پینگ یا قطعی سوکت
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-[#09090b] p-3.5 rounded-lg border border-[#27272a] space-y-1">
                        <span className="text-[10px] text-zinc-400 block font-mono">CONNECTION POOL</span>
                        <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>استخر دائمی Global</span>
                        </span>
                        <p className="text-[10px] text-zinc-500">حذف زمان ساخت مجدد اتصال (۱.۸ ثانیه)</p>
                      </div>

                      <div className="bg-[#09090b] p-3.5 rounded-lg border border-[#27272a] space-y-1">
                        <span className="text-[10px] text-zinc-400 block font-mono">KEEP-ALIVE HEARTBEAT</span>
                        <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>پینگ هر ۳۰ ثانیه</span>
                        </span>
                        <p className="text-[10px] text-zinc-500">جلوگیری از قطع اتصالات بایت‌های بی‌پاسخ</p>
                      </div>

                      <div className="bg-[#09090b] p-3.5 rounded-lg border border-[#27272a] space-y-1">
                        <span className="text-[10px] text-zinc-400 block font-mono">NON-BLOCKING FILE I/O</span>
                        <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>ذخیره‌سازی غیرهمگام</span>
                        </span>
                        <p className="text-[10px] text-zinc-500">عدم قفل شدن Event Loop در زیربار</p>
                      </div>

                      <div className="bg-[#09090b] p-3.5 rounded-lg border border-[#27272a] space-y-1">
                        <span className="text-[10px] text-zinc-400 block font-mono">SCHEMA CACHE</span>
                        <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>کش جداول فیزیکی</span>
                        </span>
                        <p className="text-[10px] text-zinc-500">سرعت فوق‌العاده در اصلاح کوئری‌ها</p>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between bg-[#09090b] p-4 rounded-lg border border-[#27272a]">
                      <div>
                        <h4 className="font-bold text-white text-xs">ریست فوری استخر اتصالات SQL</h4>
                        <p className="text-[11px] text-[#a1a1aa] mt-0.5">در صورت مشاهده تاخیر در شبکه یا تغییر ساختار دیتابیس، استخر را با یک کلیک بازسازی کنید.</p>
                      </div>
                      <button
                        onClick={handleResetPool}
                        disabled={poolResetting}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-medium text-xs flex items-center gap-2 transition cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        <RotateCcw className={`w-4 h-4 ${poolResetting ? 'animate-spin' : ''}`} />
                        <span>بازسازی و ریست فوری استخر اتصال</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Sub-tab 4: Server Restart */}
                {managerSubTab === "restart" && (
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 space-y-4">
                    <div className="border-b border-[#27272a] pb-3">
                      <h3 className="font-bold text-white text-xs flex items-center gap-2">
                        <Power className="w-4 h-4 text-rose-400" />
                        <span>ریستارت کامل پروسه سرور واسط (Server Restart)</span>
                      </h3>
                      <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                        بازنشانی کامل حافظه موقت (RAM)، بارگذاری مجدد فایل کدرها و پاکسازی پروسس‌های معلق در PM2
                      </p>
                    </div>

                    <div className="bg-[#09090b] border border-rose-500/20 p-5 rounded-xl space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                          <Power className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-xs">راه اندازی مجدد پروسه sayan-api در PM2</h4>
                          <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                            سرویس ظرف ۱ ثانیه به صورت بی‌صدا مجدداً راه‌اندازی شده و تمامی اتصالات تازه‌سازی می‌شوند.
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={handleRestartServer}
                          disabled={restarting}
                          className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold text-xs flex items-center gap-2 transition cursor-pointer disabled:opacity-50 shadow-md"
                        >
                          <Power className={`w-4 h-4 ${restarting ? 'animate-spin' : ''}`} />
                          <span>تایید و اجرای ریستارت سرویس</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-tab 5: Windows Batch Bot File */}
                {managerSubTab === "bat" && (
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 space-y-4">
                    <div className="border-b border-[#27272a] pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-white text-xs flex items-center gap-2">
                          <Terminal className="w-4 h-4 text-cyan-400" />
                          <span>فایل اجرای دابل‌کلیک منوی مدیریت ویندوز (manager-bot.bat)</span>
                        </h3>
                        <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                          این فایل در پوشه اصلی پروژه قرار دارد. با دابل‌کلیک روی آن در محیط ویندوز، منوی نصب، انیستال، بکاپ‌گیری و آپدیت باز می‌شود.
                        </p>
                      </div>
                      <a
                        href="/api/manager/download-bat"
                        download="manager-bot.bat"
                        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-bold text-xs flex items-center gap-2 transition cursor-pointer shrink-0 shadow-md"
                      >
                        <Download className="w-4 h-4" />
                        <span>دانلود مستقیم فایل manager-bot.bat</span>
                      </a>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 space-y-3">
                        <h4 className="text-xs font-bold text-cyan-300 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>نحوه اجرا در ویندوز (Windows Execution Guide)</span>
                        </h4>
                        <ol className="list-decimal list-inside space-y-2 text-[11px] text-zinc-300 leading-relaxed">
                          <li>به پوشه اصلی پروژه در ویندوز بروید: <code className="bg-[#18181b] px-1.5 py-0.5 rounded text-amber-300 font-mono">C:\sayan-gateway-management-panel</code></li>
                          <li>روی فایل <strong className="text-white">manager-bot.bat</strong> دابل‌کلیک کنید.</li>
                          <li>یک پنجره Command Prompt مشکی رنگ با منوی فارسی شکیل باز می‌شود.</li>
                          <li>شماره گزینه دلخواه (۱ تا ۸) را وارد کنید و Enter بزنید.</li>
                          <li>موقع <strong className="text-purple-300">آپدیت</strong> و <strong className="text-rose-300">انیستال</strong>، فایل‌ها و تنظیمات به طور <strong className="text-emerald-300">۱۰۰٪ خودکار بکاپ‌گیری</strong> می‌شوند.</li>
                        </ol>
                      </div>

                      <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 space-y-2">
                        <h4 className="text-xs font-bold text-zinc-300 flex items-center gap-2">
                          <Bot className="w-4 h-4 text-purple-400" />
                          <span>پیش‌نمایش منوی متنی ویندوز (CLI Preview)</span>
                        </h4>
                        <pre className="p-3 bg-[#18181b] border border-[#27272a] rounded-lg text-emerald-400 font-mono text-[10px] leading-relaxed overflow-x-auto dir-ltr text-left">
{`================================================================================
                    🤖 SAYAN GATEWAY MANAGER BOT (ربات مدیریت سایان)
================================================================================

  [1] 🚀 نصب و راه‌اندازی اولیه (Install & Setup Port 5000)
  [2] 🔄 آپدیت مستقیم از گیت‌هاب (GitHub Update) + [بکاپ‌گیری خودکار]
  [3] 🗑️ آن‌انیستال و حذف سرویس (Uninstall) + [بکاپ‌گیری خودکار]
  [4] 💾 بکاپ‌گیری دستی از تنظیمات و داده‌ها (Manual Backup)
  [5] ♻️ بازگردانی آخرین بکاپ (Restore Backup)
  [6] ⚡ ریستارت سرویس، پاکسازی RAM و کاهش پینگ (Restart & Ping Fix)
  [7] 📌 تنظیم استارت‌آپ خودکار ویندوز بعد از ریستارت (Windows Auto-Start)
  [8] 🚪 خروج (Exit)

================================================================================`}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
            
            {/* ======= TAB 1: DASHBOARD OVERVIEW ======= */}
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 text-xs"
              >
                {/* Stats Cards Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  
                  <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] flex items-center justify-between">
                    <div>
                      <span className="text-[#a1a1aa] block text-[11px] font-medium">پایگاه داده اصلی سایان</span>
                      <span className="text-sm font-semibold text-white mt-1 block">
                        {status.dbConnected ? 'متصل (MS SQL)' : 'شبیه‌ساز هوشمند'}
                      </span>
                    </div>
                    <div className={`p-2 rounded ${status.dbConnected ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                      <Database className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] flex items-center justify-between">
                    <div>
                      <span className="text-[#a1a1aa] block text-[11px] font-medium">نرخ موفقیت کدهای پاسخ</span>
                      <span className="text-sm font-mono font-semibold text-white mt-1 block">
                        %{status.successRate}
                      </span>
                    </div>
                    <div className="p-2 bg-blue-500/10 text-blue-500 rounded">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] flex items-center justify-between">
                    <div>
                      <span className="text-[#a1a1aa] block text-[11px] font-medium">کل پردازش تراکنش‌ها</span>
                      <span className="text-sm font-mono font-semibold text-white mt-1 block">
                        {status.totalRequests}
                      </span>
                    </div>
                    <div className="p-2 bg-blue-500/10 text-blue-500 rounded">
                      <Activity className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] flex items-center justify-between">
                    <div>
                      <span className="text-[#a1a1aa] block text-[11px] font-medium">مدت زمان آنلاین بودن سرویس</span>
                      <span className="text-sm font-mono font-semibold text-white mt-1 block">
                        {status.uptime}
                      </span>
                    </div>
                    <div className="p-2 bg-rose-500/10 text-rose-500 rounded">
                      <Clock className="w-5 h-5" />
                    </div>
                  </div>

                </div>

                {/* DB simulated Alert with explanation */}
                {!status.dbConnected && (
                  <div className="bg-[#18181b] border border-amber-500/20 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-[11px] space-y-1.5 flex-1">
                      <h4 className="font-semibold text-amber-400 text-xs">حالت شبیه‌ساز بانک اطلاعاتی سایان فعال است</h4>
                      <p className="text-[#a1a1aa] leading-relaxed">
                        اتصال به پایگاه داده واقعی MS SQL Server در حال حاضر ناموفق است و سیستم داده‌های تستی شبیه‌ساز را برمی‌گرداند.
                      </p>
                      {status.dbError && (
                        <div className="bg-[#09090b] border border-rose-900/40 rounded p-2 text-rose-300 font-mono text-[10.5px] text-left select-all" dir="ltr">
                          <span className="text-rose-400 font-bold block mb-0.5">علت خطای اتصال به SQL Server:</span>
                          {status.dbError}
                        </div>
                      )}
                      <p className="text-[#71717a] text-[10.5px]">
                        برای برقراری اتصال واقعی، اطلاعات سرور و پسورد را در زبانه <strong className="text-amber-200">«تنظیمات سرور»</strong> اصلاح کرده و ذخیره کنید.
                      </p>
                    </div>
                  </div>
                )}

                {/* Middle Grid - Active Key Status & Traffic */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  
                  {/* Left Column: API Overview & Traffic Monitor */}
                  <div className="lg:col-span-2 bg-[#18181b] rounded-xl border border-[#27272a] overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between border-b border-[#27272a] p-4">
                      <h3 className="font-semibold text-[#e4e4e7] flex items-center gap-2 text-xs">
                        <Activity className="w-4 h-4 text-emerald-500" />
                        مانیتورینگ زنده ترافیک ورودی (Live Traffic Monitor)
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-[10px] text-[#71717a]">در حال شنود...</span>
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto max-h-[350px]">
                      {logs.filter(l => (l.endpoint || l.url)?.startsWith('/api/external/v1')).length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-[#71717a]">
                          <Activity className="w-8 h-8 opacity-20 mb-2" />
                          <p>هنوز درخواستی از خارج پنل دریافت نشده است.</p>
                          <p className="text-[10px] mt-1 italic">نکته: از زبانه مستندات برای تست اتصال استفاده کنید.</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-[#27272a]">
                          {logs.filter(l => (l.endpoint || l.url)?.startsWith('/api/external/v1')).slice(0, 15).map((log) => (
                            <div key={log.id} className="p-3 hover:bg-[#1c1c1f] transition-colors flex items-center gap-4">
                              <div className={`w-8 h-8 rounded shrink-0 flex items-center justify-center font-mono text-[10px] font-bold ${
                                log.status < 400 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                              }`}>
                                {log.status}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-white text-[11px] font-bold uppercase">{log.method}</span>
                                  <span className="text-[#a1a1aa] font-mono text-[10px] truncate" dir="ltr">{log.endpoint || log.url}</span>
                                </div>
                                <div className="text-[10px] text-[#71717a] mt-0.5 truncate">
                                  {log.message || log.error || 'درخواست پردازش شد'}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-[10px] text-white font-mono">{new Date(log.timestamp).toLocaleTimeString('fa-IR')}</div>
                                <div className="text-[9px] text-[#71717a] mt-0.5 font-mono" dir="ltr">{log.ip || log.source}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <div className="p-3 bg-[#1c1c1f]/50 border-t border-[#27272a] flex justify-between items-center text-[10px]">
                      <span className="text-[#71717a]">نمودار وضعیت درخواست‌های خارجی</span>
                      <button 
                        onClick={loadAllData}
                        className="text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                      >
                        <RefreshCw className="w-3 h-3" />
                        به‌روزرسانی لحظه‌ای
                      </button>
                    </div>
                  </div>

                  {/* Right Column: API Highlights */}
                  <div className="lg:col-span-1 space-y-4">
                    <div className="bg-[#18181b] rounded-xl border border-[#27272a] p-4">
                      <h3 className="font-semibold text-[#e4e4e7] flex items-center gap-2 text-xs mb-3">
                        <Shield className="w-4 h-4 text-blue-500" />
                        وضعیت امنیت کلیدها
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <span className="text-[11px] text-[#a1a1aa]">تعداد کلیدهای فعال صادر شده:</span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-lg font-mono font-bold text-white">{apiKeys.filter(k => k.status === 'active').length}</span>
                            <span className="text-[11px] text-[#71717a]">عدد فعال</span>
                          </div>
                        </div>
                      </div>
                    </div>

                      <div className="p-3 bg-[#09090b] rounded-lg border border-[#27272a] text-[11px] text-[#a1a1aa] leading-relaxed space-y-2">
                        <div className="font-bold text-[#e4e4e7] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ویژگی‌های سیستم امنیتی:
                        </div>
                        <ul className="list-disc leading-relaxed list-inside space-y-1 text-[#71717a]">
                          <li>مجوز دسترسی توکن Bearer</li>
                          <li>موتور محافظ ضد SQL Injection جهت کوئری‌ها</li>
                          <li>جداسازی منطقی محدوده‌های دسترسی کلیدها (Scope)</li>
                          <li>لاگ‌گیری خودکار از آی‌پی‌ها و زمان پاسخ</li>
                        </ul>
                      </div>

                      <button 
                        onClick={() => setActiveTab("keys")}
                        className="w-full py-2 bg-[#27272a] hover:bg-[#18181b] text-white text-[11px] font-semibold rounded border border-[#27272a] text-center block transition-colors cursor-pointer"
                      >
                        مدیریت کلیدهای API و کدهای آماده
                      </button>
                    </div>

                    {/* Full-width Row: Prebuilt Reports List */}
                    <div className="lg:col-span-3 bg-[#18181b] rounded-xl border border-[#27272a] p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-[#27272a] pb-2">
                      <h3 className="font-semibold text-[#e4e4e7] flex items-center gap-2 text-xs">
                        <Terminal className="w-4 h-4 text-blue-500" />
                        گزارش‌های اصلی و کوئری‌های پیش‌فرض
                      </h3>
                      <span className="text-[11px] text-[#71717a]">{queries.length} گزارش استاندارد</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                      {queries.map((q) => (
                        <div key={q.id} className="p-3 bg-[#09090b] hover:bg-[#1c1c1f] border border-[#27272a] rounded-lg transition-colors group flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-medium px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">
                                {q.category}
                              </span>
                              <span className="text-[10px] font-mono text-[#71717a] uppercase">
                                {q.isCustom ? 'کوئری سفارشی' : 'سایان پیش‌فرض'}
                              </span>
                            </div>
                            <h4 className="text-xs font-semibold text-[#e4e4e7] mt-2 group-hover:text-blue-400 transition-colors">
                              {q.name}
                            </h4>
                            <p className="text-[11px] text-[#a1a1aa] mt-1 line-clamp-2 leading-relaxed">
                              {q.description}
                            </p>
                          </div>

                          <div className="mt-3 pt-2 border-t border-[#27272a] flex items-center justify-between">
                            <span className="text-[10px] font-mono text-[#71717a]">
                              ID: {q.id}
                            </span>
                            <button
                              onClick={() => {
                                setQueryConsole(q.queryText);
                                setActiveTab("playground");
                              }}
                              className="text-[11px] text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              باز کردن در کنسول
                              <Play className="w-3 h-3 text-blue-400" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Logging / Audit Trail Section */}
                <div className="bg-[#18181b] rounded-xl border border-[#27272a] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[9px] font-bold animate-pulse">لاگ زنده (LIVE)</div>
                      <h3 className="font-semibold text-white text-xs">لاگ تراکنش‌ها و درخواست‌های متصل شده</h3>
                    </div>
                    <button 
                      onClick={clearGatewayLogs}
                      className="text-[11px] text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      پاکسازی لاگ‌ها
                    </button>
                  </div>

                  {logs.length === 0 ? (
                    <div className="text-center py-8 text-[#71717a] bg-[#09090b] rounded-lg border border-[#27272a]">
                      <Activity className="w-6 h-6 text-[#27272a] mx-auto mb-2" />
                      <span className="text-xs font-semibold block text-[#a1a1aa]">هیچ تراکنشی هنوز ثبت نشده است.</span>
                      <p className="text-[11px] text-[#71717a] mt-0.5">تراکنش‌های تستی یا از برنامه‌های دیگر در اینجا نمایش داده خواهند شد.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-[#27272a] bg-[#09090b]">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-[#1c1c1f] text-[#71717a] border-b border-[#27272a]">
                          <tr>
                            <th className="p-2.5 font-medium">زمان ثبت</th>
                            <th className="p-2.5 font-medium">کلاینت / کلید دسترسی</th>
                            <th className="p-2.5 font-medium">آدرس درگاه واسط</th>
                            <th className="p-2.5 font-medium">نوع اتصال</th>
                            <th className="p-2.5 font-medium">زمان پاسخ</th>
                            <th className="p-2.5 font-medium">آی‌پی درخواست</th>
                            <th className="p-2.5 font-medium">وضعیت</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#27272a]">
                          {logs.map((log) => (
                            <tr key={log.id} className="hover:bg-[#27272a]/30 transition-colors text-[11px]">
                              <td className="p-2.5 text-[#a1a1aa] font-mono">
                                {new Date(log.timestamp).toLocaleTimeString("fa-IR")}
                              </td>
                              <td className="p-2.5 font-semibold text-[#e4e4e7]">
                                {log.apiKeyName || "پنل مدیریت مستقیم"}
                              </td>
                              <td className="p-2.5 text-[#a1a1aa] font-mono text-left" dir="ltr">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold mr-1.5 ${
                                  log.method === 'GET' ? 'bg-emerald-600/20 text-emerald-500' : 'bg-blue-600/20 text-blue-500'
                                }`}>{log.method}</span>
                                {log.url}
                              </td>
                              <td className="p-2.5 text-[#e4e4e7]">
                                {log.source === "sql-direct" && (
                                  <span className="text-emerald-400 font-semibold">MS SQL مستقیم</span>
                                )}
                                {log.source === "api-proxy" && (
                                  <span className="text-blue-400 font-semibold">پراکسی وب‌سایان</span>
                                )}
                                {log.source === "simulation" && (
                                  <span className="text-amber-400 font-semibold">شبیه‌ساز (فال‌بک)</span>
                                )}
                              </td>
                              <td className="p-2.5 font-mono text-[#a1a1aa]">
                                {log.responseTime}ms
                              </td>
                              <td className="p-2.5 font-mono text-[#71717a]">
                                {log.ip}
                              </td>
                              <td className="p-2.5">
                                {log.status >= 200 && log.status < 300 ? (
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold text-[10px]">
                                    {log.status} OK
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold text-[10px]" title={log.error}>
                                    {log.status} Error
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

              </motion.div>
            )}


            {/* ======= TAB 2: QUERY CONSOLE & BI REPORTS  ======= */}
            {activeTab === "playground" && (
              <motion.div
                key="playground"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                
                {/* 📊 داشبورد مستقل گزارشات مدیریتی و حقیقی سایان */}
                <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 space-y-4 shadow-sm" id="sayan-bi-dashboard">
                  <div className="border-b border-[#27272a]/70 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                        <h3 className="font-bold text-white text-xs sm:text-sm">
                          📊 تحلیل‌گر هوشمند هوش تجاری و گزارشات مدیریتی واقعی سایان
                        </h3>
                      </div>
                      <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                        با انتخاب هر یک از گزارشات حسابداری رسمی زیر، کوئری‌های بهینه به صورت زنده روی پایگاه‌داده فیزیکی سایان اجرا و تحلیل آماری کالاها، تراکنش‌ها یا مشتریان نمایش داده می‌شود.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 text-[10.5px]">
                      {status.dbConnected ? (
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full font-medium flex items-center gap-1.5 shadow-sm">
                          <Check className="w-3.5 h-3.5" />
                          دیتابیس سایان زنده و متصل است
                        </span>
                      ) : (
                        <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-full font-medium flex items-center gap-1.5 shadow-sm">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                          اجرا روی موتور شبیه‌ساز (آفلاین)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 4 Report Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    
                    <button
                      id="bi-btn-customers"
                      onClick={() => handleRunBiReport("customers")}
                      disabled={biLoading}
                      className={`text-right p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedBiReport === "customers"
                          ? "bg-blue-600/10 border-blue-500/60 shadow-lg text-white"
                          : "bg-[#09090b] border-[#27272a] text-[#a1a1aa] hover:bg-[#1c1c1f] hover:border-[#3f3f46]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="p-2 rounded bg-blue-500/10 text-blue-400 font-bold">
                          <UserCheck className="w-4 h-4 text-blue-500" />
                        </span>
                        <span className="text-[9px] font-semibold tracking-wider text-[#71717a] uppercase font-mono">
                          tblCustomer
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white mb-1">
                        تراز بدهکاران و بستانکاران
                      </h4>
                      <p className="text-[10px] text-[#71717a] leading-relaxed">
                        تراز جامع حساب مشتریان، شرکا و اشخاص دارای تراکنش مالی در سایان
                      </p>
                    </button>

                    <button
                      id="bi-btn-goods"
                      onClick={() => handleRunBiReport("goods")}
                      disabled={biLoading}
                      className={`text-right p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedBiReport === "goods"
                          ? "bg-blue-600/10 border-blue-500/60 shadow-lg text-white"
                          : "bg-[#09090b] border-[#27272a] text-[#a1a1aa] hover:bg-[#1c1c1f] hover:border-[#3f3f46]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="p-2 rounded bg-blue-500/10 text-blue-400 font-bold">
                          <Database className="w-4 h-4 text-blue-500" />
                        </span>
                        <span className="text-[9px] font-semibold tracking-wider text-[#71717a] uppercase font-mono">
                          tblGoods / tblStock
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white mb-1">
                        موجودی و ارزش انبار
                      </h4>
                      <p className="text-[10px] text-[#71717a] leading-relaxed">
                        ارزیابی فیزیکی موجودی انبار کالاها همراه با ارزش ریالی قیمت فروش کالا
                      </p>
                    </button>

                    <button
                      id="bi-btn-sales"
                      onClick={() => handleRunBiReport("sales")}
                      disabled={biLoading}
                      className={`text-right p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedBiReport === "sales"
                          ? "bg-blue-600/10 border-blue-500/60 shadow-lg text-white"
                          : "bg-[#09090b] border-[#27272a] text-[#a1a1aa] hover:bg-[#1c1c1f] hover:border-[#3f3f46]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="p-2 rounded bg-blue-500/10 text-blue-400 font-bold">
                          <TrendingUp className="w-4 h-4 text-blue-500" />
                        </span>
                        <span className="text-[9px] font-semibold tracking-wider text-[#71717a] uppercase font-mono">
                          tblFactor / Invoices
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white mb-1">
                        ریز عملکرد فاکتورهای فروش
                      </h4>
                      <p className="text-[10px] text-[#71717a] leading-relaxed">
                        مبالغ پورسانت، تخفیف فاکتورها، مالیات با ارزش‌افزوده و تفضیلی خریدار
                      </p>
                    </button>

                    <button
                      id="bi-btn-accounting"
                      onClick={() => handleRunBiReport("accounting")}
                      disabled={biLoading}
                      className={`text-right p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedBiReport === "accounting"
                          ? "bg-blue-600/10 border-blue-500/60 shadow-lg text-white"
                          : "bg-[#09090b] border-[#27272a] text-[#a1a1aa] hover:bg-[#1c1c1f] hover:border-[#3f3f46]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="p-2 rounded bg-blue-500/10 text-blue-400 font-bold">
                          <Activity className="w-4 h-4 text-blue-500" />
                        </span>
                        <span className="text-[9px] font-semibold tracking-wider text-[#71717a] uppercase font-mono">
                          tblSanad / Accounting
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white mb-1">
                        دفتر کل اسناد حسابداری
                      </h4>
                      <p className="text-[10px] text-[#71717a] leading-relaxed">
                        موازنه دو طرفه اسناد بدهکار و بستانکار ثبت شده در سیستم اسناد رسمی سایان
                      </p>
                    </button>

                  </div>

                  {/* Action Bar (Fetch & Parameter Filter) */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#09090b] p-3 rounded-lg border border-[#27272a]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-[#a1a1aa] font-medium font-mono bg-[#18181b] border border-[#27272a] px-2.5 py-1 rounded">
                        گزارش انتخابی: {
                          selectedBiReport === "customers" ? "تراز معین اشخاص" :
                          selectedBiReport === "goods" ? "کاردکس موجودی کالا" :
                          selectedBiReport === "sales" ? "فاکتورهای فروش اخیر" : "دفتر روزنامه اسناد مالی"
                        }
                      </span>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto self-end">
                      <button
                        id="bi-fetch-btn"
                        onClick={() => handleRunBiReport(selectedBiReport)}
                        disabled={biLoading}
                        className="w-full sm:w-auto px-5 py-2 hover:opacity-90 disabled:opacity-50 text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        {biLoading ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-white text-white" />
                        )}
                        <span>واکشی مستقیم از دیتابیس سایان (Real Run)</span>
                      </button>
                      <button
                        onClick={() => {
                          setTempBiQuery(biConfigMap[selectedBiReport]?.query || "");
                          setEditingBiConfig(!editingBiConfig);
                        }}
                        className="p-2 bg-[#27272a] hover:bg-[#3f3f46] rounded border border-[#3f3f46] transition-colors text-white"
                        title="ویرایش دستی کوئری SQL"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Edit BI Config Area */}
                  {editingBiConfig && (
                    <div className="bg-[#18181b] border border-[#27272a] rounded-lg p-4 space-y-3 mt-2">
                       <h5 className="text-[11px] text-white font-bold flex items-center gap-2">
                         <Terminal className="w-4 h-4 text-emerald-400" />
                         <span>شخصی‌سازی کوئری SQL برای گزارش جاری</span>
                       </h5>
                       <p className="text-[10px] text-[#a1a1aa] leading-relaxed">
                         در صورتی که جداول دیتابیس شما نام‌های متفاوتی (مانند `ACT_TBL_001`) دارند، کوئری استاندارد پایین را متناسب با دیتابیس خود بازنویسی کنید. اگر کوئری سفارشی ذخیره شود، سیستم به جای کوئری پیش‌فرض از آن استفاده خواهد کرد.
                       </p>
                       <textarea
                         value={tempBiQuery}
                         onChange={(e) => setTempBiQuery(e.target.value)}
                         placeholder="SELECT TOP 100 ... FROM ACT_TBL_xyz"
                         className="w-full bg-[#09090b] border border-[#27272a] rounded p-3 text-xs text-[#e4e4e7] font-mono outline-none focus:border-blue-500 text-left min-h-[120px]"
                         dir="ltr"
                       />
                       <div className="flex gap-2">
                         <button
                           onClick={saveBiConfig}
                           disabled={biLoading || !tempBiQuery.trim()}
                           className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded text-[11px] text-white font-bold flex items-center gap-2"
                         >
                           <Save className="w-3 h-3" />
                           <span>ذخیره کوئری سفارشی</span>
                         </button>
                         <button
                           onClick={() => {
                             setTempBiQuery("");
                             saveBiConfig(); // Save empty to revert to default
                           }}
                           className="px-4 py-2 bg-rose-600 hover:bg-rose-500 rounded text-[11px] text-white font-bold flex items-center gap-2"
                         >
                           <Trash2 className="w-3 h-3" />
                           <span>حذف سفارشی و بازگشت به پیش‌فرض</span>
                         </button>
                       </div>
                    </div>
                  )}

                  {/* BI Result Display Grid */}
                  <div className="space-y-4 pt-1">
                    
                    {biLoading && (
                      <div className="text-[#a1a1aa] text-center bg-[#09090b] rounded-lg p-16 border border-[#27272a] flex flex-col items-center justify-center gap-3">
                        <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                        <span className="font-bold text-white text-xs">اتصال همزمان کابل دیتابیس به سایان...</span>
                        <p className="text-[10.5px] text-[#71717a] max-w-md leading-relaxed">
                          سیستم با دستور مستقیم SQL در حال فراخوانی اطلاعات از جداول محلی سیستم حسابداری شما با دور زدن لایه‌های شبیه‌ساز است. لطفاً شکیبا باشید.
                        </p>
                      </div>
                    )}

                    {!biLoading && !biResult && (
                      <div className="text-center py-10 bg-[#09090b] rounded-lg border border-[#27272a] text-[#71717a] space-y-1">
                        <Database className="w-7 h-7 text-[#27272a] mx-auto mb-2" />
                        <span className="text-xs font-bold block text-[#a1a1aa]">درخواست آماده ارسال به دیتابیس اصلی سایان است.</span>
                        <p className="text-[11px] text-[#71717a]">روی دکمه آبی رنگ «واکشی مستقیم از دیتابیس سایان» کلیک کنید تا پاسخ حقیقی واکشی شود.</p>
                      </div>
                    )}

                    {!biLoading && biResult && biResult.success === false && (
                      <div className="p-4 bg-rose-500/5 hover:bg-rose-500/[0.08] rounded-xl border border-rose-500/20 text-rose-300 space-y-3" dir="rtl">
                        <div className="flex items-start gap-2.5">
                          <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <span className="font-bold flex items-center gap-1 text-xs text-rose-400">
                              خطای پایگاه داده زنده سایان (LIVE DBMS Connection Refused)
                            </span>
                            <p className="text-[11px] leading-relaxed text-[#a1a1aa]">
                              پایگاه داده زنده مایکروسافت SQL سرور سایان نتوانست درخواست شما را پردازش کند. متن خطای سیستمی زیر را جهت عیب‌یابی مشاهده فرمایید:
                            </p>
                          </div>
                        </div>

                        <pre className="p-3 bg-[#09090b] rounded border border-rose-950/40 text-[10.5px] text-rose-300 leading-relaxed overflow-x-auto whitespace-pre-wrap font-mono">
                          {biResult.error}
                        </pre>

                        {biResult.hint && (
                          <div className="bg-blue-500/10 border border-blue-500/20 rounded-md p-3 text-blue-300 text-[10.5px] leading-relaxed mt-2" dir="rtl">
                            <strong className="block mb-1 text-blue-400">💡 راهنمای سرور:</strong>
                            {biResult.hint}
                          </div>
                        )}
                        
                        {biResult.tables_found && (
                          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-md p-3 text-emerald-300 text-[10.5px] leading-relaxed mt-2" dir="ltr">
                            <strong className="block mb-2 text-emerald-400 text-right" dir="rtl">📋 جداول موجود در دیتابیس فعلی:</strong>
                            <div className="max-h-32 overflow-y-auto font-mono opacity-80 break-words">{biResult.tables_found}</div>
                            <p className="mt-2 text-right text-[10px] text-emerald-400" dir="rtl">اگر جدول مورد نیاز شما در اینجا نیست، از سربرگ <b>مدیریت سرور سایان</b>، در کادر کشف خودکار، دیتابیس صحیح را انتخاب کنید.</p>
                          </div>
                        )}

                        <div className="bg-rose-500/10 p-3 rounded-lg border border-rose-500/10 text-[10.5px] text-rose-300/90 leading-relaxed md:grid md:grid-cols-2 md:gap-4 space-y-2 md:space-y-0 font-medium">
                          <div className="space-y-1">
                            <p className="font-bold text-[#e4e4e7]">🔍 چرا این خطا رخ داد؟</p>
                            <ul className="list-disc list-inside space-y-1 text-[#a1a1aa] text-[10px]">
                              <li>احتمالاً فایروال سیستم/سرور کلاینت پورت ۱۴۳۳ را مسدود کرده است.</li>
                              <li>مشخصات دیتابیس یا پسورد وارد شده در تب «تنظیمات سرور» نادرست است.</li>
                              <li>جدول یا نام ستون‌های اصلی دیتابیس با نسخه سایان شما تفاوت ساختاری دارد.</li>
                            </ul>
                          </div>

                          <div className="space-y-1">
                            <p className="font-bold text-[#e4e4e7]">🔧 راه‌حل اضطراری عیب‌یابی:</p>
                            <ul className="list-disc list-inside space-y-1 text-[#a1a1aa] text-[10px]">
                              <li>از زبانه <strong className="text-blue-400">«تنظیمات سرور»</strong> آی‌پی یا نام وب‌سایت لوکال و پورت را دقیقاً فیکس مجدد کنید.</li>
                              <li>اطمینان حاصل کنید دسترسی یوزر <code className="bg-[#09090b] px-1 text-amber-200 text-[10px]">sa</code> یا مشابه فعال است.</li>
                              <li>از زبانه پایین (کنسول توسعه آزاد) برای تست کوئری دلخواه استفاده کنید.</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {!biLoading && biResult && biResult.success && (
                      <div className="space-y-4">
                        
                        {/* Summary metrics header of returned rows */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#09090b] p-3 rounded-lg border border-[#27272a]">
                          <div className="flex items-center gap-3">
                            <div className="text-xs font-semibold text-[#a1a1aa]">
                              نتایج واکشی شده: <span className="text-emerald-400 font-bold font-mono pl-1">{biResult.rows?.length || 0} ردیف داده معتبر</span>
                            </div>
                            <div className="text-[10px] text-[#71717a] font-mono border-r border-[#27272a] pr-3">
                              زمان پردازش: {biResult.responseTime}ms | سورس: {
                                biResult.source === 'sql-direct' ? "اتصال مستقیم MS SQL سایان" : "شبیه‌ساز آفلاین"
                              }
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Search Client-side */}
                            <div className="relative">
                              <input
                                type="text"
                                placeholder="جستجوی سریع بین رادیف‌ها..."
                                value={biSearch}
                                onChange={(e) => setBiSearch(e.target.value)}
                                className="bg-[#18181b] text-white text-[10px] px-3 py-1.5 rounded border border-[#27272a] focus:border-blue-500 outline-none w-48 pr-7 text-right"
                              />
                              <Search className="w-3 h-3 text-[#71717a] absolute right-2.5 top-2.5" />
                            </div>

                            {/* Export Buttons */}
                            <button
                              id="excel-csv-export-btn"
                              onClick={() => {
                                if (!biResult.rows || biResult.rows.length === 0) return;
                                const headers = Object.keys(biResult.rows[0]);
                                const csvContent = "data:text/csv;charset=utf-8,\ufeff" 
                                  + [headers.join(",")].concat(
                                      biResult.rows.map((row: any) => 
                                        headers.map(h => `"${String(row[h] !== null ? row[h] : '').replace(/"/g, '""')}"`).join(",")
                                      )
                                    ).join("\n");
                                const encodedUri = encodeURI(csvContent);
                                const link = document.createElement("a");
                                link.setAttribute("href", encodedUri);
                                link.setAttribute("download", `Sayan_${selectedBiReport}_Report_${new Date().toISOString().slice(0,10)}.csv`);
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                              }}
                              className="px-2.5 py-1.5 bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] rounded text-[10px] font-semibold text-[#e4e4e7] cursor-pointer flex items-center gap-1 transition-colors"
                              title="دانلود گزارش به فرمت اکسل CSV"
                            >
                              <Download className="w-3.5 h-3.5 text-blue-400" />
                              <span>اکسل (CSV)</span>
                            </button>
                          </div>
                        </div>

                        {/* Interactive Visual Graph & Table Layout Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                          
                          {/* 1. Left Graphic Column (Visual Bars) */}
                          <div className="lg:col-span-1">
                            {(() => {
                              const rows = biResult.rows || [];
                              const chartItems = rows
                                .map((row: any) => {
                                  // Find label values
                                  const label = row["نام مشتری/همکار"] || row["نام شخص"] || row["نام کالا"] || row["نام خریدار"] || row["شرح سند"] || Object.values(row)[1] || "Unknown";
                                  // Find key numeric column
                                  const rawVal = row["مانده ریالی"] || row["موجودی"] || row["ارزش تخمینی انبار"] || row["مبلغ نهایی فاکتور"] || row["جمع کل ناخالص"] || row["بدهکار"] || row["بستانکار"] || Object.values(row).find(v => typeof v === "number") || 0;
                                  return { label: String(label), value: Math.abs(Number(rawVal)) };
                                })
                                .filter((item: any) => item.value > 0)
                                .slice(0, 8); // top 8 to visualize

                              const maxVal = Math.max(...chartItems.map((i: any) => i.value), 1);

                              if (chartItems.length === 0) {
                                return (
                                  <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 text-center text-[#71717a] text-[10.5px] h-full flex items-center justify-center min-h-[150px]">
                                    برای این نوع گزارش، نمودار توزیعی ارقام به دلیل عدم وجود ردیف های عددی بزرگتر از صفر برقرار نشد.
                                  </div>
                                );
                              }

                              return (
                                <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 space-y-4">
                                  <div className="space-y-0.5">
                                    <span className="text-[11px] font-bold text-white block">📊 نمودار زنده اقلام برتر فیزیکی</span>
                                    <span className="text-[9.5px] text-[#71717a]">تحلیل سهم مادی بزرگترین رکوردهای دریافتی از دیتابیس سایان</span>
                                  </div>

                                  <div className="space-y-3.5 pt-1">
                                    {chartItems.map((item: any, idx: number) => {
                                      const percent = Math.min(100, Math.round((item.value / maxVal) * 100));
                                      return (
                                        <div key={idx} className="space-y-1">
                                          <div className="flex justify-between items-center text-[10px] gap-1.5">
                                            <span className="text-[#e4e4e7] truncate max-w-[120px]" title={item.label}>{item.label}</span>
                                            <span className="text-emerald-400 font-mono font-bold shrink-0">{item.value.toLocaleString("fa-IR")}</span>
                                          </div>
                                          <div className="w-full bg-[#18181b] h-2 rounded-full overflow-hidden border border-[#27272a]/80">
                                            <div 
                                              className="bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-400 h-full rounded-full transition-all duration-700"
                                              style={{ width: `${percent}%` }}
                                            />
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>

                          {/* 2. Right Data Grid Table (Zebra Rows) */}
                          <div className="lg:col-span-2">
                            <div className="bg-[#09090b] rounded-xl border border-[#27272a] overflow-hidden">
                              {(() => {
                                // Filter based on client state
                                const rawRows = biResult.rows || [];
                                const filtered = rawRows.filter((row: any) => {
                                  if (!biSearch) return true;
                                  return Object.values(row).some(
                                    v => String(v !== null ? v : '').toLowerCase().includes(biSearch.toLowerCase())
                                  );
                                });

                                if (filtered.length === 0) {
                                  return (
                                    <div className="text-[#a1a1aa] text-center py-20 text-[11px]">
                                      رکوردی سازگار با عبارت جستجوی «<span className="text-blue-400">{biSearch}</span>» یافت نشد.
                                    </div>
                                  );
                                }

                                const headers = Object.keys(filtered[0] || {});

                                return (
                                  <div className="overflow-auto max-h-[360px]" dir="rtl">
                                    <table className="w-full text-right text-[11px] border-collapse">
                                      <thead className="bg-[#1c1c1f] text-[#a1a1aa] border-b border-[#27272a] sticky top-0">
                                        <tr>
                                          {headers.map((h, idx) => (
                                            <th key={idx} className="p-3 font-semibold text-[#a1a1aa] whitespace-nowrap">{h}</th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-[#27272a] font-mono">
                                        {filtered.map((row: any, rIdx: number) => (
                                          <tr key={rIdx} className="hover:bg-[#18181b] transition-colors/20">
                                            {headers.map((h, cIdx) => {
                                              const rawVal = row[h];
                                              const isNum = typeof rawVal === "number" && h.toLowerCase() !== "code" && !h.endsWith("کد");
                                              
                                              return (
                                                <td key={cIdx} className={`p-3 text-[11px] ${isNum ? 'text-emerald-400 font-bold' : 'text-[#e4e4e7]'}`}>
                                                  {rawVal === null || rawVal === undefined 
                                                    ? <span className="text-[#71717a]">-</span> 
                                                    : isNum 
                                                      ? rawVal.toLocaleString("fa-IR") + (h.includes("ریال") || h.includes("قیمت") || h.includes("مانده") ? " ریال" : "")
                                                      : String(rawVal)
                                                  }
                                                </td>
                                              );
                                            })}
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>

                        </div>

                      </div>
                    )}

                  </div>

                </div>

                {/* 💻 کنسول توسعه آزاد کوئری‌های تعاملی بالا */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" id="developer-sql-playground">
                  
                  {/* Left panel: Catalog of Sayan Tables or SQL Discovery */}
                  <div className="lg:col-span-1 bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-4">
                    <div className="border-b border-[#27272a] pb-2 flex items-center justify-between">
                      <h3 className="font-semibold text-white flex items-center gap-2 text-xs">
                        <Database className="w-4 h-4 text-blue-500" />
                        ساختار و جداول دیتابیس سایان
                      </h3>
                      {status.dbConnected && (
                        <button 
                          onClick={fetchDiscovery}
                          disabled={discoveryLoading}
                          title="بروزرسانی جداول و پایگاه‌داده‌ها"
                          className="p-1 hover:bg-[#27272a] rounded text-[#a1a1aa] transition-colors cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${discoveryLoading ? 'animate-spin' : ''}`} />
                        </button>
                      )}
                    </div>

                    {status.dbConnected && discoveryData?.success ? (
                      <div className="space-y-4 text-xs">
                        {/* List of other Databases */}
                        <div className="space-y-1.5">
                          <span className="font-semibold text-[#a1a1aa] text-[11px] block">
                            پایگاه‌داده‌های یافت‌شده روی سرور:
                          </span>
                          <div className="flex flex-wrap gap-1 max-h-[100px] overflow-y-auto pr-1">
                            {discoveryData.databases?.map((dbName: string, idx: number) => {
                              const isActive = dbName.toLowerCase() === dbConfig.database.toLowerCase();
                              return (
                                <button
                                  key={idx}
                                  onClick={() => {
                                    // Set name in form
                                    setDbConfig(prev => ({ ...prev, database: dbName }));
                                    // Provide help on console
                                    setQueryConsole(`-- تغییر به دیتابیس ${dbName} در موتور SQL\nSELECT TOP 10 * FROM [${dbName}].INFORMATION_SCHEMA.TABLES;`);
                                  }}
                                  className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all cursor-pointer ${
                                    isActive
                                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                      : "bg-[#09090b] border-[#27272a] text-[#71717a] hover:text-[#e4e4e7] hover:border-[#3f3f46]"
                                  }`}
                                  title="روی این دیتابیس کلیک کرده و سپس در تب تنظیمات آن را ذخیره کنید."
                                >
                                  {dbName}
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[9.5px] text-[#71717a] leading-relaxed">
                            💡 راهنما: برای جابجایی دیتابیس غول‌پیکر (مثلاً <span className="text-amber-200">{`LepanBaft`}</span> یا پسوندهای اختصاصی)، آن را کلیک کرده و از زبانه <strong className="text-[#a1a1aa]">تنظیمات سرور</strong> ذخیره کنید.
                          </p>
                        </div>

                        {/* List of physical tables in the current DB */}
                        <div className="space-y-1.5 pt-2 border-t border-[#27272a]/70">
                          <span className="font-semibold text-[#a1a1aa] text-[11px] flex justify-between">
                            <span>جداول فیزیکی کشف شده:</span>
                            <span className="text-blue-400 font-mono">({discoveryData.tables?.length || 0})</span>
                          </span>
                          <div className="space-y-1 max-h-[220px] overflow-y-auto pr-1 font-mono text-[10.5px]">
                            {discoveryData.tables?.length === 0 ? (
                              <div className="text-[#71717a] text-center py-2">
                                جدولی یافت نشد. به نظر می‌رسد جدول ارگانیک وجود ندارد یا دسترسی یوزر محدود است.
                              </div>
                            ) : (
                              discoveryData.tables?.map((tblName: string, idx: number) => {
                                // check common Sayan names
                                const nameLower = tblName.toLowerCase();
                                const isCustomer = nameLower.includes("customer") || nameLower.includes("cust") || nameLower.includes("moshtari") || nameLower.includes("person");
                                const isFactor = nameLower.includes("factor") || nameLower.includes("invoice") || nameLower.includes("sanad");
                                const isGoods = nameLower.includes("goods") || nameLower.includes("kala") || nameLower.includes("stock") || nameLower.includes("anbar");
                                return (
                                  <div
                                    key={idx}
                                    onClick={() => setQueryConsole(`SELECT TOP 100 * FROM [${tblName}];`)}
                                    className="flex items-center justify-between p-1.5 bg-[#09090b] hover:bg-[#1c1c1f] hover:border-[#3f3f46] border border-[#27272a] rounded cursor-pointer transition-colors"
                                    title="کلیک برای پیش‌نویس دستور دریافت کل جدول"
                                  >
                                    <span className="text-[#e4e4e7] truncate text-[10px]" dir="ltr">{tblName}</span>
                                    {isCustomer && (
                                      <span className="text-[9px] px-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">مشتریان</span>
                                    )}
                                    {isFactor && (
                                      <span className="text-[9px] px-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">فاکتورها</span>
                                    )}
                                    {isGoods && (
                                      <span className="text-[9px] px-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded">کالا/انبار</span>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>

                        {/* List of views in the current DB */}
                        {discoveryData.views && discoveryData.views.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t border-[#27272a]/70">
                            <span className="font-semibold text-[#a1a1aa] text-[11px] flex justify-between">
                              <span>نماهای اطلاعاتی (Views):</span>
                              <span className="text-emerald-400 font-mono">({discoveryData.views.length})</span>
                            </span>
                            <div className="space-y-1 max-h-[150px] overflow-y-auto pr-1 font-mono text-[10.5px]">
                              {discoveryData.views.map((viewName: string, idx: number) => {
                                return (
                                  <div
                                    key={`v-${idx}`}
                                    onClick={() => setQueryConsole(`SELECT TOP 100 * FROM [${viewName}];`)}
                                    className="flex items-center justify-between p-1.5 bg-[#09090b] hover:bg-[#1c1c1f] hover:border-[#3f3f46] border border-[#27272a] rounded cursor-pointer transition-colors"
                                  >
                                    <span className="text-emerald-400/80 text-[10px] truncate" dir="ltr">{viewName}</span>
                                    <Database className="w-3 h-3 text-emerald-500/50" />
                                  </div>
                                );
                              })}
                            </div>
                            <p className="text-[9.5px] text-[#71717a] py-1 leading-relaxed">
                              نکته: در نرم‌افزارهایی مثل سایان معمولاً ساختار واقعی جداول کدگذاری شده در قالب ویوها (مثلاً vw_Customer) تعریف می‌شود. شما می‌توانید از آن‌ها به جای جداول خام استفاده کنید.
                            </p>
                          </div>
                        )}

                      </div>
                    ) : (
                      <div className="space-y-3 text-xs">
                        <div className="text-[11px] text-[#a1a1aa] bg-[#27272a]/20 p-2.5 rounded border border-[#27272a] leading-relaxed">
                          <p className="text-amber-300 font-semibold mb-1">⚠️ پایگاه داده تستی (آفلاین):</p>
                          <span className="text-[10px] leading-relaxed block text-justify">
                            در حالت شبیه‌ساز ماکت جداول پیش‌فرض استاندارد سایان (مشتریان، فاکتورها، انبارداری) آماده تست وب‌سایت شماست. محض اتصال حقیقی دیتابیس MSSQL، جداول بیزنس شما در این بخش قرائت می‌شوند.
                          </span>
                        </div>

                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                          <div className="space-y-1">
                            <span className="font-semibold text-[#e4e4e7] font-mono text-[11px]">tblCustomer (جدول مشتریان)</span>
                            <div className="p-2 bg-[#09090b] border border-[#27272a] rounded text-[10.5px] text-[#a1a1aa] leading-relaxed font-mono">
                              CustomerID [شناسه مشتری]<br />
                              CustomerCode [کد مشتری]<br />
                              CustomerName [نام مشتری]<br />
                              CurrentBalance [مانده حساب]
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="font-semibold text-[#e4e4e7] font-mono text-[11px]">tblFactor (جدول فاکتورها)</span>
                            <div className="p-2 bg-[#09090b] border border-[#27272a] rounded text-[10.5px] text-[#a1a1aa] leading-relaxed font-mono">
                              FactorID, FactorNo, FactorDate, CustomerID, TotalPrice
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="font-semibold text-[#e4e4e7] font-mono text-[11px]">tblGoods (جدول کالاها)</span>
                            <div className="p-2 bg-[#09090b] border border-[#27272a] rounded text-[10.5px] text-[#a1a1aa] leading-relaxed font-mono">
                              GoodsID, GoodsCode, GoodsName, SalePrice
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right panel: Editor and Terminal */}
                  <div className="lg:col-span-3 bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white flex items-center gap-2 text-xs">
                        <Terminal className="w-4 h-4 text-blue-500" />
                        اجرای مستقیم کوئری SQL در بانک سایان
                      </h3>
                      
                      <div className="flex gap-1.5">
                        <button 
                          onClick={() => setQueryConsole("SELECT TOP 50 * FROM tblCustomer ORDER BY CurrentBalance DESC;")}
                          className="px-2 py-1 bg-[#27272a] hover:bg-[#18181b] text-[#e4e4e7] rounded text-[10px] font-mono border border-[#27272a] cursor-pointer transition-colors"
                        >
                          تست مشتریان
                        </button>
                        <button 
                          onClick={() => setQueryConsole("SELECT TOP 50 * FROM tblFactor ORDER BY FactorDate DESC;")}
                          className="px-2 py-1 bg-[#27272a] hover:bg-[#18181b] text-[#e4e4e7] rounded text-[10px] font-mono border border-[#27272a] cursor-pointer transition-colors"
                        >
                          تست فاکتورها
                        </button>
                        <button 
                          onClick={() => setQueryConsole("SELECT TOP 50 * FROM tblGoods WHERE SalePrice > 100000;")}
                          className="px-2 py-1 bg-[#27272a] hover:bg-[#18181b] text-[#e4e4e7] rounded text-[10px] font-mono border border-[#27272a] cursor-pointer transition-colors"
                        >
                          تست کالاها
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="relative">
                        <textarea
                          value={queryConsole}
                          onChange={(e) => setQueryConsole(e.target.value)}
                          className="w-full h-40 bg-[#09090b] text-emerald-400 p-4 rounded-lg font-mono text-xs border border-[#27272a] focus:border-blue-500 leading-relaxed outline-none"
                          placeholder="کد SQL خود را در این بخش مینویسید..."
                          dir="ltr"
                        />
                        <div className="absolute bottom-3 left-4 text-[10px] text-[#71717a] font-mono">
                          Microsoft SQL Server Console
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#09090b] p-3 rounded-lg border border-[#27272a] gap-3">
                        <div className="space-y-1">
                          <div className="text-xs text-slate-400">
                            {status.dbConnected ? (
                              <span className="text-emerald-400 flex items-center gap-1 font-medium">
                                <Check className="w-3.5 h-3.5" />
                                آماده اجرا روی پایگاه داده زنده سایان
                              </span>
                            ) : forceReal ? (
                              <span className="text-rose-400 flex items-center gap-1 font-semibold">
                                <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                                تلاش برای تست حقیقی فیزیکی دیتابیس (بدون شبیه‌ساز)
                              </span>
                            ) : (
                              <span className="text-amber-400 flex items-center gap-1 font-semibold">
                                <AlertCircle className="w-3.5 h-3.5" />
                                حالت شبیه‌ساز (آفلاین): کوئری روی حافظه مجازی اجرا می‌شود
                              </span>
                            )}
                          </div>
                          
                          <label className="flex items-center gap-2 cursor-pointer select-none text-[10.5px] text-[#a1a1aa] hover:text-[#e4e4e7] transition-colors pt-1">
                            <input
                              type="checkbox"
                              checked={forceReal}
                              onChange={(e) => setForceReal(e.target.checked)}
                              className="w-3.5 h-3.5 rounded bg-[#1c1c1f] border-[#27272a] text-blue-600 focus:ring-0 checked:bg-blue-600 cursor-pointer"
                            />
                            <span className="font-semibold text-blue-400">⚡ الزامی کردن اجرای مستقیم روی پایگاه داده زنده سایان</span>
                          </label>
                        </div>
                        <button
                          onClick={handleRunTestQuery}
                          disabled={queryLoading}
                          className="px-4 py-2 hover:opacity-90 disabled:opacity-50 text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded transition-colors flex items-center gap-2 cursor-pointer shadow-sm shrink-0"
                        >
                          {queryLoading ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-white text-white" />
                          )}
                          <span>اجرای کوئری</span>
                        </button>
                      </div>
                    </div>

                    {/* Result Panel */}
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#e4e4e7]">خروجی و نتایج فاکس:</span>
                        {queryResult && (
                          <div className="text-[10px] font-mono text-[#71717a]">
                            زمان اجرا: {queryResult.responseTime} میلی‌ثانیه | تعداد ردیف: {queryResult.recordCount} 
                            {queryResult.simulated && ' | (داده شبیه‌سازی شده)'}
                          </div>
                        )}
                      </div>

                      <div className="bg-[#09090b] rounded-lg p-3 font-mono text-xs border border-[#27272a] min-h-[150px] max-h-[350px] overflow-auto">
                        {!queryResult && !queryLoading && (
                          <div className="text-[#71717a] text-center py-10">
                            پس از زدن کلید اجرای کوئری، خروجی دیتاگرید یا پیغام خطا در این قسمت ظاهر خواهد شد.
                          </div>
                        )}

                        {queryLoading && (
                          <div className="text-[#a1a1aa] text-center py-10 flex flex-col items-center gap-2">
                            <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />
                            <span>در حال اجرای دستور در پایگاه داده حسابداری...</span>
                          </div>
                        )}

                        {queryResult && queryResult.success === false && (
                          <div className="text-rose-400 space-y-2">
                            <span className="font-semibold flex items-center gap-1">
                              <XCircle className="w-4 h-4 text-rose-500" />
                              خطا در اجرای کوئری:
                            </span>
                            <pre className="p-3 bg-rose-950/20 rounded border border-rose-950/30 text-xs text-rose-300 leading-relaxed overflow-x-auto whitespace-pre-wrap">{queryResult.error}</pre>
                            <p className="text-[10px] text-[#71717a]">{queryResult.hint}</p>
                          </div>
                        )}

                        {queryResult && queryResult.success && (
                          <div className="space-y-3">
                            {queryResult.corrections && (
                              <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[10.5px] rounded-lg space-y-1" dir="rtl">
                                <span className="font-semibold block text-blue-400">⚡ هماهنگ‌سازی و اصلاح هوشمند ساختار دیتابیس سایان:</span>
                                <ul className="list-disc list-inside space-y-1 text-blue-300/90 text-[10px]">
                                  {queryResult.corrections.map((corr: string, idx: number) => (
                                    <li key={idx} className="mr-2">{corr}</li>
                                  ))}
                                </ul>
                                {queryResult.correctedQuery && (
                                  <div className="mt-2 pt-2 border-t border-blue-500/20 font-mono text-[10px] text-[#a1a1aa] break-all">
                                    دستور نهایی اجرا شده روی دیتابیس: <span className="bg-[#09090b] px-2 py-0.5 rounded border border-[#27272a] text-[#e4e4e7]">{queryResult.correctedQuery}</span>
                                  </div>
                                )}
                              </div>
                            )}

                            {queryResult.simulated && (
                              <div className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] rounded inline-block">
                                نمایش داده شده از موتور شبیه‌ساز سایان (درحالت آفلاین بانک)
                              </div>
                            )}

                            {queryResult.rows && queryResult.rows.length === 0 ? (
                              <div className="text-[#71717a] text-center py-6">
                                پاسخ کوئری خالی بود. رکوردی مطابق جستجو یافت نشد.
                              </div>
                            ) : (
                              <div className="overflow-auto max-h-[280px]">
                                <table className="w-full text-right text-[11px] border-collapse">
                                  <thead className="bg-[#1c1c1f] text-[#71717a] border-b border-[#27272a]">
                                    <tr>
                                      {Object.keys(queryResult.rows[0] || {}).map((key, i) => (
                                        <th key={i} className="p-2 font-mono text-[#a1a1aa] font-medium">{key}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[#27272a]">
                                    {queryResult.rows.map((row: any, i: number) => (
                                      <tr key={i} className="hover:bg-[#27272a]/30 transition-colors">
                                        {Object.values(row).map((val: any, j) => (
                                          <td key={j} className="p-2 text-[#e4e4e7]">
                                            {typeof val === 'number' ? val.toLocaleString("fa-IR") : String(val)}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              </motion.div>
            )}


            {/* ======= TAB 3: API KEYS MANAGEMENT  ======= */}
            {activeTab === "keys" && (
              <motion.div
                key="keys"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  
                  {/* Left Column: Create new token */}
                  <div className="lg:col-span-1 bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-3 h-fit">
                    <h3 className="font-semibold text-white text-xs flex items-center gap-2">
                      <Plus className="w-4.5 h-4.5 text-blue-500" />
                      صدور کلید اتصال جدید (API Key)
                    </h3>
                    <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                      برای متصل کردن هر نرم‌افزار جدید (مثلا وب‌سایت وردپرسی، اپلیکیشن اندروید یا بات تلگرام)، یک کلید دسترسی جداگانه صادر کنید تا تراکنش‌ها را ایزوله و تفکیک نمایید.
                    </p>

                    <form onSubmit={handleCreateApiKey} className="space-y-3 pt-1">
                      <div className="space-y-1">
                        <label className="text-[11px] text-[#a1a1aa] font-medium">نام کلاینت / متصل شونده:</label>
                        <input
                          type="text"
                          required
                          value={newKeyName}
                          onChange={(e) => setNewKeyName(e.target.value)}
                          className="w-full bg-[#09090b] border border-[#27272a] rounded p-2 text-xs text-[#e4e4e7] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                          placeholder="مانند: وب‌سایت فروشگاه دیجی کالا"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] text-[#a1a1aa] font-medium">سطح امنیتی دسترسی (Scope):</label>
                        <select
                          value={newKeyScope}
                          onChange={(e: any) => setNewKeyScope(e.target.value)}
                          className="w-full bg-[#09090b] border border-[#27272a] rounded p-2 text-xs text-[#e4e4e7] outline-none focus:border-blue-500 transition-colors"
                        >
                          <option value="all">دسترسی کامل (اجرای SQL سفارشی و گزارشات)</option>
                          <option value="readonly">فقط خواندنی عمومی (مشتریان، فاکتورها، کالاها)</option>
                          <option value="reports_only">محدود شده به گزارشات از پیش تعیین شده</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs rounded shadow transition-colors cursor-pointer"
                      >
                        صدور و ایجاد توکن
                      </button>
                    </form>
                  </div>

                  {/* Right Column: Manage Keys and Docs */}
                  <div className="lg:col-span-2 bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-4">
                    <div className="space-y-3">
                      <h3 className="font-semibold text-white text-xs">کلیدهای دسترسی پیشین صادر شده</h3>
                      
                      {apiKeys.length === 0 ? (
                        <div className="text-center py-6 text-[#71717a] bg-[#09090b] rounded-lg border border-[#27272a] text-xs">
                          کلید دسترسی فعال وجود ندارد. از باکس سمت راست یک کلید صادر کنید.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {apiKeys.map((k) => (
                            <div key={k.id} className="p-3 bg-[#09090b] border border-[#27272a] rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-[#1c1c1f]/50 transition-colors">
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-white text-xs">{k.name}</span>
                                  {k.status === 'active' ? (
                                    <span className="px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[9px] font-bold">فعال</span>
                                  ) : (
                                    <span className="px-1.5 py-0.2 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded text-[9px] font-bold">لغو امتیاز شده</span>
                                  )}
                                  <span className="px-1.5 py-0.2 bg-[#27272a] text-[#a1a1aa] rounded text-[9px] font-mono">Scope: {k.scope}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <code className="text-xs font-mono text-blue-400 select-all bg-[#18181b] px-1.5 py-0.5 rounded border border-[#27272a]">{k.key}</code>
                                  <button
                                    onClick={() => copyToClipboard(k.key, 'key')}
                                    className="text-[#71717a] hover:text-[#e4e4e7] transition-colors cursor-pointer"
                                    title="کپی کردن توکن کلید"
                                  >
                                    {copiedKey === k.key ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  </button>
                                </div>
                                <div className="text-[10px] text-[#71717a]">
                                  صادر شده در {new Date(k.createdAt).toLocaleDateString("fa-IR")} | دفعات فراخوانی: <strong className="text-[#a1a1aa] font-mono">{k.requestCount} بار</strong>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 self-end sm:self-center">
                                <button
                                  onClick={() => handleToggleApiKey(k.id)}
                                  className={`px-2.5 py-1 rounded text-[10px] font-semibold transition-colors border cursor-pointer ${
                                    k.status === 'active'
                                      ? 'bg-amber-500/10 text-amber-500 border-amber-500/15 hover:bg-amber-500/20'
                                      : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/15 hover:bg-emerald-500/20'
                                  }`}
                                >
                                  {k.status === 'active' ? 'غیرفعال‌سازی موقت' : 'فعال‌سازی مجدد'}
                                </button>
                                <button
                                  onClick={() => handleDeleteApiKey(k.id)}
                                  className="p-1.5 bg-[#27272a] hover:bg-rose-950/20 text-[#71717a] hover:text-rose-400 border border-[#27272a] hover:border-rose-900/40 rounded transition-colors cursor-pointer"
                                  title="حذف دائمی"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Developer Integration Documentation */}
                    <div className="pt-4 border-t border-[#27272a] space-y-3">
                      <h3 className="font-semibold text-white text-xs flex items-center gap-2">
                        <Code className="w-4 h-4 text-blue-400" />
                        نحوه اتصال و ارسال درخواست‌ها از سایر برنامه‌ها (مستندات API)
                      </h3>

                      <div className="space-y-3">
                        <span className="text-[11px] text-[#a1a1aa]">برای خواندن گزارشات تستی فاکتورها، ریکوئست را با هدر Authorization به این آدرس بفرستید:</span>
                        
                        <div className="bg-[#09090b] p-3 rounded-lg font-mono text-xs border border-[#27272a] space-y-2 text-left" dir="ltr">
                          <div className="flex items-center justify-between border-b border-[#27272a] pb-1.5">
                            <span className="text-[#71717a] font-bold uppercase text-[9px]">CURL Request</span>
                            <button
                              onClick={() => copyToClipboard(`curl -X GET "http://localhost:3000/api/external/v1/invoices" \\
  -H "Authorization: Bearer ${apiKeys[0]?.key || 's_gate_live_YOUR_KEY'}"`, 'code')}
                              className="text-[#a1a1aa] hover:text-[#e4e4e7] flex items-center gap-1 text-[9px] bg-[#18181b] px-2 py-0.5 rounded border border-[#27272a] cursor-pointer"
                            >
                              {copiedCode?.includes("curl") ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              <span>کپی دستور</span>
                            </button>
                          </div>
                          <code className="text-emerald-400 block whitespace-pre-wrap leading-relaxed text-[11px]">
                            {`curl -X GET "http://localhost:3000/api/external/v1/invoices" \\\n  -H "Authorization: Bearer ${apiKeys[0]?.key || 's_gate_live_YOUR_KEY'}"`}
                          </code>
                        </div>

                        <div className="bg-[#09090b] p-3 rounded-lg font-mono text-xs border border-[#27272a] space-y-2 text-left" dir="ltr">
                          <div className="flex items-center justify-between border-b border-[#27272a] pb-1.5">
                            <span className="text-[#71717a] font-bold uppercase text-[9px]">Node.js Fetch</span>
                            <button
                              onClick={() => copyToClipboard(`fetch("http://localhost:3000/api/external/v1/query", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer ${apiKeys[0]?.key || 's_gate_live_YOUR_KEY'}"
  },
  body: JSON.stringify({
    query: "SELECT TOP 10 GoodsName, SalePrice FROM tblGoods"
  })
})
.then(res => res.json())
.then(data => console.log(data));`, 'code')}
                              className="text-[#a1a1aa] hover:text-[#e4e4e7] flex items-center gap-1 text-[9px] bg-[#18181b] px-2 py-0.5 rounded border border-[#27272a] cursor-pointer"
                            >
                              {copiedCode?.includes("fetch") ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              <span>کپی کد</span>
                            </button>
                          </div>
                          <code className="text-[#a1a1aa] block whitespace-pre-wrap leading-relaxed text-[10.5px]">
                            {`fetch("http://localhost:3000/api/external/v1/query", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer ${apiKeys[0]?.key || 's_gate_live_YOUR_KEY'}"
  },
  body: JSON.stringify({
    query: "SELECT TOP 10 GoodsName, SalePrice FROM tblGoods"
  })
})
.then(res => res.json())
.then(data => console.log(data));`}
                          </code>
                        </div>

                      </div>
                    </div>

                  </div>
                </div>

              </motion.div>
            )}


            {/* ======= TAB 4: SYSTEM CONFIGS  ======= */}
            {activeTab === "config" && (
              <motion.div
                key="config"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-3xl mx-auto"
              >
                <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 space-y-4">
                  <div className="border-b border-[#27272a] pb-2">
                    <h2 className="font-semibold text-white text-sm flex items-center gap-2">
                      <Settings className="w-4.5 h-4.5 text-blue-500" />
                      تنظیمات کانکشن‌های فیزیکی پلتفرم واسط
                    </h2>
                    <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                      آی‌پی سرور دیتابیس سایان را با پورت به همراه اطلاعات وب‌سرویس لوکال وارد کنید.
                    </p>
                  </div>

                  <form onSubmit={handleSaveConfigs} className="space-y-4 text-xs">
                    
                    {/* Database Config Container */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-white text-xs flex items-center gap-2 text-blue-400">
                        <Database className="w-4 h-4" />
                        اتصال به سرور پایگاه داده Microsoft SQL Server عمومی/داخلی
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[11px] text-[#a1a1aa]">آدرس سرور یا آی‌پی (Host):</label>
                          <input
                            type="text"
                            required
                            value={dbConfig.host}
                            onChange={(e) => setDbConfig({ ...dbConfig, host: e.target.value })}
                            className="w-full bg-[#09090b] border border-[#27272a] rounded p-2 text-xs text-[#e4e4e7] font-mono outline-none focus:border-blue-500 text-left"
                            dir="ltr"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-[#a1a1aa]">پورت پیش‌فرض SQL (معمولا 1433):</label>
                          <input
                            type="number"
                            required
                            value={dbConfig.port}
                            onChange={(e) => setDbConfig({ ...dbConfig, port: Number(e.target.value) })}
                            className="w-full bg-[#09090b] border border-[#27272a] rounded p-2 text-xs text-[#e4e4e7] font-mono outline-none focus:border-blue-500 text-left"
                            dir="ltr"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-[#a1a1aa]">نام دیتابیس حسابداری سایان (Database):</label>
                          <input
                            type="text"
                            required
                            value={dbConfig.database}
                            onChange={(e) => setDbConfig({ ...dbConfig, database: e.target.value })}
                            className="w-full bg-[#09090b] border border-[#27272a] rounded p-2 text-xs text-[#e4e4e7] font-mono outline-none focus:border-blue-500 text-left"
                            dir="ltr"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-[#a1a1aa]">نام کاربری اس‌کیوال (Username):</label>
                          <input
                            type="text"
                            required
                            value={dbConfig.user}
                            onChange={(e) => setDbConfig({ ...dbConfig, user: e.target.value })}
                            className="w-full bg-[#09090b] border border-[#27272a] rounded p-2 text-xs text-[#e4e4e7] font-mono outline-none focus:border-blue-500 text-left"
                            dir="ltr"
                            placeholder="sa"
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[11px] text-[#a1a1aa]">رمز عبور اتصال دیتابیس (Password):</label>
                          <input
                            type="password"
                            value={dbConfig.pass}
                            onChange={(e) => setDbConfig({ ...dbConfig, pass: e.target.value })}
                            className="w-full bg-[#09090b] border border-[#27272a] rounded p-2 text-xs text-[#e4e4e7] font-mono outline-none focus:border-blue-500 text-left"
                            dir="ltr"
                            placeholder="********"
                          />
                          <p className="text-[10px] text-[#71717a]">
                            در صورتی که رمز ندارید پس فیلد را خالی بگذارید تا شبیه‌ساز داده‌ای فعال بماند.
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-4 pt-1 flex-wrap">
                        <label className="flex items-center gap-2 cursor-pointer text-[#a1a1aa]">
                          <input
                            type="checkbox"
                            checked={dbConfig.encrypt}
                            onChange={(e) => setDbConfig({ ...dbConfig, encrypt: e.target.checked })}
                            className="w-4 h-4 rounded text-blue-600 bg-[#09090b] border-[#27272a]"
                          />
                          <span>رمزنگاری اتصال (SSL/Encrypt)</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer text-[#a1a1aa]">
                          <input
                            type="checkbox"
                            checked={dbConfig.trustServerCertificate}
                            onChange={(e) => setDbConfig({ ...dbConfig, trustServerCertificate: e.target.checked })}
                            className="w-4 h-4 rounded text-blue-600 bg-[#09090b] border-[#27272a]"
                          />
                          <span>اعتماد به گواهینامه خودساخته سرور (Trust Certificate)</span>
                        </label>
                      </div>
                    </div>

                    {/* Sayan Proxy API Config */}
                    <div className="space-y-3 pt-3 border-t border-[#27272a]">
                      <h3 className="font-semibold text-white text-xs flex items-center gap-2 text-blue-400">
                        <Server className="w-4 h-4" />
                        اتصال به وب‌سرویس مستقیم سایان (Local API Proxy)
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[11px] text-[#a1a1aa] font-bold text-red-400">آدرس وب‌سرویس اصلی نرم‌افزار سایان (نه آدرس این پنل!):</label>
                          <input
                            type="text"
                            required
                            value={localConfig.baseUrl}
                            onChange={(e) => setLocalConfig({ ...localConfig, baseUrl: e.target.value })}
                            className="w-full bg-[#09090b] border border-[#27272a] rounded p-2 text-xs text-[#e4e4e7] font-mono outline-none focus:border-blue-500 text-left"
                            dir="ltr"
                          />
                          <p className="text-[10px] text-gray-500 mt-1">
                            نکته: این پنل مانند یک واسط عمل می‌کند. اگر سایان روی پورت دیگری وب‌سرویس می‌دهد، آن را وارد کنید. اگر نه، تیک پراکسی را خاموش کنید تا فقط از SQL استفاده شود.
                          </p>
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[11px] text-[#a1a1aa]">توکن لاگین یا بیرر (Default Bearer Authorization Token):</label>
                          <textarea
                            value={localConfig.token}
                            onChange={(e) => setLocalConfig({ ...localConfig, token: e.target.value })}
                            className="w-full bg-[#09090b] border border-[#27272a] rounded p-2 text-xs text-[#e4e4e7] font-mono outline-none focus:border-blue-500 text-left h-20"
                            dir="ltr"
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-2 cursor-pointer text-[#a1a1aa] pt-1">
                        <input
                          type="checkbox"
                          checked={localConfig.useProxy}
                          onChange={(e) => setLocalConfig({ ...localConfig, useProxy: e.target.checked })}
                          className="w-4 h-4 rounded text-blue-600 bg-[#09090b] border-[#27272a]"
                        />
                        <span>در صورت خطا در پورت بانک اطلاعاتی، پروکسی وب‌سایان فعال بماند</span>
                      </label>
                    </div>

                    {/* Save Action Feedback */}
                    <div className="flex items-center justify-between pt-3 border-t border-[#27272a] gap-2 flex-wrap sm:flex-nowrap">
                      <div>
                        {saveStatus === "saving" && (
                          <span className="text-xs text-blue-400 flex items-center gap-1">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-450" />
                            در حال بررسی اطلاعات و تست مجدد اتصالات...
                          </span>
                        )}
                        {saveStatus === "success" && (
                          <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            تغییرات با موفقیت ثبت شد و اتصالات وب‌سرویس جدید بررسی شدند.
                          </span>
                        )}
                        {saveStatus === "error" && (
                          <div className="text-xs text-rose-450 font-semibold space-y-1" dir="rtl">
                            <div>تنظیمات ذخیره شد اما اتصال پایگاه داده خطای پینگ داد (داده شبیه‌ساز مجدداً خودکار فعال شد):</div>
                            {saveErrorMessage && (
                              <div className="font-mono text-[11px] text-rose-300 bg-rose-950/30 p-1.5 rounded border border-rose-900/40 text-left select-all" dir="ltr">
                                {saveErrorMessage}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="px-5 py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs rounded shadow transition-colors cursor-pointer shrink-0"
                      >
                        ذخیره و آزمایش نهایی اتصالات
                      </button>
                    </div>

                  </form>
                </div>
              </motion.div>
            )}


            {/* ======= TAB 5: EASY INSTALLER ====== */}
            {activeTab === "installer" && (
              <motion.div
                key="installer"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-4xl mx-auto space-y-4 text-xs"
              >
                
                {/* Intro banner */}
                <div className="bg-[#18181b] border border-[#27272a] p-4 rounded-xl space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Code className="w-6 h-6 text-blue-500" />
                    <div>
                      <h2 className="font-semibold text-white text-xs">آموزش گام‌به‌گام نصب سرویس میانی روی سرور حسابداری (Node.js)</h2>
                      <p className="text-[11px] text-[#a1a1aa] mt-0.5">در کمترین زمان این پکیج را مستقیما در داخل سیستم عامل ویندوز سرور یا لینوکس شرکت راه می‌اندازید.</p>
                    </div>
                  </div>
                </div>

                {/* Steps Accordion style */}
                <div className="space-y-3">
                  
                  {/* Step 1 */}
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider block">گام اول</span>
                    <h3 className="text-xs font-semibold text-white">۱. نصب محیط Node.js روی سرور حسابداری سایان</h3>
                    <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                      ابتدا به پورتال رسمی <a href="https://nodejs.org" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">Node.js</a> مراجعه کرده و آخرین نسخه پایدار (LTS) را دانلود کنید و فایل نصبی را به صورت ساده (Next) روی ویندوز سرور نصب کنید. پس از نصب، ترمینال CMD را باز کنید تا نصب موفق را با دستور زیر فراخوانی نمایید:
                    </p>
                    <div className="bg-[#09090b] p-2.5 rounded font-mono text-[11px] text-left text-emerald-400 border border-[#27272a] select-all" dir="ltr">
                      node -v
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider block">گام دوم</span>
                    <h3 className="text-xs font-semibold text-white">۲. انتقال فایل‌های پروژه به سرور سایان</h3>
                    <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                      ابتدا کل پروژه را به صورت یک فایل فشرده (ZIP) از منوی تنظیمات بالای سیستم دانلود کرده و محتویات آن را درون یک پوشه به نام <code className="text-blue-300 bg-[#09090b] px-1 py-0.5 rounded text-[10.5px]">C:\sayan-gateway-management-panel</code> بر روی هارد دیسک سرور کپی و استخراج (Extract) کنید تا فایل‌های <code className="text-white">package.json</code>, <code className="text-white">server.ts</code> و دایرکتوری <code className="text-white">src</code> در این آدرس قرار گیرند.
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider block">گام سوم</span>
                    <h3 className="text-xs font-semibold text-white">۳. نصب پیش‌نیازها و کامپایل کل پروژه</h3>
                    <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                      ترمینال خط فرمان CMD یا PowerShell را باز کرده، مقتضی است مسیر ترمینال را به فولدر برنامه تغییر دهید و سپس با زدن دستور نصب و بیلد، کدهای تایپ‌اسکریپت و کلاینت ری‌اکت را به صورت جامع بیلد نمایید:
                    </p>
                    
                    <div className="space-y-1.5 text-left font-mono text-[11px]" dir="ltr">
                      <div className="p-2.5 bg-[#09090b] text-emerald-400 rounded border border-[#27272a] select-all">
                        cd C:\sayan-gateway-management-panel
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-emerald-400 rounded border border-[#27272a] select-all">
                        # ۱. نصب کلیه پکیج‌ها و مترجم‌های پیش‌فرض
                        npm install
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-blue-400 rounded border border-[#27272a] select-all">
                        # ۲. کامپایل کدهای پروژه و فرانت‌اند به جاوااسکریپت بهینه‌شده
                        npm run build
                      </div>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider block">گام چهارم</span>
                    <h3 className="text-xs font-semibold text-white">۴. اجرای دروازه واسط و پنل مدیریت زنده</h3>
                    <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                      پس از اتمام موفقیت‌آمیز کامپایل در گام قبل، یک فایل فوق سریع سر هم شده به آدرس <code className="text-white">dist/server.cjs</code> ایجاد می‌شود که همزمان وب‌سرویس و پنل مدیریت را میزبانی خواهد کرد. برای اجرا دستور زیر را وارد کنید:
                    </p>
                    <div className="bg-[#09090b] p-2.5 rounded font-mono text-[11px] text-left text-emerald-400 border border-[#27272a] select-all" dir="ltr">
                      node dist/server.cjs
                    </div>

                    <div className="pt-2">
                      <p className="text-[11px] text-amber-400 font-semibold mb-1">
                        🔒 تغییر پورت خروجی به پورت دلخواه (مثلاً 5000):
                      </p>
                      <p className="text-[10px] text-[#a1a1aa] mb-1.5 leading-relaxed">
                        اگر پورت 3000 توسط برنامه‌ای دیگر اشغال است، می‌توانید با ست کردن متغیر محیطی <code className="text-white">PORT</code> قبل از اجرا، پورت دلخواه را تنظیم کنید:
                      </p>
                      <div className="space-y-1 text-left font-mono text-[10px]" dir="ltr">
                        <div className="bg-[#09090b] p-1.5 rounded text-blue-300 border border-[#27272a] select-all">
                          # در محیط Windows (CMD):
                          set PORT=5000&& node dist/server.cjs
                        </div>
                        <div className="bg-[#09090b] p-1.5 rounded text-blue-300 border border-[#27272a] select-all">
                          # در محیط Windows (PowerShell):
                          $env:PORT=5000; node dist/server.cjs
                        </div>
                        <div className="bg-[#09090b] p-1.5 rounded text-blue-300 border border-[#27272a] select-all">
                          # در محیط Linux:
                          PORT=5000 node dist/server.cjs
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/15 text-emerald-400 text-[11px] rounded flex items-center gap-2 mt-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>پیام موفقیت: <code className="font-bold text-white bg-[#09090b] px-1.5 py-0.5 rounded font-mono">[Sayan Gateway] Server running at http://localhost:[PORT]</code> در ترمینال سرور درج می‌شود.</span>
                    </div>
                  </div>

                  {/* Step 5 */}
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider block">گام پنجم (توصیه حرفه‌ای)</span>
                    <h3 className="text-xs font-semibold text-white">۵. آنلاین نگه داشتن شبانه‌روزی با PM2</h3>
                    <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                      پس از بستن ترمینال CMD، وب‌سرور متوقف خواهد شد. برای اینکه سرویس واسط و پورت همیشه حتی پس از ریبوت سرور فعال بماند، از پکیج مدیریت پروسس‌های بی‌صدا <code className="text-blue-300">pm2</code> استفاده کنید:
                    </p>
                    
                    <div className="space-y-1.5 text-left font-mono text-[11px]" dir="ltr">
                      <div className="p-2.5 bg-[#09090b] text-emerald-400 rounded border border-[#27272a] select-all">
                        npm install -g pm2
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-emerald-400 rounded border border-[#27272a] select-all">
                        # اجرا با پورت پیش‌فرض 3000 از فایل کامپایل شده
                        pm2 start dist/server.cjs --name "sayan-api"
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-rose-400 rounded border border-[#27272a] select-all">
                        # در صورتی که قبلاً سرویس با پورت ۳۰۰۰ ذخیره شده، اول آن را پاک کنید:
                        pm2 delete sayan-api
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-amber-400 rounded border border-[#27272a] select-all">
                        # روش ۱: اجرا روی پورت ۵۰۰۰ به صورت دائمی (ساده و قطعی)
                        pm2 start dist/server.cjs --name "sayan-api" -- --port 5000
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-emerald-400 rounded border border-[#27272a] select-all">
                        # روش ۲: اجرا با فایل کانفیگ اکوسیستم (پورت ۵۰۰۰ پیش‌فرض)
                        pm2 start ecosystem.config.cjs
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-blue-400 rounded border border-[#27272a] select-all">
                        # ذخیره دائمی پروسه در پس‌زمینه (حتی پس از بستن CMD)
                        pm2 save
                      </div>
                    </div>
                  </div>

                  {/* Step 6 */}
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider block">گام ششم</span>
                    <h3 className="text-xs font-semibold text-white">۶. دستورات اعمال آپدیت و تغییرات روی سرور حسابداری</h3>
                    <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                      زمانی که کد جدید یا تغییراتی در کدهای سرور یا تنظیمات دیگر اعمال می‌کنید، برای به‌روزرسانی سرویس با بازنویسی فایل‌ها، ابتدا پروژه را مجدداً بیلد (Build) کرده و سپس پروسه PM2 را طبق دستور زیر ریلود کنید تا تغییرات فوراً و بدون قطعی اعمال شوند:
                    </p>
                    
                    <div className="space-y-1.5 text-left font-mono text-[11px]" dir="ltr">
                      <div className="p-2.5 bg-[#09090b] text-amber-400 rounded border border-[#27272a] select-all">
                        # ۱. رفتن به مسیر نصب پروژه
                        cd C:\sayan-gateway-management-panel
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-blue-400 rounded border border-[#27272a] select-all">
                        # ۲. نصب هرگونه متعلقات جدید و کامپایل دوباره خروجی‌ها
                        npm install && npm run build
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-emerald-400 rounded border border-[#27272a] select-all">
                        # ۳. بارگذاری مجدد پردازش زنده در چند میلی‌ثانیه بدون قطعی پورت
                        pm2 reload sayan-api
                      </div>
                    </div>
                  </div>

                  {/* Step 7 */}
                  <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-mono text-rose-400 font-bold uppercase tracking-wider block">گام هفتم</span>
                    <h3 className="text-xs font-semibold text-white">۷. دستور حذف نصب کامل سرویس (Uninstall)</h3>
                    <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                      در صورتی که می‌خواهید سرویس میانی سایان را به طور کامل از روی سرور متوقف، باطل و از پس‌زمینه ویندوز/لینوکس یا رجیستری پروسه‌ها حذف نصب (Uninstall) کنید، دستورات زیر را به ترتیب اجرا نمایید:
                    </p>
                    
                    <div className="space-y-1.5 text-left font-mono text-[11px]" dir="ltr">
                      <div className="p-2.5 bg-[#09090b] text-rose-400 rounded border border-[#27272a] select-all">
                        # ۱. متوقف کردن پردازش زنده
                        pm2 stop sayan-api
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-rose-500 rounded border border-[#27272a] select-all">
                        # ۲. حذف پروسه از لیست مدیریت خودکار سیستم
                        pm2 delete sayan-api
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-slate-400 rounded border border-[#27272a] select-all">
                        # ۳. ذخیره‌سازی وضعیت خالی لیست پردازش‌ها
                        pm2 save
                      </div>
                      <div className="p-2.5 bg-[#09090b] text-emerald-400 rounded border border-[#27272a] select-all">
                        # ۴. سپس می‌توانید کل پوشه C:\sayan-gateway-management-panel را به سادگی حذف کنید.
                      </div>
                    </div>
                  </div>

                </div>

              </motion.div>
            )}

            {/* ======= TAB 6: API DOCS ====== */}
            {activeTab === "api-docs" && (
              <motion.div
                key="api-docs"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-4xl mx-auto space-y-4 text-xs"
              >
                <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-5 md:p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-transparent opacity-20"></div>
                  
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
                        <BookOpen className="w-5 h-5 text-blue-400" />
                        <span>راهنمای اتصال نرم‌افزارهای خارجی (REST API)</span>
                      </h2>
                      <p className="text-[#a1a1aa] leading-relaxed text-xs">
                        شما می‌توانید از طریق این راهنما، سایر اپلیکیشن‌ها (مانند ربات تلگرام، سایت فروشگاهی، یا مینی‌اپ‌ها) را به طور مستقیم و ایمن به دیتابیس سایان متصل کنید. تمامی درخواست‌ها از طریق همین دروازه پردازش شده و به SQL ارسال می‌شوند.
                      </p>
                    </div>

                    <div className="space-y-4">
                      
                      {/* Connection Cheat Sheet */}
                      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-5">
                        <h3 className="text-sm font-bold text-blue-400 flex items-center gap-2 mb-3">
                          <Smartphone className="w-4 h-4" />
                          <span>خلاصه تنظیمات اتصال برای برنامه‌نویس</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <span className="text-[10px] text-[#a1a1aa] block uppercase font-bold tracking-wider">Base URL (آدرس ریشه پورتال):</span>
                            <div className="bg-[#09090b] p-2 rounded font-mono text-[11px] text-white overflow-x-auto whitespace-nowrap" dir="ltr">
                              {window.location.origin}/api/external/v1
                            </div>
                          </div>
                          <div className="space-y-2">
                            <span className="text-[10px] text-[#a1a1aa] block uppercase font-bold tracking-wider">Example Full Endpoint:</span>
                            <div className="bg-[#09090b] p-2 rounded font-mono text-[11px] text-emerald-400 overflow-x-auto whitespace-nowrap" dir="ltr">
                              {window.location.origin}/api/external/v1/customers
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 p-3 bg-amber-500/5 border border-amber-500/20 rounded-md text-[11px] text-amber-200/80 leading-relaxed italic">
                          نکته مهم: اگر از برنامه‌های موبایل یا سایت‌های خارجی متصل می‌شوید، حتماً از آدرس دامنه یا آی‌پی عمومی سرور (که همین صفحه روی آن باز است) استفاده کنید. آدرس localhost فقط برای تست داخل خود سرور است.
                        </div>
                      </div>

                      {/* Section 1: Authentication */}
                      <div className="bg-[#18181b] border border-[#27272a] rounded-lg p-4 space-y-3">
                        <h3 className="text-[13px] font-bold text-white flex items-center gap-2">
                          <Lock className="w-4 h-4 text-emerald-400" />
                          <span>احراز هویت (Authentication)</span>
                        </h3>
                        <p className="text-xs text-[#a1a1aa]">
                          برای ارسال درخواست به سرور، باید ابتدا از زبانه <strong className="text-white">کلیدهای API شبکه‌ای</strong> یک کلید بسازید و آن را در هدر درخواست یا به عنوان پارامتر ارسال کنید.
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="bg-[#09090b] p-3 rounded border border-[#27272a]">
                            <span className="block text-[#e4e4e7] mb-2 font-bold">روش اول: Header (پیشنهادی)</span>
                            <pre className="text-emerald-400 font-mono text-[10px] break-words" dir="ltr">
Authorization: Bearer s_gate_live_xyz...
                            </pre>
                          </div>
                          <div className="bg-[#09090b] p-3 rounded border border-[#27272a]">
                            <span className="block text-[#e4e4e7] mb-2 font-bold">روش دوم: Query Param</span>
                            <pre className="text-blue-400 font-mono text-[10px] break-words whitespace-pre-wrap" dir="ltr">
GET /api/external/v1/customers?apiKey=s_gate_live_xyz...
                            </pre>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Standard Endpoints */}
                      <div className="bg-[#18181b] border border-[#27272a] rounded-lg p-4 space-y-3">
                        <h3 className="text-[13px] font-bold text-emerald-400 flex items-center gap-2 mb-4">
                          <Server className="w-4 h-4" />
                          <span>اندپوینت‌های استاندارد (Standard API)</span>
                        </h3>
                        
                        <div className="space-y-4">
                          {/* Customers */}
                          <div className="border border-[#27272a] rounded-md overflow-hidden">
                            <div className="bg-[#09090b] p-2.5 flex items-center gap-3 border-b border-[#27272a]">
                              <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">GET</span>
                              <span className="font-mono text-white text-[11px] font-bold" dir="ltr">/api/external/v1/customers</span>
                            </div>
                            <div className="p-3 bg-[#18181b]">
                              <p className="text-[#a1a1aa] mb-2">دریافت لیست اشخاص فعال، مشتریان و اطلاعات تماس به همراه مانده ریالی.</p>
                            </div>
                          </div>

                          {/* Goods */}
                          <div className="border border-[#27272a] rounded-md overflow-hidden">
                            <div className="bg-[#09090b] p-2.5 flex items-center gap-3 border-b border-[#27272a]">
                              <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">GET</span>
                              <span className="font-mono text-white text-[11px] font-bold" dir="ltr">/api/external/v1/goods</span>
                            </div>
                            <div className="p-3 bg-[#18181b]">
                              <p className="text-[#a1a1aa] mb-2">دریافت لیست کالاها، قیمت پایه فروش و موجودی انبارها.</p>
                            </div>
                          </div>

                          {/* Invoices */}
                          <div className="border border-[#27272a] rounded-md overflow-hidden">
                            <div className="bg-[#09090b] p-2.5 flex items-center gap-3 border-b border-[#27272a]">
                              <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">GET</span>
                              <span className="font-mono text-white text-[11px] font-bold" dir="ltr">/api/external/v1/invoices</span>
                            </div>
                            <div className="p-3 bg-[#18181b]">
                              <p className="text-[#a1a1aa] mb-2">دریافت فاکتورهای فروش (FactorType = 1) به صورت Left Join با اطلاعات خریدار.</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 3: Dynamic SQL Query Endpoint */}
                      <div className="bg-[#18181b] border border-blue-500/30 rounded-lg p-4 space-y-3">
                        <h3 className="text-[13px] font-bold text-blue-400 flex items-center gap-2 mb-2">
                          <Terminal className="w-4 h-4" />
                          <span>اجرای مستقیم کوئری SQL (Dynamic Query)</span>
                        </h3>
                        <p className="text-[#a1a1aa] text-xs leading-relaxed">
                          با استفاده از این اندپوینت می‌توانید برای نیازهای خاص، هرگونه دستور <code className="text-emerald-400 mx-1">SELECT</code> را مستقیماً به دیتابیس سایان ارسال کنید. (نکته: برای این کار باید در زمان ساخت کلید، سطح دسترسی آن را روی <strong className="text-white">امکانات کامل + کوئری آزاد</strong> تنظیم کرده باشید).
                        </p>
                        
                        <div className="border border-[#27272a] rounded-md overflow-hidden mt-3">
                          <div className="bg-[#09090b] p-2.5 flex items-center gap-3 border-b border-[#27272a]">
                            <span className="bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded text-[10px] font-bold">POST</span>
                            <span className="font-mono text-white text-[11px] font-bold" dir="ltr">/api/external/v1/query</span>
                          </div>
                          <div className="p-3 bg-[#18181b] flex flex-col md:flex-row gap-4">
                            <div className="flex-1 space-y-2">
                              <span className="text-[#e4e4e7] block font-bold">نمونه JSON ارسالی (Body):</span>
                              <pre className="bg-[#09090b] p-3 rounded border border-[#27272a] text-amber-300 font-mono text-[10px] whitespace-pre-wrap" dir="ltr">
{`{
  "query": "SELECT TOP 10 * FROM tblCustomer WHERE Mobile LIKE '09%';"
}`}
                              </pre>
                            </div>
                            <div className="flex-1 space-y-2">
                              <span className="text-[#e4e4e7] block font-bold">نمونه JSON دریافتی (Response):</span>
                              <pre className="bg-[#09090b] p-3 rounded border border-[#27272a] text-emerald-300 font-mono text-[10px] whitespace-pre-wrap" dir="ltr">
{`{
  "success": true,
  "recordCount": 10,
  "data": [
    { "CustomerID": 1, ... }
  ],
  "responseTime": 45
}`}
                              </pre>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ======= TAB 5: GITHUB INSTALLER & AUTO-UPDATE ======= */}
            {activeTab === "github" && (
              <motion.div
                key="github"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 text-xs"
              >
                <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#27272a] pb-4 gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                        <Github className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-white flex items-center gap-2">
                          <span>مدیریت، نصب و آپدیت آنلاین از گیت‌هاب</span>
                          <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] px-2 py-0.5 rounded font-mono">Git Auto-Deploy</span>
                        </h2>
                        <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                          اتصال مستقیم به مخزن گیت‌هاب، دریافت آخرین تغییرات کدهای درگاه سایان و بیلد اتوماتیک بدون نیاز به دستکاری دستی ترمینال
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={fetchGithubStatus}
                      className="px-3 py-1.5 bg-[#27272a] hover:bg-[#09090b] text-purple-300 rounded border border-[#27272a] flex items-center gap-1.5 self-start cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>بررسی وضعیت گیت</span>
                    </button>
                  </div>

                  {/* Repo Status Card */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#09090b] p-4 rounded-lg border border-[#27272a]">
                    <div>
                      <span className="text-[#71717a] block text-[10px] mb-1 font-mono">CURRENT REPOSITORY</span>
                      <p className="font-mono text-purple-300 text-xs truncate dir-ltr text-right">
                        {githubStatus?.repoUrl || githubRepoUrl}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#71717a] block text-[10px] mb-1 font-mono">LAST COMMIT</span>
                      <p className="font-mono text-emerald-400 text-xs truncate dir-ltr text-right">
                        {githubStatus?.lastCommit || "در حال دریافت..."}
                      </p>
                    </div>
                  </div>

                  {/* GitHub Config Form */}
                  <div className="space-y-3 pt-2">
                    <label className="block text-xs font-semibold text-white">آدرس مخزن گیت‌هاب (GitHub Repository URL):</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={githubRepoUrl}
                        onChange={(e) => setGithubRepoUrl(e.target.value)}
                        placeholder="https://github.com/mohammad7375eh/sayan-gateway-management-panel.git"
                        className="flex-1 bg-[#09090b] border border-[#27272a] rounded px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-purple-500 dir-ltr text-left"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      <button
                        onClick={handleGithubUpdate}
                        disabled={githubLoading}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-medium text-xs shadow transition cursor-pointer disabled:opacity-50"
                      >
                        <GitPullRequest className={`w-4 h-4 ${githubLoading ? 'animate-spin' : ''}`} />
                        <span>دریافت آپدیت و بیلد اتوماتیک (Git Pull & Build)</span>
                      </button>

                      <button
                        onClick={handleGithubInstall}
                        disabled={githubLoading}
                        className="flex items-center gap-2 px-4 py-2 bg-[#27272a] hover:bg-[#18181b] text-purple-300 border border-purple-500/30 rounded font-medium text-xs transition cursor-pointer disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                        <span>اتصال و نصب مخزن جدید</span>
                      </button>

                      <button
                        onClick={handleGithubUninstall}
                        disabled={githubLoading}
                        className="flex items-center gap-2 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded font-medium text-xs transition cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>قطع اتصال گیت‌هاب</span>
                      </button>
                    </div>
                  </div>

                  {/* Terminal Execution Output Console */}
                  {githubLog && (
                    <div className="mt-4 space-y-2">
                      <span className="text-xs font-semibold text-purple-400 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>خروجی فرآیند نصب و آپدیت آنلاین (Live Console Output):</span>
                      </span>
                      <pre className="p-3 bg-[#09090b] border border-[#27272a] rounded-lg text-emerald-400 font-mono text-[11px] whitespace-pre-wrap max-h-60 overflow-y-auto dir-ltr text-left">
                        {githubLog}
                      </pre>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ======= TAB 6: BACKUP, RESTORE & MAINTENANCE ======= */}
            {activeTab === "maintenance" && (
              <motion.div
                key="maintenance"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 text-xs"
              >
                {/* Backup & Restore Section */}
                <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 shadow-sm space-y-5">
                  <div className="flex items-center gap-3 border-b border-[#27272a] pb-4">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                      <FileJson className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white flex items-center gap-2">
                        <span>پشتیبان‌گیری و بازگردانی کامل تنظیمات (Backup & Restore)</span>
                      </h2>
                      <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                        دانلود فایل خروجی کامل تنظیمات دیتابیس، کلیدهای API و گزارش‌ها جهت انتقال یا بازیابی
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Export Card */}
                    <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <h3 className="text-xs font-bold text-white flex items-center gap-2">
                          <Download className="w-4 h-4 text-amber-400" />
                          <span>دانلود بکاپ کامل تنظیمات (Export)</span>
                        </h3>
                        <p className="text-[#a1a1aa] text-[11px] leading-relaxed">
                          با کلیک روی این دکمه، یک فایل با فرمت JSON شامل کلیدهای API، اطلاعات سرور دیتابیس سایان، کوئری‌های ذخیره‌شده و کانفیگ‌ها در سیستم شما دانلود خواهد شد.
                        </p>
                      </div>

                      <button
                        onClick={handleExportBackup}
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>دانلود فایل بکاپ (JSON Export)</span>
                      </button>
                    </div>

                    {/* Import Card */}
                    <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 space-y-3">
                      <h3 className="text-xs font-bold text-white flex items-center gap-2">
                        <Upload className="w-4 h-4 text-blue-400" />
                        <span>بازگردانی تنظیمات از بکاپ (Import)</span>
                      </h3>
                      <p className="text-[#a1a1aa] text-[11px] leading-relaxed">
                        فایل بکاپ JSON خود را آپلود کنید یا محتوای کد آن را در کادر زیر وارد نمایید:
                      </p>

                      <div className="space-y-2">
                        <input
                          type="file"
                          accept=".json"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (evt) => {
                                try {
                                  const parsed = JSON.parse(evt.target?.result as string);
                                  handleImportBackup(parsed);
                                } catch (err: any) {
                                  setRestoreMsg({ success: false, message: "فایل انتخاب شده JSON معتبر نیست." });
                                }
                              };
                              reader.readAsText(file);
                            }
                          }}
                          className="block w-full text-xs text-zinc-400 file:mr-4 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
                        />

                        <textarea
                          rows={3}
                          value={backupJsonText}
                          onChange={(e) => setBackupJsonText(e.target.value)}
                          placeholder="یا محتوای JSON بکاپ را اینجا پیست (Paste) کنید..."
                          className="w-full bg-[#18181b] border border-[#27272a] rounded p-2 text-white font-mono text-[10px] focus:outline-none focus:border-blue-500 dir-ltr text-left"
                        />

                        <button
                          onClick={() => handleImportBackup()}
                          disabled={restoreLoading}
                          className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 text-xs"
                        >
                          <Upload className={`w-3.5 h-3.5 ${restoreLoading ? 'animate-spin' : ''}`} />
                          <span>بازگردانی داده‌های بکاپ</span>
                        </button>

                        {restoreMsg && (
                          <div className={`p-2 rounded text-[11px] font-medium ${restoreMsg.success ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                            {restoreMsg.message}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Database Speed & Health Management */}
                <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-3 border-b border-[#27272a] pb-4">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white">بهینه‌سازی سرعت، رفع تاخیر و مانیتورینگ سلامت اتصال (SQL Latency Fix)</h2>
                      <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                        سامانه بهینه‌ساز خودکار برای جلوگیری از قطع شدن اتصالات به دیتابیس سایان و حذف تاخیر
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-[#09090b] p-3 rounded-lg border border-[#27272a] space-y-1">
                      <span className="text-[10px] text-zinc-400 block font-mono">CONNECTION POOL</span>
                      <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>استخر ۲۴/۷ فعال</span>
                      </span>
                      <p className="text-[10px] text-zinc-500">بدون نیاز به Reconnect در هر درخواست</p>
                    </div>

                    <div className="bg-[#09090b] p-3 rounded-lg border border-[#27272a] space-y-1">
                      <span className="text-[10px] text-zinc-400 block font-mono">KEEP-ALIVE PING</span>
                      <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>هر ۳۰ ثانیه</span>
                      </span>
                      <p className="text-[10px] text-zinc-500">جلوگیری از تایم‌اوت شبکه و فایروال</p>
                    </div>

                    <div className="bg-[#09090b] p-3 rounded-lg border border-[#27272a] space-y-1">
                      <span className="text-[10px] text-zinc-400 block font-mono">NON-BLOCKING I/O</span>
                      <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>ذخیره‌سازی غیرهمگام</span>
                      </span>
                      <p className="text-[10px] text-zinc-500">حذف قفل شدن Event Loop</p>
                    </div>

                    <div className="bg-[#09090b] p-3 rounded-lg border border-[#27272a] space-y-1">
                      <span className="text-[10px] text-zinc-400 block font-mono">SCHEMA CACHING</span>
                      <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>کش جداول فیزیکی</span>
                      </span>
                      <p className="text-[10px] text-zinc-500">سرعت فوق‌العاده در تصحیح خودکار</p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      onClick={handleResetPool}
                      disabled={poolResetting}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-medium text-xs flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
                    >
                      <RotateCcw className={`w-4 h-4 ${poolResetting ? 'animate-spin' : ''}`} />
                      <span>بازسازی و ریست فوری استخر اتصال دیتابیس</span>
                    </button>

                    <button
                      onClick={handleRestartServer}
                      disabled={restarting}
                      className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded font-medium text-xs flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
                    >
                      <Power className={`w-4 h-4 ${restarting ? 'animate-spin' : ''}`} />
                      <span>ریستارت کامل پروسه سرور (PM2 Restart)</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>


        {/* Visual Brand Footer */}
        <footer className="mt-16 pt-6 border-t border-[#27272a] text-center text-xs text-[#71717a]">
          <div className="flex items-center justify-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-blue-500" />
            <span>سامانه یکپارچه‌ساز سایان (Sayan SQL Intermediary Hub)</span>
          </div>
          <p className="mt-1 font-mono text-[10px] text-[#71717a]">Built securely using modern Node & MS SQL drivers for fast remote synchronizations.</p>
        </footer>

      </div>
    </div>
  );
}

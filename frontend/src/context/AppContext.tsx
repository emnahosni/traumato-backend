"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { checkHealth, fetchCurrentUser } from "@/lib/api";
import { translations, type Locale, type TranslationSet } from "@/lib/i18n";
import {
  DEMO_USERS,
  generateConversationSummary,
  generateMockClinicalReply,
  INITIAL_CHECKLISTS,
  INITIAL_CONVERSATIONS,
  INITIAL_DOCUMENTS,
  INITIAL_MANAGED_ACCOUNTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REPORTS,
} from "@/lib/mockData";
import type {
  AppNotification,
  ClinicalReport,
  Conversation,
  DocumentLanguage,
  FractureChecklist,
  InvitationResponse,
  ManagedAccount,
  MedicalDocument,
  ThemeMode,
  User,
} from "@/types/api";

const TOKEN_STORAGE_KEY = "traumatotn_token";
const LOCALE_STORAGE_KEY = "traumatotn_locale";
const THEME_STORAGE_KEY = "traumatotn_theme";
const DEMO_ROLE_STORAGE_KEY = "traumatotn_demo_role";

type BackendStatus = "checking" | "online" | "offline";

interface AppContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: TranslationSet;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;

  theme: ThemeMode;
  toggleTheme: () => void;

  user: User | null;
  token: string | null;
  isDemoMode: boolean;
  isAuthReady: boolean;
  backendStatus: BackendStatus;
  refreshBackendHealth: () => Promise<void>;

  signInWithToken: (token: string, user: User) => void;
  enterDemoMode: (role: "admin" | "referent" | "medecin") => void;
  logout: () => void;
  toggleTwoFactor: () => void;

  // Chat + Streaming + Summaries
  conversations: Conversation[];
  activeConversationId: number;
  setActiveConversationId: (id: number) => void;
  createNewConversation: () => void;
  isStreamingReply: boolean;
  sendMessageToActiveConversation: (text: string) => void;
  summarizeActiveConversation: () => void;

  // Checklists
  checklists: FractureChecklist[];
  toggleChecklistItem: (checklistId: string, itemId: string) => void;
  resetChecklist: (checklistId: string) => void;

  // Corpus Documents (validated by Référent médical)
  documents: MedicalDocument[];
  addPreviewDocument: (
    title: string,
    language: DocumentLanguage,
    fileName: string
  ) => void;
  toggleDocumentValidation: (docId: number) => void;

  // Reports (reviewed by Référent médical)
  reports: ClinicalReport[];
  submitClinicalReport: (messageId: number, reason: string) => void;
  toggleReportStatus: (reportId: number) => void;

  // Notifications (non-medical system alerts)
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;

  // Admin: Invitations & Manual Account Verification
  generatedInvites: InvitationResponse[];
  addGeneratedInvite: (invite: InvitationResponse) => void;
  managedAccounts: ManagedAccount[];
  toggleAccountActivation: (accountId: number) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fr");
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("checking");

  const [conversations, setConversations] = useState<Conversation[]>(
    INITIAL_CONVERSATIONS
  );
  const [activeConversationId, setActiveConversationId] = useState<number>(
    INITIAL_CONVERSATIONS[0].id
  );
  const [isStreamingReply, setIsStreamingReply] = useState(false);

  const [checklists, setChecklists] =
    useState<FractureChecklist[]>(INITIAL_CHECKLISTS);
  const [documents, setDocuments] =
    useState<MedicalDocument[]>(INITIAL_DOCUMENTS);
  const [reports, setReports] = useState<ClinicalReport[]>(INITIAL_REPORTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [generatedInvites, setGeneratedInvites] = useState<
    InvitationResponse[]
  >([]);
  const [managedAccounts, setManagedAccounts] = useState<ManagedAccount[]>(
    INITIAL_MANAGED_ACCOUNTS
  );

  const dir = locale === "ar" ? "rtl" : "ltr";
  const t = translations[locale];

  const applyLocaleToDom = useCallback((loc: Locale) => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = loc;
      document.documentElement.dir = loc === "ar" ? "rtl" : "ltr";
    }
  }, []);

  const applyThemeToDom = useCallback((nextTheme: ThemeMode) => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
    }
  }, []);

  const setLocale = useCallback(
    (loc: Locale) => {
      setLocaleState(loc);
      if (typeof window !== "undefined") {
        localStorage.setItem(LOCALE_STORAGE_KEY, loc);
      }
      applyLocaleToDom(loc);
    },
    [applyLocaleToDom]
  );

  const toggleLocale = useCallback(() => {
    setLocale(locale === "fr" ? "ar" : "fr");
  }, [locale, setLocale]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "light" ? "dark" : "light";
      if (typeof window !== "undefined") {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      }
      applyThemeToDom(next);
      return next;
    });
  }, [applyThemeToDom]);

  const refreshBackendHealth = useCallback(async () => {
    setBackendStatus("checking");
    try {
      await checkHealth();
      setBackendStatus("online");
    } catch {
      setBackendStatus("offline");
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "fr" || savedLocale === "ar") {
        setLocaleState(savedLocale);
        applyLocaleToDom(savedLocale);
      } else {
        applyLocaleToDom("fr");
      }

      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setThemeState(savedTheme);
        applyThemeToDom(savedTheme);
      }

      refreshBackendHealth();

      const demoRole = localStorage.getItem(DEMO_ROLE_STORAGE_KEY);
      if (
        demoRole === "admin" ||
        demoRole === "referent" ||
        demoRole === "medecin"
      ) {
        if (mounted) {
          setIsDemoMode(true);
          setUser(DEMO_USERS[demoRole]);
          setToken(null);
          setIsAuthReady(true);
        }
        return;
      }

      const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (savedToken) {
        try {
          const currentUser = await fetchCurrentUser(savedToken);
          if (mounted) {
            setToken(savedToken);
            setUser(currentUser);
            setIsDemoMode(false);
          }
        } catch {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          if (mounted) {
            setToken(null);
            setUser(null);
          }
        }
      }

      if (mounted) {
        setIsAuthReady(true);
      }
    }

    bootstrap();
    return () => {
      mounted = false;
    };
  }, [applyLocaleToDom, applyThemeToDom, refreshBackendHealth]);

  const signInWithToken = useCallback((newToken: string, newUser: User) => {
    localStorage.removeItem(DEMO_ROLE_STORAGE_KEY);
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setIsDemoMode(false);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const enterDemoMode = useCallback((role: "admin" | "referent" | "medecin") => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.setItem(DEMO_ROLE_STORAGE_KEY, role);
    setToken(null);
    setIsDemoMode(true);
    setUser(DEMO_USERS[role]);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(DEMO_ROLE_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setIsDemoMode(false);
  }, []);

  const toggleTwoFactor = useCallback(() => {
    setUser((prev) =>
      prev ? { ...prev, two_factor_enabled: !prev.two_factor_enabled } : prev
    );
  }, []);

  const createNewConversation = useCallback(() => {
    const newId = Date.now();
    const newTitle =
      locale === "ar" ? "استشارة جديدة" : "Nouvelle session";
    const newConv: Conversation = {
      id: newId,
      user_id: user?.id ?? 2,
      title: newTitle,
      created_at: new Date().toISOString(),
      messages: [],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newId);
  }, [locale, user?.id]);

  // Progressive streaming simulation (cahier des charges page 6: "Réponse affichée progressivement")
  const sendMessageToActiveConversation = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isStreamingReply) return;

      const targetConvId = activeConversationId;
      const now = Date.now();
      const userMsgId = now;
      const assistantMsgId = now + 1;
      const reply = generateMockClinicalReply(trimmed, locale);

      setIsStreamingReply(true);

      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== targetConvId) return conv;
          const isFirstMessage = conv.messages.length === 0;
          const updatedTitle = isFirstMessage
            ? trimmed.slice(0, 48) + (trimmed.length > 48 ? "…" : "")
            : conv.title;

          return {
            ...conv,
            title: updatedTitle,
            summary: undefined,
            messages: [
              ...conv.messages,
              {
                id: userMsgId,
                conversation_id: conv.id,
                role: "user",
                content: trimmed,
                citations_json: null,
                created_at: new Date(now).toISOString(),
              },
              {
                id: assistantMsgId,
                conversation_id: conv.id,
                role: "assistant",
                content: "",
                citations_json: reply.citations,
                no_source_found: reply.noSourceFound,
                created_at: new Date(now + 200).toISOString(),
              },
            ],
          };
        })
      );

      const words = reply.content.split(" ");
      let idx = 0;

      const timer = setInterval(() => {
        idx = Math.min(words.length, idx + 4);
        const partial = words.slice(0, idx).join(" ");

        setConversations((prev) =>
          prev.map((conv) => {
            if (conv.id !== targetConvId) return conv;
            return {
              ...conv,
              messages: conv.messages.map((m) =>
                m.id === assistantMsgId ? { ...m, content: partial } : m
              ),
            };
          })
        );

        if (idx >= words.length) {
          clearInterval(timer);
          setIsStreamingReply(false);
        }
      }, 45);
    },
    [activeConversationId, isStreamingReply, locale]
  );

  const summarizeActiveConversation = useCallback(() => {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversationId
          ? { ...conv, summary: generateConversationSummary(conv, locale) }
          : conv
      )
    );
  }, [activeConversationId, locale]);

  const toggleChecklistItem = useCallback(
    (checklistId: string, itemId: string) => {
      setChecklists((prev) =>
        prev.map((chk) => {
          if (chk.id !== checklistId) return chk;
          return {
            ...chk,
            items: chk.items.map((item) =>
              item.id === itemId ? { ...item, checked: !item.checked } : item
            ),
          };
        })
      );
    },
    []
  );

  const resetChecklist = useCallback((checklistId: string) => {
    setChecklists((prev) =>
      prev.map((chk) => {
        if (chk.id !== checklistId) return chk;
        return {
          ...chk,
          items: chk.items.map((item) => ({ ...item, checked: false })),
        };
      })
    );
  }, []);

  const addPreviewDocument = useCallback(
    (title: string, language: DocumentLanguage, fileName: string) => {
      const newDoc: MedicalDocument = {
        id: Date.now(),
        title: title.trim(),
        language,
        file_path: `/protocols/${language}/${fileName || "protocol.pdf"}`,
        is_validated: false,
        summary:
          language === "ar"
            ? "وثيقة مضافة حديثاً بانتظار المراجعة والاعتماد من طرف المرجع الطبي."
            : "Document ajouté récemment, en attente de relecture et validation par le référent médical.",
        tenant_id: user?.tenant_id ?? 1,
        chunk_count: 14,
        created_at: new Date().toISOString(),
      };
      setDocuments((prev) => [newDoc, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title_fr: "Nouveau document soumis",
          title_ar: "تمت إضافة وثيقة جديدة",
          body_fr:
            "Un document a été déposé dans le corpus en attente de validation médicale.",
          body_ar: "تم إيداع وثيقة جديدة في القاعدة بانتظار الاعتماد الطبي.",
          type: "corpus",
          read: false,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [user?.tenant_id]
  );

  const toggleDocumentValidation = useCallback((docId: number) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === docId ? { ...doc, is_validated: !doc.is_validated } : doc
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title_fr: "Statut du corpus modifié",
        title_ar: "تحديث حالة وثيقة",
        body_fr:
          "Le référent médical a mis à jour le statut de validation d'un document.",
        body_ar: "قام المرجع الطبي بتحديث حالة اعتماد إحدى الوثائق.",
        type: "corpus",
        read: false,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  const submitClinicalReport = useCallback(
    (messageId: number, reason: string) => {
      let targetExcerpt = "";
      let convTitle = "";

      for (const conv of conversations) {
        const msg = conv.messages.find((m) => m.id === messageId);
        if (msg) {
          targetExcerpt =
            msg.content.slice(0, 120) + (msg.content.length > 120 ? "…" : "");
          convTitle = conv.title;
          break;
        }
      }

      const newReport: ClinicalReport = {
        id: Date.now(),
        user_id: user?.id ?? 2,
        reporter_name: user?.full_name ?? "Dr. Amine Ben Salem",
        message_id: messageId,
        message_excerpt: targetExcerpt,
        conversation_title: convTitle,
        reason: reason.trim(),
        status: "open",
        created_at: new Date().toISOString(),
      };

      setReports((prev) => [newReport, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title_fr: "Signalement enregistré",
          title_ar: "تسجيل تبليغ جديد",
          body_fr:
            "Un signalement a été transmis à la file de relecture du référent médical.",
          body_ar: "تم إرسال تبليغ جديد إلى قائمة مراجعة المرجع الطبي.",
          type: "report",
          read: false,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [conversations, user?.full_name, user?.id]
  );

  const toggleReportStatus = useCallback((reportId: number) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, status: r.status === "open" ? "resolved" : "open" }
          : r
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title_fr: "Signalement traité",
        title_ar: "تحديث حالة التبليغ",
        body_fr:
          "Un signalement a été examiné par le référent médical (sans contenu médical).",
        body_ar: "تمت مراجعة التبليغ من طرف المرجع الطبي.",
        type: "report",
        read: false,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const addGeneratedInvite = useCallback((invite: InvitationResponse) => {
    setGeneratedInvites((prev) => [invite, ...prev]);
  }, []);

  const toggleAccountActivation = useCallback((accountId: number) => {
    setManagedAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== accountId) return acc;
        const nextActive = !acc.is_active;
        return {
          ...acc,
          is_active: nextActive,
          verified_by_admin: nextActive ? true : acc.verified_by_admin,
        };
      })
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title_fr: "Statut de compte mis à jour",
        title_ar: "تحديث حالة حساب",
        body_fr:
          "L'administrateur a mis à jour la vérification manuelle d'un compte.",
        body_ar: "قام مدير النظام بتحديث التحقق اليدوي لأحد الحسابات.",
        type: "account",
        read: false,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        locale,
        dir,
        t,
        setLocale,
        toggleLocale,
        theme,
        toggleTheme,
        user,
        token,
        isDemoMode,
        isAuthReady,
        backendStatus,
        refreshBackendHealth,
        signInWithToken,
        enterDemoMode,
        logout,
        toggleTwoFactor,
        conversations,
        activeConversationId,
        setActiveConversationId,
        createNewConversation,
        isStreamingReply,
        sendMessageToActiveConversation,
        summarizeActiveConversation,
        checklists,
        toggleChecklistItem,
        resetChecklist,
        documents,
        addPreviewDocument,
        toggleDocumentValidation,
        reports,
        submitClinicalReport,
        toggleReportStatus,
        notifications,
        markAllNotificationsRead,
        generatedInvites,
        addGeneratedInvite,
        managedAccounts,
        toggleAccountActivation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}

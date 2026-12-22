import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  deleteUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  DEFAULT_PLATFORM_CONFIG,
  DEMO_JOBS,
  DEMO_LISTINGS,
  DEMO_REVIEWS,
  DEMO_TRADES,
  DEMO_USERS,
} from '../lib/demoData';
import { detectSuspiciousMessage, generateId } from '../lib/safety';
import type {
  AccountType,
  AdminLog,
  AppSection,
  ApplicationStatus,
  ChatMessage,
  Conversation,
  CurrencyCode,
  JobApplication,
  JobOffer,
  JobProfile,
  Listing,
  ModerationReport,
  Order,
  OrderStatus,
  PaymentRecord,
  PlanTier,
  PlatformConfigData,
  ReportStatus,
  ReportTargetType,
  Review,
  TradeListing,
  TradeProposal,
  TradeProposalStatus,
  UserPrivate,
  UserPublic,
} from '../types/bar8';

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface Bar8ContextValue {
  // Navigation & UI
  section: AppSection;
  setSection: (s: AppSection) => void;
  selectedListingId: string | null;
  openListing: (id: string) => void;
  selectedStorefrontId: string | null;
  openStorefront: (uid: string) => void;
  globalSearch: { query: string; city: string; category: string; maxDistance: number };
  setGlobalSearch: React.Dispatch<React.SetStateAction<{ query: string; city: string; category: string; maxDistance: number }>>;
  darkMode: boolean;
  toggleDarkMode: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  toasts: ToastNotice[];
  notify: (message: string, tone?: ToastNotice['tone']) => void;
  dismissToast: (id: string) => void;

  // Auth & Profile
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  publicProfile: UserPublic | null;
  privateProfile: UserPrivate | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  needsOnboarding: boolean;
  completeOnboarding: (payload: {
    displayName: string;
    accountType: AccountType;
    city: string;
    phone: string;
    favoriteCategories: string[];
    consentsAccepted: boolean;
    marketingOptIn: boolean;
  }) => Promise<void>;
  updatePublicProfile: (patch: Partial<UserPublic>) => Promise<void>;
  updatePrivateProfile: (patch: Partial<UserPrivate>) => Promise<void>;
  deleteAccount: () => Promise<void>;

  // Data
  config: PlatformConfigData;
  usersPublic: UserPublic[];
  listings: Listing[];
  myListings: Listing[];
  trades: TradeListing[];
  tradeProposals: TradeProposal[];
  orders: Order[];
  jobs: JobOffer[];
  jobApplications: JobApplication[];
  conversations: Conversation[];
  activeMessages: ChatMessage[];
  activeConvId: string | null;
  setActiveConvId: (id: string | null) => void;
  reviews: Review[];
  payments: PaymentRecord[];
  reports: ModerationReport[];
  adminLogs: AdminLog[];
  savedIds: string[];
  loadingCatalog: boolean;

  // Actions
  toggleSaveItem: (itemId: string) => Promise<void>;
  recordSearch: (term: string, savePermanent?: boolean) => Promise<void>;
  createListing: (data: Omit<Listing, 'id' | 'ownerId' | 'ownerName' | 'createdAt' | 'updatedAt'>) => Promise<string | null>;
  updateListing: (id: string, patch: Partial<Listing>) => Promise<void>;
  deleteListing: (id: string) => Promise<void>;
  createTrade: (data: Omit<TradeListing, 'id' | 'ownerId' | 'ownerName' | 'createdAt' | 'updatedAt'>) => Promise<string | null>;
  proposeTrade: (trade: TradeListing, offeredDescription: string, cashDifference: number, message: string) => Promise<void>;
  updateTradeProposalStatus: (proposalId: string, status: TradeProposalStatus) => Promise<void>;
  createOrder: (listing: Listing, shippingAddressNote: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  createJob: (data: Omit<JobOffer, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<string | null>;
  updateJobStatus: (jobId: string, status: 'active' | 'closed' | 'draft') => Promise<void>;
  applyToJob: (job: JobOffer, coverLetter: string, resumeUrl: string) => Promise<void>;
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus) => Promise<void>;
  startConversation: (payload: {
    targetUid: string;
    targetName: string;
    subjectTitle: string;
    subjectType: 'listing' | 'trade' | 'job' | 'storefront';
    subjectId?: string;
    initialMessage: string;
  }) => Promise<string | null>;
  sendMessage: (convId: string, text: string, imageUrl?: string) => Promise<void>;
  toggleArchiveConversation: (convId: string) => Promise<void>;
  blockUser: (targetUid: string) => Promise<void>;
  submitReview: (payload: {
    targetUserId: string;
    interactionType: 'acquisto' | 'vendita' | 'scambio' | 'collaborazione';
    interactionId: string;
    rating: number;
    reliability: number;
    communication: number;
    accuracy: number;
    agreements: number;
    comment: string;
  }) => Promise<void>;
  submitReport: (targetType: ReportTargetType, targetId: string, reason: string, details: string) => Promise<void>;
  processPayment: (payload: {
    type: 'abbonamento' | 'sponsorizzazione' | 'lavoro_premium' | 'ordine';
    description: string;
    amount: number;
    method: string;
    newPlan?: PlanTier;
    sponsorListingId?: string;
    sponsorJobId?: string;
  }) => Promise<void>;
  saveJobProfile: (profile: JobProfile) => Promise<void>;
  // Admin
  adminSaveConfig: (next: PlatformConfigData) => Promise<void>;
  adminUpdateReport: (reportId: string, status: ReportStatus) => Promise<void>;
  adminVerifyUser: (uid: string, verified: boolean, plan?: PlanTier) => Promise<void>;
  adminModerateListing: (listingId: string, status: Listing['status']) => Promise<void>;
  adminSeedSampleData: () => Promise<void>;
}

const Bar8Context = createContext<Bar8ContextValue | null>(null);

export function Bar8Provider({ children }: { children: React.ReactNode }) {
  const [section, setSection] = useState<AppSection>('home');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [selectedStorefrontId, setSelectedStorefrontId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState({
    query: '',
    city: '',
    category: 'Tutte',
    maxDistance: 500,
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('bar8_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [currency, setCurrency] = useState<CurrencyCode>('EUR');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [publicProfile, setPublicProfile] = useState<UserPublic | null>(null);
  const [privateProfile, setPrivateProfile] = useState<UserPrivate | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);

  const [config, setConfig] = useState<PlatformConfigData>(DEFAULT_PLATFORM_CONFIG);
  const [fsUsersPublic, setFsUsersPublic] = useState<UserPublic[]>([]);
  const [fsListings, setFsListings] = useState<Listing[]>([]);
  const [myFsListings, setMyFsListings] = useState<Listing[]>([]);
  const [fsTrades, setFsTrades] = useState<TradeListing[]>([]);
  const [tradeProposals, setTradeProposals] = useState<TradeProposal[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [fsJobs, setFsJobs] = useState<JobOffer[]>([]);
  const [jobApplications, setJobApplications] = useState<JobApplication[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<ChatMessage[]>([]);
  const [fsReviews, setFsReviews] = useState<Review[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const notify = useCallback((message: string, tone: ToastNotice['tone'] = 'info') => {
    const id = generateId('t');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('bar8_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => setDarkMode((d) => !d), []);

  const openListing = useCallback((id: string) => {
    setSelectedListingId(id);
    setSection('listing_detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openStorefront = useCallback((uid: string) => {
    setSelectedStorefrontId(uid);
    setSection('storefront_detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    return (
      (user.email === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified) ||
      isAdminDoc
    );
  }, [user, isAdminDoc]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setIsAdminDoc(false);
      if (!nextUser) {
        setPublicProfile(null);
        setPrivateProfile(null);
        setNeedsOnboarding(false);
        setOrders([]);
        setTradeProposals([]);
        setJobApplications([]);
        setConversations([]);
        setPayments([]);
        setReports([]);
        setMyFsListings([]);
        setAuthReady(true);
        return;
      }
      try {
        const [pubSnap, privSnap, admSnap] = await Promise.all([
          getDoc(doc(db, 'users_public', nextUser.uid)),
          getDoc(doc(db, 'users_private', nextUser.uid)),
          getDoc(doc(db, 'admins', nextUser.uid)).catch(() => null),
        ]);
        if (admSnap?.exists()) setIsAdminDoc(true);

        if (pubSnap.exists() && privSnap.exists()) {
          const pubData = pubSnap.data();
          const privData = privSnap.data();
          setPublicProfile({
            ...(pubData as Omit<UserPublic, 'createdAt' | 'updatedAt'>),
            createdAt: tsToIso(pubData.createdAt),
            updatedAt: tsToIso(pubData.updatedAt),
          });
          setPrivateProfile({
            ...(privData as Omit<UserPrivate, 'updatedAt'>),
            updatedAt: tsToIso(privData.updatedAt),
          });
          if (privData.currency) setCurrency(privData.currency as CurrencyCode);
          setNeedsOnboarding(false);
        } else {
          setNeedsOnboarding(true);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users_public/${nextUser.uid}`);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Public catalog fetch (one-time getDocs, bounded with limit)
  const loadPublicCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [cfgSnap, lstSnap, trdSnap, jobSnap, usrSnap, revSnap] = await Promise.all([
        getDoc(doc(db, 'platform_config', 'main')).catch(() => null),
        getDocs(query(collection(db, 'listings'), where('status', '==', 'active'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'trade_listings'), where('status', '==', 'active'), limit(40))).catch(() => null),
        getDocs(query(collection(db, 'jobs'), where('status', '==', 'active'), limit(40))).catch(() => null),
        getDocs(query(collection(db, 'users_public'), limit(40))).catch(() => null),
        getDocs(query(collection(db, 'reviews'), limit(50))).catch(() => null),
      ]);

      if (cfgSnap?.exists()) {
        const d = cfgSnap.data()?.data as Partial<PlatformConfigData>;
        setConfig({
          ...DEFAULT_PLATFORM_CONFIG,
          ...d,
          plans: d.plans && d.plans.length > 0 ? d.plans : DEFAULT_PLATFORM_CONFIG.plans,
          categories: d.categories && d.categories.length > 0 ? d.categories : DEFAULT_PLATFORM_CONFIG.categories,
        });
      }

      if (lstSnap) {
        setFsListings(
          lstSnap.docs.map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>),
              id: docu.id,
              createdAt: tsToIso(d.createdAt),
              updatedAt: tsToIso(d.updatedAt),
            };
          })
        );
      }

      if (trdSnap) {
        setFsTrades(
          trdSnap.docs.map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<TradeListing, 'id' | 'createdAt' | 'updatedAt'>),
              id: docu.id,
              createdAt: tsToIso(d.createdAt),
              updatedAt: tsToIso(d.updatedAt),
            };
          })
        );
      }

      if (jobSnap) {
        setFsJobs(
          jobSnap.docs.map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<JobOffer, 'id' | 'createdAt' | 'updatedAt'>),
              id: docu.id,
              createdAt: tsToIso(d.createdAt),
              updatedAt: tsToIso(d.updatedAt),
            };
          })
        );
      }

      if (usrSnap) {
        setFsUsersPublic(
          usrSnap.docs.map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<UserPublic, 'createdAt' | 'updatedAt'>),
              createdAt: tsToIso(d.createdAt),
              updatedAt: tsToIso(d.updatedAt),
            };
          })
        );
      }

      if (revSnap) {
        setFsReviews(
          revSnap.docs.map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<Review, 'id' | 'createdAt'>),
              id: docu.id,
              createdAt: tsToIso(d.createdAt),
            };
          })
        );
      }
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    loadPublicCatalog();
  }, [loadPublicCatalog]);

  // Load authenticated user's private collections
  const loadUserPrivateData = useCallback(async (uid: string, adminFlag: boolean) => {
    try {
      const [
        myLstSnap,
        propSent,
        propRecv,
        ordBuy,
        ordSell,
        appSent,
        appRecv,
        paySnap,
        repSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'listings'), where('ownerId', '==', uid), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'trade_proposals'), where('proposerId', '==', uid), limit(30))).catch(() => null),
        getDocs(query(collection(db, 'trade_proposals'), where('receiverId', '==', uid), limit(30))).catch(() => null),
        getDocs(query(collection(db, 'orders'), where('buyerId', '==', uid), limit(30))).catch(() => null),
        getDocs(query(collection(db, 'orders'), where('sellerId', '==', uid), limit(30))).catch(() => null),
        getDocs(query(collection(db, 'job_applications'), where('applicantId', '==', uid), limit(30))).catch(() => null),
        getDocs(query(collection(db, 'job_applications'), where('employerId', '==', uid), limit(30))).catch(() => null),
        getDocs(query(collection(db, 'payments'), where('userId', '==', uid), limit(50))).catch(() => null),
        getDocs(
          adminFlag
            ? query(collection(db, 'reports'), limit(80))
            : query(collection(db, 'reports'), where('reporterId', '==', uid), limit(40))
        ).catch(() => null),
      ]);

      if (myLstSnap) {
        setMyFsListings(
          myLstSnap.docs.map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>),
              id: docu.id,
              createdAt: tsToIso(d.createdAt),
              updatedAt: tsToIso(d.updatedAt),
            };
          })
        );
      }

      const propMap = new Map<string, TradeProposal>();
      [propSent, propRecv].forEach((snap) => {
        snap?.docs.forEach((docu) => {
          const d = docu.data();
          propMap.set(docu.id, {
            ...(d as Omit<TradeProposal, 'id' | 'createdAt' | 'updatedAt'>),
            id: docu.id,
            createdAt: tsToIso(d.createdAt),
            updatedAt: tsToIso(d.updatedAt),
          });
        });
      });
      setTradeProposals(Array.from(propMap.values()));

      const ordMap = new Map<string, Order>();
      [ordBuy, ordSell].forEach((snap) => {
        snap?.docs.forEach((docu) => {
          const d = docu.data();
          ordMap.set(docu.id, {
            ...(d as Omit<Order, 'id' | 'createdAt' | 'updatedAt'>),
            id: docu.id,
            createdAt: tsToIso(d.createdAt),
            updatedAt: tsToIso(d.updatedAt),
          });
        });
      });
      setOrders(Array.from(ordMap.values()));

      const appMap = new Map<string, JobApplication>();
      [appSent, appRecv].forEach((snap) => {
        snap?.docs.forEach((docu) => {
          const d = docu.data();
          appMap.set(docu.id, {
            ...(d as Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>),
            id: docu.id,
            createdAt: tsToIso(d.createdAt),
            updatedAt: tsToIso(d.updatedAt),
          });
        });
      });
      setJobApplications(Array.from(appMap.values()));

      if (paySnap) {
        setPayments(
          paySnap.docs.map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<PaymentRecord, 'id' | 'createdAt'>),
              id: docu.id,
              createdAt: tsToIso(d.createdAt),
            };
          })
        );
      }

      if (repSnap) {
        setReports(
          repSnap.docs.map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<ModerationReport, 'id' | 'createdAt' | 'updatedAt'>),
              id: docu.id,
              createdAt: tsToIso(d.createdAt),
              updatedAt: tsToIso(d.updatedAt),
            };
          })
        );
      }

      if (adminFlag) {
        const logsSnap = await getDocs(query(collection(db, 'admin_logs'), limit(50))).catch(() => null);
        if (logsSnap) {
          setAdminLogs(
            logsSnap.docs.map((docu) => {
              const d = docu.data();
              return {
                ...(d as Omit<AdminLog, 'id' | 'createdAt'>),
                id: docu.id,
                createdAt: tsToIso(d.createdAt),
              };
            })
          );
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'user_private_data');
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    loadUserPrivateData(user.uid, isAdmin);
  }, [authReady, user, isAdmin, loadUserPrivateData]);

  // Live conversations listener (gated on authReady + uid)
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    const convQuery = query(
      collection(db, 'conversations'),
      where('participantIds', 'array-contains', uid),
      limit(40)
    );
    const unsub = onSnapshot(
      convQuery,
      (snap) => {
        const list = snap.docs
          .map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<Conversation, 'id' | 'createdAt' | 'updatedAt'>),
              id: docu.id,
              createdAt: tsToIso(d.createdAt),
              updatedAt: tsToIso(d.updatedAt),
            };
          })
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        setConversations(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'conversations')
    );
    return unsub;
  }, [authReady, uid]);

  // Live messages listener for active conversation
  useEffect(() => {
    if (!authReady || !uid || !activeConvId) {
      setActiveMessages([]);
      return;
    }
    const msgQuery = query(
      collection(db, 'conversations', activeConvId, 'messages'),
      limit(80)
    );
    const unsub = onSnapshot(
      msgQuery,
      (snap) => {
        const list = snap.docs
          .map((docu) => {
            const d = docu.data();
            return {
              ...(d as Omit<ChatMessage, 'id' | 'createdAt'>),
              id: docu.id,
              createdAt: tsToIso(d.createdAt),
            };
          })
          .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        setActiveMessages(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `conversations/${activeConvId}/messages`)
    );
    return unsub;
  }, [authReady, uid, activeConvId]);

  // Merged datasets (Firestore first, then curated showcase items)
  const listings = useMemo(() => {
    const map = new Map<string, Listing>();
    fsListings.forEach((l) => map.set(l.id, l));
    DEMO_LISTINGS.forEach((l) => {
      if (!map.has(l.id)) map.set(l.id, l);
    });
    return Array.from(map.values()).sort(
      (a, b) => (b.sponsored ? 1 : 0) - (a.sponsored ? 1 : 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [fsListings]);

  const trades = useMemo(() => {
    const map = new Map<string, TradeListing>();
    fsTrades.forEach((t) => map.set(t.id, t));
    DEMO_TRADES.forEach((t) => {
      if (!map.has(t.id)) map.set(t.id, t);
    });
    return Array.from(map.values());
  }, [fsTrades]);

  const jobs = useMemo(() => {
    const map = new Map<string, JobOffer>();
    fsJobs.forEach((j) => map.set(j.id, j));
    DEMO_JOBS.forEach((j) => {
      if (!map.has(j.id)) map.set(j.id, j);
    });
    return Array.from(map.values());
  }, [fsJobs]);

  const usersPublic = useMemo(() => {
    const map = new Map<string, UserPublic>();
    fsUsersPublic.forEach((u) => map.set(u.uid, u));
    DEMO_USERS.forEach((u) => {
      if (!map.has(u.uid)) map.set(u.uid, u);
    });
    return Array.from(map.values());
  }, [fsUsersPublic]);

  const reviews = useMemo(() => {
    const map = new Map<string, Review>();
    fsReviews.forEach((r) => map.set(r.id, r));
    DEMO_REVIEWS.forEach((r) => {
      if (!map.has(r.id)) map.set(r.id, r);
    });
    return Array.from(map.values());
  }, [fsReviews]);

  const savedIds = useMemo(() => privateProfile?.savedIds ?? [], [privateProfile]);

  const requireAuth = useCallback(() => {
    if (!user) {
      setAuthModalOpen(true);
      notify('Accedi con il tuo account per completare questa azione.', 'info');
      return false;
    }
    if (needsOnboarding) {
      setAuthModalOpen(true);
      notify('Completa il tuo profilo BAR8 per iniziare.', 'info');
      return false;
    }
    return true;
  }, [user, needsOnboarding, notify]);

  const loginWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Accesso completato su BAR8.', 'success');
    } catch (err) {
      console.error(err);
      notify('Accesso annullato o non riuscito. Riprova.', 'error');
    }
  }, [notify]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setSection('home');
    notify('Disconnessione effettuata.', 'info');
  }, [notify]);

  const completeOnboarding = useCallback(
    async (payload: {
      displayName: string;
      accountType: AccountType;
      city: string;
      phone: string;
      favoriteCategories: string[];
      consentsAccepted: boolean;
      marketingOptIn: boolean;
    }) => {
      if (!user) return;
      if (!payload.consentsAccepted) {
        notify('Devi accettare termini e informativa privacy.', 'warning');
        return;
      }
      const pubPayload = stripUndefined({
        uid: user.uid,
        displayName: payload.displayName.trim().slice(0, 80) || user.displayName || 'Utente BAR8',
        accountType: payload.accountType,
        city: payload.city.trim().slice(0, 80) || 'Milano',
        avatarUrl: user.photoURL || '',
        bio: '',
        verified: false,
        plan: 'free',
        rating: 5,
        reviewsCount: 0,
        activeListingsCount: 0,
        storefrontViews: 0,
        storefrontContacts: 0,
        categories: payload.favoriteCategories.slice(0, 12),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      const privPayload = stripUndefined({
        uid: user.uid,
        email: (user.email || '').slice(0, 160),
        phone: payload.phone.trim().slice(0, 32),
        phoneVerified: false,
        twoFactorEnabled: false,
        savedIds: [],
        savedSearches: [],
        recentSearches: [],
        favoriteCategories: payload.favoriteCategories.slice(0, 20),
        blockedUserIds: [],
        consentsAccepted: true,
        marketingOptIn: payload.marketingOptIn,
        currency,
        language: 'it',
        suspended: false,
        updatedAt: serverTimestamp(),
      });
      try {
        await Promise.all([
          setDoc(doc(db, 'users_public', user.uid), pubPayload),
          setDoc(doc(db, 'users_private', user.uid), privPayload),
        ]);
        const nowIso = new Date().toISOString();
        setPublicProfile({
          ...(pubPayload as unknown as UserPublic),
          createdAt: nowIso,
          updatedAt: nowIso,
        });
        setPrivateProfile({
          ...(privPayload as unknown as UserPrivate),
          updatedAt: nowIso,
        });
        setNeedsOnboarding(false);
        setAuthModalOpen(false);
        loadPublicCatalog();
        notify('Profilo BAR8 attivato con successo.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users_public/${user.uid}`);
        notify('Impossibile salvare il profilo.', 'error');
      }
    },
    [user, currency, notify, loadPublicCatalog]
  );

  const updatePublicProfile = useCallback(
    async (patch: Partial<UserPublic>) => {
      if (!user || !publicProfile) return;
      const allowed: Record<string, unknown> = stripUndefined({
        displayName: patch.displayName?.slice(0, 80),
        accountType: patch.accountType,
        city: patch.city?.slice(0, 80),
        region: patch.region?.slice(0, 60),
        avatarUrl: patch.avatarUrl?.slice(0, 500),
        coverUrl: patch.coverUrl?.slice(0, 500),
        bio: patch.bio?.slice(0, 1200),
        openingHours: patch.openingHours?.slice(0, 160),
        categories: patch.categories?.slice(0, 12),
        socialLinks: patch.socialLinks,
        jobProfile: patch.jobProfile,
        updatedAt: serverTimestamp(),
      });
      try {
        await updateDoc(doc(db, 'users_public', user.uid), allowed);
        setPublicProfile((prev) => (prev ? { ...prev, ...patch, updatedAt: new Date().toISOString() } : prev));
        notify('Profilo pubblico aggiornato.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users_public/${user.uid}`);
        notify('Errore nell’aggiornamento del profilo.', 'error');
      }
    },
    [user, publicProfile, notify]
  );

  const updatePrivateProfile = useCallback(
    async (patch: Partial<UserPrivate>) => {
      if (!user || !privateProfile) return;
      const allowed: Record<string, unknown> = stripUndefined({
        phone: patch.phone?.slice(0, 32),
        phoneVerified: patch.phoneVerified,
        twoFactorEnabled: patch.twoFactorEnabled,
        savedIds: patch.savedIds?.slice(0, 200),
        savedSearches: patch.savedSearches?.slice(0, 30),
        recentSearches: patch.recentSearches?.slice(0, 30),
        favoriteCategories: patch.favoriteCategories?.slice(0, 20),
        blockedUserIds: patch.blockedUserIds?.slice(0, 100),
        consentsAccepted: patch.consentsAccepted,
        marketingOptIn: patch.marketingOptIn,
        currency: patch.currency,
        language: patch.language,
        resumeUrl: patch.resumeUrl?.slice(0, 500),
        updatedAt: serverTimestamp(),
      });
      try {
        await updateDoc(doc(db, 'users_private', user.uid), allowed);
        setPrivateProfile((prev) => (prev ? { ...prev, ...patch, updatedAt: new Date().toISOString() } : prev));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users_private/${user.uid}`);
      }
    },
    [user, privateProfile]
  );

  const deleteAccount = useCallback(async () => {
    if (!user) return;
    try {
      await Promise.all([
        deleteDoc(doc(db, 'users_public', user.uid)).catch(() => {}),
        deleteDoc(doc(db, 'users_private', user.uid)).catch(() => {}),
      ]);
      await deleteUser(user);
      setSection('home');
      notify('Account eliminato definitivamente.', 'info');
    } catch (err) {
      console.error(err);
      notify('Per eliminare l’account effettua un nuovo accesso recente e riprova.', 'warning');
    }
  }, [user, notify]);

  const toggleSaveItem = useCallback(
    async (itemId: string) => {
      if (!requireAuth()) return;
      const current = privateProfile?.savedIds ?? [];
      const exists = current.includes(itemId);
      const next = exists ? current.filter((x) => x !== itemId) : [itemId, ...current].slice(0, 200);
      await updatePrivateProfile({ savedIds: next });
      notify(exists ? 'Rimosso dai preferiti.' : 'Salvato nei preferiti.', 'success');
    },
    [requireAuth, privateProfile, updatePrivateProfile, notify]
  );

  const recordSearch = useCallback(
    async (term: string, savePermanent = false) => {
      const cleaned = term.trim().slice(0, 60);
      if (!cleaned || !user || !privateProfile) return;
      const nextRecent = [cleaned, ...(privateProfile.recentSearches ?? []).filter((x) => x !== cleaned)].slice(0, 12);
      const patch: Partial<UserPrivate> = { recentSearches: nextRecent };
      if (savePermanent) {
        patch.savedSearches = [cleaned, ...(privateProfile.savedSearches ?? []).filter((x) => x !== cleaned)].slice(0, 20);
        notify('Ricerca salvata nei tuoi avvisi.', 'success');
      }
      await updatePrivateProfile(patch);
    },
    [user, privateProfile, updatePrivateProfile, notify]
  );

  const createListing = useCallback(
    async (data: Omit<Listing, 'id' | 'ownerId' | 'ownerName' | 'createdAt' | 'updatedAt'>) => {
      if (!requireAuth() || !user || !publicProfile) return null;
      const id = generateId('lst');
      const payload = stripUndefined({
        ownerId: user.uid,
        ownerName: publicProfile.displayName.slice(0, 80),
        ownerType: publicProfile.accountType,
        ownerVerified: publicProfile.verified,
        ownerRating: publicProfile.rating,
        title: data.title.trim().slice(0, 120),
        description: data.description.trim().slice(0, 3000),
        category: data.category.slice(0, 60),
        subcategory: data.subcategory?.slice(0, 60),
        price: Number(data.price) || 0,
        currency: data.currency || currency,
        negotiable: Boolean(data.negotiable),
        condition: data.condition,
        city: data.city.trim().slice(0, 80),
        region: data.region?.slice(0, 60),
        deliveryMode: data.deliveryMode,
        shippingCost: data.shippingCost !== undefined ? Number(data.shippingCost) : undefined,
        paymentMethod: data.paymentMethod,
        quantity: data.quantity ? Number(data.quantity) : 1,
        tags: (data.tags ?? []).slice(0, 15),
        mediaUrls: (data.mediaUrls ?? []).slice(0, 8),
        videoUrl: data.videoUrl?.slice(0, 500),
        visualKey: data.visualKey || 'officina',
        durationDays: data.durationDays || 60,
        sponsored: Boolean(data.sponsored),
        featured: Boolean(data.featured),
        status: data.status,
        views: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      try {
        await setDoc(doc(db, 'listings', id), payload);
        notify(
          data.status === 'draft' ? 'Bozza salvata nella tua dashboard.' : 'Annuncio pubblicato su BAR8!',
          'success'
        );
        await loadPublicCatalog();
        await loadUserPrivateData(user.uid, isAdmin);
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `listings/${id}`);
        notify('Errore durante il salvataggio dell’annuncio.', 'error');
        return null;
      }
    },
    [requireAuth, user, publicProfile, currency, notify, loadPublicCatalog, loadUserPrivateData, isAdmin]
  );

  const updateListing = useCallback(
    async (id: string, patch: Partial<Listing>) => {
      if (!requireAuth() || !user) return;
      try {
        const clean = stripUndefined({
          ...patch,
          id: undefined,
          ownerId: undefined,
          createdAt: undefined,
          isDemo: undefined,
          updatedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'listings', id), clean);
        notify('Annuncio aggiornato.', 'success');
        await loadPublicCatalog();
        await loadUserPrivateData(user.uid, isAdmin);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `listings/${id}`);
        notify('Impossibile aggiornare l’annuncio.', 'error');
      }
    },
    [requireAuth, user, notify, loadPublicCatalog, loadUserPrivateData, isAdmin]
  );

  const deleteListing = useCallback(
    async (id: string) => {
      if (!requireAuth() || !user) return;
      try {
        await deleteDoc(doc(db, 'listings', id));
        notify('Annuncio rimosso.', 'info');
        await loadPublicCatalog();
        await loadUserPrivateData(user.uid, isAdmin);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `listings/${id}`);
      }
    },
    [requireAuth, user, notify, loadPublicCatalog, loadUserPrivateData, isAdmin]
  );

  const createTrade = useCallback(
    async (data: Omit<TradeListing, 'id' | 'ownerId' | 'ownerName' | 'createdAt' | 'updatedAt'>) => {
      if (!requireAuth() || !user || !publicProfile) return null;
      const id = generateId('trd');
      const payload = stripUndefined({
        ownerId: user.uid,
        ownerName: publicProfile.displayName.slice(0, 80),
        ownerVerified: publicProfile.verified,
        title: data.title.trim().slice(0, 120),
        offeredItem: data.offeredItem.trim().slice(0, 160),
        wantedItem: data.wantedItem.trim().slice(0, 160),
        estimatedValue: Number(data.estimatedValue) || 0,
        cashAdjustmentAllowed: Boolean(data.cashAdjustmentAllowed),
        acceptedCategories: (data.acceptedCategories ?? []).slice(0, 10),
        condition: data.condition,
        description: data.description?.slice(0, 2000),
        city: data.city.trim().slice(0, 80),
        deliveryMode: data.deliveryMode,
        mediaUrls: (data.mediaUrls ?? []).slice(0, 8),
        visualKey: data.visualKey || 'scambio',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      try {
        await setDoc(doc(db, 'trade_listings', id), payload);
        notify('Annuncio di scambio pubblicato!', 'success');
        await loadPublicCatalog();
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `trade_listings/${id}`);
        notify('Errore durante la pubblicazione dello scambio.', 'error');
        return null;
      }
    },
    [requireAuth, user, publicProfile, notify, loadPublicCatalog]
  );

  const proposeTrade = useCallback(
    async (trade: TradeListing, offeredDescription: string, cashDifference: number, message: string) => {
      if (!requireAuth() || !user || !publicProfile) return;
      if (trade.ownerId === user.uid) {
        notify('Non puoi proporre uno scambio al tuo stesso annuncio.', 'warning');
        return;
      }
      const id = generateId('prp');
      try {
        await setDoc(doc(db, 'trade_proposals', id), {
          tradeId: trade.id,
          tradeTitle: trade.title.slice(0, 120),
          proposerId: user.uid,
          proposerName: publicProfile.displayName.slice(0, 80),
          receiverId: trade.ownerId,
          receiverName: trade.ownerName.slice(0, 80),
          offeredDescription: offeredDescription.trim().slice(0, 500),
          cashDifference: Number(cashDifference) || 0,
          message: message.trim().slice(0, 1000),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        notify('Proposta di scambio inviata!', 'success');
        await loadUserPrivateData(user.uid, isAdmin);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `trade_proposals/${id}`);
        notify('Errore nell’invio della proposta.', 'error');
      }
    },
    [requireAuth, user, publicProfile, notify, loadUserPrivateData, isAdmin]
  );

  const updateTradeProposalStatus = useCallback(
    async (proposalId: string, status: TradeProposalStatus) => {
      if (!requireAuth() || !user) return;
      try {
        await updateDoc(doc(db, 'trade_proposals', proposalId), {
          status,
          updatedAt: serverTimestamp(),
        });
        notify('Stato proposta aggiornato.', 'success');
        await loadUserPrivateData(user.uid, isAdmin);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `trade_proposals/${proposalId}`);
        notify('Impossibile aggiornare la proposta.', 'error');
      }
    },
    [requireAuth, user, notify, loadUserPrivateData, isAdmin]
  );

  const createOrder = useCallback(
    async (listing: Listing, shippingAddressNote: string) => {
      if (!requireAuth() || !user || !publicProfile) return;
      if (listing.ownerId === user.uid) {
        notify('Non puoi acquistare un tuo annuncio.', 'warning');
        return;
      }
      const id = generateId('ord');
      const commissionFee = Math.round(listing.price * (config.commissionPercent / 100) * 100) / 100;
      try {
        await setDoc(doc(db, 'orders', id), {
          listingId: listing.id,
          listingTitle: listing.title.slice(0, 120),
          buyerId: user.uid,
          buyerName: publicProfile.displayName.slice(0, 80),
          sellerId: listing.ownerId,
          sellerName: listing.ownerName.slice(0, 80),
          amount: listing.price,
          currency: listing.currency || currency,
          commissionFee,
          shippingAddressNote: shippingAddressNote.trim().slice(0, 300),
          status: 'escrow_held',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'payments', generateId('pay')), {
          userId: user.uid,
          type: 'ordine',
          description: `Acquisto protetto: ${listing.title.slice(0, 120)}`,
          amount: listing.price,
          currency: listing.currency || currency,
          method: 'Carta / Protetto BAR8',
          invoiceCode: `BR8-${Date.now().toString().slice(-6)}`,
          status: 'completato',
          createdAt: serverTimestamp(),
        });
        notify('Ordine confermato! Importo protetto fino alla consegna.', 'success');
        await loadUserPrivateData(user.uid, isAdmin);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `orders/${id}`);
        notify('Impossibile completare l’ordine.', 'error');
      }
    },
    [requireAuth, user, publicProfile, config.commissionPercent, currency, notify, loadUserPrivateData, isAdmin]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (!requireAuth() || !user) return;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status,
          updatedAt: serverTimestamp(),
        });
        notify('Stato ordine aggiornato.', 'success');
        await loadUserPrivateData(user.uid, isAdmin);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        notify('Impossibile aggiornare questo stato ordine.', 'error');
      }
    },
    [requireAuth, user, notify, loadUserPrivateData, isAdmin]
  );

  const createJob = useCallback(
    async (data: Omit<JobOffer, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => {
      if (!requireAuth() || !user) return null;
      const id = generateId('job');
      const payload = stripUndefined({
        ownerId: user.uid,
        companyName: data.companyName.trim().slice(0, 100),
        title: data.title.trim().slice(0, 120),
        sector: data.sector.trim().slice(0, 60),
        description: data.description.trim().slice(0, 3000),
        responsibilities: data.responsibilities?.slice(0, 1500),
        requirements: data.requirements?.slice(0, 1500),
        skills: (data.skills ?? []).slice(0, 15),
        contractType: data.contractType,
        workMode: data.workMode,
        experienceLevel: data.experienceLevel,
        salaryMin: data.salaryMin !== undefined ? Number(data.salaryMin) : undefined,
        salaryMax: data.salaryMax !== undefined ? Number(data.salaryMax) : undefined,
        city: data.city.trim().slice(0, 80),
        schedule: data.schedule?.slice(0, 100),
        benefits: data.benefits?.slice(0, 400),
        positions: data.positions ? Number(data.positions) : 1,
        deadline: data.deadline?.slice(0, 40),
        sponsored: Boolean(data.sponsored),
        status: data.status,
        views: 1,
        applicationsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      try {
        await setDoc(doc(db, 'jobs', id), payload);
        notify('Offerta di lavoro pubblicata!', 'success');
        await loadPublicCatalog();
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `jobs/${id}`);
        notify('Errore nella pubblicazione dell’offerta.', 'error');
        return null;
      }
    },
    [requireAuth, user, notify, loadPublicCatalog]
  );

  const updateJobStatus = useCallback(
    async (jobId: string, status: 'active' | 'closed' | 'draft') => {
      if (!requireAuth()) return;
      try {
        await updateDoc(doc(db, 'jobs', jobId), { status, updatedAt: serverTimestamp() });
        notify('Stato offerta aggiornato.', 'success');
        await loadPublicCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `jobs/${jobId}`);
      }
    },
    [requireAuth, notify, loadPublicCatalog]
  );

  const applyToJob = useCallback(
    async (job: JobOffer, coverLetter: string, resumeUrl: string) => {
      if (!requireAuth() || !user || !publicProfile) return;
      if (job.ownerId === user.uid) {
        notify('Non puoi candidarti alla tua stessa offerta.', 'warning');
        return;
      }
      const id = generateId('app');
      try {
        await setDoc(doc(db, 'job_applications', id), stripUndefined({
          jobId: job.id,
          jobTitle: job.title.slice(0, 120),
          companyName: job.companyName.slice(0, 100),
          applicantId: user.uid,
          applicantName: publicProfile.displayName.slice(0, 80),
          employerId: job.ownerId,
          coverLetter: coverLetter.trim().slice(0, 2000),
          resumeUrl: resumeUrl.trim().slice(0, 500),
          status: 'inviata',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }));
        notify('Candidatura inviata con successo!', 'success');
        await loadUserPrivateData(user.uid, isAdmin);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `job_applications/${id}`);
        notify('Errore nell’invio della candidatura.', 'error');
      }
    },
    [requireAuth, user, publicProfile, notify, loadUserPrivateData, isAdmin]
  );

  const updateApplicationStatus = useCallback(
    async (applicationId: string, status: ApplicationStatus) => {
      if (!requireAuth() || !user) return;
      try {
        await updateDoc(doc(db, 'job_applications', applicationId), {
          status,
          updatedAt: serverTimestamp(),
        });
        notify('Stato candidatura aggiornato.', 'success');
        await loadUserPrivateData(user.uid, isAdmin);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `job_applications/${applicationId}`);
      }
    },
    [requireAuth, user, notify, loadUserPrivateData, isAdmin]
  );

  const startConversation = useCallback(
    async (payload: {
      targetUid: string;
      targetName: string;
      subjectTitle: string;
      subjectType: 'listing' | 'trade' | 'job' | 'storefront';
      subjectId?: string;
      initialMessage: string;
    }) => {
      if (!requireAuth() || !user || !publicProfile) return null;
      if (payload.targetUid === user.uid) {
        notify('Questa è una tua inserzione.', 'info');
        return null;
      }
      const pair = [user.uid, payload.targetUid].sort();
      const convId = generateId('cnv');
      const flagged = Boolean(detectSuspiciousMessage(payload.initialMessage));
      try {
        await setDoc(doc(db, 'conversations', convId), stripUndefined({
          participantIds: pair,
          participantNames: {
            [user.uid]: publicProfile.displayName,
            [payload.targetUid]: payload.targetName,
          },
          subjectTitle: payload.subjectTitle.slice(0, 120),
          subjectType: payload.subjectType,
          subjectId: payload.subjectId?.slice(0, 128),
          lastMessage: payload.initialMessage.trim().slice(0, 300),
          lastSenderId: user.uid,
          archivedBy: [],
          unreadBy: [payload.targetUid],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }));
        await setDoc(doc(db, 'conversations', convId, 'messages', generateId('msg')), {
          senderId: user.uid,
          senderName: publicProfile.displayName.slice(0, 80),
          text: payload.initialMessage.trim().slice(0, 2000),
          flaggedSafety: flagged,
          createdAt: serverTimestamp(),
        });
        setActiveConvId(convId);
        setSection('messaggi');
        notify('Conversazione avviata in sicurezza.', 'success');
        return convId;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `conversations/${convId}`);
        notify('Impossibile aprire la chat.', 'error');
        return null;
      }
    },
    [requireAuth, user, publicProfile, notify]
  );

  const sendMessage = useCallback(
    async (convId: string, text: string, imageUrl?: string) => {
      if (!requireAuth() || !user || !publicProfile) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      const conv = conversations.find((c) => c.id === convId);
      const otherUid = conv?.participantIds.find((p) => p !== user.uid);
      const flagged = Boolean(detectSuspiciousMessage(trimmed));
      try {
        await setDoc(doc(db, 'conversations', convId, 'messages', generateId('msg')), stripUndefined({
          senderId: user.uid,
          senderName: publicProfile.displayName.slice(0, 80),
          text: trimmed.slice(0, 2000),
          imageUrl: imageUrl?.trim() ? imageUrl.trim().slice(0, 500) : undefined,
          flaggedSafety: flagged,
          createdAt: serverTimestamp(),
        }));
        await updateDoc(doc(db, 'conversations', convId), {
          lastMessage: trimmed.slice(0, 300),
          lastSenderId: user.uid,
          unreadBy: otherUid ? [otherUid] : [],
          updatedAt: serverTimestamp(),
        });
        if (flagged) {
          notify('Avviso sicurezza: il messaggio contiene termini sensibili per pagamenti esterni.', 'warning');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `conversations/${convId}/messages`);
        notify('Errore invio messaggio.', 'error');
      }
    },
    [requireAuth, user, publicProfile, conversations, notify]
  );

  const toggleArchiveConversation = useCallback(
    async (convId: string) => {
      if (!user) return;
      const conv = conversations.find((c) => c.id === convId);
      if (!conv) return;
      const curr = conv.archivedBy ?? [];
      const next = curr.includes(user.uid) ? curr.filter((x) => x !== user.uid) : [...curr, user.uid];
      try {
        await updateDoc(doc(db, 'conversations', convId), {
          archivedBy: next,
          updatedAt: serverTimestamp(),
        });
        notify(curr.includes(user.uid) ? 'Conversazione ripristinata.' : 'Conversazione archiviata.', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `conversations/${convId}`);
      }
    },
    [user, conversations, notify]
  );

  const blockUser = useCallback(
    async (targetUid: string) => {
      if (!requireAuth()) return;
      const curr = privateProfile?.blockedUserIds ?? [];
      if (curr.includes(targetUid)) return;
      await updatePrivateProfile({ blockedUserIds: [...curr, targetUid] });
      notify('Utente bloccato. Non riceverai più contatti.', 'info');
    },
    [requireAuth, privateProfile, updatePrivateProfile, notify]
  );

  const submitReview = useCallback(
    async (payload: {
      targetUserId: string;
      interactionType: 'acquisto' | 'vendita' | 'scambio' | 'collaborazione';
      interactionId: string;
      rating: number;
      reliability: number;
      communication: number;
      accuracy: number;
      agreements: number;
      comment: string;
    }) => {
      if (!requireAuth() || !user || !publicProfile) return;
      if (payload.targetUserId === user.uid) {
        notify('Non è consentito lasciare una recensione a se stessi.', 'warning');
        return;
      }
      const id = generateId('rev');
      try {
        await setDoc(doc(db, 'reviews', id), {
          reviewerId: user.uid,
          reviewerName: publicProfile.displayName.slice(0, 80),
          targetUserId: payload.targetUserId,
          interactionType: payload.interactionType,
          interactionId: payload.interactionId,
          rating: payload.rating,
          reliability: payload.reliability,
          communication: payload.communication,
          accuracy: payload.accuracy,
          agreements: payload.agreements,
          comment: payload.comment.trim().slice(0, 1000),
          createdAt: serverTimestamp(),
        });
        notify('Recensione verificata pubblicata!', 'success');
        await loadPublicCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reviews/${id}`);
        notify('Errore nella pubblicazione della recensione.', 'error');
      }
    },
    [requireAuth, user, publicProfile, notify, loadPublicCatalog]
  );

  const submitReport = useCallback(
    async (targetType: ReportTargetType, targetId: string, reason: string, details: string) => {
      if (!requireAuth() || !user) return;
      const id = generateId('rep');
      try {
        await setDoc(doc(db, 'reports', id), {
          reporterId: user.uid,
          targetType,
          targetId,
          reason: reason.slice(0, 120),
          details: details.slice(0, 1000),
          status: 'aperta',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        notify('Segnalazione inviata al team moderazione BAR8.', 'success');
        await loadUserPrivateData(user.uid, isAdmin);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reports/${id}`);
        notify('Errore nell’invio della segnalazione.', 'error');
      }
    },
    [requireAuth, user, notify, loadUserPrivateData, isAdmin]
  );

  const processPayment = useCallback(
    async (payload: {
      type: 'abbonamento' | 'sponsorizzazione' | 'lavoro_premium' | 'ordine';
      description: string;
      amount: number;
      method: string;
      newPlan?: PlanTier;
      sponsorListingId?: string;
      sponsorJobId?: string;
    }) => {
      if (!requireAuth() || !user) return;
      const id = generateId('pay');
      try {
        await setDoc(doc(db, 'payments', id), {
          userId: user.uid,
          type: payload.type,
          description: payload.description.slice(0, 200),
          amount: payload.amount,
          currency,
          method: payload.method.slice(0, 40),
          invoiceCode: `BR8-${Date.now().toString().slice(-6)}`,
          status: 'completato',
          createdAt: serverTimestamp(),
        });
        if (payload.sponsorListingId) {
          await updateDoc(doc(db, 'listings', payload.sponsorListingId), {
            sponsored: true,
            featured: true,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
        if (payload.sponsorJobId) {
          await updateDoc(doc(db, 'jobs', payload.sponsorJobId), {
            sponsored: true,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
        if (payload.newPlan && isAdmin) {
          await updateDoc(doc(db, 'users_public', user.uid), {
            plan: payload.newPlan,
            updatedAt: serverTimestamp(),
          });
        }
        notify('Pagamento registrato e ricevuta emessa.', 'success');
        await loadUserPrivateData(user.uid, isAdmin);
        await loadPublicCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `payments/${id}`);
        notify('Errore durante il pagamento.', 'error');
      }
    },
    [requireAuth, user, currency, isAdmin, notify, loadUserPrivateData, loadPublicCatalog]
  );

  const saveJobProfile = useCallback(
    async (profile: JobProfile) => {
      await updatePublicProfile({ jobProfile: profile });
    },
    [updatePublicProfile]
  );

  // Admin helpers
  const logAdmin = useCallback(
    async (action: string, target: string) => {
      if (!user || !isAdmin) return;
      try {
        await setDoc(doc(db, 'admin_logs', generateId('log')), {
          adminUid: user.uid,
          adminEmail: user.email || '',
          action: action.slice(0, 120),
          target: target.slice(0, 160),
          createdAt: serverTimestamp(),
        });
      } catch {
        // ignore log errors
      }
    },
    [user, isAdmin]
  );

  const adminSaveConfig = useCallback(
    async (next: PlatformConfigData) => {
      if (!isAdmin) return;
      try {
        await setDoc(doc(db, 'platform_config', 'main'), {
          key: 'main',
          data: next,
          updatedAt: serverTimestamp(),
        });
        setConfig(next);
        await logAdmin('Aggiornata configurazione piattaforma', 'platform_config/main');
        notify('Configurazione BAR8 salvata.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'platform_config/main');
        notify('Errore nel salvataggio configurazione.', 'error');
      }
    },
    [isAdmin, logAdmin, notify]
  );

  const adminUpdateReport = useCallback(
    async (reportId: string, status: ReportStatus) => {
      if (!isAdmin || !user) return;
      try {
        await updateDoc(doc(db, 'reports', reportId), {
          status,
          updatedAt: serverTimestamp(),
        });
        await logAdmin(`Segnalazione -> ${status}`, reportId);
        notify('Segnalazione aggiornata.', 'success');
        await loadUserPrivateData(user.uid, true);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `reports/${reportId}`);
      }
    },
    [isAdmin, user, logAdmin, notify, loadUserPrivateData]
  );

  const adminVerifyUser = useCallback(
    async (targetUid: string, verified: boolean, plan?: PlanTier) => {
      if (!isAdmin) return;
      try {
        const patch: Record<string, unknown> = {
          verified,
          updatedAt: serverTimestamp(),
        };
        if (plan) patch.plan = plan;
        await updateDoc(doc(db, 'users_public', targetUid), patch);
        await logAdmin(`Verifica=${verified} Piano=${plan || '-'}`, targetUid);
        notify('Utente aggiornato.', 'success');
        await loadPublicCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users_public/${targetUid}`);
      }
    },
    [isAdmin, logAdmin, notify, loadPublicCatalog]
  );

  const adminModerateListing = useCallback(
    async (listingId: string, status: Listing['status']) => {
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'listings', listingId), {
          status,
          updatedAt: serverTimestamp(),
        });
        await logAdmin(`Annuncio -> ${status}`, listingId);
        notify('Stato annuncio moderato.', 'success');
        await loadPublicCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `listings/${listingId}`);
      }
    },
    [isAdmin, logAdmin, notify, loadPublicCatalog]
  );

  const adminSeedSampleData = useCallback(async () => {
    if (!isAdmin || !user) return;
    try {
      await setDoc(doc(db, 'platform_config', 'main'), {
        key: 'main',
        data: DEFAULT_PLATFORM_CONFIG,
        updatedAt: serverTimestamp(),
      });
      await logAdmin('Inizializzata configurazione base', 'platform_config/main');
      notify('Configurazione predefinita salvata su Firestore.', 'success');
      await loadPublicCatalog();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'platform_config/main');
    }
  }, [isAdmin, user, logAdmin, notify, loadPublicCatalog]);

  const value: Bar8ContextValue = {
    section,
    setSection,
    selectedListingId,
    openListing,
    selectedStorefrontId,
    openStorefront,
    globalSearch,
    setGlobalSearch,
    darkMode,
    toggleDarkMode,
    currency,
    setCurrency,
    authModalOpen,
    setAuthModalOpen,
    toasts,
    notify,
    dismissToast,
    authReady,
    user,
    isAdmin,
    publicProfile,
    privateProfile,
    loginWithGoogle,
    logout,
    needsOnboarding,
    completeOnboarding,
    updatePublicProfile,
    updatePrivateProfile,
    deleteAccount,
    config,
    usersPublic,
    listings,
    myListings: myFsListings,
    trades,
    tradeProposals,
    orders,
    jobs,
    jobApplications,
    conversations,
    activeMessages,
    activeConvId,
    setActiveConvId,
    reviews,
    payments,
    reports,
    adminLogs,
    savedIds,
    loadingCatalog,
    toggleSaveItem,
    recordSearch,
    createListing,
    updateListing,
    deleteListing,
    createTrade,
    proposeTrade,
    updateTradeProposalStatus,
    createOrder,
    updateOrderStatus,
    createJob,
    updateJobStatus,
    applyToJob,
    updateApplicationStatus,
    startConversation,
    sendMessage,
    toggleArchiveConversation,
    blockUser,
    submitReview,
    submitReport,
    processPayment,
    saveJobProfile,
    adminSaveConfig,
    adminUpdateReport,
    adminVerifyUser,
    adminModerateListing,
    adminSeedSampleData,
  };

  return <Bar8Context.Provider value={value}>{children}</Bar8Context.Provider>;
}

export function useBar8() {
  const ctx = useContext(Bar8Context);
  if (!ctx) throw new Error('useBar8 deve essere usato dentro Bar8Provider');
  return ctx;
}

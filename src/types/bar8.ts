export type AccountType = 'privato' | 'professionista' | 'azienda';
export type PlanTier = 'free' | 'base' | 'pro' | 'business';
export type CurrencyCode = 'EUR' | 'CHF' | 'USD';
export type ItemCondition = 'nuovo' | 'come_nuovo' | 'buono' | 'usato' | 'da_riparare';
export type DeliveryMode = 'ritiro' | 'spedizione' | 'entrambi';
export type TradeDeliveryMode = 'locale' | 'spedizione' | 'entrambi';
export type PaymentMethodType = 'online_protetto' | 'trattativa_privata' | 'entrambi';
export type ListingStatus = 'active' | 'draft' | 'sold' | 'expired' | 'paused';
export type TradeStatus = 'active' | 'completed' | 'paused';
export type TradeProposalStatus = 'pending' | 'accepted' | 'rejected' | 'completed';
export type OrderStatus = 'escrow_held' | 'shipped' | 'delivered' | 'completed' | 'disputed' | 'refunded';
export type ContractType = 'tempo_pieno' | 'part_time' | 'temporaneo' | 'freelance' | 'stage';
export type WorkMode = 'presenza' | 'ibrido' | 'remoto';
export type ExperienceLevel = 'entry' | 'junior' | 'mid' | 'senior';
export type ApplicationStatus = 'inviata' | 'in_revisione' | 'colloquio' | 'accettata' | 'rifiutata';
export type InteractionType = 'acquisto' | 'vendita' | 'scambio' | 'collaborazione';
export type ReportTargetType = 'listing' | 'trade' | 'user' | 'conversation' | 'review' | 'job';
export type ReportStatus = 'aperta' | 'in_revisione' | 'risolta' | 'respinta';

export type AppSection =
  | 'home'
  | 'compra'
  | 'vendi'
  | 'scambia'
  | 'vetrine'
  | 'cerca_lavoro'
  | 'offro_lavoro'
  | 'messaggi'
  | 'preferiti'
  | 'profilo'
  | 'dashboard'
  | 'azienda'
  | 'assistenza'
  | 'admin'
  | 'listing_detail'
  | 'storefront_detail';

export interface SocialLinks {
  website?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
}

export interface JobProfile {
  headline: string;
  bio: string;
  skills: string[];
  experience: string;
  education: string;
  certifications: string;
  languages: string;
  availability: string;
  workPreference: WorkMode;
  portfolioUrl: string;
}

export interface UserPublic {
  uid: string;
  displayName: string;
  accountType: AccountType;
  city: string;
  region?: string;
  avatarUrl?: string;
  coverUrl?: string;
  bio?: string;
  verified: boolean;
  plan: PlanTier;
  rating: number;
  reviewsCount: number;
  activeListingsCount?: number;
  storefrontViews?: number;
  storefrontContacts?: number;
  openingHours?: string;
  categories?: string[];
  socialLinks?: SocialLinks;
  jobProfile?: JobProfile;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface UserPrivate {
  uid: string;
  email: string;
  phone?: string;
  phoneVerified?: boolean;
  twoFactorEnabled?: boolean;
  savedIds?: string[];
  savedSearches?: string[];
  recentSearches?: string[];
  favoriteCategories?: string[];
  blockedUserIds?: string[];
  consentsAccepted: boolean;
  marketingOptIn?: boolean;
  currency?: CurrencyCode;
  language?: 'it' | 'en';
  resumeUrl?: string;
  suspended: boolean;
  updatedAt: string;
}

export interface Listing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerType?: AccountType;
  ownerVerified?: boolean;
  ownerRating?: number;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  price: number;
  currency?: CurrencyCode;
  negotiable?: boolean;
  condition: ItemCondition;
  city: string;
  region?: string;
  deliveryMode: DeliveryMode;
  shippingCost?: number;
  paymentMethod: PaymentMethodType;
  quantity?: number;
  tags?: string[];
  mediaUrls?: string[];
  videoUrl?: string;
  visualKey?: string;
  durationDays?: number;
  sponsored?: boolean;
  featured?: boolean;
  status: ListingStatus;
  views?: number;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface TradeListing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerVerified?: boolean;
  title: string;
  offeredItem: string;
  wantedItem: string;
  estimatedValue: number;
  cashAdjustmentAllowed?: boolean;
  acceptedCategories?: string[];
  condition: ItemCondition;
  description?: string;
  city: string;
  deliveryMode: TradeDeliveryMode;
  mediaUrls?: string[];
  visualKey?: string;
  status: TradeStatus;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface TradeProposal {
  id: string;
  tradeId: string;
  tradeTitle?: string;
  proposerId: string;
  proposerName?: string;
  receiverId: string;
  receiverName?: string;
  offeredDescription: string;
  cashDifference: number;
  message?: string;
  status: TradeProposalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  listingId: string;
  listingTitle?: string;
  buyerId: string;
  buyerName?: string;
  sellerId: string;
  sellerName?: string;
  amount: number;
  currency: CurrencyCode;
  commissionFee?: number;
  shippingAddressNote?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JobOffer {
  id: string;
  ownerId: string;
  companyName: string;
  title: string;
  sector: string;
  description: string;
  responsibilities?: string;
  requirements?: string;
  skills?: string[];
  contractType: ContractType;
  workMode: WorkMode;
  experienceLevel?: ExperienceLevel;
  salaryMin?: number;
  salaryMax?: number;
  city: string;
  schedule?: string;
  benefits?: string;
  positions?: number;
  deadline?: string;
  sponsored?: boolean;
  status: 'active' | 'closed' | 'draft';
  views?: number;
  applicationsCount?: number;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle?: string;
  companyName?: string;
  applicantId: string;
  applicantName?: string;
  employerId: string;
  coverLetter?: string;
  resumeUrl?: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames?: Record<string, string>;
  subjectTitle: string;
  subjectType: 'listing' | 'trade' | 'job' | 'storefront';
  subjectId?: string;
  lastMessage: string;
  lastSenderId?: string;
  archivedBy?: string[];
  unreadBy?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName?: string;
  text: string;
  imageUrl?: string;
  flaggedSafety?: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  reviewerId: string;
  reviewerName?: string;
  targetUserId: string;
  interactionType: InteractionType;
  interactionId: string;
  rating: number;
  reliability?: number;
  communication?: number;
  accuracy?: number;
  agreements?: number;
  comment: string;
  createdAt: string;
  isDemo?: boolean;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  type: 'abbonamento' | 'sponsorizzazione' | 'lavoro_premium' | 'ordine';
  description: string;
  amount: number;
  currency: CurrencyCode;
  method?: string;
  invoiceCode: string;
  status: 'completato' | 'rimborsato' | 'in_attesa';
  createdAt: string;
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
  details?: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLog {
  id: string;
  adminUid: string;
  adminEmail?: string;
  action: string;
  target: string;
  createdAt: string;
}

export interface PlanDefinition {
  id: PlanTier;
  name: string;
  audience: string;
  monthlyPrice: number;
  maxFeatured: number;
  maxManagers: number;
  analyticsLevel: string;
  benefits: string[];
}

export interface PlatformConfigData {
  plans: PlanDefinition[];
  commissionPercent: number;
  sponsorListingPrice: number;
  sponsorJobPrice: number;
  bannedKeywords: string[];
  heroBannerTitle: string;
  heroBannerSubtitle: string;
  categories: CategoryDef[];
}

export interface CategoryDef {
  id: string;
  name: string;
  subcategories: string[];
  visualKey: string;
  avgPrice: number;
}

export const CONDITION_LABELS: Record<ItemCondition, string> = {
  nuovo: 'Nuovo',
  come_nuovo: 'Come nuovo',
  buono: 'Buono stato',
  usato: 'Usato',
  da_riparare: 'Da riparare',
};

export const DELIVERY_LABELS: Record<DeliveryMode, string> = {
  ritiro: 'Ritiro a mano',
  spedizione: 'Spedizione',
  entrambi: 'Ritiro o spedizione',
};

export const PAYMENT_LABELS: Record<PaymentMethodType, string> = {
  online_protetto: 'Pagamento protetto',
  trattativa_privata: 'Trattativa privata',
  entrambi: 'Protetto o privato',
};

export const CONTRACT_LABELS: Record<ContractType, string> = {
  tempo_pieno: 'Tempo pieno',
  part_time: 'Part-time',
  temporaneo: 'Temporaneo',
  freelance: 'Freelance / P.IVA',
  stage: 'Stage / Tirocinio',
};

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  presenza: 'In presenza',
  ibrido: 'Ibrido',
  remoto: 'Da remoto',
};

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  privato: 'Privato',
  professionista: 'Professionista',
  azienda: 'Azienda',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  escrow_held: 'Pagamento trattenuto',
  shipped: 'Spedito',
  delivered: 'Consegnato',
  completed: 'Completato',
  disputed: 'In contestazione',
  refunded: 'Rimborsato',
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  inviata: 'Inviata',
  in_revisione: 'In revisione',
  colloquio: 'Colloquio',
  accettata: 'Accettata',
  rifiutata: 'Non selezionata',
};

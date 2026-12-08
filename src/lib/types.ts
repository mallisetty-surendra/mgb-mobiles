export type VehicleLabel = "New Launch" | "Popular" | "Limited Stock";

export interface VehicleColor {
  name: string;
  hex: string;
}

export interface VehicleVariant {
  name: string;
  fuelType?: string;
  powertrain: string;
  transmission: string;
  exShowroomPrice: number;
  priceDisplay: string;
  highlights: string;
}

export interface Vehicle {
  id: number;
  slug: string;
  name: string;
  categorySlug: string;
  tagline: string;
  startingPrice: number;
  priceDisplay: string;
  fuelTypes: string[];
  transmissions: string[];
  seatingCapacity: string;
  mileageOrRange: string;
  engineSpec: string;
  powerSpec: string;
  torqueSpec: string;
  safetyNote: string;
  primaryImage: string;
  exteriorImages: string[];
  interiorImages: string[];
  colors: VehicleColor[];
  variants: VehicleVariant[];
  safetyFeatures: string[];
  interiorFeatures: string[];
  techFeatures: string[];
  brochureUrl: string;
  labels: VehicleLabel[];
  popularityScore: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface HeroBanner {
  id: number;
  title: string;
  subtitle: string;
  vehicleName: string;
  badgeText: string;
  imageUrl: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  sortOrder: number;
  isActive: boolean;
}

export type OfferType =
  | "Year-end Offer"
  | "Festival Offer"
  | "Cash Benefit"
  | "Exchange Benefit"
  | "Corporate Benefit"
  | "Finance Offer"
  | "Limited Stock Offer";

export interface Offer {
  id: number;
  title: string;
  offerType: OfferType;
  vehicleSlug: string;
  vehicleName: string;
  imageUrl: string;
  offerAmount: string;
  description: string;
  validUntil: string;
  terms: string;
  isActive: boolean;
  createdAt: string;
}

export interface DealershipLocation {
  id: number;
  name: string;
  type: "Showroom & Service" | "Sales Showroom" | "Service Centre";
  address: string;
  city: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  businessHours: string;
  mapEmbedUrl: string;
  directionsUrl: string;
  isPrimary: boolean;
  isActive: boolean;
}

export interface Testimonial {
  id: number;
  customerName: string;
  location: string;
  vehiclePurchased: string;
  review: string;
  rating: number;
  isApproved: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface TestDriveBooking {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
  categorySlug: string;
  vehicleName: string;
  preferredShowroom: string;
  preferredDate: string;
  preferredTime: string;
  city: string;
  consent: boolean;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
  notes: string;
  createdAt: string;
}

export interface ServiceBooking {
  id: number;
  customerName: string;
  mobile: string;
  vehicleModel: string;
  registrationNumber: string;
  serviceType: string;
  preferredCentre: string;
  preferredDate: string;
  comments: string;
  status: "Pending" | "Confirmed" | "In Service" | "Completed" | "Cancelled";
  createdAt: string;
}

export type EnquiryType =
  | "General"
  | "Vehicle"
  | "Offer"
  | "Callback"
  | "Finance"
  | "Contact";

export interface Enquiry {
  id: number;
  enquiryType: EnquiryType;
  fullName: string;
  mobile: string;
  email: string;
  vehicleName: string;
  offerTitle: string;
  loanAmount: number | null;
  tenureMonths: number | null;
  downPayment: number | null;
  city: string;
  message: string;
  status: "New" | "Contacted" | "Qualified" | "Closed";
  createdAt: string;
}

export interface TeamMember {
  name: string;
  role: string;
  department: string;
  bio: string;
}

export interface GalleryItem {
  url: string;
  caption: string;
}

export interface DealershipStat {
  label: string;
  value: string;
  note: string;
}

export interface SiteSettings {
  dealershipName: string;
  tagline: string;
  primaryPhone: string;
  whatsappNumber: string;
  email: string;
  businessHours: string;
  aboutIntro: string;
  vision: string;
  mission: string;
  commitment: string;
  facilities: string[];
  team: TeamMember[];
  gallery: GalleryItem[];
  achievements: DealershipStat[];
  googleSheetsWebhookUrl?: string;
}

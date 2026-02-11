
export interface Pilgrim {
  id: string;
  rt: string; // ر.ت
  fullName: string;
  cin: string;
  passportNumber: string;
  birthDate: string;
  age: number;
  address: string;
  phone: string;
  relativeName: string;
  kinshipType: string;
  relativePhone: string;
  notes: string;
  educationLevel: string;
  paymentStatus: string;
  companionType: string;
  communicationMethod: string;
  photoBase64?: string;
  createdAt: number;
  // Housing Fields
  medinaHotel?: string;
  medinaFloor?: string;
  medinaRoom?: string;
  meccaHotel?: string;
  meccaFloor?: string;
  meccaRoom?: string;
}

export interface UserSettings {
  username: string;
  password?: string;
  language: 'ar' | 'fr' | 'en';
  theme: 'light' | 'dark';
  hijriOffset: number; // Offset in days
}

export type ViewState = 'dashboard' | 'list' | 'add' | 'edit' | 'settings' | 'view' | 'housing' | 'about';

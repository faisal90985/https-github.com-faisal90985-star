
export enum Tab {
  VillaLocator = 'villa-locator',
  Advertisements = 'advertisements',
  Management = 'management',
  Complaints = 'complaints',
  Emergency = 'emergency',
  Admin = 'admin',
}

export interface Villa {
  category: string;
  street: string;
  block: string;
  direction: string;
  number: string;
  ownerName: string;
  mapLink: string;
}

export interface Ad {
  id: string;
  title: string;
  description: string;
  phone: string;
  category: string;
  expiry: number;
  pin?: string;
  timestamp: string;
  poolTime?: string;
  poolSeats?: number;
  poolArea?: string;
  poolCharges?: number;
  poolCar?: string;
}

export interface Complaint {
  id: string;
  villa: string;
  title: string;
  description: string;
  noted: boolean;
  resolved: boolean;
  resolvedDate?: string;
  pin?: string;
  timestamp: string;
}

export interface ManagementPost {
  id: string;
  type: string;
  title: string;
  content: string;
  timestamp: string;
}

export interface EmergencyContact {
    id: string;
    type: string;
    name: string;
    phone: string;
    description: string;
    likes: number;
    dislikes: number;
    timestamp: string;
}

export interface NamazData {
    fajr: string;
    zuhar: string;
    asar: string;
    maghrib: string;
    isha: string;
    jumma: string;
    imam: string;
    moazin: string;
    khadim: string;
}

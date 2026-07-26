export type UserRole = 'donor' | 'ngo' | 'driver' | 'admin';
export type BadgeType = 'Eco Starter' | 'Green Hero' | 'Top Contributor';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  name: string;
  phone?: string;
  photoURL?: string;
  points: number;
  badges: BadgeType[];
  language: 'en' | 'local';
  createdAt: string;
}

export type DonationType = 'food' | 'clothes' | 'material';
export type DonationStatus = 'pending' | 'assigned' | 'picked_up' | 'delivered' | 'rejected';
export type PriorityLevel = 'High' | 'Medium' | 'Low';

export interface Donation {
  id: string;
  donorId: string;
  type: DonationType;
  category: string;
  items: string;
  quantity: string;
  expiryDate?: string;
  status: DonationStatus;
  priorityScore: number;
  priorityLevel: PriorityLevel;
  ngoId?: string;
  driverId?: string;
  imageURL?: string;
  qrData?: string;
  createdAt: string;
  wasteSavedKg: number;
  co2Reduction: number;
  driverLocation?: {
    lat: number;
    lng: number;
    lastUpdated: string;
  };
  eta?: string;
  subscriptionId?: string;
}

export interface EmergencyRequest {
  id: string;
  ngoId: string;
  title: string;
  description: string;
  priority: 'High' | 'Critical';
  createdAt: string;
  status: 'active' | 'resolved';
}

export interface NGOProfile {
  userId: string;
  name: string;
  address: string;
  phone: string;
  bankDetails: {
    accountNumber: string;
    ifscCode: string;
  };
  emergencyRequests?: EmergencyRequest[];
}

export interface PickupSubscription {
  id: string;
  donorId: string;
  frequency: 'weekly' | 'monthly';
  dayOfWeek: string;
  items: string;
  status: 'active' | 'paused';
  createdAt: string;
}

export interface AnalyticsData {
  totalDonations: number;
  wasteSaved: number;
  co2Reduction: number;
  activeNGOs: number;
  activeDrivers: number;
  peopleHelped: number;
}

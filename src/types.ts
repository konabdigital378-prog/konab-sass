export type Role = 'SUPER_ADMIN' | 'UNIVERSITY_ADMIN' | 'CLUB_ADMIN' | 'MEMBER';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  universityId?: number;
}

export interface University {
  id: number;
  name: string;
  slug: string;
  location: string;
  logoUrl?: string;
  subscriptionStatus: 'active' | 'suspended';
}

export interface Club {
  id: number;
  name: string;
  description: string;
  logoUrl?: string;
  universityId: number;
  adminId?: number;
}

export interface Membership {
  id: number;
  userId: number;
  clubId: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  memberNumber?: string;
  joinedAt: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  type: 'HACKATHON' | 'WORKSHOP' | 'MEETING' | 'OTHER';
  startDate: string;
  endDate: string;
  clubId: number;
}

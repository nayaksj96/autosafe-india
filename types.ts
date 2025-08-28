
export enum UserRole {
  Admin = 'Admin',
  Driver = 'Driver',
  Public = 'Public',
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  phone: string;
}

export enum IdProofType {
  Aadhaar = 'Aadhaar Card',
  VoterID = 'Voter ID Card',
  DrivingLicense = 'Driving License',
  PAN = 'PAN Card',
  Passport = 'Passport',
}

export enum VehicleType {
    Auto = 'Auto',
    Taxi = 'Taxi',
    ERickshaw = 'E-Rickshaw',
}

export enum LicenseType {
    LMV = 'LMV',
    Commercial = 'Commercial',
}

export interface Driver extends User {
  role: UserRole.Driver;
  fatherName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  photographUrl: string; // URL to uploaded photo
  
  permanentAddress: string;
  currentAddress: string;
  pincode: string;
  city: string;
  state: string;

  idProof: {
    type: IdProofType;
    number: string;
    nameOnId: string;
    fileUrl: string;
  };

  drivingLicense: {
    number: string;
    type: LicenseType;
    issuingAuthority: string;
    issueDate: string;
    expiryDate: string;
    fileUrl: string;
  };
  
  vehicle: {
    type: VehicleType;
    registrationNumber: string;
    makeAndModel: string;
    color: string;
    rcUrl: string;
    pucUrl: string;
    insuranceUrl: string;
  };

  policeVerificationUrl: string;
  badgeNumber: string;
  
  emergencyContact: {
    name: string;
    number: string;
  };
  
  bloodGroup?: string;
  languages: string[];
  
  qrCodeUrl: string;
  isVerified: boolean;
}

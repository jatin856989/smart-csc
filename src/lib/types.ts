export type CardCategory = "farmer" | "pan" | "aadhaar" | "voter" | "eshram";

export interface LandRecord {
  id: string;
  state: string;
  district: string;
  subDist: string;
  village: string;
  khata: string; // S.No / Khata
  khasra: string; // S/S / Khasra
  area: string;
}

export type FarmerTemplateId = "agristack" | "merakisan";

export interface FarmerCardData {
  template: FarmerTemplateId;
  farmerId: string;
  nameEng: string;
  nameHin: string;
  relationType: "S/O" | "W/O" | "D/O" | "C/O";
  relativeName: string;
  dob: string;
  gender: "Male" | "Female" | "Other";
  caste: string;
  areaType: "Rural" | "Urban";
  mobile: string;
  aadhaar: string;
  maskAadhaar: boolean;
  address: string;
  stateName: string;
  approvalDate: string;
  downloadDate: string;
  photoDataUrl: string | null;
  landRecords: LandRecord[];
}

export interface PanCardData {
  cardType: "NSDL" | "UTIITSL";
  panNumber: string;
  name: string;
  fatherName: string;
  dob: string;
  gender: "Male" | "Female" | "Transgender";
  photoDataUrl: string | null;
  signatureDataUrl: string | null;
}

export interface AadhaarCardData {
  aadhaarNumber: string;
  maskAadhaar: boolean;
  nameEng: string;
  nameLocal: string;
  dob: string;
  gender: "Male" | "Female" | "Transgender";
  relationPrefix: "S/O" | "W/O" | "D/O" | "C/O";
  fatherNameEng: string;
  fatherNameLocal: string;
  addressEng: string;
  addressLocal: string;
  vid: string;
  issueDate: string;
  photoDataUrl: string | null;
}

export interface VoterCardData {
  epicNumber: string;
  nameEng: string;
  nameLocal: string;
  relationType: "Father's Name" | "Husband's Name" | "Mother's Name";
  relationNameEng: string;
  relationNameLocal: string;
  gender: "Male" | "Female" | "Other";
  dob: string;
  addressEng: string;
  addressLocal: string;
  assemblyEng: string;
  assemblyLocal: string;
  partNo: string;
  downloadDate: string;
  photoDataUrl: string | null;
}

export interface EshramCardData {
  uanNumber: string;
  name: string;
  fatherName: string;
  dob: string;
  gender: "Male" | "Female" | "Other";
  bloodGroup: string;
  occupation: string;
  currentAddress: string;
  emergencyContact: string;
  photoDataUrl: string | null;
}

export interface SavedCardRecord {
  id: string;
  category: CardCategory;
  title: string;
  subtitle: string;
  identifier: string;
  createdAt: string;
  updatedAt: string;
  data: FarmerCardData | PanCardData | AadhaarCardData | VoterCardData | EshramCardData;
}

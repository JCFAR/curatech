export type Plan = 'free' | 'professional' | 'team';
export type Role = 'member' | 'admin';

export interface User {
  id: string;
  name: string;
  plan: Plan;
  role: Role;
  teamId?: string;
}

export interface WoundClassification {
  classification_type: 'General' | 'Úlcera del Pie Diabético' | 'Úlcera Venosa' | 'No Clasificable';
  grade: string;
  description: string;
}

export interface AnalysisResult {
  summary: string;
  tissue: string;
  edges: string;
  periwound: string;
  action_plan: {
    cleaning: string;
    dressing: string;
    frequency: string;
  };
  warning: string;
  granulation_tissue_percentage?: number;
  wound_area_cm2?: number;
  wound_classification: WoundClassification;
}

export interface FollowUpAnalysisResult {
    progress_status: 'Improving' | 'Stagnant' | 'Worsening';
    progress_summary: string;
    updated_plan: {
        cleaning: string;
        dressing: string;
        frequency: string;
    },
    warning: string;
    granulation_tissue_percentage?: number;
    wound_area_cm2?: number;
    wound_classification: WoundClassification;
}

export interface CurationRecord {
  id: string;
  date: string;
  photoURL: string;
  storagePath: string; // Added to reference the file in the bucket
  analysis?: AnalysisResult | FollowUpAnalysisResult;
  isFollowUp: boolean;
  clinicalNote?: string;
  audioURL?: string;
}

export interface Wound {
  id: string;
  name: string;
  startDate: string;
  records: CurationRecord[];
}

export interface ConsultationSummary {
  id: string;
  date: string;
  summary: string;
  audioURL?: string;
}

export interface Medication {
    id: string;
    name: string;
    dose: string;
    frequency: string;
}

export interface Patient {
  id: string;
  name: string;
  wounds: Wound[];
  medications: Medication[];
  userName: string;
  teamId?: string;
  consultationSummaries?: ConsultationSummary[];
  registrationDate: string; 
  dateOfBirth: string; 
  primaryDiagnosis: string;
  allergies: string;
  consentSignature?: string;
}

export interface MedicationInfoDetail {
    id: string;
    name: string;
    presentation: string;
    compatibleSolvents: string;
    reconstitution: string;
    dilution: string;
    administration:string;
    stability: string;
    photosensitivity: string;
}

export type ShiftType = 'diurno' | 'cuarto' | 'tercer' | null;

export interface ShiftDay {
    type: 'D' | 'N' | 'F' | 'E'; // Day, Night, Free, Extra
}

// Key is YYYY-MM-DD
export type ExtraShifts = { [key: string]: boolean };

export interface ShiftCalendarConfig {
    shiftType: ShiftType;
    referenceDate: string; // YYYY-MM-DD
    extraShifts: ExtraShifts;
}


export enum Screen {
  LOGIN,
  PATIENT_LIST,
  PATIENT_DETAIL,
  WOUND_DETAIL,
  ADD_EVALUATION,
  SELECT_MATERIALS,
  ADD_NOTE,
  DASHBOARD,
}
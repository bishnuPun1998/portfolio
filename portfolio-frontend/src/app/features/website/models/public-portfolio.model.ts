/** Shapes returned by GET /api/public/:username (internal fields are already stripped). */

export interface PublicOwner {
  name: string;
  username: string;
}

export interface PublicProfile {
  name: string;
  title: string;
  tagline: string;
  about: string;
  email: string;
  phone: string;
  location: string;
  profileImage: any;
  resumeUrl: string;
  resume: any;
  socialLinks: {
    github?: string;
    linkedin?: string;
    portfolio?: string;
    twitter?: string;
  };
}

export interface PublicSettings {
  general?: {
    websiteName?: string;
    websiteTitle?: string;
    description?: string;
    contactEmail?: string;
    contactPhone?: string;
  };
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    faviconUrl?: string;
  };
  appearance?: {
    theme?: 'light' | 'dark' | 'system';
  };
}

export interface PublicEducation {
  _id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  grade: string;
  description: string;
  achievements: string[];
  institutionWebsite: string;
}

export interface PublicExperience {
  _id: string;
  company: string;
  position: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
  companyWebsite: string;
}

export type ProjectStatus = 'Planned' | 'In Progress' | 'Completed' | 'On Hold';

export interface PublicProject {
  _id: string;
  title: string;
  slug: string;
  description: string;
  fullDescription: string;
  category: string;
  technologies: string[];
  features: string[];
  liveUrl: string;
  githubUrl: string;
  thumbnail: string | null;
  gallery: string[];
  startDate: string;
  completionDate: string | null;
  status: ProjectStatus;
  isFeatured: boolean;
}

export type SkillProficiency = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface PublicSkill {
  _id: string;
  name: string;
  category: string;
  proficiency: SkillProficiency;
  yearsOfExperience: number;
  description: string;
  icon: string;
  isFeatured: boolean;
}

export interface PublicCertificate {
  _id: string;
  title: string;
  issuer: string;
  credentialId: string;
  credentialUrl: string;
  issueDate: string;
  expiryDate: string | null;
  doesNotExpire: boolean;
  description: string;
  skills: string[];
  certificateImage: string | null;
}

export interface PublicPortfolio {
  owner: PublicOwner;
  profile: PublicProfile | null;
  settings: PublicSettings | null;
  education: PublicEducation[];
  experience: PublicExperience[];
  projects: PublicProject[];
  skills: PublicSkill[];
  certificates: PublicCertificate[];
}

export interface PublicPortfolioResponse {
  success: boolean;
  message?: string;
  data: PublicPortfolio;
}

/** One link in the website header. */
export interface NavLink {
  id: string;
  label: string;
}

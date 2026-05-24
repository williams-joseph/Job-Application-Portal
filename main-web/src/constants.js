export const C = {
  primary: "#ad4f2e", // CCJ brown-red (header)
  green: "#008244", // ECOWAS green
  gold: "#e4ca00", // ECOWAS gold
  teal: "#5ea3b3",
  darkTeal: "#335d68",
  burgundy: "#8e1d36",
  navy: "#004c71",
  orange: "#f07e26",
  light: "#fdf6f3", // warm off-white background
  border: "#e0d5d0",
  text: "#1a1a1a",
  muted: "#7a6a65",
};

export const API_BASE = `http://${window.location.hostname}:5001`;

export const DRAFT_KEY = "ccj_application_draft";

export const ECOWAS_INSTITUTIONS = [
  "ECOWAS Commission",
  "ECOWAS Parliament",
  "ECOWAS Bank for Investment and Development (EBID)",
  "ECOWAS Community Court of Justice (CCJ)",
  "Other ECOWAS Institution",
];

export const proficiencyLevels = [
  "",
  "Basic",
  "Intermediate",
  "Proficient",
  "Native/Fluent",
];
export const LANGUAGES = ["English", "French", "Portuguese"];

export const steps = [
  { id: 1, label: "Position" },
  { id: 2, label: "Personal" },
  { id: 3, label: "Languages" },
  { id: 4, label: "Education" },
  { id: 5, label: "Experience" },
  { id: 6, label: "References" },
  { id: 7, label: "Documents" },
  { id: 8, label: "Review" },
];

export const EMPTY_FORM = {
  positions: [],
  ecowasType: "",
  ecowasInstitution: "",
  firstName: "",
  secondName: "",
  familyName: "",
  gender: "",
  dob: "",
  maritalStatus: "",
  nationality: "",
  address: "",
  city: "",
  email: "",
  countryOfResidence: "",
  mobile: "",
  languages: LANGUAGES.map((lang) => ({
    lang,
    spoken: "",
    read: "",
    written: "",
    understanding: "",
  })),
  education: [{ level: "", year: "", field: "", institution: "" }],
  qualifications: [{ title: "", centre: "", year: "" }],
  experience: [
    { startDate: "", endDate: "", type: "", employer: "", duties: "" },
  ],
  references: [{ name: "", jobTitle: "", business: "", email: "", mobile: "" }],
  coverLetter: "",
  coverLetterMode: "upload",
  coverLetterFile: null,
  nationalityProofFile: null,
  cvFile: null,
};

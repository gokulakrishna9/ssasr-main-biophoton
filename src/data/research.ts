import type { GalleryItem } from "./types";

export const researchProjectsIntro =
  "The first major task SSASR has undertaken is to initiate research in \u201cUltra-weak Photon Emissions\u201d (UPE) which has relevance to healthcare related research and potential for understanding the human life as a system.";

export const researchProjectsListIntro =
  "The two projects that have been approved and supported currently are:";

export const researchProjects: { title: string; description: string }[] = [
  {
    title: "The study of plants behaviour using Ultra-weak Photon Emissions.",
    description:
      "The aim of the first project is to study how plants behave to different stimuli. A detailed study and analysis of UPE patterns given out by a plant or plants subjected to a variety of stimuli is at the heart of this project.",
  },
  {
    title: "Building a \u201cThought-to-Speech\u201d system using Ultra-weak Photon Emissions.",
    description:
      "The ultimate goal of the second project is to build a communication system for Completely-Locked-In-State (CLIS) patients as well as people in coma. This is on the lines of Brain Computer Interface (BCI) systems but uses UPE signals instead of electrical signals.",
  },
];

export const currentResearchIntro =
  "The Society has established a Ultraweak (Bio)Photon Emission (UPE) research at Sathya Sai Grama, Muddenahalli, Chikkaballapura Dist. Karnataka ( 35 km form Bengaluru International Airport) and has initiated research in the following areas.";

export const currentResearchAreas: string[] = [
  "Study of Biotic and Abiotic Stress Signatures in Ultraweak Photon Emission from plants.",
  "Drought, Heat and Flooding Stresses.",
  "Mechanical Injury \u2013 Wounding, cutting and crushing.",
  "Photon Induced Delayed Luminescence (DL).",
];

export const currentResearchAreasNote = "In particular, the areas above are currently being studied on the following plants.";

export const studiedSpecies: string[] = [
  "marigold",
  "tomato",
  "green pepper",
  "ajwain",
  "sunflower (whole) plants",
];

export const facilitiesIntro = "The facility at SSASR Biophoton Research Lab at Sathya Sai Grama.";

export const facilities: { title: string; description: string }[] = [
  {
    title: "Photon Counting System",
    description:
      "Includes a PMT ( 9558QB; Electronic Tube Enterprises Ltd, Ruislip, UK), the core component of the detection system. The cathode end (52 mm diameter) PMT, with sensitivity at 160-870 nm (and maximum response at 420 nm) functions at 1200 V provided by HV2000 amplifier. The PMT is cooled to -28\u00b0C with liquid cooled thermoelectric housing (LCT50) in order to reduce the dark count (PMT noise) to 16 counts per second. The photon emission signal is processed by the photon counting unit (MCS-CT3) connected PMT via an amplifier-discriminator (AD8, both from ETL ), and fed to the desk top computer through USB port. MCS-CT8 comes with a Windows application software allows the computer to operate the counting process.",
  },
  {
    title: "Filter System",
    description:
      "For making spectral measurements. It has a filter wheel with 12 openings of 52 mm (2\u201d) diameter for cut-on absorption filters ( Schott) and is used for the spectral analysis of a specimen\u2019s photon emission. Two light tight shutters are placed between the plant and the photomultiplier: shutter (a) between the darkbox and the filter wheel, and shutter (b) between the filter and the opening of the photomultiplier tube. Filter (a) protects the cut-on filters from being excited when the door of the measurement chamber was open. Shutter (b) protects the cathode of the photomultiplier tube form unwanted light. When the photon emission of a plant is measured, both shutters are open. Both shutters are closed for measuring the background noise of the photomultiplier. By only opening shutter (b), the spontaneous photon emission (phosphorescence) from the cut-on absorption filters is measured. Opening and closing of the shutters as well as the functioning of the filter wheel and the recording times were done by custom developed VB software",
  },
  {
    title: "Dark Box",
    description:
      "For placing the plant sample for measurements and it isolates the plant from external ambient light.",
  },
  {
    title: "Excitation box",
    description: "To bring the plant sample to a predefined state.",
  },
  {
    title: "Desktop computer",
    description:
      "For controlling the operation of the Photon-Counting-System and for recording and storing the data.",
  },
  {
    title: "Dark room",
    description:
      "In which the entire equipment is placed to isolate it form the external ambient light.",
  },
  {
    title: "Polyhouse",
    description: "For growing the plants required for experiments.",
  },
];

export const facilityImages: GalleryItem[] = [
  {
    src: "/assets/images/Figure-1.png",
    caption: "Figure 1. Schematic diagram of the UPE measurement system at SSASR lab.",
    alt: "Schematic diagram of the UPE measurement system at SSASR lab",
  },
  {
    src: "/assets/images/1.png",
    caption: "UPE measurement system at SSASR lab",
    alt: "UPE measurement system at the SSASR Biophoton Research Lab",
  },
];

export const futurePlans: { title: string; items: string[] }[] = [
  {
    title: "A full-fledged lab for plant-UPE research with",
    items: [
      "A high-performance cryogenic full-frame CCD camera designed for scientific purposes will provide two-dimensional in-vivo 2-D imaging of spontaneous UPE",
      "An advanced Filter System with bandpass filters.",
    ],
  },
];

export const futurePlansNote =
  "These are some of the immediate additions needed for the plant research lab.";

export const humanUpeFacility = {
  title: "Human-UPE Research Facility.",
  description:
    "A fully automated human body UPE measurement with multimode measurement equipment and a building for this facility.",
  image: {
    src: "/assets/images/Human-UPE-Research-Facility..png",
    caption: "Human-UPE Research Facility",
    alt: "Concept of the Human-UPE Research Facility",
  } as GalleryItem,
};

export const proposedUpeCenter = {
  title: "Proposed SSASR-UPE Center.",
  image: {
    src: "/assets/images/Proposed-SSASR-UPE-Center.png",
    caption: "Proposed SSASR-UPE Center",
    alt: "Concept of the proposed SSASR-UPE Center",
  } as GalleryItem,
};

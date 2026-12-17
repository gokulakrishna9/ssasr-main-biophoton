import type { Publication } from "./types";

const publications: Publication[] = [
  {
    id: "chandra-2025-arabidopsis",
    type: "journal-article",
    title: "Ultra-weak photon emission as a physiological indicator of stress: A study of mechanical injury response in Arabidopsis using bandpass filters",
    authors: "Chandra, A., Raghavan, R., Gouripeddi, P., & Prasad, A.",
    year: 2025,
    journal: "Theoretical and Experimental Plant Physiology",
    volume: "37",
    issue: "1",
    pages: "45",
    doi: "10.1007/s40626-025-00391-2",
    abstract: "This study investigated the spectral ultra-weak photon emission (UPE) response following mechanical injury in Arabidopsis thaliana. Using PMT-based photon detection and bandpass optical filters, the research characterised spectral UPE changes following mechanical injury. The work was carried out at the SSASR Biophoton Research Lab and financially supported by SSASR.",
    graphicalAbstract: {
      src: "/ssasr-images/graphical abstract.png",
      alt: "Graphical abstract of the 2025 Chandra et al. UPE/Arabidopsis study",
      copyrightCleared: true
    },
    leafUpeImage: {
      src: "/ssasr-images/2603/5 leaf.jpg",
      alt: "Three-panel UPE imaging of a leaf: white-light reference (A), low-emission UPE map before injury (B), elevated UPE map after mechanical injury (C)",
      copyrightCleared: false,
      copyrightNote: "Verify source and rights before displaying on website."
    }
  },
  {
    id: "hr-naidu-tts-patent",
    type: "patent",
    title: "Thought-to-Speech Communication System Using Ultra-Weak Photon Emission",
    authors: "Naidu, D. H. R.",
    year: 2023,
    abstract: "A system for enabling communication for locked-in patients by detecting and interpreting ultra-weak photon emission from the human brain. Filed and granted as a US patent. Principal Investigator: Prof. D. Hanumanth Rao Naidu, SSASR.",
    patentOffice: "USPTO",
    country: "United States",
    verificationNote: "Exact patent number and grant date to be confirmed with SSASR before publication."
  }
];

export default publications;

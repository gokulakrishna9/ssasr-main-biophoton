import type { Facility } from "./types";

const facilities: Facility[] = [
  {
    id: "bpe-lab",
    name: "BPE Lab — Biophoton Electrophysiology Laboratory",
    shortName: "UPE Facility",
    description: "SSASR's flagship research facility for ultra-weak photon emission (UPE) measurement. The BPE Lab houses custom-built dark boxes engineered to reach cryogenic temperatures (-23.5°C) to eliminate thermal noise, enabling detection of extremely weak biological photon signals. Operational since January 2018, the facility was built in-house for ₹30,000 — against an external quote of 100,000 Euros.",
    operationalSince: "January 2018",
    equipment: [
      "52mm Photomultiplier Tubes (PMTs) for high-sensitivity photon detection",
      "Custom-built dark boxes (temperature: -23.5°C) to eliminate thermal noise",
      "Cryogenic full-frame CCD cameras for 2D in-vivo biophoton imaging",
      "Bandpass optical filters for spectral UPE characterisation",
      "Polyhouse facility for standardised cultivation of experimental plant models (Arabidopsis thaliana)"
    ],
    images: [
      {
        src: "/ssasr-images/IMAGES/Dr Pavel_GVP sir 30.3.26.jpeg",
        alt: "Prof. G. V. Prabhakara Rao and Prof. Pavel Pospíšil standing beside the SSASR Dark Chamber instrument in the BPE Lab, 30 March 2026",
        copyrightCleared: true,
        identificationNote: "Right: Prof. G. V. Prabhakara Rao (Chairman, SSASR). Left: Prof. Pavel Pospíšil (Palacký University). Confirm before publication."
      },
      {
        src: "/ssasr-images/IMAGES/WhatsApp Image 2025-02-15 at 17.14.44_fed860de.jpg",
        alt: "Researchers examining the SSASR Dark Chamber instrument in the BPE Lab at Sathya Sai Grama, Muddenahalli, 15 February 2025",
        copyrightCleared: true,
        identificationNote: "Individuals not yet identified by name. Confirm before publication."
      }
    ]
  },
  {
    id: "imaging-facility",
    name: "Imaging Facility",
    shortName: "Imaging",
    description: "Advanced optical imaging capabilities including access to scientific sCMOS camera systems for high-resolution biological imaging. SSASR researchers have trained on the Oxford Instruments Andor BC43 sCMOS camera system at Palacký University Olomouc as part of the international collaboration.",
    equipment: [
      "Oxford Instruments Andor BC43 sCMOS camera system (accessed via Palacký University collaboration)",
      "CCD-based imaging systems",
      "Optical imaging pipeline for biological specimens"
    ],
    images: [
      {
        src: "/ssasr-images/IMAGES/Image 2026-08-27 at 9.46.25 PM.jpeg",
        alt: "SSASR researcher operating the Oxford Instruments Andor BC43 sCMOS imaging system at Palacký University Olomouc, with Arabidopsis plants on the bench, August 2026",
        copyrightCleared: true,
        identificationNote: "Researcher likely Anil Chandra G. V. Confirm before publication."
      }
    ]
  },
  {
    id: "spectroscopy-facility",
    name: "Spectroscopy Facility",
    shortName: "Spectroscopy",
    description: "Spectral characterisation capabilities for ultra-weak photon emission research, including bandpass optical filter arrays for wavelength-resolved UPE measurement across biological samples.",
    equipment: [
      "Bandpass optical filter sets for spectral UPE analysis",
      "Spectral data acquisition and analysis systems",
      "Integration with PMT-based photon counting"
    ],
    images: []
  },
  {
    id: "molecular-biology-facility",
    name: "Molecular Biology Facility",
    shortName: "Molecular Biology",
    description: "Molecular biology capabilities supporting biological validation of UPE findings, including cell culture infrastructure and biochemical analysis equipment.",
    equipment: [
      "Merci Class II biosafety cabinet for cell culture work",
      "Olympus CKX53 inverted microscope for cell observation",
      "Standard molecular biology instrumentation"
    ],
    images: [
      {
        src: "/ssasr-images/IMAGES/WhatsAp Image 2026-06-29 at 9.55.28 PM.jpeg",
        alt: "SSASR researcher working in the green-lit UPE measurement laboratory at Palacký University, preparing plant specimens, June 2026",
        copyrightCleared: true,
        identificationNote: "Researcher likely Anil Chandra G. V. Confirm before publication."
      }
    ]
  },
  {
    id: "computational-facility",
    name: "Computational Research",
    shortName: "Computational",
    description: "Computational infrastructure supporting signal analysis, algorithm development, and data processing for SSASR's biophotonics and UPE research programmes.",
    equipment: [
      "Data acquisition workstations",
      "Signal processing software",
      "Computational analysis tools for spectral and temporal UPE data"
    ],
    images: []
  }
];

export default facilities;

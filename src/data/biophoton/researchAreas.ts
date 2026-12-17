import type { ResearchArea } from "./types";

const researchAreas: ResearchArea[] = [
  {
    id: "biophotonics",
    title: "Biophotonics",
    description: "Investigation of light-matter interactions in biological systems. SSASR researches the emission, detection, and characterisation of ultra-weak photon signals from living organisms using high-sensitivity photomultiplier tubes, CCD cameras, and spectral filters.",
    image: {
      src: "/ssasr-images/IMAGES/ChatGPT Image Mar 26, 2026, 09_08_37 AM.png",
      alt: "AI-generated infographic explaining Ultraweak Photon Emission (UPE) — definition, origins from reactive oxygen species, biomedical implications, and emerging applications",
      copyrightCleared: true,
      assetType: "ai-generated"
    }
  },
  {
    id: "upe",
    title: "Ultra-Weak Photon Emission (UPE)",
    description: "Ultra-Weak Photon Emission (UPE), also known as biophoton emission, refers to the spontaneous emission of extremely low-intensity light (<1000 photons/sec/cm²) from living organisms, primarily driven by oxidative metabolism and reactive oxygen species (ROS). SSASR investigates UPE as a potential non-invasive optical indicator of cellular stress, metabolic state, and physiological changes.",
    image: {
      src: "/ssasr-images/2603/ChatGPT Image Mar 26, 2026, 09_04_03 AM.png",
      alt: "AI-generated composite showing SSASR research themes: CCD camera imaging, AI signal processing, human biophotonics (oxidative stress/ROS), plant stress UPE measurement, and quantum biology",
      copyrightCleared: true,
      assetType: "ai-generated"
    }
  },
  {
    id: "plant-science",
    title: "Plant Science & Optical Phenotyping",
    description: "SSASR investigates ultra-weak photon emission in plant systems — particularly stress responses in model organisms such as Arabidopsis thaliana. The 2025 publication demonstrated measurable spectral UPE changes following mechanical injury, providing a foundation for future non-invasive plant stress monitoring and optical phenotyping approaches.",
    image: {
      src: "/ssasr-images/2603/5 leaf.jpg",
      alt: "Three-panel UPE imaging of a leaf: white-light reference photo (A), low-emission UPE false-colour map before injury (B, 8–38 cps), elevated UPE map after mechanical injury (C, up to 1617 cps)",
      copyrightCleared: false,
      assetType: "scientific-figure",
      copyrightNote: "Verify source and rights before displaying."
    }
  },
  {
    id: "biomedical-research",
    title: "Biomedical Research",
    description: "SSASR investigates potential biomedical applications of biophotonics and UPE, including the Thought-to-Speech communication system for locked-in patients (US patent). The organisation also explores connections between optical biological signals and health-related research, in collaboration with the broader SSSUHE and SMSIMSR research ecosystem.",
    image: null
  },
  {
    id: "computational-science",
    title: "Computational Science & AI",
    description: "Computational approaches are central to SSASR's signal analysis capabilities. Research directions include machine learning for spectral UPE classification, temporal signal analysis, and AI-assisted biological state prediction. Prof. D. Hanumanth Rao Naidu's background in Bayesian frameworks and speech enhancement provides a foundation for computational methods in biophotonics.",
    image: null
  },
  {
    id: "technology-development",
    title: "Technology Development",
    description: "SSASR translates fundamental scientific observations into practical measurement technologies. The BPE Lab was designed and fabricated in-house for ₹30,000, against an external quote of 100,000 Euros. Current development directions include multispectral UPE imaging, EM-CCD upgrades, standardised measurement protocols, and the integration of optical detection with molecular validation.",
    image: null
  }
];

export default researchAreas;

import type { Researcher } from "./types";

const researchers: Researcher[] = [
  {
    id: "gvp-rao",
    name: "Prof. G. V. Prabhakara Rao",
    role: "Chairman",
    affiliation: "Sai Society for Advanced Scientific Research (SSASR)",
    category: "ssasr-leadership",
    bio: "Prof. G. V. Prabhakara Rao provides institutional leadership for SSASR. His academic background spans computer science, distributed computing (Hadoop scheduling), and speech/signal processing. He holds a PhD from IIT Madras and led the 2026 Palacký University Olomouc collaboration.",
    photo: "/ssasr-images/IMAGES/Dr Pavel_GVP sir 30.3.26.jpeg",
    identificationNote: "Photo shows Prof. Rao (right) with Prof. Pospíšil (left) at the SSASR Dark Chamber. Confirm identification before publication."
  },
  {
    id: "hr-naidu",
    name: "Prof. D. Hanumanth Rao Naidu",
    role: "Secretary & Research Scientist",
    affiliation: "SSASR; Registrar (Admin) and Professor, Sri Sathya Sai University for Human Excellence (SSSUHE)",
    category: "ssasr-leadership",
    bio: "Prof. D. Hanumanth Rao Naidu holds a PhD in Computer Science specialising in context-based speech enhancement from Sri Sathya Sai Institute of Higher Learning. He is the Principal Investigator for the Thought-to-Speech biophotonics communication system project (US patent granted) and serves as doctoral research guide in biophotonics at SSSUHE."
  },
  {
    id: "prabhakar-gouripeddi",
    name: "Dr. Prabhakar Gouripeddi",
    role: "Research Scientist",
    affiliation: "Sai Society for Advanced Scientific Research (SSASR)",
    category: "ssasr-scientific-team",
    bio: "Dr. Prabhakar Gouripeddi has a background from IIT Madras and specialises in biophotonics, ultra-weak photon emission, plant stress physiology, and experimental biophysics. He is a co-author of the 2025 UPE/Arabidopsis publication in Theoretical and Experimental Plant Physiology."
  },
  {
    id: "anil-chandra",
    name: "Anil Chandra G. V.",
    role: "Doctoral Research Scholar",
    affiliation: "Sai Society for Advanced Scientific Research (SSASR)",
    category: "ssasr-scientific-team",
    bio: "Anil Chandra G. V. (registered as G Venkata Sai Anil Chandra) is an active biophysics researcher whose work focuses on ultra-weak photon emission (UPE), biophotonics, plant stress, photon detection, spectral analysis, and optical imaging. He is lead/co-author of the 2025 UPE publication and conducted a research visit to Palacký University Olomouc (June–August 2026).",
    photo: "/ssasr-images/IMAGES/Image 2026-06-29 at 11.54.54 PM.jpeg",
    identificationNote: "Photo shows researcher at Palacký University Faculty of Science building. Confirm identification before publication."
  },
  {
    id: "ramya-raghavan",
    name: "Dr. Ramya Raghavan",
    role: "Assistant Professor, Life Sciences",
    affiliation: "Sri Sathya Sai University for Human Excellence (SSSUHE)",
    category: "academic-collaborator",
    bio: "Dr. Ramya Raghavan's research focuses on epigenetics, developmental programming (DOHaD), transcriptomics, neural marker expression, cancer exposomics, and nanoparticle-based therapies. She is a co-author of the 2025 SSASR UPE publication.",
    orcid: "0000-0002-9953-543X",
    email: "ramya.r@sssuhe.ac.in"
  },
  {
    id: "sai-yashas",
    name: "Sai Yashas N. V.",
    role: "PhD Research Scholar (PHDLSE2503)",
    affiliation: "Sri Sathya Sai University for Human Excellence (SSSUHE)",
    category: "research-scholar",
    bio: "Sai Yashas N. V. is a PhD research scholar working in biophotonics and ultra-weak photon emission under the supervision of Prof. D. Hanumanth Rao Naidu. He is also involved in biomedical research initiatives including a retrospective study on thyroid dysfunction in Type 2 Diabetes Mellitus through SMSIMSR."
  },
  {
    id: "nagashri",
    name: "Nagashri Nanjundeshwara",
    role: "Research Scholar, Life Sciences",
    affiliation: "Sri Sathya Sai University for Human Excellence (SSSUHE), Kalaburagi",
    category: "research-scholar",
    bio: "Nagashri Nanjundeshwara's research interests span biophotonics, plant stress physiology, regenerative medicine, and congenital heart disease. She explores biophotonic fields as a non-invasive tool for whole-plant perception and long-distance cellular communication.",
    orcid: "0009-0005-3761-8335",
    verificationNote: "ORCID 0009-0005-3761-8335 is also listed for Archana Lakshmaiah. Confirm the correct ORCID for each researcher with SSASR before publication."
  },
  {
    id: "archana-lakshmaiah",
    name: "Archana Lakshmaiah",
    role: "Researcher",
    affiliation: "Sri Sathya Sai University for Human Excellence (SSSUHE)",
    category: "research-scholar",
    bio: "Archana Lakshmaiah specialises in plant physiology, biotechnology, and molecular biology, with research interests in ultra-weak photon emission and AI applications in oncology.",
    orcid: "0009-0005-3761-8335",
    verificationNote: "ORCID 0009-0005-3761-8335 is also listed for Nagashri Nanjundeshwara. Confirm the correct ORCID for each researcher with SSASR before publication."
  },
  {
    id: "ankush-prasad",
    name: "Prof. Ankush Prasad",
    role: "Associate Professor, Department of Biophysics",
    affiliation: "Faculty of Science, Palacký University Olomouc, Czech Republic",
    category: "international-collaborator",
    bio: "Prof. Ankush Prasad has 14+ years of biophotonics research experience and 52+ peer-reviewed publications. He is a PhD advisor for SSSUHE scholars and helped establish the SSASR Biophoton Research Facility in 2014. His research focuses on oxidative signalling, lipid and protein modification, biosensing, skin biology, inflammation, and diagnostic imaging.",
    photo: "/ssasr-images/IMAGES/3.png",
    verificationNote: "Photo is a printed profile card. Confirm identification before publication."
  },
  {
    id: "pavel-pospisil",
    name: "Prof. Pavel Pospíšil",
    role: "Professor, Department of Biophysics",
    affiliation: "Palacký University Olomouc, Czech Republic",
    category: "international-collaborator",
    bio: "Prof. Pavel Pospíšil's research centres on reactive oxygen species (ROS), oxidative stress, and free radical biology, particularly in photosystem II and cellular systems. He has contributed extensively to understanding oxidative signalling, lipid peroxidation, and protein modifications in both plant and human cells, with publications spanning biophysics, photobiology, and molecular biology.",
    photo: "/ssasr-images/IMAGES/2.png",
    verificationNote: "Photo is a printed profile card. Confirm identification before publication."
  },
  {
    id: "roeland-van-wijk",
    name: "Roeland van Wijk",
    role: "Researcher",
    affiliation: "Meluna Research, Netherlands",
    category: "international-collaborator",
    bio: "Roeland van Wijk is a long-standing expert in ultra-weak photon emission and biophoton research. The SSASR team visited his laboratory in the Netherlands to learn facility setup when establishing the SSASR BPE Lab. He is acknowledged in the 2025 Arabidopsis publication."
  }
];

export default researchers;

import type { GalleryItem } from "./types";

export interface LabVisit {
  location: string;
  date: string;
  purpose: string;
  photos: GalleryItem[];
}

export interface LabSetupItem {
  title: string;
  description: string;
  photos: GalleryItem[];
}

export interface BiophotonLab {
  visits: LabVisit[];
  setupItems: LabSetupItem[];
}

export interface PhotoPage {
  paragraphs: string[];
  photo: GalleryItem;
}

export const biophotonLab: BiophotonLab = {
  visits: [
    {
      location: "Meluna Research, The Netherlands, headed by Prof. Roeland Van Wijk",
      date: "Nov 1-10, 2014",
      purpose:
        "Discussions with Prof. Roeland Van Wijk, Dr. Eduard van Wijk and their team on Biophoton research with special reference to equipment and lab setup for human emission measurements; visit to their labs; hands-on experience with some simple experiments. Jan 2015: NDA signed with Meluna Research for assistance in setting up the lab.",
      photos: [
        {
          src: "/assets/images/5.png",
          caption:
            "Visit to Meluna Research, The Netherlands (L to R: Dr. Prabhakar Rao, Dr. Sriram Srinivasan, Dr. David Cornsweet, Dr. Hanumanth, Dr. Roeland van Wijk, Dr. Eduard van Wijk)",
          alt: "Members of SSASR with Dr. Roeland van Wijk and Dr. Eduard van Wijk during the visit to Meluna Research, The Netherlands",
        },
      ],
    },
    {
      location: "Kobayashi lab, Tohoku Institute of Technology, Sendai, Japan",
      date: "Dec 7 - 15, 2014",
      purpose:
        "Visit to the lab; detailed discussions on the equipment built by Prof. Kobayashi; discussion sessions with Prof. Kobayashi and Dr. Ankush Prasad; hands-on experiments in the lab.",
      photos: [
        {
          src: "/assets/images/6.png",
          caption:
            "Visit to Tohoku Institute of Technology, Sendai, Japan. (L to R: Dr. Prabhakar Rao, Dr. Ankush Prasad and Dr. Hanumanth)",
          alt: "Dr. Prabhakar Rao, Dr. Ankush Prasad and Dr. Hanumanth at Tohoku Institute of Technology, Sendai, Japan",
        },
      ],
    },
  ],
  setupItems: [
    {
      title: "BPE Equipment purchase from ET Enterprises Ltd., UK",
      description:
        "BPE equipment consisting of a PMT, Cooled Housing, Counter and Amplifier costing Rs. 8.5 Lakh was purchased from ET Enterprises, UK in May 2016, for conducting plant BPE experiments at Sathya Sai Grama.",
      photos: [
        {
          src: "/assets/images/LCT50-and-power-supply.jpg",
          caption: "LCT50 Cooled Housing (right) and associated power supply (left)",
          alt: "LCT50 cooled housing and its power supply",
        },
      ],
    },
    {
      title: "Design and fabrication of a dark box with a shutter system",
      description:
        "A dark box to conduct plant experiments has been designed, and the fabrication work is to be completed by Nov 2016.",
      photos: [],
    },
    {
      title: "Purchase of filters and filter system",
      description:
        "Color glass filters costing around Rs 1 Lakh, to perform BPE experiments with plants and a filter system have been procured from Quantalase Enterprises, Indore in May 2017.",
      photos: [
        {
          src: "/assets/images/IMG_20170613_141128.jpg",
          caption: "Experimental setup consisting of Dark box and PMT for conducting plant BPE experiments",
          alt: "Dark box and PMT experimental setup for plant BPE experiments",
        },
      ],
    },
  ],
};

export const plantElectrophysiology: PhotoPage = {
  paragraphs: [
    "In order to gain insight into conducting plant electrophysiological experiments, a visit to Bose Institute, Kolkata and Monsanto Research was made in June 2015. Also, experts in Indian Institute of Horticultural Research, Hessaraghatta, University of Agricultural Sciences (GKVK), Bengaluru and IISc, Bengaluru were consulted between Jun 2015 to Jan 2016 in this regard.",
    "Instrumentation for plant electrical experiments: An experimental setup consisting of a torsional vibrator, needle electrodes, associated DAQ hardware and software has been setup at Sathya Sai Grama to conduct plant electrophysiological experiments.",
  ],
  photo: {
    src: "/assets/images/Electrical-experiment-setup.jpg",
    caption: "Experimental setup for plant electrophysiological experiments",
    alt: "Experimental setup for plant electrophysiological experiments",
  },
};

export const polyhouse: PhotoPage = {
  paragraphs: [
    "A mini polyhouse has been constructed at Sathya Sai Grama for growing plants in a controlled environment. These plants are being used for electrophysiological and BPE experiments.",
  ],
  photo: {
    src: "/assets/images/10.png",
    caption: "Polyhouse for growing plant samples",
    alt: "Polyhouse for growing plant samples at Sathya Sai Grama",
  },
};

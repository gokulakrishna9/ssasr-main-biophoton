import type { GalleryItem, PublicationEntry } from "./types";

export const publications: PublicationEntry[] = [
  {
    type: "patent",
    title:
      "United States Patent. Patent No: US 10,902,840 B2. Date of Patent: Jan, 26, 2020. Title: Method and System for Thought-to-Speech.",
  },
  {
    type: "paper",
    title:
      "Spectral Distribution of Ultra-Weak Photon Emission as A Response to Wounding in Plants: An In Vivo Study. Biology 2020, 9, 139",
    authors: [
      "Ankush Prasad",
      "Prabhakar Gouripeddi",
      "Hanumanth Rao Naidu Devireddy",
      "Alina Ovsii",
      "Dattatreya Prabhu Rachakonda",
      "Roeland Van Wijk",
      "Pavel Pospíšil",
    ],
    link: "https://www.mdpi.com/2079-7737/9/6/139/pdf",
  },
];

/** Page images shown below the publication list. */
export const publicationImages: GalleryItem[] = [
  {
    src: "/assets/images/image2-791x1024.png",
    caption: "Publication page 1",
    alt: "First page of the published paper on ultra-weak photon emission in plants",
  },
  {
    src: "/assets/images/image1-791x1024.jpg",
    caption: "Publication page 2",
    alt: "Second page of the published paper on ultra-weak photon emission in plants",
  },
];

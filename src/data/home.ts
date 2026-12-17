import type { HeroSlide, Quote } from "./types";

export const welcomeTitle = "Welcome to Sai Society for Advanced Scientific Research";

export const welcomeText: string[] = [
  "The greatest benefit people have derived from Bhagawan Sri Sathya Sai Baba is to transform themselves to lead a more purposeful life that helps them to seek the divinity within. There has been no Master who has brought about a change so huge in so many lives during His lifetime. There is no aspect of human existence not touched by His Divine Love; the latest being scientific research as service to the society.",
  "In September 2014, Bhagawan Baba established a charitable nonprofit society to support scientific research as a service to society, aptly named as “Sai Society for Advanced Scientific Research” (SSASR), at Sathya Sai Grama, Muddenahalli. A group of scientists and researchers committed to the philosophy of social service through scientific research are currently working under the direct guidance of Bhagawan Baba for the Society.",
];

export const welcomeImage = {
  src: "/assets/images/swamy-Kalam.jpg",
  alt: "Dr. A. P. J. Abdul Kalam with Bhagawan Sri Sathya Sai Baba",
  caption:
    "Former President of India and a world-renowned Space Scientist, Dr. A. P. J. Abdul Kalam, with Bhagawan Sri Sathya Sai Baba on the latter's 81st birthday celebrations at Puttaparthi on 23rd Nov, 2006.",
};

export const heroSlides: HeroSlide[] = [
  {
    imageSrc: "/assets/images/slider-01.jpg",
    alt: "Sir Jagdish Chandra Bose",
    headline: "Sir Jagdish Chandra Bose",
    caption:
      "is a prominent Indian scientist (1858-1937) and a polymath who made significant contributions in the field of wireless communication and plant behaviour.",
  },
  {
    imageSrc: "/assets/images/Slider02.jpg",
    alt: "Sathya Sai Grama",
    headline: "Sathya Sai Grama",
    caption:
      "SSASR is located in Sathya Sai Grama which is a hub of educational and spiritual activities of Bhagawan Sri Sathya Sai Baba",
  },
  {
    imageSrc: "/assets/images/slider.jpg",
    alt: "Scientists",
    headline: "Scientists",
    caption:
      "Do not allow the journals of the Academy to die, for they are the sensitive indicators of the quality of Science being done in the country and whether science is taking root in it or not.",
  },
];

// The source site shows no separate quotations section; the quotation below is the
// third hero slide text, attributed to Sir Jagdish Chandra Bose (the first slide's subject).
export const quotes: Quote[] = [
  {
    text: "Do not allow the journals of the Academy to die, for they are the sensitive indicators of the quality of Science being done in the country and whether science is taking root in it or not.",
    attribution: "Sir Jagdish Chandra Bose",
  },
];

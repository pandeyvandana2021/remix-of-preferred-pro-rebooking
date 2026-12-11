import asha from "@/assets/asha.webp.asset.json";
import raja from "@/assets/raja.webp.asset.json";
import classic from "@/assets/classic-facial.webp.asset.json";
import korean from "@/assets/korean-facial.webp.asset.json";
import hydrating from "@/assets/hydrating-facial.webp.asset.json";
import detan from "@/assets/detan-facial.webp.asset.json";
import threading from "@/assets/threading.webp.asset.json";
import waxing from "@/assets/waxing.webp.asset.json";
import manicure from "@/assets/manicure.webp.asset.json";
import pedicure from "@/assets/pedicure.webp.asset.json";
import spa from "@/assets/hair-spa.webp.asset.json";
import bleach from "@/assets/bleach.webp.asset.json";
import haircut from "@/assets/haircut.webp.asset.json";
import beard from "@/assets/beard.webp.asset.json";
import head from "@/assets/head-massage.webp.asset.json";
import shoulder from "@/assets/shoulder-massage.webp.asset.json";
import wash from "@/assets/hair-wash.webp.asset.json";
import styling from "@/assets/hair-styling.webp.asset.json";
import type { JourneyId } from "./proconnect";
export type Service = {
  name: string;
  desc: string;
  category: string;
  mins: number;
  price: number;
  image: string;
};
export const JOURNEYS = {
  women: {
    name: "Asha",
    title: "Women's Beauty & Salon",
    short: "Explore Women's ProConnect Journey",
    portrait: asha.url,
    otp: "4821",
    alternate: "Priya",
    expertise: "Beauty & Salon Professional",
    preferredBy: "Preferred by 100+ customers",
    rating: "4.8",
    reviewCount: "120+ reviews",
    bio: "Asha brings thoughtful, personalised beauty care to every appointment, with a focus on comfort and consistent results.",
    specialties: ["Facials", "Threading", "Waxing", "Hair care"],
    pronoun: "her",
    completed: "Classic Facial · Threading · Waxing",
  },
  men: {
    name: "Raja",
    title: "Men's Grooming",
    short: "Explore Men's ProConnect Journey",
    portrait: raja.url,
    otp: "6732",
    alternate: "Arjun",
    expertise: "Men's Grooming Professional",
    preferredBy: "Preferred by 100+ customers",
    rating: "4.8",
    reviewCount: "95+ reviews",
    bio: "Raja makes grooming simple and personal, from precision cuts to relaxed, well-finished sessions.",
    specialties: ["Haircuts", "Beard care", "Massage", "Hair styling"],
    pronoun: "his",
    completed: "Haircut · Beard trimming",
  },
};
export const CATALOGUES: Record<JourneyId, Service[]> = {
  women: [
    {
      name: "Classic Facial",
      desc: "Cleansing, exfoliation and facial massage",
      category: "Facials",
      mins: 60,
      price: 1299,
      image: classic.url,
    },
    {
      name: "Korean Glass Skin Facial",
      desc: "A multi-step serum and hydration treatment",
      category: "Facials",
      mins: 75,
      price: 1899,
      image: korean.url,
    },
    {
      name: "Hydrating Facial",
      desc: "A moisture-focused facial treatment",
      category: "Facials",
      mins: 60,
      price: 1499,
      image: hydrating.url,
    },
    {
      name: "De-tan Facial",
      desc: "Cleansing and a de-tan mask treatment",
      category: "Facials",
      mins: 60,
      price: 1199,
      image: detan.url,
    },
    {
      name: "Threading",
      desc: "Eyebrow and upper-lip shaping",
      category: "Essentials",
      mins: 15,
      price: 99,
      image: threading.url,
    },
    {
      name: "Waxing",
      desc: "Full arms and underarms, Rica wax",
      category: "Essentials",
      mins: 30,
      price: 549,
      image: waxing.url,
    },
    {
      name: "Manicure",
      desc: "Nail shaping and hand care",
      category: "Nail care",
      mins: 40,
      price: 449,
      image: manicure.url,
    },
    {
      name: "Pedicure",
      desc: "Nail shaping and foot care",
      category: "Nail care",
      mins: 45,
      price: 599,
      image: pedicure.url,
    },
    {
      name: "Hair Spa",
      desc: "Nourishing hair mask and scalp massage",
      category: "Hair care",
      mins: 45,
      price: 899,
      image: spa.url,
    },
    {
      name: "Bleach",
      desc: "Face and neck treatment",
      category: "Essentials",
      mins: 20,
      price: 349,
      image: bleach.url,
    },
  ],
  men: [
    {
      name: "Haircut",
      desc: "Consultation, precision cut and finish",
      category: "Hair",
      mins: 40,
      price: 399,
      image: haircut.url,
    },
    {
      name: "Beard trimming",
      desc: "Trim and shape with a clean finish",
      category: "Beard",
      mins: 20,
      price: 249,
      image: beard.url,
    },
    {
      name: "Haircut + Beard styling",
      desc: "A coordinated cut and beard shape",
      category: "Packages",
      mins: 60,
      price: 599,
      image: haircut.url,
    },
    {
      name: "Head massage",
      desc: "A relaxing scalp massage",
      category: "Massage",
      mins: 20,
      price: 299,
      image: head.url,
    },
    {
      name: "Head & Shoulder Massage",
      desc: "Scalp, neck and shoulder relaxation",
      category: "Massage",
      mins: 30,
      price: 449,
      image: shoulder.url,
    },
    {
      name: "Hair wash",
      desc: "Shampoo, conditioning and rinse",
      category: "Hair",
      mins: 15,
      price: 149,
      image: wash.url,
    },
    {
      name: "Hair styling",
      desc: "Blow-dry and personalised styling",
      category: "Hair",
      mins: 25,
      price: 299,
      image: styling.url,
    },
    {
      name: "Grooming packages",
      desc: "Haircut, beard trim and head massage",
      category: "Packages",
      mins: 80,
      price: 849,
      image: beard.url,
    },
  ],
};

export const PRE_APPOINTMENT: Record<JourneyId, { title: string; body: string }> = {
  women: {
    title: "Hey Vandana! Asha may be available for your upcoming beauty session tomorrow.",
    body: "We'd love to help you make the most of your visit. Choose the services you'd like to book.",
  },
  men: {
    title: "Hey! Raja may be available for your upcoming grooming session tomorrow.",
    body: "Choose the services you'd like to book.",
  },
};

/** Services offered in the pre-appointment selection notification, per journey. */
export const PRE_APPOINTMENT_SERVICES: Record<JourneyId, string[]> = {
  women: ["Classic Facial", "Hydrating Facial", "Threading", "Waxing", "Hair Spa", "Manicure"],
  men: ["Haircut", "Beard trimming", "Haircut + Beard styling", "Head massage", "Hair wash"],
};

export const SUPPORT: Record<
  JourneyId,
  {
    opener: string;
    preServiceOpener: string;
    reply: string;
    followUp: string;
    topics: string[];
    checkinTitle: string;
    checkinBody: string;
    positive: string;
  }
> = {
  women: {
    opener:
      "Hi Asha, I noticed some redness after my facial. Is there anything I should keep in mind?",
    preServiceOpener: "Hi Asha, I have a question before my beauty appointment.",
    reply:
      "Hi! Thanks for reaching out. I can help with the aftercare guidance for your service. When did you first notice it?",
    followUp:
      "Thanks for sharing. Keep the area clean, avoid scrubs and strong actives for a day, and use a gentle moisturiser. If it gets worse or doesn't settle, please see a qualified healthcare professional.",
    topics: [
      "Facial aftercare",
      "Redness after a facial",
      "Bumps after waxing",
      "Hair spa aftercare",
      "Other service question",
    ],
    checkinTitle: "Hey Vandana! Just checking in 😊",
    checkinBody: "Hope you're doing well. Did Asha's guidance help after your recent session?",
    positive: "Yes, I'm feeling fine",
  },
  men: {
    opener:
      "Hi Raja, my haircut looks a little different after washing. Can you guide me on how to style it?",
    preServiceOpener: "Hi Raja, I have a question before my grooming appointment.",
    reply: "Of course! I can help you with a few simple styling tips.",
    followUp:
      "Towel-dry gently, apply a small amount of styling cream and shape it with your fingers in the direction it was cut. Share a photo next time if it still doesn't sit right.",
    topics: [
      "Haircut aftercare",
      "Beard maintenance",
      "Hair styling",
      "Hair wash aftercare",
      "Head massage question",
    ],
    checkinTitle: "Hey! Just checking in 😊",
    checkinBody:
      "Hope everything is going well after your grooming session. Was Raja's guidance helpful?",
    positive: "Yes, all good",
  },
};

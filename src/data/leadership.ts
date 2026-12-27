/**
 * LEADERSHIP: names and roles as provided by MBA CAKE WALE.
 *
 * To add a photo: place it in /public/images/leadership/ and set `photo`.
 * Without a photo, an elegant monogram card is shown. Never use a
 * generated or stock photo here.
 */

export interface Leader {
  name: string;
  role: string;
  roleShort: string;
  photo?: string;
  /** Keeps the face in frame when the photo is cropped. */
  photoPosition?: string;
  /** Optional larger photo for feature sections. */
  featurePhoto?: string;
  /** Optional short line under the role, e.g. a specialisation. */
  detail?: string;
  /** Optional personal website: the name on the card links to it. */
  url?: string;
}

export const leadership: Leader[] = [
  {
    name: "Sharib Hasan Khan",
    role: "Founder & CEO",
    roleShort: "Founder & CEO",
    photo: "/images/leadership/sharib-hasan-khan-portrait.jpg",
    photoPosition: "50% 0%",
    /** Wider, half-length photo used in the founder's story. */
    featurePhoto: "/images/leadership/sharib-hasan-khan-founder.jpg",
  },
  {
    name: "Adarsh Kumar Singh",
    role: "Co-Founder",
    roleShort: "Co-Founder",
    photo: "/images/leadership/adarsh-kumar-singh.jpg",
    photoPosition: "50% 20%",
  },
  {
    name: "Kaif Khan",
    role: "Chief Operating Officer",
    roleShort: "COO",
    photo: "/images/leadership/kaif-khan.jpg",
    photoPosition: "50% 0%",
  },
  {
    name: "Lawkush Tripathi",
    role: "Chief Marketing Officer",
    roleShort: "CMO",
    photo: "/images/leadership/lawkush-tripathi.jpg",
    photoPosition: "50% 0%",
  },
  {
    name: "Raheem Khan",
    role: "Technical Head",
    roleShort: "Technical Head",
    detail: "Full Stack Developer",
    photo: "/images/leadership/raheem-khan.jpg",
    photoPosition: "50% 15%",
    url: "https://raheemkhan.com",
  },
];

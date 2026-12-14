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
}

export const leadership: Leader[] = [
  {
    name: "Sharib Hasan Khan",
    role: "Founder & CEO",
    roleShort: "Founder & CEO",
    photo: "/images/leadership/sharib-hasan-khan.jpg",
    photoPosition: "50% 18%",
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
  },
  {
    name: "Lawkush Tirpathi",
    role: "Chief Marketing Officer",
    roleShort: "CMO",
  },
];

import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import marchPhoto from "@/public/assets/brand/march.jpg";
import bannerPhoto from "@/public/assets/brand/banner.jpg";
import selfiePhoto from "@/public/assets/brand/selfie.jpg";
import laughPhoto from "@/public/assets/brand/laugh.jpg";
import crowdPhoto from "@/public/assets/brand/crowd.jpg";
import cheerPhoto from "@/public/assets/brand/cheer.jpg";
import potluckPhoto from "@/public/assets/brand/potluck.jpg";
import megaphonePhoto from "@/public/assets/brand/megaphone.jpg";
import supperPhoto from "@/public/assets/brand/supper.jpg";
import friendsPhoto from "@/public/assets/brand/friends.jpg";
import umbrellaPhoto from "@/public/assets/brand/umbrella.jpg";
import studentPhoto from "@/public/assets/brand/student.jpg";
import aislePhoto from "@/public/assets/brand/aisle.jpg";
import dataCenterPhoto from "@/public/assets/brand/data-center.jpg";
import flameLogo from "@/public/favicons/android-chrome-512x512.png";
import { cn } from "@/lib/cn";
import styles from "./brand.module.css";

type PhotoInfo = {
  src: StaticImageData;
  alt: string;
  focus: string;
  credit: string;
  license: string;
  source: string;
  scene: string;
};

export const photos = {
  march: {
    src: marchPhoto,
    alt: "Three people at a march holding handmade signs. One reads: The people must have a say.",
    focus: "50% 12%",
    credit: "Lucas Kendall",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Anti-AI_march_in_Edinburgh,_14_November_2026_(1).jpg",
    scene: "March against AI data centers, Edinburgh, November 2026",
  },
  banner: {
    src: bannerPhoto,
    alt: "A smiling person holds one end of a banner that reads: People before data centres.",
    focus: "70% 40%",
    credit: "Gerard Puigmal / Friends of the Earth Scotland",
    license: "CC BY 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Stop_AI_data_centres_march_Scotland_(55654804792).jpg",
    scene: "March against AI data centers, Edinburgh, November 2026",
  },
  selfie: {
    src: selfiePhoto,
    alt: "Three people in a crowd laughing as they take a photo of themselves",
    focus: "50% 40%",
    credit: "Gage Skidmore / Arizona Education Association",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:-RedForEd_(27856921078).jpg",
    scene: "Teachers’ strike, Phoenix, 2018",
  },
  laugh: {
    src: laughPhoto,
    alt: "Two people laughing together at a rally",
    focus: "45% 35%",
    credit: "Gage Skidmore / Arizona Education Association",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:-RedForEd_(26857752307).jpg",
    scene: "Teachers’ strike, Phoenix, 2018",
  },
  crowd: {
    src: crowdPhoto,
    alt: "A dense crowd chanting with raised fists",
    focus: "35% 60%",
    credit: "Gage Skidmore / Arizona Education Association",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:-RedForEd_(27856917218).jpg",
    scene: "Teachers’ strike, Phoenix, 2018",
  },
  cheer: {
    src: cheerPhoto,
    alt: "A group of people in a park cheering with their arms in the air",
    focus: "100% 25%",
    credit: "U.S. Army Corps of Engineers, Sacramento District",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:2011_Annual_Picnic_(5877710657).jpg",
    scene: "Staff picnic, Sacramento District, 2011",
  },
  potluck: {
    src: potluckPhoto,
    alt: "Neighbors filling their plates at a shared dinner",
    focus: "0% 0%",
    credit: "Mack Male",
    license: "CC BY-SA 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Eat_Alberta_Potluck_(7072671637).jpg",
    scene: "Community potluck, Edmonton, 2012",
  },
  megaphone: {
    src: megaphonePhoto,
    alt: "A person with long red hair shouting into a megaphone",
    focus: "50% 40%",
    credit: "Tommi Boom",
    license: "CC BY-SA 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Fridays_for_Future_Sanremo_-_71_(47334913382).jpg",
    scene: "Climate march, Sanremo, 2019",
  },
  supper: {
    src: supperPhoto,
    alt: "Three people with paper trays of food grin at the camera, and two give a thumbs up",
    focus: "66% 12%",
    credit: "Nazareth College",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Homecoming_and_Reunion_Weekend_2015_(21615899902).jpg",
    scene: "College reunion, Rochester, New York, 2015",
  },
  friends: {
    src: friendsPhoto,
    alt: "Two friends with braids laughing together outdoors",
    focus: "50% 40%",
    credit: "Ezeflorence",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Friends_laugh.jpg",
    scene: "Two friends, 2023",
  },
  umbrella: {
    src: umbrellaPhoto,
    alt: "Two people smile under a green umbrella with a hand-lettered sign that reads: Oil’s not well in Louisiana.",
    focus: "45% 55%",
    credit: "Infrogmation of New Orleans",
    license: "CC BY 3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:BP_Oil_Flood_Protest_NOLA_Oils_Not_Well_Smile.JPG",
    scene: "Oil spill protest, New Orleans, 2010",
  },
  student: {
    src: studentPhoto,
    alt: "A student smiles at the camera with a handmade sign in Spanish that means: My education is not your business.",
    focus: "36% 40%",
    credit: "Barcex",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Madrid_%E2%80%93_Salvemos_la_educaci%C3%B3n_p%C3%BAblica_-_250223_140613.jpg",
    scene: "March for public schools, Madrid, 2025",
  },
  aisle: {
    src: aislePhoto,
    alt: "A long dark aisle between racks of machines",
    focus: "50% 50%",
    credit: "SimonWaldherr",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:CERN_Computer_Center_03.jpg",
    scene: "Data storage at CERN, a public research lab",
  },
  dataCenter: {
    src: dataCenterPhoto,
    alt: "A data center seen from the air",
    focus: "40% 55%",
    credit: "Chad Davis",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Google_Data_Center,_Council_Bluffs_Iowa_(49062863796).jpg",
    scene: "Google data center, Council Bluffs, Iowa, 2017",
  },
} satisfies Record<string, PhotoInfo>;

export type PhotoName = keyof typeof photos;

export function Photo({
  name,
  className,
  sizes = "(max-width: 767px) 100vw, 60vw",
  power = false,
  focus,
}: {
  name: PhotoName;
  className?: string;
  sizes?: string;
  power?: boolean;
  focus?: string;
}) {
  const photo = photos[name];
  return (
    <span className={cn(styles.photo, power && styles.power, className)}>
      <span className={styles.screen}>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          style={{ objectPosition: focus ?? photo.focus }}
        />
      </span>
    </span>
  );
}

export function Flame({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn(styles.flame, className)}>
      <span style={{ maskImage: `url(${flameLogo.src})` }} />
    </span>
  );
}

export function Sign({
  children = "Sapiens First",
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn(styles.text, styles.sign, className)}>
      <Flame />
      {children}
    </p>
  );
}

// Wins, placements, and rooms i got invited into. Keep this newest first:
// the home page shows the top two, /recognition lists them all.
// `href` points at the write-up when there is one.

export type Recognition = {
  title: string;
  where?: string;
  year?: number;
  result: string;
  note?: string;
  href?: string;
  image?: { src: string; alt: string }; // a scan, shown whole on white
  photo?: { src: string; alt: string; focus?: string }; // a photo, cropped to fill
  featured?: boolean;
  video?: { src: string; poster: string };
  previewSize?: [width: number, height: number];
};

export const recognition: Recognition[] = [
  {
    title: "Drexel University Bug Bounty",
    where: "Drexel University",
    year: 2026,
    result: "letter of appreciation",
    note: "from the university's ciso, for vulnerabilities reported through their bug bounty program.",
    href: "/images/recognition/drexel-letter.png",
    previewSize: [1400, 1373],
    image: {
      src: "/images/recognition/drexel-letter.png",
      alt: "letter of appreciation from Drexel University Information Technology",
    },
    featured: true,
  },
  {
    title: "Maryland Air Cyber Showdown CTF",
    where: "Towson University",
    year: 2026,
    photo: { src: "/images/recognition/cyber-showdown.jpg", alt: "at the Maryland Air Cyber Showdown" },
    previewSize: [1350, 1800],
    result: "1st place",
    note: "team TU-2026-Team-08, 20,951 points. every flag came out of a pure nix shell.",
    href: "/notes/notes-cyber-showdown-nix",
    featured: true,
  },
  {
    title: "BMore.Casa · HopHacks",
    href: "https://devpost.com/software/bmore-casa",
    previewSize: [768, 1024],
    video: { src: "/projects/bmore-casa/demo.mp4", poster: "/images/recognition/hophacks-award.jpeg" },
    where: "Johns Hopkins University",
    year: 2026,
    photo: { src: "/images/recognition/hophacks-award.jpeg", alt: "HopHacks award slide announcing BMore.Casa as second place in Best Data Visualization", focus: "50% 59%" },
    result: "2nd best · DSAI + marimo",
    featured: true,
  },
  {
    title: "Black Hat USA",
    where: "Las Vegas",
    year: 2026,
    photo: { src: "/images/recognition/blackhat.jpg", alt: "at Black Hat USA" },
    previewSize: [1350, 1800],
    result: "scholarship",
    note: "got into the room on a scholarship.",
    href: "/syndications/summer-scholarships",
    featured: true,
  },
  {
    title: "InventoryAI · MorganHacks",
    previewSize: [1440, 810],
    video: { src: "/projects/inventoryai/demo.mp4", poster: "/projects/inventoryai/cover.jpg" },
    where: "Morgan State University",
    year: 2026,
    result: "best use of elevenlabs",
    note: "built inventoryAi with the team over two mostly sleepless days.",
    href: "https://devpost.com/software/inventoryai",
    featured: true,
  },
  {
    title: "OWASP CTF",
    year: 2023,
    result: "1st place",
  },
  {
    title: "OWASP Kathmandu 0x03",
    where: "Kathmandu",
    year: 2023,
    result: "speaker",
    note: "presented haylxon, my screenshot and recon cli.",
    href: "/notes/owasp-talk",
  },
  {
    title: "eJPT",
    where: "INE",
    result: "certified",
    note: "eLearnSecurity Junior Penetration Tester.",
  },
];

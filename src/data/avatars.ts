export interface AvatarOption {
  id: string;
  label: string;
  image: string | null;
}

export const DEFAULT_AVATAR_ID = "golden-paw";

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: "golden-paw", label: "Golden Paws", image: "/images/avatars/golden-paw.jpg" },
  { id: "happy-pup", label: "Happy Pup", image: "/images/avatars/happy-pup.jpg" },
  { id: "cozy-cat", label: "Cozy Cat", image: "/images/avatars/cozy-cat.jpg" },
  { id: "paw-hearts", label: "Paw Hearts", image: "/images/avatars/paw-hearts.jpg" },
  { id: "sweet-bunny", label: "Sweet Bunny", image: "/images/avatars/sweet-bunny.jpg" },
  { id: "sleepy-corgi", label: "Sleepy Corgi", image: "/images/avatars/sleepy-corgi.jpg" },
  { id: "songbird", label: "Little Bird", image: "/images/avatars/songbird.jpg" },
  { id: "pet-doodles", label: "Pet Pattern", image: "/images/avatars/pet-doodles.jpg" },
  { id: "initials", label: "Initials", image: null },
];

export function getAvatarOption(id: string | null | undefined): AvatarOption {
  return AVATAR_OPTIONS.find((a) => a.id === id) ?? AVATAR_OPTIONS[0];
}


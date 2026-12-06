import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Source-scoped proposal only: no global publication registration. */
export const publications = [
  {
    "slug": "expo-skill-stores",
    "type": "article",
    "title": "App Store Deployment",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-app-stores/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-workflows",
    "type": "article",
    "title": "EAS Workflows Skill",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-workflows/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-update",
    "type": "article",
    "title": "EAS Update",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-update/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-fetching",
    "type": "article",
    "title": "Expo Networking",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-data-fetching/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-hosting",
    "type": "article",
    "title": "EAS Hosting",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-hosting/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-ui",
    "type": "article",
    "title": "Expo UI (@expo/ui)",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-ui/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-design",
    "type": "article",
    "title": "Expo Design Systems",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-design-system/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-native",
    "type": "article",
    "title": "Expo Native UI Guidelines",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-native-ui/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-migrate",
    "type": "article",
    "title": "Migrate an Expo Module",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo-experiments/skills/expo-migrate-module/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-brownfield",
    "type": "article",
    "title": "Expo Brownfield",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-brownfield/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-web-to-native",
    "type": "article",
    "title": "Web to Native",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-web-to-native/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-animation",
    "type": "article",
    "title": "Building Animations in Expo",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-animation/SKILL.md",
    "publisher": "Expo"
  },
  {
    "slug": "expo-skill-simulator",
    "type": "article",
    "title": "Expo Simulators",
    "url": "https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/eas-simulator/SKILL.md",
    "publisher": "Expo"
  }
] satisfies PublicationSeed[];

export default publications;

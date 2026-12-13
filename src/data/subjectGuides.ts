import type { GuideCategory, SubjectGuide } from '../types/lesson';

export const GUIDE_CATEGORIES: { id: GuideCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All subjects' },
  { id: 'landscapes', label: 'Landscapes' },
  { id: 'cities', label: 'Cities' },
  { id: 'forests', label: 'Forests' },
  { id: 'buildings', label: 'Buildings' },
  { id: 'manga', label: 'Manga' },
  { id: 'characters', label: 'Characters' },
  { id: 'animals', label: 'Animals' },
];

export const SUBJECT_GUIDES: SubjectGuide[] = [
  {
    id: 'guide-landscape-valley',
    category: 'landscapes',
    title: 'Mountain valley & winding river',
    difficulty: 'Beginner',
    durationMinutes: 15,
    summary: 'Build depth with overlapping mountain ridges, a foreshortened river, and distant pines.',
    referenceImageUrl: '/guides/landscape-valley.jpg',
    phases: [
      {
        stepNumber: 1,
        title: 'Horizon & distant peaks',
        instruction: 'Place the horizon low-mid and sketch the far mountain silhouette.',
        strokes: [
          { order: 1, d: 'M 25 145 L 375 145' },
          { order: 2, d: 'M 30 145 L 110 75 L 175 125 L 255 62 L 345 145' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Midground hills',
        instruction: 'Overlap two sloping hills in front of the peaks to create depth.',
        strokes: [
          { order: 1, d: 'M 20 175 C 95 140, 155 155, 225 180' },
          { order: 2, d: 'M 185 182 C 255 150, 315 155, 380 178' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Winding river',
        instruction: 'Start narrow at the horizon and widen the S-curves as they approach the viewer.',
        strokes: [
          { order: 1, d: 'M 195 162 C 165 182, 235 205, 140 278' },
          { order: 2, d: 'M 206 163 C 192 185, 278 210, 225 278' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Foreground pines & ridge lines',
        instruction: 'Add dark foreground pine silhouettes on the left bank and ridge shadows.',
        strokes: [
          { order: 1, d: 'M 65 265 L 65 190 M 45 240 L 65 205 L 85 240 M 50 220 L 65 190 L 80 220' },
          { order: 2, d: 'M 110 75 L 122 108 L 105 130' },
          { order: 3, d: 'M 255 62 L 245 102 L 265 125' },
        ],
      },
    ],
  },
  {
    id: 'guide-city-street',
    category: 'cities',
    title: '2-point perspective street corner',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    summary: 'Construct a lively city corner using eye-level horizon and converging building planes.',
    referenceImageUrl: '/guides/city-street.jpg',
    phases: [
      {
        stepNumber: 1,
        title: 'Horizon & corner edge',
        instruction: 'Draw the eye-level horizon and the closest vertical building corner.',
        strokes: [
          { order: 1, d: 'M 20 185 L 380 185' },
          { order: 2, d: 'M 200 70 L 200 245' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Main building massing',
        instruction: 'Aim rooflines and bases toward the left and right edges of the horizon.',
        strokes: [
          { order: 1, d: 'M 200 70 L 95 110 L 95 215 L 200 245' },
          { order: 2, d: 'M 200 70 L 315 115 L 315 215 L 200 245' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Sidewalk & neighboring blocks',
        instruction: 'Add the curb lines and lower neighboring buildings receding down both streets.',
        strokes: [
          { order: 1, d: 'M 200 262 L 50 218 M 200 262 L 350 218' },
          { order: 2, d: 'M 95 135 L 40 152 L 40 202 L 95 215' },
          { order: 3, d: 'M 315 138 L 365 154 L 365 202 L 315 215' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Windows & storefront',
        instruction: 'Keep window tops aligned to the same vanishing slope as the roofline.',
        strokes: [
          { order: 1, d: 'M 135 125 L 175 112 L 175 152 L 135 160 Z' },
          { order: 2, d: 'M 225 112 L 270 126 L 270 162 L 225 152 Z' },
          { order: 3, d: 'M 145 190 L 180 192 L 180 238 L 145 228 Z' },
        ],
      },
    ],
  },
  {
    id: 'guide-forest-woods',
    category: 'forests',
    title: 'Layered pine & birch woods',
    difficulty: 'Beginner',
    durationMinutes: 15,
    summary: 'Create a deep forest by varying trunk thickness, spacing, and ground overlaps.',
    referenceImageUrl: '/guides/forest-woods.jpg',
    phases: [
      {
        stepNumber: 1,
        title: 'Forest floor planes',
        instruction: 'Sketch gentle overlapping ground mounds to anchor trees at different depths.',
        strokes: [
          { order: 1, d: 'M 25 225 C 120 210, 240 235, 375 215' },
          { order: 2, d: 'M 25 255 C 150 242, 260 265, 375 250' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Foreground trunks',
        instruction: 'Draw two thicker, slightly curved trunks anchored low on the page.',
        strokes: [
          { order: 1, d: 'M 88 260 C 92 180, 86 110, 84 40 M 106 260 C 106 180, 100 110, 96 40' },
          { order: 2, d: 'M 295 255 C 292 175, 298 110, 302 45 M 312 255 C 310 175, 314 110, 316 45' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Midground & distant trees',
        instruction: 'Make distant trunks thinner and higher up the page.',
        strokes: [
          { order: 1, d: 'M 175 228 L 178 65 M 184 228 L 184 65' },
          { order: 2, d: 'M 235 220 L 236 90 M 240 220 L 240 90' },
          { order: 3, d: 'M 138 215 L 138 115 M 262 216 L 262 120' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Canopy clusters & branches',
        instruction: 'Add asymmetrical branch forks and loose foliage clouds at the top.',
        strokes: [
          { order: 1, d: 'M 95 110 L 135 80 M 298 115 L 258 85' },
          { order: 2, d: 'M 40 85 C 65 45, 135 45, 160 85 C 185 55, 245 55, 265 90 C 295 50, 355 55, 370 90' },
        ],
      },
    ],
  },
  {
    id: 'guide-building-cottage',
    category: 'buildings',
    title: 'Timber-frame cottage',
    difficulty: 'Beginner',
    durationMinutes: 16,
    summary: 'Construct a cozy cottage from a simple 3D box, pitched roof, and timber details.',
    referenceImageUrl: '/guides/building-cottage.jpg',
    phases: [
      {
        stepNumber: 1,
        title: 'Box walls',
        instruction: 'Draw the front gable wall and the angled side wall.',
        strokes: [
          { order: 1, d: 'M 95 140 L 210 140 L 210 245 L 95 245 Z' },
          { order: 2, d: 'M 210 140 L 315 125 L 315 220 L 210 245' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Pitched roof & chimney',
        instruction: 'Find the gable peak above center, then extend the roof eaves slightly past the walls.',
        strokes: [
          { order: 1, d: 'M 82 145 L 152 72 L 222 145' },
          { order: 2, d: 'M 152 72 L 270 62 L 328 128 L 222 145' },
          { order: 3, d: 'M 235 76 L 235 48 L 258 48 L 258 74' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Door & windows',
        instruction: 'Keep vertical door and window frames plumb with the wall corners.',
        strokes: [
          { order: 1, d: 'M 135 188 C 135 170, 170 170, 170 188 L 170 245 L 135 245 Z' },
          { order: 2, d: 'M 242 158 L 285 152 L 285 190 L 242 196 Z' },
          { order: 3, d: 'M 140 105 L 165 105 L 165 128 L 140 128 Z' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Timber beams & path',
        instruction: 'Add cross-beams on the gable and a curving stone garden path.',
        strokes: [
          { order: 1, d: 'M 95 140 L 210 140 M 152 72 L 152 105' },
          { order: 2, d: 'M 135 245 C 120 265, 165 275, 150 290 M 170 245 C 160 265, 205 275, 195 290' },
        ],
      },
    ],
  },
  {
    id: 'guide-manga-face',
    category: 'manga',
    title: 'Manga face (3/4 view)',
    difficulty: 'Intermediate',
    durationMinutes: 18,
    summary: 'Construct stylized anime/manga head proportions with clean Loomis-inspired guidelines.',
    referenceImageUrl: '/guides/manga-face.jpg',
    phases: [
      {
        stepNumber: 1,
        title: 'Cranium circle & center line',
        instruction: 'Draw a circle for the skull, then curve the center line toward the 3/4 side.',
        strokes: [
          { order: 1, d: 'M 200 50 A 68 68 0 1 0 200 186 A 68 68 0 1 0 200 50' },
          { order: 2, d: 'M 185 52 C 162 110, 160 175, 175 235' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Jawline & brow/eye guides',
        instruction: 'Taper a clean manga chin below the circle and mark the curved eye line.',
        strokes: [
          { order: 1, d: 'M 134 135 L 138 195 L 175 235 L 235 202 L 260 145' },
          { order: 2, d: 'M 132 145 C 165 152, 215 150, 255 138' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Eyes, nose & mouth',
        instruction: 'Keep the far eye slightly narrower for perspective, and place a crisp small nose.',
        strokes: [
          { order: 1, d: 'M 142 148 C 150 138, 162 138, 168 148 C 162 158, 150 158, 142 148' },
          { order: 2, d: 'M 188 148 C 200 135, 222 135, 232 146 C 222 158, 200 158, 188 148' },
          { order: 3, d: 'M 168 175 L 162 184 L 170 186 M 162 204 C 170 207, 182 206, 188 202' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Hair volume & neck',
        instruction: 'Draw bold hair clumps wrapping around the cranium rather than flat on the skull.',
        strokes: [
          { order: 1, d: 'M 125 130 C 115 70, 175 25, 245 45 C 288 65, 290 135, 268 185' },
          { order: 2, d: 'M 145 78 L 132 132 L 155 108 L 172 142 L 195 105 L 228 145 L 245 102' },
          { order: 3, d: 'M 178 232 L 176 272 M 228 205 L 232 272' },
        ],
      },
    ],
  },
  {
    id: 'guide-character-adventurer',
    category: 'characters',
    title: 'Cloaked adventurer pose',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    summary: 'Capture gesture first with a line of action, then layer torso, limbs, and a flowing cloak.',
    referenceImageUrl: '/guides/character-adventurer.jpg',
    phases: [
      {
        stepNumber: 1,
        title: 'Line of action & head',
        instruction: 'Sweep one energetic curve from head to back foot, then place the head oval.',
        strokes: [
          { order: 1, d: 'M 195 55 C 180 120, 215 180, 175 265' },
          { order: 2, d: 'M 195 36 A 18 22 0 1 0 195 80 A 18 22 0 1 0 195 36' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Torso & stance',
        instruction: 'Block in the ribcage tilt, hips, and planted legs.',
        strokes: [
          { order: 1, d: 'M 168 88 L 222 92 L 210 155 L 175 152 Z' },
          { order: 2, d: 'M 180 154 L 155 215 L 145 268 M 206 155 L 235 212 L 245 268' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Flowing cloak',
        instruction: 'Drape the cloak from the shoulders so it sweeps behind the silhouette.',
        strokes: [
          { order: 1, d: 'M 166 86 C 125 125, 105 185, 95 240 L 162 225' },
          { order: 2, d: 'M 224 90 C 252 130, 265 180, 275 225 L 215 215' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Staff & belt details',
        instruction: 'Add the diagonal walking staff and a crisp waist belt to ground the costume.',
        strokes: [
          { order: 1, d: 'M 255 48 L 228 268' },
          { order: 2, d: 'M 174 148 L 212 152' },
        ],
      },
    ],
  },
  {
    id: 'guide-animal-fox',
    category: 'animals',
    title: 'Sitting fox',
    difficulty: 'Beginner',
    durationMinutes: 15,
    summary: 'Simplify animal anatomy into a head circle, chest oval, and sweeping tail.',
    referenceImageUrl: '/guides/animal-fox.jpg',
    phases: [
      {
        stepNumber: 1,
        title: 'Head & chest spheres',
        instruction: 'Place the head circle above a larger tilted chest oval.',
        strokes: [
          { order: 1, d: 'M 165 55 A 34 32 0 1 0 165 119 A 34 32 0 1 0 165 55' },
          { order: 2, d: 'M 190 125 A 42 54 0 1 0 190 233 A 42 54 0 1 0 190 125' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Ears & pointed muzzle',
        instruction: 'Add large triangular ears and a slender tapered snout.',
        strokes: [
          { order: 1, d: 'M 140 65 L 130 28 L 160 56' },
          { order: 2, d: 'M 175 56 L 198 25 L 196 68' },
          { order: 3, d: 'M 134 92 L 105 106 L 138 114' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Front legs & bushy tail',
        instruction: 'Draw straight front legs and wrap the fluffy tail around the base.',
        strokes: [
          { order: 1, d: 'M 165 165 L 160 245 L 178 245 L 182 175' },
          { order: 2, d: 'M 225 205 C 285 190, 315 245, 255 258 C 215 262, 190 250, 182 244' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Eyes, nose & tail tip',
        instruction: 'Add alert almond eyes, a dark nose button, and the white tail-tip line.',
        strokes: [
          { order: 1, d: 'M 145 84 L 156 80 M 170 82 L 180 84' },
          { order: 2, d: 'M 105 106 L 112 104' },
          { order: 3, d: 'M 268 212 C 258 230, 265 246, 278 252' },
        ],
      },
    ],
  },
];

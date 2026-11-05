// Seeded exercise library (first-draft data).
// These entries are realistic structured seed data — NOT verified exports from
// the external sources listed in the spec. The API adapter layer
// (src/lib/sources/) will normalize real source data into this shape later.
// Every muscle reference uses canonical muscle IDs (see src/data/muscles.ts).

export type ExerciseCategory = "compound" | "isolation";
export type Difficulty = "beginner" | "intermediate" | "advanced";
export type Relation = "similar-movement" | "same-primary-muscle" | "related";

export interface Alternative {
  id: string; // exercise id
  relation: Relation;
}

export interface Variation {
  name: string;
  note: string;
}

export interface Exercise {
  id: string; // slug
  name: string;
  category: ExerciseCategory;
  /** Primary movement pattern used by the substitution engine. */
  pattern: string;
  equipment: string[]; // equipment ids
  difficulty: Difficulty;
  primary: string[]; // canonical muscle ids
  secondary: string[];
  stabilizers: string[];
  unilateral: boolean;
  startingPosition: string;
  steps: string[];
  breathing: string;
  /** Mechanics mode: joint actions and direction of movement. */
  mechanics: string;
  rangeOfMotion: string;
  mistakes: string[];
  safety: string;
  alternatives: Alternative[];
  variations: Variation[];
  source: "seeded";
}

export const MOVEMENT_PATTERNS: Record<string, string> = {
  "horizontal-push": "Horizontal Push",
  "vertical-push": "Vertical Push",
  "horizontal-pull": "Horizontal Pull",
  "vertical-pull": "Vertical Pull",
  squat: "Squat",
  hinge: "Hip Hinge",
  "elbow-flexion": "Elbow Flexion",
  "elbow-extension": "Elbow Extension",
  "shoulder-abduction": "Shoulder Abduction",
  "shoulder-extension": "Shoulder Extension (Rear Delt)",
  "shoulder-rotation": "Shoulder Rotation",
  "shoulder-press": "Shoulder Press",
  "hip-thrust": "Hip Thrust",
  "hip-abduction": "Hip Abduction",
  "hip-adduction": "Hip Adduction",
  "knee-extension": "Knee Extension",
  "knee-flexion": "Knee Flexion",
  "ankle-plantarflexion": "Ankle Plantar Flexion",
  "ankle-dorsiflexion": "Ankle Dorsiflexion",
  "spinal-flexion": "Spinal Flexion",
  "anti-extension": "Anti-Extension Core",
  "trunk-rotation": "Trunk Rotation",
  "wrist-flexion": "Wrist Flexion",
  "wrist-extension": "Wrist Extension",
};

export const EXERCISES: Exercise[] = [
  // ───────────────────────────── CHEST ─────────────────────────────
  {
    id: "incline-dumbbell-press",
    name: "Incline Dumbbell Press",
    category: "compound",
    pattern: "horizontal-push",
    equipment: ["dumbbells", "adjustable_dumbbells", "bench"],
    difficulty: "intermediate",
    primary: ["MUS-00001"],
    secondary: ["MUS-00004", "MUS-00017"],
    stabilizers: ["MUS-00007", "MUS-00020"],
    unilateral: false,
    startingPosition:
      "Set the bench to 30–45°. Sit back on it with a dumbbell in each hand resting on your thighs, then kick the dumbbells up to shoulder level as you lie back.",
    steps: [
      "Plant your feet firmly and pull your shoulder blades down and back against the bench.",
      "Start with the dumbbells beside your chest, forearms roughly vertical, elbows slightly below shoulder line.",
      "Press up and slightly inward until the dumbbells nearly touch above your upper chest, without clanging them.",
      "Lower under control until you feel a comfortable stretch across the upper chest.",
      "Repeat, then return the dumbbells to your thighs before sitting up.",
    ],
    breathing: "Inhale on the descent, exhale through the sticking point as you press.",
    mechanics:
      "Shoulder joint: horizontal adduction and flexion, moving the arms up and toward each other. Elbow joint: extends from ~90° to nearly straight. The incline angle biases the clavicular (upper) fibres of the pectoralis major.",
    rangeOfMotion: "Elbow flexion of roughly 90° to a soft lockout; upper arm travels from beside the torso to above the chest line.",
    mistakes: [
      "Setting the bench too high (above ~45°), turning it into a shoulder press.",
      "Flaring the elbows fully out at the bottom and letting the shoulders roll forward.",
      "Bouncing the dumbbells off the chest instead of controlling the eccentric.",
    ],
    safety:
      "Use dumbbells you can control to a safe lower position; a spotter is useful near failure. Stop short of a painful stretch at the bottom.",
    alternatives: [
      { id: "machine-chest-press", relation: "similar-movement" },
      { id: "barbell-bench-press", relation: "same-primary-muscle" },
      { id: "band-incline-press", relation: "similar-movement" },
    ],
    variations: [
      { name: "Neutral-grip incline press", note: "Palms facing each other; more triceps involvement, gentler on the shoulder." },
      { name: "Single-arm incline press", note: "Unilateral version that exposes and corrects side imbalances." },
      { name: "Low-incline (15–20°)", note: "Reduces front delt contribution, keeps most load on the chest." },
    ],
    source: "seeded",
  },
  {
    id: "barbell-bench-press",
    name: "Barbell Bench Press",
    category: "compound",
    pattern: "horizontal-push",
    equipment: ["olympic_barbell", "bench"],
    difficulty: "intermediate",
    primary: ["MUS-00001"],
    secondary: ["MUS-00004", "MUS-00017"],
    stabilizers: ["MUS-00007", "MUS-00018", "MUS-00020"],
    unilateral: false,
    startingPosition:
      "Lie on a flat bench with eyes under the bar. Grip slightly wider than shoulder width, squeeze the bar, and unrack it over your mid-chest.",
    steps: [
      "Set your feet flat on the floor and arch your upper back lightly, shoulder blades pulled together and down.",
      "Lower the bar to your mid-to-lower chest with the elbows tucked to roughly 45–70° from the torso.",
      "Touch the chest lightly and press the bar back up along a slight backward arc over the shoulders.",
      "Lock the elbows without slamming them, keeping wrists stacked over elbows.",
      "Rerack after completing the set, only with the bar fully locked out.",
    ],
    breathing: "Big breath in and brace before lowering; exhale after passing the sticking point.",
    mechanics:
      "Shoulder joint: horizontal adduction moving the arms from beside the torso to above the chest. Elbow joint: extension from ~90° to lockout. Sternochostal fibres of the pectoralis major dominate at flat angles.",
    rangeOfMotion: "Bar path from mid-chest touch to arms locked overhead; elbow from ~90° to straight.",
    mistakes: [
      "Bouncing the bar off the chest or lifting the hips off the bench.",
      "Flaring the elbows to a full 90°, stressing the shoulder capsule.",
      "Letting the bar drift over the neck or eyes instead of the chest line.",
    ],
    safety:
      "Always use safety pins or a spotter for heavy sets. Never unload a failed rep onto the chest; roll or dump only as trained.",
    alternatives: [
      { id: "machine-chest-press", relation: "similar-movement" },
      { id: "incline-dumbbell-press", relation: "same-primary-muscle" },
      { id: "push-up", relation: "similar-movement" },
    ],
    variations: [
      { name: "Close-grip bench press", note: "Narrower grip shifts emphasis toward the triceps." },
      { name: "Paused bench press", note: "Dead stop on the chest; builds bottom-end strength." },
      { name: "Smith machine bench press", note: "Guided bar path; useful without a spotter." },
    ],
    source: "seeded",
  },
  {
    id: "push-up",
    name: "Push-Up",
    category: "compound",
    pattern: "horizontal-push",
    equipment: ["bodyweight"],
    difficulty: "beginner",
    primary: ["MUS-00001"],
    secondary: ["MUS-00017", "MUS-00004"],
    stabilizers: ["MUS-00020", "MUS-00007", "MUS-00021"],
    unilateral: false,
    startingPosition:
      "Hands slightly wider than shoulder width, body in a straight line from heels to head, core braced.",
    steps: [
      "Squeeze glutes and brace the midsection so the body forms one rigid line.",
      "Lower the chest toward the floor with the elbows at ~45° from the torso.",
      "Descend until the chest is a fist-height from the floor (or to a comfortable depth).",
      "Press the floor away, pushing the hands into the ground to full extension.",
      "Keep the neck neutral — look at a spot slightly ahead of the hands.",
    ],
    breathing: "Inhale as you lower, exhale as you press up.",
    mechanics:
      "The arms push the body away from the floor — a closed-chain horizontal adduction of the shoulders with elbow extension. Scapulae protract at the top through the serratus anterior.",
    rangeOfMotion: "Chest from near floor level to arms locked; scapulae protract fully at the top.",
    mistakes: [
      "Hips sagging or piking, breaking the body line.",
      "Half reps that never reach full depth.",
      "Head poking forward ahead of the hands.",
    ],
    safety: "Scale to incline or knee push-ups rather than losing the body line. Wrists sore? Use handles or fists.",
    alternatives: [
      { id: "machine-chest-press", relation: "similar-movement" },
      { id: "barbell-bench-press", relation: "similar-movement" },
      { id: "cable-crossover-fly", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Incline push-up", note: "Hands elevated; easier entry version." },
      { name: "Deficit push-up", note: "Hands on blocks for a deeper chest stretch." },
      { name: "Archer push-up", note: "Advanced unilateral loading toward one side." },
    ],
    source: "seeded",
  },
  {
    id: "scapular-push-up",
    name: "Scapular Push-Up (Protraction)",
    category: "isolation",
    pattern: "anti-extension",
    equipment: ["bodyweight"],
    difficulty: "beginner",
    primary: ["MUS-00003"],
    secondary: ["MUS-00002", "MUS-00020"],
    stabilizers: ["MUS-00001", "MUS-00017"],
    unilateral: false,
    startingPosition:
      "Set up in a high plank with straight arms, hands under the shoulders and the body in one rigid line.",
    steps: [
      "Lock the elbows completely — they stay straight the entire set.",
      "Let the chest sink slightly by letting the shoulder blades glide together (retraction).",
      "Push the floor away hard to spread the shoulder blades apart (protraction).",
      "Move slowly between the two positions, keeping everything else still.",
    ],
    breathing: "Inhale as the blades come together, exhale pushing them apart.",
    mechanics:
      "Pure scapular motion against a locked elbow: the serratus anterior protracts the scapula; the pectoralis minor assists from underneath the chest.",
    rangeOfMotion: "Shoulder blades from squeezed together to maximally spread apart, arms and trunk otherwise frozen.",
    mistakes: [
      "Bending the elbows, which turns it into a partial push-up.",
      "Hips sagging and losing the plank line.",
      "Rushing tiny reps instead of full blade travel.",
    ],
    safety: "Keep the wrists stacked; if they complain, do the set on fists or push-up handles.",
    alternatives: [{ id: "push-up", relation: "related" }],
    variations: [
      { name: "Wall scapular push-up", note: "Standing version for beginners." },
      { name: "Feet-elevated scapular push-up", note: "Loads the serratus progressively harder." },
    ],
    source: "seeded",
  },
  {
    id: "cable-crossover-fly",
    name: "Cable Crossover Fly",
    category: "isolation",
    pattern: "horizontal-push",
    equipment: ["cable_crossover", "cable_high", "cable_adjustable"],
    difficulty: "beginner",
    primary: ["MUS-00001"],
    secondary: ["MUS-00004"],
    stabilizers: ["MUS-00020", "MUS-00007"],
    unilateral: false,
    startingPosition:
      "Stand centred between two pulleys set at mid-height, one handle in each hand, split stance for stability.",
    steps: [
      "Keep a fixed slight elbow bend, like arms hugging a large barrel.",
      "Bring the handles forward and together in an arc until they meet in front of your chest.",
      "Squeeze the pecs for a beat at peak contraction.",
      "Let the arms travel back along the same arc to a comfortable pec stretch.",
      "Torso stays upright and still throughout — only the arms move.",
    ],
    breathing: "Exhale as the hands come together, inhale as they return.",
    mechanics:
      "Shoulder joint: pure horizontal adduction against cable resistance with a fixed elbow angle. The elbows act as hinges on a constant arc, isolating the pectoralis major.",
    rangeOfMotion: "Arms from a wide stretched position to hands meeting (or slightly crossing) in front of the chest.",
    mistakes: [
      "Bending and straightening the elbows, turning it into a press.",
      "Leaning the torso forward to help drive the weight.",
      "Cutting the stretch short at the start position.",
    ],
    safety: "Choose a light weight; the stretch position under load is where most strain happens.",
    alternatives: [
      { id: "push-up", relation: "same-primary-muscle" },
      { id: "band-incline-press", relation: "related" },
    ],
    variations: [
      { name: "Low-to-high fly", note: "Pulleys low, sweep upward — biases upper chest." },
      { name: "High-to-low fly", note: "Pulleys high, sweep downward — biases lower chest." },
    ],
    source: "seeded",
  },
  {
    id: "machine-chest-press",
    name: "Machine Chest Press",
    category: "compound",
    pattern: "horizontal-push",
    equipment: ["chest_press_machine", "selectorized_machine", "plate_loaded_machine"],
    difficulty: "beginner",
    primary: ["MUS-00001"],
    secondary: ["MUS-00004", "MUS-00017"],
    stabilizers: ["MUS-00007"],
    unilateral: false,
    startingPosition:
      "Adjust the seat so the handles sit at mid-chest height. Back against the pad, feet planted.",
    steps: [
      "Grip the handles slightly wider than shoulder width, shoulder blades drawn back into the pad.",
      "Press the handles forward to full extension without locking hard.",
      "Return slowly to the start, letting the pad guide the path.",
      "Keep the head and shoulders on the backrest throughout.",
    ],
    breathing: "Exhale pressing forward, inhale on the return.",
    mechanics:
      "Shoulder horizontal adduction with elbow extension along a fixed machine path. The frame removes stabilization demands, isolating pressing output.",
    rangeOfMotion: "Handles from chest-line start to soft lockout; elbow ~90° to near straight.",
    mistakes: [
      "Seat set too low so the handles press up near the face.",
      "Shoulders rolling off the pad under heavy load.",
      "Letting the weight stack slam down between reps.",
    ],
    safety: "Set the seat before loading. Do not hyperextend the elbows at lockout.",
    alternatives: [
      { id: "barbell-bench-press", relation: "similar-movement" },
      { id: "incline-dumbbell-press", relation: "same-primary-muscle" },
      { id: "push-up", relation: "similar-movement" },
    ],
    variations: [
      { name: "Single-arm machine press", note: "Unilateral version to balance left and right strength." },
      { name: "Incline machine press", note: "Angled machines shift emphasis to the upper chest." },
    ],
    source: "seeded",
  },
  {
    id: "band-incline-press",
    name: "Band Incline Press",
    category: "compound",
    pattern: "horizontal-push",
    equipment: ["resistance_bands", "resistance_tubes"],
    difficulty: "beginner",
    primary: ["MUS-00001"],
    secondary: ["MUS-00004", "MUS-00017"],
    stabilizers: ["MUS-00007", "MUS-00020"],
    unilateral: false,
    startingPosition:
      "Anchor a band at chest height behind you (or loop it around your back) and hold one end in each hand at shoulder level.",
    steps: [
      "Step forward to create tension with the bands running under the arms or behind the back.",
      "Press both hands up and forward on an upward path, as if pressing off an invisible incline bench.",
      "Extend fully without letting the bands snap the arms back.",
      "Return under control to the start position with tension maintained.",
    ],
    breathing: "Exhale on the press, inhale on the return.",
    mechanics:
      "Upward-angled horizontal adduction with elbow extension. Rising band tension peaks at lockout instead of gravity's bottom-loaded profile.",
    rangeOfMotion: "Hands from shoulder line to extended press at roughly 45° upward angle.",
    mistakes: [
      "Starting with slack in the bands.",
      "Letting wrists collapse backward under tension.",
    ],
    safety: "Inspect bands for wear before each use; a snapped band at the face is a real risk.",
    alternatives: [
      { id: "incline-dumbbell-press", relation: "similar-movement" },
      { id: "push-up", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Single-arm band press", note: "Anti-rotation demand added to the core." },
    ],
    source: "seeded",
  },

  // ─────────────────────────── SHOULDERS ───────────────────────────
  {
    id: "seated-dumbbell-shoulder-press",
    name: "Seated Dumbbell Shoulder Press",
    category: "compound",
    pattern: "shoulder-press",
    equipment: ["dumbbells", "adjustable_dumbbells", "bench"],
    difficulty: "intermediate",
    primary: ["MUS-00004", "MUS-00005"],
    secondary: ["MUS-00017"],
    stabilizers: ["MUS-00007", "MUS-00020"],
    unilateral: false,
    startingPosition:
      "Sit on a bench with back support, dumbbells raised to shoulder height, palms facing forward, elbows just in front of the torso line.",
    steps: [
      "Brace the core and keep the lower back against the pad.",
      "Press both dumbbells overhead until the arms are extended over the shoulders.",
      "Bring the dumbbells slightly together at the top without clanging.",
      "Lower to the start with the elbows tracking just in front of the torso.",
      "Keep the ribs down — no lower-back arch to cheat the press.",
    ],
    breathing: "Inhale at the top before lowering; exhale through the press.",
    mechanics:
      "Shoulder joint: flexion moving the arms from beside the head to overhead; elbow extension from ~90° to straight. Anterior deltoid leads with lateral deltoid assisting.",
    rangeOfMotion: "Elbows from just below shoulder height to full overhead extension.",
    mistakes: [
      "Excessive lumbar arch turning the press into an incline chest press.",
      "Pressing the dumbbells forward over the face instead of over the shoulders.",
      "Flaring the elbows to a full 90° at the bottom.",
    ],
    safety: "Keep tension in the shoulders at the bottom; never bounce out of the stretch.",
    alternatives: [
      { id: "machine-chest-press", relation: "related" },
      { id: "band-incline-press", relation: "related" },
    ],
    variations: [
      { name: "Neutral-grip press", note: "Palms facing in; friendlier for cranky shoulders." },
      { name: "Arnold press", note: "Rotating the palms during the press through the full range." },
      { name: "Standing press", note: "Adds trunk stabilization demand." },
    ],
    source: "seeded",
  },
  {
    id: "dumbbell-lateral-raise",
    name: "Dumbbell Lateral Raise",
    category: "isolation",
    pattern: "shoulder-abduction",
    equipment: ["dumbbells", "adjustable_dumbbells"],
    difficulty: "beginner",
    primary: ["MUS-00005"],
    secondary: ["MUS-00004"],
    stabilizers: ["MUS-00007"],
    unilateral: false,
    startingPosition: "Stand tall with a dumbbell in each hand at your sides, slight elbow bend fixed in place.",
    steps: [
      "Lead with the elbows and raise the arms out to the sides.",
      "Stop when the upper arms reach shoulder height (roughly parallel to the floor).",
      "Lower slowly along the same path to the start position.",
      "Keep the torso still — no swinging or shrugging.",
    ],
    breathing: "Exhale as you raise, inhale as you lower.",
    mechanics:
      "Shoulder joint: abduction from the side of the body to horizontal, elbow angle fixed. The lateral deltoid is the prime mover; the supraspinatus initiates the first ~15°.",
    rangeOfMotion: "Arms from hanging to parallel with the floor; beyond parallel shifts work to the traps.",
    mistakes: [
      "Swinging the torso to launch the dumbbells.",
      "Raising above shoulder height so the traps take over.",
      "Turning the raise into a front raise.",
    ],
    safety: "Use much lighter weights than pressing — this is a small muscle with a long lever arm.",
    alternatives: [
      { id: "band-lateral-walk", relation: "related" },
      { id: "reverse-pec-deck", relation: "related" },
    ],
    variations: [
      { name: "Seated lateral raise", note: "Removes leg drive and body English." },
      { name: "Leaning single-arm raise", note: "Lean away from a rack for a longer tension curve." },
    ],
    source: "seeded",
  },
  {
    id: "cable-face-pull",
    name: "Cable Face Pull",
    category: "isolation",
    pattern: "shoulder-extension",
    equipment: ["cable_high", "cable_adjustable"],
    difficulty: "beginner",
    primary: ["MUS-00006"],
    secondary: ["MUS-00007", "MUS-00008"],
    stabilizers: ["MUS-00020"],
    unilateral: false,
    startingPosition:
      "Set a rope attachment at upper-face height. Stand facing the pulley and hold the rope ends with thumbs pointing back toward you.",
    steps: [
      "Pull the rope toward your face, splitting the ends apart to either side of your ears.",
      "Finish with the elbows high and wide, forearms roughly parallel to the floor.",
      "Hold a beat and feel the rear delts and upper back contract.",
      "Return under control without letting the shoulder girdle roll forward.",
    ],
    breathing: "Exhale on the pull, inhale on the return.",
    mechanics:
      "Shoulder joint: horizontal abduction with external rotation; scapulae retract slightly. Posterior deltoid leads, infraspinatus and teres minor rotate the humerus externally.",
    rangeOfMotion: "Arms from extended toward the pulley to elbows beside the ears with hands split wide.",
    mistakes: [
      "Pulling toward the chest like a row instead of toward the face.",
      "Standing too far away, cutting the range short.",
      "Shrugging the shoulders up to finish the rep.",
    ],
    safety: "One of the safest shoulder exercises — light weight, high control, high reps work best.",
    alternatives: [
      { id: "reverse-pec-deck", relation: "same-primary-muscle" },
      { id: "dumbbell-lateral-raise", relation: "related" },
    ],
    variations: [
      { name: "High-to-low face pull", note: "Pull down and back for more lat-style extension." },
      { name: "Band face pull", note: "Portable version with an anchored band." },
    ],
    source: "seeded",
  },
  {
    id: "reverse-pec-deck",
    name: "Reverse Pec Deck (Rear Delt Fly)",
    category: "isolation",
    pattern: "shoulder-extension",
    equipment: ["plate_loaded_machine", "selectorized_machine"],
    difficulty: "beginner",
    primary: ["MUS-00006"],
    secondary: ["MUS-00010", "MUS-00008"],
    stabilizers: ["MUS-00007"],
    unilateral: false,
    startingPosition:
      "Sit facing into the pec deck with arms out front, chest against the pad, handles at shoulder height.",
    steps: [
      "Keep a soft, fixed elbow bend and sweep the arms backward and outward.",
      "Open until the arms reach roughly shoulder-line behind you.",
      "Pause briefly at the widest point.",
      "Return the handles forward under control.",
    ],
    breathing: "Exhale as you sweep back, inhale on the return.",
    mechanics:
      "Shoulder joint: horizontal abduction with a fixed elbow angle, scapular retraction at end range. Rear deltoid is the prime mover, mid-traps assist.",
    rangeOfMotion: "Handles from together in front to wide behind the shoulder line.",
    mistakes: [
      "Using heavy weight and swinging the torso back off the pad.",
      "Bending the elbows to turn it into a row.",
      "Cutting the sweep short before full horizontal abduction.",
    ],
    safety: "Keep the chest in contact with the pad; heavy loads with the spine twisted strain the lower back.",
    alternatives: [
      { id: "cable-face-pull", relation: "same-primary-muscle" },
      { id: "dumbbell-lateral-raise", relation: "related" },
    ],
    variations: [
      { name: "Bent-over dumbbell fly", note: "Free-weight version of the same arc." },
    ],
    source: "seeded",
  },
  {
    id: "band-external-rotation",
    name: "Band External Rotation",
    category: "isolation",
    pattern: "shoulder-rotation",
    equipment: ["resistance_bands", "resistance_tubes"],
    difficulty: "beginner",
    primary: ["MUS-00007"],
    secondary: ["MUS-00006"],
    stabilizers: [],
    unilateral: true,
    startingPosition:
      "Anchor a band at elbow height. Stand side-on to it, holding the band in the far hand, elbow bent 90° and pinned against your ribs.",
    steps: [
      "Keep the elbow glued to your side throughout.",
      "Rotate the forearm outward away from the anchor as far as pain-free range allows.",
      "Pause briefly at the end range.",
      "Return slowly against the band tension.",
    ],
    breathing: "Exhale rotating out, inhale returning.",
    mechanics:
      "Rotational movement at the shoulder: external rotation of the humerus with the elbow fixed at 90°. Infraspinatus and teres minor are prime movers.",
    rangeOfMotion: "Forearm from across the body to roughly 45–60° outward from the ribs.",
    mistakes: [
      "Letting the elbow drift away from the body.",
      "Rotating at the wrist or trunk instead of the shoulder.",
      "Using too much tension — this is a small stabilizer muscle.",
    ],
    safety: "Pain (not discomfort) means stop and reduce range or load. This is a prehab movement, not a max-effort lift.",
    alternatives: [{ id: "cable-face-pull", relation: "related" }],
    variations: [
      { name: "Side-lying external rotation", note: "Free-weight version with a light dumbbell." },
      { name: "90/90 external rotation", note: "Upper arm parallel to the floor; more range." },
    ],
    source: "seeded",
  },

  // ───────────────────────────── BACK ─────────────────────────────
  {
    id: "deadlift",
    name: "Deadlift",
    category: "compound",
    pattern: "hinge",
    equipment: ["olympic_barbell"],
    difficulty: "advanced",
    primary: ["MUS-00013", "MUS-00024"],
    secondary: ["MUS-00031", "MUS-00009", "MUS-00008"],
    stabilizers: ["MUS-00023", "MUS-00037", "MUS-00018"],
    unilateral: false,
    startingPosition:
      "Bar over mid-foot, hip-width stance. Hinge down, grip just outside the shins, spine long, hips higher than knees.",
    steps: [
      "Pull the slack out of the bar and brace the entire trunk.",
      "Drive the floor away: hips and shoulders rise together, bar stays against the legs.",
      "Stand tall to full hip extension without leaning back.",
      "Hinge the bar back down by pushing the hips behind you, keeping it in contact with the legs.",
      "Reset the brace and position before the next rep.",
    ],
    breathing: "Brace hard before every rep; exhale at the top, reset, then re-brace.",
    mechanics:
      "Hip joint: powerful extension from a deep hinge. Knee joint: extension. Spine: isometric extension resisting flexion. Erector spinae and glutes are the engines, lats keep the bar close.",
    rangeOfMotion: "Bar from floor (or just below the knees in Romanian style) to full standing hip extension.",
    mistakes: [
      "Rounding the lower back under load.",
      "Jerking the bar off the floor instead of pulling the slack out first.",
      "Hyperextending the hips and shrugging at the top.",
    ],
    safety: "Master the hip hinge with a light load or PVC pipe first. Stop the set when spinal position degrades.",
    alternatives: [
      { id: "romanian-deadlift", relation: "similar-movement" },
      { id: "hyperextension", relation: "related" },
      { id: "lying-leg-curl", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Romanian deadlift", note: "Knee stays soft; hamstring and glute emphasis." },
      { name: "Trap bar deadlift", note: "More upright torso; friendlier for the lower back." },
      { name: "Sumo deadlift", note: "Wide stance; more adductor and quad involvement." },
    ],
    source: "seeded",
  },
  {
    id: "barbell-row",
    name: "Barbell Row",
    category: "compound",
    pattern: "horizontal-pull",
    equipment: ["olympic_barbell"],
    difficulty: "intermediate",
    primary: ["MUS-00009", "MUS-00010"],
    secondary: ["MUS-00008", "MUS-00012", "MUS-00014"],
    stabilizers: ["MUS-00013", "MUS-00018"],
    unilateral: false,
    startingPosition:
      "Hinge to roughly 45° (or torso parallel for Pendlay style), bar hanging at arm's length, spine neutral.",
    steps: [
      "Brace the trunk and fix the torso angle before the first pull.",
      "Row the bar to the lower ribs / upper abdomen, driving the elbows up and back.",
      "Squeeze the shoulder blades together at the top.",
      "Lower under control to full arm extension without losing torso angle.",
      "Re-brace whenever the torso starts to rise or bounce.",
    ],
    breathing: "Inhale and brace before each rep; exhale at the top of the row.",
    mechanics:
      "Shoulder joint: extension and adduction pulling the elbow toward the hip; scapulae retract. Elbows stay bent — the biceps assist. Trunk extensors hold the hinge isometrically.",
    rangeOfMotion: "Bar from fully extended arms to contact at the torso, elbows passing behind the body line.",
    mistakes: [
      "Using the hips to bounce the bar up.",
      "Rowing toward the chest with flared elbows only.",
      "Torso rising toward vertical as the set gets heavy.",
    ],
    safety: "Lower back fatigue ends the set — once the brace fails, the spine does the work instead of the back muscles.",
    alternatives: [
      { id: "seated-cable-row", relation: "similar-movement" },
      { id: "pull-up", relation: "same-primary-muscle" },
      { id: "suspension-trainer-row", relation: "similar-movement" },
    ],
    variations: [
      { name: "Underhand row", note: "More biceps and lower-lat line of pull." },
      { name: "Chest-supported row", note: "Removes lower-back fatigue entirely." },
      { name: "Pendlay row", note: "Dead-stop from the floor each rep." },
    ],
    source: "seeded",
  },
  {
    id: "pull-up",
    name: "Pull-Up",
    category: "compound",
    pattern: "vertical-pull",
    equipment: ["pullup_bar"],
    difficulty: "intermediate",
    primary: ["MUS-00009", "MUS-00012"],
    secondary: ["MUS-00008", "MUS-00014", "MUS-00018"],
    stabilizers: ["MUS-00003", "MUS-00007", "MUS-00020"],
    unilateral: false,
    startingPosition: "Hang from a bar with a grip slightly wider than shoulder width, shoulder blades pulled down before the pull.",
    steps: [
      "Start from a dead hang with active shoulders (slight scapular depression).",
      "Drive the elbows down toward the hips and pull the chest toward the bar.",
      "Clear the bar with the chin without craning the neck.",
      "Lower under control to full extension.",
      "Avoid kipping or swinging between reps.",
    ],
    breathing: "Exhale on the way up, inhale on the controlled descent.",
    mechanics:
      "Shoulder joint: adduction and extension from overhead, elbow flexion to ~90°. Latissimus dorsi and teres major drive the pull; the serratus anterior stabilizes the scapula against the ribs.",
    rangeOfMotion: "From dead hang to chin over bar; the lats work through their full stretch at the bottom.",
    mistakes: [
      "Half-range reps that never reach the dead hang.",
      "Kipping or swinging for momentum.",
      "Shrugging into the ears at the bottom instead of staying active.",
    ],
    safety: "Use assistance bands or an eccentric-only version before jumping to full sets. Grip failure is the usual limiter — chalk up.",
    alternatives: [
      { id: "lat-pulldown", relation: "similar-movement" },
      { id: "seated-cable-row", relation: "related" },
      { id: "suspension-trainer-row", relation: "related" },
    ],
    variations: [
      { name: "Chin-up", note: "Underhand grip; more biceps brachii contribution." },
      { name: "Neutral-grip pull-up", note: "Shoulder-friendly joint position." },
      { name: "Band-assisted pull-up", note: "Progressive path to the first strict rep." },
    ],
    source: "seeded",
  },
  {
    id: "lat-pulldown",
    name: "Lat Pulldown",
    category: "compound",
    pattern: "vertical-pull",
    equipment: ["lat_pulldown_machine", "selectorized_machine", "cable_high"],
    difficulty: "beginner",
    primary: ["MUS-00009"],
    secondary: ["MUS-00012", "MUS-00014", "MUS-00008"],
    stabilizers: ["MUS-00003", "MUS-00010"],
    unilateral: false,
    startingPosition:
      "Sit with thighs snug under the pads, grip the bar a little wider than shoulder width, arms fully extended.",
    steps: [
      "Depress the shoulder blades first — start the pull from the armpits.",
      "Pull the bar down to the upper chest, driving elbows down and slightly back.",
      "Squeeze the lats at the bottom for a beat.",
      "Let the bar rise to full extension, keeping the torso angle constant.",
      "No excessive leaning back to finish reps.",
    ],
    breathing: "Exhale pulling down, inhale on the return.",
    mechanics:
      "Shoulder joint: adduction from an overhead position with elbow flexion; scapulae depress and retract slightly. Mirrors the pull-up with adjustable load.",
    rangeOfMotion: "Bar from full overhead stretch to the upper chest line.",
    mistakes: [
      "Leaning far back and pulling to the sternum like a row.",
      "Pulling behind the neck — no benefit, joint risk.",
      "Yanking the stack with momentum.",
    ],
    safety: "Adjust thigh pads so the body does not lift out of the seat under load.",
    alternatives: [
      { id: "pull-up", relation: "similar-movement" },
      { id: "seated-cable-row", relation: "related" },
    ],
    variations: [
      { name: "Neutral-grip pulldown", note: "Parallel handles; easier on the shoulders." },
      { name: "Single-arm pulldown", note: "Unilateral lat work with greater range." },
    ],
    source: "seeded",
  },
  {
    id: "seated-cable-row",
    name: "Seated Cable Row",
    category: "compound",
    pattern: "horizontal-pull",
    equipment: ["cable_low", "selectorized_machine"],
    difficulty: "beginner",
    primary: ["MUS-00009", "MUS-00010"],
    secondary: ["MUS-00008", "MUS-00014", "MUS-00012"],
    stabilizers: ["MUS-00013", "MUS-00023"],
    unilateral: false,
    startingPosition:
      "Seated facing the low pulley, knees softly bent, holding the attachment with arms extended and back tall.",
    steps: [
      "Pull the handle to the lower abdomen, elbows driving back and down.",
      "Retract the shoulder blades fully at the end of the pull.",
      "Return along the same path until the arms are extended and the lats stretch.",
      "Keep the torso upright — no rowing with the lower back.",
    ],
    breathing: "Exhale on the pull, inhale on the return.",
    mechanics:
      "Shoulder extension/adduction pulling the elbow past the body, scapular retraction at the top, elbow flexion throughout. Constant cable tension differs from barbell rows.",
    rangeOfMotion: "Handle from full stretch to abdominal contact, shoulder blades squeezed together.",
    mistakes: [
      "Rocking the torso back and forth like a rowing machine.",
      "Shrugging the shoulders to finish the pull.",
      "Cutting the forward stretch short to keep tension constant.",
    ],
    safety: "Keep the lower back neutral; forward rounding at full stretch under load is the main risk.",
    alternatives: [
      { id: "barbell-row", relation: "similar-movement" },
      { id: "suspension-trainer-row", relation: "similar-movement" },
      { id: "pull-up", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Close-grip (V-handle) row", note: "Elbows in; strong lat contraction." },
      { name: "Wide-grip row", note: "Elbows out; more upper back and rhomboid work." },
    ],
    source: "seeded",
  },
  {
    id: "band-pull-apart",
    name: "Band Pull-Apart",
    category: "isolation",
    pattern: "horizontal-pull",
    equipment: ["resistance_bands", "resistance_tubes"],
    difficulty: "beginner",
    primary: ["MUS-00010"],
    secondary: ["MUS-00011", "MUS-00006", "MUS-00008"],
    stabilizers: ["MUS-00007", "MUS-00020"],
    unilateral: false,
    startingPosition:
      "Hold a band at shoulder height with an overhand grip, hands shoulder-width, arms straight in front of you.",
    steps: [
      "Keep the elbows locked straight and the shoulders down.",
      "Pull the band apart by squeezing the shoulder blades together.",
      "Bring the band to the chest, arms ending in a T shape.",
      "Pause briefly at the strongest contraction.",
      "Return slowly with the band under tension the whole time.",
    ],
    breathing: "Exhale pulling apart, inhale returning.",
    mechanics:
      "Scapular retraction with shoulder horizontal abduction; rhomboid major and minor draw the blades together, the rear delts abduct the arms.",
    rangeOfMotion: "Arms from extended in front to a wide T at chest height, blades fully retracted.",
    mistakes: [
      "Shrugging the shoulders up to finish the rep.",
      "Bending the elbows and rowing instead of pulling apart.",
      "Using a band tension too heavy to control the return.",
    ],
    safety: "High reps, controlled tempo — this is a posture builder, not a max lift.",
    alternatives: [
      { id: "seated-cable-row", relation: "related" },
      { id: "reverse-pec-deck", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Overhand vs underhand grip", note: "Underhand adds biceps and slightly different rear-delt line." },
      { name: "High-to-low pull-apart", note: "Angle the band downward for more lower-trap work." },
    ],
    source: "seeded",
  },
  {
    id: "dumbbell-shrug",
    name: "Dumbbell Shrug",
    category: "isolation",
    pattern: "horizontal-pull",
    equipment: ["dumbbells", "olympic_barbell"],
    difficulty: "beginner",
    primary: ["MUS-00008"],
    secondary: ["MUS-00018"],
    stabilizers: ["MUS-00007"],
    unilateral: false,
    startingPosition: "Stand tall with a dumbbell in each hand at your sides, arms fully relaxed.",
    steps: [
      "Elevate the shoulders straight up toward the ears.",
      "Hold the top briefly with a hard trap squeeze.",
      "Lower under control to a full relaxed hang.",
      "No rolling — straight up, straight down.",
    ],
    breathing: "Exhale up, inhale down.",
    mechanics:
      "Scapular elevation against load. The upper trapezius fibres lift the shoulder girdle; the arms hang passively.",
    rangeOfMotion: "Shoulders from fully relaxed to shrugged toward the ears — a short, deliberate arc.",
    mistakes: [
      "Rolling the shoulders in circles.",
      "Using the biceps to curl the weight.",
      "Cutting the bottom stretch short between reps.",
    ],
    safety: "Keep the neck neutral; do not push the chin forward at the top.",
    alternatives: [{ id: "cable-face-pull", relation: "related" }],
    variations: [
      { name: "Barbell shrug", note: "Heavier loading, grip may limit first." },
      { name: "Behind-the-back shrug", note: "Slightly different line of pull." },
    ],
    source: "seeded",
  },
  {
    id: "hyperextension",
    name: "Back Extension (Hyperextension)",
    category: "isolation",
    pattern: "hinge",
    equipment: ["hyperextension_bench", "bodyweight"],
    difficulty: "beginner",
    primary: ["MUS-00013"],
    secondary: ["MUS-00024", "MUS-00031"],
    stabilizers: ["MUS-00023"],
    unilateral: false,
    startingPosition:
      "Set the pad so it sits at the hip crease. Anchor the feet and let the torso hang down from the hips.",
    steps: [
      "Cross the arms on the chest (or hold a plate when stronger).",
      "Round down slightly at the bottom to load the erectors, then extend.",
      "Rise until the body forms a straight line — do not over-arch past neutral.",
      "Squeeze the glutes at the top of each rep.",
    ],
    breathing: "Inhale down, exhale up.",
    mechanics:
      "Spinal extension from a flexed position around the hip pivot; hip extension assists. Erector spinae extend the trunk, glutes and hamstrings stabilize the pelvis.",
    rangeOfMotion: "Torso from slightly below horizontal to neutral straight line with the legs.",
    mistakes: [
      "Swinging up past neutral into a hyperextended arch.",
      "Bouncing out of the bottom.",
      "Using the arms to pull the torso up.",
    ],
    safety: "Start bodyweight-only. The lower back responds to high-control reps, not max load.",
    alternatives: [
      { id: "romanian-deadlift", relation: "similar-movement" },
      { id: "deadlift", relation: "related" },
    ],
    variations: [
      { name: "45° back extension", note: "Less range; good starting version." },
      { name: "Glute-focused version", note: "Round the upper back and drive with the glutes." },
    ],
    source: "seeded",
  },
  {
    id: "suspension-trainer-row",
    name: "Suspension Trainer Row",
    category: "compound",
    pattern: "horizontal-pull",
    equipment: ["suspension_trainer"],
    difficulty: "beginner",
    primary: ["MUS-00009", "MUS-00010"],
    secondary: ["MUS-00008", "MUS-00014"],
    stabilizers: ["MUS-00020", "MUS-00003"],
    unilateral: false,
    startingPosition:
      "Hold the handles, walk the feet back, and lean back with the body in a straight line at your chosen angle.",
    steps: [
      "Brace the core so the body stays plank-straight.",
      "Pull the chest toward the handles, driving the elbows down and back.",
      "Squeeze the shoulder blades at the top.",
      "Lower with control to full arm extension.",
      "Steeper angle (more vertical) = easier; adjust to ability.",
    ],
    breathing: "Exhale pulling up, inhale lowering.",
    mechanics:
      "Closed-chain horizontal pull: shoulder extension and scapular retraction with elbow flexion against a portion of bodyweight.",
    rangeOfMotion: "Arms from full extension to chest at handle level.",
    mistakes: [
      "Hips sagging or piking.",
      "Cranking the wrists back.",
      "Leading with the chin instead of the chest.",
    ],
    safety: "Check anchor and strap condition before every set.",
    alternatives: [
      { id: "seated-cable-row", relation: "similar-movement" },
      { id: "barbell-row", relation: "similar-movement" },
    ],
    variations: [
      { name: "Single-arm row", note: "Unilateral with anti-rotation demand." },
      { name: "Feet-elevated row", note: "Progressively harder body angle." },
    ],
    source: "seeded",
  },

  // ────────────────────────── BICEPS / FOREARMS ──────────────────────────
  {
    id: "barbell-curl",
    name: "Barbell Curl",
    category: "isolation",
    pattern: "elbow-flexion",
    equipment: ["olympic_barbell", "ez_curl_bar", "straight_bar"],
    difficulty: "beginner",
    primary: ["MUS-00014"],
    secondary: ["MUS-00015", "MUS-00018"],
    stabilizers: ["MUS-00019"],
    unilateral: false,
    startingPosition: "Stand tall holding the bar with an underhand grip at shoulder width, arms fully extended.",
    steps: [
      "Pin the elbows to the ribs — they stay fixed all set.",
      "Curl the bar toward the shoulders in a smooth arc.",
      "Squeeze at the top without leaning back.",
      "Lower slowly to full extension so the biceps stretch.",
    ],
    breathing: "Exhale curling up, inhale lowering.",
    mechanics:
      "Elbow joint: flexion from full extension, forearm supinated throughout. Biceps brachii is the prime mover; brachialis works underneath.",
    rangeOfMotion: "From full arm extension to forearm meeting the upper arm, elbow angle constant.",
    mistakes: [
      "Swinging the torso to start the rep.",
      "Elbows drifting forward, turning it into a front raise.",
      "Half reps at the bottom that skip the stretched position.",
    ],
    safety: "EZ bar variant eases wrist strain for many lifters.",
    alternatives: [
      { id: "dumbbell-hammer-curl", relation: "same-primary-muscle" },
      { id: "incline-dumbbell-curl", relation: "same-primary-muscle" },
      { id: "reverse-curl", relation: "related" },
    ],
    variations: [
      { name: "EZ-bar curl", note: "Angled grip reduces wrist stress." },
      { name: "Cheat-and-recover", note: "Advanced overload technique — small assisted heave, strict lowering." },
    ],
    source: "seeded",
  },
  {
    id: "dumbbell-hammer-curl",
    name: "Dumbbell Hammer Curl",
    category: "isolation",
    pattern: "elbow-flexion",
    equipment: ["dumbbells", "adjustable_dumbbells"],
    difficulty: "beginner",
    primary: ["MUS-00016", "MUS-00014"],
    secondary: ["MUS-00015"],
    stabilizers: ["MUS-00018"],
    unilateral: false,
    startingPosition: "Stand with a dumbbell in each hand, palms facing your body (neutral grip), arms extended.",
    steps: [
      "Keep the palms facing each other for the whole rep — no rotation.",
      "Curl both dumbbells up as if hammering nails.",
      "Squeeze at the top with the thumb up.",
      "Lower slowly to full extension.",
    ],
    breathing: "Exhale up, inhale down.",
    mechanics:
      "Elbow flexion with a neutral grip, which shifts demand toward the brachialis and brachioradialis while the biceps still work.",
    rangeOfMotion: "Full arm extension to the dumbbell at shoulder height, thumb-up grip throughout.",
    mistakes: [
      "Swinging the dumbbells with the torso.",
      "Rotating the wrists into a supinated curl.",
    ],
    safety: "Keep the wrists straight and stacked over the forearm.",
    alternatives: [
      { id: "barbell-curl", relation: "same-primary-muscle" },
      { id: "reverse-curl", relation: "related" },
    ],
    variations: [
      { name: "Alternating hammer curl", note: "One arm at a time for focus." },
      { name: "Cross-body hammer curl", note: "Curl toward the opposite shoulder." },
    ],
    source: "seeded",
  },
  {
    id: "incline-dumbbell-curl",
    name: "Incline Dumbbell Curl",
    category: "isolation",
    pattern: "elbow-flexion",
    equipment: ["dumbbells", "adjustable_dumbbells", "bench"],
    difficulty: "intermediate",
    primary: ["MUS-00014"],
    secondary: ["MUS-00015"],
    stabilizers: ["MUS-00007"],
    unilateral: false,
    startingPosition:
      "Lie back on a 45–60° incline bench with arms hanging straight down, holding dumbbells with palms forward.",
    steps: [
      "Let the arms hang fully behind the torso line — this pre-stretches the long head.",
      "Curl the dumbbells up without letting the elbows travel forward.",
      "Squeeze at the top, keeping the shoulders pinned back.",
      "Lower slowly through the stretched bottom position.",
    ],
    breathing: "Exhale up, inhale down.",
    mechanics:
      "Elbow flexion from a shoulder-extended position, which places the biceps long head under stretch and biases its fibres. Brachialis assists.",
    rangeOfMotion: "Arms hanging behind the body to full curl; the bottom stretch is the signature of this variation.",
    mistakes: [
      "Elbows creeping forward to make the rep easier.",
      "Sitting too upright, losing the stretch.",
      "Swinging at the bottom of the rep.",
    ],
    safety: "Lighter weight than standing curls — the stretched position is demanding on the tendon.",
    alternatives: [
      { id: "barbell-curl", relation: "same-primary-muscle" },
      { id: "dumbbell-hammer-curl", relation: "related" },
    ],
    variations: [
      { name: "Single-arm incline curl", note: "Unilateral focus with the free hand for balance." },
    ],
    source: "seeded",
  },
  {
    id: "concentration-curl",
    name: "Concentration Curl",
    category: "isolation",
    pattern: "elbow-flexion",
    equipment: ["dumbbells"],
    difficulty: "beginner",
    primary: ["MUS-00014"],
    secondary: ["MUS-00015"],
    stabilizers: [],
    unilateral: true,
    startingPosition:
      "Sit on a bench, elbow braced against the inner thigh of the same side, dumbbell hanging toward the floor.",
    steps: [
      "Curl the dumbbell up with the elbow locked in place against the thigh.",
      "Squeeze hard at the top and turn the pinky slightly inward for extra contraction.",
      "Lower with a slow, deliberate negative.",
      "Keep the torso still and the shoulder out of the movement.",
    ],
    breathing: "Exhale up, inhale down.",
    mechanics:
      "Strict single-arm elbow flexion with the shoulder eliminated as a cheat path — maximal biceps isolation with a fixed origin.",
    rangeOfMotion: "Full hang to full flexion, upper arm fixed vertical.",
    mistakes: [
      "Leaning the torso over the arm to assist.",
      "Letting the elbow slide off the thigh.",
    ],
    safety: "Choose a dumbbell you can lower for 3 seconds — the strict position forgives nothing.",
    alternatives: [
      { id: "dumbbell-hammer-curl", relation: "same-primary-muscle" },
      { id: "barbell-curl", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Standing concentration curl", note: "Brace the elbow against the torso instead of the thigh." },
    ],
    source: "seeded",
  },
  {
    id: "reverse-curl",
    name: "Reverse Curl",
    category: "isolation",
    pattern: "elbow-flexion",
    equipment: ["ez_curl_bar", "straight_bar", "dumbbells"],
    difficulty: "beginner",
    primary: ["MUS-00019", "MUS-00016"],
    secondary: ["MUS-00014"],
    stabilizers: ["MUS-00018"],
    unilateral: false,
    startingPosition: "Stand holding a bar with an overhand (pronated) grip, shoulder width, arms extended.",
    steps: [
      "Keep the wrists locked straight — no bending backward.",
      "Curl the bar up with the palms facing down the entire time.",
      "Pause at the top with the forearms contracted.",
      "Lower slowly to full extension.",
    ],
    breathing: "Exhale up, inhale down.",
    mechanics:
      "Elbow flexion with a pronated grip: the biceps lose leverage, shifting load to the brachioradialis and forearm extensors, which isometrically hold the wrist.",
    rangeOfMotion: "Full extension to full flexion with the wrist in neutral the whole way.",
    mistakes: [
      "Bending the wrists back under the bar (common cause of forearm pain).",
      "Swinging with the hips.",
    ],
    safety: "Use an EZ bar and lighter load; the pronated grip is inherently weaker.",
    alternatives: [
      { id: "dumbbell-hammer-curl", relation: "related" },
      { id: "wrist-curl", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Cable reverse curl", note: "Constant tension profile." },
      { name: "Hammer-to-reverse curl", note: "Rotate grip mid-rep for both heads of demand." },
    ],
    source: "seeded",
  },
  {
    id: "wrist-curl",
    name: "Wrist Curl",
    category: "isolation",
    pattern: "wrist-flexion",
    equipment: ["dumbbells", "straight_bar"],
    difficulty: "beginner",
    primary: ["MUS-00018"],
    secondary: [],
    stabilizers: ["MUS-00016"],
    unilateral: false,
    startingPosition:
      "Kneel beside a bench holding a light bar, forearms resting on the pad with wrists hanging past the edge, palms up.",
    steps: [
      "Let the wrists extend fully so the bar rolls to the fingertips.",
      "Curl the wrists up as high as possible, fingers tightening around the bar.",
      "Pause at the top contraction.",
      "Lower slowly through full extension.",
    ],
    breathing: "Exhale up, inhale down.",
    mechanics:
      "Pure wrist (radiocarpal) joint flexion against load; the finger flexors assist through gripping. Forearm stays fixed on the pad.",
    rangeOfMotion: "Wrist from full extension to full flexion through a small but complete arc.",
    mistakes: [
      "Lifting the elbows or forearms off the pad.",
      "Loading too heavy and losing the end ranges.",
    ],
    safety: "High reps, light weight. This is a small joint — leave ego at the door.",
    alternatives: [
      { id: "reverse-curl", relation: "related" },
    ],
    variations: [
      { name: "Reverse wrist curl", note: "Palms down; targets the extensor side." },
      { name: "Behind-the-back wrist curl", note: "Standing version with a bar." },
    ],
    source: "seeded",
  },

  // ─────────────────────────── TRICEPS ───────────────────────────
  {
    id: "close-grip-bench-press",
    name: "Close-Grip Bench Press",
    category: "compound",
    pattern: "elbow-extension",
    equipment: ["olympic_barbell", "bench"],
    difficulty: "intermediate",
    primary: ["MUS-00017"],
    secondary: ["MUS-00001", "MUS-00004"],
    stabilizers: ["MUS-00007", "MUS-00020"],
    unilateral: false,
    startingPosition:
      "Set up like a bench press but grip the bar inside shoulder width (index fingers roughly on the smooth ring marks).",
    steps: [
      "Unrack and lower the bar to the lower chest with elbows tucked tight to the ribs.",
      "Touch lightly and press up keeping the elbows tracking under the bar.",
      "Lock out without hyperextending.",
      "Keep the wrists stacked over the elbows — a narrow grip punishes a bent wrist.",
    ],
    breathing: "Brace before lowering, exhale through the press.",
    mechanics:
      "Elbow extension as the prime action with shoulder horizontal adduction assisting. Narrow grip increases triceps leverage versus the wide-grip bench.",
    rangeOfMotion: "Lower-chest touch to full lockout, elbows tracking close to the torso.",
    mistakes: [
      "Grip too narrow (inside 12 cm), loading the wrists badly.",
      "Flaring the elbows anyway, which defeats the variation.",
    ],
    safety: "Spotter recommended; the bar path is less stable than a standard press.",
    alternatives: [
      { id: "cable-triceps-pushdown", relation: "same-primary-muscle" },
      { id: "barbell-bench-press", relation: "related" },
    ],
    variations: [
      { name: "Spoto press", note: "Dead stop 2 cm above the chest; triceps-biased." },
      { name: "Board press", note: "Shortened range for overload." },
    ],
    source: "seeded",
  },
  {
    id: "cable-triceps-pushdown",
    name: "Cable Triceps Pushdown",
    category: "isolation",
    pattern: "elbow-extension",
    equipment: ["cable_high", "cable_adjustable"],
    difficulty: "beginner",
    primary: ["MUS-00017"],
    secondary: [],
    stabilizers: ["MUS-00019", "MUS-00018"],
    unilateral: false,
    startingPosition:
      "Face a high pulley with a rope or bar attachment, elbows pinned to the ribs, forearms up at ~90°.",
    steps: [
      "Extend the elbows fully, pushing the attachment down and slightly back toward the thighs.",
      "Spread the rope ends apart at lockout for a harder contraction (rope version).",
      "Hold the lockout for a beat.",
      "Return to 90° under control — shoulders stay still.",
    ],
    breathing: "Exhale pressing down, inhale on the return.",
    mechanics:
      "Elbow extension from ~90° with the shoulder fixed; cable tension keeps constant resistance. All three triceps heads work together.",
    rangeOfMotion: "Elbow from ~90° flexion to full extension, upper arm static at the ribs.",
    mistakes: [
      "Elbows drifting forward and the set becoming a leaning press-down.",
      "Hunching over the stack to use bodyweight.",
      "Half reps that never reach full lockout.",
    ],
    safety: "Keep the torso tall; if you must lean, the weight is too heavy.",
    alternatives: [
      { id: "close-grip-bench-press", relation: "same-primary-muscle" },
      { id: "overhead-dumbbell-extension", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Overhead cable extension", note: "Stretches the long head behind the head." },
      { name: "Single-arm pushdown", note: "Unilateral with a free hand for balance." },
    ],
    source: "seeded",
  },
  {
    id: "overhead-dumbbell-extension",
    name: "Overhead Dumbbell Extension",
    category: "isolation",
    pattern: "elbow-extension",
    equipment: ["dumbbells", "adjustable_dumbbells"],
    difficulty: "beginner",
    primary: ["MUS-00017"],
    secondary: [],
    stabilizers: ["MUS-00007", "MUS-00020"],
    unilateral: false,
    startingPosition:
      "Sit or stand holding one dumbbell with both hands overhead, cupping the top plate, elbows close to the ears.",
    steps: [
      "Lower the dumbbell behind the head by bending only the elbows.",
      "Descend until you feel a full triceps stretch — the elbows point up, not out.",
      "Extend back to the overhead lockout.",
      "Keep the ribs down; do not arch the lower back to lift the arms.",
    ],
    breathing: "Inhale lowering behind the head, exhale extending up.",
    mechanics:
      "Elbow extension from a shoulder-flexed (overhead) position, which pre-stretches the triceps long head across both joints it crosses.",
    rangeOfMotion: "Elbows from ~90–100° flexion behind the head to full overhead extension.",
    mistakes: [
      "Elbows flaring wide so it becomes a fly.",
      "Lower-back arch taking over the stability work.",
      "Cutting the behind-head stretch short.",
    ],
    safety: "Keep the load modest; the elbow is under stretch at the bottom of every rep.",
    alternatives: [
      { id: "cable-triceps-pushdown", relation: "same-primary-muscle" },
      { id: "close-grip-bench-press", relation: "related" },
    ],
    variations: [
      { name: "Single-arm overhead extension", note: "Unilateral, easy on the elbows." },
      { name: "Cable overhead extension", note: "Constant tension through the whole arc." },
    ],
    source: "seeded",
  },

  // ──────────────────────────── CORE ────────────────────────────
  {
    id: "hanging-leg-raise",
    name: "Hanging Leg Raise",
    category: "isolation",
    pattern: "spinal-flexion",
    equipment: ["pullup_bar"],
    difficulty: "advanced",
    primary: ["MUS-00020"],
    secondary: ["MUS-00021", "MUS-00022"],
    stabilizers: ["MUS-00003", "MUS-00018"],
    unilateral: false,
    startingPosition: "Hang from a pull-up bar with active shoulders and a braced trunk, legs together.",
    steps: [
      "Start by tilting the pelvis backward (posterior pelvic tilt) — this is the key to ab work, not hip flexion.",
      "Raise the legs toward the bar, curling the pelvis up as far as mobility allows.",
      "Lower slowly, resisting the swing.",
      "Reset to stillness before the next rep.",
    ],
    breathing: "Exhale as the legs rise, inhale on the controlled descent.",
    mechanics:
      "Lumbar flexion through posterior pelvic tilt with hip flexion assisting. Rectus abdominis curls the trunk; obliques prevent rotation.",
    rangeOfMotion: "From a still hang to legs at or above hip height with the pelvis curled under.",
    mistakes: [
      "Swinging and kipping the legs up.",
      "Only flexing the hips (psoas-dominant) with a flat pelvis.",
      "Arching the lower back at the bottom.",
    ],
    safety: "Start with knee raises; straight legs dramatically increase lumbar load and demand.",
    alternatives: [
      { id: "cable-crunch", relation: "same-primary-muscle" },
      { id: "plank", relation: "related" },
    ],
    variations: [
      { name: "Knee raise", note: "Bent knees; easier entry version." },
      { name: "Toes-to-bar", note: "Full range to the bar; advanced." },
      { name: "Captain's chair raise", note: "Back supported version." },
    ],
    source: "seeded",
  },
  {
    id: "cable-crunch",
    name: "Cable Crunch",
    category: "isolation",
    pattern: "spinal-flexion",
    equipment: ["cable_high", "cable_adjustable"],
    difficulty: "beginner",
    primary: ["MUS-00020"],
    secondary: ["MUS-00021", "MUS-00022"],
    stabilizers: ["MUS-00013"],
    unilateral: false,
    startingPosition:
      "Kneel facing a high pulley holding a rope behind the head, hips slightly back, spine neutral to start.",
    steps: [
      "Fix the hips in place — the crunch happens at the waist only.",
      "Curl the ribcage down toward the pelvis, rounding the midsection.",
      "Squeeze the abs hard at the bottom for a beat.",
      "Extend back up through a controlled arc without letting the cable drag you upright.",
    ],
    breathing: "Exhale crunching down, inhale rising.",
    mechanics:
      "Spinal flexion against cable tension with hips fixed; a true trunk-curl load rather than a hip-flexor movement.",
    rangeOfMotion: "Trunk from near upright to fully curled with the elbows approaching the thighs.",
    mistakes: [
      "Hinging at the hips, turning it into a bow.",
      "Pulling with the arms instead of curling the spine.",
      "Sitting back onto the heels mid-set.",
    ],
    safety: "Keep the neck neutral; do not yank the head down with the rope.",
    alternatives: [
      { id: "hanging-leg-raise", relation: "same-primary-muscle" },
      { id: "plank", relation: "related" },
    ],
    variations: [
      { name: "Standing cable crunch", note: "Same curl from a standing base." },
      { name: "Oblique cable crunch", note: "Angle the curl toward one side." },
    ],
    source: "seeded",
  },
  {
    id: "russian-twist",
    name: "Russian Twist",
    category: "isolation",
    pattern: "trunk-rotation",
    equipment: ["medicine_ball", "bodyweight"],
    difficulty: "beginner",
    primary: ["MUS-00021", "MUS-00022"],
    secondary: ["MUS-00020"],
    stabilizers: ["MUS-00023", "MUS-00037"],
    unilateral: false,
    startingPosition:
      "Sit with knees bent, heels light on the floor, holding a medicine ball at chest height, trunk leaned back ~45°.",
    steps: [
      "Brace the core and hold the lean angle constant.",
      "Rotate the arms and ball from one side to the other, driving with the ribcage.",
      "Touch (or approach) the floor beside each hip.",
      "Keep the shoulders down — no shrugging to reach further.",
    ],
    breathing: "Exhale each rotation, inhale through the centre.",
    mechanics:
      "Trunk rotation around a leaned-back base; internal and external obliques work as alternating movers and stabilizers.",
    rangeOfMotion: "Arms sweeping roughly 90° each side while the trunk angle stays fixed.",
    mistakes: [
      "Only swinging the arms while the torso stays square.",
      "Losing the lean and sitting upright mid-set.",
      "Slamming the ball down at each side.",
    ],
    safety: "Keep the lower back long, not rounded; elevate the feet only if the position stays comfortable.",
    alternatives: [
      { id: "cable-crunch", relation: "related" },
      { id: "dead-bug", relation: "related" },
    ],
    variations: [
      { name: "Feet-elevated twist", note: "Harder balance and oblique demand." },
      { name: "Band-resisted twist", note: "Anchor a band at chest height and rotate against it." },
    ],
    source: "seeded",
  },
  {
    id: "plank",
    name: "Plank",
    category: "isolation",
    pattern: "anti-extension",
    equipment: ["bodyweight"],
    difficulty: "beginner",
    primary: ["MUS-00023", "MUS-00020"],
    secondary: ["MUS-00021", "MUS-00013"],
    stabilizers: ["MUS-00024", "MUS-00037"],
    unilateral: false,
    startingPosition:
      "Forearms on the floor, elbows under shoulders, body forming a straight line from heels to head.",
    steps: [
      "Squeeze glutes and quads, tuck the pelvis slightly.",
      "Push the forearms into the floor and pull the elbows toward the toes (no movement, pure tension).",
      "Breathe shallowly while holding maximal bracing.",
      "End the set the moment the hips sag or the low back arches.",
    ],
    breathing: "Steady, shallow breathing — do not hold the breath.",
    mechanics:
      "Isometric anti-extension: the transverse abdominis and rectus resist lumbar extension gravity induces; glutes lock the pelvis.",
    rangeOfMotion: "None — a timed hold in one rigid position.",
    mistakes: [
      "Hips too high or sagging.",
      "Holding for time after form has failed.",
      "Holding the breath.",
    ],
    safety: "Quality beats duration: three crisp 30-second holds beat one sloppy 90-second hold.",
    alternatives: [
      { id: "dead-bug", relation: "same-primary-muscle" },
      { id: "cable-crunch", relation: "related" },
    ],
    variations: [
      { name: "Side plank", note: "Loads the obliques and hip abductors laterally." },
      { name: "Plank pull-through", note: "Slide a weight across under the body; anti-rotation." },
      { name: "Long-lever plank", note: "Elbows further forward; significantly harder." },
    ],
    source: "seeded",
  },
  {
    id: "dead-bug",
    name: "Dead Bug",
    category: "isolation",
    pattern: "anti-extension",
    equipment: ["bodyweight"],
    difficulty: "beginner",
    primary: ["MUS-00023"],
    secondary: ["MUS-00020"],
    stabilizers: ["MUS-00013"],
    unilateral: true,
    startingPosition:
      "Lie on your back, arms vertical toward the ceiling, hips and knees bent 90° (tabletop).",
    steps: [
      "Press the lower back gently into the floor and hold that contact all set.",
      "Extend the opposite arm and leg slowly toward the floor.",
      "Return to tabletop and switch sides.",
      "Move only as far as the low back can stay flat.",
    ],
    breathing: "Exhale slowly as the limbs extend — the breath is part of the brace.",
    mechanics:
      "Anti-extension core control: the transverse abdominis resists the lumbar arching that extending limbs would otherwise cause.",
    rangeOfMotion: "Limbs from tabletop to just above the floor, spine position unchanged.",
    mistakes: [
      "Letting the low back arch off the floor.",
      "Rushing the tempo.",
      "Holding the breath instead of slow exhales.",
    ],
    safety: "Reduce range before losing back contact — the range is a target, not a requirement.",
    alternatives: [
      { id: "plank", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Dead bug with band", note: "Hold a band between hands and feet for added pull into extension." },
      { name: "Wall dead bug", note: "Press limbs into a wall for constant feedback." },
    ],
    source: "seeded",
  },

  // ─────────────────────────── GLUTES ───────────────────────────
  {
    id: "barbell-hip-thrust",
    name: "Barbell Hip Thrust",
    category: "compound",
    pattern: "hip-thrust",
    equipment: ["olympic_barbell", "bench"],
    difficulty: "intermediate",
    primary: ["MUS-00024"],
    secondary: ["MUS-00025", "MUS-00031"],
    stabilizers: ["MUS-00013", "MUS-00037"],
    unilateral: false,
    startingPosition:
      "Upper back against a bench, bar padded across the hips, feet flat and shins vertical at the top of the rep.",
    steps: [
      "Tuck the chin and brace the ribs down.",
      "Drive through the heels to full hip extension, squeezing the glutes hard at the top.",
      "Torso finishes parallel to the floor with a straight hip-to-shoulder line.",
      "Lower with control, hovering the plates before the next rep.",
    ],
    breathing: "Exhale driving up, inhale lowering.",
    mechanics:
      "Pure hip extension against a horizontally loaded bar; gluteus maximus is the prime mover with hamstring assist. The bench fixes the torso pivot.",
    rangeOfMotion: "Hips from near-flexed bottom to full lockout with a glute squeeze.",
    mistakes: [
      "Overextending with the lower back instead of the glutes.",
      "Feet too far forward, turning it into a hamstring-dominant press.",
      "Neck craned up, breaking the rib-pelvis alignment.",
    ],
    safety: "Pad the bar. Keep the ribs down; lumbar hyperextension is the classic fault.",
    alternatives: [
      { id: "cable-kickback", relation: "same-primary-muscle" },
      { id: "dumbbell-lunge", relation: "related" },
      { id: "leg-press", relation: "related" },
    ],
    variations: [
      { name: "Single-leg hip thrust", note: "Unilateral, no bar needed to start." },
      { name: "Glute bridge", note: "Floor version with a shorter range." },
      { name: "Banded hip thrust", note: "Band over the knees adds abduction torque at the top." },
    ],
    source: "seeded",
  },
  {
    id: "cable-kickback",
    name: "Cable Glute Kickback",
    category: "isolation",
    pattern: "hip-thrust",
    equipment: ["cable_low", "cable_adjustable"],
    difficulty: "beginner",
    primary: ["MUS-00024", "MUS-00025"],
    secondary: ["MUS-00031"],
    stabilizers: ["MUS-00013", "MUS-00037"],
    unilateral: true,
    startingPosition:
      "Ankle cuff attached to a low pulley, stand facing the machine holding the frame, trunk slightly leaned forward.",
    steps: [
      "Brace the core and keep the pelvis level — no arching the low back.",
      "Kick the cuffed leg straight back until the glute fully contracts.",
      "Squeeze briefly at the end range.",
      "Return under control to the start, keeping tension.",
    ],
    breathing: "Exhale kicking back, inhale returning.",
    mechanics:
      "Single-leg hip extension against cable tension; gluteus maximus extends the hip, gluteus medius stabilizes the pelvis level.",
    rangeOfMotion: "Leg from under the hip to ~30–45° behind the body.",
    mistakes: [
      "Arching the lower back to gain range.",
      "Swinging the leg with momentum.",
      "Leaning further forward as the set fatigues.",
    ],
    safety: "Slow tempo over heavy weight; the hip pivot punishes momentum.",
    alternatives: [
      { id: "barbell-hip-thrust", relation: "same-primary-muscle" },
      { id: "band-lateral-walk", relation: "related" },
    ],
    variations: [
      { name: "Standing abduction kickback", note: "Kick slightly out to the side for upper-glute bias." },
      { name: "Quadruped band kickback", note: "Floor version with a mini band." },
    ],
    source: "seeded",
  },
  {
    id: "dumbbell-lunge",
    name: "Dumbbell Lunge",
    category: "compound",
    pattern: "squat",
    equipment: ["dumbbells", "adjustable_dumbbells"],
    difficulty: "beginner",
    primary: ["MUS-00027", "MUS-00024"],
    secondary: ["MUS-00031", "MUS-00037", "MUS-00029"],
    stabilizers: ["MUS-00025", "MUS-00020", "MUS-00034"],
    unilateral: true,
    startingPosition: "Stand tall with a dumbbell in each hand at your sides, feet hip-width apart.",
    steps: [
      "Step one leg forward into a long stride.",
      "Lower straight down until both knees bend to ~90°, torso upright.",
      "Keep the front shin close to vertical and the knee tracking over the foot.",
      "Drive through the front heel to stand back to the start.",
      "Alternate legs or complete all reps per side.",
    ],
    breathing: "Inhale down, exhale up.",
    mechanics:
      "Unilateral knee and hip extension from a split stance; the lead leg loads the quads and glutes, the rear leg stabilizes. Frontal-plane balance demands run through the hip abductors.",
    rangeOfMotion: "Rear knee to just above the floor; front thigh to parallel with the ground.",
    mistakes: [
      "Short steps that over-flex the front knee.",
      "Forward torso lean instead of an upright trunk.",
      "Front knee caving inward.",
    ],
    safety: "Master the split squat (static version) before walking lunges.",
    alternatives: [
      { id: "goblet-squat", relation: "same-primary-muscle" },
      { id: "leg-press", relation: "related" },
    ],
    variations: [
      { name: "Walking lunge", note: "Travelling version; more distance per set." },
      { name: "Rear-foot-elevated split squat", note: "Bulgarian split squat; heavier single-leg loading." },
      { name: "Reverse lunge", note: "Kinder to the knees for many lifters." },
    ],
    source: "seeded",
  },
  {
    id: "band-lateral-walk",
    name: "Band Lateral Walk",
    category: "isolation",
    pattern: "hip-abduction",
    equipment: ["resistance_bands"],
    difficulty: "beginner",
    primary: ["MUS-00025", "MUS-00038"],
    secondary: ["MUS-00024"],
    stabilizers: ["MUS-00020"],
    unilateral: true,
    startingPosition:
      "Loop a mini band above the knees or ankles, stand in a quarter-squat athletic stance with tension on the band.",
    steps: [
      "Keep the stance low and the band taut at all times.",
      "Step sideways 15–30 cm with the lead leg, resisting the band.",
      "Follow with the trailing leg to restore stance width.",
      "Travel several steps one way, then return the other way.",
    ],
    breathing: "Steady breathing throughout.",
    mechanics:
      "Alternating hip abduction against band resistance in a closed stance; gluteus medius is the prime mover with the TFL assisting.",
    rangeOfMotion: "Short lateral steps; the working range is the tension held between steps.",
    mistakes: [
      "Standing upright instead of staying in the quarter-squat.",
      "Letting the knees cave inward.",
      "Dragging the trailing foot without re-tensioning.",
    ],
    safety: "Keep the band below the knee if ankle tension compromises knee tracking.",
    alternatives: [
      { id: "cable-kickback", relation: "related" },
      { id: "machine-hip-abduction", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Band monster walk", note: "Diagonal steps forward and back for more glute max." },
      { name: "Clamshell", note: "Side-lying version for very weak or rehabbing hips." },
    ],
    source: "seeded",
  },

  // ─────────────────────────── QUADS ───────────────────────────
  {
    id: "back-squat",
    name: "Barbell Back Squat",
    category: "compound",
    pattern: "squat",
    equipment: ["olympic_barbell", "smith_machine"],
    difficulty: "advanced",
    primary: ["MUS-00027", "MUS-00024"],
    secondary: ["MUS-00029", "MUS-00028", "MUS-00037"],
    stabilizers: ["MUS-00013", "MUS-00023", "MUS-00025"],
    unilateral: false,
    startingPosition:
      "Bar on the upper traps (high bar) or across the rear delts (low bar), feet shoulder-width with toes slightly out.",
    steps: [
      "Brace the trunk hard and unrack the bar, stepping back to a stable stance.",
      "Break at the hips and knees together, descending as if between the feet.",
      "Descend until the hip crease reaches knee depth (or your safe mobility limit).",
      "Drive the floor apart and stand up to full hip and knee extension.",
      "Keep the whole foot loaded — weight spread across mid-foot.",
    ],
    breathing: "Big brace at the top, held through the descent; exhale near the top of each rep.",
    mechanics:
      "Simultaneous hip and knee extension from a deep flexed position; quadriceps extend the knees, glutes and hamstrings extend the hips. Trunk extensors hold the spine isometrically.",
    rangeOfMotion: "Full squat depth to standing lockout; quads work hardest in the bottom half.",
    mistakes: [
      "Knees caving inward under load.",
      "Heels lifting and weight shifting to the toes.",
      "Losing the brace so the chest collapses forward.",
    ],
    safety: "Train inside a rack with safety pins set below your deepest rep. Build depth progressively.",
    alternatives: [
      { id: "leg-press", relation: "similar-movement" },
      { id: "goblet-squat", relation: "similar-movement" },
      { id: "dumbbell-lunge", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Front squat", note: "Upright torso; more quad emphasis." },
      { name: "Goblet squat", note: "Held kettlebell; the best teaching version." },
      { name: "Box squat", note: "Sit to a box; builds depth confidence." },
    ],
    source: "seeded",
  },
  {
    id: "leg-press",
    name: "Leg Press",
    category: "compound",
    pattern: "squat",
    equipment: ["leg_press", "plate_loaded_machine", "selectorized_machine"],
    difficulty: "beginner",
    primary: ["MUS-00027", "MUS-00028", "MUS-00029"],
    secondary: ["MUS-00024", "MUS-00037"],
    stabilizers: [],
    unilateral: false,
    startingPosition:
      "Sit with back and hips fully against the pad, feet shoulder-width on the platform, knees tracking over the feet.",
    steps: [
      "Release the safeties and lower the platform by bending the knees toward the chest.",
      "Descend until the knees reach ~90° (or a comfortable controlled depth).",
      "Press through the whole foot to full extension without snapping the knees straight.",
      "Keep the lower back and hips glued to the pad throughout.",
    ],
    breathing: "Inhale lowering, exhale pressing.",
    mechanics:
      "Bilateral knee and hip extension along a fixed sled path; the seat angle removes trunk loading, isolating lower-body pushing.",
    rangeOfMotion: "Knees from ~90° (or deeper if controlled) to soft lockout.",
    mistakes: [
      "Hips lifting off the pad at depth, rounding the low back.",
      "Locking the knees hard at the top.",
      "Half-depth reps with excessive load.",
    ],
    safety: "Never place hands near the sled path; keep the hips on the pad at all times.",
    alternatives: [
      { id: "back-squat", relation: "similar-movement" },
      { id: "goblet-squat", relation: "similar-movement" },
    ],
    variations: [
      { name: "Single-leg press", note: "Unilateral strength balancing." },
      { name: "Calf raise on leg press", note: "Press with the toes for gastrocnemius work." },
    ],
    source: "seeded",
  },
  {
    id: "goblet-squat",
    name: "Goblet Squat",
    category: "compound",
    pattern: "squat",
    equipment: ["kettlebell", "dumbbells"],
    difficulty: "beginner",
    primary: ["MUS-00027", "MUS-00024"],
    secondary: ["MUS-00029", "MUS-00037"],
    stabilizers: ["MUS-00020", "MUS-00023", "MUS-00013"],
    unilateral: false,
    startingPosition:
      "Hold a kettlebell by the horns at chest height, elbows tucked, feet shoulder-width with toes slightly out.",
    steps: [
      "Sit down between the feet, keeping the torso tall and the bell close to the chest.",
      "Descend to a comfortable deep position with elbows tracking inside the knees.",
      "Pause briefly at the bottom.",
      "Drive through the whole foot back to standing.",
    ],
    breathing: "Inhale down, exhale up.",
    mechanics:
      "Knee and hip extension with a front-loaded counterweight that keeps the torso upright; front-loading biases the quads and demands core bracing.",
    rangeOfMotion: "Deep hip crease below knee level (mobility permitting) to standing lockout.",
    mistakes: [
      "Elbows flaring so the bell drifts from the chest.",
      "Heels rising at depth.",
      "Chest collapsing at the bottom.",
    ],
    safety: "Drop the bell forward if balance is lost — never fight a failing rep backward.",
    alternatives: [
      { id: "back-squat", relation: "similar-movement" },
      { id: "leg-press", relation: "similar-movement" },
    ],
    variations: [
      { name: "Double-kettlebell front squat", note: "Two bells; progression toward barbell work." },
      { name: "Heels-elevated goblet squat", note: "Improves depth for limited ankle mobility." },
    ],
    source: "seeded",
  },
  {
    id: "leg-extension",
    name: "Leg Extension",
    category: "isolation",
    pattern: "knee-extension",
    equipment: ["selectorized_machine"],
    difficulty: "beginner",
    primary: ["MUS-00027", "MUS-00029", "MUS-00028"],
    secondary: ["MUS-00030"],
    stabilizers: [],
    unilateral: false,
    startingPosition:
      "Sit in the machine with the pad on the lower shins just above the ankles, back fully against the seat.",
    steps: [
      "Extend the knees to a full but not snapped lockout.",
      "Squeeze the quads hard for a beat at the top.",
      "Lower slowly, resisting all the way down.",
      "Stop just before the weight stack touches to keep tension.",
    ],
    breathing: "Exhale extending, inhale lowering.",
    mechanics:
      "Open-chain knee extension only — the hip is fixed, so all torque loads the quadriceps through the patellar tendon.",
    rangeOfMotion: "Knee from ~90° to full extension; stop short of painful deep flexion if the knee is sensitive.",
    mistakes: [
      "Swinging the legs with momentum.",
      "Lifting the hips off the seat.",
      "Bouncing out of the bottom stretch.",
    ],
    safety: "Stop the set at any sharp kneecap pain; adjust the pad position before adding load.",
    alternatives: [
      { id: "goblet-squat", relation: "same-primary-muscle" },
      { id: "leg-press", relation: "related" },
    ],
    variations: [
      { name: "Single-leg extension", note: "Corrects side-to-side deficits." },
      { name: "Pause at lockout", note: "2-second top holds emphasize the VMO." },
    ],
    source: "seeded",
  },

  // ───────────────────────── HAMSTRINGS ─────────────────────────
  {
    id: "romanian-deadlift",
    name: "Romanian Deadlift",
    category: "compound",
    pattern: "hinge",
    equipment: ["olympic_barbell", "dumbbells"],
    difficulty: "intermediate",
    primary: ["MUS-00031", "MUS-00032", "MUS-00033"],
    secondary: ["MUS-00024", "MUS-00013"],
    stabilizers: ["MUS-00023", "MUS-00009"],
    unilateral: false,
    startingPosition:
      "Stand holding the bar at hip level, feet hip-width, knees slightly bent and fixed there.",
    steps: [
      "Push the hips back, letting the bar slide down the thighs.",
      "Keep the knees at the same soft angle — the hips do the moving.",
      "Descend until you feel a strong hamstring stretch (usually mid-shin).",
      "Drive the hips forward to stand, squeezing the glutes at the top.",
      "Keep the bar in contact with the legs all set.",
    ],
    breathing: "Inhale and brace at the top, exhale standing up.",
    mechanics:
      "Hip extension from a loaded stretch: hamstrings lengthen under load then shorten to extend the hip. Knee angle stays fixed, unlike a conventional deadlift.",
    rangeOfMotion: "Torso from standing to roughly 20° above parallel (hamstring mobility permitting).",
    mistakes: [
      "Squatting the weight down by bending the knees more.",
      "Rounding the lower back instead of stopping at the mobility limit.",
      "Letting the bar drift away from the legs.",
    ],
    safety: "Range is set by hamstring flexibility, not ambition — stop where the spine stays long.",
    alternatives: [
      { id: "lying-leg-curl", relation: "same-primary-muscle" },
      { id: "hyperextension", relation: "similar-movement" },
      { id: "deadlift", relation: "related" },
    ],
    variations: [
      { name: "Dumbbell RDL", note: "Same pattern with a friendlier grip." },
      { name: "Single-leg RDL", note: "Unilateral balance and hip stability." },
      { name: "B-stance RDL", note: "Biased toward one side with a kickstand." },
    ],
    source: "seeded",
  },
  {
    id: "lying-leg-curl",
    name: "Lying Leg Curl",
    category: "isolation",
    pattern: "knee-flexion",
    equipment: ["selectorized_machine", "plate_loaded_machine"],
    difficulty: "beginner",
    primary: ["MUS-00031", "MUS-00032", "MUS-00033"],
    secondary: ["MUS-00034"],
    stabilizers: [],
    unilateral: false,
    startingPosition:
      "Lie face down with the ankle pad just above the heels and the knees in line with the machine pivot.",
    steps: [
      "Curl the heels toward the glutes to full contraction.",
      "Point the toes slightly toward the shin (dorsiflexion) to increase hamstring recruitment.",
      "Lower slowly to full extension.",
      "Keep the hips pinned to the pad — no bridging.",
    ],
    breathing: "Exhale curling, inhale lowering.",
    mechanics:
      "Open-chain knee flexion; the hamstrings shorten from the knee end. Gastrocnemius assists since it also crosses the knee.",
    rangeOfMotion: "Knee from full extension to full flexion, hips stationary.",
    mistakes: [
      "Hips rising off the pad to help the curl.",
      "Fast bouncing reps.",
      "Cutting the eccentric short.",
    ],
    safety: "Adjust the pivot alignment before loading; a misaligned knee shears instead of curls.",
    alternatives: [
      { id: "nordic-hamstring-curl", relation: "same-primary-muscle" },
      { id: "romanian-deadlift", relation: "related" },
    ],
    variations: [
      { name: "Seated leg curl", note: "Hip flexed; more long-head stretch under load." },
      { name: "Single-leg curl", note: "Unilateral deficit hunting." },
    ],
    source: "seeded",
  },
  {
    id: "nordic-hamstring-curl",
    name: "Nordic Hamstring Curl",
    category: "isolation",
    pattern: "knee-flexion",
    equipment: ["bodyweight"],
    difficulty: "advanced",
    primary: ["MUS-00031", "MUS-00032", "MUS-00033"],
    secondary: [],
    stabilizers: ["MUS-00020", "MUS-00013"],
    unilateral: false,
    startingPosition:
      "Kneel with the ankles anchored (partner, pads or loaded barbell), body upright from knees to head.",
    steps: [
      "Lean the whole body forward from the knees as slowly as possible.",
      "Resist the descent with the hamstrings for as long as possible.",
      "Catch the fall with the hands and push lightly off the floor.",
      "Pull back up (or reset to the start and repeat).",
    ],
    breathing: "Steady breathing; exhale on the pull back up.",
    mechanics:
      "An eccentric knee-flexion demand: the hamstrings lengthen against the bodyweight lever from a fixed knee pivot.",
    rangeOfMotion: "From upright kneeling to as far toward the floor as control allows.",
    mistakes: [
      "Hinging at the hips instead of keeping the body straight.",
      "Dropping uncontrolled into the floor.",
    ],
    safety: "Extremely demanding — start with band assistance or partial ranges. Proven injury-prevention staple when progressed gradually.",
    alternatives: [
      { id: "lying-leg-curl", relation: "same-primary-muscle" },
      { id: "romanian-deadlift", relation: "related" },
    ],
    variations: [
      { name: "Band-assisted nordic", note: "Band around the chest reduces effective load." },
      { name: "Partner nordic", note: "Partner holds the ankles; classic team-sport version." },
    ],
    source: "seeded",
  },

  // ─────────────────────────── CALVES / SHIN ───────────────────────────
  {
    id: "standing-calf-raise",
    name: "Standing Calf Raise",
    category: "isolation",
    pattern: "ankle-plantarflexion",
    equipment: ["dumbbells", "bodyweight", "selectorized_machine", "smith_machine"],
    difficulty: "beginner",
    primary: ["MUS-00034"],
    secondary: ["MUS-00035"],
    stabilizers: [],
    unilateral: false,
    startingPosition:
      "Stand with the balls of the feet on a raised edge, heels hanging off, holding a dumbbell or in a machine.",
    steps: [
      "Lower the heels to a deep calf stretch at the bottom.",
      "Press up onto the toes as high as possible.",
      "Squeeze hard at the top for a full second.",
      "Lower slowly through the full range to the stretch.",
    ],
    breathing: "Exhale rising, inhale lowering.",
    mechanics:
      "Ankle plantar flexion with straight knees, which keeps the gastrocnemius under tension across both joints it crosses.",
    rangeOfMotion: "Heels from deep below the platform to maximal toe-up height.",
    mistakes: [
      "Short bouncy reps without the bottom stretch.",
      "Bending the knees to push with the quads.",
    ],
    safety: "Full stretch plus full contraction beats heavy half reps for both growth and tendon health.",
    alternatives: [
      { id: "seated-calf-raise", relation: "same-primary-muscle" },
      { id: "leg-press", relation: "related" },
    ],
    variations: [
      { name: "Single-leg calf raise", note: "Unilateral, no machine needed." },
      { name: "Donkey calf raise", note: "Hips flexed forward; greater gastroc stretch." },
    ],
    source: "seeded",
  },
  {
    id: "seated-calf-raise",
    name: "Seated Calf Raise",
    category: "isolation",
    pattern: "ankle-plantarflexion",
    equipment: ["selectorized_machine", "plate_loaded_machine"],
    difficulty: "beginner",
    primary: ["MUS-00035"],
    secondary: ["MUS-00034"],
    stabilizers: [],
    unilateral: false,
    startingPosition:
      "Sit with the knee pads secured, balls of the feet on the platform, heels hanging off.",
    steps: [
      "Lower the heels to a full stretch.",
      "Press through the balls of the feet to maximal height.",
      "Pause at the top contraction.",
      "Lower slowly through the whole range.",
    ],
    breathing: "Exhale pressing, inhale lowering.",
    mechanics:
      "Ankle plantar flexion with the knees bent ~90°, which slackens the gastrocnemius and shifts the work to the soleus beneath it.",
    rangeOfMotion: "Full heel drop to full toe rise with the knees fixed.",
    mistakes: [
      "Bouncing out of the bottom stretch.",
      "Lifting the hips or using the legs to press.",
    ],
    safety: "Higher reps suit the endurance-oriented soleus.",
    alternatives: [
      { id: "standing-calf-raise", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "Single-leg seated raise", note: "Unilateral focus." },
    ],
    source: "seeded",
  },
  {
    id: "tibialis-raise",
    name: "Tibialis Raise",
    category: "isolation",
    pattern: "ankle-dorsiflexion",
    equipment: ["bodyweight", "resistance_bands"],
    difficulty: "beginner",
    primary: ["MUS-00036"],
    secondary: [],
    stabilizers: [],
    unilateral: false,
    startingPosition:
      "Sit on a bench with heels on the floor and toes free, or stand with your back near a wall for support.",
    steps: [
      "Pull the toes up toward the shin as high as possible (dorsiflexion).",
      "Hold the top for a beat.",
      "Lower the toes slowly to the start.",
      "Optional: loop a band around the foot and anchor it behind for added resistance.",
    ],
    breathing: "Exhale raising the toes, inhale lowering.",
    mechanics:
      "Ankle dorsiflexion against gravity or band resistance; the tibialis anterior lifts the foot at the ankle joint.",
    rangeOfMotion: "Toes from hanging down to maximally pulled toward the shin.",
    mistakes: [
      "Rocking the whole foot off the floor instead of articulating the ankle.",
      "Rushing tiny reps.",
    ],
    safety: "High reps, light load — this muscle balances the calves and protects the shins.",
    alternatives: [],
    variations: [
      { name: "Wall tibialis raise", note: "Lean against a wall and raise the toes against your bodyweight." },
      { name: "Kneeling tibialis raise", note: "Kneel and rock back onto the heels for a loaded stretch." },
    ],
    source: "seeded",
  },

  // ─────────────────────── ADDUCTORS / ABDUCTORS ───────────────────────
  {
    id: "cable-hip-adduction",
    name: "Cable Hip Adduction",
    category: "isolation",
    pattern: "hip-adduction",
    equipment: ["cable_low", "cable_adjustable"],
    difficulty: "beginner",
    primary: ["MUS-00037"],
    secondary: [],
    stabilizers: ["MUS-00025"],
    unilateral: true,
    startingPosition:
      "Ankle cuff on a low pulley, stand side-on to the machine, cuffed leg nearest to and slightly behind the anchor.",
    steps: [
      "Stand tall and brace; keep the torso upright.",
      "Pull the cuffed leg across the midline of the body toward the standing leg.",
      "Squeeze the inner thigh at peak contraction.",
      "Return slowly, letting the leg travel out to the start position.",
    ],
    breathing: "Exhale pulling in, inhale returning.",
    mechanics:
      "Hip adduction around a fixed pelvis; the adductor group pulls the femur toward the midline against cable tension.",
    rangeOfMotion: "Leg from an abducted start position to crossing the midline.",
    mistakes: [
      "Leaning away from the machine to use momentum.",
      "Rotating the whole pelvis instead of moving the leg.",
    ],
    safety: "Keep the range comfortable; adductor strains usually come from forced end-range loads.",
    alternatives: [
      { id: "machine-hip-abduction", relation: "related" },
      { id: "dumbbell-lunge", relation: "related" },
    ],
    variations: [
      { name: "Standing cross-body adduction", note: "Slightly higher cable for a longer lever arm." },
    ],
    source: "seeded",
  },
  {
    id: "cable-hip-abduction",
    name: "Cable Hip Abduction (Standing)",
    category: "isolation",
    pattern: "hip-abduction",
    equipment: ["cable_low", "cable_adjustable"],
    difficulty: "beginner",
    primary: ["MUS-00038", "MUS-00025"],
    secondary: ["MUS-00026"],
    stabilizers: ["MUS-00024", "MUS-00020"],
    unilateral: true,
    startingPosition:
      "Ankle cuff attached to a low pulley, stand side-on to the machine with the cuffed leg on the far side, holding the frame for support.",
    steps: [
      "Stand tall and brace — the trunk should not sway.",
      "Sweep the cuffed leg outward away from the body against the cable.",
      "Pause at the widest comfortable position.",
      "Return slowly, resisting the pull back toward the machine.",
    ],
    breathing: "Exhale sweeping out, inhale returning.",
    mechanics:
      "Hip abduction around a fixed pelvis; the gluteus medius is the prime mover, with the gluteus minimus and TFL assisting through the deep abductor group.",
    rangeOfMotion: "Leg from beside the stance leg to roughly 30–45° outward.",
    mistakes: [
      "Leaning the torso away to heave the leg up.",
      "Rotating the pelvis open instead of moving the hip joint.",
    ],
    safety: "Stop short of hip pinching; small controlled range beats forced end-range reps.",
    alternatives: [
      { id: "machine-hip-abduction", relation: "similar-movement" },
      { id: "band-lateral-walk", relation: "same-primary-muscle" },
    ],
    variations: [
      { name: "45-degree lean abduction", note: "Lean slightly toward the machine to bias the upper glutes." },
    ],
    source: "seeded",
  },
  {
    id: "machine-hip-abduction",
    name: "Machine Hip Abduction",
    category: "isolation",
    pattern: "hip-abduction",
    equipment: ["selectorized_machine", "plate_loaded_machine"],
    difficulty: "beginner",
    primary: ["MUS-00038", "MUS-00025"],
    secondary: [],
    stabilizers: [],
    unilateral: false,
    startingPosition:
      "Sit in the abduction machine with the outer pads against the sides of the legs, knees bent ~90°.",
    steps: [
      "Push the legs outward against the pads as far as the hips allow.",
      "Pause briefly at the widest point.",
      "Return under control without letting the stack slam.",
      "Lean slightly forward for a stronger upper-glute contraction (optional).",
    ],
    breathing: "Exhale pushing out, inhale returning.",
    mechanics:
      "Bilateral hip abduction against machine resistance; gluteus medius/minimus and TFL move the femurs away from the midline.",
    rangeOfMotion: "Legs from a neutral seated position to a comfortable outward limit.",
    mistakes: [
      "Jerky reps using momentum.",
      "Range so wide the hips grind uncomfortably.",
    ],
    safety: "Stop short of any pinching sensation in the front of the hip.",
    alternatives: [
      { id: "band-lateral-walk", relation: "same-primary-muscle" },
      { id: "cable-hip-adduction", relation: "related" },
    ],
    variations: [
      { name: "Forward-lean abduction", note: "Torso lean biases the upper glute fibres." },
      { name: "Standing cable abduction", note: "Unilateral cable version." },
    ],
    source: "seeded",
  },
];

const exerciseById = new Map(EXERCISES.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise | undefined {
  return exerciseById.get(id);
}

/** Muscle involvement index: canonical muscle id -> { primary, secondary, stabilizer } exercise counts. */
export function buildMuscleInvolvement(): Map<
  string,
  { primary: Set<string>; secondary: Set<string>; stabilizer: Set<string> }
> {
  const map = new Map<
    string,
    { primary: Set<string>; secondary: Set<string>; stabilizer: Set<string> }
  >();
  for (const ex of EXERCISES) {
    for (const m of ex.primary)
      mapEntry(map, m).primary.add(ex.id);
    for (const m of ex.secondary)
      mapEntry(map, m).secondary.add(ex.id);
    for (const m of ex.stabilizers)
      mapEntry(map, m).stabilizer.add(ex.id);
  }
  return map;
}

function mapEntry(
  map: Map<string, { primary: Set<string>; secondary: Set<string>; stabilizer: Set<string> }>,
  id: string,
) {
  let entry = map.get(id);
  if (!entry) {
    entry = { primary: new Set(), secondary: new Set(), stabilizer: new Set() };
    map.set(id, entry);
  }
  return entry;
}

export function exercisesForMuscle(muscleId: string): Exercise[] {
  return EXERCISES.filter(
    (e) => e.primary.includes(muscleId) || e.secondary.includes(muscleId),
  );
}

export function exercisesForEquipment(equipmentId: string): Exercise[] {
  return EXERCISES.filter((e) => e.equipment.includes(equipmentId));
}

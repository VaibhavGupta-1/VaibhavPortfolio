/*
 * Case studies ("mission logs") for the flagship projects, shown at
 * /missions/<slug>/. Written from each repo's README and the portfolio's
 * own project data; keep them factual. Add numbers (users, speeds,
 * rankings) here as you get them.
 */

export interface MissionLog {
  slug: string;
  repo: string; // key in FEATURED / REPO_METADATA
  kicker: string; // shown above the title, e.g. "Android · Real-time systems"
  brief: string;
  role?: string;
  approach: string[];
  hardCall: { title: string; body: string };
  architecture: { layer: string; parts: string }[];
  outcome: string[];
  next?: string[];
  stack: string[];
  extraLinks?: { label: string; href: string }[];
}

export const MISSION_LOGS: MissionLog[] = [
  {
    slug: "maatritva",
    repo: "Maatritva",
    kicker: "Android · Health",
    role: "Team lead, 4-member hackathon team",
    brief:
      "A maternal care app that stays with expecting mothers through pregnancy: tracking weeks and milestones, logging how they feel, answering questions and finding care nearby. Built at Make4Lucknow, a national hackathon organised by Kalam Pragati, where it finished in the top 5 of more than 740 teams.",
    approach: [
      "Pregnancy tracker for weeks, trimester progress and key milestones.",
      "Daily symptom and mood logger to surface health patterns over time.",
      "An AI chatbot for maternal health questions.",
      "Google Maps search for nearby hospitals, clinics and emergency contacts.",
      "Daily health tips and appointment reminders through Firebase Cloud Messaging.",
      "Secure sign-in with Firebase Authentication and real-time data sync through Firestore.",
    ],
    hardCall: {
      title: "Work without a signal",
      body:
        "A health tracker that fails without a connection isn't much use. Maatritva syncs through Firestore in real time but also caches data in Room, so the tracker and logs stay readable offline. That means two sources of data to keep consistent; the Repository layer owns that, so screens never care where data came from.",
    },
    architecture: [
      { layer: "UI", parts: "Jetpack Compose · Material 3 · Navigation Compose" },
      { layer: "Presentation", parts: "ViewModels (MVVM) · Coroutines & Flow" },
      { layer: "Data", parts: "Repository pattern · Hilt DI · Room offline cache" },
      { layer: "Services", parts: "Firebase Auth · Firestore · Cloud Messaging · Google Maps" },
    ],
    outcome: [
      "Top 5 of 740+ teams at Make4Lucknow (organised by Kalam Pragati).",
      "Tracker and logs stay available offline through the Room cache.",
    ],
    stack: ["Kotlin", "Jetpack Compose", "MVVM", "Hilt", "Room", "Firebase Auth", "Firestore", "Cloud Messaging", "Google Maps", "Coroutines & Flow"],
  },
  {
    slug: "relayx",
    repo: "RelayX",
    kicker: "Android · Real-time systems",
    brief:
      "Moving a file between two phones that share nothing (no account, no Wi-Fi network, no Bluetooth pairing) is still awkward. RelayX reduces it to a 6-character code: enter the receiver's code, pick the files, and they arrive in real time over the public internet.",
    approach: [
      "Every install gets an anonymous 6-character code stored in Firestore. No sign-up, no passwords.",
      "Each picked file becomes its own WorkManager job, so batches upload in parallel and keep going after the app is swiped away.",
      "Uploads stream straight from the file's InputStream into Supabase Storage over Ktor. Nothing is buffered in memory, so large files can't cause out-of-memory crashes.",
      "Progress is written to Firestore about every 5%, and both phones update live from Firestore listeners.",
      "The receiver hands the download to Android's DownloadManager and keeps its ID in DataStore, so a process death mid-download loses nothing.",
    ],
    hardCall: {
      title: "Split the control plane from the data plane",
      body:
        "Firestore is excellent at tiny real-time documents and poor at large binaries; object storage is the opposite. RelayX sends only metadata and progress through Firestore and the bytes through Supabase Storage. Neither system is asked to do what it's bad at, and each scales on its own.",
    },
    architecture: [
      { layer: "Presentation", parts: "Jetpack Compose · ViewModel StateFlow · unidirectional data flow" },
      { layer: "Domain", parts: "SendFileUseCase · ObserveTransfersUseCase · pure Kotlin" },
      { layer: "Data", parts: "Firestore streams · Supabase REST · WorkManager · DataStore" },
    ],
    outcome: [
      "Tested on a physical Android 16 phone and an Android 13 emulator, over Wi-Fi and mobile data.",
      "Handles invalid codes (validated before upload), network drops during download, the app being backgrounded mid-upload, and process death mid-download.",
    ],
    next: [
      "Resumable uploads (an interrupted upload is currently marked failed).",
      "Push notifications through FCM when the app is closed.",
      "End-to-end encryption.",
    ],
    stack: ["Kotlin", "Jetpack Compose", "Coroutines & Flow", "Firebase Firestore", "Supabase Storage", "Ktor", "WorkManager", "DownloadManager", "DataStore", "Coil"],
    extraLinks: [{ label: "Demo video", href: "https://drive.google.com/file/d/16NzSx5lq_u6SMF0QlswfJV85SZFucgXr/view?usp=sharing" }],
  },
  {
    slug: "merchantmate-ai",
    repo: "MerchantMateAI",
    kicker: "Android · Applied AI",
    brief:
      "Most kirana store owners still run inventory on pen and paper, and lose money to expired stock, missed reorders and guesswork pricing. MerchantMate AI puts AI-assisted inventory, expiry-loss prevention and supplier ordering into one Android app built for a small shop, not a supermarket.",
    approach: [
      "Bill scanner: on-device ML Kit OCR reads the supplier invoice, Groq's LLaMA 3.3 70B parses products, quantities and prices, and fuzzy name matching updates the inventory.",
      "Expiry loss engine: flags stock expiring within 14 days, works out the potential loss and how much is recoverable, then generates an hour-by-hour action plan and WhatsApp messages for a clearance sale.",
      "Smart reorder: finds products below their threshold, computes restock quantities, groups them by supplier and shares the purchase order to WhatsApp in one tap.",
      "A 0–100 business health score built from five weighted metrics: margins, stock availability, expiry, category spread and dead stock.",
      "Every chart is drawn with Compose Canvas, with no charting library.",
    ],
    hardCall: {
      title: "Keep the invoice on the phone",
      body:
        "Sending invoice photos to an LLM would have been simpler. Instead OCR runs on the device with ML Kit and only the extracted text goes to Groq. The images never leave the phone, and the model gets clean text to parse rather than pixels.",
    },
    architecture: [
      { layer: "UI", parts: "Jetpack Compose · Material 3 · custom Canvas charts · 11 screens" },
      { layer: "State", parts: "MainViewModel · StateFlow (MVVM)" },
      { layer: "Engines", parts: "ExpiryLossEngine · ReorderEngine · BillOcrHelper" },
      { layer: "Data & AI", parts: "Groq client (Retrofit + OkHttp) · ML Kit on-device OCR" },
    ],
    outcome: [
      "Eleven screens covering scanning, inventory, expiry, reorders, margins, reports and the health score.",
      "The API key is read from local.properties through BuildConfig and never committed.",
      "Ships with a realistic sample dataset: 18 Indian products and seven days of sales.",
    ],
    stack: ["Kotlin", "Jetpack Compose", "Material 3", "Groq · LLaMA 3.3 70B", "ML Kit OCR", "CameraX", "Retrofit", "OkHttp", "Coil"],
  },
  {
    slug: "nutrimind-ai",
    repo: "Nutrimind-AI",
    kicker: "Web · Health",
    brief:
      "Most people have little idea what's actually on their plate. NutriMind is a web app for logging meals from a photo: upload a picture, get a breakdown of items, calories and macros, and watch the day add up on a dashboard with a health score. The interface, upload checks and meal history are built; the analysis route returns sample estimates for now, while the Gemini vision integration is finished.",
    approach: [
      "Uploads are checked in the browser (JPEG, PNG, WebP or HEIC, up to 5 MB) before anything is sent.",
      "Analysis runs behind a server route, /api/analyze, so a model API key never has to reach the browser. It returns sample estimates today; Gemini vision is the next step.",
      "A dashboard totals the day's calories, protein, carbs and fat against daily targets and turns them into a 0–100 health score.",
      "Meal history is saved to and read from Cloud Firestore.",
      "Upload progress and errors are announced to screen readers through live regions.",
      "A Dockerfile built on Next.js standalone output packages it for Google Cloud Run.",
    ],
    hardCall: {
      title: "Keep the model behind the server",
      body:
        "Calling a vision model straight from the browser is quicker to wire up, but it hands the API key to every visitor. NutriMind sends the photo to its own route instead, so the key stays on the server and the model can be swapped or rate-limited in one place. That route returns sample estimates for now; the Gemini call goes there next.",
    },
    architecture: [
      { layer: "Client", parts: "Next.js 16 App Router · TypeScript · Tailwind CSS" },
      { layer: "Server", parts: "/api/analyze route · sample estimates (Gemini vision next)" },
      { layer: "Data", parts: "Cloud Firestore (meal history)" },
      { layer: "Deploy", parts: "Docker · Next.js standalone output · Cloud Run" },
    ],
    outcome: [
      "Upload flow, dashboard and Firestore meal history are in place; the analysis service is the missing piece.",
      "No secret ships to the client: analysis is server-side by design.",
    ],
    next: [
      "Connect /api/analyze to Gemini vision for real food recognition.",
      "Google sign-in for private meal tracking.",
      "Water tracking.",
      "Personal calorie and macro goals.",
      "Saving meal photos to Firebase Storage.",
    ],
    stack: ["TypeScript", "Next.js 16", "Tailwind CSS", "Cloud Firestore", "Docker"],
  },
];

export const missionBySlug = (slug: string) => MISSION_LOGS.find((m) => m.slug === slug);
export const missionByRepo = (repo: string) => MISSION_LOGS.find((m) => m.repo === repo);

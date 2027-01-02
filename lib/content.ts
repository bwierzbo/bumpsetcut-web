export const siteConfig = {
  name: "BumpSetCut",
  tagline: "Never Miss a Rally Again",
  description:
    "Automatically detect, extract, and share volleyball rallies from your videos. BumpSetCut uses AI to find the action so you can focus on the game.",
  url: "https://bumpsetcut.com",
  // TODO: set the real App Store URL and flip appStoreComingSoon to false when live.
  appStoreUrl: "",
  appStoreComingSoon: true,
  emails: {
    general: "hello@bumpsetcut.com",
    support: "support@bumpsetcut.com",
    privacy: "privacy@bumpsetcut.com",
  },
  social: {
    instagram: "@bumpsetcut",
    twitter: "@bumpsetcut",
    tiktok: "@bumpsetcut",
    youtube: "https://www.youtube.com/@BumpSetCut",
    facebook: "https://www.facebook.com/profile.php?id=61598437225047",
  },
};

export const hero = {
  headline: ["All the volleyball.", "None of the standing around."],
  body: "BumpSetCut finds every rally in your game video, cuts the dead time between them, and hands you the rallies one at a time to keep or toss.",
  videoLabel:
    "Screen recording of BumpSetCut finishing a video, then swiping through its rallies",
};

// The email box that stands in for the App Store button while appStoreComingSoon
// is true. It promises one email: don't use the list for anything else.
export const launchList = {
  title: "Be first to get it.",
  placeholder: "Your email",
  button: "Tell me when it's out",
  note: "One email when BumpSetCut is on the App Store. Nothing else. For ages 13 and up.",
  // Also for an address already on the list, so nobody can test who is on it.
  done: "You're on the list. We'll email you the day it's out.",
  badEmail: "That email doesn't look right. Check it and try again.",
  failed: "That didn't go through. Try again in a minute.",
  header: "Get notified",
};

// The scroll story. These are a real sequence, shown in order.
export const story = {
  beats: [
    {
      title: "Start with the whole game",
      body: "Upload a game from your camera roll. Serves, rallies, shanked balls, the walk back to the line: all 1:51 of it.",
    },
    {
      title: "It finds every rally",
      body: "BumpSetCut follows the ball through the video, on your phone, and marks where each rally starts and ends.",
    },
    {
      title: "The dead time gets cut",
      body: "Everything between rallies comes out. In this game that was 41 seconds, more than a third of the video.",
    },
    {
      title: "Swipe to sort the rallies",
      body: "Each rally is its own clip. Swipe right to keep it, left to toss it, up to favorite it.",
    },
  ],
};

export const swipe = {
  headline: "Go on, swipe it",
  body: "This is how you review a game in BumpSetCut. Drag the rally right to save it, left to remove it, or up to favorite it. The buttons do the same thing.",
  gestures: [
    { key: "save", label: "Right to save" },
    { key: "remove", label: "Left to remove" },
    { key: "favorite", label: "Up to favorite" },
  ],
  rotateToLandscape: "Turn it sideways",
  rotateToPortrait: "Turn it upright",
  note: "These are the five rallies BumpSetCut found in the game above, cut at the timestamps it chose. The app plays them upright or sideways.",
};

export const afterCut = {
  headline: "Then do something with them",
  items: [
    {
      title: "Trim and reframe",
      body: "Hold on a rally to trim its start and end, zoom in on the play, or straighten a crooked camera.",
      image: "/app/trim.jpg",
      alt: "The trim editor with a filmstrip, zoom and angle controls",
    },
    {
      title: "Fix what it missed",
      body: "Open the timeline of the full video to add a rally, or move where one starts and ends.",
      image: "/app/timeline.jpg",
      alt: "The Edit Rallies timeline showing rally blocks along the full video",
    },
    {
      title: "Keep your favorites together",
      body: "Rallies you favorite land in one place, across every game you process.",
      image: "/app/favorites.jpg",
      alt: "The Favorite Rallies screen",
    },
    {
      title: "Export one rally or all of them",
      body: "Save each rally as its own video, or stitch the ones you kept into a single cut.",
      image: "/app/export.jpg",
      alt: "The export options: individual videos or one combined video",
    },
  ],
};

// Every feature named here exists in the app's Social screens. The post and
// profile shown are samples, laid out like the app's feed card and player card.
export const community = {
  headline: "Double or clean? Let the court vote.",
  body: "Post a rally with a poll, tag the court you played on, and let other players settle the call.",
  post: {
    username: "sandsetter",
    location: "Main Beach Courts",
    caption: "Ref wasn't looking. You be the judge.",
    clip: "/app/clip-3.mp4",
    poster: "/app/clip-3.jpg",
    poll: {
      question: "Double or clean?",
      options: [
        { text: "Double", votes: 64 },
        { text: "Clean", votes: 41 },
      ],
    },
  },
  profile: {
    username: "sandsetter",
    playTypes: ["Beach", "Grass"],
    rows: [
      { label: "Level", value: "AA" },
      { label: "Height", value: "6'1\"" },
      { label: "Hand", value: "Right" },
      { label: "Position", value: "Setter" },
    ],
    instagram: "@sandsetter",
  },
  sampleNote: "Sample post and profile. Tap an answer to see how a poll works.",
  highlights: [
    {
      title: "Polls on any post",
      body: "Ask a question, give two to five answers, and viewers vote before they see the results.",
    },
    {
      title: "Every post has a place",
      body: "Tag the park or court you played at. Tap a court's tag in the feed to find more rallies from there.",
    },
    {
      title: "A profile that says how you play",
      body: "Beach, grass or indoor. Your level, height, hitting hand, position and Instagram. Keep it to followers if you prefer.",
    },
  ],
  more: [
    {
      title: "Two feeds",
      body: "For You shows rallies from across the community. Following shows the players you chose.",
    },
    {
      title: "Likes and comments",
      body: "React to a rally, or say what you actually think of that set.",
    },
    {
      title: "Send a rally",
      body: "Message another player directly and drop a rally into the conversation.",
    },
    {
      title: "Report and block",
      body: "Report a post or block a user from any profile. Reports are reviewed within 24 hours.",
    },
  ],
};

export const closing = {
  headline: "Film the game. Keep the rallies.",
  body: "BumpSetCut is coming to iPhone. Rally detection runs on your phone, and your first 3 games are free.",
};

export const features = [
  {
    icon: "Target" as const,
    title: "Automatic Rally Detection",
    description:
      "Our computer vision AI watches your videos and automatically identifies when the ball is in play. No more scrubbing through hours of footage—BumpSetCut finds every rally for you.",
    details: [
      "CoreML-powered volleyball detection",
      "Tracks ball trajectory with physics validation",
      "Distinguishes between beach and indoor volleyball",
      "Processes videos up to 4K resolution",
    ],
  },
  {
    icon: "Smartphone" as const,
    title: "Swipe to Sort Your Rallies",
    description:
      "Review a game one rally at a time. Swipe right to save a rally, left to remove it, and up to favorite it. Perfect for quick review sessions after practice or games.",
    details: [
      "Swipe right to save, left to remove, up to favorite",
      "Landscape and portrait support",
      "Slow-motion playback controls",
      "Frame-by-frame scrubbing",
    ],
  },
  {
    icon: "FolderOpen" as const,
    title: "Organize Your Volleyball Library",
    description:
      "Create custom folders for tournaments, practices, or players. Tag videos by sport type and search your entire library instantly.",
    details: [
      "Custom folder organization",
      "Beach vs indoor auto-detection",
      "Search by filename, date, or tag",
      "Quick filters for processed vs original videos",
    ],
  },
  {
    icon: "Globe" as const,
    title: "Share Highlights with Your Team",
    description:
      "Post your best rallies to the BumpSetCut community. Follow teammates, comment on plays, and build your volleyball highlight reel.",
    details: [
      "Public highlight feed",
      "Follow players and teams",
      "Like and comment on rallies",
      "User profiles with highlight collections",
    ],
  },
  {
    icon: "Download" as const,
    title: "Export to Camera Roll",
    description:
      "Save processed rallies directly to your photo library or share them anywhere. Your highlights, your way.",
    details: [
      "Export individual rallies",
      "Save to Photos app",
      "Share to social media",
      "Optional debug overlay for coaches",
    ],
  },
  {
    icon: "Star" as const,
    title: "Unlock Unlimited Processing",
    description:
      "Go Pro for unlimited games. Perfect for serious players and coaches.",
    details: [
      "Unlimited games, of any length",
    ],
  },
];

export const howItWorks = [
  {
    step: 1,
    icon: "Video" as const,
    title: "Import Your Video",
    description:
      "Record a match or upload existing footage from your camera roll. Your first 3 games are free, whatever their length.",
  },
  {
    step: 2,
    icon: "Bot" as const,
    title: "AI Processes Automatically",
    description:
      "Our computer vision AI scans every frame, tracking the volleyball and detecting when rallies start and end. Physics validation ensures accurate detection.",
  },
  {
    step: 3,
    icon: "Clapperboard" as const,
    title: "Review & Share",
    description:
      "Swipe to sort the extracted rallies in seconds. Export the ones you kept to camera roll or share directly to the community feed.",
  },
];

export const pricing = {
  free: {
    name: "Free",
    price: "$0",
    period: "",
    note: "",
    tagline: "Perfect for casual players",
    features: [
      "Your first 3 games, of any length",
      "AI rally detection",
      "Swipe-to-sort rally review",
      "Full-quality export, no watermark",
      "Community sharing",
      "Custom folders",
    ],
    cta: "Download Free",
    highlighted: false,
  },
  pro: {
    name: "Pro",
    // The U.S. prices set in App Store Connect; change both together.
    price: "$7.99",
    period: "/month",
    note: "Or $41.99 every 6 months (about $6.99 a month), or $71.99 a year (about $5.99 a month). U.S. prices.",
    tagline: "For serious players & coaches",
    features: [
      "Unlimited games, of any length",
      "AI rally detection",
      "Swipe-to-sort rally review",
      "Export to camera roll",
      "Community sharing",
      "Custom folders",
    ],
    cta: "Go Pro",
    highlighted: true,
  },
};

export const faqItems = [
  {
    question: "What is BumpSetCut?",
    answer:
      "BumpSetCut is an iOS app that uses AI to automatically detect and extract volleyball rallies from your game videos. Instead of watching hours of footage, our computer vision technology finds the action for you.",
    category: "General",
  },
  {
    question: "How accurate is the rally detection?",
    answer:
      "Our CoreML model is trained specifically on volleyball footage and uses physics validation to ensure accurate rally boundaries. Detection accuracy is typically 90%+ for well-lit outdoor and indoor courts.",
    category: "General",
  },
  {
    question: "What video formats are supported?",
    answer:
      "BumpSetCut supports all standard iOS video formats (MOV, MP4, HEVC). Videos can be imported from your camera roll or recorded directly in the app (coming soon).",
    category: "General",
  },
  {
    question: "Does it work for both beach and indoor volleyball?",
    answer:
      "Yes! BumpSetCut automatically detects whether you're playing beach or indoor volleyball and adjusts detection accordingly.",
    category: "General",
  },
  {
    question: "Can I use it for practice footage?",
    answer:
      "Absolutely. BumpSetCut works on any volleyball video—matches, practices, drills, or scrimmages. The AI detects ball movement, not game context.",
    category: "General",
  },
  {
    question: "What devices are supported?",
    answer:
      "BumpSetCut runs on iPhones with iOS 18 or later. Newer iPhones process videos faster.",
    category: "Technical",
  },
  {
    question: "Does it work offline?",
    answer:
      "Yes. Rally detection runs on your iPhone, not on a server, so you can process videos with no connection, on the free plan too. The community feed and sharing always need a connection.",
    category: "Technical",
  },
  {
    question: "How long does processing take?",
    answer:
      "It depends on the video and your iPhone. As a guide, expect about as long as the video itself: a 22-minute video took about 19 minutes on an iPhone 16 Pro Max.",
    category: "Technical",
  },
  {
    question: "Where are my videos stored?",
    answer:
      "Your videos are stored on your device. Processed rallies can be exported to your camera roll. If you share highlights to the community, they're hosted securely on Supabase cloud storage. If you turn footage sharing on, short clips of the rallies the app finds are also sent to us over Wi-Fi to improve detection.",
    category: "Technical",
  },
  {
    question: "Does it drain my battery?",
    answer:
      "Video processing is CPU-intensive and will use battery. We recommend processing videos while charging. Once processed, viewing rallies uses minimal battery.",
    category: "Technical",
  },
  {
    question: "Is there a free trial?",
    answer:
      "Your first 3 games are free, whatever their length. After that you need a subscription to cut more. A video with no rallies in it doesn't use a game.",
    category: "Account & Billing",
  },
  {
    question: "What happens if I cancel my Pro subscription?",
    answer:
      "You keep all processed videos on your device. You can still watch and export them. To cut new games once your 3 free ones are used, you need Pro. Your community highlights remain public.",
    category: "Account & Billing",
  },
  {
    question: "Can I get a refund?",
    answer:
      "Subscriptions are managed through the App Store. Apple decides on refunds: ask for one at reportaproblem.apple.com. You can cancel anytime, and Pro stays on until the end of the period you paid for.",
    category: "Account & Billing",
  },
  {
    question: "Is there a team or coach discount?",
    answer:
      "Not yet, but we're working on team plans. Contact us at support@bumpsetcut.com if you're interested in bulk licensing.",
    category: "Account & Billing",
  },
  {
    question: "Who can see my videos?",
    answer:
      "Other users only see the highlights you post, and if your account is private, only followers you accept see them. If you turn on footage sharing (Settings → Improve Detection), clips of the rallies the app finds are sent to us and watched by our team to train rally detection. They are never posted or shown to other users. See our Privacy Policy for details.",
    category: "Privacy & Content",
  },
  {
    question: "Can I delete my account?",
    answer:
      "Yes. Go to Settings → Social & Privacy → Delete Account. This removes all your data from our servers. Locally stored videos remain on your device until you delete the app.",
    category: "Privacy & Content",
  },
  {
    question: "Do you sell my data?",
    answer:
      "Never. We don't sell, rent, or share your personal information with third parties. See our Privacy Policy for full details.",
    category: "Privacy & Content",
  },
  {
    question: "Why isn't my video processing?",
    answer:
      "Common issues: Low storage (processing requires 2x the original video size in free space), unsupported format (use MOV or MP4), free games used (after 3 games, cutting more needs a subscription).",
    category: "Troubleshooting",
  },
  {
    question: "The AI missed some rallies. Why?",
    answer:
      "Rally detection works best with: clear view of the court, good lighting (avoid heavy shadows), ball visible in frame, and minimal camera movement. Try recording from a higher angle or with better lighting.",
    category: "Troubleshooting",
  },
  {
    question: "App crashes during processing. Help!",
    answer:
      "Try these steps: Restart the app, ensure you have 5GB+ free storage, close other apps to free up RAM, update to the latest iOS version. If issues persist, contact support@bumpsetcut.com.",
    category: "Troubleshooting",
  },
];

export const navLinks = [
  { label: "How It Works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Community", href: "#community" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export const footerLinks = {
  product: [
    { label: "Features", href: "/#features" },
    { label: "Pricing", href: "/#pricing" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "Download", href: "/#pricing" },
  ],
  resources: [
    { label: "FAQ", href: "/faq" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Community Guidelines", href: "/community-guidelines" },
  ],
  support: [
    { label: "Contact Us", href: "mailto:support@bumpsetcut.com" },
    {
      label: "Report a Bug",
      href: "mailto:support@bumpsetcut.com?subject=Bug Report",
    },
    {
      label: "Feature Requests",
      href: "mailto:hello@bumpsetcut.com?subject=Feature Request",
    },
  ],
};

// Paths are relative to each public repository. Link to the implementation
// behind a decision so the reader can check it without hunting through a repo.
export interface Study {
  intro: string;
  beats: { title: string; text: string; detail: string; caption: string }[];
  figures: [string, string][];
  lab: [string, string, string];
  build: string;
  nodes: { name: string; tech: string; title: string; detail: string; file?: string }[];
  outcome: string;
  next: string;
  posts: string[];
}

export const studies: Partial<Record<string, Study>> = {
  spbag: {
    intro: 'Ask SPBag which bags to discount. Its shop agent checks what sold, what’s still in stock and how much margin each proposed price would leave.',
    beats: [
      {
        title: 'Which bags should go on sale?',
        text: 'The idea for SPBag’s shop agent came from a question that sounds easy until you try to answer it. A bag might have gone a week without a sale because it sold out. I wanted staff to see sales, available stock and profit margins together before picking a discount.',
        detail: 'Then comes the follow-up. “Exclude backpacks” should keep the seven-day window, the five-unit minimum and the 15% discount. The agent saves the filters with the proposal so it can make that edit locally. Here, only the Putao Bucket Bag remains.',
        caption: 'Revised selection',
      },
      {
        title: 'What does “go ahead” authorize?',
        text: 'In this review, it means changing the price of the Putao Bucket Bag in three colors. Each drops from 68,000 to 57,800 MMK. The lowest gross margin is 28%.',
        detail: 'Stock and prices can change while someone reads the proposal. On approval, SPBag reloads the selected records, checks them again and verifies each saved price. The receipt shows all three changes and lets the staff member reverse them if the prices still match.',
        caption: 'Verified price changes',
      },
    ],
    figures: [['2,500', 'Demo orders checked'], ['2 bags', 'Matched the revised criteria'], ['3 colors', 'Repriced after approval']],
    lab: ['Shop agent', 'From request to receipt.', 'The first search came back empty. Follow the conversation to see how staff found a match, checked the margin, approved the discount and reversed it. This run used SPBag’s local tools with demo data.'],
    build: 'How the agent makes a plan.',
    nodes: [
      { name: 'Plan', tech: 'Gemini', title: 'Choose the next check', detail: 'In guided mode, Gemini can request four checks. It starts with sales history and available stock, then asks for price previews before checking margins. If the model is unavailable, SPBag runs the remaining checks locally.' },
      { name: 'Check', tech: 'Sales & stock', title: 'Decide which bags qualify', detail: 'A sale in any color rules out the whole product. Cancelled and returned orders do not count. SPBag subtracts reservations from active stock and leaves incoming purchases out. The planner receives a status such as “matches” or “empty”. Product names, customer records and prices stay in the app.' },
      { name: 'Preview', tech: 'Variant pricing', title: 'Show the cost of a discount', detail: 'SPBag applies the percentage to each variant’s regular price, rounds to the nearest 100 MMK and compares the result with unit cost. Staff can inspect the lowest margin, see why products were excluded and revise the proposal.' },
      { name: 'Approve', tech: 'Staff controls', title: 'Keep the final decision with staff', detail: 'Gemini has no tool for writing prices. After staff approve, SPBag saves one product at a time and checks the returned prices. If a save fails, the batch stops. The receipt identifies the changes that succeeded.' },
    ],
    outcome: '“Exclude backpacks” taught me as much about the interface as the original request. Staff need to see which filters carried over, which products dropped out and exactly what a yes will change.',
    next: 'I’d make it easier to resume a batch after a failed save. The receipt already lists the products that changed. A retry could recheck just the remaining products and ask staff to approve any differences.',
    posts: [],
  },
  'athone-sayate': {
    intro: 'A bilingual expense tracker that turns everyday purchases into a forecast you can check by hand.',
    beats: [
      {
        title: 'I’ll log it later.',
        text: 'I wanted to keep track of my spending, but I kept putting off the smallest entries. I’d pay for a coffee, start looking for the right category and decide it could wait. I built Athone Sayate around those few seconds after paying.',
        detail: 'Quick Add counts how often each category and subcategory came up in the last 90 days. A regular coffee order quietly moves up the list. The same screen works in English and Myanmar.',
        caption: 'Quick Add',
      },
      {
        title: 'Can I trust that number?',
        text: 'A rent payment and a coffee are both expenses. But if I pay rent on the first, extrapolating that day’s spending across the month would make the forecast useless.',
        detail: 'I set recurring bills aside and estimate the rest from up to three complete months. As the month progresses, the current pace carries more weight. A partial first month never sneaks in as a cheap one.',
        caption: 'Month ahead',
      },
    ],
    figures: [['90 days', 'of category history'], ['3 months', 'of forecast history'], ['2 languages', 'English and Myanmar']],
    lab: ['Try a month', 'Where will the month end?', 'Log a sample purchase, change the day or go offline. Watch what happens to the estimate and the sync queue.'],
    build: 'From a tap to a forecast.',
    nodes: [
      {
        name: 'Quick Add', tech: 'React · Next.js',
        title: 'The shortest path is personal.',
        detail: 'The sheet brings together the amount, category, account and date. Ranking subcategories within the chosen category keeps familiar choices close. This saves a search without taking away the option to backdate a purchase or add a note.',
        file: 'apps/web/components/quick-add-sheet.tsx',
      },
      {
        name: 'Local queue', tech: 'Browser storage',
        title: 'Keep a purchase through a lost connection.',
        detail: 'The PWA keeps a snapshot for each signed-in user. If the network drops, a write updates the local view and joins a queue for ordered replay. Signing out clears that user’s cache and pending queue. The public preview blocks writes before they can enter either one.',
        file: 'apps/web/lib/offline-data.ts',
      },
      {
        name: 'Ledger', tech: 'Supabase · Postgres',
        title: 'Who owns the category?',
        detail: 'The browser sends ordinary data changes directly to Supabase. Checking who owns a transaction only answers half the question. Database policies also check that its account, category and subcategory belong to the same user. That lets the app use a direct data path without trusting form inputs.',
        file: 'supabase/008_auth_lockdown.sql',
      },
      {
        name: 'Projection', tech: 'TypeScript',
        title: 'Give history a smaller vote each day.',
        detail: 'The three most recent complete months have weights of 3, 2 and 1. Halfway through the month, history and today’s pace each carry half the estimate. With no history the forecast uses only the current rate. Outstanding recurring bills go in at their known amounts.',
        file: 'packages/shared/src/metrics.ts',
      },
    ],
    outcome: 'I can explain the month-end number with three amounts. That also makes its limits visible. A large one-off purchase can still skew the daily rate, and the estimate can’t anticipate a holiday.',
    next: 'I’d let people mark an unusual expense and compare the forecast with and without it, keeping the original transaction in the ledger.',
    posts: ['a-forecast-you-can-check-with-a-calculator', 'row-level-security-is-the-whole-wall'],
  },
  saferide: {
    intro: 'A computer vision project that turns campus road footage into helmet checks a person can review.',
    beats: [
      {
        title: 'How much can one frame tell you?',
        text: 'For my senior project, I wanted to see whether we could spot riders without helmets in campus road footage. The tricky part was distance. A rider’s head might be only a few pixels across, and in a still image, hair can look a lot like a helmet.',
        detail: 'A few frames later, the same rider might be close enough to see clearly. That gave me a way to approach the problem. SafeRide follows each motorcycle through the shot and saves the sequence for a person to review.',
        caption: 'Upload',
      },
      {
        title: 'Give the reviewer the whole moment.',
        text: 'A result needs context. The console brings together the recording, the time of the event and the detections so a reviewer can play back what happened.',
        detail: 'A reviewer can accept or reject a candidate, or report a missed event from the replay. Plate text carries its own uncertainty. A confident helmet observation says nothing about whether a blurred digit was read correctly.',
        caption: 'Results',
      },
    ],
    figures: [['20', 'campus clips'], ['690', 'frames sampled'], ['23 of 25', 'reviewed events captured']],
    lab: ['Replay', 'Six seconds on the road.', 'Scrub through an illustrated example. Follow one track as the sampling rate changes, observations accumulate and a candidate reaches a reviewer.'],
    build: 'From footage to a review queue.',
    nodes: [
      {
        name: 'Recording', tech: 'FastAPI · YOLO',
        title: 'Spend frames where they matter.',
        detail: 'In the evaluated configuration the pipeline starts at one frame per second. A possible missing helmet starts a rolling 2.5-second window with samples every 0.2 seconds. The extra observations give the tracker time to confirm a candidate while the rider is in view.',
        file: 'backend/app/services/pipeline.py',
      },
      {
        name: 'Track', tech: 'ByteTrack',
        title: 'A moving rider needs a stable identity.',
        detail: 'The tracker follows motorcycle boxes across sampled frames. Each track accumulates its own observations. This keeps the decision tied to one passage and helps avoid a separate record for every frame in which the same motorcycle appears.',
        file: 'backend/app/services/byte_tracker.py',
      },
      {
        name: 'Evidence', tech: 'PaddleOCR',
        title: 'Give a blurred plate a second chance.',
        detail: 'As a vehicle passes, the pipeline keeps promising plate crops for up to six seconds. It reads selected candidates and compares the results. Keeping the crop and the text status separate lets a reviewer inspect the image even if the recognition result is uncertain.',
        file: 'backend/app/services/plate_ocr.py',
      },
      {
        name: 'Review', tech: 'Next.js · SQLite',
        title: 'Put every box back in time.',
        detail: 'The replay client plays the underlying recording and draws the stored detections on a synchronized canvas. Keeping the overlay separate lets a reviewer revisit the same moment with context and record a decision or flag a missed passage.',
        file: 'frontend/components/ReplayClient.tsx',
      },
    ],
    outcome: 'The two missed events were the most useful part of the test. They exposed two different failure modes. A classifier can miss a rider, and a track can contain the right observations without ever producing a record.',
    next: 'I’d freeze the configuration and run a blind evaluation on new cameras and locations, with independent human labels for both events and plate text.',
    posts: ['never-trust-a-single-frame'],
  },
  tabi: {
    intro: 'A quiet pixel-art journey through Japan. Take the train, collect stamps or stop to pet a cat.',
    beats: [
      {
        title: 'I wanted to go back.',
        text: 'When I got back from Japan, I missed wandering around without a plan. I wanted to capture the feeling of getting off a train and picking a street just because it looked interesting. That’s where Tabi started.',
        detail: 'I made the little rituals of travel part of the game. You can check in at Suvarnabhumi in Bangkok and fly to Tokyo, buy a train ticket and linger on the platform. There’s no timer, so you can always take the long way.',
        caption: 'Dusk',
      },
      {
        title: 'A country built one street at a time.',
        text: 'Tokyo grew into nine destinations in Japan. A train takes you between many of them. Sapporo means a flight, and the trip to Okinawa starts on a ship.',
        detail: 'Cities share the same drawing tools and travel rules. Each registers its own maps, local stops, art and stamp locations. That leaves room for small differences, from the deer of Nara to the snow in Sapporo.',
        caption: 'Night',
      },
    ],
    figures: [['9', 'destinations in Japan'], ['148', 'stamps across the trip'], ['0', 'image or audio files in the game']],
    lab: ['Pixel studio', 'A sprite and a song.', 'Paint the pixels of a tiny travel companion, then play a few notes. These two small experiments use the same drawing and synthesis techniques as the game.'],
    build: 'How a city comes to life.',
    nodes: [
      {
        name: 'Pixels', tech: 'Canvas 2D',
        title: 'Start with a handful of drawing tools.',
        detail: 'Canvas runs at double pixel density. Small JavaScript drawing functions build the shapes, palette and bitmap lettering. The same vocabulary can produce a cat, a sign or a station. I used Claude to help turn ideas into code as the world grew.',
        file: 'src/engine/core.js',
      },
      {
        name: 'World', tech: 'JavaScript',
        title: 'Give each city a boundary.',
        detail: 'A city module registers its maps together. The game paints that city’s sprites the first time one of its maps is built. When none of its maps are kept, it can release the art. A trip across Japan doesn’t need every city on the canvas at once.',
        file: 'src/world/world.js',
      },
      {
        name: 'Sound', tech: 'Web Audio',
        title: 'Turn a note into a frequency.',
        detail: 'The audio engine reads a note name and octave, calculates a frequency relative to A4 at 440 Hz and plays it through the browser. Notes, chords and timing become the score. Sound effects use the same synthesis tools.',
        file: 'src/engine/audio.js',
      },
      {
        name: 'Friends', tech: 'WebRTC',
        title: 'Share a train ride, keep your own save.',
        detail: 'Solo play works from local scripts. Starting or joining a room loads Trystero on demand. Friends can see one another, use preset phrases and take group photos while each player keeps a separate stamp book and save.',
        file: 'src/net/net.js',
      },
    ],
    outcome: 'The most useful test for a game about wandering was wonderfully simple. When a train, flight or doorway puts the player somewhere new, can they walk away? The travel tests now check that arrivals leave the player free to move.',
    next: 'I’d extend those checks to longer journeys that combine several kinds of transport, including a save and reload halfway through a trip.',
    posts: ['a-city-without-a-single-image-file'],
  },
};

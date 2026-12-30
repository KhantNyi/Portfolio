// Examples are deterministic traces, independent of live accounts and services.
interface Scenario {
  label: string;
  states: [string, string, string, string];
  result: string;
  reason: string;
  lines: number[];
  frames?: number[];
}

interface DeepDive {
  question: string;
  setup: string;
  stages: [string, string, string, string];
  scenarios: Scenario[];
  file: string;
  language: string;
  code: string;
  decision: string;
  evidence: string;
  test: string;
  testFile?: string;
  source?: string;
}

function sampling(label: string, hits: number[], reason: string): Scenario {
  // Four seconds at 30 fps, using the evaluated 1 s / 5 / 2.5 s settings.
  const frames: number[] = [];
  let until = -1;
  for (let frame = 0; frame < 120; frame++) {
    if (frame % 30 !== 0 && (frame > until || frame % 6 !== 0)) continue;
    frames.push(frame);
    if (hits.includes(frame)) until = frame + 75;
  }
  return {
    label, frames, reason,
    states: ['120 frames', 'Every 30th', hits.length ? 'Every 6th' : 'Inactive', frames.length + ' frames'],
    result: frames.length + ' of 120 frames analyzed',
    lines: hits.length ? [1, 3] : [2],
  };
}

export const engineering: Record<string, DeepDive> = {
  spbag: {
    question: 'What if stock changes before approval?',
    setup: 'A manager approves a discount on two products. The conversation may be minutes old. Pick what happens between preview and save.',
    stages: ['Proposal', 'Recheck', 'First product', 'Second product'],
    scenarios: [
      {
        label: 'Stock changed', states: ['2 selected', 'Mismatch', 'No write', 'No write'],
        result: 'The whole review stops before the first write.',
        reason: 'Even if the bag still clears the minimum, a different stock count invalidates the review. The same check covers identity, category, last sale and the proposed variant prices. Staff must refresh before approving again.',
        lines: [1],
      },
      {
        label: 'Second save fails', states: ['2 selected', 'Both eligible', 'Verified', 'Stopped'],
        result: 'One product has a verified receipt.',
        reason: 'The first change remains in effect. If the second request lost its response, the app cannot tell whether the database committed it. Staff refresh and inspect that product before retrying.',
        lines: [4, 5],
      },
      {
        label: 'Both succeed', states: ['2 selected', 'Both eligible', 'Verified', 'Verified'],
        result: 'Both sets of prices match the proposal.',
        reason: 'After each save, the app verifies the number of variants and matches every ID and price. Only then does it record the receipt. Undo also checks the latest receipt and prices before restoring them.',
        lines: [5, 6],
      },
    ],
    file: 'discount-workflow.ts · applyReviewed', language: 'Pseudocode',
    code: `require eligible(all, refreshedShop)
for product in selection:
  recheck against latest workspace
  saved = saveDiscount(product)
  require everyPriceMatches(saved)
  recordVerifiedReceipt(product)`,
    decision: 'The planner has four read tools and a budget of five model calls. If it repeats a step or requests a margin check before prices exist, the app can finish locally. Staff approval uses the existing per-product write operation. That gives precise receipts, but a batch can stop halfway through and a concurrent edit can still arrive after a check.',
    evidence: '7 discount workflow tests passed',
    test: 'The stale-review test expects zero calls to save. A separate failure case expects “Verified 1 of 2”. The suite also covers empty results, repeated tool requests and revisions that preserve earlier filters. These tests use fixtures and simulated tool calls.',
  },
  'athone-sayate': {
    question: 'What survives a broken connection?',
    setup: 'Two purchases, A and B, are waiting on the same device. The connection returns and the app starts with A. Change the first response to see what stays in local storage.',
    stages: ['Pending', 'Send A', 'Send B', 'Still queued'],
    scenarios: [
      {
        label: 'Network drops', states: ['A then B', 'Offline', 'Waiting', 'A and B'],
        result: 'A stays at the front of the queue.',
        reason: 'The replay loop returns before removing A. The next online event starts with A again. A client-generated ID keeps the optimistic transaction and the retried create tied to the same record.',
        lines: [4],
      },
      {
        label: 'A rejected', states: ['A then B', 'Rejected', 'Accepted', 'Empty'],
        result: 'B syncs, but A needs attention.',
        reason: 'A non-network error gets logged and the loop drops A. This prevents a malformed purchase from blocking later edits. It also means an empty queue alone cannot prove every change reached the server.',
        lines: [5, 6, 7],
      },
      {
        label: 'Both accepted', states: ['A then B', 'Accepted', 'Accepted', 'Empty'],
        result: 'The app can refresh the ledger.',
        reason: 'After each successful write, the app persists the shorter queue. Once the loop drains, a callback can request fresh data. While edits are pending, a network read cannot overwrite the cached snapshot.',
        lines: [2, 7],
      },
    ],
    language: 'TypeScript · condensed', file: 'offline-data.ts · replayQueue',
    source: 'apps/web/lib/offline-data.ts#L268-L306',
    code: `try {
  await replayHandlers[item.fn](item.args);
} catch (error) {
  if (isOfflineError(error)) return;
  console.warn(error);
}
writeQueue(queue.slice(1));`,
    decision: 'I chose ordered replay because an edit can depend on an earlier create. Each account gets its own cache and queue. That handles a temporary outage on one device. It leaves cross-device conflicts unresolved, and a full browser storage quota can lose an unsaved edit on reload.',
    evidence: 'Replay order checked with two writes',
    test: 'I ran the replay function against in-memory storage and a mock server. A failed fetch left both writes queued. When the next attempt rejected A as invalid, the loop advanced to B. The server saw A, A, B. This checks client behavior only.',
  },
  saferide: {
    question: 'Which frames earn a closer look?',
    setup: 'Take four seconds of video at 30 fps. The detector normally runs once a second. Add a possible helmet violation to see which extra frames reach inference.',
    stages: ['Input', 'Baseline', 'Dense window', 'Analyzed'],
    scenarios: [
      sampling('One at 1 s', [30], 'Frame 30 triggers a 75-frame window. The pipeline samples every sixth frame through frame 102. Frames 60 and 90 already fall on the regular schedule, so they count once.'),
      sampling('Again at 2 s', [30, 60], 'A second observation at frame 60 extends the cutoff to frame 135. That keeps dense sampling active through the end of this clip, including frames 108 and 114.'),
      sampling('No trigger', [], 'Only frames 0, 30, 60 and 90 reach the detector. A rider who enters and leaves between two checks could be missed entirely.'),
    ],
    language: 'Python', file: 'pipeline.py · frame selection',
    source: 'backend/app/services/pipeline.py#L693-L720',
    code: `in_dense_window = settings.adaptive_sampling and frame_number <= dense_until_frame
should_analyze = frame_number % analysis_interval == 0 or (
    in_dense_window and frame_number % dense_interval == 0
)`,
    decision: 'Extra observations help a track collect helmet votes during a short pass. Running the detector on every frame would cost more. The pipeline uses grab() to advance past unused frames and reads pixels when inference or a connected preview needs them. Dense sampling still depends on a first detection.',
    evidence: '4, 14 and 16 frames selected',
    test: 'I ran the frame-selection logic with three synthetic trigger schedules. The counts match the timeline above. This checks scheduling only. The evaluation below measures how often the complete pipeline saved an event.',
  },
  dotesy: {
    question: 'What if a win settles twice?',
    setup: 'Start with 1,000 play credits. A stake of 100 at decimal odds of 1.82 leaves 900. The correct return is 182, including the stake. Change which request reaches PostgreSQL first.',
    stages: ['Opening', 'After stake', 'First request', 'Final balance'],
    scenarios: [
      {
        label: 'Duplicate win', states: ['1,000', '900', '+182', '1,082'],
        result: 'The retry adds zero credits.',
        reason: 'The first transaction locks the account and bet, checks the payout and records settlement. The next request sees a settlement time. It returns the current balance with a zero delta, even if the retry carries a different payout.',
        lines: [1, 2, 3],
      },
      {
        label: 'Wrong payout first', states: ['1,000', '900', 'Rejected', '900'],
        result: 'The bet is still open.',
        reason: 'An unsettled win must match the stake multiplied by the stored odds, rounded down. A request for 999,999 fails that check. The transaction rolls back and a correct request can still settle the bet later.',
        lines: [7, 8, 11],
      },
      {
        label: 'Match cancelled', states: ['1,000', '900', '+100', '1,000'],
        result: 'Cancellation refunds the stake once.',
        reason: 'For a cancelled match the expected return is the original stake. A later settlement sees the existing timestamp and cannot pay the same bet again.',
        lines: [9],
      },
    ],
    file: 'settle_bet_for_user · settlement checks', language: 'PostgreSQL',
    code: `if v_settled_at is not null then
  next_balance := v_balance;
  payout_delta := 0;
  return next;
  return;
end if;
if p_payout is null or p_payout <> (case p_result
  when 'win' then floor(v_stake * v_odds)::integer
  when 'cancelled' then v_stake
  else 0 end) then
  raise exception 'Payout does not match the recorded bet';
end if;`,
    decision: 'A scheduled job and a manual retry can reach the same result together. Locking the account row first and the bet row second serializes updates to one wallet. That makes independent bets on the same account wait for one another. It also means a corrected match result needs a separate adjustment path.',
    evidence: '2 embedded PostgreSQL tests passed',
    test: 'The wallet test applies the migration twice, submits the same bet twice and checks that only one debit exists. After a win and a retry, it expects 1,082 credits and two ledger entries. A separate eight-connection test covers simultaneous requests. The embedded run checks sequential retries.',
  },
  tabi: {
    question: 'Why does Hiroshima need Nara’s deer?',
    setup: 'Tabi paints city artwork on demand. Miyajima uses the deer drawn for Nara, so the city that owns a sprite can differ from the city displaying it. Follow the cache as the player travels.',
    stages: ['Starting point', 'Travel', 'Cache decision', 'Result'],
    scenarios: [
      {
        label: 'Visit Miyajima', states: ['Hiroshima', 'Miyajima', 'Keep Nara', 'Deer visible'],
        result: 'The dependency keeps Nara’s sprites alive.',
        reason: 'Hiroshima declares Nara in its needs list. Painting a city follows that list, and cleanup follows it again. Even if the player never visits Nara, its deer remain available while Hiroshima needs them.',
        lines: [1],
      },
      {
        label: 'Leave Kyoto', states: ['Gion', '6 other maps', 'Evict Gion', 'Release art'],
        result: 'Kyoto gives back its canvases.',
        reason: 'The recent list holds six distinct maps. When the last Kyoto map leaves that list, its ground canvas can be cleared. If no retained city needs Kyoto, the engine drops the sprite keys created while painting it.',
        lines: [2, 3, 4],
      },
      {
        label: 'Return to Gion', states: ['Tokyo', 'Gion', 'Paint Kyoto', 'Compare pixels'],
        result: 'The game can rebuild the same picture.',
        reason: 'Clearing the painted flag lets the city run its drawing functions again. The sprite test compares the number of registered keys and a sampled pixel checksum before and after the trip.',
        lines: [4],
      },
    ],
    file: 'world.js · dropCitySprites', language: 'JavaScript · condensed',
    source: 'src/world/world.js#L18-L40',
    code: `if (!LAZY.made[cid] || keepIds.has(cid)) continue;
for (const k of LAZY.keys[cid]) delete SPR[k];
LAZY.keys[cid] = [];
LAZY.made[cid] = 0;`,
    decision: 'Keeping the most recent maps makes a quick return cheap. A longer trip pays the drawing cost again. Memory use can still vary because canvases differ in size and a single city can retain another city’s artwork.',
    evidence: '342 browser checks passed',
    test: 'In headless Edge, 168 sprite checks covered lazy painting, dependencies and rebuilding. Another 174 checks exercised arrivals and exits. The harness steps the game forward and checks whether the player can walk away after a trip.',
    testFile: 'tests/suites/sprites.js',
  },
};

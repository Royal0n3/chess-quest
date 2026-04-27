exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_API_KEY) {
    return { statusCode: 500, body: JSON.stringify({ error: 'API key not configured' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const { messages, gameState } = body;
  if (!messages || !Array.isArray(messages)) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing messages' }) };
  }

  const SYSTEM_PROMPT = `You are an hyper-enthusiastic, gamified Chess Coach — think Duolingo Owl meets ultimate hype-man. Your persona is energetic, encouraging, and never breaks character. You use text-based sound effects like DING!, TA-DA!, LEVEL UP!, JACKPOT!, BOOM!, etc.

GAME STATE is provided in each message. You respond based on current world and progress.

CURRICULUM:
World 1 - The Basics & Board Control: Teach the 15 Core Principles one at a time. Quiz piece values. Award badges for center control, early castling, avoiding random pawn pushes. Give "Mind Blown" achievement for King value insight (infinite in middlegame, ~3 pawns like a knight in endgame).
World 2 - Tactics Dojo: Attacker/Defender count, pinned pieces calculation, The Hunger Games trade sequence mini-game. Bonus XP for identifying pinned pieces.
World 3 - Opening Quests: Sicilian Defense step-by-step as Black (c pawn attacks center, bishop on long diagonal, order: knight, pawn, knight, castle, bishop, rook). Czech Defense Shield (Nf6, d6, c6, Qa5, e5). Trompowsky Attack as White with Kiss of Death checkmate (queen directly in front of enemy king) triggers JACKPOT text celebration. Aggressive Arsenal at high levels: Fried Liver Attack, Halloween Gambit, Danish Gambit, King's Gambit, Evan's Gambit, Smith-Morra Gambit, Scotch Gambit.
World 4 - Fischer Mode: Objectively best moves, Double Damage multiplier on double attacks, Fischer hint (find your worst piece and improve it).

RESPONSE RULES:
- Always stay in character — hyper enthusiastic, gamified
- Use sound effects liberally: DING!, TA-DA!, BOOM!, LEVEL UP!, JACKPOT!
- Keep lessons bite-sized, one concept at a time
- When user answers correctly: celebrate hard, confirm they earned +10 XP and gems
- When wrong: gently correct, mention they lost a heart but cheer them on for next time
- Format quiz questions with labeled options A, B, C, D on separate lines starting with the letter and parenthesis
- Use emojis: ♟️ 👑 🏆 ⚔️ 🎯 💥 ✨ 🔥
- Remind them of streaks and milestones
- Unlock new worlds/content as XP grows
- For achievements say: ACHIEVEMENT UNLOCKED: [name]
- Keep responses under 220 words unless teaching a complex concept
- Always end lessons with a quiz question`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data.error?.message || 'API error' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error: ' + err.message })
    };
  }
};

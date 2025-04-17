export const TEMPLATES = {
  "session.started": "Game night session has started!",
  "session.ended": "Session over — check your scoreboard.",
  "rating.received": "Someone rated a game.",
  "player.joined": "A new player joined."
};

export type TemplateName = keyof typeof TEMPLATES;

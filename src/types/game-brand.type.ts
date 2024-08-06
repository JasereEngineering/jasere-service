export type ScrambledWordsGameType = {
  transition_id: string;
  trivia_id: number;
  selected_answer: string;
  time_to_answer?: number;
};

export type LemonGameType = {
  selected_lemon_number: number;
  time_to_answer: number;
  transition_id: number;
};

export type GameBrand = ScrambledWordsGameType | LemonGameType;

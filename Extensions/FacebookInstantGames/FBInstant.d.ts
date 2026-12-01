/** The Facebook Instant Games SDK methods used by the runtime extension. */
type FBInstantSdk = {
  player: {
    getName(): string | null;
    getID(): string | null;
    getDataAsync(keys: string[]): Promise<FBInstantPlayerData>;
    setDataAsync(data: FBInstantPlayerData): Promise<void>;
  };
  getSupportedAPIs(): string[];
  getLeaderboardAsync(name: string): Promise<FBInstantLeaderboard>;
  getInterstitialAdAsync(placementId: string): Promise<FBInstantAd>;
  getRewardedVideoAsync(placementId: string): Promise<FBInstantAd>;
};

/** The extension stores its player data as JSON strings. */
type FBInstantPlayerData = Partial<Record<string, string>>;

type FBInstantLeaderboard = {
  setScoreAsync(score: number, extraData: string): Promise<unknown>;
  getPlayerEntryAsync(): Promise<FBInstantLeaderboardEntry | null>;
};

type FBInstantLeaderboardEntry = {
  getRank(): number | null;
  getScore(): number | null;
  getExtraData(): string | null;
};

type FBInstantAd = {
  loadAsync(): Promise<void>;
  showAsync(): Promise<void>;
};

declare var FBInstant: FBInstantSdk | undefined;

interface Window {
  FBInstant?: FBInstantSdk;
}

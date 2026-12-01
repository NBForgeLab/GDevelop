namespace gdjs {
  const logger = new gdjs.Logger('Facebook instant games');
  type FBInstantError = Pick<Error, 'message'>;
  // Read the browser window before entering the evtTools namespace.
  const browserWindow = typeof window === 'undefined' ? undefined : window;

  export namespace evtTools {
    export namespace facebookInstantGames {
      export let _preloadedInterstitial: FBInstantAd | null = null;
      export let _preloadedInterstitialLoading = false;
      export let _preloadedInterstitialLoaded = false;
      export let _preloadedRewardedVideo: FBInstantAd | null = null;
      export let _preloadedRewardedVideoLoading = false;
      export let _preloadedRewardedVideoLoaded = false;

      export const areAdsSupported = function () {
        if (typeof FBInstant === 'undefined') {
          return false;
        }
        const supportedAPIs = FBInstant.getSupportedAPIs();
        return (
          supportedAPIs.indexOf('getInterstitialAdAsync') !== -1 &&
          supportedAPIs.indexOf('getRewardedVideoAsync') !== -1
        );
      };

      export const getPlayerId = function () {
        if (typeof FBInstant === 'undefined') {
          return '';
        }
        return FBInstant.player.getID() || '';
      };

      export const getPlayerName = function () {
        if (typeof FBInstant === 'undefined') {
          return '';
        }
        return FBInstant.player.getName() || '';
      };

      export const loadPlayerData = function (
        key: string,
        successVariable: gdjs.Variable,
        errorVariable: gdjs.Variable
      ) {
        if (typeof FBInstant === 'undefined') {
          return;
        }
        errorVariable.setString('');
        successVariable.setString('');
        FBInstant.player
          .getDataAsync([key])
          .then(function (data) {
            // Let Variable.fromJSON handle missing or invalid data.
            successVariable.fromJSON(data[key]!);
          })
          .catch(function (error: FBInstantError) {
            errorVariable.setString(error.message || 'Unknown error');
          });
      };

      export const setPlayerData = function (
        key: string,
        variable: gdjs.Variable,
        successVariable: gdjs.Variable,
        errorVariable: gdjs.Variable
      ) {
        if (typeof FBInstant === 'undefined') {
          return;
        }
        errorVariable.setString('');
        successVariable.setString('');
        const data: FBInstantPlayerData = {};
        data[key] = JSON.stringify(variable.toJSObject());
        FBInstant.player
          .setDataAsync(data)
          .then(function () {
            successVariable.setString('Player data saved');
          })
          .catch(function (error: FBInstantError) {
            errorVariable.setString(error.message || 'Unknown error');
          });
      };

      export const setPlayerScore = function (
        leaderboardName: string,
        score: number,
        extraDataVariable: gdjs.Variable,
        successVariable: gdjs.Variable,
        errorVariable: gdjs.Variable
      ) {
        if (typeof FBInstant === 'undefined') {
          return;
        }
        errorVariable.setString('');
        successVariable.setString('');
        const data = JSON.stringify(extraDataVariable.toJSObject());
        FBInstant.getLeaderboardAsync(leaderboardName)
          .then(function (leaderboard) {
            return leaderboard.setScoreAsync(score, data);
          })
          .then(function () {
            successVariable.setString('Player score saved');
          })
          .catch(function (error: FBInstantError) {
            errorVariable.setString(error.message || 'Unknown error');
          });
      };

      export const getPlayerEntry = function (
        leaderboardName: string,
        rankVariable: gdjs.Variable,
        scoreVariable: gdjs.Variable,
        extraDataVariable: gdjs.Variable,
        errorVariable: gdjs.Variable
      ) {
        if (typeof FBInstant === 'undefined') {
          return;
        }
        errorVariable.setString('');
        extraDataVariable.setString('');
        FBInstant.getLeaderboardAsync(leaderboardName)
          .then(function (leaderboard) {
            return leaderboard.getPlayerEntryAsync();
          })
          .then(function (playerEntry) {
            // A missing SDK entry follows the promise's error path.
            const entry = playerEntry!;
            const rank = entry.getRank();
            rankVariable.setNumber(rank === null ? -1 : rank);
            const score = entry.getScore();
            scoreVariable.setNumber(score === null ? -1 : score);
            extraDataVariable.fromJSON(entry.getExtraData()!);
          })
          .catch(function (error: FBInstantError) {
            errorVariable.setString(error.message || 'Unknown error');
          });
      };

      export const loadInterstitialAd = function (
        adPlacementId: string,
        errorVariable: gdjs.Variable
      ) {
        if (typeof FBInstant === 'undefined') {
          return;
        }
        if (
          gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoading ||
          gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoaded
        ) {
          return;
        }
        gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoading = true;
        FBInstant.getInterstitialAdAsync(adPlacementId)
          .then(function (interstitial) {
            gdjs.evtTools.facebookInstantGames._preloadedInterstitial =
              interstitial;
            return interstitial.loadAsync();
          })
          .then(function () {
            gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoading = false;
            gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoaded = true;
            logger.info('Facebook Instant Games interstitial preloaded.');
          })
          .catch(function (err: FBInstantError) {
            gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoading = false;
            gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoaded = false;
            logger.error('Interstitial failed to preload: ' + err.message);
            errorVariable.setString(err.message || 'Unknown error');
          });
      };

      export const showInterstitialAd = function (
        errorVariable: gdjs.Variable
      ) {
        if (typeof FBInstant === 'undefined') {
          return;
        }
        if (!gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoaded) {
          return;
        }
        gdjs.evtTools.facebookInstantGames
          ._preloadedInterstitial!.showAsync()
          .then(function () {
            logger.info('Facebook Instant Games interstitial shown.');
          })
          .catch(function (err: FBInstantError) {
            logger.error('Interstitial failed to show: ' + err.message);
            errorVariable.setString(err.message || 'Unknown error');
          })
          .then(function () {
            gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoaded = false;
          });
      };

      export const isInterstitialAdReady = function () {
        return gdjs.evtTools.facebookInstantGames._preloadedInterstitialLoaded;
      };

      export const loadRewardedVideo = function (
        adPlacementId: string,
        errorVariable: gdjs.Variable
      ) {
        if (typeof FBInstant === 'undefined') {
          return;
        }
        if (
          gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoading ||
          gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoaded
        ) {
          return;
        }
        gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoading = true;
        FBInstant.getRewardedVideoAsync(adPlacementId)
          .then(function (rewardedVideo) {
            gdjs.evtTools.facebookInstantGames._preloadedRewardedVideo =
              rewardedVideo;
            return rewardedVideo.loadAsync();
          })
          .then(function () {
            gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoading = false;
            gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoaded = true;
            logger.info('Facebook Instant Games rewarded video preloaded.');
          })
          .catch(function (err: FBInstantError) {
            gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoading = false;
            gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoaded = false;
            logger.error('Rewarded video failed to preload: ' + err.message);
            errorVariable.setString(err.message || 'Unknown error');
          });
      };

      export const showRewardedVideo = function (errorVariable: gdjs.Variable) {
        if (typeof FBInstant === 'undefined') {
          return;
        }
        if (!gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoaded) {
          return;
        }
        gdjs.evtTools.facebookInstantGames
          ._preloadedRewardedVideo!.showAsync()
          .then(function () {
            logger.info('Facebook Instant Games rewarded video shown.');
          })
          .catch(function (err: FBInstantError) {
            logger.error('Rewarded video failed to show: ' + err.message);
            errorVariable.setString(err.message || 'Unknown error');
          })
          .then(function () {
            gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoaded = false;
          });
      };

      export const isRewardedVideoReady = function () {
        return gdjs.evtTools.facebookInstantGames._preloadedRewardedVideoLoaded;
      };
      if (typeof FBInstant === 'undefined' && browserWindow) {
        logger.log('Creating a mocked version of Facebook Instant Games.');

        /**
         * A mocked Leaderboard, part of the mock of FBInstant.
         * @ignore
         */
        class MockedLeaderboard implements FBInstantLeaderboard {
          _playerScore: number | null = null;
          _playerRank: number | null = null;
          _playerExtraData: string | null = null;

          setScoreAsync(score: number, extraData: string): Promise<void> {
            const that = this;
            return new Promise(function (resolve) {
              that._playerScore = score;
              that._playerRank = 1;
              that._playerExtraData = extraData;
              resolve();
            });
          }

          getPlayerEntryAsync(): Promise<FBInstantLeaderboardEntry> {
            const that = this;
            return new Promise(function (resolve) {
              resolve({
                getScore: function () {
                  return that._playerScore;
                },
                getRank: function () {
                  return that._playerRank;
                },
                getExtraData: function () {
                  return that._playerExtraData;
                },
              });
            });
          }
        }

        /**
         * A mocked RewardedVideo, part of the mock of FBInstant.
         * @ignore
         */
        class MockedRewardedVideo implements FBInstantAd {
          _isLoaded: boolean = false;

          loadAsync() {
            this._isLoaded = true;
            return Promise.resolve();
          }

          showAsync(): Promise<void> {
            if (this._isLoaded) {
              logger.info(
                'In a real Instant Game, a video reward should have been shown to the user.'
              );
              return Promise.resolve();
            }
            return Promise.reject(new Error('Rewarded video is not loaded.'));
          }
        }

        /**
         * A mocked MockedInterstitial, part of the mock of FBInstant.
         * @ignore
         */
        class MockedInterstitial implements FBInstantAd {
          _isLoaded: boolean = false;

          loadAsync() {
            this._isLoaded = true;
            return Promise.resolve();
          }

          showAsync(): Promise<void> {
            if (this._isLoaded) {
              logger.info(
                'In a real Instant Game, an interstitial should have been shown to the user.'
              );
              return Promise.resolve();
            }
            return Promise.reject(new Error('Interstitial is not loaded.'));
          }
        }
        const supportedAPIs: Array<string> = [];
        const FBInstantMock: FBInstantSdk & {
          _mockedPlayerData: FBInstantPlayerData;
          _mockedLeaderboards: Partial<Record<string, MockedLeaderboard>>;
        } = {
          _mockedPlayerData: {},
          _mockedLeaderboards: {},
          player: {
            getName: function () {
              return 'Fake player name';
            },
            getID: function () {
              return '12345678';
            },
            getDataAsync: function (_keys) {
              return new Promise(function (resolve) {
                resolve(FBInstantMock._mockedPlayerData);
              });
            },
            setDataAsync: function (data) {
              return new Promise<void>(function (resolve) {
                FBInstantMock._mockedPlayerData = data;
                resolve();
              });
            },
          },
          getLeaderboardAsync: function (leaderboardName) {
            return new Promise(function (resolve) {
              const leaderboard =
                FBInstantMock._mockedLeaderboards[leaderboardName] ||
                new MockedLeaderboard();
              FBInstantMock._mockedLeaderboards[leaderboardName] = leaderboard;
              resolve(leaderboard);
            });
          },
          getInterstitialAdAsync: function () {
            return Promise.resolve(new MockedInterstitial());
          },
          getRewardedVideoAsync: function () {
            return Promise.resolve(new MockedRewardedVideo());
          },
          getSupportedAPIs: function () {
            return supportedAPIs;
          },
        };

        // Retrieve the name of the supported APIs in our mock.
        const mockProperties: Record<string, unknown> = FBInstantMock;
        for (const property in mockProperties) {
          const value = mockProperties[property];
          if (value !== null && typeof value === 'object') {
            const nestedProperties = value as Record<string, unknown>;
            for (const subProperty in nestedProperties) {
              if (typeof nestedProperties[subProperty] === 'function') {
                supportedAPIs.push(property + '.' + subProperty);
              }
            }
          } else if (typeof value === 'function') {
            supportedAPIs.push(property);
          }
        }
        browserWindow.FBInstant = FBInstantMock;
      }
    }
  }
}

import {
  type AuthCredential,
  GithubAuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  type OAuthCredentialOptions,
} from 'firebase/auth';

export const userCancellationErrorName = 'UserCancellationError';

export class UserCancellationError extends Error {
  constructor(message: string) {
    super(message);

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, UserCancellationError);
    }

    this.name = userCancellationErrorName;
  }
}

const getOptionalString = (
  record: Record<string, unknown>,
  key: string
): string | undefined => {
  const value = record[key];
  return typeof value === 'string' ? value : undefined;
};

/**
 * Build a Firebase OAuth credential from the token payload returned by the
 * authorization websocket.
 */
export const createOAuthCredentialFromTokenData = ({
  provider,
  data,
}: {
  provider: 'apple' | 'google' | 'github';
  data: Record<string, unknown>;
}): AuthCredential => {
  if (provider === 'google') {
    return GoogleAuthProvider.credential(getOptionalString(data, 'credential'));
  }
  if (provider === 'github') {
    const accessToken = getOptionalString(data, 'accessToken');
    if (accessToken === undefined) {
      throw new Error('Missing GitHub accessToken in token data.');
    }
    return GithubAuthProvider.credential(accessToken);
  }
  const appleCredentialOptions: OAuthCredentialOptions & {
    nonce?: string;
  } = {
    idToken: getOptionalString(data, 'id_token'),
    // Typescript types declaration indicates the parameter `rawNonce` should be
    // set but it only works with `nonce`.
    nonce: getOptionalString(data, 'raw_nonce'),
  };
  return new OAuthProvider('apple.com').credential(appleCredentialOptions);
};

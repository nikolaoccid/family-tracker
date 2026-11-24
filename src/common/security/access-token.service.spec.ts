import { AppConfig } from '../config/app-config';
import { AccessTokenService } from './access-token.service';

const make = (secret: string) => new AccessTokenService({ jwtSecret: secret } as AppConfig);

describe('AccessTokenService', () => {
  it('round-trips the user id', () => {
    const tokens = make('jwt-secret-0123456');
    expect(tokens.verify(tokens.sign('user-1'))).toBe('user-1');
  });

  it('rejects tokens from another secret and missing tokens', () => {
    expect(() => make('jwt-secret-0123456').verify(make('other-secret-0000000').sign('u'))).toThrow(
      /Invalid or expired/,
    );
    expect(() => make('jwt-secret-0123456').verify(undefined)).toThrow(/Missing token/);
  });
});

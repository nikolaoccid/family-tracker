import type { IssuedToken } from '../../common/security/access-token.service';

export class IssuedTokenDto implements IssuedToken {
  token: string;
  /** ISO timestamp the token stops working. */
  expiresAt: string;
}

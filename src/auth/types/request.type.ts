import type { User } from '../../users/user.entity';
import type { SessionType } from './session.type';

export interface RequestType extends Request {
  session?: SessionType;
  user?: User;
}

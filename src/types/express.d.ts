// src/types/express.d.ts
import { UserRole } from "../modules/user/user.types";

declare global {
    namespace Express {
        interface Request {
            user?: {
                id:         number;
                phone:      string;
                role:       UserRole;
            };
        }
    }
}

export {};
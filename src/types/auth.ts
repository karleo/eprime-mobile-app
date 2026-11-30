/** Shapes returned by primexyz `MobileAuthController` (`/api/v1/auth/*`). */

export type User = {
  id: number;
  name: string;
  email: string;
  permissions: string[];
  roles: string[];
};

export type Branch = { id: number; code: string; name: string };

export type Warehouse = { id: number; code: string; name: string; branch_id: number };

export type UserContext = {
  organization: { id: number; code: string; legal_name: string } | null;
  branch: Branch | null;
  branches: Branch[];
  warehouses: Warehouse[];
};

export type LoginResponse = {
  token: string;
  abilities: string[];
  user: User;
  context: UserContext;
  policies_required: boolean;
};

export type MeResponse = {
  user: User;
  context: UserContext;
};

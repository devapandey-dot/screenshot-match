import { signJwt } from "../middleware/auth.js";
import { parseBody, sendJson } from "../middleware/http.js";
import { AuditModel } from "../models/audit.model.js";
import { UserModel } from "../models/user.model.js";

export async function login(req, res) {
  const body = await parseBody(req);
  const user = UserModel.findByEmailOrRole(body.email, body.role);

  if (!user) return sendJson(res, { error: "Invalid credentials" }, 401);
  if (body.password !== undefined && String(body.password).length < 4) {
    return sendJson(res, { error: "Password must be at least 4 characters" }, 401);
  }

  const token = signJwt({ sub: user.id, email: user.email, name: user.name, role: user.role });
  await AuditModel.record({
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "login",
    targetType: "user",
    targetLabel: user.email,
    details: "Signed in with JWT session",
  });

  return sendJson(res, { user, token });
}

export function me(req, res) {
  const user = UserModel.findById(req.user?.sub) ?? req.user;
  return sendJson(res, { user });
}

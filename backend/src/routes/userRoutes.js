import express from "express";
import { requireLogin } from "../middleware/requireLogin.js";
import { updateUserName } from "../../services/user-service.js";

const router = express.Router();

// Replaces POST /profile/name. The validation stays in updateUserName.
router.patch("/me/name", requireLogin, async (req, res, next) => {
  try {
    const { name } = req.body || {};
    const result = await updateUserName(req.session.userId, name);

    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    return res.json({ outcome: "success", user: result.user });
  } catch (err) {
    next(err);
  }
});

export default router;

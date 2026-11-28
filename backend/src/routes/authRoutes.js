import express from "express";
import { registerUser, loginUser, safeRedirect } from "../../services/auth-service.js";
import { getUserById } from "../../services/user-service.js";
import { requireLogin } from "../middleware/requireLogin.js";

const router = express.Router();

// Returns to the requested internal page after logging in.
const redirectTarget = (req) => safeRedirect(req.body?.redirect || req.query.redirect, "/myProfile");

// Replaces GET /login: the React app owns the form, the backend only reports
// whether a session is active.
router.get("/me", async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.json({ authenticated: false, user: null });
    }

    const user = await getUserById(req.session.userId);
    if (!user) {
      return req.session.destroy(() => {
        res.json({ authenticated: false, user: null });
      });
    }

    return res.json({ authenticated: true, user });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await loginUser(email, password);

    if (!user) {
      return res.status(401).json({
        error: "Incorrect email or password.",
        values: { email: email || "" }
      });
    }

    req.session.userId = user.id;
    return res.json({
      outcome: "success",
      user,
      redirectTo: redirectTarget(req)
    });
  } catch (err) {
    next(err);
  }
});

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};
    const values = { name: name || "", email: email || "" };

    if (password !== confirmPassword) {
      return res.status(400).json({
        error: "The passwords do not match.",
        values
      });
    }

    const result = await registerUser({ name, email, password });
    if (result.error) {
      return res.status(400).json({ error: result.error, values });
    }

    req.session.userId = result.user.id;
    return res.status(201).json({
      outcome: "success",
      user: result.user,
      redirectTo: redirectTarget(req)
    });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", requireLogin, (req, res) => {
  req.session.destroy(() => {
    res.json({ outcome: "success", redirectTo: "/" });
  });
});

export default router;

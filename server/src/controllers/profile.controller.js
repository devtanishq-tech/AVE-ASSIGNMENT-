import { profile } from '../models/profile.model.js';

export function getProfile(_req, res) {
  res.json(profile);
}

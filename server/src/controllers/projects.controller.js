import { getProjects } from '../services/github.service.js';

export async function listProjects(_req, res, next) {
  try {
    res.set('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=600');
    res.json(await getProjects());
  } catch (error) {
    next(error);
  }
}

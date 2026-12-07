const r = require('express').Router();
const handler = (req, res) => res.json({ slug: 'g1-tower-conquest-api', name: 'Tower Conquest', team: 'G1', developer: 'patricia-gido', description: 'My build for Bibliopolis: Tower Conquest, a tactical multiplayer quiz game for CS 313', version: '1.0.0', min_players: 2, max_players: 4 });
r.get(['/', ''], handler);
module.exports = r;
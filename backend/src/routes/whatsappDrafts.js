const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { getUserClient } = require('../supabaseClient');
const dbError = require('../utils/dbError');

const router = express.Router();

router.use(requireAuth);

// Read-only: rows are written by the n8n workflow. The user-scoped client
// means RLS returns only the signed-in agent's own rows.
router.get('/', async (req, res) => {
  const db = getUserClient(req.userToken);
  const { data, error } = await db
    .from('recall_replies')
    .select('id, customer_phone, customer_name, customer_message, reply, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return dbError(res, 'recall_replies:list', error);
  res.json(data);
});

module.exports = router;

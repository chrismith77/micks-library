import { handlers } from '../_lib/db.js';

export default (req, res) => handlers().collection(req, res);

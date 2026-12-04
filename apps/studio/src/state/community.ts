import { createCommunity } from '../community/create-community.js';
import { siteUrl } from '../site-url.js';
import { database } from './database.js';

export const community = createCommunity({ database, origin: siteUrl });

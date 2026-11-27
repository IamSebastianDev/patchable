import { createRouter } from '@grainular/router';
import { RackPage } from './pages/rack.page.js';
import { WorkshopPage } from './pages/workshop.page.js';

/** The views of the app. Anything unknown shows the rack. */
export const router = createRouter('/', [
  { path: '', component: () => RackPage() },
  { path: 'workshop', component: () => WorkshopPage() },
  { path: '*', component: () => RackPage() },
]);

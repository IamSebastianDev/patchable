import { createRouter } from '@grainular/router';
import { leaveWorkshop } from './guard/leave-workshop.js';
import { takeModule } from './guard/take-module.js';
import { ModulesPage } from './pages/modules.page.js';
import { RackPage } from './pages/rack.page.js';
import { WorkshopPage } from './pages/workshop.page.js';

/** The views of the app. Anything unknown shows the rack. */
export const router = createRouter('/', [
  { path: '', component: () => RackPage(), use: [leaveWorkshop] },
  { path: 'workshop', component: () => WorkshopPage(), use: [takeModule] },
  { path: 'modules', component: () => ModulesPage(), use: [leaveWorkshop] },
  { path: '*', component: () => RackPage(), use: [leaveWorkshop] },
]);

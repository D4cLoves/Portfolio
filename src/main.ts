import { initForm } from './scripts/form';
import { initModals } from './scripts/modals';
import { initPortraitGlass } from './scripts/portrait-glass';

initForm({ formSelector: '.contact__form', apiEndpoint: '/api/contact' });
initModals();
initPortraitGlass();

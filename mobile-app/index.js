// Import comprehensive global setup first - this must be the very first import
require('./globals');

import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);

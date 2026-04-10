import { createApp } from 'vue'
import App from './App.vue'

import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faGithub } from '@fortawesome/free-brands-svg-icons'
import { faInbox, faTableColumns, faChartPie, faUsers, faList, faSpinner, faCheckCircle, faQuestionCircle, faMoon, faSun } from '@fortawesome/free-solid-svg-icons';

import './style.css'

library.add(faGithub, faInbox, faTableColumns, faChartPie, faUsers, faList, faSpinner, faCheckCircle, faQuestionCircle, faMoon, faSun)

const app = createApp(App)

app.component('font-awesome-icon', FontAwesomeIcon)

app.mount('#app')

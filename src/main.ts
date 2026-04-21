import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faGithub } from '@fortawesome/free-brands-svg-icons'
import { faInbox, faTableColumns, faChartPie, faUsers, faList, faSpinner, faCheckCircle, faQuestionCircle, faMoon, faSun, faTag, faGaugeHigh, faUserGroup, faCodeBranch, faPenNib, faLink, faComments } from '@fortawesome/free-solid-svg-icons';

import './style.css'

library.add(faGithub, faInbox, faTableColumns, faChartPie, faUsers, faList, faSpinner, faCheckCircle, faQuestionCircle, faMoon, faSun, faTag, faGaugeHigh, faUserGroup, faCodeBranch, faPenNib, faLink, faComments)

const app = createApp(App)

app.component('font-awesome-icon', FontAwesomeIcon)
app.use(router)

app.mount('#app')

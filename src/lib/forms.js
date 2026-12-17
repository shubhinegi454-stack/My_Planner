import { FOCUS } from './stats.js'
import { today } from './dates.js'
const P = ['High', 'Medium', 'Low']
export const taskFields = [
  { name:'title', label:'Title', required:true }, { name:'desc', label:'Description', type:'textarea', rows:2 },
  { name:'date', label:'Day', type:'date', half:true }, { name:'deadline', label:'Deadline', type:'date', half:true },
  { name:'start', label:'Start time', type:'time', half:true }, { name:'end', label:'End time', type:'time', half:true },
  { name:'priority', label:'Priority', type:'select', options:P, default:'Medium', half:true },
  { name:'category', label:'Category', type:'select', options:FOCUS, half:true },
  { name:'reminder', label:'Remind me at', type:'time' },
]
export const habitFields = [
  { name:'name', label:'Habit name', required:true },
  { name:'category', label:'Category', type:'select', options:FOCUS, default:'Health' },
  { name:'freq', label:'Frequency', type:'select', options:[['daily','Every day'],['weekly','Times per week'],['days','Selected days']], half:true },
  { name:'times', label:'Times per week (weekly only)', type:'number', min:1, max:7, default:3, half:true },
  { name:'days', label:'Days (selected days only)', type:'days' },
]
export const goalFields = [
  { name:'title', label:'Goal title', required:true }, { name:'desc', label:'Description', type:'textarea', rows:2 },
  { name:'scope', label:'Horizon', type:'select', options:['Yearly','Quarterly','Monthly','Weekly'], half:true },
  { name:'category', label:'Category', type:'select', options:FOCUS, half:true },
  { name:'due', label:'Target date', type:'date', default:'2027-12-31', half:true },
  { name:'priority', label:'Priority', type:'select', options:P, default:'Medium', half:true },
  { name:'progress', label:'Progress % (used when there are no milestones)', type:'number', min:0, max:100, default:0 },
  { name:'notes', label:'Notes', type:'textarea', rows:2 },
]
export const EVENT_TYPES = ['Personal','Academic','Birthday','Deadline','Holiday','Milestone']
export const eventFields = [
  { name:'title', label:'Title', required:true },
  { name:'date', label:'Date', type:'date', required:true, half:true }, { name:'time', label:'Time', type:'time', half:true },
  { name:'type', label:'Type', type:'select', options:EVENT_TYPES, half:true },
  { name:'repeat', label:'Repeats', type:'select', options:[['none','Once'],['yearly','Every year']], half:true },
  { name:'remind', label:'Reminder', type:'select', options:[['none','None'],['0','On the day'],['1','1 day before'],['7','1 week before']] },
  { name:'notes', label:'Notes', type:'textarea', rows:2 },
]

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const initialValues = [2,5,1,4];
let currentLesson = 'loop';
let codeLanguage = 'cpp';
let dataValues = [...initialValues];
const savedNumberData = {loop:[...initialValues],bubble:[5,2,8,1,6],selection:[5,2,8,1,6],insertion:[5,2,8,1,6],factorial:[4],stack:[...initialValues],condition:[82],'sorting-comparison':[5,2,8,1,6]};
const sortingLessonIds = new Set(['bubble','selection','insertion','merge-sort','quick-sort','sorting-comparison']);
const savedSortDirections = Object.fromEntries([...sortingLessonIds].map(id=>[id,'asc']));
function sortDirectionFor(id=currentLesson){return savedSortDirections[id]||'asc';}
function setSortDirectionFor(id,direction){if(sortingLessonIds.has(id))savedSortDirections[id]=direction==='desc'?'desc':'asc';}
let stringInput = 'level';
let stringPairInput = { lcs: ['ABCD', 'ACD'] };
let stepIndex = 0;
let timer = null;
let playbackDelay = 1250;
let selectedAnswer = null;
let compareValues = [5,2,8,1,6];
let compareState = null;
let compareSelected = ['bubble','selection','insertion'];
let compareDirection = 'asc';


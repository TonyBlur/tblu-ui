import {parseISODate,parseTime} from './temporal-math.mjs';

let nextWorkflow = 0;
const columns = ['Backlog','In progress','Done'];

/** Immutable reorder used by pointer, keyboard and button interactions alike. */
export function moveKanbanTask(tasks,id,column,index = Infinity,allowedColumns = columns) {
  if (!allowedColumns.includes(column)) throw new RangeError('Unknown task column');
  const moving=tasks.find(task=>task.id===id);if(!moving)return tasks.map(task=>({...task}));
  const rest=tasks.filter(task=>task.id!==id).map(task=>({...task}));
  const peers=rest.filter(task=>task.column===column),position=Math.max(0,Math.min(peers.length,Number.isFinite(index)?Math.trunc(index):peers.length));
  const insertion=position<peers.length?rest.findIndex(task=>task.id===peers[position].id):peers.length?rest.findIndex(task=>task.id===peers.at(-1).id)+1:rest.length;
  rest.splice(insertion,0,{...moving,column});return rest;
}

export function validateWizard(values) {
  if(typeof values.name!=='string'||!values.name.trim()||values.name.trim().length>80)return {field:'name',message:'Enter a workspace name of 1–80 characters.'};
  if(typeof values.email!=='string'||!/^\S+@\S+\.\S+$/.test(values.email)||values.email.length>254)return {field:'email',message:'Enter an email address such as name@example.com.'};
  if(values.accept!==true)return {field:'accept',message:'Confirm that this is a local demonstration.'};
  return null;
}
export function validateWizardStep(values,step){
  if(!Number.isInteger(step)||step<0||step>2)throw new RangeError('Unknown wizard step');
  return validateWizard({...values,...(step<1?{email:'demo@example.com'}:{}),...(step<2?{accept:true}:{})});
}

/** Floating local dates/times, without implying timezone or recurrence support. */
export function normalizeAgendaEvent(value) {
  if(typeof value?.title!=='string'||!value.title.trim()||value.title.trim().length>120)throw new Error('Enter an event title of 1–120 characters.');
  if(!parseISODate(value.date)||parseTime(value.time)===null)throw new Error('Enter a valid date and time.');
  const duration=Number(value.duration);
  if(!Number.isInteger(duration)||duration<5||duration>480)throw new Error('Duration must be 5–480 minutes.');
  return {title:value.title.trim(),date:value.date,time:value.time,duration};
}

export const workflowCoverage=Object.freeze([
  {ids:[100,101,102,103,104],level:'local-pattern',limits:'No network delivery, presence service or persistence.'},
  {ids:[95,96,97,98,99],level:'pattern',limits:'Host owns durable workflow state and permissions.'},
  {ids:[57],level:'primitive',limits:'Local duration/countdown; no wall-clock scheduling.'},
]);

/** Form controller with IME-safe shortcut, async busy/error and non-destructive drafts. */
export function mountMessageComposer(form,{textarea=form.querySelector('textarea'),sendButton=form.querySelector('[type=submit]'),getAttachments=()=>[],onSend,onReset,onDraftChange,onError}={}) {
  if(!textarea||!sendButton||typeof onSend!=='function')throw new TypeError('Composer requires a textarea, submit button and onSend callback');
  let busy=false,destroyed=false;const listeners=[];
  const listen=(node,type,handler)=>{node.addEventListener(type,handler);listeners.push(()=>node.removeEventListener(type,handler));};
  const snapshot=()=>({text:textarea.value,attachments:[...getAttachments()]});
  const refresh=()=>{if(destroyed)return;sendButton.disabled=busy||(!textarea.value.trim()&&!getAttachments().length);form.setAttribute('aria-busy',String(busy));onDraftChange?.(snapshot());};
  const report=error=>{if(onError)onError(error);else form.dispatchEvent(new form.ownerDocument.defaultView.CustomEvent('tblu-error',{bubbles:true,composed:true,detail:{error,source:'message-composer'}}));};
  const submit=async()=>{
    if(destroyed||busy)return false;const draft=snapshot();if(!draft.text.trim()&&!draft.attachments.length)return false;
    busy=true;refresh();
    try{await onSend({...draft,text:draft.text.trim()});if(destroyed)return true;
      const current=snapshot(),sameAttachments=current.attachments.length===draft.attachments.length&&current.attachments.every((item,index)=>item===draft.attachments[index]);
      if(current.text===draft.text)textarea.value='';if(sameAttachments)onReset?.({sent:true});refresh();return true;
    }catch(error){if(!destroyed)report(error);return false;}
    finally{busy=false;refresh();}
  };
  listen(form,'submit',event=>{event.preventDefault();void submit();});listen(form,'change',refresh);listen(textarea,'input',refresh);
  listen(textarea,'keydown',event=>{if(!event.isComposing&&event.keyCode!==229&&(event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();form.requestSubmit();}});
  refresh();return {refresh,submit,get draft(){return snapshot();},clear(){if(destroyed)return;textarea.value='';onReset?.({sent:false});refresh();},destroy(){if(destroyed)return;destroyed=true;listeners.forEach(remove=>remove());form.removeAttribute('aria-busy');}};
}


/** Monotonic countdown model. The view owns labels and the animation clock. */
export function createCountdown(seconds=10, now=()=>performance.now()) {
  let duration=0, remaining=0, deadline=null;
  function reset(value=duration) {
    if(!Number.isInteger(value)||value<1||value>300)throw new RangeError('Expected 1 to 300 seconds');
    duration=value;
    remaining=value*1000;
    deadline=null;
  }
  function read() {
    if(deadline!==null){
      remaining=Math.max(0,deadline-now());
      if(!remaining)deadline=null;
    }
    return remaining;
  }
  reset(seconds);
  return {reset,read,start(){
    if(deadline!==null)return;
    if(!remaining)reset();
    deadline=now()+remaining;
  },pause(){read();deadline=null;}};
}

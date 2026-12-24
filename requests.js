/* Private mail for Juni. Drafts stay in the form until accepted or the page closes. */
(() => {
 'use strict';
 const C=window.JuniCore,$=s=>document.querySelector(s);
 let content,preview=false;

 function values(form){
  const raw=Object.fromEntries(new FormData(form));
  const handle=raw.handle.trim(),common={handle,_gotcha:raw._gotcha||''};
  const credit=raw.credit&&handle?'Yes':'No';
  if(raw.kind==='yap')return {...common,subject:'Just yapping',message:raw.message.trim()};
  if(raw.kind==='bot')return {...common,subject:'Bot request',character:raw.character.trim(),message:raw.message.trim(),credit};
  return {...common,subject:raw.subject||'',scene:raw.scene.trim(),mood:raw.mood||'Not specified',detail:raw.detail.trim(),credit};
 }
 function requestText(v){
  const lines='scene' in v
   ? ['A scene request for Juni ♡','Who: '+(v.subject||'Still deciding'),'Scene: '+v.scene,'Mood: '+v.mood,v.detail&&'The part I’m attached to: '+v.detail]
   : [v.subject+' for Juni ♡',v.character&&'Who: '+v.character,v.message];
  lines.push('From: '+(v.handle||'A mysterious influence'));
  if(v.credit)lines.push('Public credit: '+v.credit);
  return lines.filter(Boolean).join('\n\n');
 }
 function inbox(prefix,form,message){
  const field=name=>$('#'+prefix+'-'+name);
  const feedback=field('feedback'),send=field('send'),copy=field('copy'),fallback=field('copy-fallback');
  let sending=false;
  function state(){
   const mode=C.requestMode(content.home),hosted=mode==='hosted'&&!preview;
   const yap=form.elements.kind?.value==='yap';
   if(form.elements.kind){
    form.querySelectorAll('[data-bot-only]').forEach(el=>el.hidden=yap);
    form.elements.character.disabled=yap;
    form.elements.credit.disabled=yap;
    field('prompt').textContent=yap?'okay, i’m listening. ♡':'give me the plot. or the vibes.';
    message.placeholder=yap?'Juni, we need to talk about what just happened in my chat…':defaultPrompt;
   }
   field('availability').textContent=preview?'creator preview · sending disabled':mode==='paused'?'catching up · inbox paused':mode==='unconnected'?'inbox opening soon':content.home.requestStatus==='selective'?'selectively accepting':'open for suggestions';
   field('delivery').textContent=preview?'This is a browser draft. Sending is disabled in creator preview.':
    mode==='paused'?'the pile has developed its own weather system. i’m catching up. you can still keep a copy.':
    mode==='unconnected'?'Cricket is still setting up the inbox. You can keep a copy, but nothing can be sent yet.':
    hosted?'The private inbox opens in a new tab.':
    'This goes to Juni’s private inbox through Formspree. Your handle is optional.';
   form.hidden=hosted;
   const link=field('hosted');
   link.hidden=!hosted;
   if(hosted)link.href=C.safeUrl(content.home.requestFormUrl);
   else link.removeAttribute('href');
   send.disabled=mode!=='inline'||preview||sending;
   send.textContent=sending?'placing it gently…':yap?'send my yap ♡':form.elements.kind?'send my bot request':'place this gently on my desk';
   send.setAttribute('aria-describedby',field('delivery').id);
   field('fields').disabled=copy.disabled=sending;
  }
  const defaultPrompt=message.placeholder;
  form.addEventListener('input',()=>{
   feedback.textContent='';
   fallback.hidden=true;
   message.setCustomValidity('');
  });
  form.addEventListener('change',e=>{if(e.target.name==='kind')state()});
  copy.addEventListener('click',async()=>{
   const text=requestText(values(form));
   try{
    await navigator.clipboard.writeText(text);
    feedback.textContent='copied ♡ nothing has been sent to Juni.';
    fallback.hidden=true;
   }catch{
    const output=field('copy-text');
    output.value=text;
    fallback.hidden=false;
    output.focus();
    output.select();
    feedback.textContent='Select and copy the text below. Nothing has been sent to Juni.';
   }
  });
  form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(sending)return;
   if(preview||C.requestMode(content.home)!=='inline'){
    feedback.textContent='The inbox isn’t open here. You can still keep a copy.';
    return;
   }
   message.setCustomValidity(message.value.trim()?'':'Give me a little something to read. ♡');
   if(!form.reportValidity())return;
   const payload=values(form);
   sending=true;
   feedback.textContent='one moment. Cricket is supervising.';
   state();
   form.setAttribute('aria-busy','true');
   try{
    await C.submitRequest(content.home,payload);
    form.reset();
    feedback.textContent='scene' in payload?'your idea has joined the pile. Cricket has been informed. he has offered no useful feedback. ♡':
     payload.subject==='Bot request'?'your bot request made it to my desk. if i get attached, i’m blaming you. ♡':
     'your note made it to my desk. thank you for yapping with me. ♡';
    fallback.hidden=true;
   }catch{
    feedback.textContent='We couldn’t confirm delivery. Your note is still here. Keep a copy or try again.';
   }finally{
    sending=false;
    form.removeAttribute('aria-busy');
    state();
   }
  });
  return state;
 }
 const sceneState=inbox('request',$('#scene-request-form'),$('#request-idea'));
 const mailState=inbox('mail',$('#mail-form'),$('#mail-message'));
 function render(next,isPreview=false){
  content=next;
  preview=isPreview;
  const select=$('#request-subject'),selected=select.value;
  select.replaceChildren(new Option('choose your next unfortunate attachment',''));
  for(const [name,list] of [['Bots',content.worlds],['Universes',content.collections]]){
   const group=document.createElement('optgroup');
   group.label=name;
   list.forEach(item=>group.append(new Option(item.title,item.title)));
   select.append(group);
  }
  select.append(new Option('I haven’t thought that far ahead.','I haven’t thought that far ahead.'));
  if([...select.options].some(o=>o.value===selected))select.value=selected;
  sceneState();
  mailState();
 }
 $('#request-cricket').addEventListener('click',()=>{$('#cricket-reply').textContent='Cricket has reviewed your proposal. His only note is “more naps.”'});
 window.JuniRequests={render};
})();

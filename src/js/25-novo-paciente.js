/* ---------- "Novo paciente": limpa tudo o que é do paciente, em todas as abas (regra 5) ---------- */
const FR_PADRAO=JSON.parse(JSON.stringify(fr));
function novoPaciente(){
  // conduta, atendimento, checklist e edições temporárias da receita
  if(atPac) pacSnap();
  atTempoFecha(); if(typeof atExSugR!=="undefined") atExSugR=null;
  atd=ATD_VAZIO(); atPac=null; atdSessaoApaga(); atAberta=1;
  // a conduta (hipótese) é do paciente: o próximo começa sem ela (senão herda a hipótese na lista)
  $("#evCond").value=""; {const q=$("#atCondQ"),sg=$("#atCondSug");if(q)q.value="";if(sg)sg.innerHTML=""} Object.assign(pac,{idade:"",sexo:"",peso:"",cr:"",gest:false,pnc:false,dip:false,aine:false,sulfa:false}); ui.perfil=[];
  [chk,sess,scState,contasVal,rxSel,rxOut,hospInt].forEach(o=>Object.keys(o).forEach(k=>delete o[k]));
  evScores=[]; Object.assign(dc,{peso:"",grupo:"AB",crianca:false});
  // evolução e atestado
  if(ui.tab==="evolucao") renderEv();
  $("#atDias").value="1"; $("#atCid").value=""; $("#atAut").checked=false; $("#atHora").value=""; atManual=false;
  // pesos das calculadoras, pediatria, fichas e bomba
  ui.peso=""; $("#peso").value=""; calcScq="";
  ui.pdPeso=""; ui.pdAnos=""; ui.pdMeses=""; $("#pdPeso").value=""; $("#pdAnos").value=""; $("#pdMeses").value=""; pedManual=false;
  mui.peso=""; bic.peso=""; $("#bicPeso").value="";
  // feridas e busca
  fr=JSON.parse(JSON.stringify(FR_PADRAO)); frManual=false;
  $$("#tab-feridas input").forEach(i=>{if(i.type==="checkbox"||i.type==="radio")i.checked=false;else i.value=""});
  $("#gq").value=""; renderBusca();
  saveUI(); setTab(ui.tab); if(ui.tab==="prescricoes") renderDetail();
  toast("Pronto para o próximo paciente");
}
// dois toques: o primeiro pede confirmação por 3 s, para não apagar sem querer
function bindNovoPaciente(b){
  let t=null; const rot=b.textContent;
  b.onclick=()=>{
    if(!b.classList.contains("confirma")){b.classList.add("confirma");b.textContent="Tocar de novo para limpar";t=setTimeout(()=>{b.classList.remove("confirma");b.textContent=rot},3000);return}
    clearTimeout(t); b.classList.remove("confirma"); b.textContent=rot;
    const g=typeof atdGuardaSemNome==="function"?atdGuardaSemNome():null; novoPaciente();
    if(g) toast(`O atendimento sem nome ficou na lista como "${g.nome}"`);
  };
}
bindNovoPaciente($("#novoPac"));

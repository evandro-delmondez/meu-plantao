/* ---------- busca: palavras do dia a dia → termos das condutas (só navegação; nada clínico) ----------
   Cada entrada: [frase como o paciente ou o colega fala, [termos que aparecem nas condutas]].
   A frase pode ter várias palavras; as mais longas são reconhecidas primeiro.
   Termo com espaço é procurado como trecho ("dor toracica"); sem espaço, como início de palavra. */
const BUSCA_DIC=[
 ["dor no peito",["dor toracica","coronariana","precordial"]],["aperto no peito",["dor toracica","coronariana"]],["dor toracica",["dor toracica","coronariana"]],
 ["falta de ar",["dispneia","asma","broncoespasmo","dpoc"]],["cansaco para respirar",["dispneia","asma"]],["dificuldade para respirar",["dispneia","asma","bronquiolite"]],["chiado",["sibilancia","asma","broncoespasmo","bronquiolite"]],
 ["ardencia ao urinar",["disuria","itu","cistite"]],["ardencia para urinar",["disuria","itu","cistite"]],["ardor ao urinar",["disuria","itu","cistite"]],["arde para urinar",["disuria","itu","cistite"]],["dor para urinar",["disuria","itu","cistite"]],["queimacao ao urinar",["disuria","itu","cistite"]],
 ["ardencia",["ardor","ardencia","disuria","queimacao"]],["infeccao urinaria",["itu","cistite","pielonefrite"]],["xixi",["urinaria","itu","disuria"]],
 ["pressao alta",["hipertensiva","hipertensao","pressao alta"]],["pressao baixa",["hipotensao","sincope","choque"]],
 ["dor de cabeca",["cefaleia","enxaqueca","migranea"]],["dor de garganta",["faringite","amigdalite","odinofagia"]],["dor de ouvido",["otite","otalgia","cerume"]],["dor de dente",["odontalgia","dentario"]],
 ["dor de barriga",["dor abdominal","abdominal","colica"]],["dor na barriga",["dor abdominal","abdominal","colica"]],["dor nas costas",["lombalgia","dorsalgia"]],["dor no pescoco",["cervicalgia","torcicolo","contratura"]],
 ["corte",["laceracao","ferimento","sutura","escoriacao"]],["cortou",["laceracao","ferimento","sutura"]],["machucado",["ferimento","escoriacao","contusao","ferida"]],["ferida",["ferida","ferimento","escoriacao","ulcera"]],
 ["unha encravada",["onicocriptose","paroniquia","unha encravada","unha"]],["unheiro",["paroniquia","unha"]],
 ["pilula do dia seguinte",["contracepcao de emergencia","levonorgestrel","violencia sexual"]],["anticoncepcional de emergencia",["contracepcao de emergencia","levonorgestrel"]],
 ["bateu a cabeca",["tce","trauma cranioencefalico","traumatismo craniano"]],["queda",["queda","trauma","tce","fratura","contusao"]],["caiu",["queda","trauma","tce","fratura","contusao"]],
 ["virou o pe",["entorse","tornozelo"]],["torceu",["entorse","torcao"]],["torcao",["entorse","torcao"]],
 ["desmaio",["sincope"]],["desmaiou",["sincope"]],["zonzeira",["tontura","vertigem","labirintite"]],["tontura",["tontura","vertigem","labirintite","sincope"]],
 ["ataque",["convulsiva","convulsao","epileptico"]],["convulsao",["convulsiva","convulsao","epileptico"]],
 ["vomitando",["vomitos","vomito","nauseas"]],["vomito",["vomitos","vomito","nauseas"]],["enjoo",["nauseas","vomitos","cinetose"]],["enjoado",["nauseas","vomitos"]],
 ["intestino preso",["constipacao"]],["caganeira",["diarreia","geca"]],["diarreia",["diarreia","geca","gastroenterocolite"]],
 ["azia",["dispepsia","drge","gastrite","epigastralgia"]],["queimacao no estomago",["dispepsia","drge","gastrite","epigastralgia"]],["gastrite",["gastrite","dispepsia"]],
 ["coceira",["prurido","urticaria","escabiose","dermatite"]],["manchas vermelhas",["urticaria","exantema","dermatite"]],["alergia",["alergica","alergia","anafilaxia","urticaria"]],
 ["picada de abelha",["picada","inseto","himenoptero","anafilaxia"]],["picada de vespa",["picada","inseto","himenoptero"]],["marimbondo",["picada","inseto","himenoptero"]],
 ["mordida",["mordedura","raiva"]],["cachorro",["mordedura","raiva","cao"]],["gato",["mordedura","raiva","gato"]],
 ["sangue no nariz",["epistaxe"]],["sangramento nasal",["epistaxe"]],["nariz entupido",["rinite","rinossinusite","resfriado"]],["coriza",["rinite","resfriado","sindrome gripal"]],["resfriado",["resfriado","sindrome gripal"]],["gripe",["sindrome gripal","influenza","resfriado"]],
 ["catarro",["tosse","expectoracao"]],["olho vermelho",["conjuntivite","olho vermelho"]],
 ["corrimento",["vaginose","candidiase","cervicite","corrimento"]],["colica menstrual",["dismenorreia"]],["sangramento vaginal",["sangramento uterino","sangramento na gestacao"]],
 ["nervoso",["ansiedade","agitacao"]],["panico",["ansiedade","panico"]],["nao consegue dormir",["insonia"]],["sem dormir",["insonia"]],
 ["perna inchada",["trombose venosa","erisipela","celulite","insuficiencia venosa"]],["inchaco na perna",["trombose venosa","erisipela","celulite","insuficiencia venosa"]],
 ["queimou",["queimadura"]],["acucar alto",["hiperglicemia","cetoacidose"]],["glicose alta",["hiperglicemia","cetoacidose"]],["acucar baixo",["hipoglicemia"]],["glicose baixa",["hipoglicemia"]],
 ["infarto",["coronariana","dor toracica"]],["derrame",["avc"]],["boca torta",["avc","paralisia facial"]],["verme",["verminose","enterobiase"]],["lombriga",["verminose"]],
 ["chumbinho",["organofosforado","carbamato"]],["overdose",["opioide","intoxicacao"]],["bebado",["intoxicacao alcoolica","alcoolica"]],["bebedeira",["intoxicacao alcoolica","alcoolica"]],
];
// palavras que ajudam a ordenar mas não são obrigatórias (quem, onde no corpo)
const BUSCA_OPC={
 dedo:["dedo","dedos","mao"],mao:["mao","punho","dedos"],pe:["pe","tornozelo"],braco:["braco","ombro","cotovelo"],perna:["perna","membro"],joelho:["joelho"],
 idoso:["idoso","delirium"],crianca:["crianca","pediatria","pediatrica","lactente"],bebe:["lactente","crianca","pediatria"],
 gestante:["gestacao","gestante","gravidez","obstetricia"],gravida:["gestacao","gestante","gravidez","obstetricia"],gravidez:["gestacao","gestante","gravidez"],
 homem:["homem","masculino"],mulher:["mulher","feminino"],adulto:["adulto"],
};
// frases do dicionário já normalizadas, das mais longas para as mais curtas
const BUSCA_DIC_N=BUSCA_DIC.map(([f,t])=>[norm(f).split(/[^a-z0-9]+/).filter(Boolean).join(" "),t.map(norm)]).sort((a,b)=>b[0].length-a[0].length);

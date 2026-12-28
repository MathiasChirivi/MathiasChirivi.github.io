// Configurazione del sito. Un valore null nasconde l'elemento collegato, senza lasciare link rotti.
export const config = {
  url: 'https://mathiaschirivi.github.io/',
  name: 'Mathias Chirivi',
  linkedin: 'https://www.linkedin.com/in/mathias-chirivi/',
  github: 'https://github.com/MathiasChirivi',
  email: 'chirivimathias3@gmail.com',
  cv: null, // copia senza telefono e comune di residenza
  photo: 'assets/mathias.webp',
  since: [2024, 4], // anno e mese di inizio in EOS Solutions
  repos: {
    pw26: 'https://github.com/MathiasChirivi/TESI-PW26-rebuild',
    pw26v1: 'https://github.com/MathiasChirivi/TESI---PW-26',
    studyos: 'https://github.com/MathiasChirivi/StudyOS',
  },
};

// Competenze: [nome, dove]. e = EOS Solutions, a = agente AI (PW26), f = FaiVeloce, s = StudyOS,
// x = in approfondimento, '' = nello stack ma senza un progetto collegato.
// Per collegare una tecnologia a un progetto basta aggiungere la lettera.
export const skills = {
  lang: [['AL', 'e'], ['C#', 'es'], ['Python', 'af'], ['JavaScript', ''], ['TypeScript', 'f'], ['PHP', ''], ['SQL', 'a']],
  front: [['React', 'f'], ['Tailwind CSS', 'f'], ['HTML5', 'f'], ['CSS3', 'f'], ['Vue.js', ''], ['Angular', ''], ['Bootstrap', ''], ['Sass', '']],
  back: [['.NET', 's'], ['ASP.NET Core', 's'], ['FastAPI', 'f'], ['Laravel', ''], ['REST API', 'esf'], ['SOAP', 'e'], ['OData', 'e'], ['OpenAPI', 's']],
  ai: [['LLM', 'a'], ['AI Agents', 'a'], ['MCP', 'a'], ['Ollama', 'a'], ['Tool Calling', 'a'], ['Prompt Engineering', 'a'], ['Human-in-the-loop', 'a'], ['Model Evaluation', 'a']],
  sec: [['2FA', 'f'], ['RBAC', 'f'], ['Authentication', 'f'], ['Authorization', 'f'], ['Audit Logging', 'f'], ['Access Control', 'f'], ['Security Headers', 'f'], ['Rate Limiting', 'f']],
  erp: [['Dynamics 365 Business Central', 'e'], ['Dynamics NAV', 'e'], ['Power Apps', 'e'], ['AL Extensions', 'e'], ['ERP Integrations', 'e']],
  db: [['SQL', 'a'], ['SQLite', 'a'], ['MongoDB', 'f'], ['MySQL', '']],
  tools: [['Git', 'asf'], ['GitHub', 'as'], ['Docker', ''], ['Colima', ''], ['Visual Studio Code', '']],
};

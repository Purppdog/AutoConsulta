export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  triageResult?: TriageResult;
  timestamp: Date;
}

export interface TriageResult {
  nivel: "urgente" | "consulta" | "autocuidado";
  titulo: string;
  descripcion: string;
  accion: string;
  especialidad: string[];
  preguntas_medico: string[];
}

export interface ApiMessage {
  role: "user" | "assistant";
  content: string;
}

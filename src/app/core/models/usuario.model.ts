export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  foto_url?: string | null;
  rol?: string;
}

export interface SesionRespuesta {
  access_token: string;
  token_type: string;
  user: Usuario;
}

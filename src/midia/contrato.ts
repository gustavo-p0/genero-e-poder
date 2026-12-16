export function aceita(segundos:number,autorizada:boolean){
 return autorizada&&Number.isFinite(segundos)&&segundos>0&&segundos<=300
}
export interface Midia {
 id:number;tipo:string;titulo:string;fonte:string;arquivo:string;segundos:number;legenda:string;
 direitos:string;proporcao:string;internet:boolean;idioma:string;cartaz:string;sintese:string
}

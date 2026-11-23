/** TR-032/TR-036: ingredient names shared by routes and crate plaques. */
const names:Readonly<Record<string,string>>={'laksa-broth':'Broth','kway-teow':'Kway teow'};
export function ingredientName(value:string):string {return names[value] ?? value.charAt(0).toUpperCase()+value.slice(1);}

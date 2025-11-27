


export class PalierMontantVir
{
  montant?:string;
    commentaire?:string;
    public static constructorPalierMontantVir(data:any) {
      console.log("=====data====>",data); 
      let response ={
        montant : data?.montant,
        commentaire: data?.commentaire,
      }
   //   console.log("=====response====>",response);
      return response;
    }
}





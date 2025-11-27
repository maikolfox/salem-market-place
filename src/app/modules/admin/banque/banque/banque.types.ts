


export class Banque
{
    codeBanque?:string;
    banque?:string;
    public static constructorBanque(data:any) {
      console.log("=====data====>",data); 
      let response ={
        codeBanque : data?.codeBanque,
        banque: data?.banque,
      }
   //   console.log("=====response====>",response);
      return response;
    }
}





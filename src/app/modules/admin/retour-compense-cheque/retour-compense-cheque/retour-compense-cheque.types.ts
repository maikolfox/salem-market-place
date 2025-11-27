


export class RetourCompenseCheque
{
 
  codeBanqueRem?:string;
  totalCheques?:number;
  totalChequesAvecImage?:number;
    public static constructorRetourCompenseCheque(data:any) {
      console.log("=====data====>",data); 
      let response ={
        codeBanqueRem : data?.codeBanqueRem,
        totalCheques: data?.totalCheques,
        totalChequesAvecImage: data?.totalChequesAvecImage,
      }
   //   console.log("=====response====>",response);
      return response;
    }
}





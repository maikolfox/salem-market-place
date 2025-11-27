export class Institution {
     id: number;
     name: string;   

     public static constructorInstitution(data:any) {
      console.log("=====data====>",data); 

     // console.log("=====response====>",response);
      return data;
    }
}